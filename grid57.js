// Yard/second units. These helpers are shared by local play and the online host.
const Gridiron=(()=>{
 // Limit lateral traction separately from braking. Hard cuts carry speed
 // past the plant foot but never accelerate a player above the target pace.
 function accelerate(a,x,z,dt,response,effort,units){
  const dx=x-a.vx,dz=z-a.vz,delta=Math.hypot(dx,dz);
  if(delta<1e-7||dt<=0)return;
  const raw=Math.hypot(a.vx,a.vz),speed=raw/units;
  const forward=raw>1e-5?(a.vx*dx+a.vz*dz)/(raw*delta):1;
  const cross=Math.sqrt(Math.max(0,1-forward*forward));
  const grip=footing(),mass=inertia(a);
  const burst=(1+.09*(a.ath||0))*grip*effort*units/mass;
  const drive=forward<0?35:25,side=lerp(31,16.8,smooth((speed-2)/8))*Math.sqrt(grip);
  const traction=burst/Math.hypot(forward/drive,cross/side);
  const ratio=Math.min(-Math.expm1(-response*dt),traction*dt/delta);
  a.vx+=dx*ratio;a.vz+=dz*ratio
 }
 // Time to an intercept, using a finite horizon so cuts can still beat pursuit.
 function pursue(a,c,vx,vz,pace,horizon){
  const dx=c.x-a.x,dz=c.z-a.z,range=Math.hypot(dx,dz);
  const closing=pace-(dx*vx+dz*vz)/Math.max(range,.1);
  const t=clamp((range-.78)/Math.max(2.2,closing),0,horizon);
  const lead=t*(.84+.12*clamp((a.tech||0)+.5,0,1));
  return {x:clamp(c.x+vx*lead,-26,26),z:c.z+vz*lead}
 }
 function through(a,b,c){
  const dx=c.x-a.x,dz=c.z-a.z,len=dx*dx+dz*dz;
  if(len<.01)return false;
  const t=((b.x-a.x)*dx+(b.z-a.z)*dz)/len;
  return t>.06&&t<.98&&Math.hypot(b.x-a.x-t*dx,b.z-a.z-t*dz)<.69
 }
 // A quarterback checks the underneath passing lane, not just the catch point.
 function risk(th,unit){
  const x=wx(th.qb[0])+.5,z=wz(th.qb[1])-.15;
  const dx=wx(th.x)-x,dz=wz(th.y)-z,d2=dx*dx+dz*dz;
  if(d2<8)return 0;
  let danger=0;
  for(const a of unit){
   const u=clamp(((a.x-x)*dx+(a.z-z)*dz)/d2,0,1);
   if(u<.16||u>.91||u*th.T<.16)continue;
   const [bx,by,bz]=inAir(th,u);
   const look=Math.min(.36,u*th.T);
   const lateral=Math.hypot(bx-a.x-a.vx*look,bz-a.z-a.vz*look);
   danger=Math.max(danger,smooth((2.1-lateral)/1.65)*smooth((3.12-by)/.8))
  }
  return danger
 }
 function targetHeight(power,distance){
  return lerp(2.16,1.69,velocity(power))+.13*smooth((distance-16)/25)
 }
 function wind(seed){
  const sky=fieldWeather().sky;
  return (((seed>>>4)%15)-7)*(sky==='Rain'?.65:sky==='Snow'?.52:.24)
 }
 // Solve the same drag equation at the reticle and during flight.
 function flight(u,x,z,d,qx,qz,power,time,seed){
  if(time<=0)return [x,targetHeight(power,d),z];
  u=clamp(u,0,1);
  const f=airFraction(u,time),rise=(f-u)*time;
  const drift=wind(seed)*rise;
  const h=lerp(FLY_Y0,targetHeight(power,d),f)+gravity*rise/flightDrag;
  return [lerp(qx,x,f)-drift,h,lerp(qz,z,f)]
 }
 // Online blocking assignments persist until a defender earns a free shoulder.
 function assignments(m){
  const marks=new Map(),taken=new Set(),a=m.a,c=m.play.C;
  const gapX=c.dir*clamp(c.width*.115,.88,5.5);
  const pairs=[];
  for(let j=11;j<22;j++)for(let i=6;i<=10;i++){
   const b=a[i],r=a[j],d=Math.hypot(b.x-r.x,b.z-r.z);
   if(r.z>b.z+.42||d>6.4)continue;
   pairs.push([d+(j<18?1.12:0)+(b.assignment===j?-1.13:0),i,j])
  }
  for(const [,i,j] of pairs.sort((a,b)=>a[0]-b[0])){
   if(marks.has(i)||taken.has(j))continue;
   marks.set(i,j);taken.add(j)
  }
  for(let i=6;i<=10;i++){
   const b=a[i],j=marks.get(i);
   if(b.assignment!==j)b.battle=0;
   b.assignment=j;
   if(j===undefined)continue;
   const r=a[j],d=Math.hypot(b.x-r.x,b.z-r.z);
   const flank=Math.sign((i-8)*1.8-gapX)||-c.dir;
   b.aimX=r.x+flank*.16;b.aimZ=r.z+.29;
   b.flank=flank;
   if(d<1.36)marks.set(j,i)
  }
  return marks
 }
 function clash(a,b,i,j,h,block,carrier){
  let x=b.x-a.x,z=b.z-a.z;
  if(Math.abs(x)>1.26||Math.abs(z)>1.26)return false;
  const d=Math.hypot(x,z),ra=i>=6&&i<=10||i>=18?.59:.432,rb=j>=6&&j<=10||j>=18?.59:.432;
  const overlap=ra+rb+(block?.035:0)-d;
  if(overlap<=0)return false;
  if(d>.0001){x/=d;z/=d}else{x=(i+j)%2?1:-1;z=0}
  const wa=(i===carrier?.32:1)/((ra>.5?1.36:1)*(1+.1*(a.force||0)));
  const wb=(j===carrier?.32:1)/((rb>.5?1.36:1)*(1+.1*(b.force||0)));
  const share=wa/(wa+wb);
  a.x-=x*overlap*share;a.z-=z*overlap*share;
  b.x+=x*overlap*(1-share);b.z+=z*overlap*(1-share);
  const closing=(a.v-b.v)*x+(a.w-b.w)*z;
  if(closing>0){
   a.v-=x*closing*share;a.w-=z*closing*share;
   b.v+=x*closing*(1-share);b.w+=z*closing*(1-share)
  }
  if(block&&a.assignment===j){
   a.battle=(a.battle||0)+h;
   const advantage=clamp((a.force||0)-(b.force||0),-1,1);
   const push=(1.3+.48*advantage)*smooth((1.61-a.battle)/.88);
   const side=a.flank||Math.sign(b.x-a.x)||1;
   b.v+=side*h*(push*4+smooth((a.battle-.5)/.76)*3);
   b.w-=h*push*3.8
  }
  return true
 }
 return {accelerate,pursue,through,risk,targetHeight,flight,assignments,clash}
})();
// Keep the original close-up rigs. At playing distance the game can
// draw matching pads, shells and limbs for the whole formation together.
const FormationBatch=(()=>{
 const pools=new Map(),hidden=[],skipped=[],frustum=new THREE.Frustum();
 const matrix=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),2.2);
 const cloth=new THREE.MeshPhongMaterial({shininess:6,specular:0x131619});
 const shell=new THREE.MeshPhongMaterial({shininess:66,specular:0x8594a5});
 const eye=new THREE.MeshPhongMaterial({shininess:32,specular:0x54657a});
 const smallBall=new THREE.SphereGeometry(1,8,6);
 const tone=new THREE.Color();
 // Geometry and material references remain valid when a player changes kit.
 function prepare(g,lid,visor,label,jersey,black,white){
  const u=g.userData,parts=[];
  g.traverse(o=>{
   if(!o.isMesh||o.material===label||o.material.transparent||o.material.alphaTest)return;
   const m=o.material,geometry=o.geometry,s=geometry===sphere;
   const tiny=geometry===cube||geometry.type==='TubeGeometry'||s&&o.scale.x<.088;
   if(tiny)return;
   const minor=o.parent===u.head&&m!==lid&&m!==visor&&s&&o.scale.x<.11||
    !s&&geometry.attributes.position.count<=40&&m!==lid&&m!==visor&&m!==black;
   const geo=s?smallBall:geometry;
   const type=m===lid?shell:m===visor?eye:cloth;
   let pool=pools.get(geo);
   if(!pool){
    const batch=new THREE.InstancedMesh(geo,type,s?520:110);
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.frustumCulled=false;batch.visible=false;batch.count=0;
    scene.add(batch);pool={batch,limit:s?520:110};pools.set(geo,pool)
   }
   parts.push({o,pool,minor,m,shade:m===visor?.14:m===white?.89:m===jersey?.94:.97})
  });
  u.batchParts=parts
 }
 // Project the heel and toe of each cleat separately. A planted foot stays
 // on the turf through knee flexion, without suppressing a sprint's flight phase.
 const sole=new THREE.Vector3(),stamp=new THREE.Matrix4();
 function plantFeet(g,speed,line){
  if(speed>5&&!line)return;
  let floor=Infinity;
  for(const key of ['bootl','bootr']){
   const shoe=g.userData[key];shoe.updateWorldMatrix(true,false);
   const e=shoe.matrixWorld.elements;
   floor=Math.min(floor,e[13]-.095*e[5]+Math.min(.052*e[9],-.19*e[9]))
  }
  g.position.y-=clamp(floor-.012,-.1,.22)*(line?1:1-smooth(clamp((speed-2.8)/2.2,0,1)))
 }
 let marks;
 function contact(){
  if(!marks){
   marks=new THREE.InstancedMesh(new THREE.PlaneGeometry(.48,.68).rotateX(-Math.PI/2),
     new THREE.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.94}),64);
   marks.frustumCulled=false;marks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(marks)
  }
  marks.count=0;
  for(const g of people){
   if(!g.visible||g.position.distanceToSquared(cam.position)>225)continue;
   for(const key of ['bootl','bootr']){
    const shoe=g.userData[key];if(!shoe||marks.count>=64)continue;
    shoe.updateWorldMatrix(true,false);
    sole.set(0,-.09,-.075).applyMatrix4(shoe.matrixWorld);
    const scale=clamp(1-sole.y*3,0,1);
    if(scale<.1)continue;
    stamp.makeRotationY(g.rotation.y);stamp.scale(sole.setScalar(scale));
    sole.set(0,-.09,-.075).applyMatrix4(shoe.matrixWorld);
    stamp.setPosition(sole.x,.047,sole.z);marks.setMatrixAt(marks.count++,stamp)
   }
  }
  marks.instanceMatrix.needsUpdate=true;marks.visible=true
 }
 function draw(){
  contact();
  try{renderFormation()}finally{marks.visible=false}
 }
 function renderFormation(){
  const detail=settings.visual57||'auto';
  if(detail==='quality')return renderer.render(scene,cam);
  const cutoff=detail==='speed'?5:frameCost>.031?7.8:10.8;
  cam.updateMatrixWorld();matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  frustum.setFromProjectionMatrix(matrix);
  try{
   for(const g of people){
    if(!g.visible||!g.userData.batchParts||g===qbFigure||g.rotation.x>1)continue;
    bounds.center.copy(g.position);bounds.center.y+=1;
    if(!frustum.intersectsSphere(bounds)){g.visible=false;skipped.push(g);continue}
    const d=g.position.distanceToSquared(cam.position);
    if(d<cutoff*cutoff)continue;
    g.updateMatrixWorld(true);
    for(const part of g.userData.batchParts){
     const {o,pool,minor,m,shade}=part;
     if(!o.visible||!o.parent.visible)continue;
     const b=pool.batch;if(b.count>=pool.limit)continue;
     o.visible=false;hidden.push(o);
     if(minor&&d>289)continue;
     b.setMatrixAt(b.count,o.matrixWorld);
     b.setColorAt(b.count,tone.copy(m.color).multiplyScalar(shade));b.count++
    }
   }
   for(const {batch:b} of pools.values()){
    if(!b.count)continue;
    b.visible=true;b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true
   }
   renderer.render(scene,cam)
  }finally{
   for(const {batch:b} of pools.values()){b.visible=false;b.count=0}
   for(const o of hidden)o.visible=true;
   for(const g of skipped)g.visible=true;
   hidden.length=skipped.length=0
  }
 }
 return {prepare,draw,plantFeet}
})();
