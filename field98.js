// The same sideline lighting, contact shadows and ball handling for both modes.
const FieldDetail=(()=>{
 let shadows,stamp,mat,tip,heel,atlas;
 const sunField={value:new THREE.Vector3(0,0,0)};
 const rain={value:0},fieldCenter={value:0};
 // Share the projected canopy across the grass and player uniforms.
 const roofGL='uniform vec3 pitchSun; uniform float fieldCenter; uniform float rain55;';
 const projection=`float canopy55(vec2 yard){
    float span=yard.x+.18*yard.y;
    float roof=smoothstep(pitchSun.x,pitchSun.x+1.7,span+1.6*sin(.32*yard.y+pitchSun.y));
    float truss=smoothstep(pitchSun.x-2.,pitchSun.x-1.,span)*(1.-smoothstep(.12,.32,abs(sin(.46*yard.y))));
    return pitchSun.z*max(roof,.44*truss);
 }`;
 function dress(g){
  g.traverse(m=>{
   if(!m.isMesh||!m.material.isMeshPhongMaterial||m.material.userData.roof55)return;
   m.material.userData.roof55=true;
   m.material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{pitchSun:sunField,fieldCenter,rain55:rain});
    shader.vertexShader='varying vec3 world55;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     #ifdef USE_INSTANCING
      world55=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
     #else
      world55=(modelMatrix*vec4(transformed,1.)).xyz;
     #endif`);
    shader.fragmentShader=roofGL+'varying vec3 world55;\n'+projection+'\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
     vec2 yard=vec2(world55.x,fieldCenter-world55.z);
     float shade55=canopy55(yard+vec2(.48,.56)*world55.y);
     float facing55=dot(normal,normalize(mat3(viewMatrix)*vec3(0.,1.,0.)));
     gl_FragColor.rgb*=mix(vec3(1.),vec3(.56,.71,.86),shade55)*(.76+.24*smoothstep(-.98,.12,facing55));
     // Low sky visibility under pads, inside elbows and below the chin.
     float edge59=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     float sheen59=edge59*edge59*edge59;
     gl_FragColor.rgb*=.73+.27*smoothstep(0.,.54,world55.y);
     gl_FragColor.rgb+=vec3(.055,.073,.095)*sheen59*smoothstep(-.6,.44,facing55);
     gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.85,.905,.97),.115*smoothstep(.76,1.22,max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b)));
     gl_FragColor.rgb+=rain55*vec3(.09,.11,.14)*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
     #include <fog_fragment>`)
   }
  })
 }
 function surface(t){
  if(t.material.userData.detail)return;
  t.material.userData.detail=true;
  // A tile of interleaved grass blades. Mipmaps filter the grain in wide shots.
  const random=rng(52041);
  atlas=paintMap(512,512,(c,w,h)=>{
   c.fillStyle='#808080';c.fillRect(0,0,w,h);
   for(let i=0;i<84000;i++){
    const x=random()*w,y=random()*h,k=Math.floor(58+random()*136);
    c.fillStyle='rgb('+k+','+k+','+k+')';
    c.fillRect(x,y,random()+.65,1+random()*3.1)
   }
  });
  atlas.wrapS=atlas.wrapT=THREE.RepeatWrapping;
  t.material.onBeforeCompile=shader=>{
   shader.uniforms.blade52={value:atlas};Object.assign(shader.uniforms,{pitchSun:sunField,rain55:rain,fieldCenter});
   shader.fragmentShader='uniform sampler2D blade52; \n'+roofGL+projection+'\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 yard=vec2(53.,120.)*(vUv-vec2(.5));
    vec2 uv=yard*.174;
    float blades=texture2D(blade52,uv).r-.50;
    float scuff=texture2D(blade52,vec2(uv.x*.17+uv.y*.036,uv.y*.096)).r-.50;
    float wear=1.-smoothstep(2.,14.,abs(yard.x));
    float grass52=smoothstep(.01,.09,diffuseColor.g-diffuseColor.r);
    diffuseColor.rgb*=1.+blades*.71+scuff*.23;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,.95,.89)+vec3(.008,.002,.001)*wear,grass52);
    // Alternating nap direction, with broken edges across the heavily
    // used middle of the field and less saturated paint in worn areas.
    // One light falloff across the sideline, independent of the camera.
    float edge98=smoothstep(16.,26.5,abs(yard.x));
    float flood98=1.-step(.01,pitchSun.z);
    diffuseColor.rgb*=1.-edge98*(.042+flood98*.088);
    diffuseColor.rgb+=vec3(.001,.006,.005)*flood98*(1.-edge98)*grass52;
    diffuseColor.rgb*=mix(vec3(1.),vec3(.54,.69,.84),canopy55(yard));
    float seams59=smoothstep(.38,.49,abs(fract(yard.x*.36+.065*scuff)-.5));
    float traffic59=wear*grass52*smoothstep(-.16,.19,scuff+blades*.29);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.32,.163),.135*traffic59);
    diffuseColor.rgb*=1.-(.013*seams59)*grass52;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.27,.59,.14))),grass52*.13);
    diffuseColor.rgb*=1.-.14*rain55-.09*wear*(1.-grass52)*max(0.,blades+scuff);
    diffuseColor.rgb+=vec3(.13,.16,.18)*rain55*max(0.,.5+scuff*2.)*smoothstep(.2,1.,abs(yard.y)*.04);
   `)
  };t.material.needsUpdate=true
 }
 function init(){
  const tex=paintMap(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,'#091725cc');g.addColorStop(.56,'#0917259a');g.addColorStop(1,'#09172500');
   c.fillStyle=g;c.fillRect(0,0,64,64)
  });
  const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);
  mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.39,depthWrite:false});
  shadows=new THREE.InstancedMesh(geo,mat,420);shadows.frustumCulled=false;shadows.renderOrder=-3;
  scene.add(shadows);stamp=new THREE.Object3D();tip=new THREE.Vector3();heel=new THREE.Vector3()
 }
 function place(x,z,w,h,angle){
  if(shadows.count>=420)return;
  stamp.position.set(x,.026,z);stamp.rotation.y=angle;stamp.scale.set(w,1,h);stamp.updateMatrix();
  shadows.setMatrixAt(shadows.count++,stamp.matrix)
 }
 let projection98=1;
 function segment(a,b,width){
  tip.setFromMatrixPosition(a.matrixWorld);heel.setFromMatrixPosition(b.matrixWorld);
  const x=tip.x+.48*tip.y*projection98,z=tip.z-.56*tip.y*projection98;
  const dx=heel.x+.48*heel.y*projection98-x,dz=heel.z-.56*heel.y*projection98-z;
  place(x+dx*.5,z+dz*.5,width,Math.hypot(dx,dz)+width*.72,Math.atan2(dx,dz))
 }
 // Solve both links in torso space so linemen brace against the pads.
 // Only update nearby engagements. Collision and possession stay in simulation space.
 const downAxis=new THREE.Vector3(0,-1,0),vA=new THREE.Vector3(),vB=new THREE.Vector3(),
  vC=new THREE.Vector3(),vD=new THREE.Vector3(),vE=new THREE.Vector3(),vF=new THREE.Vector3(),
  qArm=new THREE.Quaternion(),qFore=new THREE.Quaternion();
 function brace(g,i){
  if(i<12||i>20||S.ph==='pre'||S.ph==='res'||S.st||Math.abs(g.rotation.x)>.3||
     g.position.distanceToSquared(cam.position)>550)return;
  const u=g.userData;
  let target=null,best=1.48;
  const sn=Math.sin(g.rotation.y),cs=Math.cos(g.rotation.y);
  for(let j=i<17?17:12;j<(i<17?21:17);j++){
   const p=people[j];if(!p?.visible||Math.abs(p.rotation.x)>.35)continue;
   const x=g.position.x-p.position.x,z=g.position.z-p.position.z,d=Math.hypot(x,z);
   if(x*sn+z*cs<.36*d||d>=best)continue;
   target=p;best=d
  }
  if(!target)return;
  const press=smooth(clamp((1.48-best)/.62,0,1)),drive=press*Math.sin(u.ip*8.4+i);
  const spine=u.spine;
  spine.rotation.x-=.13*press+.041*drive;
  spine.rotation.y+=.086*drive;
  u.head.rotation.x+=.11*press;
  for(const side of [-1,1]){
   const k=side<0?'l':'r';
   u[k].rotation.z+=side*.08*press;
   u[k].rotation.x+=.084*press+.046*side*drive;
   u['k'+k].rotation.x-=.153*press+.078*side*drive
  }
  spine.updateWorldMatrix(true,false);
  target.userData.spine.updateWorldMatrix(true,false);
  vA.set(0,.47,0).applyMatrix4(target.userData.spine.matrixWorld);
  spine.worldToLocal(vA);
  for(const side of [-1,1]){
   const k=side<0?'l':'r',upper=u['a'+k],lower=u['f'+k];
   const start=upper.position;
   vB.copy(vA);vB.x+=side*(.176+.037*press);vB.y+=side*(.041+.058*drive);
   vC.copy(start).sub(vB);vC.y=0;
   vB.addScaledVector(vC.normalize(),.255+.043*side*drive);
   vD.copy(vB).sub(start);
   const d=vD.length();if(d>.75)continue;
   vD.normalize();
   const l=clamp(d,.135,.659),along=(l*l+.36*.36-.302*.302)/(2*l);
   vE.set(.56*side,-1,.1);
   vE.addScaledVector(vD,-vE.dot(vD)).normalize();
   vF.copy(vD).multiplyScalar(along).addScaledVector(vE,Math.sqrt(Math.max(0,.36*.36-along*along)));
   vB.copy(vD).multiplyScalar(l).sub(vF).normalize();
   qArm.setFromUnitVectors(downAxis,vF.normalize());
   qFore.copy(qArm).invert();vB.applyQuaternion(qFore);qFore.setFromUnitVectors(downAxis,vB);
   const w=1-smooth(clamp((d-.62)/.13,0,1));
   upper.quaternion.slerp(qArm,w);lower.quaternion.slerp(qFore,w)
  }
 }
 function render(){
  if(!turf)return;
  if(!shadows)init();
  surface(turf);shadows.count=0;
  const park=venue.homeID||0,wx=fieldWeather(),night=wx.night||wx.sky==='Night';
  projection98=renderer.shadowMap.enabled?1:night?.24:wx.sky==='Day'?1:.55;
  rain.value=wx.sky==='Rain'?1:0;fieldCenter.value=turf.position.z;
  sunField.value.set([17,20,8,18,10,14,15,12][park],park*2.1,night?0:wx.sky==='Day'?.87:.2);
  const simple=settings.visual57==='speed'||frameCost>.033;
  mat.opacity=renderer.shadowMap.enabled?.11:night?.21:venue.slow?.34:.395;
  for(let i=0;i<people.length;i++){
   const g=people[i];
   if(!g.visible||!g.userData.sh?.visible)continue;
   const u=g.userData;
   if(!u.engaged62&&!S.F?.wrap&&!S.line?.hit)brace(g,i);
   if(!u.engaged62&&i>=12&&i<=20&&S.ph==='live'&&!S.st&&Math.abs(g.rotation.x)<.2)FormationBatch.plantFeet(g,0,true);
   if(g.position.distanceToSquared(cam.position)>(simple?112:620)){
    place(g.position.x+.48*projection98,g.position.z-.56*projection98,1.15,1.34+1.08*projection98,-.71);continue
   }
   // Shadow capsules use joints only. Leave uniform meshes for the camera pass.
   g.updateWorldMatrix(true,false);
   for(const joint of u.shadowJoints62)joint.updateWorldMatrix(false,false);
   segment(u.head,u.spine,.94);
   segment(u.head,u.head,.53);
   segment(u.al,u.ar,.58);
   for(const k of ['l','r']){
    segment(u['a'+k],u['f'+k],.36);segment(u['f'+k],u['h'+k],.29);segment(u['boot'+k],u['k'+k],.41);
    segment(u['k'+k],u[k],.49);segment(u['boot'+k],u['boot'+k],.46)
   }
  }
  if(ball.visible){
   const p=ball.position,d=Math.min(10,Math.max(0,p.y));
   place(p.x+d*.48*projection98,p.z-d*.56*projection98,.26+d*.035,.43+.046*d,-.7)
  }
  shadows.instanceMatrix.needsUpdate=true
 }
 // Low-speed balls glance off shins instead of tunneling through the pursuit.
 function ricochet(b,players,dt){
  if(b.y>1.25||b.bounces<1)return;
  b.cool=Math.max(0,(b.cool||0)-dt);if(b.cool)return;
  for(const a of players){
   if(a.lunge)continue;
   const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
   if(d<.001||d>.33)continue;
   const nx=x/d,nz=z/d,vx=a.v??a.vx??0,vz=a.w??a.vz??0;
   const closing=(vx-b.vx)*nx+(vz-b.vz)*nz;
   if(closing<2.3)continue;
   const impulse=Math.min(6,closing*1.16);
   b.vx+=nx*impulse;b.vz+=nz*impulse;b.vy=Math.max(b.vy,.26*impulse);
   b.w+=2*(vx*nz-vz*nx);b.cool=.135;break
  }
 }
 let mirror;
 function uniform(lid,visor,white,jersey){
  if(!mirror){
   const faces=[];
   for(let i=0;i<6;i++){
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d'),f=g.createLinearGradient(0,0,0,128);
    f.addColorStop(0,'#6491bb');f.addColorStop(.35,'#e1f4ff');f.addColorStop(.4,'#263340');
    f.addColorStop(.55,'#0f1921');f.addColorStop(.59,'#436335');f.addColorStop(1,'#1b402d');
    g.fillStyle=i===2?'#8fbbdb':i===3?'#284832':f;g.fillRect(0,0,128,128);
    if(i!==2&&i!==3){
     for(let bank=0;bank<3;bank++){
      g.fillStyle=bank===1?'#fff6d6':'#e3f4ff';
      for(let x=0;x<7;x++)for(let y=0;y<3;y++)g.fillRect(6+bank*42+x*4,29+bank*2+y*4,3,3)
     }
     for(let j=0;j<5;j++){
      g.fillStyle=j%2?'#172336':'#5c6b7d';g.fillRect(0,54+j*3,128,1)
     }
     g.fillStyle='#d4e2ff';g.fillRect(0,62,128,1)
    }
    faces.push(c)
   }
   mirror=new THREE.CubeTexture(faces);mirror.needsUpdate=true
  }
  for(const m of [lid,visor]){
   m.envMap=mirror;m.combine=THREE.MixOperation;m.reflectivity=m===lid?.18:.32;m.shininess=m===lid?48:64
  }
  white.color.setHex(0xcad1d8);white.specular.setHex(0x141820);
  jersey.bumpMap=knit;jersey.bumpScale=.0014
 }
 function weave(c){
  c.save();
  // Knit panels and double-stitched shoulder yokes baked into the nameplate.
  const tile=document.createElement('canvas');tile.width=12;tile.height=10;
  const k=tile.getContext('2d');
  k.fillStyle='#07112030';k.fillRect(0,0,4,3);k.fillRect(6,5,4,3);
  k.fillStyle='#ffffff19';k.fillRect(0,3,4,1);k.fillRect(6,8,4,1);
  c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,2048,768);
  for(const mid of [0,1024,2048]){
   for(const offset of [0,7]){
    c.lineWidth=offset?2:4;c.strokeStyle=offset?'#f7fbff40':'#02081455';
    c.beginPath();c.moveTo(mid-370,212+offset);
    c.bezierCurveTo(mid-255,52+offset,mid+255,52+offset,mid+370,212+offset);c.stroke()
   }
  }
  const shadow=c.createLinearGradient(0,0,0,768);
  for(const [at,color] of [[0,'#020a1855'],[.22,'#12213a26'],[.25,'#ffffff09'],[.53,'#00051506'],[.86,'#0013293b'],[1,'#02091470']])shadow.addColorStop(at,color);
  c.fillStyle=shadow;c.fillRect(0,0,2048,768);
  for(const x of [0,1024,2048]){
   c.strokeStyle='#07172966';c.lineWidth=4;
   for(const d of [-1,1]){
    c.beginPath();c.moveTo(x+d*319,0);c.bezierCurveTo(x+d*397,186,x+d*265,440,x+d*321,768);c.stroke()
   }
   c.setLineDash([8,5]);c.strokeStyle='#f5f8ff4d';c.lineWidth=3;
   c.strokeRect(x-210,58,420,78);c.setLineDash([])
  }
  for(const center of [0,1024,2048]){
   for(const sign of [-1,1])for(let i=0;i<6;i++){
    const x=center+sign*(210+21*Math.sin(i*7.2)),y=368+i*63;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+sign*52,y-22,x+sign*101,y-19);
    c.quadraticCurveTo(x+sign*48,y-11,x,y);c.fillStyle='#050b172e';c.fill()
   }
  }
  c.restore()
 }
 // A batted pass is still a forward pass. Nobody can recover it off the turf.
 function chaseTip(f,dt){
  const b=f.loose;bounceBall(b,dt);
  if(!S.tip||S.out.kind!=='inc'||S.th.oob||b.dead)return;
  if(b.bounces||Math.abs(b.x)>26.45||b.z<-(S.P.goal||60)-10){b.dead=true;return}
  if(!b.called){b.called=true;if(S.match||S.drive)liveCall(['tip52'],.7)}
  let best=0,winner=null;
  for(const a of [...f.o,...f.d]){
   const d=gap(a,b);
   if(d>5||a.line)continue;
   if(S.tc>.13){
    const intent=clamp((S.tc-.13)*3.2,0,1);
    const speed=Math.min(7,d*6)*intent/Math.max(.05,d);
    a.vx=lerp(a.vx,(b.x-a.x)*speed,1-Math.exp(-dt*11));
    a.vz=lerp(a.vz,(b.z-a.z)*speed,1-Math.exp(-dt*11));
    a.x+=a.vx*dt;a.z+=a.vz*dt
   }
   if(S.tc<.29||b.y>2.53||b.y<.64||b.vy>0||Math.abs(a.x)>=26.42)continue;
   const reach=.78+(a.tech||0)*.07-Math.abs(b.y-1.72)*.19-d;
   if(reach>best){winner=a;best=reach}
  }
  separate(f.all,2);if(!winner)return;
  const c=winner,db=c.side==='d',index=f[c.side].indexOf(c);
  f.runner=c;c.inv=0;f.car=[c.side,index];f.loose=null;f.startZ=c.z;
  f.direction=db?1:-1;f.protectedUntil=S.tc+.14;f.ready=S.tc+.14;
  S.out.kind=db?'int':'comp';S.out[db?'jd':'jr']=index;
  if(!db)S.th.i=index;
  S.th.ev=db?-3.2:-c.z*.05;S.th.x=QX+c.x*YD;S.th.y=LOS+c.z*YD;
  S.tip=null;checkBoundary(f);radioCatch();ui();sfx.catchBall(S.out.kind)
 }
 return {dress,render,ricochet,uniform,weave,chaseTip}
})();
