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
    const dest=p?file(p)+(p.includes('?')?'&':'?')+'lang='+lang()+(h?'#'+h:''):url;
    return `<a class="${cls}" ${p?'data-original target="_blank" rel="noopener noreferrer"':''} href="${dest}">${bi(zh,en)}</a>`;
  };
  const read=(k,d='')=>{try{return localStorage.getItem('lin-studio-'+k)||d}catch{return d}};
  function save(k,v){try{localStorage.setItem('lin-studio-'+k,v)}catch{}}
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const small=matchMedia('(max-width: 800px)');
  const limited=!!(navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2);
  const lowMotion=()=>media.matches||limited||root.dataset.motion==='paused';
  const sheet=$('#sheet'), body=$('#sheet-body');
  let project=0,tool=0,phase=0,phaseTimer,route='',lastTrigger=null,entered=false;
  const actions=(str)=>`<div class="actions">${str}</div>`;
  const spark='<svg class="spark" aria-hidden="true"><use href="#spark"/></svg>';
  const autograph='<svg aria-hidden="true"><use href="#autograph"/></svg>';
  const download='<svg aria-hidden="true"><use href="#download"/></svg>';
  function cv(){
    return `<a download="Lin-Su-CV-ZH.pdf" class="pill dark" href="${file('assets/documents/su-lin-resume-zh.pdf')}">${download} 中文简历 · PDF</a><a download="Lin-Su-CV-EN.pdf" class="pill quiet" href="Lin-Su-CV-EN.pdf">${download} English CV · PDF</a>`;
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
    const items=sheet.open?$$('.sheet-main, #sheet-title, .chapter, .hr-row, .facts, .case-links',sheet):$$('main section,.role-row,.bench,.scene,.filmrail,.honor-grid,footer');
    const edge=sheet.open?sheet.getBoundingClientRect().top+76:$('.bar').offsetHeight+14;
    const pinned=sheet.open?null:$('main section,footer').find(n=>Math.abs(n.getBoundingClientRect().top-$('.bar').offsetHeight)<96);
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
  $('#jobs').innerHTML=exp.map(p=>`<article class="role-row">
    <div class="who"><span class="date">${bi(...p.date)}</span><h3>${p.slug==='melbourne'?'Home Republic':p.brand}</h3><small>${bi(...p.company)}</small></div>
    <div class="job"><h4>${bi(...p.role)}</h4><p>${bi(...p.lead)}</p><p class="outcome">${bi(...p.result)}</p></div>
    <button class="inline" data-open="${p.slug}" ${label(p.brand+' 完整案例',p.brand+' case study')}>${bi('完整案例','View case')}</button>
  </article>`).join('');

  // The textile cover is an editorial illustration. No internal shooting assets.
  function pleats(){
    const lines=Array.from({length:100},(_,i)=>{
      const t=i/99,s=Math.sin(5*t+1.3),l=55+35*Math.sin(9*t+.4)**2;
      return `<path stroke="hsl(${220+12*t} 40% ${l}%)" stroke-width="${1.4+t}" d="M-20 ${139+173*t} C${120+t*140} ${-45+410*t} ${65+165*t} ${495-440*t} 344 ${159+115*t+70*s}"/>`;
    });
    return `<svg class="silk" viewBox="0 0 320 420" preserveAspectRatio="none" aria-hidden="true" fill="none">${lines.join('')}</svg>`;
  }
  const textile=pleats();
  const art=[
    `<b class="s-logo">SHEIN</b>${textile}`,
    `<b class="a-logo">AI <i>Lab</i></b><span class="shards">${'<i></i>'.repeat(11)}</span>`,
    `<img class="j-logo" src="${file('assets/brand/judydoll-logo.png')}" alt=""><span class="petals">${'<i></i>'.repeat(6)}</span>`,
    `<img class="art-full" loading="lazy" src="${file('assets/images/field-02.png')}" alt=""><img class="f-logo" src="${file('assets/brand/jinhan-fair-logo.png')}" alt="">`,
    `<img class="art-full" loading="lazy" src="${file('assets/posters/v08.jpg')}" alt=""><b class="a-logo">Still <i>life</i></b>`,
    `<span class="garden"><img src="${file('assets/images/page20_img01.jpeg')}" alt="" loading="lazy"></span><b class="a-logo">Melbourne</b>`,
    `<b class="a-logo"><i>On</i> Air</b><span class="voiceprint">${Array.from({length:55},(_,i)=>`<i style="height:${10+74*Math.sin(i*.147)**2*(.3+.7*Math.sin(i*1.2)**2)}%"></i>`).join('')}</span>`
  ];
  function cover(i){
    return `<span class="cover art-${i}" aria-hidden="true">${art[i]}<span class="colophon"><small>LS / ${two(i+1)}</small>${bi(...projects[i].name)}</span></span>`;
  }
  const arc=$('#arc'),section=$('#work'),directory=$('#directory');
  const wrap=i=>(i%7+7)%7;
  const delta=i=>wrap(i-project+3)-3;
  let drag=null,blockClick=false;
  arc.innerHTML='<div class="track" aria-hidden="true"></div>'+projects.map((p,i)=>`<button class="jacket" draggable="false" data-open="${p.slug}" ${label(p.brand+' · '+p.name[0],p.brand+' · '+p.name[1])}>${cover(i)}</button>`).join('');
  const jackets=$$('.jacket',arc);
  directory.innerHTML=projects.map((p,i)=>`<button data-select="${i}"><span>${two(i+1)}</span>${p.brand}</button>`).join('');
  $('#catalog').innerHTML=projects.map((p,i)=>`<button data-open="${p.slug}"><small>${two(i+1)}</small><strong>${p.brand}</strong><span>${bi(...p.name)}</span><i>${bi('查看案例','View case')}</i></button>`).join('');
  function layout(offset=0){
    const mobile=small.matches;
    jackets.forEach((el,i)=>{
      let d=delta(i)+offset,a=Math.abs(d);
      const x=Math.sin(d*.316)*(mobile?232:217);
      const y=(1-Math.cos(d*.316))*(mobile?176:195);
      const z=1-.175*Math.min(a,1)-.14*Math.max(a-1,0);
      el.style.transform=`translate3d(calc(-50% + ${x}%),calc(-50% + ${y}%),0) rotate(${d*(mobile?11:13)}deg) scale(${z})`;
      el.style.zIndex=String(30-Math.round(a*8));
      el.style.opacity=a>2.62?'0':String(Math.max(.22,1-.32*a));
      el.style.visibility=a>2.62?'hidden':'visible';
      el.tabIndex=delta(i)===0?0:-1;
      el.toggleAttribute('data-current',i===project);
      el.setAttribute('aria-hidden',String(a>2.62));
    });
  }
  function select(index,initial=false){
    project=wrap(index);
    const p=projects[project];
    section.style.setProperty('--tint',p.tint);
    $$('#directory button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===project));
    $('#feature').innerHTML=`<div class="folio-no">${two(project+1)} <i></i> 07</div><h3>${p.brand}</h3><h4>${bi(...p.name)}</h4><p>${bi(...p.lead)}</p><b>${bi(...p.result)}</b>
      <button class="pill dark compact" data-open="${p.slug}">${bi('查看完整案例','Read the full case')}</button>`;
    if(!initial)animate($('#feature'),[{transform:'translateY(8px)',opacity:.6},{transform:'translateY(0)',opacity:1}],300);
    const moveFocus=jackets.includes(document.activeElement);
    layout();
    if(moveFocus)jackets[project].focus({preventScroll:true});
  }
  function switchView(){
    const list=$('#catalog').hidden;
    $('#catalog').hidden=!list;$('.wheel').hidden=list;
    $('#list-toggle').setAttribute('aria-expanded',list);
    $('#list-toggle').innerHTML=`<span class="list-glyph" aria-hidden="true"></span>`+(list?bi('项目轮盘','Gallery'):bi('项目列表','List view'));
  }
  $('#catalog').hidden=false;switchView();
  $('#list-toggle').onclick=switchView;
  select(0,true);
  small.addEventListener('change',()=>layout());
  section.addEventListener('keydown',e=>{
    if($('.wheel').hidden||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    select(e.key==='Home'?0:e.key==='End'?6:project+(e.key==='ArrowLeft'?-1:1));
    if(e.target.closest('#directory'))directory.children[project].focus({preventScroll:true});
  });
  arc.addEventListener('dragstart',e=>e.preventDefault());
  arc.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    blockClick=false;
    drag={x:e.clientX,y:e.clientY,prev:e.clientX,t:e.timeStamp,id:e.pointerId,v:0,moving:false};
  });
  arc.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.moving){
      if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;return}
      if(Math.abs(dx)<7)return;
      arc.setPointerCapture(e.pointerId);arc.classList.add('dragging');drag.moving=true;
    }
    drag.v=.4*drag.v+.6*(e.clientX-drag.prev)/Math.max(9,e.timeStamp-drag.t);
    drag.t=e.timeStamp;drag.prev=e.clientX;
    layout(Math.max(-.92,Math.min(.92,dx/(jackets[project].offsetWidth*.85))));
  });
  function finish(e){
    if(!drag||e.pointerId!==drag.id)return;
    // Moving capture from a touch target to its parent also fires a bubbling
    // lostpointercapture on the old target. Keep tracking the active parent.
    if(e.type==='lostpointercapture'&&(e.target!==arc||arc.hasPointerCapture(e.pointerId)))return;
    const d=drag;drag=null;
    if(!d.moving)return;
    arc.classList.remove('dragging');blockClick=true;
    const speed=e.timeStamp-d.t>80?0:d.v;
    const travel=e.clientX-d.x+Math.max(-100,Math.min(100,speed*110));
    if(e.type==='pointerup'&&Math.abs(travel)>36)select(project-Math.sign(travel)*(Math.abs(travel)>jackets[project].offsetWidth*1.25?2:1));
    else layout();
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(k=>arc.addEventListener(k,finish));
  arc.addEventListener('click',e=>{if(blockClick&&e.detail){e.stopPropagation();blockClick=false}},true);
  // Never register a wheel listener. Vertical touch movement belongs to the page.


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
    `<p>${bi('60 至 30 分钟为一项常规工作的实测估时。各工具没有单独计时。','The 60 to 30 minute comparison covers one routine task. Individual tools were not timed.')}</p>`;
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
  tilt($('.scene'),5);tilt($('.prints'),9);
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
      <div class="hr-top"><div><h2 id="sheet-title">${bi('粟琳','Lin Su')} <i> / Chrissy</i></h2><p>${bi('海外品牌营销 · 全球达人合作 · AI 自动化','Global Marketing · Creator Partnerships · AI Automation')}</p></div><div>${email}${actions(cv())}</div></div>
      <div class="hr-row"><h3>${bi('职业优势','Profile')}</h3><div>${hrAdv}</div></div>
      <div class="hr-row"><h3>${bi('教育与语言','Education')}</h3><div>${study} · 2023.09 – 2027.06<br>${bi('专业排名 3/90 · 优秀学生一、二等奖学金','Ranked 3rd of 90 · First- and second-class scholarships')}<br>${language}</div></div>
      ${exp.map(p=>`<div class="hr-row"><div><h3>${p.brand==='Melbourne'?'Home Republic':p.brand}</h3><span class="date">${bi(...p.date)}</span></div>
        <div><strong>${bi(...p.role)}</strong><p>${bi(...p.lead)} ${bi(...p.result)}</p>${p.slug==='shein'?`<p>${bi('推进合作 20+，涉及服装 300+ 件。','20+ negotiations covering 300+ garments.')}</p>`:''}
        <button class="inline" data-open="${p.slug}">${bi('完整案例','Case study')}</button></div></div>`).join('')}
      <div class="hr-row"><h3>${bi('AI 与数据','AI & data')}</h3><div>${bi('独立设计达人工作台、资源提取、样衣分图和核对单生成四项工具，一项操作用时从约 60 分钟缩短至 30 分钟。','I built four tools for creator operations, discovery, photo sorting and shoot lists. One task fell from about 60 to 30 minutes.')}<p>ChatGPT · Codex · Claude · ${bi('可灵 · 即梦 · 剪映','Kling · Jimeng · CapCut')} · Canva · Excel (VLOOKUP, SUMIF)</p></div></div>
      ${actions(`<button data-close class="pill dark compact">${bi('返回作品集','Back to portfolio')}</button>${original('recruiters.html','原版作品速览','Original recruiter archive')}`)}</div>`;
  }
  function caseStudy(p,i){
    const links=p.links.map(l=>original(...l)).join('');
    const flow=['需求与选人|Brief & sourcing','试拍|Test shoot','谈判与签约|Terms & signing','寄样|Samples','交付与质检|Delivery & QA'];
    return `<article class="sheet-main case-body" style="--tint:${p.tint}">
      <div class="case-head"><div class="case-art">${cover(i)}</div>
        <div><span class="date">${p.brand} · ${bi(...p.name)}</span><h2 id="sheet-title">${bi(...p.title)}</h2><p>${bi(...p.intro)}</p>${p.role?`<small>${bi(...p.company)}<br>${bi(...p.role)} · ${bi(...p.date)}</small>`:''}</div></div>
      ${!i?`<ol class="runway">${flow.map(x=>`<li>${bi(...x.split('|'))}</li>`).join('')}</ol>`:''}
      ${p.paragraphs.map(([z,e,c,d])=>`<div class="chapter"><h3>${bi(z,e)}</h3><p>${bi(c,d)}</p></div>`).join('')}
      ${p.slug==='film'?reel(['v08','v10','v11','v09']):p.slug==='jinhan'?`<button class="inline" data-open="play-throws">${bi('播放毛毯短片','Watch the throws film')}</button>`:''}
      <div class="facts">${p.stats.map(([n,z,e])=>`<div><strong>${n}</strong><small>${bi(z,e)}</small></div>`).join('')}</div>
      <p class="note">${bi(...p.note)}</p>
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
    route=key;
    halt();sheet.dataset.kind=c[0];$('.path').innerHTML=c[2];body.innerHTML=c[1];
    root.classList.add('locked');
    if(!sheet.open)sheet.showModal();
    if(lowMotion())root.dataset.simple='1';else delete root.dataset.simple;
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
    route='';entered=false;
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
    if(d.open){e.preventDefault();show(d.open,b)}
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
    let n=links.findLastIndex(a=>$(a.hash).getBoundingClientRect().top<=point);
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
