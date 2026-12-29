// The catch roll establishes control in the hands. Near paint, the cleats
// must establish a legal landing before a return, touchdown or possession.
const Edge100=(()=>{
 function plan(c,goal,style,need){
  const air=Math.sqrt(2*catchStyles[style].jump/gravity);
  const {x,z,vx,vz}=c;
  const gap=[.075,.095,.11,.145][style];
  const end=air+gap;
  const side=Math.sign(x)||1;
  const sx=Math.abs(x)+Math.max(0,vx*side)*end-26;
  const rear=-z+Math.max(0,-vz)*end-goal-10;
  if(Math.max(sx,rear)<-.47)return null;
  // Align the feet across the tighter boundary. The outside cleat
  // trails when gathering, but a full stride carries it forward.
  const nx=sx>=rear?side:0,nz=nx?0:-1;
  const drag=[.23,.17,.13,-.045][style];
  const feet=[air,end].map((t,i)=>{
   const across=(i?1:-1)*.129,back=drag+(i?0:.035);
   const fx=x+vx*t-nx*back+nz*across,fz=z+vz*t-nz*back-nx*across;
   const clearance=Math.min(26-Math.abs(fx),fz+goal+10)-.083;
   return {t,x:fx,z:fz,clearance,valid:clearance>0}
  });
  const count=!feet[0].valid?0:feet[1].valid?2:1;
  const ok=count>=need,at=feet[Math.min(count,need-1)].t;
  const line=nx?'sideline':'back line';
  const reason=ok?(need===1?'One foot down':'Both feet down')+' inside the '+line+'.':
    (count?'Second foot out':'First foot out')+' at the '+line+'.';
  return {x,z,vx,vz,nx,nz,feet,count,need,at,air,ok,reason,pending:true}
 }
 function begin(f,c){
  if(S.st||S.qbRun||S.P.C.run||S.run||!['comp','int'].includes(S.out?.kind))return false;
  const school=match?.season&&['prep','college'].includes(season?.career?.level);
  const a=plan(c,S.P.goal||60,S.th.style??0,school?1:2);
  if(!a)return false;
  a.player=c;f.feet100=a;return true
 }
 function step(f,dt){
  const a=f.feet100,c=a.player;
  const elapsed=Math.min(S.tc,a.at);
  c.x=a.x+a.vx*elapsed;c.z=a.z+a.vz*elapsed;
  for(const p of f.all)if(p!==c){p.x+=p.vx*dt;p.z+=p.vz*dt}
  separate(f.all,2);
  if(S.tc<a.at)return;
  a.pending=false;
  if(!a.ok){
   S.out.kind='inc';S.out.msg='INCOMPLETE. '+a.reason;S.th.ev=-.25;
   f.runner=f.car=null;
   // A dead ball, never a tip drill or a live fumble.
   f.loose={x:c.x+.39*a.nx,y:1.29,z:c.z+.39*a.nz,vx:a.vx*.69+a.nx,vy:-1.8,vz:a.vz*.69+a.nz,w:13,angle:0,bounces:0};
   for(const p of f.all)p.vx=p.vz=0
  }else{
   checkBoundary(f);
   if(!f.ended&&Math.abs(c.x)>=26){boundaryEvidence(f,c);endRun(f,'Out of bounds')}
  }
  radioCatch();ui();sfx.catchBall(S.out.kind)
 }
 // Solve the thigh and shin against the recorded foot plants, then
 // release into the ordinary stride. This pose also goes into the replay.
 function pose(a){
  const t=S.tc,c=a.player;
  if(t>a.at+.19||S.F.tk||S.F.wrap||S.F.fumble)return;
  const g=fieldModel(c);if(!g)return;
  const u=g.userData,yaw=g.rotation.y,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const w=smooth(clamp((t+.03)/a.air,0,1))*(1-smooth(clamp((t-a.at-.04)/.15,0,1)));
  const sink=.082*w;
  g.position.y-=sink;
  u.spine.rotation.x-=.23*w;
  if(!a.ok&&!a.pending){
   const release=1-smooth(clamp((t-a.at)/.145,0,1));
   Athletic.hands(g,ball.position,release,true)
  }
  const right=a.nz*cs+a.nx*sn>0;
  a.feet.forEach((f,i)=>{
   const k=(i===1)===right?'r':'l',leg=u[k],shin=u['k'+k],boot=u['boot'+k];
   const dx=f.x-g.position.x,dz=f.z-g.position.z;
   const out=clamp((dx*cs-dz*sn)/g.scale.x-leg.position.x,-.32,.32);
   const forward=clamp(-(dx*sn+dz*cs)/g.scale.z-.07,-.37,.37);
   const h=.883-sink-.135*clamp((f.t-t)/.1,0,1),v=Math.hypot(h,out);
   const d=clamp(Math.hypot(v,forward),.32,.891),l=.457,r=.435;
   const angle=Math.atan2(forward,v)+Math.acos((d*d+l*l-r*r)/(2*l*d));
   const knee=-Math.acos((d*d-l*l-r*r)/(2*l*r));
   leg.rotation.set(lerp(leg.rotation.x,angle,w),0,lerp(leg.rotation.z,Math.atan2(out,h),w),'ZXY');
   shin.rotation.x=lerp(shin.rotation.x,knee,w);
   boot.rotation.x=lerp(boot.rotation.x,-angle-knee-.16,w)
  })
 }
 return {plan,begin,step,pose}
})();
