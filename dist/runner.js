// Polina is an always available character. The gacha album has its own six slots.
const runner=(()=>{
 const $d=$('#doll'),player=$('#player'),track=$('#track'),city=$('#city'),ctx=city.getContext('2d',{alpha:false,willReadFrequently:true}),game=$('#run'),round=$('#round');
 let frame,model,scene,camera,renderer,drag=null,angle=-.17,auto=true,mode='hidden',previous=0;
 const tau=2*Math.PI;
 function createDoll(){
   if(renderer||player.classList.contains('still'))return;
   const gl=$d.getContext('webgl2',{alpha:true,antialias:true})||$d.getContext('webgl',{alpha:true,antialias:true});
   if(!gl){player.classList.add('still');return}
   renderer=new THREE.WebGLRenderer({canvas:$d,context:gl,alpha:true,antialias:true});
   camera=new THREE.OrthographicCamera(-2.45,2.45,2.45,-2.45,.1,40);
   camera.position.set(0,.54,10);camera.lookAt(0,0,0);
   model=toy.build(6);scene=new THREE.Scene();scene.add(model);
   player.classList.add('live')
 }
 function renderDoll(time){
  if(!renderer)return;
  model.rotation.y=auto&&!motion.matches?angle+.20*Math.sin(time*.0013):angle;
  renderer.render(scene,camera)
 }
 $d.onpointerdown=e=>{
   if(mode!=='card')return;
   auto=false;angle=model?.rotation.y||angle;drag=e.clientX;$d.setPointerCapture(e.pointerId)
 };
 $d.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.016;drag=e.clientX}};
 $d.onlostpointercapture=()=>drag=null;
 $d.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();auto=false;angle+=e.key==='ArrowLeft'?-.3:.3}};
 function show(){
  mode='card';createDoll();auto=true;angle=-.17;previous=0;
  renderer?.setSize(730,730,false);renderDoll(performance.now());
  frame=requestAnimationFrame(tick)
 }
 function hide(){mode='hidden';cancelAnimationFrame(frame);drag=null}
 const H=460,ground=368,finish=5900,recordKey='polina.arcade.runner.1';
 let W=840,hero=140,metres=0,runDistance=0,height=0,velocity=0,pending=0,stars=0,best=0,elapsed=0;
 let gates=[],gifts=[],sparks=[],gateIndex=0;
 try{best=Number(localStorage.getItem(recordKey))||0}catch{}
 if(!Number.isInteger(best)||best<0||best>830)best=0;
 function mergeBest(score){
   if(score<=best)return;
   best=score;
   try{localStorage.setItem(recordKey,String(best))}catch{}
   if(!round.hidden)$('#record').textContent=best;
 }
 function fit(){
  if(game.hidden)return;
  const size=track.getBoundingClientRect();
  if(!size.width||!size.height)return;
  const ratio=Math.min(devicePixelRatio||1.25,1.6,Math.sqrt(1100000/(size.width*size.height)));
  W=H*size.width/size.height;hero=Math.max(72,W*.188);
  const w=Math.round(size.width*ratio),h=Math.round(size.height*ratio);
  if(city.width!==w)city.width=w;
  if(city.height!==h)city.height=h;
  ctx.setTransform(city.width/W,0,0,city.height/H,0,0);
  draw()
 }
 function init(){
  if(back)resetBack();
  mode='race';metres=0;runDistance=0;elapsed=0;previous=0;height=0;velocity=0;pending=0;stars=0;
  gates=[];gifts=[];sparks=[];gateIndex=0;
  let at=550;
  for(let i=0;at<finish-210;i++){
   const type=i%3;
   gates.push({x:at,type,h:[46,41,52][type],w:[34,47,35][type]});
   gifts.push({x:at,y:167,gate:i});
   at+=[472,407,438,378,493][i%5];
   gifts.push({x:at-189,y:57})
  }
  document.body.classList.add('playing');$('#about').hidden=true;
  game.hidden=false;round.hidden=true;$('#hold').hidden=false;
  $('#jump').disabled=false;$('#jump').focus({preventScroll:true});
  fit();updateScore();playEffect('runStart')
 }
 function returnToCard(){
  mode='card';document.body.classList.remove('playing');game.hidden=true;$('#about').hidden=false;
  if(lastKeyboard)$('#playRun').focus({preventScroll:true});entered=performance.now();renderDoll(entered)
 }
 function updateScore(){
  const distance=$('#distance'),total=$('#gold');
  const label=Math.floor(metres/10)+' / '+finish/10+tr(' м',' m'),points='★ '+stars;
  if(distance.textContent!==label)distance.textContent=label;
  if(total.textContent!==points)total.textContent=points
 }
 function jump(){
  if(mode!=='race')return;
  if(height>0||velocity>0){if(velocity<0&&height<65)pending=.16;return}
  pending=0;velocity=646;playEffect('jump')
 }
 function stop(reason){
  if(mode!=='race')return;
  mode=reason;const pause=reason==='paused',won=reason==='won';
  if(!pause){
   mergeBest(Math.floor(metres/10)+stars*10);
   window.arcadeAPI?.sync();
   playEffect(won?'finish':'collision')
  }else playEffect('pause')
  $('#round h2').textContent=pause?tr('Пауза','Paused'):won?tr('Финиш!','Finished!'):tr('Попробуем ещё?','Try again?');
  $('#metres').textContent=Math.floor(metres/10)+tr(' м',' m');
  $('#picked').textContent=stars+' / '+gifts.length;
  $('#score').textContent=Math.floor(metres/10)+stars*10;
  $('#record').textContent=best||'—';
  $('#resume').textContent=pause?tr('Продолжить','Resume'):tr('Ещё раз','Play again');
  $('#jump').disabled=true;round.hidden=false;$('#hold').hidden=true;
  if(lastKeyboard)$('#resume').focus({preventScroll:true})
 }
 function resume(){
  if(mode!=='paused')return init();
  playEffect('resume');round.hidden=true;mode='race';previous=0;$('#hold').hidden=false;$('#jump').disabled=false;
  $('#jump').focus({preventScroll:true})
 }
 $('#playRun').onclick=init;$('#hold').onclick=()=>stop('paused');
 $('#resume').onclick=resume;$('#bioReturn').onclick=returnToCard;
 $('#jump').onpointerdown=e=>{if(e.button===0){e.preventDefault();jump()}};
 $('#jump').onclick=e=>{if(!e.detail)jump()};
 document.addEventListener('keydown',e=>{
  if(mode==='hidden'||mode==='card'||$('dialog[open]'))return;
  if(e.key==='Escape'){
   e.preventDefault();
   if(mode==='race')stop('paused');else returnToCard()
  }else if(mode==='race'&&(['Space','ArrowUp','KeyW'].includes(e.code))&&!(e.code==='Space'&&e.target.matches('button:not(#jump)'))){
   e.preventDefault();if(!e.repeat)jump()
  }else if(e.code==='KeyP'&&!e.repeat){
   if(mode==='race')stop('paused');else if(mode==='paused')resume()
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop('paused')});
 window.addEventListener('blur',()=>stop('paused'));
 window.addEventListener('resize',fit);
 function simulation(dt){
   elapsed+=dt;
   const roadStep=dt*(208+61*metres/finish);
   if(!height&&!velocity)runDistance+=roadStep;
   metres=Math.min(finish,metres+roadStep);
   // Integrate gravity exactly so the jump arc is the same at any frame rate.
   height+=(velocity-780*dt)*dt;velocity-=1560*dt;
   pending=Math.max(0,pending-dt);
   if(height<=0){
     const landed=velocity < -80;
     if(landed)runDistance=0;
     height=0;velocity=0;
     if(pending)jump();else if(landed)playEffect('land')
   }
   // Decide only at the leading edge. A cleared obstacle can never hit
   // the player on the descent, even if the rear foot overlaps its tail.
   const gate=gates[gateIndex];
   if(gate){
     const remaining=gate.x-metres;
     if(remaining<=gate.w/2+7){
       if(height>=gate.h-9)gateIndex++;
       else if(remaining<=0||(remaining<=10&&velocity<=0)){stop('lost');return}
     }
   }
   for(const s of gifts)if(!s.taken&&Math.abs(s.x-metres)<34&&s.y>height-5&&s.y<height+105){
    if(s.gate!=null&&s.gate>=gateIndex)continue;
    s.taken=true;stars++;playEffect('point');
    for(let j=0;j<10;j++)sparks.push({x:s.x,y:s.y,age:0,vx:113*Math.cos(j*tau/10),vy:113*Math.sin(j*tau/10)})
   }
   sparks=sparks.filter(s=>(s.age+=dt)<.42);
   if(metres===finish)stop('won')
 }
 function tick(t){
  if(mode==='hidden')return;
  frame=requestAnimationFrame(tick);
  if(document.hidden||$('dialog[open]')){previous=0;return}
  if(mode==='card'){
    if(t-previous>32){renderDoll(t);previous=t}
    return
  }
  if(mode!=='race')return;
  const gap=previous?t-previous:0;previous=t;
  // Don't advance through a suspended or badly stalled frame behind the player's back.
  if(gap>450 && elapsed>.15){stop('paused');return}
  let dt=Math.min(.04,gap/1000);
  while(dt>0&&mode==='race'){const h=Math.min(1/120,dt);simulation(h);dt-=h}
  draw();updateScore()
 }
 function draw(){
  inkRun.draw(ctx,{W,H,hero,ground,metres,runDistance,height,velocity,elapsed,gates,gifts,sparks,finish,reduce:motion.matches})
 }
 return {show,hide,mergeBest,get best(){return best}}
})();
