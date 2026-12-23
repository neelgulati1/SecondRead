// Poses use yards in model space. The simulation retains its own collision bodies.
const Athletic=(()=>{
 const TAU=Math.PI*2,down=new THREE.Vector3(0,-1,0),goal=new THREE.Vector3(),direction=new THREE.Vector3(),bend=new THREE.Vector3(),elbow=new THREE.Vector3(),tmp=new THREE.Vector3(),q=new THREE.Quaternion(),inv=new THREE.Quaternion();
 function equip(g,id,head,torso,skin,gear,white,black,rod,oval,item){
  const u=g.userData,lineman=id>=12&&id<21;
  const bulk=lineman?1.08:id===2||id===7||id===3?1.005:.94;
  const height=[1.02,.989,.97,1.045,1.013,.987,1.001,1.034,1.02,.99,1.01,.995,1.046,1.024,1.015,1.025,1.04,1.03,1.024,1.02,1.031,1.035][id]||1;
  g.scale.set(bulk,height,bulk);
  head.scale.set(.805/bulk,.84,.816/bulk);head.position.y=.907;
  torso.scale.set(.91,1,.96);
  const tape=id%4===1?black:white;
  const rubber=black;
  const strip=(p,x,y,z,w,h,d,m)=>item(p,cube,m,x,y,z,w,h,d);
  // Flexible waist hem and a raised belt with loops across the hips.
  for(const sign of [-1,1]){
   const k=sign<0?'l':'r',arm=u['a'+k],fore=u['f'+k],leg=u[k],calf=u['k'+k],boot=u['boot'+k],hand=u['h'+k];
   arm.position.set(sign*.341,.608,-.006);arm.scale.set(lineman?.92:.86,1.02,.91);
   leg.position.x=sign*.12;leg.scale.set(lineman?.978:.905,1,.96);
   hand.scale.set(1.17,1.08,1.12);
   for(const z of [-1,1])strip(g,sign*.133,.971,z*.138,.025,.057,.017,white);
   // Skin-tight leg opening, knee pad, ankle tape and cleat lace rows.
   item(leg,loft([[-.445,.1,.111,-.025],[-.392,.111,.122,-.025],[-.34,.114,.13,-.016]]),white);
   item(calf,loft([[-.419,.068,.076,.002],[-.362,.073,.08,.007]]),tape);
   item(fore,loft([[-.283,.06,.067],[-.248,.064,.071]]),tape);
   strip(hand,0,-.049,.048,.068,.042,.014,gear);
   strip(arm,sign*.126,-.06,0,.012,.069,.061,tape);
   oval(head,rubber,sign*.18,-.054,-.075,.018,.03,.031);
   rod(head,[[sign*.196,.006,-.024],[sign*.17,-.12,-.162],[sign*.068,-.184,-.195]],.009,tape);
   for(let i=0;i<3;i++)strip(boot,0,.025-.015*i,-.067-.033*i,.09,.009,.014,tape);
   if(id===21||id===2)for(let i=0;i<4;i++)strip(fore,0,-.104-.027*i,.069,.08,.008,.009,white)
  }
  if(id===21||id===2||id%6===1){
   u.towel=jointTowel(torso,white);
   function jointTowel(p,m){const flap=new THREE.Group();p.add(flap);flap.position.set(-.175,.025,.148);strip(flap,0,-.129,0,.093,.268,.014,m);strip(flap,0,-.212,.009,.096,.016,.017,gear);return flap}
  }
 }
 // Contact, support, toe-off and recovery. Solve the knee from the ankle
 // target rather than swinging the whole leg through the turf.
 function stride(g,speed,vx,vz,back,pre,line,passer,turn,dt){
  const u=g.userData,pace=clamp(speed/9,0,1);
  u.gait??=u.ph;
  const moving=smooth(clamp((speed-.28)/2.2,0,1));
  if(dt)u.gait+=dt*(1.02+1.18*Math.sqrt(pace))*moving*TAU;
  if(u.towel)u.towel.rotation.set(-.18-.5*pace-.18*Math.sin(u.gait*2)*pace,0,.09+.2*Math.sin(u.gait)*pace);
  if(passer||pre||moving===0)return;
  const phase=u.gait/TAU,hip=.871-.047*pace-(line?.115:0);
  const contact=.55-.23*pace;
  const length=Math.min(.84,(speed/(1.02+1.18*Math.sqrt(pace)))*contact);
  const bob=-.044*Math.cos((phase-contact*.5)*2*TAU)*pace;
  const pelvic=hip+bob;
  let minY=10;
  for(const s of [-1,1]){
   const k=s<0?'l':'r',leg=u[k],shin=u['k'+k],boot=u['boot'+k];
   const t=(phase+(s>0?.5:0))%1,plant=t<contact;
   const v=plant?t/contact:(t-contact)/(1-contact);
   const foot=(plant?.5-v:smooth(v)-.5)*length*(back?-.72:1);
   const lift=plant?0:Math.sin(Math.PI*v)*(.125+.37*pace)*(1.28-.56*v);
   const h=pelvic-lift,d=clamp(Math.hypot(foot,h),.21,.891);
   const a=Math.atan2(foot,h)+Math.acos(clamp((d*d+.457**2-.435**2)/(.914*d),-1,1));
   const knee=-Math.acos(clamp((d*d-.457**2-.435**2)/(.914*.87),-1,1));
   const z=s*(line?.24:.073)+.08*clamp(turn,-1,1);
   leg.rotation.set(lerp(leg.rotation.x,a,moving),0,z);
   shin.rotation.x=lerp(shin.rotation.x,knee,moving);
   boot.rotation.x=clamp(-a-knee-(plant?0:.82*Math.sin(v*Math.PI)),-.9,1.08);
   minY=Math.min(minY,.986-.457*Math.cos(a)-.435*Math.cos(a+knee)-.095);
   if(!line){
    const swing=-Math.cos(TAU*(t-contact*.03))*(back?-1:1);
    u['a'+k].rotation.set(-.08+.13*pace+swing*(.31+.58*pace),-.12*s,s*(.1+.06*pace));
    u['f'+k].rotation.set(1.02+.39*pace+.16*swing,0,-s*.27)
   }
  }
  g.position.y=lerp(g.position.y,Math.max(-minY,pelvic-.895),moving);
  if(!line){
   u.spine.rotation.y=.17*pace*Math.cos(u.gait);
   u.spine.rotation.z=clamp(-turn*.21,-.25,.25)*pace+.032*Math.sin(u.gait);
   u.head.rotation.y=-.75*u.spine.rotation.y
  }
 }
 // Guide wrists to separate points on the football, blocker or runner.
 function reach(g,k,point,weight,wide){
  const u=g.userData,arm=u['a'+k],fore=u['f'+k],s=k==='l'?-1:1;
  goal.copy(point);u.spine.worldToLocal(goal);
  direction.copy(goal).sub(arm.position);
  const span=clamp(direction.length(),.16,.704);
  direction.normalize();
  const along=(span*span+.367**2-.34**2)/(2*span);
  bend.set(s*wide,-1,.23);bend.addScaledVector(direction,-bend.dot(direction)).normalize();
  elbow.copy(direction).multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,.367**2-along**2)));
  tmp.copy(direction).multiplyScalar(span).sub(elbow).normalize();
  q.setFromUnitVectors(down,elbow.normalize());inv.copy(q).invert();
  arm.quaternion.slerp(q,weight);
  fore.quaternion.slerp(q.setFromUnitVectors(down,tmp.applyQuaternion(inv)),weight)
 }
 function hands(g,p,w){
  if(w<.01||!g?.visible)return;
  const u=g.userData,dx=p.x-g.position.x,dz=p.z-g.position.z;
  const yaw=Math.atan2(-dx,-dz)-g.rotation.y;
  u.head.rotation.y=clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-1.08,1.08)*w;
  u.head.rotation.x=lerp(u.head.rotation.x,clamp((p.y-g.position.y-1.81)*.68,-.57,.65),w);
  u.spine.rotation.y=lerp(u.spine.rotation.y,u.head.rotation.y*.44,w);
  const a=g.rotation.y;
  for(const s of [-1,1]){
   const target=p.clone();target.x+=s*.108*Math.cos(a);target.z-=s*.108*Math.sin(a);
   reach(g,s<0?'l':'r',target,w,.43)
  }
 }
 function wrap(g,c,w,low){
  if(!c||g===c||w<=0)return;
  const angle=Math.atan2(g.position.x-c.position.x,g.position.z-c.position.z);
  const h=low?.64:1.09;
  for(const s of [-1,1]){
   const target=c.position.clone();target.y+=h+s*.087;
   target.x+=Math.cos(angle)*s*.265;target.z-=Math.sin(angle)*s*.265;
   reach(g,s<0?'l':'r',target,w,1.08)
  }
 }
 function contest(models){
  if(!ball.visible)return;
  for(const g of models){
   if(!g.visible||g.rotation.x<-.65)continue;
   const p=ball.position,d=Math.hypot(g.position.x-p.x,g.position.z-p.z);
   if(d>2.1||p.y<.25||p.y-g.position.y>3.3)continue;
   const w=smooth(clamp((2.1-d)/1.52,0,1));
   hands(g,p,w)
  }
 }
 function finish(){
  if(S.online||S.st)return;
  if(S.ph==='fly')contest(people.slice(0,12));
  const f=S.F;
  if(S.ph!=='catch'||!f?.runner||f.tk)return;
  const carrier=fieldModel(f.runner);
  if(!carrier)return;
  if(f.wrap){
   const w=smooth(clamp(f.struggle/.17,0,1));
   for(const a of [f.wrap,...f.gang]){
    const g=fieldModel(a);
    if(g)wrap(g,carrier,w,a!==f.wrap||f.contact?.low)
   }
  }else if(S.out?.kind==='comp'&&S.tc<.24)hands(carrier,ball.position,1-smooth(clamp(S.tc/.24,0,1)))
 }
 return {equip,stride,hands,wrap,contest,finish}
})();
// Pattern pieces are cached across the roster. Local -Z is the player's front.
const Tailor=(()=>{
 const cache=new Map();
 let fabric,pores;
 function texture(skin){
  const random=rng(skin?1022:1456);
  const tex=paintMap(256,256,(ctx,w,h)=>{
   const image=ctx.createImageData(w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const j=4*(y*w+x);
    const thread=Math.sin(x*1.57+Math.sin(y*1.57))*.5+Math.sin(y*1.57)*.35;
    const fold=Math.cos(44*y/h+Math.sin(13*x/w)*1.55);
    const v=skin?243+random()*12-4*Math.cos((x+y)*.1):236+thread*12+random()*6+fold*6;
    image.data.set([v,v,v,255],j)
   }
   ctx.putImageData(image,0,0)
  });
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(skin?2:3,1);return tex
 }
 function pattern(m,key,shape){
  if(!cache.has(key)){
   const geo=m.geometry.clone(),p=geo.attributes.position,uv=geo.attributes.uv;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    p.setXYZ(i,...shape(x,y,z,uv.getX(i),uv.getY(i)))
   }
   geo.computeVertexNormals();
   const n=geo.attributes.normal,v=new THREE.Vector3(),end=new THREE.Vector3();
   for(let j=1;j<p.count;j++)if(uv.getX(j)===0){
    let start=j-1;while(start>0&&uv.getX(start)<1)start--;
    v.fromBufferAttribute(n,start).add(end.fromBufferAttribute(n,j)).normalize();
    for(const a of [start,j])n.setXYZ(a,v.x,v.y,v.z)
   }
   cache.set(key,geo)
  }
  m.geometry=cache.get(key)
 }
 const bump=(v,r)=>Math.exp(-(v*v)/(r*r));
 function fit(g,id,torso,head,skin,white,black,lid,metal,jersey,label,oval,rod,item){
  const u=g.userData,line=id>=12&&id<21;
  fabric??=texture(false);pores??=texture(true);
  skin.map=pores;skin.shininess=24;skin.specular.setHex(0x211913);
  for(const m of [white,jersey]){
   m.map=fabric;m.shininess=5;m.specular.setHex(0x0a0d10)
  }
  label.specular.setHex(0x090a0c);
  lid.shininess=81;lid.reflectivity=.215;lid.specular.setHex(0x98a6b3);
  metal.shininess=32;metal.specular.setHex(0x4a535d);
  item(g,loft([[.936,.235,.173,.008],[.959,.24,.171,.008],[.985,.237,.167,.008]],28),black);
  const shirt=torso.children.find(m=>m.material===label);
  pattern(shirt,'chest'+line,(x,y,z,s,t)=>{
   const ribs=bump(y-.33,.135),abs=bump(y-.16,.17),chest=bump(y-.545,.093);
   const tension=Math.sin(51*y+4*Math.sin(s*12.566))*abs;
   const pad=chest*(.013+.019*bump(Math.abs(x)-.158,.092));
   return [x*(1+.021*tension-ribs*.038+(line?.083*abs:0)),y+.007*abs*Math.sin(s*25.13),z*(1+.034*tension+(line?.15*abs:0))+(z<0?-pad:.013*chest)]
  });
  // Rear neck bumper, ear ports, recessed crown vents and mask fasteners.
  item(head,loft([[-.131,.16,.158,.035],[-.102,.188,.189,.018]],24,2.32,3.96),black);
  item(head,loft([[-.105,.188,.194,.018],[-.08,.196,.198,.016]],16,2.69,3.59),white);
  for(const s of [-1,1]){
   const k=s<0?'l':'r',leg=u[k],arm=u['a'+k],fore=u['f'+k],shin=u['k'+k];
   pattern(leg.children.find(m=>m.material===white),'thigh'+s,(x,y,z)=>{
    const quad=bump(y+.236,.125),outer=Math.max(0,s*x/.135);
    return [x*(1+quad*outer*.09),y,z*(1+quad*(z<0?.098:.034))-.009*bump(y+.376,.051)]
   });
   pattern(shin.children.find(m=>m.material===jersey),'shin'+s,(x,y,z)=>[x-s*.011*bump(y+.17,.088),y,z+.012*bump(y+.18,.072)]);
   pattern(arm.children.find(m=>m.material===skin),'upper'+s,(x,y,z)=>{
    const flex=bump(y+.245,.063);
    return [x+s*.009*flex,y,z*(1+.115*flex)-.008*bump(y+.284,.064)]
   });
   pattern(fore.children.find(m=>m.isMesh),'fore'+s,(x,y,z)=>[x+s*.011*bump(y+.095,.066),y,z*(1+.09*bump(y+.09,.077))]);
   rod(torso,[[s*.112,.773,.102],[s*.198,.737,.127],[s*.276,.706,.147],[s*.317,.649,.145]],.006,jersey);
   rod(torso,[[s*.103,.77,-.097],[s*.093,.728,-.158],[0,.688,-.211]],.016,black);
   oval(head,metal,s*.183,-.065,-.143,.015,.021,.022);
   oval(head,white,s*.192,-.065,-.147,.01,.009,.01);
   for(let i=0;i<2;i++){
    const slot=oval(head,black,s*(.072+.037*i),.22-.016*i,.036,.012,.008,.048);
    slot.rotation.z=-s*(.38+.22*i);slot.rotation.x=.16
   }
   const pad=oval(leg,white,s*.016,-.235,-.136,.082,.111,.017);
   pad.rotation.x=.115;
   const ankle=u['boot'+k];
   rod(ankle,[[s*.064,.024,.029],[s*.083,-.012,-.08],[s*.064,-.037,-.18]],.007,jersey)
  }
 }
 function textile(c){
  c.save();
  for(const x of [0,1024,2048]){
   for(const side of [-1,1]){
    const panel=c.createLinearGradient(x+side*188,0,x+side*512,0);
    panel.addColorStop(0,'#030b1600');panel.addColorStop(.5,'#03091430');panel.addColorStop(1,'#09111766');
    c.fillStyle=panel;c.fillRect(x+side*188,0,side*324,768);
    c.strokeStyle='#03132477';c.lineWidth=5;
    c.beginPath();c.moveTo(x+side*210,8);c.quadraticCurveTo(x+side*340,160,x+side*277,440);c.lineTo(x+side*230,768);c.stroke();
    c.strokeStyle='#f7f9ff47';c.setLineDash([4,6]);c.lineWidth=3;c.stroke();c.setLineDash([]);
    for(let j=0;j<6;j++){
     const y=458+j*44,w=140+j*17;
     const f=c.createLinearGradient(0,y,0,y+32);
     f.addColorStop(0,'#ffffff00');f.addColorStop(.37,'#f9e9d91a');f.addColorStop(.55,'#03091433');f.addColorStop(1,'#000b1800');
     c.fillStyle=f;c.beginPath();c.moveTo(x+side*316,y-13);c.lineTo(x+side*(316-w),y+18);c.lineTo(x+side*322,y+46);c.fill()
    }
   }
  }
  c.restore()
 }
 return {fit,textile}
})();
