const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const motion=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer: coarse)');
const choices=[
 {x:394,y:434,top:199,title:tr('Портфолио','Portfolio'),color:'#88e6ff',panel:'work'},
 {x:884,y:450,top:252,title:tr('Гача с игрушками','Toy dispenser'),color:'#ff91bc',panel:'gacha'},
 {x:1242,y:430,top:199,title:tr('Обо мне','About me'),color:'#ffe38e',panel:'about'}
];
const hall=(()=>{
 const el=$('#world'),scene=$('#scene'),tip=$('#tooltip'),hotspots=$$('#hotspots g');
 let narrow=false,pan=0,aim=0,dx=0,dy=0,mx=0,my=0,target=-1,progress=0,active=-1,prev=0,display=null;
 const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
 function resize(){
   const w=innerWidth,h=innerHeight;
   narrow=w/h<1.12;
   if(!narrow)aim=pan=0;
   if(display){display.resize();draw(performance.now());return}
   const s=Math.max(w/1640,h/925);
   el.style.width=1672*s+'px';el.style.height=941*s+'px';el.style.top=(h-941*s)/2+'px';
   el.style.left=limit(w/2-(847+pan*360)*s,w-1672*s,0)+'px';
 }
 function draw(t){
   if(display)display.render(motion.matches?0:t*.001,pan,dx,dy,target,progress,active);
   else{
    resize();
    const item=choices[target]||choices[1];
    el.style.transformOrigin=item.x/16.72+'% '+item.y/9.41+'%';
    el.style.transform='scale('+(1+progress*3)+')'
   }
 }
 function tick(t){
   requestAnimationFrame(tick);
   if(document.hidden||t-prev<28||(progress>=1&&target!==1)||$('#prize').open)return;
   const blend=1-Math.exp(-Math.min(65,t-prev)/130);prev=t;
   dx+=((motion.matches?0:mx+Math.sin(t*.00057)*.102)-dx)*blend;
   dy+=((motion.matches?0:my+Math.sin(t*.00081)*.048)-dy)*blend;
   pan+=(aim-pan)*blend;draw(t)
 }
 function highlight(i){
  if(progress>0)i=-1;
  if(active===i)return;
  active=i;hotspots.forEach((e,n)=>e.classList.toggle('active',n===i));
  tip.classList.toggle('on',i>=0);
  if(i<0)return;
  const s=choices[i];tip.textContent=s.title;tip.style.setProperty('--tint',s.color);
  if(!display){tip.style.left=s.x/16.72+'%';tip.style.top=s.top/9.41+'%'}
 }
 hotspots.forEach((g,i)=>{
  g.style.setProperty('--tint',choices[i].color);
  g.onpointerenter=e=>{if(e.pointerType==='mouse')highlight(i)};
  g.onpointerleave=()=>highlight(-1);
  g.onfocus=()=>{if(narrow)aim=(i-1)*1.55;highlight(i)};g.onblur=()=>highlight(-1);
 });
 function slide(n){if(narrow)aim=limit(aim+n*3/innerWidth,-1.68,1.68)}
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2;
  if(narrow&&progress===0&&!$('dialog[open]')&&!e.buttons&&Math.abs(mx)>.8)slide(mx*16)
 });
 try{
   display=buildRoom(scene,hotspots,tip);
   if(display){
    document.body.classList.add('physical');el.style.cssText='width:100%;height:100%;top:0;left:0';
    scene.style.opacity='1';$('#hotspots').setAttribute('preserveAspectRatio','none')
   }
 }catch(e){console.warn(e);display=null}
 resize();addEventListener('resize',resize);requestAnimationFrame(tick);
 return{slide,highlight,hotspots,get narrow(){return narrow},
  move(i,v){target=i;progress=v;draw(performance.now())},
  crank(v){if(display)display.spin(v)}
 }
})();
function buildRoom(canvas,hotspots,tip){
 const T=THREE,gl=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false});
 if(!gl)return null;
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
 const world=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.035,35),v=(x,y,z)=>new T.Vector3(x,y,z);
 const pi=Math.PI,tau=pi*2;
 world.background=new T.Color(0x301c31);
 const matCache=new Map(),geoCache=new Map();
 function geo(key,f){if(!geoCache.has(key))geoCache.set(key,f());return geoCache.get(key)}
 function mat(color,metal=.05,rough=.4){
   if(typeof color==='object')return color;
   let k=[color,metal,rough].join();
   if(!matCache.has(k))matCache.set(k,new T.MeshStandardMaterial({color,metalness:metal,roughness:rough}));
   return matCache.get(k)
 }
 const lit=color=>new T.MeshBasicMaterial({color});
 function texture(w,h,paint){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 function art(w,h,fn,bright=true){
   let map=texture(w,h,fn);
   return bright?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.42})
 }
 function group(parent,x=0,y=0,z=0,rot=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=rot;return g
 }
 function obj(parent,geom,m,x,y,z,rx=0,ry=0,rz=0){
  const o=new T.Mesh(geom,mat(m));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);parent.add(o);return o
 }
 function cube(p,m,x,y,z,w,h,d,r=0){
   const g=geo(r?[w,h,d,r].join():'cube',()=>{
     if(!r)return new T.BoxGeometry(1,1,1);
     r=Math.min(r,w*.499,h*.499,d*.499);
     const a=new T.BoxGeometry(w,h,d,6,6,6),pos=a.attributes.position,N=a.attributes.normal;
     let P=v(),Q=v(),max=v(w/2-r,h/2-r,d/2-r),min=max.clone().negate();
     for(let i=0;i<pos.count;i++){P.fromBufferAttribute(pos,i);Q.copy(P).clamp(min,max);P.sub(Q).normalize();
      N.setXYZ(i,P.x,P.y,P.z);P.multiplyScalar(r).add(Q);pos.setXYZ(i,P.x,P.y,P.z)}
     return a
   });
   const c=obj(p,g,m,x,y,z);if(!r)c.scale.set(w,h,d);return c
 }
 function ball(p,m,x,y,z,r,s=r,t=r){
   const b=obj(p,geo('sphere',()=>new T.SphereGeometry(1,36,24)),m,x,y,z);b.scale.set(r,s,t);return b
 }
 function cyl(p,m,x,y,z,r,h,a=r){
   const c=obj(p,geo('c'+a/r,()=>new T.CylinderGeometry(1,a/r,1,42)),m,x,y,z);c.scale.set(r,h,r);return c
 }
 function ring(p,m,x,y,z,r,d){
    return obj(p,geo('r'+r+','+d,()=>new T.TorusGeometry(r,d,10,64)),m,x,y,z)
 }
 function panel(p,m,x,y,z,w,h){
  let o=obj(p,geo('pl',()=>new T.PlaneGeometry()),m,x,y,z);o.scale.set(w,h,1);return o
 }
 function point(p,col,x,y,z,power,dist){
  let light=new T.PointLight(col,power,dist,1.65);light.position.set(x,y,z);p.add(light);return light
 }
 function radial(ctx,w,h){
  let g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffffff');g.addColorStop(.26,'#ffffff90');g.addColorStop(.6,'#ffffff29');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 }
 const halo=texture(128,128,radial);
 function glow(p,color,x,y,z,w,h,opacity){
  const b=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false}));
  b.position.set(x,y,z);b.scale.set(w,h,1);p.add(b);return b
 }
 function ao(x,z,w,d,a=.69,y=.006){
   let o=panel(world,new T.MeshBasicMaterial({color:0x08030e,transparent:true,map:halo,depthWrite:false,opacity:a}),x,y,z,w,d);o.rotation.x=-pi/2;return o
 }
 const roomMetal=mat('#977061',.5,.27),brass=mat('#ef9f50',.59,.24),rubber='#1c1824',black='#201c32',coral='#ff6149',milk='#fff2cf',mint='#4ea3a3';
 const chrome=mat('#b0b7d3',.7,.17);
 // Area-light reflections in polished plastic and brushed metal.
 const hdr=texture(512,256,(c,w,h)=>{
   let grad=c.createLinearGradient(0,0,0,256);
   ['#a2929f','#91797c','#483751','#271c2e','#5a353e'].forEach((s,i)=>grad.addColorStop(i*.25,s));
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   for(let i=0;i<7;i++){c.fillStyle=i%2?'#fff1cd':'#c4ddff';c.fillRect(i*80+4,50+i%3*10,12+i%4*6,70)}
   c.fillStyle='#fdc791';c.fillRect(0,45,w,8)
 });
 hdr.mapping=T.EquirectangularReflectionMapping;world.environment=hdr;
 const hemi=new T.HemisphereLight(0xfff1e5,0x827c9d,.71);world.add(hemi);
 const fill=new T.DirectionalLight(0xffe4cc,.94);fill.position.set(-2,4,3);world.add(fill);
 point(world,0xffaf6b,.22,2.75,.4,3.14,5);
 point(world,0x3dbaff,-2.38,1.68,1.75,2.3,4.05);
 point(world,0xff846e,2.78,1.7,.95,2.03,3.4);
 point(world,0xff9267,.05,1.55,-.86,.8,2.2);
 const floorArt=art(768,768,(c,w,h)=>{
   c.fillStyle='#755059';c.fillRect(0,0,w,h);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    c.fillStyle=(i+j)%2?'#5d4858':'#684c57';c.fillRect(i*192+1,j*192+1,190,190);
    c.fillStyle='#ffdab524';c.fillRect(192*i,192*j+2,190,1)
   }
   for(let i=0;i<21000;i++){c.fillStyle=i%2?'#ffedef11':'#32122c11';c.fillRect(Math.random()*768,Math.random()*768,1.5,1.5)}
 },false);
 floorArt.map.wrapS=floorArt.map.wrapT=T.RepeatWrapping;floorArt.map.repeat.set(3,3);
 floorArt.roughness=.78;
 let floor=panel(world,floorArt,0,0,2.5,8.8,8.8);floor.rotation.x=-pi/2;
 // Matte tiles with soft contact shading, no mirrored copy of the scene.
 const warm=lit('#ffe4ae'),pink=lit('#ff8082');
 // A curved light cove and a ribbed back wall.
 cube(world,'#3a3645',0,1.5,-1.28,7.36,3.2,.1);
 cube(world,'#432d44',0,3.04,2,7.46,.17,7.2);
 for(let s of [-1,1]){
   cube(world,'#704451',s*3.42,1.49,2,.1,3.12,7.3);
   cube(world,'#38243a',s*3.22,2.79,2,.5,.36,7,.05);
   cube(world,warm,s*2.968,2.682,2,.03,.036,7);
   cube(world,brass,s*3.35,.18,1.96,.08,.27,6.4);
   for(let j=0;j<14;j++)cube(world,'#48304a',s*3.36,1.56,-.9+j*.31,.07,2.3,.199,.018)
 }
 for(let i=-23;i<=23;i++)cube(world,'#4b374d',i*.149,1.53,-1.195,.141,2.9,.05,.018);
 cube(world,'#3b2738',0,2.83,-1.046,6.8,.32,.52,.05);
 cube(world,warm,0,2.675,-.773,6.8,.034,.04);
 cube(world,brass,0,.146,-1.107,6.76,.26,.14,.031);
 for(const side of [-1,1])cube(world,warm,side*2.1+.1075,.275,-1.003,2.51-side*.215,.019,.02);
 glow(world,'#ffa15e',0,2.626,-.74,7,.7,.44);
 for(let i=0;i<6;i++)cube(world,'#402639',0,2.925,-.48+i*.62,6.61,.076,.062,.024);
 function hanging(x,y,z){
   cyl(world,brass,x,(3+y)/2,z,.012,3-y);cyl(world,brass,x,y+.133,z,.079,.08);
   ball(world,lit('#ffe4a6'),x,y,z,.146,.151,.146);
   glow(world,'#ffa255',x,y,z+.075,.98,1.03,.5)
 }
 hanging(-1.26,2.39,-.39);hanging(-1.64,2.55,-.37);hanging(2.54,2.42,.02);hanging(2.868,2.24,.14);
 const sign=group(world,.215,1.42,-1.023);
 cube(sign,'#39243c',0,-.554,0,1.62,1.82,.105);
 cyl(sign,'#39243c',0,.322,0,.81,.105).rotation.x=pi/2;
 obj(sign,new T.TorusGeometry(.83,.021,10,66,pi),pink,0,.322,.069);
 for(let s of [-1,1])cube(sign,pink,s*.83,-.414,.069,.036,1.51,.039,.014);
 glow(sign,'#fb5872',0,.62,.095,2.4,1.65,.27);
 // Recessed indigo sky behind the warm planet sign.
 const night=art(512,768,(c,w,h)=>{
   c.beginPath();c.roundRect(0,0,w,h,[256,256,1,1]);c.clip();
   let grad=c.createLinearGradient(0,0,w*.35,h);
   ['#242143','#403873','#9c5772','#462943'].forEach((color,i)=>grad.addColorStop([0,.48,.76,1][i],color));
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   for(const [x,y,r] of [[92,235,9],[340,231,5],[155,102,6],[425,314,10],[189,194,3],[40,420,5],[360,80,3],[405,190,3],[164,296,4],[130,375,3],[302,302,3]]){
     c.fillStyle='#ffe7bf';c.beginPath();c.moveTo(x,y-r*1.65);
     for(let i=0;i<4;i++){c.quadraticCurveTo(x,y,x+r*Math.cos(i*pi/2),y+r*1.65*Math.sin(i*pi/2))}
     c.fill()
   }
 });
 night.transparent=true;night.alphaTest=.4;
 panel(sign,night,0,-.083,.061,1.625,2.432);
 const badge=group(sign,0,.765,.12);badge.rotation.z=-.24;
 // The back arc ends at the silhouette. The front arc crosses the disc.
 const disc=lit('#603761');
 ball(badge,disc,0,0,-.009,.196,.196,.017);
 ring(badge,pink,0,0,0,.192,.021);
 function orbitArc(start,end,z){
   const curve=new T.CatmullRomCurve3(Array.from({length:61},(_,j)=>{
     const a=start+(end-start)*j/60;
     return v(.352*Math.cos(a),.108*Math.sin(a),z)
   }));
   obj(badge,new T.TubeGeometry(curve,64,.0095,8,false),warm,0,0,0)
 }
 orbitArc(0,pi,-.034);orbitArc(pi,2*pi,.032);
 for(let s of [-1,1])ball(badge,warm,.352*s,0,0,.0095,.0095,.04);
 glow(sign,'#ff815f',0,.721,.155,1,.58,.35);
 function poster(x,z,w,h,hue){
   let a=art(384,520,(c,W,H)=>{
     c.fillStyle=hue?'#192d52':'#6c304d';c.fillRect(0,0,W,H);
     c.beginPath();c.arc(W*(hue?.62:.35),H*.37,101,0,tau);c.fillStyle=hue?'#ff9964':'#ffcd6d';c.fill();
     for(let k=0;k<4;k++){
       c.fillStyle=(hue?['#9e83ce','#565ba2','#287182','#202a4c']:['#f38962','#cf5262','#774575','#393366'])[k];
       c.beginPath();c.moveTo(0,H);for(let j=0;j<=W;j++)c.lineTo(j,248+50*k+73*Math.sin(j*.011+k*.69+(hue?.48:3.3)));
       c.lineTo(W,H);c.fill()
     }
   },false);
   cube(world,roomMetal,x,1.654,z,w+.065,h+.065,.065,.024);panel(world,a,x,1.654,z+.038,w,h)
 }
 poster(-1.424,-1.123,.786,1.006,true);poster(1.658,-1.123,.792,1.014,false);
 for(let s of [-1,1]){
   const couch=group(world,s*1.9,0,-.795);
   cube(couch,roomMetal,0,.171,0,1.84,.33,.673,.064);
   cube(couch,'#206469',0,.62,-.235,1.84,.63,.242,.117);
   for(let j=-3;j<=3;j++)cube(couch,'#317071',j*.25,.637,-.148,.244,.558,.222,.074);
   cube(couch,'#3b8381',0,.369,.06,1.855,.205,.659,.092);ao(s*1.9,-.749,3,1.78)
 }
 // Compact, softly rounded arcade cabinets.
 function palm(x,z,scale){
   const bush=group(world,x,0,z);bush.scale.setScalar(scale);
   cyl(bush,mat('#d37557',.25,.53),0,.236,0,.223,.458,.154);
   cyl(bush,rubber,0,.465,0,.21,.012);
   ring(bush,brass,0,.449,0,.22,.014).rotation.x=pi/2;
   for(let j=0;j<15;j++){
     let a=j*2.391,r=.29+.095*Math.sin(21*j),h=.82+.31*Math.sin(j*1.26);
     const leaf=group(bush,0,0,0,a);
     const path=new T.QuadraticBezierCurve3(v(0,.428,0),v(.038,h+.391,0),v(r,h+.17,0));
     obj(leaf,new T.TubeGeometry(path,10,.009,5,false),'#468060',0,0,0);
     const blade=ball(leaf,['#305e4e','#428958','#6e993e','#57906a'][j%4],r*.862,h+.184,0,.285,.045,.107);
     blade.rotation.set(j*.32%1,0,.76*Math.sin(j*1.26))
   }
   ao(x,z,.97,.91)
 }
 palm(-.823,-.403,1.064);
 // A small reading corner at the end of the built-in bench.
 const lamp=group(world,-2.94,0,.32);
 cyl(lamp,brass,0,.053,0,.238,.078,.256);
 cyl(lamp,roomMetal,0,.947,0,.022,1.81);
 cyl(lamp,brass,0,1.688,0,.087,.108);
 const shadeMat=mat('#ff9a5a',.14,.29);shadeMat.emissive.set('#aa3818');
 obj(lamp,new T.SphereGeometry(.36,48,24,0,tau,0,pi/2),shadeMat,0,1.731,0).scale.y=.85;
 ball(lamp,warm,0,1.728,0,.354,.054,.354);
 ring(lamp,brass,0,1.738,0,.356,.009).rotation.x=pi/2;
 glow(lamp,'#ffb375',0,1.66,.18,1.37,.87,.53);
 point(lamp,0xffa261,0,1.576,0,1.18,2.08);
 ao(-2.94,.32,.98,.98);
 const pouf=group(world,-2.71,0,.97);
 cyl(pouf,roomMetal,0,.065,0,.316,.108);
 cyl(pouf,'#24656a',0,.24,0,.359,.325);
 ball(pouf,'#428d87',0,.392,0,.363,.102,.363);
 ring(pouf,'#8fb6a5',0,.407,0,.359,.006).rotation.x=pi/2;
 ao(-2.71,.97,1.26,1.26);
 palm(2.663,-.262,1.059);
 const cabinets=[],screens=[],keys=[],spinners=[],coatings=[];
 function stripe(p,m,x,y,z,w,h,rot=0){let b=cube(p,m,x,y,z,w,h,.013,.005);b.rotation.z=rot;return b}
 // Printed vinyl, screen-printed numbering and foil on the machines.
 const vinyl=new Map();
 function decal(parent,kind,x,y,z,w,h,angle=0){
   let m=vinyl.get(kind);
   if(!m){
    const map=texture(480,480,(c,W,H)=>{
     c.translate(W/2,H/2);
     c.lineJoin=c.lineCap='round';
     c.textAlign='center';c.textBaseline='middle';
     const ink='#222237',paper='#fff1cf',cherry='#f8553d',sun='#ffc234',sky='#566aea';
     const fill=(col,edge=paper,w=18)=>{c.lineWidth=w;c.strokeStyle=edge;c.fillStyle=col;c.stroke();c.fill()};
     const rect=(col,a,b,r)=>{c.beginPath();c.roundRect(-a/2,-b/2,a,b,r);fill(col)};
     const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
     const title=(txt,y,sz,col,max=388)=>{c.font='900 '+sz+'px Arial';c.fillStyle=col;c.fillText(txt,0,y,max)};
     if(kind==='smile'){
       disc(0,0,224,paper);disc(0,0,204,sun);
       for(let s of [-1,1]){c.beginPath();c.ellipse(s*68,-39,22,58,.094,0,tau);c.fillStyle=ink;c.fill()}
       c.beginPath();c.arc(0,0,128,.42,pi-.42);c.strokeStyle=ink;c.lineWidth=26;c.stroke()
     }else if(kind==='ticket'){
       rect(paper,408,425,14);
       title(tr('БИЛЕТ','ARCADE'),-142,91,ink);title(tr('В ИГРУ','PASS'),-57,80,cherry);
       for(let j=0;j<33;j++){c.fillStyle=ink;c.fillRect(-175+j*10.61,6,3+j%6,107)}
       title('0 6  •  2 0 2 6',159,45,ink)
     }else if(kind==='type'){
       rect(ink,418,372,36);title(tr('Аа','Aa'),-10,260,paper)
     }else if(kind==='burst'){
       c.beginPath();for(let n=0;n<24;n++){const a=n*pi/12,r=n%2?136:221;c.lineTo(r*Math.cos(a),r*Math.sin(a))}c.closePath();fill('#ff947b',paper,18);title('!',12,246,ink)
     }else if(kind==='coin'){
       rect(ink,431,390,36);title(tr('ЖЕТОН','TOKEN'),-102,100,paper);c.fillStyle=sun;c.fillRect(-152,-11,304,19);title('1',96,144,paper)
     }else if(kind==='print'){
       rect(paper,417,394,19);
       for(let n=0;n<4;n++){disc(-119+78*n,-84,48,['#4cc8ed','#f0477f','#ffdb24',ink][n])}
       title(tr('ПЕЧАТЬ','PRINT'),62,71,ink);title('4 / 4',137,53,ink)
     }else if(kind==='lightning'){
       c.beginPath();[[-28,-211],[-165,32],[-12,32],[-81,215],[165,-43],[41,-43],[121,-211]].forEach(([x,y])=>c.lineTo(x,y));c.closePath();fill(sun,ink,21)
     }else if(kind==='orbit'){
       c.fillStyle=sky;c.beginPath();c.ellipse(0,0,209,143,0,0,tau);fill(sky);
       c.strokeStyle=paper;c.lineWidth=9;
       for(let j of [46,107,174]){c.beginPath();c.ellipse(0,0,j,115,0,0,tau);c.stroke()}
       for(let j of [-57,0,57]){c.beginPath();c.moveTo(-148,j);c.lineTo(148,j);c.stroke()}
     }else if(kind==='nameplate'){
       rect(ink,433,394,24);title(tr('П. З.','P. Z.'),-18,235,paper)
     }else if(kind==='turn'){
       c.beginPath();c.arc(0,0,200,-2.57,-.563);c.lineWidth=14;c.strokeStyle=paper;c.stroke();
       c.beginPath();c.moveTo(140,-80);c.lineTo(192,-156);c.lineTo(202,-62);c.closePath();c.fillStyle=paper;c.fill()
     }
    });
    m=new T.MeshStandardMaterial({map,roughness:.44,alphaTest:.38,emissiveMap:map,emissive:0x423832});
    vinyl.set(kind,m)
   }
   const o=panel(parent,m,x,y,z,w,h);o.rotation.z=angle;return o
 }
 function trinket(g,blue){
   const ornament=group(g,blue?-.265:.294,2.122,.077,blue?.012:-.145);
   if(blue){
     const plum=mat('#777ce7',.04,.26);
     ball(ornament,plum,0,.096,0,.124,.109,.102);
     for(let s of [-1,1]){
       obj(ornament,geo('ear',()=>new T.ConeGeometry(.067,.106,16)),plum,s*.076,.178,0,0,0,-.28*s);
       ball(ornament,black,s*.046,.106,.096,.011,.026,.009)
     }
     ball(ornament,coral,0,.067,.103,.034)
   }else{
     cyl(ornament,brass,0,.008,0,.077,.023);
     cyl(ornament,brass,0,.077,0,.007,.152);
     for(let j=0;j<5;j++){let a=j*tau/5;ball(ornament,'#ff6989',Math.sin(a)*.062,.202+Math.cos(a)*.062,0,.052,.056,.046)}
     ball(ornament,warm,0,.202,.037,.04)
   }
 }
 // Soft, bevelled version of the single collectible from the run.
 // The emblem is modelled in monitor coordinates, just like the blue flower.
 function prizeStar(){
   const corners=Array.from({length:10},(_,i)=>{
     const a=i*pi/5,r=i%2?.108:.228;
     return new T.Vector2(r*Math.sin(a),r*Math.cos(a))
   });
   const rim=[];
   for(let i=0;i<10;i++){
     const p=corners[i],cut=i%2?.188:.222;
     const start=p.clone().lerp(corners[(i+9)%10],cut);
     const end=p.clone().lerp(corners[(i+1)%10],cut);
     const curve=new T.QuadraticBezierCurve(start,p,end);
     rim.push(...curve.getPoints(8))
   }
   const points=[],tri=[],n=rim.length;
   const section=[[0,.063],[.28,.06],[.59,.049],[.83,.032],[.955,.017],
                  [1,0],[.965,-.014],[.846,-.023],[0,-.026]];
   for(let j=0;j<section.length;j++){
     const [size,z]=section[j];
     for(let i=0;i<n;i++){
       const p=rim[i],k=j*n+i,q=j*n+(i+1)%n;
       const d=p.length()/.202;
       const r=size*(d+(1-d)*Math.pow(1-size,2))/d;
       points.push(p.x*r,p.y*r,z);
       if(j)tri.push(k-n,q-n,k,k,q-n,q)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setIndex(tri);g.computeVertexNormals();
   for(let k=0;k<n;k++)g.attributes.normal.setXYZ(k,0,0,1);
   return g
 }
 function arcade(x,z,angle,index){
   const blue=index===0;
   const paint=mat(blue?'#3f6bd5':'#f59433',.117,.24);
   const accent=blue?'#81d4ff':'#ffc45f',edge=lit(blue?'#9bd7ff':'#ffdf80'),highlight=lit(blue?'#cefbff':'#ffedbb');
   const g=group(world,x,0,z,angle);
   {cabinets[index]=g;coatings[index]=paint;trinket(g,blue)}
   ao(x,z,2.38,2.2);ao(x,z,1.55,1.45);
   cube(g,rubber,0,.07,-.041,1.066,.125,.808,.023);
   cube(g,paint,0,.575,-.053,1.009,.96,.743,.075);
   cube(g,black,0,1.42,-.115,.967,1.136,.557,.101);
   cube(g,paint,0,1.951,-.009,1.054,.326,.813,.073);
   // Moulded speaker grille integrated into the top fascia.
   const inset=mat(blue?'#334ba7':'#c16226',.12,.42);
   for(let j=0;j<9;j++)stripe(g,inset,(j-4)*.036,1.973,.398,.013,.062);
   ball(g,lit(blue?'#92e9ff':'#ffe5ac'),.392,1.951,.398,.014)
   for(const s of [-1,1]){
     const pts=[[-.428,.112],[.338,.112],[.338,.823],[.514,.957],[.514,1.132],[.288,1.194],[.177,1.735],[.395,1.865],[.395,2.037],[-.428,2.037]];
     let path=new T.Shape(pts.map(([z,y])=>new T.Vector2(-z,y)));
     const geom=geo('side',()=>new T.ExtrudeGeometry(path,{depth:.06,bevelEnabled:true,bevelSize:.021,bevelThickness:.016,bevelSegments:3}));
     obj(g,geom,paint,s*.494-.03,0,0,0,pi/2);
     const tube=new T.CatmullRomCurve3(pts.slice(1,9).map(([z,y])=>v(.541*s,y,z+.016)),false,'chordal',.1);
     obj(g,new T.TubeGeometry(tube,100,.008,6,false),edge,0,0,0);
     const deco=group(g,s*.543,.614,-.054,s*pi/2);
     if(blue){
       for(let row=0;row<3;row++)for(let j=0;j<5;j++)if((j+row)%2===0)stripe(deco,milk,(j-2)*.139,(row-1)*.141,0,.14,.14)
     }else for(let j=0;j<3;j++)stripe(deco,'#a33822',-.128+j*.127,0,0,.066,.68,-.48);
     for(let j=0;j<5;j++)stripe(deco,rubber,-.154+j*.071,-.362,0,.037,.094);
     for(let j of [.179,.825,1.323,1.93])ball(g,chrome,s*.54,j,-.375,.011);
     const icon=group(g,.544*s,1.532,-.155,s*pi/2);
     if(blue)for(let j=0;j<3;j++)stripe(icon,milk,0,0,0,.077,.421,j*pi/3);
     else decal(icon,'lightning',.052,0,.006,.346,.424,.177);
     {
       decal(deco,blue?'print':'nameplate',-.153,.527,.01,.278,.194,.167);
       if(!blue)decal(deco,'smile',.159,.389,.016,.211,.211,-.222);
       decal(deco,blue?'burst':'orbit',.044,1.266,.014,.188,.179,.344)
     }
   }
   const mon=group(g,0,1.477,.212);mon.rotation.x=-.183;
   cube(mon,'#121022',0,0,0,.921,.695,.179,.084);
   cube(mon,'#070921',0,0,.079,.838,.612,.051,.025);
   let screen;
   {
     const grid=art(480,330,(c,W,H)=>{
       let q=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W*.7);
       q.addColorStop(0,blue?'#5944b6':'#8f3c2e');q.addColorStop(1,'#0d0a24');
       c.fillStyle=q;c.fillRect(0,0,W,H);c.strokeStyle='#f6d9ff20';c.lineWidth=2;
       for(let i=0;i<480;i+=36){c.strokeRect(i,0,36,330);c.strokeRect(0,i,480,36)}
     });
     panel(mon,grid,0,0,.106,.77,.538);screen=group(mon,0,0,.168);screens[index]=screen;
     if(blue){
       const pearl=mat('#ccbdff',.66,.13);pearl.emissive.set('#684dbb');
       for(let i=0;i<6;i++){
        let a=i*pi/3;ball(screen,pearl,.102*Math.sin(a),.102*Math.cos(a),0,.045,.124,.042).rotation.z=-a
       }
       ball(screen,highlight,0,0,0,.056);
     }else{
       const amber=mat('#ffcf55',.39,.19);
       amber.emissive.set('#c76a13');
       obj(screen,prizeStar(),amber,0,-.014,.002);
       glow(screen,'#ffbb51',0,0,-.04,.66,.63,.21);
     }
     glow(mon,accent,0,0,.209,1.27,.85,.185);
   }
   const deck=group(g,0,1.051,.298);deck.rotation.x=.136;
   cube(deck,paint,0,0,0,1.056,.169,.546,.049);
   cube(deck,black,0,.083,.016,.922,.019,.377,.009);
   stripe(deck,edge,0,-.023,.273,.933,.018);
   cyl(deck,rubber,-.263,.108,.006,.082,.037);cyl(deck,mat('#dbdedf',.42,.28),-.263,.199,.006,.023,.18);
   ball(deck,mat(coral,.07,.135),-.263,.297,.006,.063);
   for(let j=0;j<6;j++){
     const bx=.081+j%3*.112,bz=-.043+Math.floor(j/3)*.132;
     cyl(deck,roomMetal,bx,.101,bz,.051,.022);
     keys.push(cyl(deck,lit(['#fff3bd','#ff7256','#89c8fc'][j%3]),bx,.117,bz,.041,.027))
   }
   cube(g,black,0,.562,.331,.368,.416,.051,.025);
   for(let s of [-1,1]){
    cube(g,roomMetal,s*.082,.629,.362,.091,.193,.024,.012);
    stripe(g,rubber,s*.082,.656,.378,.017,.082);
    stripe(g,pink,s*.082,.559,.379,.052,.035)
   }
   {
    decal(g,blue?'type':'ticket',-.338,.684,.326,.151,.176,.16);
    decal(g,blue?'smile':'burst',.316,.764,.328,.181,.181,-.237);
    if(blue)decal(g,'orbit',-.254,.313,.327,.191,.159,-.247);
    decal(g,'coin',0,.444,.36,.237,.082);
    for(let s of [-1,1])for(let k of [.392,.744])ball(g,chrome,.154*s,k,.363,.009)
   }
   for(let j=0;j<5;j++)stripe(g,rubber,.33,.379+.035*j,.323,.142,.013);
   stripe(g,edge,0,.149,.384,.984,.019);
   glow(g,accent,0,.143,.432,1.36,.297,.228);

 }
 arcade(-1.51,.94,1.033,0);arcade(1.69,.322,-.771,2);
 // Low upholstered bench and a small stack of vinyl sleeves sit below the sightline.
 const bench=group(world,3.002,0,1.106,-pi/2);
 cube(bench,'#473044',0,.15,0,1.48,.253,.544,.062);
 cube(bench,'#634359',0,.338,.012,1.51,.181,.624,.082);
 cube(bench,'#59384b',0,.548,-.218,1.5,.502,.189,.088);
 for(let k=-2;k<=2;k++)cube(bench,'#70465b',k*.284,.568,-.169,.281,.422,.152,.071);
 for(let j=0;j<3;j++){
  const album=group(bench,.312,.443+.032*j,.101,.23-.164*j);
  cube(album,['#393145','#976559','#484158'][j],0,0,0,.357,.032,.357,.009);
  if(j===2){cyl(album,rubber,0,.017,0,.149,.006);cyl(album,'#c3846b',0,.021,0,.042,.003)}
 }
 ao(2.996,1.101,1.37,2.82);
 function stool(x,z,col){
   cyl(world,roomMetal,x,.041,z,.228,.056);cyl(world,chrome,x,.317,z,.041,.526);
   ring(world,chrome,x,.233,z,.185,.014).rotation.x=pi/2;
   cyl(world,brass,x,.548,z,.231,.046);ball(world,col,x,.599,z,.243,.093,.243);ao(x,z,.98,.95)
 }
 stool(-.813,1.781,'#c53a42');stool(2.19,1.032,'#e0524b');
 const g=group(world,.221,0,-.27);cabinets[1]=g;g.scale.setScalar(.94);
 const enamel=mat('#ea4969',.15,.23);coatings[1]=enamel;
 ao(.221,-.27,1.8,1.6);ao(.221,-.27,1.2,1.25);
 cube(g,roomMetal,0,.08,0,.925,.131,.69,.057);cube(g,enamel,0,.558,0,.91,.963,.661,.074);
 cube(g,milk,0,1.023,0,.953,.116,.786,.038);
 cube(g,enamel,0,1.717,0,.953,.148,.786,.049);
 stripe(g,warm,0,1.716,.394,.831,.021);
 const glass=new T.MeshPhysicalMaterial({color:0xd9ffff,metalness:.16,roughness:.106,opacity:.112,transparent:true,depthWrite:false,clearcoat:.8});
 obj(g,new T.CylinderGeometry(.447,.447,.58,72,1,true),glass,0,1.367,0).scale.z=.8;
 for(let s of [-1,1])cyl(g,brass,s*.375,1.362,-.148,.018,.566);
 ball(g,warm,0,1.622,.245,.074,.011,.058);
 // Separate hollow capsules, supported in the gaps of the layer below.
 const shell=geo('cup',()=>new T.SphereGeometry(.087,32,16,0,tau,0,pi/2));
 const caps=['#f44862','#43bcca','#7960ed','#ffb931','#ef58b6','#62c184'];
 const tiers=[
   [-.155,1.167,[-.27,-.09,.09,.27]],[0,1.167,[-.18,0,.18]],[.155,1.167,[-.27,-.09,.09,.27]],
   [-.155,1.318,[-.18,0,.18]],[0,1.318,[-.09,.09]],[.155,1.318,[-.18,0,.18]],
   [-.138,1.469,[.092]],[.14,1.469,[-.09,.09]]
 ];
 for(const [z,y,xs] of tiers)for(const x of xs){
  const j=spinners.length;
  const bubble=group(g,x,y,z);
  const twist=.89*Math.sin(j*2.23)+.28,tilt=.49*Math.cos(j*1.58);
  bubble.rotation.z=twist;bubble.rotation.x=tilt;
  const tone=mat(caps[(j*5+Math.floor(j/4)*3)%caps.length],.12,.2);
  obj(bubble,shell,tone,0,.0007,0);
  obj(bubble,shell,mat('#ffeac8',.04,.34),0,-.0007,0,pi);
  ring(bubble,mat('#824452',.1,.4),0,0,0,.0867,.0024).rotation.x=pi/2;
  spinners.push({bubble,p:bubble.position,v:v(0,0,0),spin:0})
 }
 // Fixed steps keep contacts stable when a slow frame skips several bounces.
 const stepTime=1/120,seat=1.168,roof=1.556,diameter=.176;
 let stepped=0;
 function stir(){
   stepped=0;
   spinners.forEach((a,j)=>{
     a.v.set((Math.random()-.5)*1.55,.83+Math.random()*.89,(Math.random()-.5)*1.28);
     a.spin=(Math.random()-.5)*13
   })
 }
 function settle(){
   for(const a of spinners){
     a.v.y-=5.72*stepTime;
     a.p.addScaledVector(a.v,stepTime);
     a.bubble.rotation.z+=a.spin*stepTime;
     a.bubble.rotation.x+=a.v.z*stepTime*6;
     a.spin*=.99;
   }
   for(let round=0;round<5;round++){
     for(let i=0;i<spinners.length;i++){
       const a=spinners[i],p=a.p,vel=a.v;
       for(let j=0;j<i;j++){
         const b=spinners[j],dx=p.x-b.p.x,dy=p.y-b.p.y,dz=p.z-b.p.z;
         const d2=dx*dx+dy*dy+dz*dz;if(d2>=diameter*diameter||!d2)continue;
         const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d,f=.5*(diameter-d);
         p.x+=nx*f;p.y+=ny*f;p.z+=nz*f;b.p.x-=nx*f;b.p.y-=ny*f;b.p.z-=nz*f;
         const impulse=Math.min(0,(vel.x-b.v.x)*nx+(vel.y-b.v.y)*ny+(vel.z-b.v.z)*nz)*.69;
         vel.x-=impulse*nx;vel.y-=impulse*ny;vel.z-=impulse*nz;
         b.v.x+=impulse*nx;b.v.y+=impulse*ny;b.v.z+=impulse*nz;
       }
       if(p.y<=seat){p.y=seat;vel.y=Math.abs(vel.y)*.32;vel.x*=.91;vel.z*=.91;a.spin*=.96}
       if(p.y>roof){p.y=roof;vel.y=-Math.abs(vel.y)*.4}
       const wall=p.x*p.x/.126+p.z*p.z/.0707;
       if(wall>1){
         const norm=Math.sqrt(wall);p.x/=norm;p.z/=norm;
         const x=p.x/.126,z=p.z/.0707;
         const push=1.44*Math.max(0,vel.x*x+vel.z*z)/(x*x+z*z);
         vel.x-=x*push;vel.z-=z*push
       }
     }
   }
 }
 cube(g,black,0,.73,.338,.288,.276,.03,.015);
 decal(g,'turn',0,.73,.361,.511,.515);
 decal(g,'coin',-.304,.9,.337,.154,.081);
 decal(g,'ticket',.323,.458,.339,.139,.213,-.192);
 decal(g,'smile',-.324,.349,.341,.149,.149,.214);
 decal(g,'orbit',.31,.653,.337,.156,.14,.363);
 decal(g,'burst',-.317,.529,.339,.111,.116,-.128);
 for(let s of [-1,1]){
   for(let y of [.2,.947])ball(g,chrome,s*.382,y,.335,.011);
   cyl(g,brass,s*.428,1.362,.035,.01,.566)
 }
 const glare=art(512,512,(ctx)=>{
   const p=ctx.createLinearGradient(0,0,512,94);
   for(let [t,c] of [[0,'#fff0'],[.134,'#fff0'],[.18,'#fffb'],[.214,'#fff0'],[.244,'#fff5'],[.26,'#fff0'],[.65,'#fff0'],[.74,'#fff7'],[.79,'#fff0'],[1,'#fff0']])p.addColorStop(t,c);
   ctx.fillStyle=p;ctx.fillRect(0,0,512,512)
 });
 glare.transparent=true;glare.opacity=.46;glare.depthWrite=false;
 const casing=obj(g,new T.CylinderGeometry(.447,.447,.566,72,1,true,-pi/2,pi),glare,0,1.362,0);casing.scale.z=.8;
 for(let h of [1.086,1.636]){const rim=ring(g,brass,0,h,0,.447,.009);rim.rotation.x=pi/2;rim.scale.y=.8}
 const crank=group(g,0,.732,.388);
 for(const [r,z,m] of [[.166,0,chrome],[.134,.024,black],[.111,.044,roomMetal]])cyl(crank,m,0,0,z,r,.033).rotation.x=pi/2;
 ring(crank,brass,0,0,.053,.153,.012);
 for(let j=0;j<12;j++)ball(crank,chrome,.126*Math.cos(j*pi/6),.126*Math.sin(j*pi/6),.041,.006);
 cube(crank,chrome,.105,0,.092,.31,.057,.074,.026);ball(crank,brass,.239,0,.101,.058);
 cube(g,brass,-.298,.756,.339,.085,.16,.031,.015);stripe(g,black,-.298,.763,.36,.018,.09);
 cube(g,roomMetal,0,.328,.341,.435,.286,.04,.02);cube(g,'#090618',0,.338,.368,.382,.219,.027,.013);
 stripe(g,warm,0,.249,.39,.34,.009);stripe(g,pink,0,.115,.344,.799,.013);
 function star(){
   let shape=new T.Shape();for(let j=0;j<10;j++) {let a=j*pi/5,r=j%2?.093:.174;shape[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
   shape.closePath();return new T.ExtrudeGeometry(shape,{depth:.05,bevelSize:.012,bevelThickness:.012,bevelSegments:3})
 }
 obj(g,star(),lit('#ffdd62'),0,1.947,0);
 obj(g,star(),milk,.303,.888,.339).scale.setScalar(.39);
 const bulb=glow(g,'#ffbf52',0,1.954,.132,.807,.818,.63);glow(g,'#ff5987',0,1.167,.378,1.48,1.5,.152);
 const hoverLights=cabinets.map((c,i)=>point(c,choices[i].color,0,1.42,1,0,2.85));
 const start=v(0,1.437,5.18),look=v(0,1.153,0),pos=v(),focus=v();
 const baseAngle=[1.033,0,-.771];
 let fov=39,aspect,turn=0,spinStart=-9;
 function resize(){
   aspect=innerWidth/innerHeight;
   const ratio=Math.min(devicePixelRatio,1.35,1540/innerWidth);
   renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
   cam.aspect=aspect;fov=Math.max(40.8,Math.min(51.5,2*Math.atan(2.744/4.63/aspect)*180/pi));
   $('#hotspots').setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight);
 }
 const projected=(x,y,z,p)=>{let a=p.localToWorld(v(x,y,z)).project(cam);return [(1+a.x)*innerWidth/2,(1-a.y)*innerHeight/2]};
 function hull(pts){
   let list=[];
   function cross(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])}
   pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
   for(let side=0;side<2;side++){
    const k=list.length;for(const p of pts){while(list.length>=k+2&&cross(list.at(-2),list.at(-1),p)<=0)list.pop();list.push(p)}list.pop();pts.reverse()
   }return list
 }
 function zones(active){
   cabinets.forEach((machine,i)=>{
     let points=[];
     for(let s of [-1,1]){
       const profile=i===1?[[.06,.32],[.06,-.322],[1.713,.33],[1.79,-.318]]:[[.052,.361],[.052,-.418],[1.187,.48],[2.077,.374],[2.077,-.43]];
       for(let [y,z] of profile)points.push(projected(s*(i===1?.46:.546),y,z,machine));
       if(i===1)points.push(projected(s*.111,2.12,.014,machine))
     }
     let path=hull(points);
     hotspots[i].querySelector('path').setAttribute('d','M'+path.map(a=>a.map(Math.round).join(' ')).join('L')+'Z');
     if(active===i){
       const [x,y]=projected(0,2.11,.125,machine);
       const margin=tip.offsetWidth*.5+10;tip.style.left=Math.max(margin,Math.min(innerWidth-margin,x))+'px';tip.style.top=Math.max(117,y)+'px'
     }
   })
 }
 function render(t,pan,dx,dy,i,p,active){
   const adj=Math.min(1,aspect/1.2);
   start.set(.535*adj+pan*.45+dx*.31,1.646+dy*.136,5.507+(.124*Math.abs(dx)));
   look.set(.058+pan*.983+dx*.052,1.113+dy*.056,.45);
   cam.position.copy(start);focus.copy(look);
   if(p>0&&i>=0){
    const ang=baseAngle[i],isToy=i===1;
    const dist=isToy?Math.max(3.975,2.01/aspect):2.82;
    pos.copy(cabinets[i].position).add(v(Math.sin(ang)*dist,isToy?1.081:1.697,Math.cos(ang)*dist));
    cam.position.lerp(pos,p);focus.lerp(cabinets[i].position.clone().add(v(0,isToy?1.023:1.468,.098)),p)
   }
   cam.fov=fov*(1-p)+(i===1?39:29)*p;
   cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   screens[0].rotation.z=t*.524;
   const reward=screens[2];
   reward.position.y=.015*Math.sin(t*1.98);
   reward.rotation.set(-.036+.056*Math.sin(t*1.49),.091*Math.sin(t*1.23),.18*Math.sin(t*1.34+.34));

   bulb.material.opacity=.52+.27*Math.sin(t*2.62);
   for(let j=0;j<keys.length;j++)keys[j].scale.y=.023+.009*Math.sin(t*3.74+j);
   for(let j=0;j<3;j++){
    hoverLights[j].intensity+=((active===j?1.3:0)-hoverLights[j].intensity)*.22;
    coatings[j].emissive.set(choices[j].color).multiplyScalar(hoverLights[j].intensity*.118)
   }
   const dt=(performance.now()-spinStart)*.001,shake=motion.matches?0:Math.max(0,1-dt);
   if(shake>0&&spinStart>0){crank.rotation.z=turn-(Math.sign(turn||1)*tau+turn)*(1-(1-dt)**3)}
   else if(spinStart>0)crank.rotation.z=0;
   if(!motion.matches&&spinStart>0&&stepped<252){
     const goal=Math.min(252,Math.floor(dt/stepTime));
     while(stepped<goal){settle();stepped++}
   }

   renderer.render(world,cam);
   if(!p)zones(active);
   if(i===1&&p>.96){
     let [x,y]=projected(0,.732,.475,g),[x2]=projected(.27,.732,.475,g),[u,w]=projected(0,.326,.404,g);
     const crankButton=$('#handle');
     Object.assign(crankButton.style,{left:x+'px',top:y+'px',width:((x2-x)*2.14)+'px',height:((x2-x)*1.47)+'px'});
     crankButton.slotOrigin={x:u,y:w,size:(x2-x)*.92}
   }
 }
 return{resize,render,spin(a){if(a===null){spinStart=performance.now();turn=crank.rotation.z;stir()}else{spinStart=-9;crank.rotation.z=-a*pi/180}}}
}
