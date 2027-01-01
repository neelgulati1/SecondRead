// Appearance data belongs to the career slot. It never changes hitboxes or ratings.
const skinPalette=['#f2c09e','#df9d72','#bb7650','#965136','#693827','#46261e'];
const hairPalette=['#1c171a','#392420','#694032','#9a5032','#c29b64'];
const eyePalette=['#43291b','#856137','#506550','#506b88'];
const shieldPalette=['#dfeaff','#323c50','#298daa','#dc923b'];
const lookDefaults={skin:2,hair:0,cut:1,eyes:0,face:1,beard:0,build:1,glass:0,sleeve:1};
const buildScale=[.93,1,1.095];
function playerLook(value){
 const a={...lookDefaults};
 for(const [k,n] of Object.entries({skin:6,hair:5,cut:4,eyes:4,face:3,beard:3,build:3,glass:4,sleeve:4}))
  if(Number.isInteger(value?.[k])&&value[k]>=0&&value[k]<n)a[k]=value[k];
 return a
}
function screenActor(head,role,look,radio,{T,orb,mesh,link,box,group,material,dark,trim,cyan,script108=false}){
 const june=role==='JUNE',coach=role==='COACH',a=playerLook(june?{skin:2,face:0,hair:1,eyes:1}:coach?{skin:3,face:2,cut:0,beard:1,hair:1}:look);
 const tone=skinPalette[a.skin],hair=role==='DAD'?'#514642':coach?'#514746':hairPalette[a.hair],iris=eyePalette[a.eyes],rand=rng(340+iHash(role));
 function iHash(str){return str.charCodeAt(0)*19}
 // Keep the saved build, with different brow, cheek and bridge profiles for the supporting cast.
 const mature=coach||role==='DAD'||role==='BELL'||role==='SOL';
 const jaw=[.86,.935,.996][a.face];
 const bridge110=({JUNE:.81,LEN:1.035,BELL:1.11,SOL:1.09,MICAH:.94,COACH:1.16})[role]??(.95+a.face*.045);
 const rows=[[-.137,.001,.002,.056],[-.132,.043,.05,.062],[-.119,.073,.081,.041],[-.099,.094,.105,.017],[-.076,.103,.119,.003],[-.049,.108,.121,0],[-.016,.116,.129,0],[.008,.117,.129,0],[.036,.114,.13,0],[.064,.117,.134,-.002],[.101,.118,.133,-.006],[.13,.11,.126,-.011],[.16,.087,.107,-.014],[.184,.051,.073,-.018],[.195,.001,.001,-.018]];
 function profileAt(y){
  const k=clamp(rows.findIndex(r=>r[0]>=y),1,rows.length-1),u=rows[k-1],v=rows[k],m=clamp((y-u[0])/(v[0]-u[0]),0,1);
  // Match slopes between cross sections to keep highlights continuous.
  const p=rows[Math.max(0,k-2)],q=rows[Math.min(rows.length-1,k+1)];
  function arc(j){
   const h=v[0]-u[0],a=h*(v[j]-p[j])/(v[0]-p[0]),b=h*(q[j]-u[j])/(q[0]-u[0]);
   return lerp(u[j],v[j],m*m*(3-2*m))+m*(1-m)*((1-m)*a-m*b)
  }
  return [arc(1)*(1+(jaw-1)*(1-smooth((y+.122)/.126))),arc(2),arc(3)]
 }
 const gauss=(x,y)=>Math.exp(-x*x-y*y);
 function relief(x,y){
  x=Math.abs(x);
  const brow=(mature?.011:june?.0054:.008)*gauss((x-.048)/.046,(y-.044)/.021);
  const socket=-.0043*gauss((x-.046)/.037,(y-.017)/.019);
  const cheek=(june?.006:.0047)*gauss((x-.07)/.036,(y+.01)/.027)-.0017*gauss((x-.083)/.033,(y+.052)/.031);
  const nose=.016*gauss(x/.019,(y-.003)/.047)+.017*gauss(x/.022,(y+.021)/.018)+.012*gauss((x-.018)/.011,(y+.029)/.01);
  const chin=(june?.0045:.0074)*gauss(x/.039,(y+.111)/.019);
  const fold=-(mature?.0026:.00135)*gauss((x-.033+(y+.047)*.6)/.005,(y+.047)/.019);
  const wings=-.0021*gauss((x-.021)/.004,(y+.032)/.005)+.0022*gauss(x/.006,(y+.036)/.006);
  const chinFold=-.003*gauss(x/.023,(y+.086)/.006);
  const cheekPlane=.002*gauss((x-.052)/.025,(y+.032)/.022);
  const lowerLid=.0031*gauss((x-.045)/.021,(y-.002)/.006);
  return fold+lowerLid+chinFold+cheekPlane+wings+brow+socket+cheek+nose*bridge110+chin+.009*gauss(x/.046,(y+.064)/.031)-.004*gauss(x/.006,(y+.047)/.012)
 }
 function surface(x,y){
  const [w,d,b]=profileAt(y),z=Math.sqrt(Math.max(0,1-(x/w)**2));return b+d*z+relief(x,y)*z
 }
 function grid(p,n,m,fn,mat){
  const v=[],colors=[],idx=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c]=fn(i/n,j/m);v.push(x,y,z);if(c)colors.push(c.r,c.g,c.b);
   const k=j*(n+1)+i;if(i&&j)idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);
  if(colors.length)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();return mesh(p,geo,mat,0,0,0)
 }
 // Cylinder UVs on the facial surface. Fine relief catches the key without
 // drawing permanent freckles in the albedo or changing the saved complexion.
 const pores=paintMap(384,384,(ctx,w,h)=>{
  const noise=rng(5904),pixels=ctx.createImageData(w,h);
  for(let i=0;i<pixels.data.length;i+=4){
   const a=98+noise()*52+(noise()<.13?-40:0);
   pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=a;pixels.data[i+3]=255
  }
  ctx.putImageData(pixels,0,0)
 });
 const dermis=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,bumpMap:pores,bumpScale:.00021});
 const baseColor=new T.Color(tone),beardColor=new T.Color(hair);
 const face=grid(head,176,126,(u,v)=>{
  const theta=(u-.5)*Math.PI*2,y=-.137+.332*v,[w,d,b]=profileAt(y),x=w*Math.sin(theta),f=Math.cos(theta);
  const z=b+d*f+relief(x,y)*Math.max(0,f),xx=Math.abs(x),c=baseColor.clone();
  const eyeShade=gauss((xx-.05)/.043,(y-.022)/.027),blush=gauss((xx-.073)/.043,(y+.024)/.036);
  const age=mature?.055*gauss((xx-.057)/.07,(y-.066-.003*Math.cos(x*34))/.0025)+.11*gauss((xx-.072)/.021,(y-.008)/.01):0;
  const shade=.93-age+.07*f-.139*eyeShade-.08*gauss(x/.03,(y+.039)/.007)-.14*gauss(x/.038,(y+.084)/.008)+.076*(rand()-.5);
  const underJaw=.19*gauss(x/.1,(y+.119)/.022),bridge=gauss(x/.014,(y-.005)/.06);
  c.multiplyScalar(shade-underJaw+.037*bridge);const warmth=blush+.48*gauss(x/.026,(y+.029)/.016);
  const beardShadow=!june?.087*gauss(x/.106,(y+.102)/.039):0;
  const temple=gauss((xx-.102)/.021,(y-.054)/.052);
  c.r*=.967+.086*warmth-beardShadow;c.g*=.983-.096*warmth-.037*temple;c.b*=1.01-.094*warmth;
  c.multiplyScalar(1-.14*gauss(x/.025,(y+.034)/.005)-.065*gauss((xx-.048)/.015,(y+.06)/.014));
  c.multiplyScalar(1-.09*temple-.12*gauss(x/.11,(y-.098)/.014)-.084*gauss((xx-.039)/.022,(y+.001)/.009));
  if(a.beard&&f>-.12){
   const line=-.077+.072*smooth((xx-.026)/.082);
   const mask=Math.max(smooth((line-y)/.017),gauss(x/.044,(y+.055)/.007));
   c.lerp(beardColor,(a.beard===1?.26:.93)*mask*(.77+.23*rand()))
  }
  // Carry the jaw up from the chin toward the ear instead of a flat bottom edge.
  const rise=smooth(clamp((.106-z)/.122,0,1))*smooth(clamp((-.036-y)/.076,0,1));
  return [x,y+rise*(june?.028:.023),z,c]
 },dermis);
 const uv59=[];
 for(let y=0;y<=126;y++)for(let x=0;x<=176;x++)uv59.push(x/176,y/126);
 face.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv59,2));
 const morph=face.geometry.attributes.position.clone();
 for(let j=0;j<morph.count;j++){const y=morph.getY(j);morph.setY(j,y-.011*smooth((-y-.062)/.042))}
 const smile=face.geometry.attributes.position.clone();
 for(let j=0;j<smile.count;j++){
  const x=smile.getX(j),y=smile.getY(j),z=smile.getZ(j),mask=smooth((z-.058)/.032);
  const cheek=gauss((Math.abs(x)-.062)/.033,(y+.03)/.026)*mask;
  const corner=gauss((Math.abs(x)-.039)/.019,(y+.064)/.018)*mask;
  smile.setXYZ(j,x+.003*Math.sign(x)*corner,y+.004*cheek+.0065*corner,z+.0024*cheek-.0019*corner)
 }
 face.geometry.morphAttributes.position=[morph,smile];face.updateMorphTargets();
 const lids86=[],lids=[],brows=[],pupils=[];
 function strand(points,r,col){
  return mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),10,r,5,false),col,0,0,0)
 }
 for(const s of [-1,1]){
  orb(head,s*.116,-.005,-.008,.018,.038,.022,tone);
  orb(head,s*.127,-.003,.001,.008,.023,.014,baseColor.clone().multiplyScalar(.59).getHexString().replace(/^/,'#'));
  orb(head,s*.013,-.032,surface(.013,-.032)+.0001,.0038,.0018,.0015,'#401f1a').rotation.z=s*.22;
  const socket=group(head,s*.045,.016,surface(.045,.016)+.002);
  socket.rotation.y=s*.29;socket.rotation.z=s*.056;
  const eye=group(socket);
  const almond=(u,v)=>{
   const k=u*2-1,span=Math.max(0,1-k*k)**.78;
   return [k*.022,(v*.015-.0071)*span,.006*span*(1-.49*(v*2-1)**2)]
  };
  // The iris, pupil and glints share the curved eye surface. Moving UVs
  // keeps the gaze behind the moving lids even at a steep camera angle.
  const map=paintMap(256,256,(ctx,w,h)=>{
   const random=rng(684+Math.round(s));
   ctx.fillStyle='#dacbc2';ctx.fillRect(0,0,w,h);ctx.translate(128,128);
   const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()};
   circle(0,0,34,'#281e18');circle(0,0,31,iris);
   for(let k=0;k<180;k++){
    ctx.rotate(Math.PI/90);ctx.fillStyle=random()<.5?'rgba(245,208,132,.26)':'rgba(12,9,7,.45)';
    ctx.fillRect(11+random()*5,0,13+random()*4,.93)
   }
   circle(0,0,16,'#141114');circle(-8,-5,5,'#fffdeb');circle(12,7,2.9,'#b1dce6')
  });
  const white=new T.Color('#f2eeee');
  const shell=grid(eye,34,12,(u,v)=>[...almond(u,v),white.clone().multiplyScalar(.92-.39*v-.35*Math.abs(u-.5))],new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:.36}));
  const points=shell.geometry.attributes.position,coords=[];
  for(let j=0;j<points.count;j++)coords.push(.5+points.getX(j)/.058,.5+points.getY(j)/.058);
  shell.geometry.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  pupils.push({map,position:{}});lids.push(eye);
  // Upper and lower lids travel across a fixed cornea. Keep the pupil
  // round through a blink and let the skin hide it at the lash line.
  for(const h of [-1,1]){
   const patch=grid(head,36,8,(u,v)=>{
    const k=u*2-1,x=s*.045+k*.0235,y=.016+s*k*.0014+h*v*.019;
    let shade=h>0?.55+.27*v:.69+.21*v;
    if(v===0)shade=h>0?.24:.64;
    if(h>0&&v===.625)shade-=coach?.16:.09;
    return [x,y,surface(x,y),baseColor.clone().multiplyScalar(shade)]
   },new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide}));
   const geo=patch.geometry,open=geo.attributes.position,closed=open.clone();
   for(let j=0;j<open.count;j++){
    const x=open.getX(j),k=(x-s*.045)/.0235,v=Math.floor(j/37)/8;
    const span=Math.max(0,1-k*k)**.76,mid=.016+s*k*.0014;
    const edge=mid+(h>0?.00638:-.0057)*span;
    const shut=mid-.0029*span;
    const end=mid+h*(.002+.017*span);
    const rim=lerp(surface(x,mid)-.001,socket.position.z-s*k*.00685+.0004+.0061*span,smooth(clamp(span/.40,0,1)));
    for(const attr of [open,closed]){
     const y=lerp(attr===open?edge:shut,end,v);
     const z=lerp(rim+(attr===closed?.002:0),surface(x,y)-.0025,smooth(v));
     attr.setXYZ(j,x,y,z)
    }
   }
   geo.computeVertexNormals();geo.morphAttributes.position=[closed];patch.updateMorphTargets();
   lids86.push(patch)
  }
  const rimTone='#'+baseColor.clone().multiplyScalar(.71).getHexString();
  strand([[.115*s,-.027,.007],[.129*s,-.013,.014],[.132*s,.012,.013],[.124*s,.024,.005],[.113*s,.018,-.003]],.0034,tone);
  strand([[.123*s,-.014,.014],[.125*s,.003,.016],[.119*s,.011,.015]],.0025,rimTone);
  // Tear trough and outer lid creases stay on the cheek, behind the moving lids.
  const crease=grid(head,30,2,(u,v)=>{
   const x=s*(.034+u*.047),y=-.0004-.006*Math.sin(u*3.6)+.0009*v;
   return [x,y,surface(x,y)+.00052]
  },new T.MeshStandardMaterial({color:baseColor.clone().multiplyScalar(mature?.57:.78),roughness:.88,side:T.DoubleSide}));
  const brow=group(head,s*.048,.05,0);brows.push(brow);
  grid(brow,32,4,(u,v)=>{
   const x=s*(.018+u*.064),y=.037+Math.sin(u*2.65)*.008-u*u*.007+(v-.5)*(.0076-u*.0053+.0011*Math.sin(u*61))*smooth(clamp(u*8,0,1))*(june?.78:1);
   return [x-s*.048,y-.05,surface(x,y)+.0028]
  },new T.MeshStandardMaterial({color:'#'+beardColor.clone().multiplyScalar(.86).getHexString(),side:T.DoubleSide,roughness:.94}));
 }
 const lipColor=baseColor.clone().lerp(new T.Color(june?'#862936':'#77352c'),june?.61:.29);
 const lips=[];
 for(let dir of [1,-1]){
  const part=grid(head,40,8,(u,v)=>{
   const t=u*2-1,x=t*(june?.039:.041),r=1-t*t,y=-.067+.003*t*t+dir*v*r*(dir===1?.007+.004*Math.sin(Math.abs(t)*5):.011);
   return [x,y,surface(x,y)+.0017+.0032*r*Math.sin(v*2.65+.4)]
  },new T.MeshStandardMaterial({color:lipColor.clone().multiplyScalar(dir>0?.82:1.05),roughness:.7,side:T.DoubleSide}));const geo=part.geometry,curve=geo.attributes.position.clone();
  for(let k=0;k<curve.count;k++){
   const x=curve.getX(k),w=Math.pow(Math.abs(x)/.041,1.72);
   curve.setXYZ(k,x*(1+.068*w),curve.getY(k)+w*.0072,curve.getZ(k)-.0022*w)
  }
  geo.morphAttributes.position=[curve];part.updateMorphTargets();lips.push(part)
 }
 const mouth=orb(head,0,-.067,.133,.034,.003,.004,'#291117'),teeth=orb(head,0,-.068,.135,.024,.002,.002,'#d4bfa4');
 const scalp=grid(head,174,42,(u,v)=>{
  const phi=(u-.5)*Math.PI*2,z=Math.cos(phi),line=.099-.147*smooth((.96-z)/1.46)+(.004*Math.sin(7*phi)+.0016*Math.sin(41*phi)+.0011*Math.cos(78*phi))*Math.max(0,z);
  const y=lerp(line,.195,Math.sin(v*1.5707963));
  const [w,d,b]=profileAt(y),swell=a.cut===0?.004:.009;
  return [(w+swell*(1-v))*Math.sin(phi),y+swell*v,b+(d+swell*(1-v))*z,new T.Color(hair).multiplyScalar(.42+rand()*.46+.09*Math.cos(phi*69+v*6))]
 },new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}));
 if(june){
  orb(head,0,.003,-.122,.142,.18,.082,hair);
  orb(head,-.016,.093,-.188,.101,.093,.083,hair)
 }
 if(june||a.cut===3){
  for(let j=0;j<46;j++){
   const ang=j*2.4,s=Math.sign(Math.sin(ang)),f=Math.cos(ang);
   if(june||a.cut===3){
    const x=.119*Math.sin(ang),z=.119*f;
    strand([[.012*s,.197,-.018],[x*.75,.188,z*.89],[x*1.12,.11,z*1.12],[x*1.16,.013+Math.max(f,0)*.087,z-.035],[x*1.13,(june?-.127:-.105)+Math.max(f,0)*.21+rand()*.031,z-.067]],.009+rand()*.005,hair)
   }else{
    const r=Math.sqrt((j+.4)/46);
    orb(head,.106*r*Math.sin(ang),.198-.06*r*r+rand()*.015,.123*r*f-.012,.033,.031,.036,hair)
   }
  }
 }else if(a.cut===1||a.cut===2){
  const curl=a.cut===2;
  const cap=grid(head,128,54,(u,v)=>{
   const th=u*2*Math.PI,co=Math.cos(th),si=Math.sin(th),ang=v*1.57;
   const texture=curl?Math.sin(27*th+3*Math.sin(24*v))*Math.sin(42*v+2*Math.cos(th*16))*.006:Math.cos(th*52+v*7)*.0012;
   const f=1+texture*8;
   const r=.121*f*Math.cos(ang);
   const y=.098+.104*Math.sin(ang)-(1-co)*.034*(1-v)+texture;
   const col=beardColor.clone().multiplyScalar(.72+texture*28+rand()*.25);
   return [si*r+.009*Math.sin(ang),y,co*r*1.14-.01,col]
  },new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82}));
  if(curl){
   for(let i=0;i<126;i++){
    const th=i*2.39996,r=Math.sqrt((i+.5)/126),x=.122*r*Math.sin(th),z=.136*r*Math.cos(th),y=.1+.117*Math.sqrt(1-r*r)-.028*(1-Math.cos(th))*r*r;
    const pts=[];
    for(let j=0;j<8;j++)pts.push([x+.012*Math.sin(j*.94+th),y+j*.0025+.003*Math.cos(j),z+.011*Math.cos(j*.94+th)]);
    strand(pts,.004+rand()*.003,'#'+beardColor.clone().multiplyScalar(.58+rand()*.46).getHexString())
   }
  }else{
   for(let j=0;j<54;j++){
    const x=(j/53-.5)*.206,d=Math.sqrt(1-(x/.12)**2);
    strand([[x,.106,.134*d],[x*.93-.006,.121+.022*d,.124*d],[x*.81+.012,.201-(1-d)*.122,.048*d],[x*.78+.016,.181-(1-d)*.109,-.062*d]],.00083+rand()*.0012,'#'+beardColor.clone().multiplyScalar(.62+rand()*.4).getHexString())
   }
  }
 }
 if(a.beard){
  const verts=[],cols=[];
  for(let j=0;j<3300;j++){
   const x=(rand()-.5)*.214,y=-.131+.115*rand(),ax=Math.abs(x);
   if(ax>profileAt(y)[0]||y>-.075+.067*smooth((ax-.032)/.078)&&!(ax<.036&&y>-.059&&y<-.05)||ax<.041&&y>-.079&&y<-.058)continue;
   const z=surface(x,y)+.0018,l=(a.beard===2?.0032:.0022)*(.5+rand()*.75);
   const tint=beardColor.clone().multiplyScalar(.35+rand()*.46);
   verts.push(x,y,z,x*.994,y-l,z+.0012);for(let k=0;k<2;k++)cols.push(tint.r,tint.g,tint.b)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));head.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:a.beard===2?.44:.24})))
 }
 if(june&&radio){
  mesh(head,new T.TorusGeometry(.161,.012,10,40,Math.PI),dark,0,.067,0);
  for(let s of [-1,1]){
   box(head,s*.163,.042,0,.022,.102,.023,trim);
   for(let j=0;j<3;j++)orb(head,s*(.14+j*.019),-.007,0,.024,.066-j*.008,.06-j*.006,[dark,trim,dark][j]);
   box(head,s*.201,-.003,0,.003,.023,.008,cyan)
  }
 }
 // One draw for short, individually varied hair fibres. Follow the skull
 // and break up the contour rather than adding a second solid hairline.
 const fibre=[],pigment=[];
 for(let j=0;j<1450;j++){
  const th=rand()*Math.PI*2,z=Math.cos(th),co=Math.sin(th),u=rand();
  const base=.099-.147*smooth((.96-z)/1.46)+(.004*Math.sin(7*th)+.0016*Math.sin(41*th)+.0011*Math.cos(78*th))*Math.max(0,z);
  const y0=lerp(base,.174,u*u)-.004*rand(),len=.005+rand()*.017;
  const ink=beardColor.clone().multiplyScalar(.33+1.05*rand());
  for(let k=0;k<2;k++){
   const y=y0+len*k,[w,d,b]=profileAt(y);
   const phi=th+.035*k*(.44+rand()*.65),lift=(a.cut===0?.004:.009)+.002*rand();
   fibre.push((w+lift)*Math.sin(phi),y,b+(d+lift)*Math.cos(phi));
   pigment.push(ink.r,ink.g,ink.b)
  }
 }
 const strands=new T.BufferGeometry();
 strands.setAttribute('position',new T.Float32BufferAttribute(fibre,3));strands.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
 head.add(new T.LineSegments(strands,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.49})));
 let affect=0,previous=-1,aperture=0;
 return (t,u,talking,energy,mood,sign,bright,glance=0)=>{
  const dt=previous<0?.05:clamp(t-previous,0,.12);previous=t;
  affect+=((mood||0)-affect)*(1-Math.exp(-dt*4.1));
  mood=affect;
  const period=coach?4.81:june?4.09:4.57;
  const time=t+(june?1.7:coach?.71:role==="YOU"?0:2.18);
  const blinkAt=time%period-1.48-.32*Math.sin(Math.floor(time/period)*4.6);
  const blink=smooth(clamp(Math.abs(blinkAt)/(blinkAt<0?.069:.121),0,1));
  const glanceAt=smooth(clamp((u-.12)/.09,0,1))-smooth(clamp((u-.61)/.12,0,1));
  const concern=Math.max(0,-mood),soft=Math.max(0,mood),beat=Math.sin(u*5.2)*Math.exp(-u*.68);
  lids.forEach((g,i)=>{
   let close=1-blink*(.87-.13*soft-.19*glance+.026*beat);
   if(!script108)close=clamp(close+.068*concern+.123*glance+.023*soft,0,1);
   if(script108)close=clamp(close+.074*concern+.12*glance+.044*soft,0,1);
   lids86[2*i].morphTargetInfluences[0]=lids86[2*i+1].morphTargetInfluences[0]=close;
   g.visible=close<.968;
   pupils[i].position.x=sign*(.00365+.00027*Math.tanh(8*Math.sin(t*1.49))-glanceAt*.00084)*(1-.8*glance);
   pupils[i].position.y= .00045-.0031*glance-.0005*Math.exp(-((u-(talking?.42:1.41))**2)*13);
   brows[i].position.y=.048+(talking?.0027*Math.sin(5*u+i):.002*beat)+.0022*soft-.002*concern+(i?.002:0)*beat;
   brows[i].rotation.z=(i===0?1:-1)*(.075*concern-.052*soft+.031*beat);
   if(script108){
    const flinch=Math.exp(-((u-(talking?.41:.79))**2)*7);
    brows[i].rotation.z+=(i?-1:1)*(.094*concern+.05*flinch);
    brows[i].position.y+=.0027*concern+(i?.002:.003)*flinch;
    pupils[i].position.x+=sign*(.0013-.0011*glance);
    pupils[i].position.y-=.0014*glance
   }
   pupils[i].map.offset.set(-pupils[i].position.x/.058,-pupils[i].position.y/.058)
  });
  const target=talking?Math.min(1,energy)*(1-.37*bright):0;
  aperture+=(target-aperture)*(1-Math.exp(-dt*(target>aperture?38:24)));
  const v=aperture;
  const smileWeight=soft*.83-concern*.32;
  face.morphTargetInfluences[1]=smileWeight;
  for(const lip of lips)lip.morphTargetInfluences[0]=smileWeight;
  const pursed=1+.043*mood-.25*v*(1-bright);lips.forEach(l=>{l.scale.x=pursed;l.rotation.z=.022*mood+.017*beat});mouth.scale.x=.029*pursed;teeth.scale.x=.023*pursed;
  face.morphTargetInfluences[0]=v;lips[0].position.y=.002*v;lips[1].position.y=-.012*v;
  if(script108)lips.forEach(l=>{l.scale.x*=1+.04*soft-.063*concern;l.rotation.z+=sign*.024*soft});
  mouth.scale.y=.00079+.007*v;mouth.position.y=-.067-.005*v;teeth.visible=v>.27||bright>.42&&v>.13;
 }
}

