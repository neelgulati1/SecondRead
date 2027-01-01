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
  // Intersect a moving runner with the defender's reachable disc. Reserve
  // some time for acceleration and turning, especially on a lateral chase.
  const avx=a.vx??a.v??0,avz=a.vz??a.w??0;
  const speed=Math.max(1,pace*(1+.115*(a.ath||0)));
  const towards=(avx*dx+avz*dz)/Math.max(range,.1);
  const delay=clamp((speed-towards)/49,0,.21)*smooth(clamp((range-.85)/1.9,0,1));
  const radius=.76-delay*speed;
  const A=speed*speed-vx*vx-vz*vz,B=radius*speed-dx*vx-dz*vz,C=range*range-radius*radius;
  const disc=B*B+A*C,den=disc>=0?B+Math.sqrt(disc):0;
  const cap=horizon*(1+.37*smooth(clamp((range-2)/5,0,1)));
  const t=range<.81?0:den>.001?clamp(C/den,0,cap):cap;
  const lead=t*clamp(.973+.049*(a.tech||0),.9,1.025);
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
   const wind=releaseTime59(th.T,th.mode),air=th.T-wind;
   const crossing=-Math.log1p(u*Math.expm1(-air*flightDrag))/flightDrag;
   const [bx,by,bz]=passArc(crossing/air,x+dx,z+dz,th.dist/YD,x,z,th.mode,air);
   const look=Math.min(.36,wind+crossing);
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
   if(r.move114?.resetUntil>m.t&&r.move114.slot===i-6)continue;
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
 // Re-index ring meshes only; never simplify facial, decal or articulated seams.
 const cache=new WeakMap();
 function lower(g){
  if(cache.has(g))return cache.get(g);
  const uv=g.attributes.uv;
  if(!uv||!g.index||g.type!=='BufferGeometry'||uv.count<62)return g;
  let n=1;while(n<uv.count&&uv.getY(n)===uv.getY(0))n++;
  const rows=uv.count/n;
  if(n<12||rows%1||g.index.count!==(n-1)*(rows-1)*6)return g;
  const index=[],across=n>29?3:2;
  for(let j=0;j<rows-1;){
   const next=Math.min(rows-1,j+(rows>14?2:1));
   for(let i=0;i<n-1;i+=across){
    const end=Math.min(i+across,n-1),a=j*n,b=next*n;
    index.push(a+i,b+i,b+end,a+i,b+end,a+end)
   }
   j=next
  }
  const mesh=new THREE.BufferGeometry();
  for(const [k,v] of Object.entries(g.attributes))mesh.setAttribute(k,v);
  mesh.setIndex(index);cache.set(g,mesh);return mesh
 }
 const pools=new Map(),hidden=[],skipped=[],frustum=new THREE.Frustum();
 const matrix=new THREE.Matrix4(),bounds=new THREE.Sphere(new THREE.Vector3(),2.2);
 const cloth=new THREE.MeshPhongMaterial({shininess:6,specular:0x131619});
 const shell=new THREE.MeshPhongMaterial({shininess:52,specular:0x393f47});
 const eye=new THREE.MeshPhongMaterial({shininess:32,specular:0x54657a});
 const smallBall=new THREE.SphereGeometry(1,8,5);
 const tone=new THREE.Color();
 // Geometry and material references remain valid when a player changes kit.
 // Combine rigid pieces per joint and material on the close-up quarterback.
 // Keep the customizable face, beard, visor and decals independent.
 const solid109=[];
 let joined109=false;
 function stitch(root,materials,detail=false){
  const joints=[];
  root.traverse(o=>{if(o.isGroup)joints.push(o)});
  for(const joint of joints){
   const buckets=new Map();
   for(const o of joint.children){
    if(detail===true&&(!o.isMesh||o.userData.close61||o.userData.digits86||o.material.transparent||!(o.geometry===cube||o.geometry===sphere&&o.scale.x<.09||o.geometry.type==='TubeGeometry')))continue;
    if(!o.isMesh||!materials.includes(o.material)||o.children.length||!o.visible)continue;
    if(detail===2&&(o.material.transparent||o.userData.trim108||o.userData.close61||o.userData.digits86||o.geometry===cube||o.geometry===sphere&&o.scale.x<.09||o.geometry.type==='TubeGeometry'||o.material.alphaTest))continue;
    const key=detail?o.material.id*2+Number(o.castShadow):o.material;
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(o)
   }
   for(const list of buckets.values()){
    const mat=list[0].material;
    if(list.length<2)continue;
    const pos=[],norm=[],uv=[],idx=[];
    for(const o of list){
     o.updateMatrix();
     const geo=o.geometry.clone().applyMatrix4(o.matrix),a=geo.attributes,n=pos.length/3;
     pos.push(...a.position.array);norm.push(...a.normal.array);uv.push(...a.uv.array);
     if(geo.index)for(const i of geo.index.array)idx.push(i+n);
     else for(let i=0;i<a.position.count;i++)idx.push(i+n);
     if(detail!==2)joint.remove(o)
    }
    const merged=new THREE.BufferGeometry();
    for(const [key,array,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2]])merged.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
    merged.setIndex(idx);const mesh=new THREE.Mesh(merged,mat);
    mesh.castShadow=detail?list[0].castShadow:!mat.transparent;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;
    if(detail===2){
     mesh.visible=false;mesh.updateMatrixWorld=rigidWorld;solid109.push({mesh,list})
    }else if(detail)mesh.userData.trim108=true;
    joint.add(mesh)
   }
  }
 }
 // Leaves are rigidly attached to the animated joints. Hidden details
 // do not need a matrix product until the camera brings them back.
 function rigidWorld(){
  if(this.visible)this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)
 }
 // Full-resolution pools preserve original kit shaders, textures and topology.
 // Geometry and finish are shared only among teammates. Never batch a faded
 // lineman: transparent pass protection needs back-to-front sorting.
 const full78=new Map(),active78=[];
 function collect78(g,white,black,label,visor,jersey){
  const list=g.userData.full78=[];
  const side=jersey.transparent?'line':people.length<5||people.length>=12&&people.length<17?'off':'def';
  g.traverse(o=>{
   if(!o.isMesh||o.children.length||o.userData.digits86||o.userData.close61)return;
   const m=o.material;
   if(m===label||m===visor||m.alphaTest||!m.isMeshPhongMaterial)return;
   // Shared kit cloth and skin only. Decals, portraits, visors and
   // individual nameplates continue through their original materials.
   if(m.map&&m!==white&&m!==jersey&&m.shininess!==18)return;
   const key=[side,m.map?.id??-1,m.map?m.color.getHex():0,o.castShadow,o.geometry.id,m===white?'white':m===black?'black':m.shininess,m.shininess===14?m.color.getHex():0].join('/');
   let slot=full78.get(key);
   if(!slot){slot={first:null,mesh:null,count:0};full78.set(key,slot)}
   if(!slot.mesh&&(m.map||slot.seen94)){
    // Allocate outside gameplay so a new camera angle does not allocate
    // buffers (or consume the play's random sequence).
    const b=slot.mesh=new THREE.InstancedMesh(o.geometry,m,m.map?64:128);
    b.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    b.visible=false;b.frustumCulled=false;b.receiveShadow=o.receiveShadow;
    b.castShadow=o.castShadow;scene.add(b)
   }
   slot.seen94=true;list.push({o,slot})
  })
 }
 function submit78(g){
  for(const {o,slot} of g.userData.full78){
   if(!o.visible||!o.parent.visible||o.material.opacity!==1||!frustum.intersectsObject(o))continue;
   if(!slot.count){active78.push(slot);slot.first=o;slot.count=1;continue}
   const a=slot.first;
   if(a.material.map!==o.material.map||!a.material.color.equals(o.material.color)||slot.count>=(o.material.map?64:128))continue;
   const mesh=slot.mesh;
   if(!mesh)continue;
   if(slot.count===1){
    mesh.material=a.material;mesh.setMatrixAt(0,a.matrixWorld);
    mesh.visible=true;a.visible=false;hidden.push(a)
   }
   mesh.setMatrixAt(slot.count++,o.matrixWorld);o.visible=false;hidden.push(o)
  }
 }
 function prepare(g,lid,visor,label,jersey,black,white){
  const u=g.userData,parts=[];
  // Instancing already evaluated this rig's world transforms for this draw.
  const updateWorld=g.updateMatrixWorld;
  g.updateMatrixWorld=function(force){
   if(!u.batched60&&this.visible)return updateWorld.call(this,force)
  };
  const top=u.spine.children.find(o=>o.material===label);
  if(top)u.top59={top,full:top.geometry,low:lower(top.geometry)};
  g.traverse(o=>{
   // Uniform meshes are fixed to articulated joints. Only joints move.
   if(o.isMesh){o.updateMatrix();o.matrixAutoUpdate=false;if(!o.children.length)o.updateMatrixWorld=rigidWorld}
   if(!o.isMesh||o.userData.trim108||o.userData.digits86||o.userData.close61||o.material===label||o.material.transparent||o.material.alphaTest)return;
   const m=o.material,geometry=o.geometry,s=geometry===sphere;
   const tiny=geometry===cube||geometry.type==='TubeGeometry'||s&&o.scale.x<.088;
   if(tiny)return;
   const minor=o.parent===u.head&&m!==lid&&m!==visor&&s&&o.scale.x<.11||
    !s&&geometry.attributes.position.count<=40&&m!==lid&&m!==visor&&m!==black;
   const geo=s?smallBall:lower(geometry);
   const type=m===lid?shell:m===visor?eye:cloth;
   let pool=pools.get(geo);
   if(!pool){
    const batch=new THREE.InstancedMesh(geo,type,s?520:110);
    // Three allocates the color array using the current instance count.
    // Initialize at capacity before resetting the active draw count.
    batch.setColorAt(0,tone);batch.instanceColor.setUsage(THREE.DynamicDrawUsage);
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    batch.frustumCulled=false;batch.visible=false;batch.count=0;
    scene.add(batch);pool={batch,limit:s?520:110};pools.set(geo,pool)
   }
   parts.push({o,pool,minor,m,shade:m===visor?.14:m===white?.89:m===jersey?.94:.97})
  });
  collect78(g,white,black,label,visor,jersey);
  u.batchParts=parts
 }
 // Project the heel and toe of each cleat separately. A planted foot stays
 // on the turf through knee flexion, without suppressing a sprint's flight phase.
 const patches=[new Map(),new Map()];
 function insignia(g){
  const pair=g.userData.patches;if(!pair)return;
  for(let side=0;side<pair.length;side++){
   const o=pair[side];if(!o.visible)continue;
   const pool=patches[side];let mesh=pool.get(o.material);
   if(!mesh){
    mesh=new THREE.InstancedMesh(o.geometry,o.material,22);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.visible=false;mesh.count=0;
    pool.set(o.material,mesh);scene.add(mesh)
   }
   mesh.setMatrixAt(mesh.count++,o.matrixWorld);mesh.visible=true;
   o.visible=false;hidden.push(o)
  }
 }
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
  try{renderFormation(cam)}finally{marks.visible=false}
 }
 // The name panel is a standalone draw. Never hide the rest of the
 // body until *both* transforms and instance colours work on this GPU.
 // Check again on a restored context, never read pixels in the play loop.
 let batchReady=false;
 function verifyKit(){
  batchReady=false;
  if(!renderer.capabilities.isWebGL2&&!renderer.extensions.has('ANGLE_instanced_arrays'))return;
  const target=new THREE.WebGLRenderTarget(8,4),previous=renderer.getRenderTarget();
  const test=new THREE.Scene(),lens=new THREE.OrthographicCamera(-2,2,1,-1,.1,6);
  const pair=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.5,.2),cloth.clone(),2);
  const pixels=new Uint8Array(128);
  try{
   test.background=new THREE.Color(0);
   lens.position.z=3;
   pair.frustumCulled=false;
   pair.setMatrixAt(0,matrix.makeTranslation(-1,0,0));
   pair.setMatrixAt(1,matrix.makeTranslation(1,0,0));
   pair.setColorAt(0,tone.setHex(0xff0000));pair.setColorAt(1,tone.setHex(0x00ff00));
   test.add(new THREE.AmbientLight(0xffffff,3),pair);
   renderer.setRenderTarget(target);renderer.render(test,lens);
   renderer.readRenderTargetPixels(target,0,0,8,4,pixels);
   const a=(8+2)*4,b=(8+6)*4;
   batchReady=pixels[a]>pixels[a+1]+32&&pixels[b+1]>pixels[b]+32
  }catch(e){console.warn('Using separate player meshes',e)}
  finally{
   renderer.setRenderTarget(previous);target.dispose();pair.dispose();
   pair.geometry.dispose();pair.material.dispose()
  }
 }
 function renderFormation(cam){
  const detail=settings.visual57||'auto';
  if(joined109!==(detail==='quality')){
   joined109=detail==='quality';
   for(const {mesh,list} of solid109){
    mesh.visible=joined109;
    for(const child of list)child.visible=!joined109
   }
  }
  if(!batchReady||detail==='quality'||detail==='direct')return renderer.render(scene,cam);
  const cutoff=detail==='speed'?5:frameCost>.031?7.8:9.8;
  cam.updateMatrixWorld();matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  frustum.setFromProjectionMatrix(matrix);
  try{
   for(const g of people){
    if(!g.visible||!g.userData.batchParts||g===qbFigure||g.rotation.x>1)continue;
    bounds.center.copy(g.position);bounds.center.y+=1;
    if(!frustum.intersectsSphere(bounds)){g.visible=false;skipped.push(g);continue}
    const d=g.position.distanceToSquared(cam.position);
    const near=d<cutoff*cutoff;
    if(near){
     g.updateMatrixWorld(true);g.userData.batched60=true;
     submit78(g);continue
    }
    const kit=g.userData.top59;if(kit)kit.top.geometry=kit.low;
    g.updateMatrixWorld(true);g.userData.batched60=true;insignia(g);
    if(!g.userData.batchParts.length)submit78(g);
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
   for(const slot of active78)if(slot.count>1){
    slot.mesh.count=slot.count;slot.mesh.instanceMatrix.needsUpdate=true
   }
   for(const pool of patches)for(const mesh of pool.values())if(mesh.count)mesh.instanceMatrix.needsUpdate=true;
   for(const {batch:b} of pools.values()){
    if(!b.count)continue;
    b.visible=true;b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true
   }
   renderer.render(scene,cam)
  }finally{
   for(const {batch:b} of pools.values()){b.visible=false;b.count=0}
   for(const pool of patches)for(const mesh of pool.values()){mesh.visible=false;mesh.count=0}
   for(const slot of active78){if(slot.mesh)slot.mesh.visible=false;slot.count=0}
   active78.length=0;
   for(const o of hidden)o.visible=true;
   for(const g of people){g.userData.batched60=false;const k=g.userData.top59;if(k)k.top.geometry=k.full}
   for(const g of skipped)g.visible=true;
   hidden.length=skipped.length=0
  }
 }
 return {prepare,draw,plantFeet,renderFormation,stitch,verifyKit,get batched(){return batchReady}}
})();
