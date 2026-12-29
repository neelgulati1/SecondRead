// Poses use yards in model space. The simulation retains its own collision bodies.
const Athletic=(()=>{
 const TAU=Math.PI*2,down=new THREE.Vector3(0,-1,0),goal=new THREE.Vector3(),direction=new THREE.Vector3(),bend=new THREE.Vector3(),elbow=new THREE.Vector3(),tmp=new THREE.Vector3(),q=new THREE.Quaternion(),inv=new THREE.Quaternion();
 function equip(g,id,head,torso,skin,gear,white,black,rod,oval,item){
  const u=g.userData,lineman=id>=12&&id<21;
  const bulk=lineman?1.08:id===2||id===7||id===3?1.005:.94;
  const height=[1.02,.989,.97,1.045,1.013,.987,1.001,1.034,1.02,.99,1.01,.995,1.046,1.024,1.015,1.025,1.04,1.03,1.024,1.02,1.031,1.035][id]||1;
  g.scale.set(bulk,height,bulk);
  head.scale.set(.82/bulk,.826,.836/bulk);head.position.y=.891;
  torso.scale.set(lineman?.954:.925,1,lineman?1.018:.98);
  const tape=id%4===1?black:white;
  const rubber=black;
  const strip=(p,x,y,z,w,h,d,m)=>item(p,cube,m,x,y,z,w,h,d);
  // Flexible waist hem and a raised belt with loops across the hips.
  for(const sign of [-1,1]){
   const k=sign<0?'l':'r',arm=u['a'+k],fore=u['f'+k],leg=u[k],calf=u['k'+k],boot=u['boot'+k],hand=u['h'+k];
   arm.position.set(sign*.332,.619,-.013);arm.scale.set(lineman?.966:.887,1.02,.964);
   leg.position.x=sign*.124;leg.scale.set(lineman?1.018:.94,1,lineman?1.023:.984);
   hand.scale.set(1.12,1.06,1.09);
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
  u.stance62=0;
  if(passer||pre||moving===0||!dt){u.anchors62=null;return}
  if(!line&&moving>.86){
   u.stance62=1;
   if(!u.anchors62||u.anchors62.play!==S.P)u.anchors62={play:S.P,l:{},r:{}}
  }else u.anchors62=null;
  // Move the planted ankle backwards in model space at ground speed.
  // Shorter contact at sprint pace leaves an airborne recovery phase.
  const phase=u.gait/TAU,cycles=(1.02+1.18*Math.sqrt(pace))*moving;
  const sx=Math.sin(g.rotation.y),cx=Math.cos(g.rotation.y);
  const forward=-(vx*sx+vz*cx)/g.scale.z,sideways=(vx*cx-vz*sx)/g.scale.x;
  const contact=Math.min(.55-.235*pace,(line?.61:.78)*cycles/Math.max(.5,Math.hypot(forward,sideways)));
  // Load the hips through an abrupt change of direction. Project the
  // change in velocity onto the player's forward axis to distinguish
  // driving out of the cut from braking into it.
  let sink=0;
  if(!line&&!S.st&&!S.online&&!S.F?.ended&&dt>0){
   const last=u.step83;
   if(last&&last.play===S.P&&S.t>last.t&&S.t-last.t<.095){
    const h=S.t-last.t,ax=(vx-last.x)/h,az=(vz-last.z)/h;
    const blend=1-Math.exp(-h*14);
    last.load=lerp(last.load,clamp(Math.hypot(ax,az)/29,0,1),blend);
    last.drive=lerp(last.drive,clamp(-(ax*sx+az*cx)/26,-1,1),blend);
    sink=.048*last.load*moving;
    u.spine.rotation.x-=last.drive*.102*moving;
    u.head.rotation.x+=last.drive*.061*moving;
    last.x=vx;last.z=vz;last.t=S.t
   }else if(!last||last.play!==S.P||last.t!==S.t)u.step83={play:S.P,x:vx,z:vz,t:S.t,load:0,drive:0}
  }
  const hip=.855-.067*pace-(line?.108:0)-sink;
  const bob=-.033*Math.cos((phase-contact*.5)*2*TAU)*pace;
  const pelvic=hip+bob;
  let floor=10,planted=false;
  for(const s of [-1,1]){
   const k=s<0?'l':'r',leg=u[k],shin=u['k'+k],boot=u['boot'+k];
   const t=(phase+(s>0?.5:0))%1,plant=t<contact;
   const v=plant?t/contact:(t-contact)/(1-contact);
   // Match ground velocity at both ends of recovery. The free foot
   // swings through and retracts before landing, avoiding a forward skid.
   const retraction=plant?0:(v**11*(1-v)-v*(1-v)**11)*(1-contact);
   const travel=((plant?.5-v:smooth(v)-.5)*contact+retraction)/Math.max(.01,cycles);
   if(u.stance62){const a=u.anchors62[k];a.plant=plant;a.swing=v}
   const foot=travel*forward;
   const out=clamp(s*(line?.166:.053)+sideways*travel+.044*turn,-.36,.36);
   const lift=plant?0:Math.sin(Math.PI*v)*(.121+(line?.074:.31)*pace)*(1.17-.24*v);
   const h=pelvic-lift,vertical=Math.hypot(h,out),d=clamp(Math.hypot(foot,vertical),.24,.891);
   const thigh=.457,calf=.435;
   const a=Math.atan2(foot,vertical)+Math.acos(clamp((d*d+thigh*thigh-calf*calf)/(2*thigh*d),-1,1));
   const knee=-Math.acos(clamp((d*d-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1));
   const z=Math.atan2(out,h);
   leg.rotation.set(lerp(leg.rotation.x,a,moving),0,lerp(leg.rotation.z,z,moving),'ZXY');
   shin.rotation.x=lerp(shin.rotation.x,knee,moving);
   boot.rotation.x=clamp(-a-knee-(plant?0:.82*Math.sin(v*Math.PI)),-.9,1.08);
   if(plant){
    const reach=thigh*Math.cos(a)+calf*Math.cos(a+knee)+.016*Math.sin(a+knee);
    floor=Math.min(floor,.986-(reach+.098)*Math.cos(z));planted=true
   }
   if(!line){
    const swing=-Math.cos(TAU*(t-contact*.09))*(back?-1:1);
    const upper=u['a'+k],lower=u['f'+k];
    upper.rotation.set(lerp(upper.rotation.x,-.08+.13*pace+swing*(.31+.58*pace),moving),-.12*s*moving,s*(.17+moving*(-.07+.06*pace)));
    u['f'+k].rotation.set(1.02+.39*pace+.16*swing,0,-s*.27)
   }
  }
  g.position.y=lerp(g.position.y,(planted?.009-floor*g.scale.y:(pelvic-.889)*g.scale.y),moving);
  if(!line){
   u.spine.rotation.y=.17*pace*Math.cos(u.gait);
   u.spine.rotation.z=clamp(-turn*.21,-.25,.25)*pace+.032*Math.sin(u.gait);
   u.head.rotation.y=-.75*u.spine.rotation.y
  }
 }
 // Pin the loaded cleat after visual body separation. Release progressively
 // into toe-off and let the foot slip if the hips move beyond reach.
 function lower(g){
  const u=g.userData,b=u.base87;
  u.stanceWeight87=0;
  if(!(u.brace87||b?.weight)||g.rotation.x||S.st||S.online||S.F?.ended||S.F?.tk)return;
  const f=S.F;
  if(f?.wrap&&(g===fieldModel(f.runner)||g===fieldModel(f.wrap)||f.gang?.some(a=>g===fieldModel(a))))return;
  const dt=S.t-b?.time;
  if(!b||b.play!==S.P||!(dt>=0&&dt<=.14))return;
  const w=b.weight+clamp((u.brace87||0)-b.weight,-dt*6,dt*9);
  u.stanceWeight87=w;
  u.sink87=.128+.011*Math.min(Math.hypot(b.vx,b.vz),4)+.016*Math.abs(u.push87||0);
  g.position.y=lerp(g.position.y,-u.sink87*g.scale.y,smooth(w))
 }
 // Pass and run blocks turn the pads after the ordinary gait is evaluated.
 // Resolve cleats in that final frame, downstream of the spacing solver.
 function trench(g,u){
  const load=u.brace87,t=S.t;
  let b=u.base87;
  if(!load&&(!b||b.play!==S.P||b.weight<=0||t<b.time||t-b.time>.14)){u.base87=null;return false}
  if(!b||b.play!==S.P||t<b.time||t-b.time>.14){
   if(!load)return false;
   b=u.base87={play:S.P,time:t,weight:0,x:g.position.x,z:g.position.z,
    vx:0,vz:0,l:{},r:{},side:'',last:'l'}
  }
  const dt=t-b.time,px=g.position.x,pz=g.position.z,yaw=g.rotation.y;
  const cs=Math.cos(yaw),sn=Math.sin(yaw),sx=g.scale.x,sy=g.scale.y,sz=g.scale.z;
  if(dt>0){
   const response=1-Math.exp(-dt*19);
   b.vx=lerp(b.vx,clamp((px-b.x)/dt,-6,6),response);
   b.vz=lerp(b.vz,clamp((pz-b.z)/dt,-6,6),response)
  }
  b.time=t;b.x=px;b.z=pz;
  b.weight=u.stanceWeight87;
  const w=smooth(b.weight);
  if(!w)return false;
  const speed=Math.hypot(b.vx,b.vz),reach=clamp(.20/(speed||1),.047,.135);
  const angle=clamp((b.vx*cs-b.vz*sn)*.036,-.08,.08);
  // Set the outside foot a little wider under lateral force. A forward
  // stagger gives both players a base even at zero translation.
  for(const k of ['l','r']){
   const a=b[k],sign=k==='l'?-1:1;
   const dx=(sign*.239+angle)*sx,dz=sign*.115*sz;
   a.tx=px+cs*dx+sn*dz;a.tz=pz-sn*dx+cs*dz;
   if(a.x==null){a.x=a.tx;a.z=a.tz}
   a.lift=0;
   a.error=(a.tx-a.x)**2+(a.tz-a.z)**2
  }
  if(!b.side){
   const k=b.l.error*(b.last==='r'?1.8:1)>b.r.error*(b.last==='l'?1.8:1)?'l':'r',a=b[k];
   if(a.error>.013){
    b.side=k;b.at=t;b.period=clamp(.199-.024*speed,.098,.187);
    a.fromX=a.x;a.fromZ=a.z
   }
  }
  if(b.side){
   const a=b[b.side],phase=clamp((t-b.at)/b.period,0,1);
   const advance=smooth(phase);
   a.x=lerp(a.fromX,a.tx+b.vx*reach,advance);
   a.z=lerp(a.fromZ,a.tz+b.vz*reach,advance);
   a.lift=Math.sin(phase*Math.PI)*(.087+.009*Math.min(4,speed));
   if(phase>=1){b.last=b.side;b.side=''}
  }
  const sink=u.sink87;
  for(const k of ['l','r']){
   const a=b[k],leg=u[k],shin=u['k'+k],boot=u['boot'+k];
   const dx=a.x-px,dz=a.z-pz,sign=k==='l'?-1:1;
   const out=sign*clamp(sign*((dx*cs-dz*sn)/sx-leg.position.x),-.033,.228);
   const height=.986-sink-.105-a.lift;
   const down=Math.hypot(height,out);
   const limit=Math.sqrt(Math.max(.002,.885*.885-down*down));
   const fore=clamp(-(dx*sn+dz*cs)/sz,-limit,limit);
   const len=Math.hypot(down,fore);
   // Include the ankle's 0.016 yard rear offset in the shin rotation.
   const thigh=.457,calf=.435294;
   const hip=Math.atan2(fore,down)+Math.acos(clamp((len*len+thigh*thigh-calf*calf)/(2*thigh*len),-1,1));
   const bend=.036765-Math.acos(clamp((len*len-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1));
   const roll=Math.atan2(out,height);
   leg.rotation.set(lerp(leg.rotation.x,hip,w),0,lerp(leg.rotation.z,roll,w),'ZXY');
   shin.rotation.x=lerp(shin.rotation.x,bend,w);
   boot.rotation.set(lerp(boot.rotation.x,-hip-bend,w),0,-w*roll,'XYZ')
  }
  return true
 }
 function support(g){
  const u=g.userData;
  const f=S.F;
  if(g.rotation.x||f?.tk)return;
  const grapple=f?.wrap&&(g===fieldModel(f.runner)||g===fieldModel(f.wrap)||f.gang?.some(a=>g===fieldModel(a)));
  if(!grapple&&!S.st&&!S.online&&!f?.ended&&(u.brace87||u.base87?.weight)&&trench(g,u))return;
  if(!grapple&&(!u.stance62||!u.anchors62))return;
  if(grapple&&u.pile72?.play!==S.P)u.pile72={play:S.P,l:{},r:{}};
  const yaw=g.rotation.y,cs=Math.cos(yaw),sn=Math.sin(yaw);
  for(const k of ['l','r']){
   const a=grapple?u.pile72[k]:u.anchors62[k],leg=u[k],shin=u['k'+k],boot=u['boot'+k];
   if(grapple){
    boot.updateWorldMatrix(true,false);
    const e=boot.matrixWorld.elements;
    const onTurf=e[13]<.151;
    const age=S.tc-(a.at??S.tc);
    if(!a.last||!onTurf||age>.205||age<0){
     a.x=e[12];a.z=e[14];a.at=S.tc;a.last=onTurf;a.locked=false;continue
    }
    // Roll the planted foot into the next step when the hips outrun it.
    const dx=e[12]-a.x,dz=e[14]-a.z,d=Math.hypot(dx,dz);
    if(d>.23){a.x+=dx*(1-.23/d);a.z+=dz*(1-.23/d)}
    a.plant=true
   }
   if(!a.plant){
    if(a.locked){
     const fade=1-smooth(clamp(a.swing/.36,0,1));
     leg.rotation.x+=a.dx*fade;leg.rotation.z+=a.dz*fade;
     shin.rotation.x+=a.dk*fade;boot.rotation.x-=(a.dx+a.dk)*fade;
     if(!fade)a.locked=false
    }
    a.last=false;continue
   }
   if(!a.last){
    boot.updateWorldMatrix(true,false);
    const e=boot.matrixWorld.elements;
    a.x=e[12];a.z=e[14];a.last=true;a.locked=false;continue
   }
   const x=a.x-g.position.x,z=a.z-g.position.z;
   const out=clamp((x*cs-z*sn)/g.scale.x-leg.position.x,-.335,.335);
   const height=clamp(.986+(g.position.y-.104)/g.scale.y,.62,.882);
   const vertical=Math.hypot(height,out),range=Math.sqrt(Math.max(.004,.891**2-vertical**2));
   const foot=clamp(-(x*sn+z*cs)/g.scale.z+.015,-range,range);
   const d=Math.min(.891,Math.hypot(vertical,foot));
   const hip=Math.atan2(foot,vertical)+Math.acos(clamp((d*d+.457**2-.435**2)/(.914*d),-1,1));
   const knee=-Math.acos(clamp((d*d-.457**2-.435**2)/(2*.457*.435),-1,1));
   if(grapple){
    const toe=clamp((S.tc-a.at-.12)/.085,0,1);
    const amount=1-smooth(toe);
    const adjust=clamp(hip-leg.rotation.x,-.32,.32)*amount,bend=clamp(knee-shin.rotation.x,-.32,.32)*amount;
    leg.rotation.x+=adjust;leg.rotation.z+=clamp(Math.atan2(out,height)-leg.rotation.z,-.22,.22)*amount;
    shin.rotation.x=clamp(shin.rotation.x+bend,-2.14,-.053);
    boot.rotation.x-=adjust+bend;
    continue
   }
   a.dx=clamp(hip-leg.rotation.x,-.27,.27);a.dz=clamp(Math.atan2(out,height)-leg.rotation.z,-.22,.22);
   a.dk=clamp(knee-shin.rotation.x,-.36,.36);a.locked=true;
   leg.rotation.x+=a.dx;leg.rotation.z+=a.dz;shin.rotation.x+=a.dk;
   boot.rotation.x-=a.dx+a.dk
  }
 }
 // Guide wrists to separate points on the football, blocker or runner.
 function reach(g,k,point,weight,wide,local){
  const u=g.userData,arm=u['a'+k],fore=u['f'+k],s=k==='l'?-1:1;
  goal.copy(point);if(local)goal.applyMatrix4(local);else u.spine.worldToLocal(goal);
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
 function hands(g,p,w,receive=false){
  if(w<.01||!g?.visible)return;
  const u=g.userData,dx=p.x-g.position.x,dz=p.z-g.position.z;
  const yaw=Math.atan2(-dx,-dz)-g.rotation.y;
  u.head.rotation.y=clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-1.08,1.08)*w;
  u.head.rotation.x=lerp(u.head.rotation.x,clamp((p.y-g.position.y-1.81)*.68,-.57,.65),w);
  u.spine.rotation.y=lerp(u.spine.rotation.y,u.head.rotation.y*.44,w);
  if(receive){
   u.spine.updateWorldMatrix(true,false);
   if(S.ph==='catch'){
    // Sweep the secured ball around the cage as the runner turns.
    // Leave the flight and initial catch point untouched.
    const local=u.spine.worldToLocal(p.clone());
    const high=smooth(clamp((local.y-.44)/.28,0,1));
    const front=-.371-.138*high;
    const blend=smooth(clamp(S.tc/.065,0,1))*(1-smooth(clamp((S.tc-.105)/.09,0,1)));
    const center=1-smooth(clamp((Math.abs(local.x)-.22)/.25,0,1));
    if(local.z>front&&blend>0){
     local.z=lerp(local.z,front,blend*center);
     p.copy(u.spine.localToWorld(local))
    }
   }
  }
  // The legacy Three build uses the previous matrix for worldToLocal.
  // Refresh after twisting the torso. Aim the centre of the glove, not its cuff.
  const a=g.rotation.y+(receive?u.spine.rotation.y:0);
  
  for(const s of [-1,1]){
   const target=p.clone();target.x+=s*.108*Math.cos(a);target.z-=s*.108*Math.sin(a);
   reach(g,s<0?'l':'r',target,w,.43)
  }
 }
 // Aim each wrist at the moving pads. Keep the hands on different
 // levels as the outside rusher starts clearing a shoulder.
 const localGrip=new THREE.Matrix4();
 function bind(g,c,w,h,spread,depth,twist,wide){
  if(w<=0)return;
  g.userData.spine.updateWorldMatrix(true,false);
  localGrip.copy(g.userData.spine.matrixWorld).invert();
  const u=c.userData,center=new THREE.Vector3(0,h,0);
  u.spine.localToWorld(center);
  const angle=Math.atan2(g.position.x-c.position.x,g.position.z-c.position.z);
  const x=Math.sin(angle),z=Math.cos(angle);
  for(const s of [-1,1]){
   const p=center.clone();
   p.x+=x*depth+z*s*spread;p.z+=z*depth-x*s*spread;p.y+=s*twist;
   reach(g,s<0?'l':'r',p,w,wide,localGrip)
  }
 }
 function wrap(g,c,w,low){
  if(!c||g===c||w<=0)return;
  const f=S.F,seat=low?-.16:clamp((f?.contact?.height??1.2)-1,-.065,.39);
  const lock=smooth(clamp((f?.struggle||0)/.25,0,1));
  // Approach the near side of the belt, then close around the ribs.
  // Stagger the second wrap below the ball shoulder.
  const help=f?.gang?.length||0;
  bind(g,c,w,seat,low?.293:.344,.194-.137*lock,low?.058:.078,1.24+.19*help)
 }
 function cradle(g,f){
  const s=f.move?.kind==='arm'&&f.move.dir===1?-1:1;
  const w=smooth(clamp((S.tc-.11)/.21,0,1));
  if(!w||f.loose||f.fumble||f.salute||f.recovery||f.dive)return;
  const transfer=s<0?smooth(clamp(Math.min(S.tc-f.move.start,f.move.duration-S.tc+f.move.start)/.122,0,1)):0;
  const hand=1-2*transfer,across=1-Math.abs(hand);
  const u=g.userData,p=new THREE.Vector3(hand*.268,.345+.043*across,-.215-.13*across);
  u.spine.localToWorld(p);
  if(f.tk)p.y=Math.max(.16,p.y);
  const palm=u.spine.localToWorld(new THREE.Vector3(hand*.237,.335+.043*across,-.353));
  if(f.tk)palm.y=Math.max(.09,palm.y);
  reach(g,hand>=0?'r':'l',palm,w,.32);
  if(f.move?.kind==='arm'&&f.move.palm67>=0){
   const a=f.all[f.move.palm67],c=f.runner,d=gap(c,a);
   const push=clamp((1.62-d)/.45,0,1)*Math.sin(Math.PI*clamp((S.tc-f.move.start)/f.move.duration,0,1));
   if(push>0&&(s>0||hand<0))reach(g,s>0?'l':'r',new THREE.Vector3(lerp(c.x,a.x,.79),1.39,lerp(c.z,a.z,.79)),push,.5)
  }
  ball.position.lerp(p,w);
  const axis=new THREE.Vector3(-hand*.36,.37,-.85).transformDirection(u.spine.matrixWorld);
  ball.quaternion.slerp(q.setFromUnitVectors(new THREE.Vector3(1,0,0),axis),w);
  if(f.wrap&&!f.move){
   const cover=u.spine.localToWorld(new THREE.Vector3(s*.136,.405,-.306));
   reach(g,s===1?'l':'r',cover,w*smooth(clamp(f.struggle/.18,0,1)),.45)
  }
 }
 function contest(models){
  if(!ball.visible||!S.th)return;
  const th=S.th,p=ball.position,age=S.t-th.t,until=th.ta-S.t;
  for(const g of models){
   if(!g.visible||g.rotation.x<-.65)continue;
   const j=defense.indexOf(g),db=j>=0?S.P.def[j]:null;
   const target=g===offense[th.i];
   if(!db&&!target)continue;
   const dx=p.x-g.position.x,dz=p.z-g.position.z,d=Math.hypot(dx,dz);
   if(!target&&d>12)continue;
   const delay=target?(th.wind59||.06):readDelay63(db,th.i);
   const watch=smooth(clamp((age-delay+.055)/.145,0,1));
   if(!watch)continue;
   const u=g.userData,rel=Math.atan2(-dx,-dz)-g.rotation.y;
   const yaw=Math.atan2(Math.sin(rel),Math.cos(rel));
   const aim=clamp(yaw,-1.08,1.08);
   const track=watch*(target?1:clamp((12-d)/6,0,1));
   u.head.rotation.y=lerp(u.head.rotation.y,aim,track);
   u.head.rotation.x=lerp(u.head.rotation.x,clamp(Math.atan2(p.y-g.position.y-1.8,Math.max(.55,d)),-.52,.67),track);
   if(d>2.1||p.y<.25||p.y-g.position.y>3.25||until>.31)continue;
   const w=watch*smooth(clamp((2.1-d)/1.38,0,1));
   if(target||S.out?.kind==='int'&&S.out.jd===j){
    // Set the hands ahead of contact instead of chasing the descending nose.
    const prepare=smooth(clamp(until/.09,0,1))*.72;
    const goal=p.clone().lerp(new THREE.Vector3(wx(th.x),Gridiron.targetHeight(th.mode,th.dist/YD),wz(th.y)),prepare);
    hands(g,goal,w,true)
   }
   else if(w>.01){
    const k=Math.sin(yaw)>0?'l':'r';
    reach(g,k,p,w,1.03)
   }
  }
 }
 function finish(){
  if(S.online||S.st)return;
  if(S.ph==='fly')contest(people.slice(0,12));
  const f=S.F;
  if(S.ph!=='catch'||!f?.runner)return;
  const carrier=fieldModel(f.runner);
  if(!carrier)return;
  const secured=!S.P.C.run&&!S.qbRun&&!f.loose&&!f.recovery&&!f.fumble&&!f.dive&&!f.wrap&&
   (S.out?.kind==='comp'||S.out?.kind==='int')&&S.tc<.32;
  if(secured){
   const t=S.tc,h=S.th,u=carrier.userData,r=f.runner;
   // Preserve the official point of possession, then take the impact into
   // bent elbows. Follow the runner while he plants and turns upfield.
   const seat=smooth(clamp(t/.148,0,1)),close=smooth(clamp((t-.105)/.19,0,1));
   const p=ball.position;
   p.set(wx(h.x),h.reboundHeight??S.tip?.[1]??Gridiron.targetHeight(h.mode,h.dist/YD),wz(h.y));
   const carry=Math.min(t,.075)*smooth(clamp(t/.081,0,1));
   p.x+=r.vx*carry;p.z+=r.vz*carry;
   u.spine.updateWorldMatrix(true,false);
   const pocket=u.spine.localToWorld(new THREE.Vector3(.062+.206*close,.571-.226*close,-.406+.191*close));
   p.lerp(pocket,seat);
   hands(carrier,p,1-smooth(clamp((t-.136)/.157,0,1)),true)
  }
  cradle(carrier,f);
 }
 return {equip,stride,lower,support,hands,bind,wrap,contest,finish}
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
  skin.map=pores;skin.shininess=18;skin.specular.setHex(0x160f0d);
  for(const m of [white,jersey]){
   m.map=fabric;m.shininess=5;m.specular.setHex(0x0a0d10)
  }
  label.specular.setHex(0x090a0c);
  lid.shininess=52;lid.reflectivity=.155;lid.specular.setHex(0x393f47);
  metal.shininess=32;metal.specular.setHex(0x4a535d);
  item(g,loft([[.936,.235,.173,.008],[.959,.24,.171,.008],[.985,.237,.167,.008]],28),black);
  const shirt=torso.children.find(m=>m.material===label);
  pattern(shirt,'chest'+line,(x,y,z,s,t)=>{
   const ribs=bump(y-.33,.135),abs=bump(y-.16,.17),chest=bump(y-.545,.093);
   const tension=Math.sin(51*y+4*Math.sin(s*12.566))*abs;
   const pad=chest*(.009+.016*bump(Math.abs(x)-.158,.092));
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
