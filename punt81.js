// Live punts use kick coordinates throughout. Negative z points downfield.
const Punt80=(()=>{
 // Outside release: the jammer keeps inside leverage until the gunner
 // clears his shoulder. Both use the same traction and contact impulses.
 function release(k,g,dt){
  const b=k.d[g.index-2],side=Math.sign(g.startX);
  const dx=side*(g.x-b.x),dz=g.z-b.z;
  const across=clamp((dx+.32)/1.6,0,1);
  const press=dz>-.26&&Math.abs(dx)<1.65;
  const technique=(g.tech||0)-(b.tech||0);
  const drive=press?clamp(.48+.21*technique+.13*((g.force||0)-(b.force||0)),.15,.83):1;
  const arc=press?side*clamp(23.6-Math.abs(g.x),-.7,1.5+drive*.86):-.12*g.startX;
  driveBody(g,g.x+arc,g.z-(press?2.8:8),8.85,dt);
  const anticipate=clamp(.16+.065*((b.tech||0)-(g.tech||0)),.08,.26);
  const aim=g.x+g.vx*anticipate-side*(.24+.3*across);
  if(dz>-.26)driveBody(b,aim,g.z-1.14-1.14*drive+g.vz*anticipate,8.62,dt,11);
  else driveBody(b,g.x-side*1.42,g.z-3.6,8.64,dt,9)
 }
 function escort(k,g,b,x,z,dt){
  const side=Math.sign(g.startX),inside=Math.sign(x-g.x)||-side;
  const between=g.z-b.z>-.24&&Math.abs(b.x-g.x)<2.1;
  const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz)||1;
  const square=between&&gap(g,b)<1.44;
  // Work toward the return lane. Trail a lost release without pulling
  // the gunner back from behind.
  const cushion=between?clamp(1.9+.27*((b.tech||0)-(g.tech||0)),1.3,2.5):.65;
  // Take the shorter inside path toward the projected intersection.
  const lead=Math.min(d,cushion+clamp(-g.vz*.26,0,2.4)+(between?0:3.1));
  const bx=g.x+dx/d*lead+inside*(between?.1:1.26);
  driveBody(b,bx,Math.max(g.z+dz/d*lead,z+1.3),8.94,dt,9.2);
  const slip=square?(Math.abs(g.x)>24.6?inside:side)*clamp(2.1+(g.tech||0)-(b.tech||0),.8,3.6):0;
  driveBody(g,slip?g.x+slip:x,slip?g.z-3.55:z,9.24,dt)
 }
 // The personal protector can take one leak. Read actual movement,
 // including which wing is still between the edge and the punter.
 function protect(k,dt){
  const b=k.o[9],skill=clamp(b.tech||0,-1,1);
  if(S.t<.34-.06*skill)return;
  if(!b.help119){
   let best=Infinity;
   for(const i of [7,8]){
    const a=k.d[i],wing=k.o[i===7?0:6];
    if(a.z<.7||a.vz<2||a.z<wing.z-.42&&gap(a,wing)<1.26)continue;
    const eta=Math.hypot(a.x,k.depth-a.z)/Math.max(2,Math.hypot(a.vx,a.vz));
    if(eta<best){best=eta;b.help119=a}
   }
  }
  const a=b.help119;
  if(!a)return;
  // Drop to the intersection of the rush lane and the protection arc.
  // Chasing the edge at his current depth leaves a clean inside turn.
  const depth=Math.min(k.depth-3.25,7.35-.4*skill);
  const lane=clamp((depth-a.z)/Math.max(.5,k.depth-a.z),0,.68);
  const x=lerp(a.x,0,lane),z=clamp(a.z+.86,depth,k.depth-2.5);
  // A kick-slide is slower than sprinting. A wide rush can beat a
  // late shuffle, especially against a less agile protector.
  driveBody(b,x-Math.sign(a.x)*.15,z,6.2+.45*skill,dt,12)
 }
 function contact(k){
  if(k.phase==='rush'){
   for(const i of [0,6,9]){
    const b=k.o[i],a=i===9?b.help119:k.d[i===0?7:8];
    if(a&&a.z<b.z+.25&&a.jump80==null){blockPose(b,a,false);blockPose(b,a,true)}
   }
  }
  for(let i=7;i<=8;i++){
   const b=k.d[i-2],a=k.o[i];
   if(b.z>a.z+.23||gap(b,a)>1.32)continue;
   blockPose(b,a,false);blockPose(b,a,true)
  }
 }
 function read(k){
  if(!k.punt||k.out)return;
  const own=k.y+k.dropZ;
  if(k.team)return;
  // CPU backs away near its goal line. Otherwise consider the nearest
  // coverage lane and hang time before committing to a fair catch.
  const eta=Math.min(...k.o.slice(0,10).map(a=>{
   const gun=a.index===7||a.index===8;
   const dx=k.dropX-a.x,dz=k.dropZ-a.z,d=Math.hypot(dx,dz)||1;
   const pace=(gun?9.24:8.35)*(1+.115*(a.ath||0));
   const closing=(dx*a.vx+dz*a.vz)/d;
   return d/pace+Math.max(0,pace-closing)/44
  }));
  k.leave=own<8;
  k.fair=!k.leave&&eta<k.duration+.57
 }
 function toggle(k){
  if(!k.team||!k.punt||k.out||k.dropZ<=-k.y||k.fair||k.phase!=='air')return;
  k.leave=!k.leave;updateKickUI()
 }
 function track(k,dt){
  const r=k.d[10],x=k.roll?k.ball[0]:k.dropX,z=k.roll?k.ball[2]:k.dropZ;
  // Shade the punt from beside it. Cut to the projected pickup point
  // instead of following a bouncing ball from behind.
  if(k.leave&&k.shade80==null)k.shade80=x>0?-1:1;
  const lead=k.roll?(k.leave?.12:clamp(Math.hypot(r.x-x,r.z-z)/13,.06,.32)):0;
  const clear=k.leave?k.shade80*2.65:0;
  driveBody(r,clamp(x+clear+(k.roll?.vx||0)*lead,-26,26),Math.max(-k.y+.45,z+(k.roll?.vz||0)*lead),10,dt,10);
  for(let i=0;i<11;i++){
   const a=k.o[i],gun=k.punt&&(i===7||i===8);
   const lane=clamp(gun?x+(i===7?-1.24:1.24):(i-5)*4+x*.55,-25,25);
   const chase=k.roll&&(gun||Math.abs(a.x-x)<4);
   const tx=chase?x+k.roll.vx*.15:lane;
   const tz=chase?z+k.roll.vz*.15:z+(gun?1.28:2);
   if(gun)escort(k,a,k.d[i-2],tx,Math.max(-k.y+.32,tz),dt);
   else driveBody(a,tx,Math.max(-k.y+.32,tz),i===10?6.9:8.35,dt);
   if(i<10&&!(k.punt&&(i===5||i===6))){
    const b=k.d[i];
    driveBody(b,lerp(b.startX,lane,.55),Math.max(z+4,Math.min(b.startZ,a.z-2)),7.1,dt)
   }
  }
  separate(k.all,4)
 }
 function begin(k){
  // Continue from receiving height to the grass using the actual terminal velocity.
  const v=kickPoint(k,1-.01/k.duration),p=k.ball;
  k.roll={vx:(p[0]-v[0])*100,vy:(p[1]-v[1])*100,vz:(p[2]-v[2])*100,
   spin:9*k.duration,omega:9,bounces:0};
  k.fair=false;updateKickUI()
 }
 function step(k,dt){
  const b=k.roll,p=k.ball,r=k.d[10];
  b.vy-=gravity*dt;
  p[0]+=b.vx*dt;p[1]+=b.vy*dt;p[2]+=b.vz*dt;b.spin+=b.omega*dt;
  if(p[2]<=-k.y){p[2]=-k.y;return finishKick('Touchback')}
  if(Math.abs(p[0])>=26.4){k.out=true;return finishKick('Out of bounds')}
  if(p[1]<=.11){
   p[1]=.11;
   const dry=footing(),tilt=Math.sin(2*b.spin);
   if(b.vy<-.85){
    // Contact on the point changes both rebound angle and forward roll.
    b.bounces++;
    const impulse=-b.vy;
    b.vy=impulse*(.21+.09*Math.abs(tilt))*dry;
    b.vz=b.vz*.54+tilt*impulse*.32;
    b.vx=b.vx*.65+Math.sin(b.spin)*impulse*.084;
    b.omega=-b.vz/.14;
    if(b.bounces===1)updateKickUI()
   }else{
    b.vy=0;
    const drag=Math.max(0,1-4.8*dry*dt/Math.max(.01,Math.hypot(b.vx,b.vz)));
    b.vx*=drag;b.vz*=drag;b.omega*=drag
   }
  }
  track(k,dt);
  const reach=Math.hypot(r.x-p[0],r.z-p[2]);
  const cover=k.o.reduce((d,a)=>Math.min(d,Math.hypot(a.x-p[0],a.z-p[2])),Infinity);
  if(!k.leave&&p[1]<=1.4&&reach<.82&&reach<=cover)return startReturn();
  if(cover<.79&&p[1]<1.45)return finishKick('Downed by coverage');
  if(!b.vy&&Math.hypot(b.vx,b.vz)<.14)return finishKick('Punt at rest')
 }
 function hint(k){
  if(k.out)return 'Tracking the sideline';
  if(k.dropZ<=-k.y)return 'End zone · Touchback pending';
  if(k.roll)return k.team?(k.leave?'Clear of the ball • C to chase':'Chasing the ball • C to back away'):'Coverage closing • Down the punt';
  const y=Math.round(k.y+k.dropZ);
  return (y<=0?'End zone':y<=50?'Own '+y:'Opp '+(100-y))+' · '+(k.fair?'Fair catch called':k.leave?'Let it roll':k.team?'Return set':'Coverage downfield')
 }
 function pose(k){
  if(k.out||k.leave||k.dropZ<=-k.y)return;
  const r=k.d[10],g=r.g,u=g.userData,until=k.duration-(S.t-k.start);
  if(k.fair&&until>.34){
   const v=smooth(clamp(Math.min(S.t-k.start,until-.34)/.24,0,1));
   u.ar.rotation.x=lerp(u.ar.rotation.x,2.84,v);
   u.ar.rotation.z=lerp(u.ar.rotation.z,.46*Math.sin(10*S.t),v);
   u.fr.rotation.x=lerp(u.fr.rotation.x,.32,v);return
  }
  const p=new V3().fromArray(k.ball),near=Math.hypot(p.x-r.x,p.z-r.z);
  if(near>3)return;
  const w=smooth(clamp((3-near)/2.15,0,1));
  if(k.roll)u.spine.rotation.x+=w*clamp(1.08-p.y,0,1);
  p.y=clamp(p.y,.5,1.72);p.z+=.32;
  Athletic.hands(g,p,w,true)
 }
 function gather(k,g){
  const w=smooth(clamp(S.tc/.25,0,1)),v=new V3().fromArray(k.field80);
  const c=S.F.runner;
  if(k.roll)g.userData.spine.rotation.x+=(1-w)*clamp(1.08-v.y,0,1);
  const pocket=g.userData.spine;
  pocket.updateWorldMatrix(true,false);
  const aim=pocket.localToWorld(new V3(.12,.43,-.39));
  v.x+=c.vx*S.tc*.55;v.z+=c.vz*S.tc*.55;
  v.lerp(aim,smooth(clamp(S.tc/.125,0,1)));
  v.lerp(ball.position,smooth(clamp((S.tc-.125)/.125,0,1)));
  ball.position.copy(v);Athletic.hands(g,v,1-w,true)
 }
 return {release,protect,contact,read,toggle,track,begin,step,hint,pose,gather}
})();
