// New edition. Leave the earlier album untouched, including its preview progress.
const albumKey='zagoskina.arcade.collection.2';
const collected=new Set();
function loadAlbum(){
 try{
  const saved=JSON.parse(localStorage.getItem(albumKey)||'[]');
  if(Array.isArray(saved))for(const i of saved){
   if(Number.isInteger(i)&&i>=0&&i<characters.length)collected.add(i)
  }
 }catch{}
}
loadAlbum();
const thumbs=new Map();
const author=arcadeEnglish?{name:profile.name,type:'Designer and all-round cool girl',power:'Draws logos to music. Every project gets its own playlist.',rank:2,stats:[95,99,100]}:{name:'Полина Загоскина',type:'Дизайнерка и классная девчонка',power:'Рисует логотипы под музыку. Для каждого проекта свой плейлист.',rank:2,stats:[95,99,100]};
const portraits=[...characters,author].map(()=>new Image());
const cardFonts=Promise.allSettled(['700 100px Golos','700 60px Carlito','400 54px Carlito'].map(f=>document.fonts.load(f,tr('Дизайн 06','Design 06'))));
async function ticketReady(i){
 if(!portraits[i].src)portraits[i].src=i===6?'assets/polina.webp?v=13':'assets/character-'+i+'.webp?v=10';
 await Promise.allSettled([cardFonts,portraits[i].decode()])
}
const ticketWidth=1080,ticketHeight=1512;
const trims=['#92d5ff','#ff90c0','#ffcb48','#c2a1fc','#8ee2c0','#ff916e','#caa4fc'];
const accents=['#fd5641','#ffc928','#c99aff','#90f5d7','#ff705c','#ffed60','#dafa40'];
function drawCard(i,canvas,figure){
 const c=i===6?author:characters[i],ctx=canvas.getContext('2d'),W=ticketWidth,H=ticketHeight;
 const rim=trims[i],spot=accents[i],ink='#100e18',white='#fffbee';
 function box(x,y,w,h,r,bg,line=0){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(bg){ctx.fillStyle=bg;ctx.fill()}
  if(line){ctx.strokeStyle=ink;ctx.lineWidth=line;ctx.stroke()}
 }
 function text(s,x,y,max,sz,weight=700,align='left',font='Carlito'){
   ctx.font=weight+' '+sz+'px '+font;
   ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y,max)
 }
 function star(x,y,r){
  ctx.beginPath();
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5,dist=j%2?.49*r:r;
   ctx.lineTo(x+Math.sin(a)*dist,y-Math.cos(a)*dist)
  }
  ctx.closePath();ctx.fillStyle=ctx.strokeStyle=ink;ctx.lineWidth=8;ctx.fill();ctx.stroke()
 }
 function frame(){
   const a=new Path2D('M 88 174 H 992 Q 1024 174 1024 206 V 701 Q 1024 729 996 729 H 933 Q 871 729 871 791 V 834 Q 871 862 843 862 H 88 Q 56 862 56 830 V 206 Q 56 174 88 174 Z');
   return a
 }
 ctx.clearRect(0,0,W,H);ctx.save();ctx.lineJoin='round';
 box(5,5,W-10,H-10,47,rim,10);ctx.clip();
 const laminate=ctx.createLinearGradient(15,0,W,H);
 for(const [t,col] of [[0,'#ffffff52'],[.19,'#fff0'],[.33,'#fff2'],[.38,'#fff0'],[.85,'#fff0'],[1,'#ffffff4f']])laminate.addColorStop(t,col);
 ctx.fillStyle=laminate;ctx.fillRect(0,0,W,H);
 text(c.name,52,85,i===6?696:637,i===6?77:110,700,'left','Golos');
 for(let j=0;j<=c.rank;j++)star(982-j*75,63,31);
 text(i===6?tr('Авторская','Creator'):rarities[c.rank],1015,126,i===6?254:319,52,700,'right');
 ctx.save();
 const cut=frame();ctx.clip(cut);ctx.fillStyle=spot;ctx.fillRect(45,166,989,710);
 const pic=portraits[i];
 if(pic.naturalWidth){
   if(i===6){
     const sw=pic.naturalHeight*968/688;
     ctx.drawImage(pic,(pic.naturalWidth-sw)*.969,0,sw,pic.naturalHeight,56,174,968,688)
   }else ctx.drawImage(pic,0,0,pic.naturalWidth,pic.naturalHeight*.798,56,174,968,688)
 }else if(figure)ctx.drawImage(figure,196,174,688,688);
 const shine=ctx.createLinearGradient(75,192,978,601);
 for(const [t,col] of [[0,'#fff2'],[.21,'#fff0'],[.267,'#fff3'],[.288,'#fff1'],[.313,'#fff2'],[.35,'#fff0'],[1,'#fff1']])shine.addColorStop(t,col);
 ctx.fillStyle=shine;ctx.fillRect(56,174,968,688);ctx.restore();
 ctx.strokeStyle=ink;ctx.lineWidth=8;ctx.stroke(cut);
 ctx.beginPath();ctx.arc(961,807,57,0,2*Math.PI);ctx.fillStyle=spot;ctx.fill();ctx.stroke();
 if(i===6){
   // The author is separate from the six numbered prizes.
   ctx.fillStyle=ink;
   ctx.fill(new Path2D('M938 815V787L985 775V812H977V791L946 799V815Z'));
   for(const [x,y] of [[934,819],[973,811]]){
     ctx.beginPath();ctx.ellipse(x,y,13,10,-.45,0,Math.PI*2);ctx.fill()
   }
 }else text(String(i+1).padStart(2,'0'),961,812,91,57,700,'center');
 text(c.type,55,936,970,69);
 ctx.font='400 56px Carlito';
 const words=c.power.split(' ');let lines=[c.power,''],cost=Infinity;
 for(let split=1;split<words.length;split++){
   const parts=[words.slice(0,split).join(' '),words.slice(split).join(' ')];
   const [a,b]=parts.map(t=>ctx.measureText(t).width);
   const penalty=Math.max(0,Math.max(a,b)-958)*10+Math.abs(a-b)+(parts[0].endsWith('.')?0:55)+(words[split-1].length<3?360:0);
   if(penalty<cost){cost=penalty;lines=parts}
 }
 lines.forEach((line,k)=>text(line,57,1023+64*k,966,56,400));
 box(56,1160,968,7,3,ink);
 const names=arcadeEnglish?['Precision','Color','Concept']:['Точность','Цвет','Идея'];
 for(let j=0;j<3;j++){
   const x=57+336*j,score=c.stats[j];
   text(names[j],x,1232,289,56);
   box(x,1293,132,101,19,white,6);
   text(String(score),x+66,1349,111,67,700,'center');
   box(x+149,1320,141,44,21,white);
   box(x+149,1320,141*score/100,44,21,ink);
   box(x+149,1320,141,44,21,null,5)
 }
 box(58,1444,968,9,4,ink);
 ctx.restore()
}
function updateAlbum(){
 $('#amount').textContent=collected.size+'/'+characters.length;
 $('#tally').textContent=$('#amount').textContent;
 $('#album').ariaLabel=tr('Коллекция, собрано ','Collection, unlocked ')+collected.size+tr(' из ',' of ')+characters.length;
 $('#album').title=$('#album').ariaLabel;
}
// Called only at the end of a successful draw. Album previews never grant cards.
function unlockCard(n){
 if(!Number.isInteger(n)||!characters[n])return;
 loadAlbum();
 collected.add(n);
 try{localStorage.setItem(albumKey,JSON.stringify([...collected]))}catch{}
 updateAlbum()
}
addEventListener('storage',e=>{
 if(e.key===albumKey){loadAlbum();updateAlbum()}
});
async function openCollection(){
 await Promise.all([...collected].map(ticketReady));
 if($('dialog[open]'))return;
 const wrap=$('#slots');wrap.replaceChildren();
 characters.forEach((c,n)=>{
  const b=document.createElement('button');b.className='slot';
  if(collected.has(n)){
   if(!thumbs.has(n)){
    const mini=document.createElement('canvas');mini.width=ticketWidth;mini.height=ticketHeight;
    drawCard(n,mini,portraits[n].naturalWidth?null:toy.show(n,-.36,420));
    saveThumb(n,mini)
   }
   const img=document.createElement('img');img.src=thumbs.get(n);img.alt=c.name;b.append(img);
   b.onclick=()=>{playEffect('slide');showPrize(n,true)};
  }else{
   b.disabled=true;
   b.setAttribute('aria-label',tr('Карточка ','Card ')+(n+1)+tr(' закрыта',' is locked'));
   b.innerHTML='<span aria-hidden="true">?</span><i aria-hidden="true">'+String(n+1).padStart(2,'0')+'</i>'
  }
  wrap.append(b);
 });
 $('#collectInfo').textContent=collected.size===characters.length?tr('Все шесть карточек собраны!','You’ve collected all six cards!'):collected.size?tr('Нажмите на открытую карточку, чтобы рассмотреть её.','Select an unlocked card to see it up close.'):tr('Поверните ручку розового автомата, чтобы открыть первую карточку.','Turn the handle on the pink dispenser to unlock your first card.');
 $('#gallery').showModal();
}
function saveThumb(i,frame){
 const thumb=document.createElement('canvas');thumb.width=400;thumb.height=560;
 thumb.getContext('2d').drawImage(frame,0,0,400,560);
 thumbs.set(i,thumb.toDataURL('image/webp',.84));
}
function showPrize(n,fromAlbum=false){
 if(!collected.has(n))return;
 const c=characters[n],dialog=$('#prize'),card=$('#card');
 $('#again').hidden=fromAlbum;
 dialog.style.setProperty('--aura',c.color+'69');
 $('#renderToy').setAttribute('aria-label',tr('Фигурка «','3D figure of ')+c.name+tr('». Вращайте мышью или клавишами влево и вправо.','. Drag or press the left and right arrow keys to rotate.'));
 card.alt=(c.name+'. '+c.type+'. '+rarities[c.rank]+'. '+c.power+tr(' Точность, цвет и идея — ',' Precision, color and concept — ')+c.stats.join(', '));

 dialog.showModal();toy.run(n);
 $('#foil').removeAttribute('style');
 const frame=document.createElement('canvas');frame.width=ticketWidth;frame.height=ticketHeight;
 drawCard(n,frame,$('#renderToy'));saveThumb(n,frame);
 if(card.src.startsWith('blob:')) URL.revokeObjectURL(card.src);
 const link=$('#download');link.download=profile.name+' — '+c.name+'.png';
 card.src=link.href=frame.toDataURL('image/png');
 frame.toBlob(blob=>{if(blob&&dialog.open&&link.download.endsWith(c.name+'.png'))card.src=link.href=URL.createObjectURL(blob)},'image/png')
}
$('#prize').addEventListener('close',toy.stop);
for(const foil of document.querySelectorAll('.foil')){
foil.onpointermove=e=>{
 if(motion.matches)return;
 const el=e.currentTarget,box=el.getBoundingClientRect();
 const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
 el.style.transform='rotateY('+((x-.5)*17)+'deg) rotateX('+((.5-y)*15)+'deg)';
 el.style.setProperty('--lightX',x*124-12+'%');el.style.setProperty('--lightY',y*122-11+'%')
};
foil.onpointerleave=foil.onpointercancel=e=>e.currentTarget.removeAttribute('style');
}
async function prepareAuthorPrint(){
 await ticketReady(6);
 const img=$('#authorCard'),link=$('#savePolina');
 const frame=document.createElement('canvas');
 frame.width=ticketWidth;frame.height=ticketHeight;
 drawCard(6,frame,$('#player img'));
 img.alt=author.name+'. '+author.type+'. '+author.power+tr(' Точность, цвет и идея — ',' Precision, color and concept — ')+author.stats.join(', ');
 const blob=await new Promise(resolve=>frame.toBlob(resolve,'image/png'));
 img.src=link.href=blob?URL.createObjectURL(blob):frame.toDataURL('image/png')
}
prepareAuthorPrint();
updateAlbum();
