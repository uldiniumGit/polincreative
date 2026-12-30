// Pixel artwork for the rooftop run. The game world and physics stay in
// runner.js units. Only the artwork is on a three-unit grid.
const inkRun=(()=>{
 const unit=3, night='#160f32', iv='#fff7d9';
 let pen,art;
 function tile(w,h,paint){
   const bitmap=document.createElement('canvas');
   bitmap.width=w;bitmap.height=h;
   const prev=pen;pen=bitmap.getContext('2d',{willReadFrequently:true});
   pen.imageSmoothingEnabled=false;paint();pen=prev;
   return bitmap
 }
 function box(x,y,w,h,color){
   pen.fillStyle=color;pen.fillRect(Math.round(x),Math.round(y),w,h)
 }
 const dot=(x,y,color)=>box(x,y,1,1,color);
 function stamp(image,x,y){pen.drawImage(image,Math.round(x),Math.round(y))}
 function pixels(x,y,rows,colors){
   rows.forEach((row,j)=>{
     for(let i=0;i<row.length;){
       let end=i+1;while(row[end]===row[i])end++;
       if(colors[row[i]])box(x+i,y+j,end-i,1,colors[row[i]]);
       i=end
     }
   })
 }
 function line(x,y,u,v,color){
   const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v));
   for(let i=0;i<=steps;i++)dot(x+(u-x)*i/steps,y+(v-y)*i/steps,color)
 }
 function disc(x,y,r,color){
   for(let i=-r;i<=r;i++){
     const half=Math.floor(Math.sqrt(r*r-i*i+r*.35));
     box(x-half,y+i,2*half+1,1,color)
   }
 }
 function seed(n){
   return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 }
 const heroColors={
   k:'#110d29',b:'#272045',j:'#423261',u:'#7561ba',v:'#9662eb',p:'#ce96ff',l:'#f7d7ff',
   h:'#ffe0b5',r:'#fcaa81',c:'#f77e7b',n:'#b85869',y:'#effc4b',Y:'#fffecd',
   w:'#fff4dc',d:'#484880',a:'#6a81e9',s:'#8ebefe',f:'#abb3df'
 };
 // Head, hair, headphones and star clip are one drawing, anchored as a unit.
 const face=[
   '.........kkkkkkkkk.........',
   '......kkkbbbbbbbbkkk.......',
   '.....kbbjjjjbbbbbbbbkk.....',
   '....kbjjjbbbbbkkkbbbjbk....',
   '...kbjjbkkppkkkkkkbykbjk...',
   '..kbjbkkkppkkkkkkkyYykbbk..',
   '..kjbkkkppkkkkkkkyyYyykbk..',
   '.kbbkkkppkkkkkkkkkyyykkkbk.',
   '.kbkkkvpkkkkkkkkkyykyykkbk.',
   '.kbkkkvpkkbkkkbkkkkkbkkkkk.',
   'kbkkkvvkkkbkkkbkkkkkbkkkkk.',
   'kbkkkkkkkkrkkkrkkkkrkkkkkk.',
   'kbkkppppkkrrrrrrrrrrrrrrrk.',
   'kbkppllpvkhrhhhhhhhhhhhhhk.',
   'kkpvuuuuvpkrhhkkhhhhhhkkhk.',
   'kkvuuppuvpkrhhkkhhhhhhkkhk.',
   'kkvupppvvpkrrhkkhhhhhhkkhk.',
   'kkvuupuvvukrhhkkhhhhhhkkhk.',
   '.kvuuvvvukkrhhhhhhhhhhhhhk.',
   '.kkvvvvuukkrhccchkhhkhcck..',
   '..kkkuukkbkrhhhhhhkkhhhhk..',
   '...kbkkkbbkkrrhhhhhhhhhk...',
   '....kbbbbbbkkkrrrrrrrkk....',
   '.....kkkkkkkkkkkkkkkk......'
 ];
 // The curls trail by a pixel or two as the feet touch the ground.
 function hair(y,wind){
   pixels(0,y+10+wind,[
    '.............kkkkkkkkk',
    '..........kkkbbbbbbkkk',
    '........kkbbbjjjbkkkkk',
    '..kkkkkkbbbbbbkkkkkkkk',
    '...kbbjjjbbkkkkkkkkkkk',
    '....kkbbkkkkkkkkkkkkkk',
    '......kkkbbbbkkkkkkkkk',
    '.kkkkkkbbbbkkkkkkkkkkk',
    '..kbbbbbkkkkkkkkkkkkkk',
    '...kkbbbkkkkkkkkkkkkkk',
    '.....kkkkkkbbbbkkkkkkk',
    '........kkkbbbbbkkkkkk',
    '.......kkbbbkkkkkkkkkk',
    '......kkkkkkk.........'
   ],heroColors)
 }
 const shoes=[
   ['..kkkkkk...', '.kwwwwwwkk.', '.kwwfwwwwk.', '.kvvvvvvvk.', '.kkkkkkkkk.'],
   ['..kkk......','.kwfwkk....','.kwwwfwkk..','..kvwwwwk..','...kkvvvk..','.....kkk...'],
   ['.....kkkk..','...kkwwwwk.','.kkwwwwfkk.','.kvvvvvkk..','.kkkkkk....']
 ];
 function boot(x,y,kind,far){
   const colors=far?{...heroColors,w:'#aba5dc',f:'#817cba',v:'#6353a3'}:heroColors;
   pixels(x-5,y-shoes[kind].length+1,shoes[kind],colors)
 }
 function tube(ax,ay,bx,by,w,edge,fill){
   for(let rim=1;rim>=0;rim--){
     const steps=Math.max(Math.abs(ax-bx),Math.abs(ay-by),1);
     for(let i=0;i<=steps;i++)box(ax+(bx-ax)*i/steps-w/2-rim,ay+(by-ay)*i/steps-w/2-rim,w+2*rim,w+2*rim,rim?edge:fill)
   }
 }
 function leg(foot,y,far){
   const [dx,rise,kind]=foot,x=21+dx,sole=42-rise;
   tube(far?23:19,y+30,x,sole-3,5,night,far?'#434885':'#677ee0');
   if(!far)line(18,y+31,x-2,sole-4,'#91b9fa');
   boot(x,sole,kind,far)
 }
 function hand(s,y,back){
   const x=Math.round(back?26+s*5:16+s*7),h=y+29-Math.round(3*s*s);
   tube(back?24:17,y+25,x,h,3,night,back?'#292043':'#433462');
   pixels(x-2,h-1,['.kkk.','kwhhk','khhhk','krrrk','.kkk.'],back?{...heroColors,h:'#ffb184',r:'#da7777',w:'#ffd5a7'}:heroColors)
 }
 // x, lift, shoe, body lift, arm, hair. Keys repeat after 40 art pixels.
 const run=[
   [5,0,0,1,-1,0],[2,0,0,0,-.68,1],[0,0,0,0,-.31,1],[-3,0,0,0,.12,1],
   [-5,0,0,1,.52,0],[-7,2,1,2,.81,-1],[-8,3,1,2,1,-1],[-8,4,1,2,1,-1],
   [-7,4,1,1,1,0],[-5,4,1,0,.68,1],[-3,4,1,0,.31,1],[0,3,0,0,-.12,1],
   [3,3,0,1,-.52,0],[5,2,2,2,-.81,-1],[7,2,2,2,-1,-1],[6,1,0,2,-1,-1]
 ];
 function heroFrame(i){
   const airborne=i>=16,t=i-16;
   const near=airborne?[4+Math.floor(t/3),Math.round(5-.6*t),t>4?2:0,1,-.86,Math.round(2-t/2)]:run[i];
   const far=airborne?[-7,t<2?3:4,1]:run[(i+8)%16];
   const y=3-near[3],s=near[4];
   hair(y,near[5]);hand(-s,y,true);
   leg(far,y,true);leg(near,y,false);
   pixels(15,y+22,[
     '..kkkkkkkkk..',
     '.kbbbbbbbbkk.',
     '.kbbbbbbbkbbk',
     'kbbbbbbbwbbbk',
     'kbbbbbbwwwbbk',
     'kbbbbbwwwwwbk',
     'kbbbbbbbwbbbk',
     'kbbbbbbbbbbbk',
     '.kkkkkkkkkkk.',
     '..daaaadak...'
   ],heroColors);
   hand(s,y,false);pixels(10,y,face,heroColors)
 }
 // Painted horizontal bands, halftone edges and a striped sun.
 function shade(a,b,t){
   const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
   const hi=rgb(b);
   return 'rgb('+rgb(a).map((v,i)=>Math.round(v+(hi[i]-v)*t)).join(',')+')'
 }
 function sky(W){
   const rand=seed(416),sunX=Math.round(W*.69),sunY=68;
   const grad=[[0,'#211747'],[21,'#583286'],[39,'#a4519d'],[56,'#ed7092'],[75,'#ffac86'],[93,'#ffe19c']];
   let prev=grad[0][1];
   for(let j=1;j<grad.length;j++){
     const [y0,a]=grad[j-1],[y1,b]=grad[j];
     for(let y=y0;y<y1;y+=3){
       const color=shade(a,b,(y-y0)/(y1-y0));
       box(0,y,W,3,color);
       if(y>10)for(let x=(y%2);x<W;x+=2)if(rand()>.39)dot(x,y,prev);
       prev=color
     }
   }
   for(let i=0;i<W*.37;i++){
     const x=Math.floor(rand()*W),y=Math.floor(rand()*53);
     if((Math.abs(x-sunX)<32&&y>35)||(y<18&&(x<W*.036+96||x>W-28)))continue;
     if(i%15===0 && y>16)glint(x,y,'#ffe9bf');
     else dot(x,y,['#9160b1','#e6b3e6','#ffdde4','#d376c3'][i%4])
   }
   // A few long, stepped clouds with warm undersides.
   function cloud(x,y,w,h){
     const levels=[.12,.31,.33,.53,.59,.84,1,1,.92,.78,.68,.45,.52,.40,.15,.12];
     for(let i=0;i<w;i++){
       let top=Math.round(h*levels[Math.floor(i*16/w)]);
       if(top>2)box(x+i,y-top,1,top-2,'#b25397');
       if(top>1)box(x+i,y-2,1,1,'#e47599');
       dot(x+i,y,'#ffc099')
     }
     box(x-9,y+3,Math.floor(w*.43),1,'#ffaba2');
     box(x+Math.floor(w*.6),y+4,Math.floor(w*.25),1,'#ffbb9a')
   }
   for(let x=-37;x<W+40;x+=127){
     cloud(x,48+Math.round(rand()*7),72,8);cloud(x+76,62+Math.round(rand()*5),51,5);
     box(x+60,38,26,1,'#e686b8');box(x+75,36,17,1,'#d579ba')
   }
   const r=27;
   for(let j=-r;j<=r;j++){
     const w=Math.round(Math.sqrt(r*r-j*j));
     if(j===1||j===7||j===8||j===13||j===14||j===18||j===19||j>=23)continue;
     box(sunX-w,sunY+j,w*2+1,1,shade('#fffac0','#ff9858',Math.max(0,Math.floor((j+r)/5)-2)/9))
   }
   for(let i=0;i<17;i++){
     const x=rand()*W,y=57+rand()*21;
     box(x,y,Math.floor(6+rand()*18),1,'#ffc299')
   }
   // Distant blocks and aerials in warm haze.
   for(let x=-6;x<W+20;){
     let w=3+Math.floor(rand()*10),y=69+Math.round(rand()*18);
     const color=rand()<.45?'#c1618c':'#d6688b';
     box(x,y,w,40,color);box(x,y,1,18,'#ef8493');
     if(rand()<.33){box(x+1,y-3,w-2,3,color);box(x+2,y-9,1,7,color)}
     x+=w
   }
 }
 function skyline(W,far){
   const rand=seed(far?6703:23023),pick=n=>Math.floor(rand()*n);
   const palettes=far?
    [['#8c4d91','#ae5998','#f8819e','#bb6a9e'],['#7d498e','#995495','#f79597','#ae629f']]:
    [['#3b2e68','#604085','#d764a5','#7461a0'],['#47316e','#523877','#b65da9','#73509a'],['#312a5e','#52367a','#af5a9a','#5c5298']];
   for(let x=-4,j=0;x<W+40;j++){
     const w=far?7+pick(14):14+pick(20),y=far?15+pick(22):21+pick(24);
     const [wall,lit,rim,glass]=palettes[pick(palettes.length)];
     box(x,y,w,72-y,wall);box(x,y,Math.floor(w*.25),72-y,lit);
     box(x,y,w,1,rim);box(x,y,1,20,rim);
     if(rand()<.64){
       box(x+2,y-3,w-6,3,lit);box(x+2,y-4,w-6,1,rim)
     }
     if(rand()<.33){
       let h=5+pick(9);
       box(x+4,y-3-h,1,h+3,wall);box(x+3,y-h,4,1,lit);dot(x+4,y-4-h,'#ffd3b7')
     }
     const spacing=far?3:5;
     for(let a=x+3;a<x+w-2;a+=spacing){
       for(let b=y+3;b<61;b+=spacing){
         if(pick(4)===1)continue;
         const light=far?'#ff9d98':['#f5a5be','#86c1e9','#fead80'][j%3];
         box(a,b,far?1:2,far?1:2,pick(5)===0?light:glass)
       }
     }
     if(!far&&j%5===2){
       const left=x+2;
       box(left,y+3,11,13,'#22204a');
       box(left+1,y+4,9,11,'#634291');
       pixels(left+2,y+5,['..ppppp','..ppppp','..p...p','..p...p','..p...p','..p.ppp','ppp.ppp','ppp....'],{p:'#ff9ad5'})
     }
     if(!far&&j%4===0){
       box(x+w-4,y-2,2,31,'#241f52');box(x+w-4,y-2,1,23,'#5ddbd5')
     }
     x+=w+1
   }
   if(!far){
     for(let x=0;x<W+16;){
       const w=12+pick(29),y=48+pick(7);
       box(x,y,w,17,'#2d2558');box(x,y,w,1,'#564387');
       if(pick(2))box(x+2,y-4,w-8,4,'#392f69');
       for(let i=x+3;i<x+w-2;i+=4)box(i,y+3,2,2,pick(4)?'#624a93':'#c46eaf');
       x+=w
     }
   }
 }
 function roof(W){
   // The fence and the track scroll continuously as two tiled bands.
   for(let i=0;i<W;i+=24){
     box(i,0,2,14,'#231c4a');box(i,0,1,13,'#9472b2');
     box(i,4,24,1,'#39305c');box(i,8,24,1,'#39305c')
   }
   box(0,0,W,2,'#221e4b');box(0,0,W,1,'#be88da');
   box(0,12,W,2,night);box(0,12,W,1,'#8a63af');
   box(0,14,W,9,'#695292');box(0,14,W,1,'#ff9aba');box(0,15,W,1,'#9f6abb');
   for(let i=0;i<W;i+=24)line(i+4,16,i,22,'#453b79');
   box(0,21,W,1,'#9982cc');box(0,22,W,1,'#fcb4e2');
   box(0,23,W,38,'#151231');box(0,25,W,2,'#902e78');box(0,25,W,1,'#ff5caa');
   box(0,28,W,2,'#422259');box(0,30,W,23,'#241e45');box(0,49,W,1,'#493368');
   for(let x=0;x<W;x+=48){
     box(x,30,2,25,night);box(x+2,30,1,24,'#49346c');
     box(x+6,33,36,10,night);box(x+6,43,36,1,'#5b3b78');
     for(let j=0;j<8;j++)box(x+8+4*j,34,2,8,'#392551');
     box(x+9,46,11,1,'#584982');box(x+32,46,4,1,'#5099b7');
     box(x+38,46,2,1,'#74dfec')
   }
 }
 function glint(x,y,color){
   box(x-1,y,3,1,color);box(x,y-2,1,5,color)
 }
 const props={
   k:night,P:'#e1b1ff',w:'#fff8ce',g:'#ffe942',o:'#ffae35',r:'#dd5a32',
   t:'#ff7254',p:'#ff417a',m:'#b32160',v:'#7549ac',b:'#4c3780',s:'#9c78da',
   a:'#45edec',l:'#abffec',f:'#ffba95',j:'#2e2357'
 };
 const token=[
   '.....k.....',
   '....kwk....',
   '....kgk....',
   'kkkkwggkkkk',
   'kwggwwgggok',
   '.kwgggggok.',
   '..kggggok..',
   '..kggoook..',
   '.kgookoook.',
   '.kook.kork.',
   '.kkk...kkk.'
 ];
 const cone=[
   '......kkk......',
   '.....kfttk.....',
   '.....kttrk.....',
   '.....kttrk.....',
   '....kwwwffk....',
   '....kwwfffk....',
   '....ktttrrk....',
   '...kftttmrrk...',
   '...kwwwwfffk...',
   '..kwwwwwwfffk..',
   '..ktttttmmrrk..',
   '..kfttttmmrrk..',
   '.kkkkkkkkkkkkk.',
   'kftttttttttttrk',
   'krrrrrrrrrrrrmk',
   'kkkkkkkkkkkkkkk'
 ];
 const amp=[
   '.kkkkkkkkkkkkkk.',
   'kPPPPPPPPPPPPPbk',
   'kskkkkkkkkkkkkvk',
   'kvkaaaaaakgwkkbk',
   'kvkkkkkkkkkkkkbk',
   'kvkjjjvvvvjjjkbk',
   'kvkjjvkkkkvjjkbk',
   'kskjvksaaskvjkvk',
   'kskjvkasbbkvjkvk',
   'kvkjjvkkkkvjjkbk',
   'kvkjjjvvvvjjjkbk',
   'kvkkkkkkkkkkkkbk',
   'kbbbbbbbbbbbbbbk',
   '.kkkkkkkkkkkkkk.'
 ];
 const pens=[
   '.kk.........kk.',
   'klak.......kwok',
   'kaak.......kgok',
   '.kak....kkkkok.',
   '.klak..ksvkook.',
   '..kak..kvkkok..',
   '..klakksvkgok..',
   '...kakkvkkok...',
   '.kkkkkkkkkkkkk.',
   '.kftttttttttrk.',
   '.kppppppppppmk.',
   '..kmpppwpppmk..',
   '..kmppwwwppmk..',
   '..kmpwwwwwpmk..',
   '..kmpppwpppmk..',
   '..kmpppppppmk..',
   '..kmmmmmmmmmk..',
   '...kkkkkkkkk...'
 ];
 function stampRows(rows){
   return tile(rows[0].length,rows.length,()=>pixels(0,0,rows,props))
 }
 function pennant(){
   box(2,1,2,65,'#251933');box(2,1,1,65,'#fff3d9');
   box(4,2,25,14,night);
   for(let i=0;i<8;i++)for(let j=0;j<4;j++)if((i+j)%2===0)box(4+i*3,3+j*3,3,3,'#ffefd0');
   box(1,0,4,3,'#ffd041');box(0,64,6,2,night)
 }
 // Five-bit scanlines for the counters. Each glyph is stamped from the cache.
 const alphabet={
   0:[14,17,17,17,17,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],
   3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
   6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
   9:[14,17,17,15,1,1,14],'/':[1,1,2,4,8,16,16],'м':[0,0,17,27,21,17,17],m:[0,0,26,21,21,21,21]
 };
 function glyphs(){
   return Object.fromEntries(Object.entries(alphabet).map(([key,rows])=>[key,tile(5,7,()=>{
     rows.forEach((bits,y)=>{
       for(let x=0;x<5;x++)if(bits&(16>>x))dot(x,y,iv)
     })
   })]))
 }
 function counters(blit,W,metres,finish,gifts){
   let x=Math.round(W*.036);
   function label(str){
     for(const ch of str){
       if(ch!==' ')blit(art.digits[ch],x,24);
       x+=(ch===' '?3:6)*unit
     }
   }
   label(String(Math.floor(metres/10)).padStart(3,'0')+' / '+finish/10+tr(' м',' m'));
   x+=8*unit;
   blit(art.star,x,18);x+=13*unit;
   label(String(gifts.reduce((n,g)=>g.taken?n+1:n,0)).padStart(2,'0'))
 }
 function prepare(width){
   const W=Math.ceil(width/unit);
   if(!art){
     art={
       digits:glyphs(),
       poses:Array.from({length:25},(_,i)=>tile(44,44,()=>heroFrame(i))),
       objects:[cone,amp,pens].map(stampRows),
       star:stampRows(token),
       shine:tile(5,7,()=>glint(2,3,'#fffdda')),
       sparks:tile(3,3,()=>pixels(0,0,['.g.','gwg','.g.'],props)),
       flag:tile(30,66,pennant)
     }
   }
   if(art.W===W)return;
   art.W=W;
   art.sky=tile(W+1,119,()=>{box(0,0,W+1,119,'#c1618c');sky(W+1)});
   art.far=tile(W+180,72,()=>skyline(W+180,true));
   art.near=tile(W+441,72,()=>skyline(W+441,false));
   art.ground=tile(W+100,57,()=>roof(W+100));
 }
 // Snap only the artwork, not the travelled distance, to the display.
 function draw(ctx,{W,hero,ground,metres,runDistance,height,velocity,elapsed,gates,gifts,sparks,finish,reduce}){
   prepare(W);
   ctx.save();ctx.imageSmoothingEnabled=false;
   const blit=(img,x,y)=>ctx.drawImage(img,Math.round(x),Math.round(y),img.width*unit,img.height*unit);
   const center=(img,x,y)=>blit(img,x-img.width*unit/2,y-img.height*unit/2);
   const depth=reduce?0:metres;
   blit(art.sky,0,0);
   blit(art.far,-depth*.084,ground-71*unit);
   blit(art.near,-depth*.215,ground-62*unit);
   blit(art.ground,-(metres%(48*unit)),ground-23*unit);
   const pos=x=>hero+x-metres;
   if(pos(finish)<W)blit(art.flag,pos(finish),ground-66*unit);
   const shadow=(x,size)=>{
     ctx.fillStyle='#27164995';
     ctx.fillRect(Math.round(x-size/2),ground-2,size,4);
     ctx.fillRect(Math.round(x-size/2)+6,ground-4,size-12,8)
   };
   for(const o of gates){
     const x=pos(o.x);
     if(x<-36||x>W+36)continue;
     const img=art.objects[o.type];
     shadow(x,48);blit(img,x-img.width*unit/2,ground-img.height*unit)
   }
   for(const s of gifts){
     const x=pos(s.x);
     if(s.taken||x<-32||x>W+32)continue;
     const y=ground-s.y+(reduce?0:Math.sin(elapsed*4+s.x)*3);
     center(art.star,x,y);
     if(!reduce&&Math.sin(elapsed*6+s.x)>.2)center(art.shine,x+15,y-14)
   }
   for(const s of sparks){
     if(!reduce&&s.age<.34)center(s.age<.19?art.sparks:art.shine,pos(s.x)+s.vx*s.age,ground-s.y-s.vy*s.age+140*s.age*s.age)
   }
   shadow(hero,Math.round(51-height*.17));
   const i=height>0 ? 16+Math.max(0,Math.min(8,Math.round(4-velocity/160)))
                    : Math.floor((runDistance%120)*16/120);
   blit(art.poses[i],hero-21*unit,ground-height-43*unit);
   counters(blit,W,metres,finish,gifts);
   ctx.restore()
 }
 return {draw}
})();
