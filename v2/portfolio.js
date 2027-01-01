(()=>{

  'use strict';
  const {projects,lab,studio,films}=window.folio;
  const root=document.documentElement;
  const $=(s,p=document)=>p.querySelector(s);
  const $$=(s,p=document)=>[...p.querySelectorAll(s)];
  const two=n=>String(n).padStart(2,'0');
  const lang=()=>root.lang==='en'?'en':'zh';
  const tr=(a,b)=>lang()==='en'?b:a;
  const bi=(a,b)=>`<span class="cn">${a}</span><span class="en">${b}</span>`;
  const label=(a,b)=>`data-label="${a}|${b}" aria-label="${tr(a,b)}"`;
  const base=root.dataset.source;
  const file=path=>base+path;
  const original=(url,zh,en,cls='inline')=>{
    const [p,h]=url.split('#');
    const dest=p?'https://chrissy0507a-ai.github.io/sulin-portfolio/'+p+(p.includes('?')?'&':'?')+'lang='+lang()+(h?'#'+h:''):url;
    return `<a class="${cls}" ${p?'data-original target="_blank" rel="noopener noreferrer"':''} href="${dest}">${bi(zh,en)}</a>`;
  };
  const read=(k,d='')=>{try{return localStorage.getItem('lin-studio-'+k)||d}catch{return d}};
  function save(k,v){try{localStorage.setItem('lin-studio-'+k,v)}catch{}}
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const small=matchMedia('(max-width: 800px)');
  const limited=!!(navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2);
  const lowMotion=()=>media.matches||limited||root.dataset.motion==='paused';
  const sheet=$('#sheet'), body=$('#sheet-body');
  let project=0,tool=0,phase=0,phaseTimer,lastTrigger=null,entered=false;
  const actions=(str)=>`<div class="actions">${str}</div>`;
  const spark='<svg class="spark" aria-hidden="true"><use href="#spark"/></svg>';
  const autograph='<svg aria-hidden="true"><use href="#autograph"/></svg>';
  const download='<svg aria-hidden="true"><use href="#download"/></svg>';
  function cv(){
    return `<a download="Lin-Su-CV-ZH.pdf" class="pill dark" href="${file('assets/documents/su-lin-resume-zh.pdf')}">${download} 中文简历 · PDF</a><a download="Lin-Su-CV-EN.pdf" class="pill quiet" href="${file('assets/documents/Lin_Su_International_Brand_Marketing.pdf')}">${download} English CV · PDF</a>`;
  }
  const exp=[0,3,2,5].map(i=>projects[i]);
  const mail='chrissy0507a@gmail.com';
  const email=`<a href="mailto:${mail}">${mail}</a>`;
  const study=bi('广西民族大学 · 播音与主持艺术本科','Guangxi Minzu University · B.A. in Broadcasting and Hosting Arts');
  const language=bi('雅思 6.5 · CET-6 · 普通话一级乙等','IELTS 6.5 · CET-6 · Mandarin Level 1-B');
  const hosting=bi('中国农业银行开业庆典','Agricultural Bank of China branch opening')+'<br>'+bi('2026 年移动云杯智算应用创新大赛','2026 China Mobile Cloud Cup AI computing competition')+'<br>'+bi('广西农商联合银行 2025 健步走','Guangxi Rural Commercial United Bank’s 2025 walkathon');
  function animate(el,frames,duration=320,delay=0){
    if(!lowMotion()&&el?.animate)return el.animate(frames,{duration,delay,easing:'cubic-bezier(.19,.75,.2,1)'});
  }
  function locale(){
    document.title=tr('粟琳 · LIN SU / CHRISSY — 海外品牌营销','LIN SU / CHRISSY — Global Marketing Portfolio');
    $$('[data-lang]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.lang===lang()));
    $$('[data-label]').forEach(n=>n.setAttribute('aria-label',tr(...n.dataset.label.split('|'))));
    $$('a[data-original]').forEach(n=>n.setAttribute('href',n.getAttribute('href').replace(/lang=(zh|en)/,'lang='+lang())));
  }
  function setLang(code){
    if(code===lang())return;
    const items=sheet.open?$$('.sheet-main, #sheet-title, .chapter, .hr-row, .facts, .case-links',sheet):$$('main section,.role-row,.bench,.scene,.filmrail,.honor-grid,footer');
    const edge=sheet.open?sheet.getBoundingClientRect().top+76:$('.bar').offsetHeight+14;
    const pinned=sheet.open?null:$$('main section,footer').find(n=>Math.abs(n.getBoundingClientRect().top-$('.bar').offsetHeight)<96);
    const el=pinned||items.filter(n=>{let r=n.getBoundingClientRect();return r.height&&r.bottom>edge&&r.top<innerHeight}).sort((a,b)=>Math.abs(a.getBoundingClientRect().top-edge)-Math.abs(b.getBoundingClientRect().top-edge))[0];
    const before=el?.getBoundingClientRect().top;
    root.lang=code==='en'?'en':'zh-CN';save('language',root.lang);
    try{
      const u=new URL(location.href);u.searchParams.set('lang',code);history.replaceState(history.state,'',u);
    }catch{}
    locale();
    if(el){
      const inSheet=sheet.open;
      function restore(){
        if(!el.isConnected||inSheet!==sheet.open)return;
        const dy=el.getBoundingClientRect().top-before;
        if(Math.abs(dy)<.75)return;
        if(inSheet) sheet.scrollTop+=dy;
        else window.scrollTo({top:scrollY+dy,behavior:'instant'});
      }
      restore();
      requestAnimationFrame(restore);
    }
    track();
  }
  const mini=()=>`<button class="pill quiet compact" data-open="hr">${bi('HR 快速浏览','HR Quick View')}</button>`;
  // The four brand marks are the supplied or original images, cropped only by CSS.
  const brands={
    shein:['shein.jpg','SHEIN'],
    jinhan:['jinhan-fair-logo.png','JINHAN FAIR'],
    judydoll:['judydoll-logo.png','JUDYDOLL'],
    melbourne:['home-republic.png','Home Republic']
  };
  function mark(slug){
    const [asset,name]=brands[slug];
    return `<span class="logo logo-${slug}"><img draggable="false" src="${file('assets/brand/'+asset)}" alt="${name}"></span>`;
  }
  // Keep KPI scopes and the reporting period next to the corresponding mark.
  const evidence={
    shein:{
      key:['≈ $20,000','累计达人合作金额（美元）','Total creator partnership fees, USD'],
      work:['按品类和品牌风格筛选达人，用英语与达人及经纪机构谈报价、授权和合同。跟进试拍、寄样、交付验收和补拍，开发 4 项工具简化重复操作。',
        'I matched creators to apparel briefs, negotiated fees, usage rights and contracts in English, then coordinated test shoots, samples, quality checks and reshoots. I built four tools to reduce manual work.'],
      keys:[0,1,2,3,4]
    },
    jinhan:{
      key:['+356.8%','社媒互动量较前期增幅','Engagement growth vs. prior period, approx.'],
      work:['独立运营粉丝规模 10 万+ 的海外社媒账号，围绕材质、起订量和定制需求策划六个平台的英文内容。清洗 600+ 条广告线索，参与 3 场展会，促成 200+ 位客户进入商务对接。',
        'I ran social accounts with 100,000+ followers, covering materials, order sizes and customisation on six platforms. I qualified 600+ leads and helped 200+ buyers enter business discussions across three fairs.'],
      keys:[0,1,2,3],
      note:['自然流量和互动量均与前一周期比较。','Both growth figures compare with the previous period.']
    },
    judydoll:{
      key:['2,600+','累计筛选北美美妆达人','North American beauty creators screened'],
      work:['根据 GMV、GPM 和粉丝画像筛选 TikTok Shop 美区达人，负责英文邀约、纯佣合作、寄样及履约跟进。针对眼妆产品，建议用真人试妆、眼部特写和内双教程呈现效果。',
        'I shortlisted US TikTok Shop creators using GMV, GPM and audience profiles. I managed affiliate outreach, sampling and follow-up, tailoring briefs to real makeup demos, close-ups and hooded-eye tutorials.'],
      keys:[0,1,2,3,4]
    },
    melbourne:{
      key:['1,300+','Facebook 累计目标粉丝','Targeted Facebook followers'],
      work:['围绕墨尔本本地生活和家居消费场景撰写英文内容，跟进 Facebook 采购与零售私信，把意向客户的具体需求同步给门店。',
        'I wrote English posts about Melbourne life and home décor. I followed up on retail and wholesale inquiries on Facebook and passed prospective customers’ needs to the store.'],
      keys:[0,1,2]
    }
  };
  const metrics=$('.metrics');
  metrics.innerHTML=exp.map(p=>{
    const [n,z,e]=evidence[p.slug].key;
    return `<button data-open="${p.slug}"><span class="brand-line">${mark(p.slug)}<span class="diagonal" aria-hidden="true">↗</span></span><b>${n}</b><small>${bi(z,e)}</small></button>`;
  }).join('');
  $('#jobs').innerHTML=exp.map(p=>{
    const rec=evidence[p.slug];
    return `<article class="role-row">
      <div class="who"><h3>${mark(p.slug)}</h3><small>${bi(...p.company)}</small><span class="date">${bi(...p.date)}</span></div>
      <div class="job"><div class="job-head"><h4>${bi(...p.role)}</h4>
        <button class="inline" data-open="${p.slug}" ${label(p.brand+' 完整案例',p.brand+' case study')}>${bi('完整案例','Full case')} <span aria-hidden="true">↗</span></button></div>
        <p>${bi(...rec.work)}</p><dl class="impact">${rec.keys.map(k=>{const [n,z,e]=p.stats[k];return `<div><dt>${bi(z,e)}</dt><dd>${n}</dd></div>`}).join('')}</dl>
        ${rec.note?`<small class="basis">${bi(...rec.note)}</small>`:''}</div></article>`;
  }).join('');

  // Keep the default editorial photo still so that reading never moves the page.
  const photos=['lin-su','cv','light','water','still'];
  let frame=0,photoRequest=0;
  async function changePhoto(by){
    const sequence=++photoRequest;
    frame=(frame+by+photos.length)%photos.length;
    const src=file('assets/portraits/'+photos[frame]+'.jpg');
    const preload=new Image();preload.src=src;
    try{await preload.decode()}catch{}
    if(sequence!==photoRequest)return;
    const current=$('#portrait');
    current.src=src;
    current.dataset.picture=photos[frame];
    $('#shot').textContent=two(frame+1);
    animate(current,[{opacity:.65,transform:'scale(1.025)'},{opacity:1,transform:'none'}],420);
  }
  $$('[data-photo]').forEach(b=>b.onclick=()=>changePhoto(Number(b.dataset.photo)));
  $('.hero-photo').addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changePhoto(e.key==='ArrowRight'?1:-1)}
  });
  let flick;
  const figure=$('.hero-photo');
  figure.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.target.closest('button'))flick={x:e.clientX,y:e.clientY,id:e.pointerId}});
  figure.addEventListener('pointerup',e=>{
    if(flick?.id!==e.pointerId)return;
    const x=e.clientX-flick.x,y=e.clientY-flick.y;flick=null;
    if(Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.25)changePhoto(-Math.sign(x));
  });
  figure.addEventListener('pointercancel',()=>flick=null);

  const titles=[
    ['希音 · 海外达人合作','SHEIN · Partnerships'],
    ['AI LAB · 运营自动化','AI Lab · Automation'],
    ['橘朵 · 北美达人营销','JUDYDOLL · US creators'],
    ['保利锦汉 · B2B 营销','JINHAN · B2B'],
    ['创意工作室 · AI 影像','Studio · AI films'],
    ['墨尔本 · 家居品牌运营','Melbourne · Social'],
    ['双语讲解与活动主持','Bilingual tours & hosting']
  ];
  const briefs=[
    ['拓展 100+ 位，签约 10+ 位','100+ sourced, 10+ signed'],
    ['4 项工具，单项耗时约减半','4 tools, one task halved'],
    ['筛选 2,600+ 位美妆达人','2,600+ creators screened'],
    ['互动量较前期约增 356.8%','Engagement up ~356.8%'],
    ['分镜与剪辑，27 条站内视频','27 videos in the archive'],
    ['目标粉丝 1,300+ 人','1,300+ targeted followers'],
    ['累计接待 2,000+ 位访客','180+ hours, 2,000+ guests']
  ];
  function cover(i){
    const p=projects[i];
    const art=brands[p.slug]?mark(p.slug):i===1?'<span class="type-art">AI <i>Lab</i></span>':
      i===4?`<img class="art-full" draggable="false" loading="lazy" src="${file('assets/posters/v08.jpg')}" alt=""><span class="type-art">Studio</span>`:
      '<span class="type-art"><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="12" y="2" width="12" height="21" rx="6"/><path d="M7 16v1a11 11 0 0 0 22 0v-1M18 28v6m-6 0h12"/></svg>On <i>Air</i></span>';
    return `<span class="cover art-${i}" aria-hidden="true">${art}</span>`;
  }

  // Draw the right-hand arc continuously. The left index and document stay fixed.
  const arc=$('#arc'),section=$('#work'),directory=$('#directory'),play=$('#rolling');
  const wrap=i=>(i%projects.length+projects.length)%projects.length;
  const length=projects.length;
  const relative=(n)=>wrap(n+length/2)-length/2;
  const wheel=$('.wheel'),catalog=$('#catalog');
  let cursor=0,clock=0,raf=0,tween=0,inView=false,hover=false,drag=null,blockClick=false;
  let allowReduced=false,paused=read('arc','play')==='pause';
  const wantsMotion=()=>!paused&&(!lowMotion()||allowReduced);
  const allowRun=()=>inView&&wantsMotion()&&!document.hidden&&!sheet.open&&!wheel.hidden&&!drag&&!hover&&!tween;
  const slotMs=1700;
  const selectLabel=(p,i)=>label('定位到项目 '+two(i+1)+' '+titles[i][0],'Select project '+two(i+1)+' '+titles[i][1]);
  arc.innerHTML=projects.map((p,i)=>`<button class="jacket" draggable="false" tabindex="-1" data-open="${p.slug}" ${label('查看'+titles[i][0]+'案例','Read '+titles[i][1])}>${cover(i)}</button>`).join('');
  const jackets=$$('.jacket',arc);
  directory.innerHTML=projects.map((p,i)=>`<div class="entry">
    <button class="select-project" data-select="${i}" ${selectLabel(p,i)}><span class="serial">${two(i+1)}</span>
    <span class="lines"><strong>${bi(...titles[i])}</strong><small>${bi(...briefs[i])}</small></span></button>
    <button class="go" data-open="${p.slug}" ${label('查看'+titles[i][0]+'案例','Read '+titles[i][1])}>↗</button></div>`).join('');
  const rows=$$('.select-project',directory);
  catalog.innerHTML=projects.map((p,i)=>`<button data-open="${p.slug}"><span class="serial">${two(i+1)}</span><span class="catalog-logo">${brands[p.slug]?mark(p.slug):['','AI Lab','','','Studio','','On Air'][i]}</span><span><strong>${bi(...p.name)}</strong><small>${bi(...p.result)}</small></span><span class="diagonal" aria-hidden="true">↗</span></button>`).join('');
  const wash=document.createElement('div');
  wash.className='wash';wash.setAttribute('aria-hidden','true');section.prepend(wash);
  let washFade;
  function highlight(i){
    if(i!==project&&!lowMotion()){
      washFade?.cancel();
      wash.style.backgroundColor=projects[project].tint;
      washFade=animate(wash,[{opacity:1},{opacity:0}],870);
    }
    project=i;
    section.style.setProperty('--tint',projects[i].tint);
    rows.forEach((el,j)=>{
      el.setAttribute('aria-pressed',String(i===j));
      el.parentElement.classList.toggle('active',i===j);
    });
    $('#project-now').textContent=two(i+1);
    const readCase=$('#read-case');
    readCase.dataset.open=projects[i].slug;
    readCase.dataset.label='查看完整案例 '+titles[i][0]+'|Read full case '+titles[i][1];
    readCase.setAttribute('aria-label',tr(...readCase.dataset.label.split('|')));
  }
  // Use the same curve for manual dragging and for compositor-driven playback.
  function pose(d){
    const mobile=small.matches,abs=Math.abs(d);
    const x=(mobile?9.2:18)*d*d, y=d*(mobile?74:72);
    const scale=1-.043*Math.min(abs,3);
    return {
      transform:`translate3d(${(x-50).toFixed(3)}%,${(y-50).toFixed(3)}%,0) scale(${scale.toFixed(4)})`,
      opacity:Math.min(1,Math.max(0,(3.45-abs)*2))
    };
  }
  function layer(){
    // Change stacking order only when the back cover has passed the top edge.
    jackets.forEach((el,i)=>el.style.zIndex=String(10+relative(i-project)));
  }
  function layout(){
    const nearest=wrap(Math.round(cursor));
    if(!tween&&nearest!==project)highlight(nearest);
    jackets.forEach((el,i)=>{
      const d=relative(i-cursor);
      Object.assign(el.style,pose(d));
      el.style.zIndex=String(10+Math.floor(d+4));
    });
  }
  let running=[],origin=0;
  function syncIndex(){
    if(!running.length)return;
    cursor=wrap(origin+(running[0].currentTime||0)/slotMs);
    const now=wrap(Math.round(cursor));
    if(now!==project){highlight(now);layer()}
    const toNext=.5+Math.round(cursor)-cursor;
    clock=setTimeout(syncIndex,Math.max(35,toNext*slotMs+14));
  }
  function stopLoop(){
    cancelAnimationFrame(raf);raf=0;
    if(running.length){
      cursor=wrap(origin+(running[0].currentTime||0)/slotMs);
      running.forEach(a=>a.cancel());running=[];layout();
    }
    clearTimeout(clock);clock=0;
  }
  function startLoop(){
    if(!jackets[0].animate){
      let last=performance.now();
      function fallback(now){
        cursor=wrap(cursor+(now-last)/slotMs);last=now;
        layout();raf=requestAnimationFrame(fallback);
      }
      raf=requestAnimationFrame(fallback);return;
    }
    origin=cursor;layer();
    const slices=length*12;
    const path=Array.from({length:slices+1},(_,k)=>pose(length/2-k/12));
    running=jackets.map((el,i)=>el.animate(path,{
      duration:slotMs*length,iterations:Infinity,
      delay:-slotMs*wrap(origin-i+length/2),easing:'linear'
    }));
    syncIndex();
  }
  function syncPlay(){
    if(!allowRun())stopLoop();
    else if(!running.length&&!raf)startLoop();
    const run=wantsMotion();
    if(play.dataset.playing!==String(run)){
      play.dataset.playing=String(run);
      play.innerHTML=`<i aria-hidden="true"></i>`+(run?bi('暂停滚动','Pause'):bi('自动滚动','Play'));
    }
  }
  function pause(manual=false){
    paused=true;allowReduced=false;
    if(manual)save('arc','pause');
    syncPlay();
  }
  function select(index,initial=false){
    cancelAnimationFrame(tween);tween=0;
    stopLoop();
    const goal=wrap(index),start=cursor,offset=relative(goal-start);
    if(!initial){pause();highlight(goal)}
    if(initial||lowMotion()||Math.abs(offset)<.015){
      cursor=goal;if(initial)highlight(goal);layout();syncPlay();return;
    }
    const begin=performance.now(),ms=Math.min(730,365+110*Math.abs(offset));
    function glide(now){
      const u=Math.min(1,Math.max(0,(now-begin)/ms));
      cursor=wrap(start+offset*(1-(1-u)**3));layout();
      if(u<1)tween=requestAnimationFrame(glide);
      else{tween=0;cursor=goal;layout();syncPlay()}
    }
    tween=requestAnimationFrame(glide);
  }
  function switchView(){
    const list=catalog.hidden;
    catalog.hidden=!list;wheel.hidden=list;play.hidden=list;
    $('#list-toggle').setAttribute('aria-expanded',list);
    $('#list-toggle').innerHTML=`<span class="list-glyph" aria-hidden="true"></span>`+(list?bi('项目轮盘','Gallery'):bi('项目列表','List'));
    syncPlay();
  }
  catalog.hidden=false;switchView();
  $('#list-toggle').onclick=switchView;
  play.onclick=()=>{
    if(wantsMotion()){pause(true);return}
    hover=false;paused=false;allowReduced=lowMotion();save('arc','play');syncPlay();
  };
  select(0,true);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;syncPlay()},{threshold:0}).observe(arc);
  document.addEventListener('visibilitychange',syncPlay);
  small.addEventListener('change',()=>{stopLoop();layout();syncPlay()});
  media.addEventListener('change',()=>{allowReduced=false;syncPlay()});
  new MutationObserver(()=>{allowReduced=false;syncPlay()}).observe(root,{attributes:true,attributeFilter:['data-motion']});
  new MutationObserver(syncPlay).observe(sheet,{attributes:true,attributeFilter:['open']});
  // Pause for a deliberate hover. A stationary cursor while scrolling past does not count.
  wheel.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!hover&&!drag&&(e.movementX||e.movementY)){
      hover=true;syncPlay();
    }
  });
  wheel.addEventListener('pointerleave',()=>{hover=false;syncPlay()});
  wheel.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))pause()});
  section.addEventListener('keydown',e=>{
    if(wheel.hidden||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.target===arc&&['Enter',' '].includes(e.key)){
      e.preventDefault();pause();show(projects[project].slug,arc);return;
    }
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    e.preventDefault();
    const index=e.key==='Home'?0:e.key==='End'?length-1:wrap(project+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1));
    select(index);
    if(e.target.closest('#directory'))rows[index].focus({preventScroll:true});
  });
  arc.addEventListener('dragstart',e=>e.preventDefault());
  arc.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    cancelAnimationFrame(tween);tween=0;stopLoop();blockClick=false;
    drag={x:e.clientX,y:e.clientY,at:cursor,prev:0,t:e.timeStamp,id:e.pointerId,v:0,axis:'',step:jackets[0].offsetWidth*.73};
    syncPlay();
  });
  arc.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
      if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)){drag=null;syncPlay();return}
      drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
      arc.setPointerCapture(e.pointerId);arc.classList.add('dragging');pause();
    }
    const travel=drag.axis==='x'?dx:dy;
    drag.v=.35*drag.v+.65*(travel-drag.prev)/Math.max(9,e.timeStamp-drag.t);
    drag.t=e.timeStamp;drag.prev=travel;
    cursor=wrap(drag.at-travel/drag.step);layout();
  });
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(e.type==='lostpointercapture'&&(e.target!==arc||arc.hasPointerCapture(e.pointerId)))return;
    const d=drag;drag=null;syncPlay();
    if(!d.axis){layout();return}
    arc.classList.remove('dragging');blockClick=true;
    const v=e.timeStamp-d.t>90?0:d.v;
    const shift=(d.prev+Math.max(-d.step,Math.min(d.step,v*115)))/d.step;
    const target=Math.abs(shift)>.23?Math.round(d.at-shift-Math.sign(shift)*.25):Math.round(d.at);
    select(e.type==='pointerup'?target:Math.round(cursor));
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(k=>arc.addEventListener(k,finish));
  window.addEventListener('pointerup',finish);
  arc.addEventListener('click',e=>{if(blockClick&&e.detail){e.stopPropagation();blockClick=false;return}pause()},true);
  // Native vertical touch scrolling and wheel events are never intercepted.

  const states=[
    [['待试拍','Test shoot'],['待交付','Delivery'],['待补图','Missing shot']],
    [['公开帖子','Post'],['候选主页','Profile'],['待评估','Review']],
    [['待整理','Unsorted'],['已分组','Grouped'],['已复核','Checked']],
    [['款式','Style'],['品类','Category'],['核对','Check']]
  ];
  function renderLab(index){
    tool=index;stopDemo();phase=0;
    $$('#lab-menu button').forEach((n,i)=>{n.setAttribute('aria-pressed',tool===i)});
    const t=lab[tool];
    // Accept only explicitly configured, local public demo folders.
    const connected=typeof t.demo==='string'&&/^demos\/[a-z0-9-]+\/index\.html$/.test(t.demo);
    const launch=connected?`<a class="inline" href="${t.demo}" target="_blank" rel="noopener">${bi('打开演示','Live demo')}</a>`:`<span class="status">${bi('在线演示 · 待接入','Live demo · Not connected')}</span>`;
    $('#tool').innerHTML=`<div class="diagram mode-${tool}" data-step="0">
      <div class="diagram-caption"><span>${bi('流程示意 · 模拟数据','Illustration · Sample data')}</span><button class="inline" id="play-steps"></button></div>
      <div class="visual">${visual(tool)}</div>
      <div class="steps">${t.steps.map((s,i)=>`<button data-phase="${i}"><em>${two(i+1)}</em>${bi(...s)}</button>`).join('')}</div>
    </div>
    <div class="explain"><div class="subhead"><h3>${bi(t.zh,t.en)}</h3>${launch}</div>
    <dl>${[['痛点','Problem',t.issue],['设计','Approach',t.idea],['提效','Benefit',t.benefit]].map(([z,e,v])=>`<div><dt>${bi(z,e)}</dt><dd>${bi(...v)}</dd></div>`).join('')}</dl></div>`;
    $('#play-steps').onclick=()=>{
      if(phaseTimer){stopDemo();return}
      if(phase===2)showStep(0);
      phaseTimer=setInterval(()=>{showStep(phase+1);if(phase===2)stopDemo()},1450);
      playLabel();
    };
    showStep(0);playLabel();
    animate($('#tool'),[{opacity:.65,transform:'translateX(9px)'},{opacity:1,transform:'translateX(0)'}]);
  }
  function visual(n){
    const cloth=`<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M13 4C14 11 26 11 27 4L38 11 33 20 30 18V36H10V18L7 20 2 11Z"/></svg>`;
    const rows=states[n].map((s,i)=>`<div class="task r${i}"><i></i><strong>${['A','B','C'][i]}0${i+1}</strong><span>${bi(...s)}</span><b></b></div>`).join('');
    if(n===0)return `<div class="paper desk"><div class="mock-label">Creator Desk <span>A–C</span></div>${rows}</div>`;
    if(n===1)return `<div class="paper find"><div class="mock-label">Instagram <span>03</span></div><div class="tiles"><i></i><i></i><i></i></div></div><div class="paper results">${rows}</div>`;
    if(n===2)return `<div class="rack">${[0,1,2,0,2,1].map((k,i)=>`<div class="paper swatch r${k}" style="--i:${i};--k:${k}">${cloth}<span>${'ABC'[k]} · ${i<3?'01':'02'}</span></div>`).join('')}</div>`;
    return `<div class="paper sheet-list"><div class="mock-label">Shooting list <span>A4</span></div>${['A01','B02','C03'].map((x,i)=>`<div class="task r${i}">${cloth}<strong>${x}</strong><span>${bi('上衣','Top')}</span><b></b></div>`).join('')}</div>`;
  }
  function showStep(n){
    phase=n;$('.diagram').dataset.step=String(n);
    $$('.steps button').forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
  }
  function playLabel(){
    const n=$('#play-steps');if(n)n.innerHTML=phaseTimer?bi('暂停','Pause'):(phase===2?bi('再看一次','Replay'):bi('播放步骤','Play steps'));
  }
  function stopDemo(){clearInterval(phaseTimer);phaseTimer=null;playLabel()}
  $('#lab-menu').innerHTML=lab.map((t,i)=>`<button data-tool="${i}" aria-controls="tool"><span class="num">${two(i+1)}</span><span><b>${t.en}</b><small class="cn">${t.zh}</small></span>${spark}</button>`).join('')+
    `<p>${bi('节省约 50% 的时间是同一项工作的前后对比，四个工具未分别计时。','The 60 to 30 minute comparison covers one routine task. Individual tools were not timed.')}</p>`;
  renderLab(0);
  function reel(ids){
    return `<div class="filmrail">${ids.map(id=>{
      const v=films.find(v=>v[0]===id);
      return `<button data-open="play-${id}" ${label('播放 '+v[1],'Play '+v[2])}><span class="still"><img loading="lazy" src="${file(v[3])}" alt=""><i></i><small>0:${two(v[5])}</small></span><span>${bi(v[1],v[2])}</span></button>`
    }).join('')}</div>`;
  }
  let visited;
  try{const list=JSON.parse(read('explored','[]'));visited=new Set(studio.map(s=>s[0]).filter(id=>Array.isArray(list)&&list.includes(id)))}catch{visited=new Set()}
  let night=read('theme')==='night';
  $('#studio').innerHTML=`<div class="wrap">
    <div class="section-top"><div class="heading"><h2 id="studio-title">Creative <i>Studio</i></h2><span class="cn">创意工作室</span></div>
    <div class="studio-controls"><button class="pill quiet compact" id="theme"></button><button class="inline" id="motion"></button></div></div>
    <div class="room"><div class="scene">
      <img class="room-bg" width="1536" height="1024" loading="lazy" src="${file('assets/studio/creative-studio.png')}" alt="Creative Studio" data-label="微缩创意工作室|Miniature creative studio">
      <img class="room-bg night" width="1536" height="1024" alt="">
      <img class="badge fair" src="${file('assets/brand/jinhan-fair-logo.png')}" alt=""><img class="badge jd" src="${file('assets/brand/judydoll-logo.png')}" alt="">
      ${studio.map(([id,z,e],i)=>`<button class="point pt-${i}" data-open="room-${id}" ${label(z,e)}><b>${two(i+1)}</b><span class="tag">${bi(z,e)}</span></button>`).join('')}
      <button class="globe" data-open="globe" ${label('地球仪','Globe')}>${spark}</button>
      <span class="room-spark">${spark}</span>
    </div></div>
    <div class="studio-bottom"><span id="visits" aria-live="polite"></span><button class="inline" data-open="room-jinhan">${bi('带我逛一圈','Tour the studio')}</button>${original('index.html','原版工作室','Original studio')}</div>
    <div class="room-keys">${studio.map(([id,z,e],i)=>`<button data-open="room-${id}">${two(i+1)} &nbsp;${bi(z,e)}</button>`).join('')}</div>
    <div class="screen-head"><h3>${bi('AI 影像放映室','AI screening room')}</h3>${original('archive.html?tab=videos','全部 27 条站内视频','All 27 on-site videos')}</div>
    ${reel(['v08','v10','v11','v09'])}
    <div class="archive">${original('archive.html','六类作品目录','Complete archive')}${original('archive.html?tab=copy','文案原稿','Original copy')}${original('index.html#additional','编辑与海报','Editorial design')}${original('projects.html','更多作品','More work')}</div>
  </div>`;
  function visits(){
    $('#visits').innerHTML=bi('已探索','Explored')+` ${visited.size} / 5 <meter min="0" max="5" value="${visited.size}"></meter>`;
    studio.forEach(([id],i)=>$('.pt-'+i).classList.toggle('visited',visited.has(id)));
  }
  function setScene(){
    const room=$('#studio');
    if(night&&!$('.night').hasAttribute('src')){
      const img=$('.night');img.loading='lazy';img.src=file('assets/studio/creative-studio-night.png');
    }
    room.classList.toggle('nocturne',night);
    $('#theme').setAttribute('aria-pressed',night);
    $('#theme').innerHTML=night?bi('切换到白天','Day studio'):bi('切换到夜晚','Night studio');
    const paused=lowMotion();
    $('#motion').setAttribute('aria-pressed',!!paused);
    $('#motion').disabled=!!(limited||media.matches);
    $('#motion').innerHTML=media.matches||limited?bi('已减少动态效果','Reduced motion'):paused?bi('开启动效','Enable motion'):bi('暂停动效','Pause motion');
    if(paused){stopDemo();$('.scene').removeAttribute('style')}
  }
  $('#theme').onclick=()=>{night=!night;save('theme',night?'night':'day');setScene()};
  $('#motion').onclick=()=>{root.dataset.motion=lowMotion()?'active':'paused';save('motion',root.dataset.motion);setScene()};
  media.addEventListener('change',setScene);
  root.dataset.motion=read('motion','active');if(limited)root.dataset.lite='1';
  setScene();visits();
  const tilt=(el,amt)=>{
    let raf=0;
    el.addEventListener('pointermove',e=>{
      if(lowMotion()||small.matches||e.pointerType==='touch')return;
      const box=el.getBoundingClientRect();
      cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
        el.style.setProperty('--rx',((.5-(e.clientY-box.top)/box.height)*amt)+'deg');
        el.style.setProperty('--ry',(((e.clientX-box.left)/box.width-.5)*amt)+'deg');
      });
    });
    el.addEventListener('pointerleave',()=>{cancelAnimationFrame(raf);el.removeAttribute('style')});
  };
  tilt($('.scene'),5);
  $('#highlights').innerHTML=`<div class="heading"><h2 id="hi-title">Personal <i>Highlights</i></h2><span class="cn">个人荣誉与主持经历</span></div>
    <div class="honor-grid">
      <div class="spoken"><button data-open="voice" class="big-num">180+ <i>h</i></button><h3>${bi('中英文校园讲解','Bilingual campus tours')}</h3><p>${bi('两年间接待中外访客 2,000+ 人，独立为外籍访客撰写讲解稿。','Over two years I welcomed 2,000+ visitors and wrote dedicated tour scripts for international guests.')}</p>
      <button class="inline" data-open="voice">${bi('查看完整经历','Explore my background')}</button></div>
      <div class="awards"><h3>${bi('活动主持','On stage')}</h3><p>${hosting}</p><h3>${bi('奖项选录','Recognition')}</h3>
      ${original('awards.html#award-mandarin-1','全国大学生普通话挑战赛 · 决赛一等奖','National University Mandarin Challenge · First prize in the final','honor')}
      ${original('awards.html#award-dubbing-2','全国大学生配音大赛 · 二等奖','National University Dubbing Competition · Second prize','honor')}
      ${original('awards.html#award-innovation-u','中国国际大学生创新大赛 · 广西赛区银奖（团队成员）','College Students’ Innovation Competition · Guangxi silver (team)','honor')}
      ${original('awards.html','全部荣誉与证明','All awards and evidence')}</div>
    </div><div class="edu"><span>${study}<br>2023.09 – 2027.06 · ${bi('专业排名 3/90','Ranked 3rd of 90')}</span><span>${language}</span></div>`;
  $('#contact').innerHTML=`<div class="wrap"><div class="section-top"><div class="heading"><h2>Get in <i>touch</i></h2><span class="cn">联系我</span></div><button class="sign" data-open="signature" ${label('个人签名','Signature')}>${autograph}</button></div>
    <div class="contact-main">${email}${actions(cv())}</div><div class="tail"><span>© 2027 Lin Su</span>${mini()}<a href="#about">${bi('返回顶部','Back to top')}</a></div></div>`;


  function hr(){
    const hrAdv=bi('能用英语独立推进合作，从筛选达人、谈授权到验收交付，也能把重复的运营工作做成工具。','I negotiate partnerships in English, manage creator selection through to final delivery and build tools to streamline recurring work.');
    return `<div class="hr-main sheet-main">
      <div class="hr-top"><div class="hr-title"><img class="headshot" width="74" height="98" src="${file('assets/portraits/cv.jpg')}" alt="Lin Su"><div><h2 id="sheet-title">${bi('粟琳','Lin Su')} <i> / Chrissy</i></h2><p>${bi('海外品牌营销 · 全球达人合作 · AI 自动化','Global Marketing · Creator Partnerships · AI Automation')}</p></div></div><div>${email}${actions(cv())}</div></div>
      <div class="hr-row"><h3>${bi('职业优势','Profile')}</h3><div>${hrAdv}</div></div>
      <div class="hr-row"><h3>${bi('教育与语言','Education')}</h3><div>${study} · 2023.09 – 2027.06<br>${bi('专业排名 3/90 · 优秀学生一、二等奖学金','Ranked 3rd of 90 · First- and second-class scholarships')}<br>${language}</div></div>
      ${exp.map(p=>`<div class="hr-row"><div><h3>${mark(p.slug)}</h3><span class="date">${bi(...p.date)}</span></div>
        <div><strong>${bi(...p.role)}</strong><p>${bi(...p.lead)}</p><p class="hr-outcomes">${p.stats.map(([n,z,e])=>`<span><b>${n}</b> ${bi(z,e)}</span>`).join('')}</p>${p.slug==='jinhan'?`<small>${bi('增长率较前一周期计算。清洗 600+ 条线索，促成 200+ 位客户进入商务对接。','Growth vs. previous period. 600+ leads qualified, 200+ buyers introduced to exhibitors.')}</small>`:''}
        <button class="inline" data-open="${p.slug}">${bi('完整案例','Case study')}</button></div></div>`).join('')}
      <div class="hr-row"><h3>${bi('双语表达','Communication')}</h3><div>${bi('两年校园双语讲解，累计 180+ 小时，服务中外访客 2,000+ 人。主持银行开业庆典、移动云杯大赛等活动。','180+ hours of bilingual tours for 2,000+ visitors over two years. Hosted a bank opening ceremony and a China Mobile Cloud Cup event.')}</div></div>
      <div class="hr-row"><h3>${bi('AI 与数据','AI & data')}</h3><div>${bi('独立设计达人工作台、资源提取、样衣分图和核对单生成四项工具，一项操作用时从约 60 分钟缩短至 30 分钟。','I built four tools for creator operations, discovery, photo sorting and shoot lists. One task fell from about 60 to 30 minutes.')}<p>ChatGPT · Codex · Claude · ${bi('可灵 · 即梦 · 剪映','Kling · Jimeng · CapCut')} · Canva · Excel (VLOOKUP, SUMIF)</p></div></div>
      ${actions(`<button data-close class="pill dark compact">${bi('返回作品集','Back to portfolio')}</button>${original('recruiters.html','原版作品速览','Original recruiter archive')}`)}</div>`;
  }
  function caseStudy(p,i){
    const links=p.links.map(l=>original(...l)).join('');
    const flow=['需求与选人|Brief & sourcing','试拍|Test shoot','谈判与签约|Terms & signing','寄样|Samples','交付与质检|Delivery & QA'];
    return `<article class="sheet-main case-body" style="--tint:${p.tint}">
      <div class="case-head"><div class="case-art">${cover(i)}</div>
        <div><span class="date">${p.brand} · ${bi(...p.name)}</span><h2 id="sheet-title">${bi(...p.title)}</h2><p>${bi(...p.intro)}</p>${p.role?`<small>${bi(...p.company)}<br>${bi(...p.role)} · ${bi(...p.date)}</small>`:''}</div></div>
      <div class="facts">${p.stats.map(([n,z,e])=>`<div><strong>${n}</strong><small>${bi(z,e)}</small></div>`).join('')}</div>
      <p class="note">${bi(...p.note)}</p>
      ${!i?`<ol class="runway">${flow.map(x=>`<li>${bi(...x.split('|'))}</li>`).join('')}</ol>`:''}
      ${p.paragraphs.map(([z,e,c,d])=>`<div class="chapter"><h3>${bi(z,e)}</h3><p>${bi(c,d)}</p></div>`).join('')}
      ${p.slug==='melbourne'?`<figure class="copy-sample"><img loading="lazy" src="${file('assets/images/page20_img01.jpeg')}" alt="Home Republic · Royal Botanic Gardens"><figcaption><h3>${bi('英文原稿节选','An excerpt from the original')}</h3><blockquote lang="en">“Whether you’re looking for a peaceful escape from the city’s hustle and bustle or a perfect picnic spot, this garden has it all.”</blockquote><p class="cn">无论你想暂时远离城市的喧嚣，还是找一片适合野餐的草地，这座花园都能满足你。</p><small>Home Republic · Melbourne</small></figcaption></figure>`:''}
      ${p.slug==='film'?reel(['v08','v10','v11','v09']):p.slug==='jinhan'?`<button class="inline" data-open="play-throws">${bi('播放毛毯短片','Watch the throws film')}</button>`:''}
      <div class="case-links">${links}</div>
      <div class="case-nav">${mini()}<button class="inline" data-open="${projects[wrap(i+1)].slug}">${bi('下一个','Next')} · ${projects[wrap(i+1)].brand}</button></div></article>`;
  }
  function roomPanel(id){
    const j=studio.findIndex(x=>x[0]===id),[,z,e,obj,thing,i]=studio[j];
    visited.add(id);save('explored',JSON.stringify([...visited]));visits();
    const p=projects[i];
    const more=i===4?`<button class="inline" data-open="play-v08">${bi('先看一支短片','Play a short film')}</button>`:i===5?original('#lab','进入 AI 实验室','Visit AI Lab'):i===2?original('judydoll.html','原版合作记录','Original case'):i===3?original('jinhan.html','原版展会案例','Original case'):original('projects.html#career','求职资讯与排版','Career publication layouts');
    return `<div class="sheet-main room-panel">
      <p class="date">${two(j+1)} / 05 &nbsp; ${bi(obj,thing)}</p><h2 id="sheet-title">${bi(z,e)}</h2>
      <p>${p?bi(...p.lead):bi('把服务说明、招聘资讯和出行路线拆成适合手机阅读的图文，在排版里安排阅读顺序。','I structure service information, job notices and travel itineraries for mobile readers, using layout to guide the eye.')}</p>
      ${actions((p?`<button class="pill dark" data-open="${p.slug}">${bi('查看案例','View case')}</button>`:original('index.html#additional','精选图文与海报','Editorial work','pill dark'))+more)}
      <div class="case-nav"><button class="inline" data-open="room-${studio[(j+4)%5][0]}">${bi('上一件','Previous object')}</button>
      <button class="inline" data-open="room-${studio[(j+1)%5][0]}">${bi('下一件','Next object')}</button></div>
    </div>`;
  }
  function content(key){
    const i=projects.findIndex(p=>p.slug===key);
    if(i!==-1)return ['case',caseStudy(projects[i],i),two(i+1)+' / 07'];
    if(key==='hr')return ['hr',hr(),bi('HR 快速浏览','HR Quick View')];
    if(key==='cv')return ['short',`<div class="sheet-main"><h2 id="sheet-title">${bi('下载简历','Download CV')}</h2>${actions(cv())}</div>`,'Lin Su'];
    if(key==='signature')return ['short',`<div class="sheet-main personal"><h2 id="sheet-title">${bi('先听懂人，再讲好产品。','Listen first. Then tell the product story.')}</h2><p>${bi('谈合作时，我关心对方愿意怎样表达。写内容时，我会想读者下一句会问什么。把重复的事交给工具，就有更多时间听这些答案。','With creators, I want to understand how they like to tell a story. When I write, I imagine what the reader will ask next. Automating repetitive work gives me more time to listen.')}</p><span class="sign">${autograph}</span></div>`,bi('我的工作方式','How I work')];
    if(key==='globe')return ['short',`<div class="sheet-main"><h2 id="sheet-title">${bi('同一个问题，三种语境。','One question, three audiences.')}</h2><p>${bi('观众想看懂什么？在墨尔本，是周末的游览提示。在北美，是眼线笔的使用效果。在锦汉展，是买家能否找到合适的供应商。','What does the audience need to see? In Melbourne, tips for a weekend outing. In the US, eyeliner in use. At JINHAN, a supplier who can meet a buyer’s brief.')}</p>${actions([5,2,3].map(i=>`<button class="inline" data-open="${projects[i].slug}">${projects[i].brand}</button>`).join(''))}</div>`,bi('地球仪','Globe')];
    if(studio.some(x=>'room-'+x[0]===key))return ['short',roomPanel(key.slice(5)),'Creative Studio'];
    const v=films.find(x=>'play-'+x[0]===key);
    if(v)return ['player',`<div class="sheet-main"><h2 id="sheet-title">${bi(v[1],v[2])}</h2><video controls playsinline preload="metadata" src="${file(v[4])}" poster="${file(v[3])}"></video><a class="inline" target="_blank" rel="noopener" href="${file(v[4])}">${bi('单独打开视频','Open video separately')}</a></div>`,'Creative Studio'];
  }
  function halt(){
    const v=$('video',sheet);
    if(v){v.pause();v.removeAttribute('src');v.load()}
    sheet.getAnimations({subtree:true}).forEach(a=>a.cancel());
  }
  function show(key,el,write=true){
    const c=content(key);if(!c)return;
    stopDemo();setMenu(false);
    const from=el?.closest('.jacket')?.getBoundingClientRect();
    if(!sheet.open){lastTrigger=el||document.activeElement;entered=false}
    if(write){
      try{
        const u=new URL(location.href);u.searchParams.set('view',key);
        if(!sheet.open){
          history.pushState({v2panel:true},'',u);entered=true;
        }else history.replaceState(history.state,'',u);
      }catch{}
    }
    halt();sheet.dataset.kind=c[0];$('.path').innerHTML=c[2];body.innerHTML=c[1];
    root.classList.add('locked');
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;$('.x',sheet).focus({preventScroll:true});
    if(c[0]!=='hr'){
      const art=$('.case-art',sheet);
      if(art&&from){
        const to=art.getBoundingClientRect();
        animate(art,[{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width})`},{transform:'none'}],690);
      }else animate(body,[{transform:'translateY(16px)',opacity:.65},{transform:'none',opacity:1}],320);
      $$('.case-head h2,.case-head p,.personal h2',sheet).forEach((el,i)=>animate(el,[{opacity:.45,transform:'translateY(14px)'},{opacity:1,transform:'none'}],560+i*95));
    }
    if(c[0]==='player'&&write)$('video',sheet).play().catch(()=>{});
  }
  function hide(){
    if(!sheet.open)return;
    halt();sheet.close();body.innerHTML='';root.classList.remove('locked');
    if(lastTrigger?.isConnected)lastTrigger.focus({preventScroll:true});
    entered=false;
  }
  function close(){
    if(entered&&history.state?.v2panel){history.back();return}
    try{const u=new URL(location.href);u.searchParams.delete('view');history.replaceState(null,'',u)}catch{}
    hide();
  }
  const currentRoute=()=>new URLSearchParams(location.search).get('view');
  window.addEventListener('popstate',ev=>{
    const key=currentRoute();
    if(key){show(key,null,false);entered=!!ev.state?.v2panel}
    else{
      if(sheet.open){hide();try{const u=new URL(location.href);u.searchParams.set('lang',lang());history.replaceState(history.state,'',u)}catch{}}
    }
  });
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  });
  function setMenu(open){$('.bar').classList.toggle('expanded',open);$('.menu').setAttribute('aria-expanded',String(open))}
  $('.menu').onclick=()=>setMenu(!$('.bar').classList.contains('expanded'));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('.bar').classList.contains('expanded')){setMenu(false);$('.menu').focus()}
    if(e.key==='Escape')document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations===1).forEach(a=>a.finish());
  });
  function jump(id){
    const el=document.getElementById(id);if(!el)return;
    if(sheet.open)hide();
    try{const u=new URL(location.href);u.searchParams.delete('view');u.hash=id;history[history.state?.v2panel?'replaceState':'pushState'](null,'',u)}catch{}
    el.scrollIntoView({behavior:lowMotion()?'instant':'smooth',block:'start'});
    el.setAttribute('tabindex','-1');el.focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    if(!e.target.closest('.menu'))setMenu(false);
    const b=e.target.closest('button,a');if(!b||e.defaultPrevented)return;
    const d=b.dataset;
    if(d.open){e.preventDefault();if(b.closest('.wheel'))pause();show(d.open,b)}
    else if('close' in d)close();
    else if(d.lang)setLang(d.lang);
    else if('dir' in d)select(project+Number(d.dir));
    else if('select' in d)select(Number(d.select));
    else if('tool' in d)renderLab(Number(d.tool));
    else if('phase' in d){stopDemo();showStep(Number(d.phase));playLabel()}
    else if(b.getAttribute('href')?.startsWith('#')){e.preventDefault();jump(b.getAttribute('href').slice(1))}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDemo();$('video',sheet)?.pause()}});
  const links=$$('#nav a');
  let ticking=false;
  function track(){
    ticking=false;
    const point=$('.bar').offsetHeight+innerHeight*.25;
    let n=0;links.forEach((a,i)=>{if($(a.hash).getBoundingClientRect().top<=point)n=i});
    const end=root.scrollHeight-innerHeight;
    if(scrollY>end-4)n=links.length-1;
    links.forEach((a,i)=>{if(n===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    $('.readbar').style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY/Math.max(end,1)))})`;
  }
  function schedule(){if(!ticking){ticking=true;requestAnimationFrame(track)}}
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  const aliases={skills:'lab',awards:'highlights','screening-room':'studio',additional:'studio',main:'about',top:'about','jinhan-work':'work','judydoll-work':'work','home-work':'work'};
  const hash=location.hash.slice(1);
  const old={'jinhan-work':3,'judydoll-work':2,'home-work':5};
  if(Object.hasOwn(old,hash))select(old[hash],true);
  if(hash){const target=document.getElementById(aliases[hash]||hash);if(target)target.scrollIntoView({behavior:'instant'})}
  if(currentRoute())show(currentRoute(),null,false);
  locale();schedule();

})();
