// The local recordings are decoded once after a user gesture.
const playEffect=(()=>{
 const toggle=$('#sound'),Context=window.AudioContext||window.webkitAudioContext;
 if(!Context){toggle.hidden=true;return ()=>{}}
 const memory='polina.arcade.audio';
 const cues={
   hover:[1.06,.13,.135,1.18],click:[2.018,.208,.32,1],
   enter:[2.014,.218,.39,.93],away:[3.29,.313,.21,.78],
   slide:[2.011,.222,.278,1.12],crank:[3.286,1.034,.47,1.09],
   drop:[5.287,.402,.53,.96],reveal:[5.295,.348,.37,1.48],
   save:[1.04,.167,.32,1.42]
 };
 let ctx,master,bed,fx,music,ready,on=false,muted=false,hoverTime=-1000;
 try{muted=localStorage.getItem(memory)==='off'}catch{}
 function update(){
   const label=on?tr('Выключить звук','Turn sound off'):tr('Включить звук','Turn sound on');
   toggle.setAttribute('aria-label',label);toggle.title=label;
   toggle.setAttribute('aria-pressed',String(on));
   toggle.querySelector('use').setAttribute('href',on?'#vol':'#mute')
 }
 function fade(param,target,tau){
   param.cancelScheduledValues(ctx.currentTime);
   param.setTargetAtTime(target,ctx.currentTime,tau)
 }
 async function buffer(url){
   const r=await fetch(url);
   if(!r.ok)throw Error(tr('Ошибка загрузки аудио','Could not load audio'));
   return ctx.decodeAudioData(await r.arrayBuffer())
 }
 const movie=document.querySelector('#detail');
 const setBed=()=>{if(ctx&&bed)fade(bed.gain,movie.querySelector('video:not([hidden])')?.paused===false&&!movie.querySelector('video').muted?0:.178,.105)};
 for(let event of ['play','pause','ended','emptied','volumechange','close'])movie.addEventListener(event,setBed,true);
 function prepare(){
   if(!ctx){
     ctx=new Context();
     master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
     bed=ctx.createGain();bed.gain.value=0;bed.connect(master);
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{on=false;update()});
   if(!ready)ready=buffer('assets/foley.mp3').then(b=>fx=b).catch(()=>{ready=null});
   if(!music)music=buffer('assets/room.mp3').then(b=>{
     const loop=ctx.createBufferSource();loop.buffer=b;loop.loop=true;
     loop.connect(bed);loop.start();setBed();return loop
   }).catch(()=>{music=null});
 }
 function enable(){
   try{prepare();on=true;fade(master.gain,1,.036)}
   catch{on=false}
   update()
 }
 function activate(e){
   if(e.target.closest?.('#sound')||muted||document.hidden)return;
   if(!on)enable();
   else if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 }
 document.addEventListener('pointerdown',activate,true);
 document.addEventListener('touchend',activate,{capture:true,passive:true});
 document.addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey)activate(e)},true);
 document.addEventListener('visibilitychange',()=>{
   if(!ctx||!on)return;
   if(document.hidden)ctx.suspend().catch(()=>{});
   else ctx.resume().catch(()=>{})
 });
 toggle.onclick=()=>{
   if(on){
     on=false;muted=true;fade(master.gain,0,.021);update();
     setTimeout(()=>{if(!on)ctx.suspend().catch(()=>{})},170)
   }else{
     muted=false;enable();play('click')
   }
   try{localStorage.setItem(memory,muted?'off':'on')}catch{}
 };
 // Short, non-looping arcade effects use the same master and mute switch as the UI.
 const gameSounds={
   runStart:[['sine',250,610,.132,.072]],
   jump:[['triangle',217,670,.159,.061],['sine',466,910,.095,.019,.022]],
   point:[['sine',990,1080,.16,.063],['sine',1710,1750,.131,.031,.039]],
   land:[['sine',134,49,.086,.048]],
   collision:[['triangle',238,49,.276,.099],['sine',95,33,.208,.081]],
   pause:[['sine',490,292,.113,.055]],resume:[['sine',292,490,.113,.055]],
   finish:[['triangle',401,1616,.3,.049],['sine',798,1662,.36,.038,.065],['sine',1616,1653,.41,.041,.269]]
 };
 function play(name){
   if(!on||document.hidden||!ctx)return;
   if(gameSounds[name]){
     for(const [shape,f0,f1,dur,volume,delay=0] of gameSounds[name]){
       const t=ctx.currentTime+delay,voice=ctx.createOscillator(),env=ctx.createGain();
       voice.type=shape;voice.frequency.setValueAtTime(f0,t);voice.frequency.exponentialRampToValueAtTime(f1,t+dur*.85);
       env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(volume,t+.008);
       env.gain.exponentialRampToValueAtTime(.0001,t+dur);
       voice.connect(env);env.connect(master);voice.onended=()=>{voice.disconnect();env.disconnect()};
       voice.start(t);voice.stop(t+dur+.005)
     }
     return
   }
   if(!cues[name])return;
   const stamp=performance.now();
   if(name==='hover'){
     if(!fx||stamp-hoverTime<150)return;
     hoverTime=stamp
   }
   const fire=()=>{
     if(!on||!fx||performance.now()-stamp>350||document.hidden)return;
     const [start,len,vol,rate]=cues[name],source=ctx.createBufferSource(),gain=ctx.createGain();
     source.buffer=fx;source.playbackRate.value=rate;gain.gain.value=vol;
     source.connect(gain);gain.connect(master);source.start(0,start,len);
     if(name==='crank'){fade(bed.gain,.087,.14);setTimeout(()=>fade(bed.gain,.178,.36),1700)}
   };
   if(fx)fire();else ready?.then(fire)
 }
 update();return play
})();