function editorKit(c,turn){
 const pc=$('#qbMirror'),ctx=pc.getContext('2d'),studio=new THREE.Scene(),camera=new THREE.PerspectiveCamera(27,1,.1,20),g=qbFigure,u=g.userData;
 const prev={parent:g.parent,visible:g.visible,w:gl.width,h:gl.height,ratio:renderer.getPixelRatio(),pos:g.position.clone()};
 const nodes=[g,u.spine,u.head,u.al,u.ar,u.fl,u.fr],angles=nodes.map(n=>n.rotation.clone());
 try{
  pc.width=pc.height=650;
  studio.background=new THREE.Color('#182839');studio.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,turn,0);
  u.spine.rotation.set(-.06,0,0);u.head.rotation.set(.03,.14,0);
  for(const s of [-1,1]){
   let k=s<0?'l':'r';u['a'+k].rotation.set(.38,0,s*.13);u['f'+k].rotation.set(.82,0,-s*.43)
  }
  const team=careerClub(+($('#signQB input[name=club]:checked')?.value??season?.id??0),season?.career?.level||'prep');
  u.paint({...c,color:team.color,team:team.name});
  const key=new THREE.DirectionalLight(0xffeee5,1.18),rim=new THREE.DirectionalLight(0x83cfff,1.65);
  key.position.set(-3,5,-3);rim.position.set(3,2,2);studio.add(new THREE.HemisphereLight(0xe3eaff,0x655655,.75),key,rim);
  camera.position.set(0,1.68,-3.2);camera.lookAt(0,1.52,0);
  renderer.setPixelRatio(1);renderer.setSize(650,650,false);renderer.render(studio,camera);ctx.drawImage(gl,0,0)
 }finally{
  u.paint();prev.parent.add(g);g.position.copy(prev.pos);g.visible=prev.visible;
  nodes.forEach((n,i)=>n.rotation.copy(angles[i]));renderer.setPixelRatio(prev.ratio);renderer.setSize(prev.w/prev.ratio,prev.h/prev.ratio,false)
 }
}
function appearancePanel(host,c){
 const value=playerLook(c.look),palettes={skin:skinPalette,hair:hairPalette,eyes:eyePalette,glass:shieldPalette};
 const options={skin:['Skin tone','Light','Honey','Bronze','Umber','Chestnut','Espresso'],face:['Jawline','Tapered','Classic','Square'],cut:['Hair','Buzz','Side part','Curls','Locs'],hair:['Hair color','Black','Brown','Auburn','Copper','Blond'],eyes:['Eyes','Brown','Hazel','Green','Blue'],beard:['Facial hair','Clean','Stubble','Beard'],build:['Build','Lean','Athletic','Broad'],glass:['Visor','Clear','Smoke','Ice','Amber'],sleeve:['Sleeves','Bare','White','Black','Team']};
 host.innerHTML=`<div class="mirrorBox"><canvas id="qbMirror" width="650" height="650" aria-label="Quarterback appearance preview"></canvas>
 <div class="lookTabs"><button type="button" data-view="0">Portrait</button><button type="button" data-view="1">Uniform</button><button type="button" data-view="2">Back</button></div></div>
 <div class="lookChoices">${Object.entries(options).map(([k,[label,...list]])=>`<div role="group" aria-label="${label}"><strong>${label}</strong><span>${list.map((v,i)=>`<button type="button" data-attr="${k}" data-id="${i}" aria-label="${v}" title="${v}" ${palettes[k]?'class="chip" style="--tint:'+palettes[k][i]+'"':''}>${palettes[k]?'':v}</button>`).join('')}</span></div>`).join('')}</div>`;
 let view=0;
 function redraw(){
  if(!host.isConnected)return;
  host.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view!=null?view===+b.dataset.view:value[b.dataset.attr]===+b.dataset.id));
  const draft={...c,look:value,num:clamp(+($('#qbNo')?.value??c.num),0,19),name:$('#qbName')?.value||c.name};
  if(view)return editorKit(draft,view===2?Math.PI:-.48);
  const film=filmSet($('#qbMirror'),3,draft,'','mirror');
  try{film.draw({speaker:'YOU',mood:.25,index:1,time:1.5,life:2.5},0)}finally{film.close()}
 }
 host.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.view!=null)view=+b.dataset.view;
  else{
   const k=b.dataset.attr;value[k]=+b.dataset.id;
   if(['glass','sleeve'].includes(k))view=1;
   if(['face','cut','hair','beard','eyes'].includes(k))view=0
  }
  redraw()
 };
 redraw();return {value,redraw}
}
function editAppearance(){
 const c=season.career;
 seasonPage('<div class="qbCard"><h2>Edit your QB</h2><div class="lookEditor" id="editLook"></div><div class="row"><button class="btn" id="saveLook">Save appearance</button><button class="btn alt" onclick="careerHub()">Cancel</button></div></div>');
 const editor=appearancePanel($('#editLook'),c);
 $('#saveLook').onclick=()=>{c.look=editor.value;saveSeason();careerHub()}
}
