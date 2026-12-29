// Original sideline surface and crowd artwork. Generated once at startup.
function apron76(){
 const tex=paintMap(256,3072,(c,w,h)=>{
  const r=rng(63176);
  c.scale(w/8.4,h/120);
  const base=c.createLinearGradient(0,0,8.4,0);
  for(const [u,t] of [[0,'#4d7056'],[.19,'#405e48'],[.2,'#424f57'],[.53,'#303b44'],[.86,'#262f36'],[1,'#0f1a25']])base.addColorStop(u,t);
  c.fillStyle=base;c.fillRect(0,0,8.4,120);
  c.fillStyle='#edece0';c.fillRect(0,0,1.05,120);
  c.fillStyle='#cfd7cc';c.fillRect(1.64,0,.06,120);
  for(let y=0;y<120;y+=2){
   c.fillRect(2.8,y,.08,1.22);
   if(y%10===0)c.fillRect(1.7,y,1.1,.09)
  }
  for(let y=0;y<120;y+=5){
   c.fillStyle='#00000036';c.fillRect(2.9,y,5.5,.044);
   c.fillStyle='#ffffff19';c.fillRect(2.9,y+.05,5.5,.035)
  }
  for(let y of [41,60,79]){
   const shadow=c.createLinearGradient(3,0,6.6,0);
   shadow.addColorStop(0,'#00000000');shadow.addColorStop(.37,'#060b15ad');shadow.addColorStop(1,'#00000000');
   c.fillStyle=shadow;c.fillRect(3,y-4.45,3.6,8.9)
  }
  for(let i=0;i<8600;i++){
   c.fillStyle=i%2?'#00000013':'#ffffff12';c.fillRect(r()*8.4,r()*120,.04+r()*.095,.04+r()*.18)
  }
 });
 for(let side of [-1,1]){
  const geo=new THREE.PlaneGeometry(8.4,120);
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex}));
  mesh.rotation.x=-Math.PI/2;mesh.rotation.z=side===1?0:Math.PI;
  mesh.position.set(side*30.7,.017,0);bowl.add(mesh)
 }
}
function paintCrowd76(c){
 const skins=['#8e5031','#e5a278','#633521','#bc7955','#d29566','#713b27','#eeaf82','#a3623f'];
 const hair=['#231d19','#433127','#2b211c','#171418','#785234','#b68b60'];
 for(let row=0;row<16;row++)for(let pose=0;pose<8;pose++){
  const r=rng(1357+row*199),lift=pose/7,skin=skins[row%8],cap=row%4<2;
  c.save();c.translate(32+64*pose,row*64);c.scale(.85+r()*.23,1);
  const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()};
  const stroke=(points,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.beginPath();for(const p of points)c.lineTo(...p);c.stroke()};
  const light=(x,y,w,h)=>{const g=c.createLinearGradient(x,y,w,h);g.addColorStop(0,'#ffffff38');g.addColorStop(.32,'#140e0c08');g.addColorStop(1,'#09080ee0');return g};
  const green=(v)=>'rgb(0,'+v+',0)';
  const cloth=c.createLinearGradient(-13,0,13,0);
  [109,238,206,174,84].forEach((v,i)=>cloth.addColorStop(i*.25,green(v)));
  const hx=(r()-.5)*6,hy=22+r()*3,shade=hair[row%6];
  // Seated poses show the lap, bent knees and seat back. The sleeve and
  // elbow paths open out from the same shoulders as the section rises.
  c.fillStyle='#24364a';c.beginPath();c.roundRect(-17,43,34,24,4);c.fill();
  for(const d of [-1,1])stroke([[d*6,49],[d*(10-3*lift),56],[d*9,65]],row%3?'#252936':'#526579',11);
  if(row%5===0||row===6)oval(hx,29,9,12,shade);
  for(const d of [-1,1]){
   const raise=lift*(d<0&&row%3===1?.44:1);
   const a=[d*10,36],b=[d*(14+7*raise),46-24*raise],p=[d*((row%2?4:9)+16*raise+2*r()),(row%2?48:53)-41*raise];
   stroke([a,b,p],'#1c1510',6.9);
   stroke([a,b,p],skin,5.4);stroke([a,b],green(165+33*d),8);
   if(row%3===0)stroke([b,p],green(136),5.8);
   oval(...p,3.2,3.9,skin)
  }
  c.fillStyle=cloth;c.beginPath();c.roundRect(-13,31,26,23+lift*7,6);c.fill();
  stroke([[-8,33],[0,38],[8,33]],'#ece5cd',2);
  if(row%4!==2){
   c.fillStyle='#dddcd4';c.font='900 13px Arial';c.textAlign='center';c.fillText(String((row*19+13)%99),0,52,21)
  }else{stroke([[-10,43],[10,43]],'#e3e0d9',2);stroke([[-10,47],[10,47]],'#e3e0d9',1)}
  stroke([[-10,58],[-3,56],[6,57]],'#00160064',1.5);
  oval(hx,hy,7,9,skin);oval(hx,hy,7.1,9,light(hx-6,hy-6,hx+6,hy+5));
  for(let j of [-1,1])stroke([[hx+2*j,hy-.4],[hx+4*j,hy-.9]],'#31201c',1.1);
  oval(hx,hy+4,1.7,.52+1.47*lift,'#371c15');
  if(row%5===3)stroke([[hx-5,hy+3],[hx-3,hy+7],[hx+3,hy+7],[hx+5,hy+3]],shade,2);
  if(row%4===2)stroke([[hx-5,hy],[hx+5,hy]],'#191e23',2.7);
  if(row!==11){
   c.fillStyle=cap?green(157):shade;c.beginPath();c.arc(hx,hy-3,7.6,Math.PI,2*Math.PI);c.fill();
   if(cap)stroke([[hx-8,hy-3],[hx+7,hy-3]],row%3?'#ddd9cb':'#111923',2.2);
   else oval(hx-5,hy-5,3.2,3.9,shade)
  }
  if((row===2||row===12)&&pose>5)stroke([[-21,6],[21,6]],'#efece2',5);
  c.restore()
 }
}
// Attendance is cosmetic. Only read the recruiting record the career has already saved.
function crowdStage76(m){
 const c=m?.season&&season?.career;
 if(!c||c.level==='pro')return {fill:1,label:''};
 const prep=c.level==='prep',file=c.recruit;
 const report=prep?file?.trail?.at(-1):file?.signed;
 const stars=clamp(report?.stars||0,0,5),rank=report?.rank;
 return {fill:prep?.34+.065*stars:.83+.025*stars,
  label:prep?(rank&&stars?m.teams[0].code+'  QB RANK  '+rank:'PREP FOOTBALL'):'CAMPUS FOOTBALL'}
}
// A single static mesh carries all 18 folding distance boards.
function distanceBoards76(){
 const map=paintMap(640,96,c=>{
  for(let j=0;j<5;j++){
   const x=128*j;
   c.fillStyle='#161d22';c.fillRect(x,0,128,96);
   c.fillStyle='#fc822a';c.fillRect(x+4,5,120,85);
   c.fillStyle='#251d1b';c.textAlign='center';c.font='900 82px Arial';
   c.fillText(String((j+1)*10),x+64,77,105)
  }
 });
 const verts=[],uv=[];
 for(let s of [-1,1])for(let z=-40;z<=40;z+=10){
  const j=4-Math.abs(z)/10,u=(j+.02)/5,v=(j+.98)/5;
  const a=z-.53*s,b=z+.53*s;
  const p=[28.24*s,.026,a],q=[28.24*s,.026,b],r=[28.55*s,.687,b],t=[28.55*s,.687,a];
  verts.push(...p,...q,...r,...r,...t,...p);
  uv.push(u,0,v,0,v,1,v,1,u,1,u,0)
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const boards=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide}));
 bowl.add(boards)
}
function paintStripes76(c){
 // Flecks at the end zones and inside the new numeral stencils.
 c.save();
 const r=rng(70761);
 for(let n=0;n<6200;n++){
  const goal=n<3100,x=goal?r()*530:(r()<.5?61:441)+r()*28;
  const y=goal?(r()<.5?0:1100)+r()*100:(2+Math.floor(9*r()))*100+r()*38-19;
  c.fillStyle=n%2?'#1b392931':'#76856528';c.fillRect(x,y,.54,.85)
 }
 c.restore()
}
