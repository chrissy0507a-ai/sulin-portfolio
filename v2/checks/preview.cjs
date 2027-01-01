// Run with Node 20+ from a checkout with Chrome and playwright-core installed.
const {chromium}=require('playwright-core');
const {spawn}=require('node:child_process');
const fs=require('node:fs'), path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'), dir=path.join(__dirname,'results');
fs.mkdirSync(dir,{recursive:true});
const server=spawn(process.platform==='win32'?'python':'python3',['-m','http.server','8037','--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});
const origin='http://127.0.0.1:8037/';
let browser;
const log=(...data)=>{console.log(...data);fs.appendFileSync(path.join(dir,'review.txt'),data.join(' ')+'\n')};
const errors=[];
(async()=>{
  browser=await chromium.launch({channel:'chrome',headless:true});
  log('Chrome',browser.version());
  const desktop={width:1440,height:960};
  const make=async(viewport=desktop,touch=false)=>{
    const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,locale:'zh-CN'});
    page.setDefaultTimeout(5500);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))errors.push(r.status()+' '+r.url().split('?')[0])});
    await page.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    return page;
  };
  const p=await make();
  await p.goto(origin+'index.html?lang=zh');
  assert.equal(await p.locator('.scene-point').count(),5);
  await p.locator('.studio-tour').click();
  assert(await p.locator('#project-drawer').isVisible());
  await p.keyboard.press('Escape');
  await p.locator('[data-lang="en"]').click();
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  log('PASS original studio, five hotspots, language switch and Esc');
  await p.goto(origin+'archive.html?tab=videos&lang=zh');
  log('Archive, local videos',await p.locator('.video-cover[data-video]').count());
  assert.equal(await p.locator('.video-cover[data-video]').count(),27);
  await p.goto(origin+'archive.html?tab=copy&lang=en');
  assert.equal(await p.locator('.copy-item').count(),238);
  log('PASS original archive with 238 texts');

  const home=origin+'v2/index.html?lang=zh';
  const {pathToFileURL}=require('node:url');
  const bundle=path.join(dir,'Lin-Su-V2.html');
  require('./portable.cjs')(bundle);
  const report=async (name,fn)=>{
    try{await fn();log('PASS',name)}
    catch(e){const issue=name+' '+e.message.slice(0,380);log('FAIL',issue);errors.push(issue)}
  };
  const ready=page=>page.locator('#feature h3').waitFor({state:'attached'});
  const target=async(page,id)=>{
    await page.evaluate(id=>document.getElementById(id).scrollIntoView({behavior:'instant'}),id);
    await page.waitForTimeout(160);
  };
  const snap=async(page,name)=>{
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(550);
    await page.screenshot({path:path.join(dir,name+'.png'),animations:'disabled'});
    const rects=await page.evaluate(()=>Object.fromEntries(['#name','.portrait','.pitch .actions','.metrics','#feature','.jacket[data-current]','#directory','.diagram','.explain'].map(k=>{
      const {x,y,width,height}=document.querySelector(k).getBoundingClientRect();
      return [k,[x,y,width,height].map(Math.round)];
    }).filter(([,r])=>r[1]<innerHeight&&r[1]+r[3]>0)));
    log('Layout',name,JSON.stringify(rects));
  };
  const clean=async page=>{await page.goto(home);await ready(page)};
  const close=async page=>{await page.keyboard.press('Escape');await page.waitForSelector('#sheet',{state:'hidden'})};
  await clean(p);
  const perf=await p.evaluate(async()=>{
    await new Promise(r=>setTimeout(r,500));
    const nav=performance.getEntriesByType('navigation')[0];
    const rs=performance.getEntriesByType('resource');
    return {dom:Math.round(nav.domContentLoadedEventEnd),load:Math.round(nav.loadEventEnd),paint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),initialBytes:rs.reduce((s,r)=>s+r.encodedBodySize,nav.encodedBodySize),requests:rs.length+1,videos:rs.filter(r=>r.name.includes('.mp4')).length};
  });
  log('Local desktop timings in ms',JSON.stringify(perf));
  assert.equal(perf.videos,0);
  await snap(p,'01-Desktop');
  await target(p,'work');await snap(p,'02-Projects');
  await target(p,'lab');await snap(p,'03-AI-Lab');
  const mobile=await make({width:390,height:844},true);
  await clean(mobile);await snap(mobile,'04-Mobile');
  await report('All core local images, internal links and seven archive destinations',async()=>{
    for(const f of ['index','archive','awards','recruiters','projects','judydoll','jinhan']){
      const res=await p.request.get(origin+f+'.html');assert.equal(res.status(),200);
    }
    const bad=await p.evaluate(async()=>{
      const imgs=[...document.images].filter(x=>x.hasAttribute('src'));
      const fails=await Promise.all(imgs.map(async img=>{img.loading='eager';try{await img.decode();return null}catch{return img.getAttribute('src')}}));
      const broken=[...document.links].filter(a=>a.getAttribute('href').startsWith('#')&&!document.getElementById(a.hash.slice(1))).map(a=>a.hash);
      return [...fails.filter(Boolean),...broken];
    });
    assert.deepEqual(bad,[]);
  });
  await report('All MP4 source sizes and 27 archive files with Chrome metadata',async()=>{
    const siteDir=path.join(root,'assets/videos');
    for(const name of fs.readdirSync(siteDir).filter(x=>x.endsWith('mp4'))){
      const buf=fs.readFileSync(path.join(siteDir,name));assert.equal(buf.subarray(4,8).toString(),'ftyp');
      const entry=fs.readFileSync(path.join(root,'portfolio-files.tsv'),'utf8').split('\n').find(line=>line.endsWith('assets/videos/'+name));
      if(entry){const [hash,size]=entry.split('\t');assert.equal(buf.length,Number(size));assert.equal(require('node:crypto').createHash('sha256').update(buf).digest('hex'),hash)}
    }
    const m=await make();await m.goto(origin+'archive.html?tab=videos');
    const failures=await m.evaluate(async()=>{
      const list=window.PORTFOLIO_DATA.videos.filter(v=>v.src),bad=[];
      for(const item of list){
        let v=document.createElement('video');v.preload='metadata';
        const ok=await new Promise(r=>{v.onloadedmetadata=()=>r(Math.abs(v.duration-item.duration)<.2);v.onerror=()=>r(false);v.src=item.src;setTimeout(()=>r(false),3500)});
        if(!ok)bad.push(item.id);v.removeAttribute('src');v.load();
      }
      return bad;
    });
    await m.close();assert.deepEqual(failures,[]);
  });
  await report('Seven wheel selections, detail panels, Escape focus and list mode',async()=>{
    await target(p,'work');
    for(let i=0;i<7;i++){
      const button=p.locator('[data-select="'+i+'"]');await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      const k=await p.locator('#feature button').getAttribute('data-open');
      assert.equal(await p.locator('.jacket[data-current]').getAttribute('data-open'),k);
      await p.locator('#feature button').click();
      assert.equal(await p.locator('#sheet').getAttribute('data-kind'),'case');
      assert(await p.locator('.facts').count());await close(p);
      assert(await p.locator('#feature button').evaluate(n=>document.activeElement===n));
    }
    await p.locator('#list-toggle').click();
    assert.equal(await p.locator('#catalog button:visible').count(),7);
    await p.locator('#catalog button').nth(0).click();await close(p);await p.locator('#list-toggle').click();
  });
  await report('Keyboard, cover click, mouse drag and native wheel scrolling',async()=>{
    await clean(p);await target(p,'work');
    await p.locator('#arc').focus();await p.keyboard.press('ArrowRight');await p.waitForTimeout(750);
    assert.equal(await p.locator('#feature h3').textContent(),'AI LAB');
    await p.locator('.jacket[data-current]').click();
    assert(await p.locator('#sheet').isVisible());await close(p);
    const box=await p.locator('.jacket[data-current]').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-115,y,{steps:8});await p.mouse.up();
    assert.equal(await p.locator('#feature h3').textContent(),'JUDYDOLL');assert(!(await p.locator('#sheet').isVisible()));
    const y0=await p.evaluate(()=>scrollY);await p.mouse.wheel(0,330);await p.waitForTimeout(250);
    assert(await p.evaluate(()=>scrollY)>y0);
  });
  await report('HR, language, browser Back and both PDF downloads',async()=>{
    await clean(p);await p.locator('.pitch [data-open=hr]').click();
    assert.equal(await p.locator('.hr-row').count(),7);
    await p.locator('#sheet [data-lang=en]').click();
    assert((await p.locator('#sheet-title').innerText()).includes('Lin Su'));
    for(const code of ['ZH','EN']){
      const downloading=p.waitForEvent('download');
      await p.locator('.hr-top [download$="'+code+'.pdf"]').click();
      const d=await downloading,bytes=fs.readFileSync(await d.path());
      assert.equal(bytes.subarray(0,5).toString(),'%PDF-');assert(bytes.toString('latin1').trimEnd().endsWith('%%EOF'));
      log('Download',code,bytes.length);
    }
    await p.goBack();await p.waitForSelector('#sheet',{state:'hidden'});assert.equal(await p.locator('html').getAttribute('lang'),'en');
    await p.locator('.pitch [data-open=cv]').click();assert.equal(await p.locator('#sheet [download]').count(),2);await close(p);
  });
  await report('Four lab walkthroughs, labelled status, locale and scroll position',async()=>{
    await clean(p);await target(p,'lab');
    for(let i=0;i<4;i++){
      await p.locator('[data-tool="'+i+'"]').click();
      for(let k=0;k<3;k++){
        await p.locator('[data-phase="'+k+'"]').click();
        assert.equal(await p.locator('.diagram').getAttribute('data-step'),String(k));
      }
      assert((await p.locator('.status').innerText()).includes('待接入'));
    }
    const before=(await p.locator('#lab').boundingBox()).y;
    await p.evaluate(()=>{
      window.shifts=[];
      const marker=id=>window.shifts.push([id,scrollY,Math.round(document.querySelector('#lab').getBoundingClientRect().top),document.documentElement.lang]);
      marker('before');
      ['pointerdown','focusin','click','scroll'].forEach(t=>document.addEventListener(t,()=>marker(t),true));
      window.addEventListener('click',()=>{marker('after-click');requestAnimationFrame(()=>marker('frame'))});
    });
    const en=await p.locator('.bar [data-lang=en]').boundingBox();
    await p.mouse.click(en.x+en.width/2,en.y+en.height/2);
    await p.waitForTimeout(200);
    const after=(await p.locator('#lab').boundingBox()).y;log('Lab locale y positions',before,after,JSON.stringify(await p.evaluate(()=>window.shifts)));
    assert(Math.abs(after-before)<12);
    assert.equal(await p.locator('.diagram').getAttribute('data-step'),'2');assert((await p.locator('.status').innerText()).includes('Not connected'));
    await p.locator('.bar [data-lang=zh]').click();await p.waitForTimeout(200);
    const restored=(await p.locator('#lab').boundingBox()).y;
    log('Lab locale restored',restored,JSON.stringify(await p.evaluate(()=>window.shifts)));
    assert(Math.abs(restored-before)<12);
    await p.locator('#play-steps').click();await p.waitForTimeout(3200);assert.equal(await p.locator('.diagram').getAttribute('data-step'),'2');
  });
  await report('Five objects, day/night, pause, two easter eggs and play/exit',async()=>{
    await clean(p);await target(p,'studio');
    await p.locator('#theme').click();await p.locator('.night').evaluate(img=>img.decode());await p.locator('#motion').click();
    for(let i=0;i<5;i++){await p.locator('.pt-'+i).click();assert(await p.locator('.room-panel').isVisible());await close(p)}
    assert((await p.locator('#visits').textContent()).includes('5 / 5'));
    await p.locator('.globe').click();await close(p);
    await p.locator('.portrait').click();await close(p);
    await p.locator('.filmrail button').first().click();
    await p.waitForFunction(()=>document.querySelector('video')?.currentTime>0);
    await close(p);assert.equal(await p.locator('video').count(),0);
    await p.locator('#motion').click();await p.locator('#theme').click();
  });
  await report('390px touch navigation, swipe and vertical scroll',async()=>{
    await mobile.locator('.menu').tap();await mobile.locator('nav a[href="#work"]').tap();await mobile.waitForTimeout(1200);
    const cdp=await mobile.context().newCDPSession(mobile);
    async function swipe(x,y,dx,dy){
      const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      await send('touchStart',[{x,y}]);
      for(let n=1;n<=10;n++){await send('touchMove',[{x:x+dx*n/10,y:y+dy*n/10}]);await mobile.waitForTimeout(21)}
      await send('touchEnd',[]);await mobile.waitForTimeout(830);
    }
    await mobile.evaluate(()=>{
      window.eventsV2=[];
      for(const t of ['pointerdown','pointerup','pointercancel','lostpointercapture'])document.addEventListener(t,e=>eventsV2.push(t+':'+e.target.className+':'+Math.round(e.clientX)),true);
    });
    const box=await mobile.locator('#arc').boundingBox();
    log('Mobile wheel origin',JSON.stringify(box));
    await swipe(240,box.y+155,-122,0);log('Swipe trace',await mobile.evaluate(()=>eventsV2.join(' ')));assert.equal(await mobile.locator('#feature h3').textContent(),'AI LAB');
    const y0=await mobile.evaluate(()=>scrollY);await swipe(185,box.y+210,0,-140);assert(await mobile.evaluate(()=>scrollY)>y0);
    await mobile.locator('.bar [data-lang=en]').tap();assert.equal(await mobile.locator('#feature h3').textContent(),'AI LAB');
  });
  await report('Bilingual overflow checks and reduced motion',async()=>{
    await p.emulateMedia({reducedMotion:'reduce'});
    const failures=[];
    for(const width of [320,360,390,430,768,820,1024,1280,1440]){
      await p.setViewportSize({width,height:900});
      for(const l of ['zh','en']){
        await p.goto(origin+'v2/index.html?lang='+l);await ready(p);
        const bad=await p.evaluate(()=>{
          const failures=[...document.querySelectorAll('.bar-in,.pitch,.hero,.metrics,.role-row,.job,.diagram,.steps,.bench,.section-top,.edu,.contact-main,.language,.who,.actions,.tail,#feature,.subhead,#directory button,#lab-menu button,.archive')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>(el.closest('section,footer')?.id||'')+' / '+(el.className||el.id)+' +'+(el.scrollWidth-el.clientWidth));
          if(document.documentElement.scrollWidth>innerWidth)failures.unshift('html');
          if(document.getAnimations().length)failures.push('motion');
          return failures;
        });
        if(bad.length)failures.push(width+' '+l+' '+bad);log('Width',width,l,bad.join(',')||'OK');
      }
    }
    assert.deepEqual(failures,[]);
  });
  await report('Direct file and portable HTML offline entry, signature and gallery',async()=>{
    for(const f of [path.join(root,'v2/index.html'),bundle]){
      const m=await browser.newPage({viewport:desktop,offline:true});
      m.setDefaultTimeout(5000);await m.goto(pathToFileURL(f).href);await ready(m);
      await m.locator('.portrait img').evaluate(img=>img.decode());await m.locator('.portrait').click();await close(m);
      await m.locator('[data-select="2"]').click();assert.equal(await m.locator('#feature h3').textContent(),'JUDYDOLL');
      await m.close();
    }
  });
  await report('Seven anchor destinations, project language stability and both mobile CV files',async()=>{
    await clean(mobile);
    for(const k of ['about','experience','work','lab','studio','highlights','contact']){
      await mobile.locator('.menu').tap();
      await mobile.locator('nav a[href="#'+k+'"]').tap();
      await mobile.waitForTimeout(960);
      const box=await mobile.locator('#'+k).boundingBox();
      assert(box.y<830&&box.y+box.height>62,'Destination '+k);
    }
    await target(mobile,'work');
    await mobile.locator('[data-select="5"]').tap();
    await mobile.locator('.bar [data-lang=en]').tap();
    assert.equal(await mobile.locator('#feature h3').textContent(),'Melbourne');
    await mobile.locator('#feature [data-open]').tap();
    await mobile.locator('#sheet [data-lang=zh]').tap();
    assert((await mobile.locator('#sheet-title').innerText()).includes('墨尔本'));
    await mobile.locator('[data-close]').first().tap();
    await mobile.waitForSelector('#sheet',{state:'hidden'});
    await mobile.locator('.pitch .cv').tap();
    for(const code of ['ZH','EN']){
      const download=mobile.waitForEvent('download');
      await mobile.locator('#sheet [download$="'+code+'.pdf"]').tap();
      const item=await download;
      assert.equal(await item.failure(),null);
      assert.equal(item.suggestedFilename(),'Lin-Su-CV-'+code+'.pdf');
    }
    await close(mobile);
  });
  await report('Case study links and original static HTML fragments',async()=>{
    await clean(p);
    for(const key of ['shein','tools','judydoll','jinhan','film','melbourne','voice','hr','room-home','room-editorial','room-judydoll','room-motion','room-jinhan']){
      await p.goto(home+'&view='+key);
      await p.waitForSelector('dialog[open]');
      const sources=await p.locator('a[data-original]').evaluateAll(ls=>ls.map(a=>a.href));
      for(const ref of new Set(sources)){
        const url=new URL(ref);assert.equal(url.origin,origin.slice(0,-1));
        const content=fs.readFileSync(path.join(root,url.pathname),'utf8');
        if(url.hash)assert(content.includes('id="'+url.hash.slice(1)+'"'),url.pathname+url.hash);
        assert.equal(url.searchParams.get('lang'),'zh');
      }
    }
  });
  await report('Download ZIP, local HTML entry and embedded CV integrity',async()=>{
    const lite=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'lin-su-preview-'));
    fs.mkdirSync(lite,{recursive:true});
    require('node:child_process').execFileSync(process.platform==='win32'?'python':'python3',['-m','zipfile','-e',path.join(root,'v2/review/Lin-Su-V2.zip'),lite]);
    const localPage=path.join(lite,'Lin-Su-V2.html');
    const m=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true});
    m.setDefaultTimeout(5000);
    await m.goto(pathToFileURL(localPage).href);await ready(m);
    await m.locator('.prints img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    assert.equal(await m.locator('#catalog button').count(),7);
    const pdf=await m.locator('#contact [download]').evaluateAll(links=>links.map(a=>a.getAttribute('href').split(',')[1]));
    assert.equal(pdf.length,2);
    for(const [index,src] of ['assets/documents/su-lin-resume-zh.pdf','v2/Lin-Su-CV-EN.pdf'].entries()){
      assert(Buffer.from(pdf[index],'base64').equals(fs.readFileSync(path.join(root,src))));
    }
    await m.close();
    fs.rmSync(lite,{recursive:true,force:true});
  });
  log('Errors',JSON.stringify(errors));
  assert.deepEqual(errors,[]);
  log('PASS no JavaScript errors or broken local responses detected');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()});
