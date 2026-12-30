const characters=[
 {name:'Пиксель',type:'Веб-дизайнер',power:'Рисует сайты. Видит модульную сетку даже в вафлях.',rank:0,color:'#4899ff',accent:'#9df8ff',dark:'#122162',stats:[94,70,83]},
 {name:'Клякса',type:'Иллюстратор',power:'В пятнах от кофе видит героев. Рисует их на салфетках.',rank:0,color:'#ff599d',accent:'#ffe050',dark:'#711449',stats:[74,99,81]},
 {name:'Эхо',type:'Графический дизайнер',power:'Рисует плакаты для концертов. Подбирает шрифт под музыку.',rank:1,color:'#ffb724',accent:'#ff632e',dark:'#773012',stats:[78,88,95]},
 {name:'Клик',type:'Продуктовый дизайнер',power:'Проектирует интерфейсы. Считает клики от корзины до оплаты.',rank:1,color:'#986aff',accent:'#90fcde',dark:'#391476',stats:[97,81,92]},
 {name:'Керн',type:'Книжный дизайнер',power:'Верстает книги. Терпеть не может висячие строки.',rank:2,color:'#ff543b',accent:'#ffb4d0',dark:'#691230',stats:[99,88,96]},
 {name:'Искра',type:'Бренд-дизайнер',power:'Рисует логотипы. Проверяет, узнают ли бренд без подписи.',rank:3,color:'#30e0bf',accent:'#ff97ea',dark:'#074854',stats:[95,99,100]}
];
if(arcadeEnglish){
 const cast = [
   ['Pixel','Web designer','Builds websites. Sees a layout grid in every waffle.'],
   ['Inky','Illustrator','Spots faces in coffee stains. Sketches them on napkins.'],
   ['Echo','Graphic designer','Makes gig posters. Matches the type to the music.'],
   ['Click','Product designer','Designs interfaces. Counts clicks from cart to checkout.'],
   ['Kern','Book designer','Lays out books. Won’t stand for widows or orphans.'],
   ['Spark','Brand designer','Draws logos. Hides the name to see if you know the brand.']
 ];
 cast.forEach(([name,type,power],i)=>Object.assign(characters[i],{name,type,power}));
}
const rarities=arcadeEnglish?['Common','Rare','Epic','Legendary']:['Обычная','Редкая','Эпическая','Легендарная'];
const toy=(()=>{
 const T=THREE;
 const eye='#130e28',cream='#fffae7',steel='#dfe1fc';
 const shaders=new Map();
 function surface(color){
   if(shaders.has(color))return shaders.get(color);
   const c=document.createElement('canvas');c.width=c.height=192;
   const ctx=c.getContext('2d',{willReadFrequently:true});
   const img=ctx.createImageData(192,192);
   const hex=parseInt(color.slice(1),16),rgb=[hex>>16,(hex>>8)&255,hex&255];
   for(let y=0;y<192;y++)for(let x=0;x<192;x++){
    let u=x/95.5-1,v=1-y/95.5,r=u*u+v*v,b=Math.sqrt(Math.max(0,1-r));
    let l=.515+.51*Math.max(0,-u*.42+v*.56+b*.76)+.12*v;
    let rim=(1-b)**2;
    let shine=.58*Math.exp(-((u+.35)**2*36+(v-.55)**2*132))*.74+Math.exp(-((u+.3)**2+(v-.5)**2)*9)*.19+
         Math.exp(-((u-.8)**2*220+(v-.22)**2*6))*.46+Math.exp(-((u+.84)**2*90+v*v*10))*.38;
    if(color==='#151323'){
      // A broad, low-intensity satin reflection, coherent as the model turns.
      const sheen=Math.exp(-Math.pow((v-.377+.081*u)/.092,2))*.155
                   +Math.exp(-Math.pow((v-.415+.081*u)/.028,2))*.092;
      shine=shine*.83+sheen*Math.exp(-2.4*(u+.48)**2);
    }
    if(color===steel)l=.61+Math.sin(v*9)*.16+Math.tanh((v+.01)*26)*.23;
    for(let k=0;k<3;k++)img.data[(y*192+x)*4+k]=rgb[k]*l+shine*106+rim*[56,62,78][k]+Math.max(0,-v-.2)*[48,21,50][k];
    img.data[(y*192+x)*4+3]=255;
   }
   ctx.putImageData(img,0,0);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
   const material=new T.MeshMatcapMaterial({matcap:tex});material.userData.lut=img.data;
   shaders.set(color,material);return material;
 }
 const sphere=new T.SphereGeometry(1,28,20);
 function rounded(w,h,d,r){
   r=Math.min(w/2,h/2,d/2,r);const box=new T.BoxGeometry(w,h,d,10,10,10),a=box.attributes.position,n=box.attributes.normal;
   const p=new T.Vector3(),inner=new T.Vector3(),max=new T.Vector3(w/2-r,h/2-r,d/2-r),min=max.clone().negate();
   for(let i=0;i<a.count;i++){
    p.fromBufferAttribute(a,i);inner.copy(p).clamp(min,max);p.sub(inner).normalize();
    n.setXYZ(i,p.x,p.y,p.z);p.multiplyScalar(r).add(inner);a.setXYZ(i,p.x,p.y,p.z);
   }
   return box;
 }
 function build(id){
  const all=new T.Group(),head=new T.Group();all.add(head);
  function part(parent,geom,color,x,y,z,rx=0,ry=0,rz=0){
    const m=new T.Mesh(geom,surface(color));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m
  }
  function ball(parent,col,x,y,z,w,h=w,d=w,rz=0){
    const m=part(parent,sphere,col,x,y,z,0,0,rz);m.scale.set(w,h,d);return m
  }
  function block(parent,col,x,y,z,w,h,d,r=.06,rz=0){
    return part(parent,rounded(w,h,d,r),col,x,y,z,0,0,rz)
  }
  function hoop(parent,col,x,y,z,r,t,rx=0,ry=0){
    return part(parent,new T.TorusGeometry(r,t,10,42),col,x,y,z,rx,ry)
  }
  function stamp(parent,col,x,y,z,r,n=5){
    const path=new T.Shape();
    for(let i=0;i<n*2;i++){let angle=i*Math.PI/n,l=i%2?.56*r:r;path[i?'lineTo':'moveTo'](Math.sin(angle)*l,Math.cos(angle)*l)}
    path.closePath();part(parent,new T.ExtrudeGeometry(path,{depth:.038,bevelSize:.017,bevelThickness:.018,bevelSegments:3}),col,x,y,z)
  }
  function rod(parent,col,pts,r=.032){
   const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
   part(parent,new T.TubeGeometry(curve,Math.max(14,pts.length*4),r,12,false),col,0,0,0)
  }
  const navy='#20213a',rose='#f67496',lime='#beda42',teal='#08746d',coal='#221f28',gold='#ffcb38',scarlet='#be2636';
  const pi=Math.PI;
  const shades=(col,m)=>'#'+[1,3,5].map(p=>Math.min(255,Math.round(parseInt(col.slice(p,p+2),16)*m)).toString(16).padStart(2,'0')).join('');
  function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
  // Molded pieces are turned from curved profiles in their local coordinate system.
  function form(parent,col,x,y,z,profile,depth=1){
    const path=new T.SplineCurve(profile.map(([h,r])=>new T.Vector2(r,h)));
    const m=part(parent,new T.LatheGeometry(path.getPoints((profile.length-1)*4),44),col,x,y,z);
    m.scale.z=depth;return m
  }
  function tube(parent,col,x,y,z,r,h,b=r){
    return part(parent,new T.CylinderGeometry(r,b,h,36),col,x,y,z)
  }
  function patch(parent,col,x,y,z,w,h,ang=0){
    const o=block(parent,col,x,y,z,w,h,.032,.015,ang);return o
  }
  function band(parent,col,y,rad,thickness,depth=.88){
    const m=hoop(parent,col,0,y,0,rad,thickness,pi/2);m.scale.y=depth;return m
  }
  function diamond(parent,col,x,y,z,r){
    const s=new T.Shape();s.moveTo(0,r);
    s.quadraticCurveTo(r*.18,r*.18,r,0);s.quadraticCurveTo(r*.18,-r*.18,0,-r);
    s.quadraticCurveTo(-r*.18,-r*.18,-r,0);s.quadraticCurveTo(-r*.18,r*.18,0,r);
    return part(parent,new T.ExtrudeGeometry(s,{depth:.009,bevelSize:.004,bevelThickness:.003,bevelSegments:2}),col,x,y,z)
  }
  function lash(parent,col,pts,r){rod(parent,col,pts,r);for(const p of [pts[0],pts.at(-1)])ball(parent,col,...p,r)}
  // Each outfit has its own silhouette and accessories on all sides.
  const ink='#19172c',cherry='#df2843',aqua='#1fb9b7',saffron='#ffaa18',purple='#9759ca';
  const skin=['#ffc085','#fc90ac','#934b38','#f1ad78','#f38c46','#51d9c5','#ffd4b3'][id];
  const accent=[lime,cherry,saffron,aqua,'#267867','#f54983','#b5ee48'][id];
  tube(all,skin,0,-.184,0,.267,.389);
  function flap(parent,col,coords,thick=.025){
    const sh=new T.Shape(coords.map(([a,b])=>new T.Vector2(a,b)));
    return part(parent,new T.ExtrudeGeometry(sh,{depth:thick,bevelSize:.008,bevelThickness:.005,bevelSegments:2}),col,0,0,0)
  }
  function button(parent,col,x,y,z,r=.04){
    return ball(parent,col,x,y,z,r,r,.021)
  }
  function dress(col,length,waist,bottom){
    return form(all,col,0,0,0,[[length-.01,0],[length,bottom-.06],[length+.059,bottom],[length+.132,bottom-.021],[-.725,waist],[-.437,.459],[-.31,.368],[-.167,.25],[-.12,0]],.86)
  }
  function hangingArm(s,cloth,glove,angle=.26){
    const arm=group(all,.466*s,-.397,.005);arm.rotation.z=s*angle;
    arm.shell=form(arm,cloth,0,0,0,[[-.739,0],[-.735,.16],[-.697,.203],[-.436,.231],[-.098,.197],[.048,.123],[.085,0]],1.07);
    tube(arm,shades(cloth,.8),0,-.719,0,.174,.144,.159);
    ball(arm,glove,0,-.875,.064,.157,.182,.178);
    ball(arm,glove,-s*.091,-.837,.185,.076,.099,.069);
    return arm
  }
  // Place print and small accents flush with the actual turned surface.
  function radius(mesh,Y){
    const y=Y-mesh.position.y,pts=mesh.geometry.parameters.points;
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i];
      if(a.y<=y&&b.y>y)return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y);
    }
    return 0
  }
  function front(mesh,x,y){
    const r=radius(mesh,y);
    return mesh.position.z+mesh.scale.z*Math.sqrt(Math.max(0,r*r-(x-mesh.position.x)**2))
  }
  function printShape(mesh,col,outline,lift=.008,holes=[]){
    const loop=a=>a.map(([x,y])=>new T.Vector2(x,y));
    const sh=new T.Shape(loop(outline));
    for(const h of holes)sh.holes.push(new T.Path(loop(h)));
    const plane=new T.ShapeGeometry(sh),uv=plane.attributes.position,idx=plane.index.array,P=[],N=[];
    const get=i=>new T.Vector2().fromBufferAttribute(uv,i);
    function add(a,b,c,depth=0){
      const ab=a.distanceToSquared(b),ac=a.distanceToSquared(c),bc=b.distanceToSquared(c),max=Math.max(ab,ac,bc);
      if(depth<15&&max>.0036){
        if(bc===max)[a,b,c]=[b,c,a];else if(ac===max)[a,b,c]=[c,a,b];
        const p=a.clone().lerp(b,.5);add(a,p,c,depth+1);add(p,b,c,depth+1);return
      }
      for(const {x,y} of [a,b,c]){
        const z=front(mesh,x,y);
        const n=new T.Vector3(front(mesh,x-.004,y)-front(mesh,x+.004,y),front(mesh,x,y-.004)-front(mesh,x,y+.004),.008).normalize();
        P.push(x,y,z+lift);N.push(n.x,n.y,n.z)
      }
    }
    for(let i=0;i<idx.length;i+=3)add(get(idx[i]),get(idx[i+1]),get(idx[i+2]));
    plane.dispose();
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
    return part(mesh.parent,g,col,0,0,0)
  }
  function stripe(arm,col,y,width){
    const a=arm.shell;
    const band=Array.from({length:9},(_,i)=>{const h=y-width*(.5-i/8);return [h,radius(a,h)+.005]});
    form(arm,col,0,0,0,band,a.scale.z)
  }
    function sweep(parent,keys,col){
      const spine=new T.CatmullRomCurve3(keys.map(p=>new T.Vector3(...p)));
      const size=new T.SplineCurve(keys.map(p=>new T.Vector2(p[3],p[4])));
      const v=[],ind=[],N=48,W=22;
      for(let j=0;j<=N;j++){
        const t=j/N,mid=spine.getPoint(t),dir=spine.getTangent(t);
        const span=new T.Vector3(-dir.y,dir.x,0).normalize();
        const thick=dir.clone().cross(span);
        const w=size.getPoint(t);
        for(let i=0;i<W;i++){
          const a=2*pi*i/W;
          let p=mid.clone().addScaledVector(span,Math.max(0,w.x)*Math.cos(a))
                    .addScaledVector(thick,Math.max(0,w.y)*Math.sin(a));
          v.push(p.x,p.y,p.z);
          const k=j*W+i,m=j*W+(i+1)%W;
          if(j<N)ind.push(k,m,k+W,m,m+W,k+W)
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setIndex(ind);g.computeVertexNormals();part(parent,g,col,0,0,0)
    }
  function segment(parent,col,p,q,r0,r1=r0){
    const a=new T.Vector3(...p),b=new T.Vector3(...q),mid=a.clone().lerp(b,.5),dir=b.sub(a);
    const m=tube(parent,col,...mid.toArray(),r1,dir.length(),r0);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
  }
  // The grip is in the prop's coordinates. Its wrist target drives the forearm.
  function hold(sheet,edge,level,col,trim){
    const hand=group(sheet,edge,level,-.028);
    ball(hand,skin,.058,0,-.082,.149,.155,.139);
    for(let i=-1;i<=1;i++){
      ball(hand,skin,-.046,.084*i,-.074,.115-.01*Math.abs(i),.058,.049,i*.09)
    }
    ball(hand,skin,.088,.007,.016,.076,.119,.084);
    ball(hand,skin,-.009,.027,.101,.105,.062,.061,.255);
    const a=[-.449,-.508,.012],b=[-.731,-.928,.012];
    const target=hand.localToWorld(new T.Vector3(.073,0,-.123)),q=target.toArray();
    const interp=t=>new T.Vector3(...b).lerp(target,t).toArray();
    ball(all,col,...a,.216,.229,.224);
    segment(all,col,a,b,.215,.208);ball(all,col,...b,.209);
    segment(all,col,b,interp(.72),.206,.183);
    segment(all,trim,interp(.58),interp(.73),.19,.186);
    segment(all,col,interp(.7),interp(.85),.187,.164);
    segment(all,skin,interp(.735),q,.135,.114)
  }
  // Each denim panel starts at half the waist and wraps around one leg.
  // Front and back share a centre seam down to the crotch, then an inseam.
  function jeans(s){
    const smooth=(lo,hi,x)=>{const t=T.MathUtils.clamp((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)};
    const hem=.828;
    function cloth(a,t,face=1,lift=0){
      const u=Math.sin(a),v=Math.cos(a),outer=(1-v)/2;
      const fork=smooth(.21,.55,t),leg=smooth(.04,.51,t);
      const breakLine=.779-.108*v+.015*s;
      const wrinkle=.034*Math.exp(-(((t-breakLine)/.07)**2))
              -.017*Math.exp(-(((t-breakLine-.086)/.051)**2));
      const cut=smooth(.952,1,t);
      const width=.287+.048*smooth(.52,.895,t)-.026*cut+wrinkle*.55;
      const hip=.477+.141*smooth(.005,.246,t)+.028*smooth(.238,.53,t);
      const centre=.328+.034*smooth(.42,.92,t);
      const ease=leg*outer+fork*(1-outer);
      let x=T.MathUtils.lerp(hip*Math.sin(a*.5),centre-width*v,ease);
      x-=(centre-width)*fork*(1-smooth(.55,.7,t))*Math.max(0,v)**4;
      const rise=smooth(.19,.55,t);
      let z=T.MathUtils.lerp((.352+.089*smooth(.005,.22,t))*Math.cos(a*.5),(.349+.058*smooth(.53,.904,t)+wrinkle-.026*cut)*u,rise);
      const line=.048*smooth(.61,.96,t)*u**2+.02*smooth(.68,.94,t)*v;
      let y=-1.072-(hem-line)*t;
      return [s*(x-lift*v),y,(z+lift*u)*face+.021*smooth(.47,.95,t)];
    }
    const N=36,M=46,points=[],tri=[];
    for(const face of [1,-1]){
      const base=points.length/3;
      for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
        const a=pi*i/N,t=j/M;
        points.push(...cloth(a,t,face));
        const p=base+j*(N+1)+i,q=p+N+1;
        if(j<M&&i<N){
          if(face===s)tri.push(p,q,p+1,p+1,q,q+1);
          else tri.push(p,p+1,q,p+1,q+1,q)
        }
      }
      for(let end of [0,1]){
        const tip=points.length/3;
        points.push(end?s*.36:0,end?-1.849:-1.072,0);
        for(let j=0;j<N;j++){
          const p=base+end*M*(N+1)+j;
          if((face===s)!==!!end)tri.push(tip,p+1,p);
          else tri.push(tip,p,p+1)
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(tri);g.computeVertexNormals();
    const normals=g.attributes.normal;
    for(let j=0;j<=M;j++)for(const i of [0,N]){
      const p=j*(N+1)+i,q=p+(N+1)*(M+1)+2;
      const n=new T.Vector3().fromBufferAttribute(normals,p);
      if(i===0&&j/M<.55){n.x=0;n.normalize();normals.setXYZ(p,n.x,n.y,n.z);normals.setXYZ(q,n.x,n.y,-n.z)}
      else{n.z=0;n.normalize();for(const v of [p,q])normals.setXYZ(v,n.x,n.y,n.z)}
    }
    part(all,g,'#4d62af',0,0,0);
    const seam=(color,path,r=.008)=>lash(all,color,path,r);
    const row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
    // Curved scoop pockets, flat felled outseams and turned hems.
    seam('#273666',row(14,h=>cloth(1.04+1.354*h,.197+.159*(1-(1-h)**3),1,.002)),.016);
    seam('#8192de',row(14,h=>cloth(1.005+1.385*h,.21+.177*(1-(1-h)**3),1,.003)),.007);
    button(all,steel,...cloth(1.28,.26,1,.008),.023);
    seam('#8293df',row(16,h=>cloth(2.81,.217+h*.718,1,.002)),.008);
    for(const face of [1,-1])seam('#8293df',row(32,h=>cloth(h*pi,.938,face,.001)),.0085);
    if(s===1)seam('#2b3971',row(10,h=>cloth(.206*(1-h**3),.216+.127*h,1,.004)),.009)
  }
  // Rounded platform trainers. The sole follows an oval last with a raised toe.
  const pivotLegs=[],pivotArms=[];
  for(const s of [-1,1]){
    const pivot=group(all,(id===6?.362:.326)*s,-1.099,0);
    const leg=group(pivot,0,1.099,0);leg.rotation.y=s*.13;
    pivotLegs.push(pivot);
    const lower=[navy,ink,'#4e3292','#3d546c','#655041','#ce2061','#3865a4'][id];
    const wide=[0,3,4,6].includes(id);
    if(id===6){
      jeans(s);
    }else if(wide){
      const w=id===3?.285:.246;
      form(leg,lower,0,0,0,[[-1.773,0],[-1.75,w*.86],[-1.68,w],[-1.52,w*.928],[-1.24,w*1.03],[-1.057,w*.87],[-1.035,0]],1.03);
      tube(leg,shades(lower,.83),0,-1.672,0,w+.009,.092,w+.022);
    }else{
      tube(leg,lower,0,-1.398,0,.189,.672,.162);
      for(let j=0;j<3;j++)tube(leg,cream,0,-1.617+j*.118,0,.174+.005*j,.051,.174+.005*j)
    }
    const shoe=group(leg,0,id===6?-2.058:-1.974,.083);
    const base=[navy,'#ba294b',cream,'#6b4cc5','#623842','#ea387a','#262136'][id];
    const trim=[lime,'#ff829b','#ffa51e',aqua,'#d8a367',gold,'#c7fa51'][id];
    const tread=['#92ba37','#9b1833','#a72d36','#3b285d','#362a33','#be334b','#42435a'][id];
    // Variable width along the foot, curved profile at toe and heel.
    function outsole(col,y,w,h){
      const layer=form(shoe,col,0,y,.066,[[-h,0],[-h,w*.79],[-h*.72,w*.954],[0,w],[h*.7,w*.95],[h,w*.74],[h,0]],1.63);
      const pos=layer.geometry.attributes.position;
      for(let k=0;k<pos.count;k++){
       const z=pos.getZ(k)*1.63;
       pos.setX(k,pos.getX(k)*(1+.122*Math.cos((z-.215)*8.1)));
       pos.setY(k,pos.getY(k)+Math.pow(Math.max(0,z-.228),2)*1.13)
      }
      layer.geometry.computeVertexNormals()
    }
    outsole(tread,-.217,.306,.060);
    outsole(id===4?'#ce9463':cream,-.119,.319,.113);
    ball(shoe,base,0,.03,.153,.318,.207,.412);
    ball(shoe,base,0,.124,-.119,.279,.21,.26);
    ball(shoe,trim,0,.164,.088,.231,.132,.186);
    hoop(shoe,trim,0,.237,-.107,.229,.043,pi/2).scale.y=.917;
    hoop(shoe,base,0,.267,-.106,.21,.045,pi/2).scale.y=.899;
    for(let j=0;j<3;j++){
     const z=.133+j*.074,y=.29-.029*j;
     lash(shoe,id===2?navy:cream,[[-.136,y-.044,z],[0,y,z+.011],[.136,y-.044,z]],.021)
    }
    for(const face of [-1,1]){
     ball(shoe,trim,face*.275,.037,.081,.032,.082,.186).rotation.x=.24;
     ball(shoe,base,face*.295,.065,.108,.023,.065,.127).rotation.x=.24;
     for(let j=0;j<3;j++)ball(shoe,tread,face*(.234+.028*j),-.202,-.225+.169*j,.032,.046,.039)
    }
    block(shoe,trim,0,.169,-.343,.105,.202,.07,.031)
  }
  if(id===0){
    const jacket=dress('#2c3162',-1.316,.558,.609);
    band(all,navy,-1.242,.566,.055);
    ball(all,navy,0,-.393,-.28,.611,.321,.381);
    const arm=hangingArm(1,'#292f61',skin,.35);
    stripe(arm,lime,-.35,.075);
    for(const s of [-1,1]){
      const string=[[s*.101,-.384],[s*.147,-.511],[s*.164,-.718]].map(([x,y])=>[x,y,front(jacket,x,y)+.016]);
      lash(all,lime,string,.021);
      button(all,cream,s*.164,-.732,front(jacket,s*.164,-.732)+.023,.036)
    }
    printShape(jacket,navy,[[-.22,-.905],[.22,-.905],[.351,-1.095],[.35,-1.148],[-.35,-1.148],[-.35,-1.095]]);
    const strap=[[.412,-.436],[.301,-.565],[.149,-.765],[-.147,-1.006],[-.393,-1.156],[-.516,-1.143]].map(([x,y])=>[x,y,front(jacket,x,y)+.047]);
    lash(all,'#8884e9',[[.418,-.357,-.176],[.395,-.351,.128],...strap,[-.557,-1.101,.092],[-.561,-.993,-.261],[.04,-.546,-.419],[.418,-.357,-.176]],.063);
    block(all,cream,.047,-.856,.588,.177,.099,.045,.021,-.719);
    const pad=group(all,-1.083,-.868,.512);pad.rotation.set(-.074,-.13,.164);
    hold(pad,.326,-.09,'#292f61',lime);
    block(pad,'#9486ed',0,0,0,.665,.934,.079,.039);
    patch(pad,navy,0,0,.048,.582,.777);
    patch(pad,'#3ec9d4',0,.128,.081,.507,.259);
    button(pad,cream,.141,.152,.116,.057);
    for(let j=-1;j<2;j++){
      button(pad,cream,-.172+.054*j,.316,.084,.014);
      patch(pad,cream,.13,-.079-.074*(j+1),.083,.211,.039);
    }
    patch(pad,'#ff588a',-.141,-.151,.086,.201,.183)
  }
  if(id===1){
    const apron=dress('#324fa8',-1.449,.484,.732);
    for(const s of [-1,1]){
      const arm=hangingArm(s,cream,skin,.37);
      for(let j=0;j<4;j++)stripe(arm,ink,-.179-.136*j,.063);
      printShape(apron,'#658bfc',[[s*.207,-.267],[s*.296,-.328],[s*.335,-.622],[s*.197,-.622]]);
      button(all,gold,s*.285,-.583,front(apron,s*.285,-.583)+.025,.039);
    }
    printShape(apron,'#4e71ce',[[-.328,-.525],[.328,-.525],[.325,-.719],[.265,-.777],[-.265,-.777],[-.325,-.719]],.016);
    printShape(apron,'#23408d',[[-.362,-.934],[.362,-.934],[.35,-1.231],[.29,-1.295],[-.29,-1.295],[-.35,-1.231]]);
    for(let j=0;j<4;j++){
      const x=-.223+j*.152,y=-1.106+.081*Math.sin(j*4);
      ball(all,[gold,rose,cream,aqua][j],x,y,front(apron,x,y)+.014,.055+j*.006,.049+j*.011,.026).rotation.set(.26,x*1.35,0)
    }
    const brush=group(all,.832,-1.074,.165);brush.rotation.z=-.33;
    tube(brush,'#f2af57',0,-.105,0,.044,.816,.022);
    tube(brush,steel,0,.352,0,.083,.175);
    ball(brush,ink,0,.544,0,.104,.197,.11);ball(brush,cherry,0,.63,0,.098,.161,.098);
    const bow=group(all,0,-.875,-.467);
    for(let s of [-1,1])ball(bow,cherry,s*.159,0,0,.193,.094,.078,.26*s);
    ball(bow,scarlet,0,0,-.05,.094)
  }
  if(id===2){
    const skirt=form(all,'#6441b0',0,0,0,[[-1.466,0],[-1.462,.584],[-1.436,.658],[-1.349,.633],[-1.075,.517],[-.977,.427],[-.972,0]],.88);
    const folds=skirt.geometry.attributes.position;
    for(let j=0;j<folds.count;j++){
      const x=folds.getX(j),z=folds.getZ(j),f=1+.047*Math.cos(11*Math.atan2(z,x));
      folds.setXYZ(j,x*f,folds.getY(j),z*f)
    }
    skirt.geometry.computeVertexNormals();
    const coat=dress('#ef6a28',-1.076,.582,.566);
    band(all,navy,-1.026,.552,.059);band(all,cream,-1.012,.6,.016);
    printShape(coat,navy,[[-.031,-.294],[.031,-.294],[.031,-.968],[-.031,-.968]]);
    for(let j=0;j<3;j++){
      const y=-.464-j*.211;button(all,cream,0,y,front(coat,0,y)+.023,.036)
    }
    const sleeve=hangingArm(1,cream,skin,.394);
    stripe(sleeve,navy,-.616,.048);stripe(sleeve,navy,-.693,.038);
    for(let s of [-1,1])printShape(coat,navy,[[.12*s,-.879],[.127*s,-.923],[.348*s,-.859],[.337*s,-.811]]);
    for(let j=-2;j<=2;j++){
      const x=.243+.055*j,h=[.088,.144,.197,.139,.073][j+2]/2;
      printShape(coat,cream,[[x-.014,-.592+h],[x+.014,-.592+h],[x+.014,-.592-h],[x-.014,-.592-h]])
    }
    const print=group(all,-1.097,-.828,.523);
    print.rotation.set(-.06,-.146,.201);
    hold(print,.309,-.118,cream,navy);
    block(print,cream,0,0,0,.635,.908,.059,.026);
    patch(print,'#ff1978',0,0,.034,.558,.839);
    stamp(print,'#ffe42a',0,.067,.059,.222,12);
    const guitar=group(print,-.011,-.003,.127);guitar.rotation.z=-.348;
    ball(guitar,coal,0,-.199,0,.134,.119,.019);
    ball(guitar,coal,0,-.097,0,.104,.093,.018);
    patch(guitar,coal,0,.079,0,.049,.432);
    patch(guitar,coal,0,.308,0,.068,.105,.08);
    patch(guitar,gold,0,-.183,.021,.087,.024);
    for(let j=0;j<2;j++)patch(print,ink,.1,-.347+j*.056,.057,.297,.026,.176);
  }
  if(id===3){
    dress('#342561',-1.226,.504,.574);
    for(let s of [-1,1]){
      hangingArm(s,ink,skin,.457);
      for(let j=0;j<3;j++){
       const p=block(all,'#b492f9',s*.305,-.467-.276*j,.008,.573,.386,1.032,.171,.018*s);
       if(j===0)p.scale.set(.93,.9,.843)
      }
      block(all,'#384a69',.515*s,-1.475,0,.184,.336,.391,.053);
      block(all,'#52618c',.568*s,-1.386,.001,.108,.112,.418,.034)
    }
    band(all,aqua,-.268,.47,.118);
    lash(all,coal,[[-.495,-.299,.283],[-.402,-.475,.504],[.128,-.858,.555],[.599,-1.113,.216],[.5,-.95,-.42],[-.38,-.347,-.413]],.061);
    const bag=group(all,.153,-.788,.554);bag.rotation.z=-.403;
    block(bag,aqua,0,0,0,.642,.374,.211,.083);
    patch(bag,eye,0,.063,.11,.534,.028);patch(bag,lime,.146,-.063,.113,.145,.069);
    block(bag,steel,-.156,.009,.134,.054,.117,.03,.014);
    const board=group(all,-1.045,-1.234,.241);
    board.rotation.z=.144;board.rotation.y=-.434;
    block(board,cream,0,0,0,.49,1.746,.109,.053);
    block(board,'#ef414b',0,0,.01,.482,1.726,.128,.063);
    for(let s of [-1,1]){
      ball(board,'#ef414b',0,.839*s,.008,.238,.133,.063);
      block(board,steel,0,.608*s,.108,.411,.073,.102,.034);
      for(let k of [-1,1])tube(board,cream,.207*k,.608*s,.121,.081,.086).rotation.z=pi/2
    }
    for(let j=-1;j<2;j++)patch(board,cream,0,.276*j,.08,.183,.05,.64);
    ball(board,skin,.199,.076,-.104,.142,.163,.13);
    ball(board,skin,.256,.066,.009,.073,.126,.106);
    ball(board,skin,.199,.076,.087,.087,.059,.059,.225)
  }
  if(id===4){
    const blazer=dress('#176548',-1.396,.597,.673);
    band(all,'#12543d',-1.338,.623,.051,.87);
    printShape(blazer,cream,[[-.257,-.252],[.257,-.252],[0,-1.03]]);
    printShape(blazer,scarlet,[[0,-.287],[-.088,-.356],[-.043,-.449],[-.078,-.73],[0,-.944],[.077,-.73],[.048,-.449],[.094,-.356]],.017);
    for(let s of [-1,1]){
      const cuff=hangingArm(s,'#1a7157',skin,.391);
      tube(cuff,cream,0,-.781,0,.169,.067);
      ball(all,'#1a7557',.487*s,-.509,-.05,.25,.257,.265);
      printShape(blazer,'#39a182',[[.257,-.261],[.42,-.49],[.314,-.525],[.411,-.644],[.009,-1.022]].map(([x,y])=>[s*x,y]),.02);
      for(let j=0;j<2;j++){
        const y=-1.063-.15*j;button(all,gold,s*.139,y,front(blazer,s*.139,y)+.007,.047)
      }
    }
    printShape(blazer,cream,[[.291,-.866],[.474,-.832],[.465,-.9],[.284,-.928]],.021);
    lash(all,skin,[[0,-1.292,-.211],[.05,-1.466,-.646],[.72,-1.409,-.724],[.978,-.882,-.622]],.085);
    ball(all,cream,.975,-.868,-.623,.092,.163,.096)
  }
  if(id===5){
    const cape=group(all,0,-.153,-.282);
    cape.rotation.x=.31;
    for(let j=-3;j<=3;j++){
      const m=ball(cape,j%2?'#a51650':'#d32865',j*.178,-.61,-.122+j*j*.016,.239,.889-Math.abs(j)*.055,.187,j*.179)
    }
    dress('#fa4384',-1.448,.361,.794);
    band(all,gold,-1.39,.765,.029,.86);
    band(all,'#85224c',-.754,.391,.052,.86);
    button(all,gold,0,-.738,.381,.053);
    for(let s of [-1,1]){
      ball(all,cream,.457*s,-.404,.033,.24,.239,.229);
      lash(all,skin,[[s*.532,-.436,.015],[s*.678,-.753,.036],[s*.873,-.895,.142]],.112);
      ball(all,cream,.893*s,-.919,.151,.157,.177,.145);
      ball(all,cream,.842*s,-.862,.261,.086);
      ball(all,cream,s*.159,-.338,.309,.209,.108,.106,s*.446).rotation.y=s*.412;
    }
  }
  if(id===6){
    const tee='#171522',rib='#292838',acid='#cdf343';
    // Cropped concert tee and high-waisted denim. The belt has a simple metal buckle.
    form(all,skin,0,0,0,[[-1.239,0],[-1.122,.437],[-.981,.449],[-.682,.412],[-.601,0]],.81);

    form(all,tee,0,0,0,[[-1.244,.553],[-1.233,.609],[-1.109,.562],[-1.101,.54]],.74);
    band(all,rib,-1.225,.601,.01,.74);
    for(const j of [2,6,10,14]){
      const a=2*pi*j/16;
      const loop=group(all,.59*Math.sin(a),-1.163,.436*Math.cos(a));
      loop.rotation.y=a;
      block(loop,'#486dc3',0,-.028,0,.083,.194,.062,.023);
    }
    block(all,steel,0,-1.17,.441,.214,.157,.073,.024);
    patch(all,tee,0,-1.171,.47,.147,.086);
    patch(all,steel,.048,-1.171,.492,.106,.023);
    const shirt=form(all,tee,0,0,0,[[-.989,0],[-.99,.503],[-.975,.611],[-.947,.636],[-.862,.624],[-.685,.568],[-.448,.559],[-.311,.482],[-.219,.351],[-.151,.221],[-.143,0]],.845);
    band(all,rib,-.936,.63,.012,.845);
    band(all,rib,-.224,.345,.028,.95);
    // The little chest print is projected onto the curved fabric.
    const print=Array.from({length:10},(_,i)=>{
      const a=pi*i/5,r=i%2?.051:.112;
      return [Math.sin(a)*r,-.773+Math.cos(a)*r]
    });
    printShape(shirt,'#fff0d8',print,.009);
    for(const s of [-1,1]){
      const sleeve=group(all,.477*s,-.348,.018);
      sleeve.rotation.z=.505*s;
      form(sleeve,tee,0,0,0,[[-.419,0],[-.416,.222],[-.382,.265],[-.238,.247],[-.084,.216],[.005,.166],[.08,.087],[.09,0]],1.09);
      band(sleeve,rib,-.362,.263,.012,1.09);
      // Rounded continuous forearm with a gentle bend at the elbow.
      sweep(all,[
        [.617*s,-.542,.025,0,0],[.646*s,-.608,.025,.151,.151],
        [.73*s,-.767,.047,.153,.153],[.807*s,-.946,.097,.145,.144],
        [.792*s,-1.077,.151,.132,.13],[.766*s,-1.191,.205,.119,.12],
        [.761*s,-1.245,.229,.086,.085],[.76*s,-1.279,.232,0,0]
      ],skin);
      ball(all,skin,.761*s,-1.238,.228,.158,.176,.145,s*-.319);
      ball(all,skin,s*.674,-1.217,.322,.074,.109,.057,-.4*s);
    }
    // A flattened, padded headband follows the shoulders. Both ends meet
    // the swivels on the outer sides of the earcups, below the jaw.
    const carbon='#21202e', cushion='#292438', shell='#9474d0', edge='#594282';
    function headband(col,offset,halfWidth,depth,dy){
      const path=new T.CatmullRomCurve3([
        [-.609,-.373,.252],[-.642,-.329,.115],[-.625,-.272,-.018],
        [-.455,-.233,-.295],[0,-.221,-.465],[.455,-.233,-.295],
        [.625,-.272,-.018],[.642,-.329,.115],[.609,-.373,.252]
      ].map(p=>new T.Vector3(...p)));
      const v=[],faces=[],r=16;
      for(let j=0;j<=52;j++){
        const p=path.getPoint(j/52),dir=path.getTangent(j/52);
        const side=new T.Vector3(dir.z,0,-dir.x).normalize();
        const up=dir.clone().cross(side).normalize();
        for(let i=0;i<r;i++){
          const a=i*2*pi/r;
          const pow=x=>Math.sign(x)*Math.pow(Math.abs(x),.58);
          const q=p.clone().addScaledVector(side,offset+depth*pow(Math.cos(a)))
                       .addScaledVector(up,dy+halfWidth*pow(Math.sin(a)));
          v.push(q.x,q.y,q.z);
          const k=j*r+i,l=j*r+(i+1)%r;
          if(j<52)faces.push(k,l,k+r,l,l+r,k+r)
        }
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setIndex(faces);g.computeVertexNormals();part(all,g,col,0,0,0)
    }
    headband(carbon,0,.081,.045,0);
    headband(cushion,-.04,.065,.043,0);
    headband(acid,.044,.014,.007,.013);
    for(const s of [-1,1]){
      const cup=group(all,.368*s,-.438,.464);
      cup.rotation.set(-.227,.966*s,.139*s,'YXZ');
      // Soft oval cushion, hard clamshell, accent gasket and recessed cap.
      const pad=hoop(cup,cushion,0,0,-.055,.169,.07);
      pad.scale.set(1,1.15,1.374);
      const turned=(col,profile)=>{
        const m=form(cup,col,0,0,0,profile,1.129);
        m.rotation.x=pi/2;return m
      };
      turned(carbon,[[-.038,0],[-.032,.183],[.024,.22],[.048,.224],[.068,.215],[.067,.156],[.067,0]]);
      turned(acid,[[.045,.199],[.05,.217],[.062,.223],[.079,.22],[.087,.213],[.089,.207]]);
      turned(edge,[[.078,.204],[.087,.218],[.11,.224],[.141,.214],[.172,.191],[.176,.16],[.177,0]]);
      turned(shell,[[.127,.203],[.142,.211],[.164,.202],[.191,.17],[.199,.117],[.202,0]]);
      hoop(cup,'#c7abf1',0,0,.193,.148,.006).scale.y=1.129;
      turned('#ac8ae2',[[.196,.136],[.206,.128],[.21,.104],[.212,0]]);
      diamond(cup,'#f7e6ff',0,0,.211,.058);
      // Machined hinge, twin prongs and screws on the yoke.
      const swivel=group(cup,s*.279,.046,.069);
      block(swivel,carbon,0,0,-.035,.116,.131,.181,.042);
      block(swivel,steel,0,0,.032,.092,.097,.056,.023);
      ball(swivel,edge,0,0,.062,.023,.023,.01);
      for(const h of [-1,1]){
        lash(cup,steel,[[s*.277,.048,.058],[s*.259,h*.124+.018,.059],
            [s*.195,h*.198,.064],[s*.11,h*.228,.074]],.022);
        ball(cup,carbon,.111*s,h*.221,.076,.042,.034,.042)
      }
    }
  }
  head.position.set(0,.603,.018);
  head.rotation.set([-.05,-.086,-.12,-.034,.015,-.168,-.08][id],.035,[-.058,.034,-.116,0,-.096,.095,-.042][id]);
  const formHead=(col)=>form(head,col,0,0,0,[[-.817,0],[-.768,.442],[-.61,.746],[-.409,.883],[-.099,.898],[.24,.804],[.405,.701],[.554,.552],[.654,.355],[.695,0]],.87);
  function openMouth(y,z,b,h){
    ball(head,'#461025',0,y,z,b,h,.067);
    ball(head,'#e32436',0,y-h*.272,z+.033,b*.907,h*.785,.064)
  }
  function freckles(x,y,z,col,s){
   for(let j=0;j<3;j++)ball(head,col,s*(x+[.022,-.049,.002][j]),y+[.018,.004,-.041][j],z+[0,.047,.013][j],.014,.016,.012)
  }
  function stars(s,x,y,z,r,starColor=gold){
   const o=group(head,s*x,y,z);o.rotation.y=s*.323;
   ball(o,cream,0,0,0,r*1.09,r*1.08,r*.35);
   ball(o,eye,0,.009,r*.253,r*.736,r*.854,r*.158);
   diamond(o,starColor,0,.007,r*.411,r*.666)
  }
  if(id===0){
    const face=formHead(skin);haircap('#22254a');
    for(const s of [-1,1]){
      ball(head,skin,s*.856,-.204,0,.147,.19,.131);
      const lens=group(head,s*.352,-.054,.735);lens.rotation.y=s*.39;
      hoop(lens,'#17162d',0,0,.052,.289,.032);
      ball(lens,cream,0,0,-.018,.218,.207,.086);
      ball(lens,eye,.036,-.003,.046,.103,.154,.043);
      diamond(lens,cream,.057,.033,.088,.066);
      lash(head,navy,[[s*.646,-.044,.668],[s*.755,-.052,.517],[s*.838,-.046,.2]],.025);
      lash(head,navy,[[s*.213,.171,.735],[s*.337,.229,.677],[s*.49,.212,.613]],.029);
      for(const [x,y] of [[.394,-.402],[.459,-.381],[.42,-.455]])ball(head,'#89422f',s*x,y,front(face,x,y)+.003,.018);
      ball(head,'#252654',s*.79,.212,.117,.196,.317,.368,s*.449);
      ball(head,'#252654',s*.697,.279,.373,.153,.287,.27,s*.584)
    }
    lash(head,navy,[[-.072,-.049,.889],[0,-.009,.89],[.072,-.049,.889]],.027);
    ball(head,'#e58755',0,-.244,.789,.066,.044,.034);
    printShape(face,eye,[[-.181,-.369],[.053,-.355],[.199,-.305],[.175,-.418],[.109,-.495],[.026,-.526],[-.068,-.516],[-.142,-.464]],.011);
    printShape(face,cream,[[-.127,-.404],[.064,-.386],[.143,-.364],[.114,-.441],[.044,-.483],[-.031,-.484],[-.095,-.45]],.019);
    for(let i=-2;i<=2;i++)ball(head,'#282954',i*.238,.471-.047*Math.cos(i*2),.596-.032*i*i,.183,.227,.172,-.627);
    ball(head,'#22254a',.119,.303,.702,.11,.209,.102,-.56);
    const beanie=group(head,.039,.468,-.062);beanie.rotation.z=-.135;
    ball(beanie,'#c7e83a',0,.178,0,.94,.574,.872);
    form(beanie,lime,0,0,0,[[0,.897],[.034,1.019],[.239,1.019],[.322,.96],[.311,.825]],.93);
    for(let j=0;j<30;j++){
      const a=j*2*pi/30;
      ball(beanie,lime,Math.sin(a)*1.001,.151,.927*Math.cos(a),.05,.135,.048)
    }
    const badge=group(beanie,.519,.169,.85);badge.rotation.y=.563;
    patch(badge,navy,0,0,0,.279,.166);
    for(let j=-1;j<=1;j++)patch(badge,cream,j*.07,0,.019,.045,.054)
  }
  function haircap(color){
   ball(head,color,0,.044,-.282,.975,.871,.741);
   ball(head,color,0,.446,-.037,.94,.483,.789)
  }
  if(id===6){
    formHead(skin);
    const hair='#151323',dark='#0c0914',acid='#cfee38';
    // One continuous head of hair, from the parting to the fringe and ends.
    // All the profiles are sampled at the same angular stations, including
    // the small cuts in the fringe, the temple locks and the tuck at each ear.
    function haircut(){
      const V=[],faces=[],A=320;
      const smooth=(lo,hi,x)=>{let u=T.MathUtils.clamp((x-lo)/(hi-lo),0,1);return u*u*(3-2*u)};
      const bell=(x,r)=>Math.exp(-(x*x)/(r*r));
      const mix=T.MathUtils.lerp;
      const comb=[[-.716,.071],[-.401,.132],[.098,.167],[.52,.097],[.759,.062]];
      let stride=0;
      for(let j=0;j<A;j++){
        const a=2*pi*(j/A-.5),u=Math.abs(a),side=Math.sign(a),sn=Math.sin(a),cs=Math.cos(a);
        const bang=1-smooth(.813,1.054,u);
        const temple=smooth(.8,.988,u)*(1-smooth(1.131,1.428,u));
        const long=smooth(1.506,1.964,u),outside=bell(u-1.71,.406);
        const split=comb.reduce((h,[t,depth])=>h+depth*Math.max(0,1-Math.abs(a-t)/.046),0);
        const brow=.322+.121*sn*sn+.035*sn+split;
        const tip=-.122-.369*temple-.088*bell(u-.999,.071);
        const ends=-1.921+.298*outside+.066*Math.cos(9*a-.25)+.039*Math.sin(15*a+.3)+.013*Math.cos(23*a);
        const hem=mix(mix(tip,brow,bang),ends,long);
        const first=V.length/3;
        // Radial grooves continuously follow the fall of the hair.
        function section(y,rx,rz,z,gain,w,inner=0){
          const b=smooth(-.32,2.03,-y),wave=smooth(-.36,1.46,-y);
          const turn=wave*(.072*Math.sin(5*b+.4)+.028*side);
          let angle=a+turn*long;
          const tracks=comb.reduce((k,[t])=>k+bell(angle-t+.043*(y-.3),.025),0);
          const fall=angle*13+.48*Math.sin(angle*4-.28)+.66*Math.sin(angle*6-.09)+.42*(1-wave)*Math.sin(a);
          const cut=.018*tracks*bang+.029*(1-bang)*Math.pow(.5+.5*Math.cos(fall),8);
          const roll=.016*Math.cos(fall+pi)*(1-bang)-.007*bang*Math.sin(a*16+.3);
          const contour=w*gain*(roll-cut);
          const arch=long*(.116*wave+.033*Math.sin(b*pi)-.086*smooth(.586,.97,b));
          const dx=long*(.085*Math.sin(5.5*b+.6)-.013)*wave;
          const curl=outside*(.077*Math.sin(5.31*b-1.17))*wave;
          const inset=smooth(.286,.622,-y)*temple;
          const tuck=bell(u-1.454,.19)*smooth(-.36,.06,-y);
          const drift=.092*wave*long-.05*inset;
          const x=(rx+contour+arch+curl-.082*tuck-.06*inset-inner)*sn+dx;
          const zp=(rz+contour+arch*.67-inner)*cs+z-drift-.045*tuck-.035*long*b;
          V.push(x,y,zp)
        }
        // Spherical crown with a very soft off-centre part at the top.
        for(let k=0;k<=36;k++){
          const f=k/36,phi=f*1.193,r=Math.sin(phi);
          section(.299+.738*Math.cos(phi),1.002*r,.939*r,-.082,r*r,1)
        }
        const y0=.299+.738*Math.cos(1.193);
        function body(t,extra=0,lift=0,gain=1){
          const y=mix(y0,hem+.038,t)+lift;
          const radius=Math.sqrt(1-Math.pow(Math.max(0,(y-.299)/.738),2));
          section(y,1.002*radius,.939*radius,-.082,radius*radius,gain,extra)
        }
        for(let k=1;k<=37;k++)body(k/37);
        body(1,.007,-.025);
        body(1,.028,-.039);
        body(1,.069,-.041);
        body(1,.099,-.03);
        body(1,.114,.006);
        for(let k=14;k>=0;k--)body(k/15,.144+.124*(1-k/15),.037,.28);
        V.push(0,.54,-.08);
        stride=V.length/3-first;
        for(let l=0;l<stride-1;l++){
          const i=first+l,m=(j+1)%A*stride+l;
          faces.push(i,i+1,m,m,i+1,m+1)
        }
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));
      g.setIndex(faces);g.computeVertexNormals();
      const n=g.attributes.normal;
      // Smooth the tangent across the change in spacing at the fringe.
      const p=i=>new T.Vector3().fromBufferAttribute(g.attributes.position,i);
      for(let j=0;j<A;j++){
        n.setXYZ(j*stride,0,1,0);
        const i=j*stride+36;
        for(const l of [i-1,i,i+1]){
          const up=p(l-1).sub(p(l)).normalize();
          const dn=p(l+1).sub(p(l)).normalize();
          const du=p((l+stride)%(A*stride)).sub(p((l+(A-1)*stride)%(A*stride)));
          const normal=dn.sub(up).cross(du).normalize();
          n.setXYZ(l,normal.x,normal.y,normal.z)
        }
      }
      part(head,g,hair,0,0,0)
    }
    haircut();
    // The two outer locks arc away from the rest at different heights. Each
    // section stays perpendicular to the curved centreline, even at the tips.
    sweep(head,[
      [-.69,.296,-.19,0,0],[-.847,-.065,-.192,.094,.128],[-.892,-.394,-.199,.105,.134],
      [-.982,-.734,-.17,.124,.13],[-1.214,-1.098,-.134,.119,.115],
      [-1.232,-1.374,-.14,.097,.094],[-1.106,-1.627,-.142,.068,.071],
      [-.968,-1.768,-.207,.037,.043],[-.938,-1.882,-.254,0,0]
    ],hair);
    sweep(head,[
      [.634,.263,-.252,0,0],[.814,-.125,-.181,.118,.096],[.884,-.491,-.175,.139,.118],
      [.994,-.858,-.129,.156,.128],[1.151,-1.262,-.091,.137,.119],
      [1.101,-1.483,-.051,.109,.116],[.994,-1.672,-.064,.086,.091],
      [1.071,-1.81,-.146,.048,.044],[1.248,-1.818,-.229,0,0]
    ],hair);
    sweep(head,[
      [.756,-.095,-.17,0,0],[.927,-.493,-.229,.082,.064],[1.034,-.696,-.238,.07,.061],
      [1.236,-.927,-.26,.056,.05],[1.298,-1.143,-.282,.032,.036],
      [1.241,-1.381,-.308,0,0]
    ],hair);
    for(const s of [-1,1]){
      const ear=group(head,.993*s,-.209,.118);ear.rotation.y=s*.484;
      // One continuous surface, gently recessed inside the rim.
      const lobe=ball(ear,skin,0,0,0,.197,.249,.137);
      const shell=lobe.geometry=lobe.geometry.clone(),pos=shell.attributes.position;
      for(let j=0;j<pos.count;j++){
        const z=pos.getZ(j);
        if(z>0){
          const x=pos.getX(j)-.055*s,y=pos.getY(j)-.142;
          pos.setZ(j,z-.245*Math.exp(-3.7*x*x-3.25*y*y)*z*z)
        }
      }
      shell.computeVertexNormals();
      if(s>0){
        // A two-band cuff fitted around the edge of the helix. Both open
        // ends disappear into the ear, including when seen from behind.
        const arc=(height,tilt,r)=>{
          const curve=[];
          for(let k=0;k<=18;k++){
            const a=-2.36+k*4.72/18;
            const x=.126+.087*Math.cos(a);
            curve.push([x,height+tilt*(x-.126),.109*Math.sin(a)])
          }
          lash(ear,steel,curve,r)
        };
        arc(.111,-.27,.026);
        arc(.033,-.213,.022);
        ball(ear,steel,.034,-.161,.106,.043);
      }else{
        const pin=group(ear,-.039,-.159,.101);pin.rotation.z=-.136;
        hoop(pin,steel,0,0,0,.04,.015);
        lash(pin,steel,[[-.04,0,0],[-.054,-.17,0],[-.031,-.241,0],[.037,-.226,0],[.04,-.11,0],[.039,.006,0]],.015);
        block(pin,steel,0,-.214,0,.094,.068,.046,.022,-.17);
      }
      // Eyes and liner follow the curve of the face.
      const lid=group(head,s*.368,-.048,.734);
      lid.rotation.set(.055,s*.434,s*.31);
      ball(lid,dark,0,-.016,0,.266,.168,.074);
      ball(lid,'#fff6e3',0,-.005,.012,.249,.146,.077);
      ball(lid,dark,.041,.008,.063,.139,.143,.064);
      diamond(lid,'#cfffe4',.068,.008,.13,.085);
      lash(lid,dark,[[s*-.257,.014,.042],[s*-.114,.099,.085],[s*.043,.13,.096],[s*.224,.117,.062],[s*.327,.169,.016]],.029);
      for(const a of [.12,.21])lash(lid,dark,[[s*a,.128,.083],[s*(a+.046),.198,.046]],.018);
      lash(head,dark,[[s*.124,.129,.755],[s*.251,.189,.714],[s*.409,.223,.618]],.029);
      ball(head,'#fb917f',s*.528,-.282,.644,.113,.051,.019).rotation.y=s*.574;
    }
    const clip=group(head,.657,.511,.616);clip.rotation.set(-.31,.744,.21);
    stamp(clip,acid,0,0,0,.157);
    button(head,dark,-.455,-.292,.679,.025);
    ball(head,'#fcac8d',0,-.174,.782,.049,.035,.033);
    const grin=group(head,.035,-.353,.76);grin.rotation.set(.194,.029,.132);
    flap(grin,dark,[[-.144,.054],[.014,.069],[.125,.116],[.098,-.037],[.045,-.096],[-.021,-.102],[-.094,-.042]]);
    flap(grin,'#fc537c',[[-.095,.036],[.025,.048],[.095,.077],[.073,-.021],[.024,-.07],[-.023,-.069]]).position.z=.019;
  }
  if(id===1){
    formHead(skin);const hair='#272961';haircap(hair);
    for(let s of [-1,1]){
     form(head,hair,s*.804,-.042,-.068,[[-.662,0],[-.644,.197],[-.571,.249],[.196,.226],[.416,.183],[.602,0]],2.47).rotation.z=.098*s;
     ball(head,hair,s*.828,-.084,.432,.137,.522,.157,s*.094);
     stars(s,.333,-.021,.742,.204,cream);
     lash(head,ink,[[s*.424,.091,.761],[s*.519,.126,.704],[s*.604,.195,.65]],.026);
     patch(head,ink,s*.339,.212,.676,.214,.038,-.172*s).rotation.y=.363*s;
     if(s>0)ball(head,rose,.506,-.262,.65,.081,.06,.023).rotation.y=.528;
     hoop(head,gold,s*.862,-.566,.507,.119,.022)
    }
    for(let j=-2;j<=2;j++)ball(head,hair,j*.287,.456+.056*j,.604,.201,.229,.175,-.288);
    for(let k=0;k<2;k++)patch(head,gold,.675,.161+k*.086,.615,.252,.044,.16).rotation.y=.336;
    button(head,'#eb524d',0,-.174,.784,.048);
    lash(head,eye,[[-.149,-.324,.785],[-.045,-.355,.788],[.117,-.289,.79]],.023);
    const cheek=group(head,-.448,-.312,.679);cheek.rotation.set(.152,-.485,.225);
    stamp(cheek,'#ffda38',0,0,-.009,.073);
    const hat=group(head,-.154,.773,0);hat.rotation.z=.213;
    ball(hat,'#d91839',0,.019,0,1.016,.315,.872);
    tube(hat,'#8c183a',0,.352,.018,.052,.165);
    ball(hat,cherry,0,.431,.018,.069);
  }
  if(id===2){
    formHead(skin);const hair='#31172c';haircap(hair);
    for(let s of [-1,1]){
      for(let j=0;j<6;j++){
       const a=j*pi/3;
       ball(head,hair,s*(.685+.204*Math.cos(a)),.703+.214*Math.sin(a),-.319,.29,.289,.387)
      }
      ball(head,hair,s*.715,.759,-.212,.388,.394,.415);
      hoop(head,gold,s*.67,.546,-.254,.367,.035,pi/2);
      for(let j=0;j<3;j++)ball(head,hair,s*(.16+j*.247),.558-j*.13,.574,.224,.234,.211);
      ball(head,navy,s*.885,-.101,-.004,.233,.459,.485);
      ball(head,'#e8482b',s*1.018,-.106,-.063,.207,.409,.407);
      ball(head,saffron,s*1.143,-.106,-.041,.129,.345,.364);
      ball(head,navy,s*1.232,-.111,-.054,.055,.254,.24);
      for(let j=-1;j<=1;j++)ball(head,cream,s*1.286,-.118,-.052+j*.086,.012,j?.062:.141,.014);
      const lens=group(head,s*.359,-.026,.721);lens.rotation.y=s*.329;
      ball(lens,'#ff9733',0,0,0,.29,.249,.079);
      hoop(lens,gold,0,0,.006,.275,.027).scale.y=.893;
      lash(lens,ink,[[-.141,-.024,.07],[0,.052,.084],[.132,-.018,.07]],.03);
      lash(lens,cream,[[-.154,.08,.056],[-.11,.133,.061]],.019);
      lash(head,hair,[[s*.26,.246,.67],[s*.431,.294,.599],[s*.522,.252,.546]],.034);
      hoop(head,gold,s*.831,-.581,.134,.138,.026);
      freckles(.455,-.285,.661,'#fdb682',s)
    }
    lash(head,gold,[[-.077,-.03,.815],[0,.004,.823],[.077,-.03,.815]],.025);
    rod(head,navy,[[-.982,.078,0],[-.859,.62,-.06],[0,.995,-.06],[.859,.62,-.06],[.982,.078,0]],.078);
    ball(head,'#713029',0,-.186,.771,.103,.064,.075);
    ball(head,eye,0,-.429,.742,.211,.166,.091);
    ball(head,'#f45653',0,-.503,.793,.136,.075,.046);
    block(head,cream,0,-.341,.813,.267,.071,.048,.019)
  }
  if(id===3){
    formHead(skin);const hair='#371f30';
    ball(head,hair,0,.024,-.235,.941,.809,.705);
    for(let s of [-1,1]){
      ball(head,skin,s*.839,-.157,.006,.174,.215,.128);
      for(let j=0;j<3;j++)ball(head,hair,s*(.763+.048*j),-.037-.118*j,-.262+j*.044,.203,.244,.14,-s*.806);
      ball(head,hair,s*.774,.179,.25,.13,.301,.169,s*.16);
      const glass=group(head,s*.378,.004,.708);glass.rotation.y=s*.367;
      block(glass,'#252039',0,0,0,.901,.423,.191,.086,s*.054);
      if(s>0)diamond(glass,'#9efeda',0,0,.109,.116);
      else for(let j=-1;j<=1;j++)patch(glass,aqua,.102*j,0,.106,.045,.184,.46)
    }
    block(head,coal,0,.027,.825,.245,.113,.086,.028);
    for(let j=0;j<2;j++)hoop(head,steel,-.957,-.3-j*.14,.098,.084,.022,0,j?.85:0);
    ball(head,'#d17961',0,-.244,.781,.069,.053,.045);
    lash(head,ink,[[-.115,-.409,.766],[.063,-.367,.788],[.244,-.344,.755]],.02);
    patch(head,cream,.483,-.299,.65,.228,.091,.252).rotation.y=.566;
    // The crown and rolled edge surround the full hairline. Both visor layers
    // share one symmetric footprint with a radiused leading edge.
    const cap=group(head,0,.316,-.069);
    form(cap,teal,0,0,0,[[-.017,0],[-.017,.867],[.009,.989],[.108,.997],[.311,.93],[.481,.786],[.626,.572],[.717,.269],[.731,0]],.96);
    band(cap,aqua,.017,.988,.032,.96);
    ball(cap,aqua,0,.743,0,.091,.053,.087);
    const brim=new T.Shape();
    brim.moveTo(-.779,-.54);
    brim.bezierCurveTo(-.876,-1.063,-.669,-1.406,0,-1.406);
    brim.bezierCurveTo(.669,-1.406,.876,-1.063,.779,-.54);
    brim.quadraticCurveTo(0,-.826,-.779,-.54);
    for(const [y,col] of [[.014,teal],[.052,aqua]]){
      const geo=new T.ExtrudeGeometry(brim,{depth:.021,bevelSize:.018,bevelThickness:.014,bevelSegments:4,curveSegments:32});
      part(cap,geo,col,0,y,0,-pi/2)
    }
    stamp(cap,lime,0,.315,.887,.14,4)
  }
  if(id===4){
    formHead(skin);
    for(let s of [-1,1]){
      const ear=group(head,s*.611,.526,.012);ear.rotation.z=-s*.345;
      form(ear,skin,0,0,0,[[-.171,.275],[-.034,.311],[.185,.242],[.522,.062],[.547,.012]],.769);
      form(ear,'#ffba86',0,0,.11,[[.008,.161],[.124,.146],[.38,.023],[.39,0]],.604);
      const glasses=group(head,s*.362,-.051,.753);glasses.rotation.y=s*.309;
      hoop(glasses,coal,0,0,.056,.304,.034);
      ball(glasses,cream,0,-.014,-.042,.267,.229,.061);
      ball(glasses,eye,.022,-.012,.009,.062,.159,.027);
      ball(glasses,skin,0,.142,.004,.263,.104,.042,.097*s);
      block(glasses,coal,0,.064,.045,.536,.05,.042,.02,s*.084);
      for(let j=0;j<2;j++)lash(head,cream,[[s*.474,-.256-j*.085,.671],[s*.68,-.2-j*.099,.574],[s*.904,-.198-j*.139,.477]],.012)
    }
    const hat=group(head,0,.345,-.046);hat.rotation.z=.063;
    ball(hat,'#483441',0,-.028,0,1.133,.083,.961);
    form(hat,'#59404a',0,0,0,[[0,.64],[.044,.739],[.323,.668],[.537,.558],[.57,.398],[.499,.207],[.485,0]],.95);
    tube(hat,'#a92232',0,.124,0,.723,.107,.742).scale.z=.95;
    patch(hat,gold,.099,.11,.689,.157,.118);
    rod(head,coal,[[-.068,-.047,.861],[0,-.007,.866],[.068,-.047,.861]],.028);
    for(const s of [-1,1]){
      const muzzle=group(head,.134*s,-.329,.723);muzzle.rotation.y=.21*s;
      ball(muzzle,'#ffbf74',0,0,0,.195,.151,.136);
      ball(head,'#ff9b4f',s*.58,-.306,.481,.212,.164,.169);
      for(let j=0;j<2;j++)button(muzzle,'#bc5c37',.073*s,-.02+j*.064,.122,.018)
    }
    ball(head,'#512027',0,-.22,.877,.093,.062,.059);
    lash(head,eye,[[-.151,-.363,.864],[0,-.411,.839],[.154,-.342,.874]],.018);
    block(head,cream,.071,-.413,.835,.056,.066,.043,.021)
  }
  if(id===5){
    const face=formHead(skin);
    function gleam(mesh,col,x,y,r,lift){
      const pts=[];
      for(let i=0;i<48;i++){
        const a=2*pi*i/48;
        pts.push([x+r*Math.sin(a)**3,y+r*Math.cos(a)**3])
      }
      printShape(mesh,col,pts,lift)
    }
    for(const s of [-1,1]){
      const pts=[];
      for(let i=0;i<64;i++){
        const a=i*pi/32;
        pts.push([s*(.374+.302*Math.cos(a)),.022+.296*Math.sin(a)])
      }
      printShape(face,'#182432',pts,.009);
      gleam(face,'#ffe044',s*.379,.018,.231,.018);
      for(const [x,y] of [[.435,-.331],[.486,-.356],[.454,-.398]])ball(head,cream,x*s,y,front(face,x,y),.017);
      ball(head,skin,s*.826,-.24,-.066,.282,.302,.297);
      const speaker=group(head,s*.954,-.252,.089);speaker.rotation.y=s*1.018;
      const bezel=tube(speaker,'#36bda9',0,0,.03,.291,.172);
      bezel.rotation.x=pi/2;
      hoop(speaker,'#36bda9',0,0,.104,.245,.054);
      ball(speaker,'#123643',0,0,.116,.225,.225,.049);
      hoop(speaker,steel,0,0,.15,.151,.017);
      ball(speaker,'#318780',0,0,.154,.106,.106,.046)
    }
    const halo=group(head,0,.895,0);halo.rotation.z=.127;halo.rotation.x=-.069;
    hoop(halo,gold,0,0,0,.858,.032,pi/2);
    diamond(halo,'#ffcf29',-.146,.017,.843,.159);
    for(let s of [-1,1]){
      const wing=group(head,s*.868,.117,-.318);
      wing.rotation.z=-s*.816;ball(wing,'#cefff6',0,.165,0,.132,.418,.081);
      ball(wing,'#a7f2f2',-.139*s,.126,-.078,.115,.326,.059,.404*s);
    }
    gleam(face,cream,0,.401,.058,.009);
    openMouth(-.298,.759,.082,.091);
    for(let s of [-1,1]){
      rod(head,'#239982',[[s*.441,.327,-.087],[s*.793,.641,-.156]],.022);
      ball(head,gold,s*.793,.641,-.156,.059)
    }
  }
  const box=new T.Box3().setFromObject(all);
  all.position.y=-(box.max.y+box.min.y)/2;
  const root=new T.Group();root.add(all);root.scale.setScalar(4.21/(box.max.y-box.min.y));return root;
 }
 const canvas=$('#renderToy');const cam=new T.OrthographicCamera(-2.36,2.36,2.36,-2.36,.1,100);
 cam.position.set(0,.85,10);cam.lookAt(0,0,0);cam.updateMatrixWorld();
 let renderer,model,id=-1,scene=new T.Scene(),yaw=-.38,drag=null,auto=true,frame=0,soft=false;
 function prepare(){
  if(renderer||soft)return;
  let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})||canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!gl){soft=true;return}
  renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(900,900,false);
 }
 // CPU triangle rasterizer for browsers without hardware acceleration.
 function paintCPU(size){
   canvas.width=canvas.height=size;
   const ctx=canvas.getContext('2d'),out=ctx.createImageData(size,size),zbuf=new Float32Array(size*size).fill(2);
   const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   model.updateMatrixWorld(true);
   model.traverse(obj=>{
    if(!obj.isMesh)return;
    const geom=obj.geometry,A=geom.attributes,ix=geom.index?.array;
    const m=new T.Matrix4().multiplyMatrices(vp,obj.matrixWorld);
    const nm=new T.Matrix3().getNormalMatrix(new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse,obj.matrixWorld));
    const points=[],normals=[],lut=obj.material.userData.lut;
    for(let i=0;i<A.position.count;i++){
      const p=new T.Vector3().fromBufferAttribute(A.position,i).applyMatrix4(m);
      p.x=(p.x+1)*size/2;p.y=(1-p.y)*size/2;points.push(p);
      normals.push(new T.Vector3().fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize());
    }
    for(let i=0;i<(ix?ix.length:points.length);i+=3){
      const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2;
      const A0=points[a],B=points[b],C=points[c],na=normals[a],nb=normals[b],nc=normals[c];
      const u=B.x-A0.x,v=B.y-A0.y,r=C.x-A0.x,s=C.y-A0.y,det=u*s-r*v;
      if(det>=-.0001)continue;
      const left=Math.max(0,Math.floor(Math.min(A0.x,B.x,C.x))),right=Math.min(size-1,Math.ceil(Math.max(A0.x,B.x,C.x)));
      const top=Math.max(0,Math.floor(Math.min(A0.y,B.y,C.y))),bottom=Math.min(size-1,Math.ceil(Math.max(A0.y,B.y,C.y)));
      for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
        const dx=x+.5-A0.x,dy=y+.5-A0.y;
        const f=(dx*s-r*dy)/det,g=(u*dy-dx*v)/det,h=1-f-g;
        if(f<0||g<0||h<0)continue;
        const o=y*size+x,z=A0.z*h+B.z*f+C.z*g;
        if(z>=zbuf[o])continue;zbuf[o]=z;
        const lu=Math.round((1+na.x*h+nb.x*f+nc.x*g)*95.5),lv=Math.round((1-na.y*h-nb.y*f-nc.y*g)*95.5);
        const index=(lv*192+lu)*4;
        out.data[o*4]=lut[index];out.data[o*4+1]=lut[index+1];out.data[o*4+2]=lut[index+2];out.data[o*4+3]=255;
      }
    }
   });ctx.putImageData(out,0,0)
 }
 function show(n,angle=-.36,size=900){
  prepare();
  if(n!==id){
   if(model){scene.remove(model);model.traverse(m=>{if(m.geometry&&m.geometry!==sphere)m.geometry.dispose()})}
   id=n;model=build(id);scene.add(model);
  }
  model.rotation.y=angle;
  if(soft)paintCPU(size);else renderer.render(scene,cam);
  return canvas
 }
 function stop(){cancelAnimationFrame(frame);drag=null}
 function run(n){
  stop();yaw=-.36;auto=true;show(n);
  function step(t){
    if(!$('#prize').open)return;
    if(auto&&!motion.matches){yaw=-.32+Math.sin(t*.0012)*.29;show(n,yaw)}
    frame=requestAnimationFrame(step)
  }
  if(!soft)frame=requestAnimationFrame(step)
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId);auto=false};
 canvas.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.022;drag=e.clientX;show(id,yaw,340)}};
 canvas.onlostpointercapture=()=>{drag=null;show(id,yaw)};
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){auto=false;yaw+=e.key==='ArrowLeft'?-.3:.3;show(id,yaw)}};
 async function unbox(n,origin,box){
   stop();
   await ticketReady(n);
   const front=packageArt(n,'front'),back=packageArt(n,'back');
   show(n,-.16,500);
   const mount=$('#figure');
   box.append(canvas);
   const box3=new T.Group(),wrapper=new T.Group();
   const W=3.36,H=4.12,D=1.68;
   const resources=[];
   let lid;
   function face(cv,w,h,x,y,z,ry=0,rx=0,shade=0xffffff){
     const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
     const tex=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.44,color:shade});
     const geom=new T.PlaneGeometry(w,h);
     const plane=new T.Mesh(geom,tex);plane.position.set(x,y,z);plane.rotation.set(rx,ry,0);
     resources.push(map,tex,geom);wrapper.add(plane);return plane
   }
   let flat,boxCamera;
   if(!soft){
      // Give the lid and the departing box room beyond the square portrait.
      boxCamera=cam.clone();
      boxCamera.top=cam.top*1.8;boxCamera.bottom=cam.bottom*3;
      boxCamera.updateProjectionMatrix();
      renderer.setSize(720,1728,false);
      canvas.classList.add('unpacking');
      scene.add(box3);box3.add(wrapper,model);
      const side=packageArt(n,'side'),top=packageArt(n,'top');
      face(front,W,H,0,0,D/2);
      face(back,W,H,0,0,-D/2);
      for(const s of [-1,1])face(side,D,H,W*.5*s,0,0,Math.PI*.5*s,0,0xc6b2c1);
      face(top,W,D,0,-H/2,0,0,Math.PI*.5,0x826471);
      lid=face(top,W,D,0,H/2,-D/2,0,-Math.PI/2,0xffefe0);
      lid.geometry.translate(0,-D/2,0);
      lid.material.side=T.FrontSide;
      const liningMap=new T.CanvasTexture(packageArt(n,'lining'));
      liningMap.colorSpace=T.SRGBColorSpace;
      const lining=new T.MeshBasicMaterial({map:liningMap,side:T.BackSide});
      lid.add(new T.Mesh(lid.geometry,lining));resources.push(lining,liningMap);
      const windowMat=new T.MeshBasicMaterial({transparent:true,color:0xf0ffff,opacity:.067,depthWrite:false});
      const windowShape=new T.PlaneGeometry(W-.05,H-.05);
      const glass=new T.Mesh(windowShape,windowMat);glass.position.z=D/2-.024;wrapper.add(glass);
      resources.push(windowMat,windowShape);
   }else{
     flat=document.createElement('canvas');flat.width=flat.height=canvas.width;
     flat.getContext('2d').drawImage(canvas,0,0)
   }
   const scale=model.scale.x;
   const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>v*v*(3-2*v);
   const t0=performance.now();
   try{
    await new Promise(resolve=>{
     function play(t){
       const elapsed=motion.matches?Math.max(1070,Math.min(2400,t-t0+1070)):Math.max(0,t-t0);
       const approach=ease(clamp((elapsed-245)/750)),open=ease(clamp((elapsed-1670)/393)),pop=ease(clamp((elapsed-1970)/538));
       const bounce=Math.abs(Math.sin(Math.PI*elapsed/168))*Math.max(0,1-elapsed/381);
       const side=Math.min(innerHeight*.664,innerWidth*.89),x=innerWidth*.5,y=innerHeight*.49;
       const z=origin.size/side,zoom=z+approach*(1-z)+.055*Math.sin(approach*Math.PI);
       const tx=(1-approach)*(origin.x-x),ty=(1-approach)*(origin.y-y-19*bounce);
       box.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+zoom+')';
       box.style.opacity=clamp(elapsed/107)*(1-clamp((elapsed-2380)/128));
       if(!soft){
        const yaw=-.56+.456*ease(clamp((elapsed-300)/1620));
        box3.rotation.set(.168*(1-pop),yaw*(1-pop),-.071*Math.sin(approach*Math.PI)+.037*(1-pop));
        lid.rotation.x=-Math.PI/2-open*2.11;
        wrapper.position.y=-6.7*pop;
        model.rotation.y=-.26*pop;
        model.position.y=-.02+.34*Math.sin(Math.PI*pop);
        model.scale.setScalar(scale*(.614+.367*pop));
        renderer.render(scene,boxCamera)
       }else{
        const ctx=canvas.getContext('2d'),s=canvas.width;
        ctx.clearRect(0,0,s,s);ctx.drawImage(back,.1*s,s*(.041+pop),.8*s,.918*s);
        ctx.drawImage(flat,(.187-.187*pop)*s,(.187-.187*pop)*s,(.626+pop*.374)*s,(.626+pop*.374)*s);
        ctx.drawImage(front,.1*s,s*(.041+pop),.8*s,.918*s)
       }
       if(elapsed>=2508||(motion.matches&&t-t0>420))resolve();else requestAnimationFrame(play)
     }
     requestAnimationFrame(play)
    })
   }finally{
    if(!soft){
      scene.remove(box3);scene.add(model);resources.forEach(item=>item.dispose());
      canvas.classList.remove('unpacking');renderer.setSize(900,900,false)
    }
    model.position.set(0,0,0);model.scale.setScalar(scale);
    mount.prepend(canvas);box.removeAttribute('style')
   }
 }
 return{show,run,stop,unbox,build}
})();
// Printed panels for the miniature toy box. The window is a real cutout.
function packageArt(id,face){
 const side=face==='side',top=face==='top'||face==='lining',back=face==='back',front=face==='front';
 const a=document.createElement('canvas');
 a.width=side?420:840;a.height=top?420:1030;
 const c=a.getContext('2d'),w=a.width,h=a.height;
 const paper='#fff7da',ink='#1c1427',gold='#ffd73a',hot='#fa3974',blue='#455cdf',mint='#5be5be';
 const shades=[trims[id],accents[id],trims[(id+1)%6]];
 const grad=c.createLinearGradient(0,0,w*.61,h);
 shades.forEach((s,j)=>grad.addColorStop(j*.5,s));
 c.fillStyle=back?'#30203f':grad;c.fillRect(0,0,w,h);
 c.lineJoin=c.lineCap='round';
 function fill(col,line=7){
   c.fillStyle=col;c.fill();c.strokeStyle=ink;c.lineWidth=line;if(line)c.stroke()
 }
 function disc(x,y,r,col,line=6){
   c.beginPath();c.arc(x,y,r,0,2*Math.PI);fill(col,line)
 }
 function star(x,y,r,col,points=5,tilt=0){
   c.beginPath();
   for(let j=0;j<points*2;j++){
    const theta=tilt+j*Math.PI/points,R=j%2?r*(points===4?.29:.53):r;
    c.lineTo(x+R*Math.sin(theta),y-R*Math.cos(theta))
   }
   c.closePath();fill(col)
 }
 function flower(x,y,r,col){
   for(let k=0;k<6;k++)disc(x+r*.56*Math.sin(k*Math.PI/3),y+r*.56*Math.cos(k*Math.PI/3),r*.42,col,5);
   disc(x,y,r*.41,gold,5)
 }
 function eye(x,y,r){
   c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y-r*1.31,x+r,y);c.quadraticCurveTo(x,y+r*1.31,x-r,y);fill(paper);
   disc(x,y,r*.54,ink);disc(x-r*.17,y-r*.22,r*.14,paper,0)
 }
 function check(y,rows,unit){
   for(let j=0;j<rows;j++)for(let i=0;i<w/unit;i++){c.fillStyle=(i+j)%2?ink:paper;c.fillRect(i*unit,y+j*unit,unit+1,unit+1)}
 }
 function wave(x,y,col){
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+73,y+17,x-41,y+36,x+17,y+55);c.bezierCurveTo(x+83,y+78,x-42,y+82,x+33,y+117);
   c.lineWidth=24;c.strokeStyle=ink;c.stroke();c.lineWidth=11;c.strokeStyle=col;c.stroke()
 }
 function label(t,x,y,sz,max,color=ink,font='Carlito',border=0){
   c.font='700 '+sz+'px '+font;c.textAlign='center';c.textBaseline='middle';
   if(border){c.strokeStyle=ink;c.lineWidth=border;c.strokeText(t,x,y,max)}
   c.fillStyle=color;c.fillText(t,x,y,max)
 }
 if(front){
   star(84,103,59,gold,5,-.2);star(754,104,56,mint,4,.21);
   label(characters[id].name,421,95,137,530,paper,'Golos',12);
   c.beginPath();c.ellipse(420,520,299,348,0,0,Math.PI*2);
   c.strokeStyle=ink;c.lineWidth=29;c.stroke();c.strokeStyle=paper;c.lineWidth=14;c.stroke();
   c.globalCompositeOperation='destination-out';c.beginPath();c.ellipse(420,520,290,339,0,0,2*Math.PI);c.fillStyle='#000';c.fill();c.globalCompositeOperation='source-over';
   eye(134,242,78);flower(695,230,59,hot);
   star(87,367,42,blue,4);star(774,408,53,paper,6,.3);
   star(95,729,56,hot,5,.41);star(752,718,55,gold,5,.06);
   wave(41,481,mint);wave(757,502,blue);
   disc(148,807,23,paper);disc(698,827,21,mint);
   check(975,1,56);
   for(let i=0;i<4;i++)disc(79+i*62,923,19,[hot,gold,mint,blue][i]);
   label('№ 0'+(id+1),706,922,62,167);
 }else if(side){
   check(0,2,60);check(910,2,60);
   c.beginPath();c.roundRect(24,201,372,372,46);c.save();c.clip();
   if(portraits[id].naturalWidth)c.drawImage(portraits[id],24,201,372,372);
   c.restore();c.strokeStyle=ink;c.lineWidth=8;c.stroke();
   star(69,661,48,gold,5,.35);flower(332,779,60,mint);
   eye(142,810,78);star(242,645,37,hot,4,.38)
 }else if(face==='lining'){
   check(0,1,60);check(360,1,60);
   star(153,210,62,paper,4);star(687,210,62,paper,4);
   star(420,210,112,gold,5);
   disc(280,211,24,hot);disc(560,211,24,hot)
 }else if(top){
   check(0,7,60);c.beginPath();c.roundRect(163,99,514,222,111);fill(shades[0]);
   star(237,210,55,gold);label('№ 0'+(id+1),461,210,133,303)
 }else{
   const g=c.createRadialGradient(421,416,50,416,520,500);
   g.addColorStop(0,trims[id]);g.addColorStop(1,'#30132f');c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<10;i++)star(98+i%2*661,239+Math.floor(i/2)*156+(i%2?72:0),27,paper,4,i*.16)
 }
 if(!back){
   const g=c.createLinearGradient(0,0,w,h);
   g.addColorStop(0,'#ffffff45');g.addColorStop(.31,'#fff0');g.addColorStop(.324,'#ffffff29');g.addColorStop(.52,'#fff0');g.addColorStop(1,'#30152c2c');
   c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 return a
}
