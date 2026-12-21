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
function screenActor(head,role,look,radio,{T,orb,mesh,link,box,group,material,dark,trim,cyan}){
 const june=role==='JUNE',coach=role==='COACH',a=playerLook(june?{skin:2,face:0,hair:1,eyes:1}:coach?{skin:3,face:2,cut:0,beard:1,hair:1}:look);
 const tone=skinPalette[a.skin],hair=coach?'#514746':hairPalette[a.hair],iris=eyePalette[a.eyes],rand=rng(340+iHash(role));
 function iHash(str){return str.charCodeAt(0)*19}
 const jaw=[.88,1,1.13][a.face];
 const rows=[[-.137,.001,.002,.056],[-.132,.039,.048,.057],[-.119,.065,.078,.038],[-.099,.088,.098,.014],[-.076,.099,.114,.001],[-.049,.108,.121,0],[-.016,.116,.129,0],[.008,.117,.129,0],[.036,.115,.132,0],[.064,.117,.134,-.002],[.101,.118,.133,-.006],[.13,.11,.126,-.011],[.16,.087,.107,-.014],[.184,.051,.073,-.018],[.195,.001,.001,-.018]];
 function profileAt(y){
  const k=clamp(rows.findIndex(r=>r[0]>=y),1,rows.length-1),u=rows[k-1],v=rows[k],m=clamp((y-u[0])/(v[0]-u[0]),0,1);
  return [lerp(u[1],v[1],m)*(1+(jaw-1)*(1-smooth((y+.122)/.126))),lerp(u[2],v[2],m),lerp(u[3],v[3],m)]
 }
 const gauss=(x,y)=>Math.exp(-x*x-y*y);
 function relief(x,y){
  x=Math.abs(x);
  const brow=.012*gauss((x-.05)/.045,(y-.05)/.017);
  const socket=-.009*gauss((x-.049)/.038,(y-.018)/.023);
  const cheek=.012*gauss((x-.073)/.036,(y+.013)/.032);
  const nose=.023*gauss(x/.018,(y-.003)/.054)+.033*gauss(x/.021,(y+.025)/.017)+.018*gauss((x-.018)/.013,(y+.032)/.01);
  const chin=.012*gauss(x/.041,(y+.113)/.02);
  return brow+socket+cheek+nose*(june?.83:1)+chin+.009*gauss(x/.046,(y+.064)/.031)-.004*gauss(x/.006,(y+.047)/.012)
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
 const dermis=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
 const baseColor=new T.Color(tone),beardColor=new T.Color(hair);
 const face=grid(head,176,126,(u,v)=>{
  const theta=(u-.5)*Math.PI*2,y=-.137+.332*v,[w,d,b]=profileAt(y),x=w*Math.sin(theta),f=Math.cos(theta);
  const z=b+d*f+relief(x,y)*Math.max(0,f),xx=Math.abs(x),c=baseColor.clone();
  const eyeShade=gauss((xx-.05)/.043,(y-.022)/.027),blush=gauss((xx-.073)/.043,(y+.024)/.036);
  const shade=.93+.07*f-.14*eyeShade-.08*gauss(x/.03,(y+.039)/.007)-.14*gauss(x/.038,(y+.084)/.008)+.032*(rand()-.5);
  c.multiplyScalar(shade);c.r*=1+.028*blush;c.g*=1-.04*blush;
  if(a.beard&&f>-.12){
   const line=-.077+.072*smooth((xx-.026)/.082);
   const mask=Math.max(smooth((line-y)/.017),gauss(x/.044,(y+.055)/.007));
   c.lerp(beardColor,(a.beard===1?.26:.93)*mask*(.77+.23*rand()))
  }
  return [x,y,z,c]
 },dermis);
 const morph=face.geometry.attributes.position.clone();
 for(let j=0;j<morph.count;j++){const y=morph.getY(j);morph.setY(j,y-.011*smooth((-y-.062)/.042))}
 face.geometry.morphAttributes.position=[morph];face.updateMorphTargets();
 const lids=[],brows=[],pupils=[];
 function strand(points,r,col){
  return mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),10,r,5,false),col,0,0,0)
 }
 for(const s of [-1,1]){
  orb(head,s*.116,-.005,-.008,.018,.038,.022,tone);
  orb(head,s*.127,-.003,.001,.008,.023,.014,baseColor.clone().multiplyScalar(.59).getHexString().replace(/^/,'#'));
  orb(head,s*.013,-.035,surface(.013,-.035)+.0003,.0058,.0028,.0024,'#401f1a').rotation.z=s*.22;
  const socket=group(head,s*.047,.016,surface(.047,.016)+.002);
  socket.rotation.y=s*.29;socket.rotation.z=s*.056;
  const eye=group(socket);
  const almond=(u,v)=>{
   const k=u*2-1,span=Math.max(0,1-k*k)**.78;
   return [k*.026,(v*.019-.0085)*span,.006*span*(1-.49*(v*2-1)**2)]
  };
  const white=new T.Color('#beb6ae');
  grid(eye,34,12,(u,v)=>[...almond(u,v),white.clone().multiplyScalar(.93-.34*v-.31*Math.abs(u-.5))],new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.5}));
  const gaze=group(eye,0,0,.0067);
  const irisTint=new T.Color(iris);
  grid(gaze,32,14,(u,v)=>{
   const ang=u*2*Math.PI,r=v*.0102;
   return [r*Math.cos(ang),r*.88*Math.sin(ang),.001*(1-v*v),irisTint.clone().multiplyScalar((.8+rand()*.45)*(v>.84?.3:1))]
  },new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.56}));
  orb(gaze,0,0,.001,.0052,.0055,.0012,'#090810');
  orb(gaze,-.003,.003,.002,.0019,.0015,.0008,'!#fff4d6');orb(gaze,.004,-.002,.0017,.0009,.0007,.00045,'!#abaca0');
  pupils.push(gaze);lids.push(eye);
  for(const h of [-1,1]){
   const pts=[],crease=[];
   for(let j=-12;j<=12;j++){
    const k=j/12,x=s*.047+k*.026,y=.016+h*(1-k*k)**.78*(h>0?.0103:.0085)+k*s*.0015;
    pts.push([x,y,Math.max(surface(x,y)+.0006,socket.position.z-s*.0075*k+.003*(1-k*k))]);
    const cy=y+h*.005;
    crease.push([x,cy,surface(x,cy)+.0005])
   }
   strand(pts,h===1?(june?.0017:.00135):.00085,h===1?hair:'#864936');
   strand(crease,.00065,'#'+baseColor.clone().multiplyScalar(h===1?.59:.78).getHexString());
   grid(head,30,5,(u,v)=>{
    const [dx,dy,z]=almond(u,h===1?1:0),x=s*.047+dx,y=.016+dy+s*dx*.056+h*v*.011;
    const c=baseColor.clone().multiplyScalar((h===1?.78:.91)+v*.09);
    return [x,y,lerp(socket.position.z-s*dx*.288+z,surface(x,y)-.0007,v),c]
   },new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide}))
  }
  const brow=group(head,s*.048,.05,0);brows.push(brow);
  grid(brow,32,4,(u,v)=>{
   const x=s*(.019+u*.069),y=.04+Math.sin(u*2.95)*.008-u*u*.005+(v-.5)*(.0085-u*.005)*(june?.78:1);
   return [x-s*.048,y-.05,surface(x,y)+.0028]
  },new T.MeshStandardMaterial({color:'#'+beardColor.clone().multiplyScalar(.52).getHexString(),side:T.DoubleSide,roughness:.94}));
 }
 const lipColor=baseColor.clone().lerp(new T.Color(june?'#862936':'#77352c'),june?.66:.44);
 const lips=[];
 for(let dir of [1,-1]){
  const part=grid(head,40,8,(u,v)=>{
   const t=u*2-1,x=t*.041,r=1-t*t,y=-.067+.003*t*t+dir*v*r*(dir===1?.007+.004*Math.sin(Math.abs(t)*5):.011);
   return [x,y,surface(x,y)+.0017+.005*r*Math.sin(v*2.65+.4)]
  },new T.MeshStandardMaterial({color:lipColor.clone().multiplyScalar(dir>0?.82:1.05),roughness:.54,side:T.DoubleSide}));lips.push(part)
 }
 const mouth=orb(head,0,-.067,.129,.034,.003,.004,'#291117'),teeth=orb(head,0,-.068,.133,.024,.002,.002,'#d4bfa4');
 const scalp=grid(head,85,30,(u,v)=>{
  const phi=(u-.5)*Math.PI*2,z=Math.cos(phi),line=.099-.147*smooth((.96-z)/1.46)+.004*Math.sin(7*phi)*Math.max(0,z);
  const y=lerp(line,.195,Math.sin(v*1.5707963));
  const [w,d,b]=profileAt(y),swell=a.cut===0?.004:.009;
  return [(w+swell*(1-v))*Math.sin(phi),y+swell*v,b+(d+swell*(1-v))*z,new T.Color(hair).multiplyScalar(.48+rand()*.34)]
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
   const r=.124*f*Math.cos(ang);
   const y=.098+.121*Math.sin(ang)-(1-co)*.034*(1-v)+texture;
   const col=beardColor.clone().multiplyScalar(.72+texture*28+rand()*.25);
   return [si*r+.018*Math.sin(ang),y,co*r*1.14-.01,col]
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
    strand([[x,.106,.134*d],[x-.013,.137+.016*d,.129*d],[x+.021,.216-(1-d)*.113,.048*d],[x+.036,.188-(1-d)*.073,-.06]],.0024+rand()*.0025,'#'+beardColor.clone().multiplyScalar(.62+rand()*.4).getHexString())
   }
  }
 }
 if(a.beard){
  const verts=[],cols=[];
  for(let j=0;j<3300;j++){
   const x=(rand()-.5)*.214,y=-.131+.115*rand(),ax=Math.abs(x);
   if(ax>profileAt(y)[0]||y>-.075+.067*smooth((ax-.032)/.078)&&!(ax<.036&&y>-.059&&y<-.05)||ax<.041&&y>-.079&&y<-.058)continue;
   const z=surface(x,y)+.0018,l=(a.beard===2?.006:.0025)*(.5+rand()*.75);
   const tint=beardColor.clone().multiplyScalar(.35+rand()*.46);
   verts.push(x,y,z,x*.994,y-l,z+.0012);for(let k=0;k<2;k++)cols.push(tint.r,tint.g,tint.b)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));head.add(new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:a.beard===2?.65:.24})))
 }
 if(june&&radio){
  mesh(head,new T.TorusGeometry(.161,.012,10,40,Math.PI),dark,0,.067,0);
  for(let s of [-1,1]){
   box(head,s*.163,.042,0,.022,.102,.023,trim);
   for(let j=0;j<3;j++)orb(head,s*(.14+j*.019),-.007,0,.024,.066-j*.008,.06-j*.006,[dark,trim,dark][j]);
   box(head,s*.201,-.003,0,.003,.023,.008,cyan)
  }
 }
 return (t,u,talking,energy,mood,sign,bright)=>{
  const blink=smooth(Math.abs(((t+(june?1.7:0))%3.95)-1.45)/.107);
  lids.forEach((g,i)=>{g.scale.y=.03+.97*blink;pupils[i].position.x=sign*(.0035+.0014*Math.sin(Math.floor(t*1.25)*7));brows[i].position.y=.05+(talking?.003*Math.sin(5*u+i):0)+.0018*mood});
  const v=talking?Math.min(1,energy)*(1-.37*bright):0;
  const pursed=1+.043*mood-.25*v*(1-bright);lips.forEach(l=>l.scale.x=pursed);mouth.scale.x=.034*pursed;teeth.scale.x=.023*pursed;
  face.morphTargetInfluences[0]=v;lips[0].position.y=.002*v;lips[1].position.y=-.012*v;
  mouth.scale.y=.0015+.008*v;mouth.position.y=-.067-.005*v;teeth.visible=v>.27||bright>.42&&v>.13;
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
