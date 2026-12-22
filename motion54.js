// Poses use yards in model space. The simulation retains its own collision bodies.
const Athletic=(()=>{
 const TAU=Math.PI*2,down=new THREE.Vector3(0,-1,0),goal=new THREE.Vector3(),direction=new THREE.Vector3(),bend=new THREE.Vector3(),elbow=new THREE.Vector3(),tmp=new THREE.Vector3(),q=new THREE.Quaternion(),inv=new THREE.Quaternion();
 function equip(g,id,head,torso,skin,gear,white,black,rod,oval,item){
  const u=g.userData,lineman=id>=12&&id<21;
  const bulk=lineman?1.105:id===2||id===7||id===3?1.03:.967;
  const height=[1.02,.989,.97,1.045,1.013,.987,1.001,1.034,1.02,.99,1.01,.995,1.046,1.024,1.015,1.025,1.04,1.03,1.024,1.02,1.031,1.035][id]||1;
  g.scale.set(bulk,height,bulk);
  head.scale.set(.82/bulk,.86,.83/bulk);head.position.y=.907;
  torso.scale.set(.91,1,.96);
  const tape=id%4===1?black:white;
  const rubber=black;
  const strip=(p,x,y,z,w,h,d,m)=>item(p,cube,m,x,y,z,w,h,d);
  // Flexible waist hem and a raised belt with loops across the hips.
  for(const sign of [-1,1]){
   const k=sign<0?'l':'r',arm=u['a'+k],fore=u['f'+k],leg=u[k],calf=u['k'+k],boot=u['boot'+k],hand=u['h'+k];
   arm.position.set(sign*.341,.608,-.006);arm.scale.set(.86,1.02,.89);
   leg.position.x=sign*.12;leg.scale.set(.92,1,.93);
   hand.scale.set(1.17,1.08,1.12);
   for(const z of [-1,1])strip(torso,sign*.138,.043,z*.138,.032,.065,.018,white);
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
