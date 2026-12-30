let state=-1,travel=false,turning=false,back=0,backTimer=0,entered=0,drawer=null;
const body=document.body,wait=ms=>new Promise(res=>setTimeout(res,motion.matches?Math.min(ms,80):ms));
function control(id,label,icon){
 const el=$(id);el.setAttribute('aria-label',label);el.title=label;el.querySelector('use').setAttribute('href','#'+icon)
}
if(!document.fullscreenEnabled)$('#fullscreen').hidden=true;
$('#fullscreen').onclick=async()=>{
 try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}
 catch{$('#fullscreen').hidden=true}
};
document.onfullscreenchange=()=>control('#fullscreen',document.fullscreenElement?tr('Выйти из полноэкранного режима','Exit full screen'):tr('На весь экран','Full screen'),document.fullscreenElement?'small':'full');
$$('button[aria-label]').forEach(b=>b.title=b.getAttribute('aria-label'));
const links=list=>'<div class="links">'+list.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>').join('')+'</div>';
$('#contacts').innerHTML='<a href="mailto:'+profile.email+'">'+profile.email+'</a>'+profile.contacts.map(([title,url],i)=>'<a href="'+url+'" title="'+title+'" aria-label="'+title+'" target="_blank" rel="noopener noreferrer"><span>'+title+'</span><b aria-hidden="true">'+['TG','Bē','in'][i]+'</b></a>').join('');
$('#story').innerHTML=profile.bio.map(t=>'<p>'+t+'</p>').join('');
$('#readBio').onclick=()=>{playEffect('slide');$('#bio').showModal();$('#bio').scrollTop=0};
function caseAsset(key){
 const url='assets/cases/'+key;
 if(key.startsWith('luu-'))return url+'?v=10';
 return /^(jasmine|reels)-/.test(key)?url+'?v=21':url
}
const saveData=navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType);
function preview(p,n,size=(!saveData&&devicePixelRatio>1.3?'lg':'sm')){
 const id=p.order?.[n]??n;
 return 'assets/cases/preview/'+size+'/'+p.id+'-'+id+'.webp?v=1'
}
function projectTitle(p){
 return p.nda?p.title+'&nbsp;<small class="ndaMark">[NDA]</small>':p.title
}
const allProjects=tr('Все','All');
for(const section of [allProjects,...new Set(projects.map(p=>p.tab))]){
 const b=document.createElement('button');
 b.textContent=section;b.setAttribute('aria-pressed',section===allProjects);
 b.onclick=()=>{
  $$('#filters button').forEach(el=>el.setAttribute('aria-pressed',el===b));
  $$('#grid .project').forEach((el,i)=>el.hidden=section!==allProjects&&projects[i].tab!==section);
  $('#work .glass').scrollTop=0
 };
 $('#filters').append(b)
}
projects.forEach((p,i)=>{
 const b=document.createElement('button');b.className='project';
 b.innerHTML='<div class="media" style="background-color:'+(p.bg||'#e6ebf1')+'"><img loading="lazy" decoding="async" alt="" style="object-position:'+p.pos+';object-fit:'+p.fit+'">'+(p.video?'<i aria-hidden="true">▶</i>':'')+'</div><b>'+projectTitle(p)+'</b><span>'+p.category+'</span>';
 b.querySelector('img').src=caseAsset(p.id+'-cover.webp');
 if(!saveData&&p.id!=='bear'){
  let timer;
  b.onpointerenter=e=>{
   if(e.pointerType!=='mouse')return;
   timer=setTimeout(()=>{const img=new Image();img.fetchPriority='low';img.src=preview(p,0)},120)
  };
  b.onpointerleave=()=>clearTimeout(timer)
 }
 b.onclick=()=>projectView(i);$('#grid').append(b)
});
const zoomIcon='<svg><use href="#zoom"/></svg>';
const photo=$('#photo'),big=$('#enlarge');
function zoomPhoto(img){
 big.classList.remove('large');big.firstChild.src=img.src;big.firstChild.alt=img.alt;
 big.firstChild.className=img.className;
 photo.showModal();photo.scrollTo(0,0);
 if(img.dataset.full){
  const full=new Image(),current=img.src;
  full.src=img.dataset.full;
  full.decode().then(()=>{
   if(photo.open&&big.firstChild.src===current)big.firstChild.src=full.src
  }).catch(()=>{})
 }
}
big.onclick=e=>{
 const r=big.firstChild.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 if(big.classList.toggle('large'))photo.scrollTo(x*big.offsetWidth-photo.clientWidth/2,y*big.offsetHeight-photo.clientHeight/2);
 else photo.scrollTo(0,0)
};
function projectView(i){
 playEffect('slide');
 const p=projects[i],d=$('#detail'),board=p.id==='bear',social=p.tab===tr('Соцсети','Social media')&&!board;
 const asset=n=>p.order?.[n]??n,loop=n=>p.loops?.includes(asset(n)),file=(n,ext='webp')=>caseAsset(p.id+'-'+asset(n)+'.'+ext);
 const telegram=p.id==='rihanna';
 d.dataset.kind=board?'board':social?'post':p.video?'film':'brand';
 const postHead='<div class="account"><img alt=""><div><b>'+profile.name+'</b><small>'+(telegram?'Telegram':'Instagram')+'</small></div><output></output></div>';
 const visual=((p.video||p.loops)?'<video hidden controls playsinline preload="metadata"></video>':'')+(p.video?'':'<button class="slide" aria-label="'+tr('Открыть изображение крупно','View full-size image')+'"><img alt="">'+(social?'':zoomIcon)+'</button>');
 const navigation='<div class="film"><button class="prev" aria-label="'+tr('Назад по галерее','Previous slide')+'">‹</button><div class="filmstrip"></div><button class="next" aria-label="'+tr('Дальше по галерее','Next slide')+'">›</button>'+(social?'<button class="postZoom" aria-label="'+tr('Увеличить публикацию','Enlarge post')+'">'+zoomIcon+'</button>':'<output></output>')+'</div>';
 const media=board?'<div class="sizes"></div>':(social?postHead:'')+'<div class="zoomWrap">'+visual+'</div>'+navigation+(p.video?'<div class="movieInfo"><strong></strong></div>':'');
 $('#project').innerHTML='<h2>'+projectTitle(p)+'</h2><div class="projectBody"><div class="visual">'+media+'</div><aside><p class="description"></p>'+links(p.links)+'</aside></div>';
 $('#project .description').textContent=p.desc;
 const strip=$('.filmstrip'),movie=$('#project video'),slide=$('.slide');
 const prepared=new Map();
 function prepareNeighbors(){
  if(saveData)return;
  // Keep adjacent frames decoded while the dialog is open. Never preload video streams.
  const nearby=new Set([1,2,-1].map(delta=>(pos+delta+p.count)%p.count));
  nearby.delete(pos);
  for(const n of prepared.keys())if(!nearby.has(n))prepared.delete(n);
  for(const n of nearby){
   if(prepared.has(n))continue;
   const img=new Image();
   img.fetchPriority='low';img.src=preview(p,n);
   prepared.set(n,img);
   img.decode().catch(()=>{})
  }
 }
 let pos=0;
 if(board){
  const labels=arcadeEnglish?['Banner · 1.91:1','Post · 4:5','Story · 9:16','Square · 1:1']:['Баннер · 1,91:1','Пост · 4:5','История · 9:16','Квадрат · 1:1'];
  for(let n=0;n<p.count;n++){
   const b=document.createElement('button'),img=new Image();
   img.src=file(n);img.alt=p.title+' — '+labels[n];b.title=labels[n];b.setAttribute('aria-label',tr('Увеличить ','Enlarge ')+labels[n].toLowerCase().replace('история','историю'));
   b.append(img);b.onclick=()=>zoomPhoto(img);$('.sizes').append(b)
  }
 }else{
  if(social){$('.account img').src=portraits[6].src;$('.postZoom').onclick=()=>slide.click()}
  for(let n=0;n<p.count;n++){
   const b=document.createElement('button');
   b.setAttribute('aria-label',p.names?.[n]||(loop(n)?tr('Анимация ','Animation '):tr('Изображение ','Image '))+(n+1));
   if(!social){
    const img=new Image();img.fetchPriority='low';img.alt='';b.append(img);
    if(loop(n))b.className='clipThumb'
   }
   b.onclick=()=>switchPage(n);strip.append(b)
  }
  $('.prev').onclick=()=>switchPage(pos-1);
  $('.next').onclick=()=>switchPage(pos+1)
 }
 function switchPage(n){
  pos=(n+p.count)%p.count;
  const isLoop=loop(pos),showFilm=Boolean(p.video||isLoop);
  if(movie){movie.pause();movie.hidden=!showFilm}
  if(slide)slide.hidden=showFilm;
  if(showFilm){
   movie.poster=preview(p,pos);movie.src=file(pos,'webm');
   movie.setAttribute('aria-label',p.names?.[pos]||p.title+tr(', анимация ',', animation ')+(pos+1));
   if(isLoop){
    movie.muted=true;movie.loop=true;
    if(!motion.matches)movie.play().catch(()=>{})
   }else $('.movieInfo strong').textContent=p.names[pos]
  }else{
   const img=slide.querySelector('img');
   img.fetchPriority='high';img.dataset.full=file(pos);
   img.onerror=()=>{img.onerror=null;img.src=img.dataset.full};
   img.src=preview(p,pos);img.alt=p.title+(p.nda?' [NDA]':'')+tr(', изображение ',', image ')+(pos+1);
   img.className=p.id==='luu'&&asset(pos)===3?'onPaper':''
  }
  if(d.open)prepareNeighbors();
  $('#project output').textContent=(pos+1)+' / '+p.count;
  [...strip.children].forEach((b,j)=>b.setAttribute('aria-current',j===pos));
  const active=strip.children[pos];
  strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.clientWidth)/2
 }
 if(slide){
  let origin=null,swiped=false;
  slide.onclick=()=>{if(!swiped)zoomPhoto(slide.firstChild);swiped=false};
  slide.onpointerdown=e=>{origin={x:e.clientX,y:e.clientY};swiped=false;slide.setPointerCapture(e.pointerId)};
  slide.onpointercancel=()=>origin=null;
  slide.onpointerup=e=>{
   if(!origin)return;
   const dx=e.clientX-origin.x;
   swiped=Math.abs(dx)>40&&Math.abs(dx)>Math.abs(origin.y-e.clientY)*1.35;
   if(swiped)switchPage(pos+(dx<0?1:-1));
   origin=null
  };
  slide.ondragstart=e=>e.preventDefault()
 }
 if(!board)d.onkeydown=e=>{
  if(e.target!==movie&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
   e.preventDefault();switchPage(pos+(e.key==='ArrowLeft'?-1:1))
  }
 };
 d.addEventListener('close',()=>{
  prepared.clear();
  if(movie){movie.pause();movie.removeAttribute('src');movie.load()}
  d.onkeydown=null;$('#project').replaceChildren()
 },{once:true});
 if(!board){
  // Queue the visible slide before thumbnails can occupy every connection.
  switchPage(0);
  strip.querySelectorAll('img').forEach((img,n)=>img.src=preview(p,n,'thumb'));
  prepareNeighbors()
 }
 d.showModal();d.scrollTop=0
}
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('pointerdown',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
 d.addEventListener('close',()=>{entered=performance.now();resetBack()});
});
$('#album').onclick=()=>{if(!turning&&!travel)openCollection()};
function pose(i,t){
 hall.move(i,t);
 $('#shade').style.setProperty('--dimming',i===1&&body.classList.contains('physical')?0:Math.min(1,Math.max(0,(t-.2)/.74)));
}
async function walk(i,forward,from=0){
 let start=performance.now();
 await new Promise(res=>{
  function step(t){
    let k=motion.matches?1:Math.min(1,Math.max(0,(t-start)/(forward?860:760)));
    let p=k*k*(3-2*k);
    pose(i,forward?p:(1-p)*(1-from));if(k<1)requestAnimationFrame(step);else res()
  }
  requestAnimationFrame(step)
 })
}
function resetBack(){
 clearTimeout(backTimer);back=0;$('#progress').style.setProperty('--progress',0);
 if(state>=0&&!travel){pose(state,1);drawer.style.transform='';drawer.style.opacity=''}
}
async function leave(){
 if(state<0||travel||turning)return;
 travel=true;const old=state;
 body.dataset.state='travel';drawer.hidden=true;
 if(old===2)runner.hide();
 const from=Math.min(.142,back/800);resetBack();
 playEffect('away');
 await walk(old,false,from);state=-1;travel=false;drawer=null;
 body.dataset.state='home';$('#hall').inert=false;
 if(lastKeyboard)hall.hotspots[old].focus({preventScroll:true});
}
async function enter(n){
 if(travel||turning||state===n)return;
 if(state>=0)await leave();
 if(travel)return;travel=true;state=n;
 $('#hall').inert=true;hall.highlight(-1);body.dataset.state='travel';
 playEffect('enter');await walk(n,true);
 const name=choices[n].panel;body.dataset.state=name;
 drawer=$('#'+name);drawer.hidden=false;drawer.style.opacity='';drawer.style.transform='';drawer.style.animation='';
 if(drawer.querySelector('.glass'))drawer.querySelector('.glass').scrollTop=0;
 if(n===1)resetCrank();if(n===2)runner.show();
 travel=false;entered=performance.now();
 if(lastKeyboard)drawer.querySelector('button,a')?.focus({preventScroll:true});
}
let lastKeyboard=false;
document.addEventListener('keydown',e=>{
 lastKeyboard=true;
 if($('dialog[open]')||travel||e.defaultPrevented||body.classList.contains('playing'))return;
 if(e.key==='Escape'){leave();return}
 if(state===-1&&['1','2','3'].includes(e.key))enter(Number(e.key)-1);
 if(state<0&&['ArrowLeft','ArrowRight'].includes(e.key))hall.slide(e.key==='ArrowLeft'?-285:285)
});
let startTouch=null,dragDist=0;
document.addEventListener('pointerdown',e=>{
 lastKeyboard=false;dragDist=0;
 if($('dialog[open]')||travel||body.classList.contains('playing')||e.target.closest('#handle,.controls,footer,#player'))return;
 startTouch={x:e.clientX,y:e.clientY,pan:e.clientX,scroll:drawer?.querySelector('.glass')?.scrollTop||0,id:e.pointerId};
});
let backSince=0,atEnd=0;
function bringBack(v,kind='wheel'){
 const now=performance.now();
 if(state<0||travel||turning||now-entered<440||body.classList.contains('playing'))return;
 const long=state===0,limit=kind==='touch'?(long?Math.min(215,innerHeight*.29):97):(long?555:125);
 if(!back)backSince=now;
 back=Math.max(0,back+v);clearTimeout(backTimer);
 const f=Math.min(1,back/limit,long&&kind==='wheel'?(now-backSince)/435:1);
 if(f>=1){leave();return}
 $('#progress').style.setProperty('--progress',f);
 if(!motion.matches){drawer.style.animation='none';drawer.style.transform='scale('+(1-f*.12)+')';drawer.style.opacity=1-f*.47;pose(state,1-f*.142)}
 backTimer=setTimeout(resetBack,kind==='touch'?680:long?370:260)
}
document.addEventListener('pointermove',e=>{
 if(!startTouch||startTouch.id!==e.pointerId||travel)return;
 let dx=e.clientX-startTouch.x,dy=e.clientY-startTouch.y;dragDist=Math.max(dragDist,Math.hypot(dx,dy));
 if(state<0&&hall.narrow&&Math.abs(dx)>5){hall.slide(startTouch.pan-e.clientX);startTouch.pan=e.clientX}
 if(e.pointerType!=='touch'&&state>=0&&!startTouch.scroll&&dy>12&&dy>Math.abs(dx)&&!$('dialog[open]'))bringBack(dy-back-12,'touch')
});
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{startTouch=null});
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||$('dialog[open]')||travel||body.classList.contains('playing'))return;
 if(state<0){if(hall.narrow)hall.slide(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY);return}
 const glass=drawer?.querySelector('.glass'),now=performance.now();
 const dy=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?120:1);
 if(glass&&glass.scrollHeight>glass.clientHeight+2){
  if(dy<=0||glass.scrollTop+glass.clientHeight+2<glass.scrollHeight){
   if(back)resetBack();
   atEnd=now;
   if(!glass.contains(e.target)){e.preventDefault();glass.scrollTop+=dy}
   return
  }
  // Momentum from browsing the last row is never an exit gesture.
  if(state===0&&now-atEnd<190){atEnd=now;return}
 }
 e.preventDefault();
 if(dy>0)bringBack(Math.min(155,dy));else resetBack()
},{passive:false});
let pullY=null;
window.addEventListener('touchstart',e=>{
 pullY=state>=0&&!travel&&!$('dialog[open]')&&!body.classList.contains('playing')&&!e.target.closest('#handle,#player,footer')&&!(drawer?.querySelector('.glass')?.scrollTop>0)?e.touches[0].clientY:null
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(pullY===null||state<0||travel||$('dialog[open]')||e.touches.length!==1)return;
 const dist=e.touches[0].clientY-pullY;
 if(dist<-5){pullY=null;return}
 if(dist>10){if(e.cancelable)e.preventDefault();bringBack(dist-10-back,'touch')}
},{passive:false});
window.addEventListener('touchend',()=>{pullY=null;if(back&&!travel)resetBack()},{passive:true});
hall.hotspots.forEach((el,i)=>{
 el.onclick=()=>{if(dragDist<10)enter(i)};
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enter(i)}};
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')playEffect('hover')});
});
const crank=$('#handle'),balls=[];
if(!body.classList.contains('physical')){
 for(const [row,count] of [5,4,3,1].entries())for(let col=0;col<count;col++){
   const b=document.createElement('div');b.className='ball';
   const x=50-count*9.55+1.15+col*19.1+(row===3?8:0);
   b.style.cssText='left:'+x+'%;bottom:'+(1.5+row*17.6)+'%;--r:'+(Math.random()*150-75)+'deg;--c:'+['#ff3082','#64c4ff','#ffd54a','#ea71eb','#96e6ac'][(col*7+row)%5];
   $('#capsules').append(b);balls.push(b)
 }
}
function resetCrank(){
 hall.crank(0);
 crank.style.transition='none';crank.style.transform='rotate(0deg)';

 $('#spinHint').textContent=tr('Поверните ручку или нажмите на неё','Turn or tap the handle');
 crank.removeAttribute('aria-disabled')
}
let grip=null,rotation=0;
function angle(e){
 const r=crank.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI
}
crank.onpointerdown=e=>{
 if(turning||travel||e.button!==0)return;
 rotation=0;grip=angle(e);crank.setPointerCapture(e.pointerId);crank.style.transition='none'
};
crank.onpointermove=e=>{
 if(grip===null||turning)return;
 const a=angle(e);let delta=(a-grip+540)%360-180;grip=a;
 rotation+=delta;crank.style.transform='rotate('+rotation+'deg)';
 hall.crank(rotation);
 if(Math.abs(rotation)>=235){grip=null;spin()}
};
crank.onpointerup=()=>{if(grip!==null){grip=null;spin()}};
crank.onpointercancel=()=>{grip=null;rotation=0;if(!turning)resetCrank()};
crank.onclick=()=>{if(!turning)spin()};
function pick(){
 const weights=[28,28,16,16,9,3];
 const pool=weights.map((_,i)=>i).filter(i=>collected.size===weights.length||!collected.has(i));
 let r=Math.random()*pool.reduce((sum,i)=>sum+weights[i],0);
 for(const i of pool)if((r-=weights[i])<0)return i;
 return pool.at(-1)
}
async function spin(){
 if(turning||state!==1||travel||$('dialog[open]'))return;
 turning=true;resetBack();crank.setAttribute('aria-disabled','true');hall.crank(null);
 const draw=window.arcadeAPI?.draw(),sign=rotation<0?-1:1;
 $('#spinHint').textContent=tr('Кто внутри?', 'Who’s inside?');
 crank.style.transition='transform .9s cubic-bezier(.2,.3,.3,1)';
 crank.style.transform='rotate('+sign*360+'deg)';rotation=0;
 balls.forEach((b,i)=>{
   if(!motion.matches)b.animate([{translate:'0 0',rotate:'0deg'},{translate:(Math.random()-.5)*45+'% -'+(36+Math.random()*65)+'%',rotate:(i%2?1:-1)*120+'deg'},{translate:'0 0',rotate:'0deg'}],{duration:390+Math.random()*220,delay:Math.random()*170,easing:'ease-in-out',iterations:2});
 });
 playEffect('crank');
 await wait(815);
 const prize=await draw;
 const n=prize?.card??pick();
 const r=$('.hatch').getBoundingClientRect();
 const origin=crank.slotOrigin||{x:r.left+r.width/2,y:r.top+r.height/2,size:r.height};
 const reveal=$('#unveil');
 await ticketReady(n);
 reveal.classList.add('dispense');
 const drop=setTimeout(()=>playEffect('drop'),motion.matches?0:151);
 const lid=setTimeout(()=>playEffect('slide'),motion.matches?220:1695);
 try{
   await toy.unbox(n,origin,$('#prizeBox'))
 }finally{
   clearTimeout(drop);clearTimeout(lid);reveal.classList.remove('dispense');
   $('#figure').prepend($('#renderToy'));turning=false;resetCrank()
 }
 unlockCard(n);
 if(prize)window.arcadeAPI.apply(prize);
 else window.arcadeAPI?.sync();
 playEffect('reveal');showPrize(n)
}
$('#again').onclick=()=>{$('#prize').close();spin()};
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(el&&!el.matches('#handle,#jump,#hold,#playRun,#resume,#sound,.project,.chips button,.slot,#again'))playEffect((el.id==='download'||el.id==='savePolina')?'save':'click')
},true);

// Keep a language change in the same cabinet, without adding navigation state to shared URLs.
const langResumeKey = 'zagoskina.arcade.languageSwitch';
$('#language a[href]').addEventListener('click', e => {
 if (travel || turning || body.classList.contains('playing')) { e.preventDefault(); return; }
 if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button || state < 0) return;
 const filter = $$('#filters button').findIndex(b => b.getAttribute('aria-pressed')==='true');
 const snapshot = {lang:e.currentTarget.lang, state, filter, top:$('#work .glass').scrollTop, time:Date.now()};
 try { sessionStorage.setItem(langResumeKey, JSON.stringify(snapshot)); } catch {}
});
try {
 const saved = JSON.parse(sessionStorage.getItem(langResumeKey));
 sessionStorage.removeItem(langResumeKey);
 if (saved?.lang===document.documentElement.lang && Date.now()-saved.time<15000 && [0,1,2].includes(saved.state)) {
  enter(saved.state).then(()=>{
   if (saved.state!==0) return;
   if(saved.filter>0) $$('#filters button')[saved.filter]?.click();
   $('#work .glass').scrollTop=saved.top;
  });
 }
} catch {}
