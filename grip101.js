// Catch-to-tuck contact. Only a free shoulder reaching the receiver
// can apply an impulse. Neither the ball target nor a coverage assignment
// moves a defender here.
const Grip101=(()=>{
 function strike(){
  if(!onDefense()||S.st||!(S.ph==='fly'||S.F?.grip101?.pending))return;
  const a=S.unit[S.pick];
  if(!a||a.ready>S.t||a.cool>0)return;
  a.strike101=S.t;a.ready=S.t+.72;
  notifyDef('Shoulder hit')
 }
 function begin(f,c){
  if(S.st||S.qbRun||S.P.C.run||S.run||S.out?.kind!=='comp'||c.side!=='o')return;
  const style=S.th.style??0,hands=clamp((S.P.rec[S.th.i]?.hands||0)+.33*(c.tech||0),-1,1);
  const time=clamp([.16,.19,.265,.222][style]-.026*hands,.13,.30);
  if(!f.d.some(a=>gap(c,a)<1.2+time*18))return;
  f.grip101={pending:true,c,style,hands,time,seen:new Set()};
 }
 function announce(){
  radioCatch();ui();sfx.catchBall(S.out.kind)
 }
 function test(f,t){
  const g=f.grip101;
  if(!g?.pending)return false;
  if(t>=g.time){
   g.pending=false;
   if(!f.feet100?.pending)announce();
   return false
  }
  const c=g.c;
  let best;
  for(const a of f.d){
   if(a.cool>0||a.diveEnd>S.t||g.seen.has(a))continue;
   const d=gap(a,c);
   if(d>c.r+a.r+.045||d<.01)continue;
   const nx=(c.x-a.x)/d,nz=(c.z-a.z)/d;
   const drive=a.vx*nx+a.vz*nz;
   const closing=drive-c.vx*nx-c.vz*nz;
   if(closing<=0)continue;
   g.seen.add(a);
   if(drive<.8||closing<2.5)continue;
   const slip=Math.abs((a.vx-c.vx)*nz-(a.vz-c.vz)*nx);
   const square=closing/Math.hypot(closing,slip);
   const age=S.t-(a.strike101??-10);
   const timed=clamp(1-Math.abs(age-.135)/.135,0,1);
   const lift=jumpHeight(catchStyles[g.style].jump,t);
   const reach=1-.6*clamp((lift-.17)/.5,0,1);
   const mass=2*inertia(a)/(inertia(c)+inertia(a));
   const impulse=closing*mass*reach*(.45+.55*square)*(1+.36*timed+.07*(a.tech||0)+(a.trait==='hammer'?.08:0));
   const hold=[9.1,8.7,7.25,7.55][g.style]+1.45*g.hands+.65*(c.force||0)+3.6*smooth(t/g.time);
   if(impulse>hold&&(!best||impulse>best.impulse))best={a,nx,nz,impulse,closing,timed}
  }
  if(!best)return false;
  const {a,nx,nz,impulse,closing}=best;
  g.pending=false;
  f.break101={...best,c,t,reason:'The hit dislodged the ball before control.'};
  if(f.feet100)f.feet100.pending=false;
  const push=closing*inertia(a)/(inertia(a)+inertia(c));
  const vx=c.vx,vz=c.vz;
  c.vx+=push*nx;c.vz+=push*nz;a.vx-=(closing-push)*nx;a.vz-=(closing-push)*nz;
  c.inv=1;
  // Start at hand height and deflect away from the pads. Never enter
  // the live fumble or tip recovery paths on a failed catch.
  const seat=smooth(clamp(t/.148,0,1)),th=S.th;
  const side=Math.sign(nx*vz-nz*vx)||1;
  f.loose={x:lerp(wx(th.x),c.x-.28*nx,seat),z:lerp(wz(th.y),c.z-.28*nz,seat),
   y:lerp(Gridiron.targetHeight(th.mode,th.dist/YD),1.36,seat)+seat*jumpHeight(catchStyles[g.style].jump,t),
   vx:vx*.42+push*.48*nx-2.55*side*nz,vz:vz*.42+push*.48*nz+2.55*side*nx,
   vy:clamp(impulse*.18,1.1,3.1),angle:0,w:20+impulse*.7,bounces:0};
  Object.assign(S.out,{kind:'inc',jr:th.i,jd:f.d.indexOf(a),msg:'INCOMPLETE · Hit before the tuck.'});
  th.ev=-.25;f.runner=f.car=null;
  separate(f.all,3);sfx.thud(impulse);announce();return true
 }
 function drift(f,dt){
  bounceBall(f.loose,dt);
  const damp=Math.exp(-dt*6.1);
  for(const p of f.all){p.x+=p.vx*dt;p.z+=p.vz*dt;p.vx*=damp;p.vz*=damp}
  separate(f.all,2)
 }
 function pose(f){
  const hit=f.break101;
  if(!hit)return;
  const {a,c,nx,nz,t}=hit,age=S.tc-t;
  if(age>.69)return;
  const w=Math.sin(Math.PI*clamp(age/.52,0,1)**.56);
  const runner=fieldModel(c),db=fieldModel(a);
  if(!runner||!db)return;
  // Keep the striking shoulder turned through the hit as the two
  // players shed speed. Ease back to the normal footing after recoil.
  const yaw=Math.atan2(-nx,-nz)-db.rotation.y;
  db.rotation.y+=clamp(Math.atan2(Math.sin(yaw),Math.cos(yaw)),-1.42,1.42)*w;
  for(const g of [runner,db]){
   const r=g===runner,u=g.userData,sn=Math.sin(g.rotation.y),cs=Math.cos(g.rotation.y);
   const lean=w*(r?.55:.45);
   u.spine.rotation.x+=lean*(nx*sn+nz*cs);
   u.spine.rotation.z-=lean*(nx*cs-nz*sn);
   u.head.rotation.x-=.12*w;
   const fold=w*(r?.16:.22);
   g.position.y-=fold*.32;
   for(const k of ['l','r']){
    u[k].rotation.x+=fold;u['k'+k].rotation.x-=2*fold;u['boot'+k].rotation.x+=fold
   }
   u.spine.rotation.y+=(r?-.21:.27)*w*Math.sign(nx*cs-nz*sn);
   for(const k of ['l','r']){
    const arm=u['a'+k],fore=u['f'+k];
    arm.rotation.z+=(k==='l'?-1:1)*w*(r?.74:.19);
    arm.rotation.x=lerp(arm.rotation.x,r?.89:1.26,w);
    fore.rotation.x=lerp(fore.rotation.x,r?.44:1.08,w)
   }
  }
  Athletic.hands(runner,ball.position,1-smooth(clamp(age/.135,0,1)));
 }
 return {strike,begin,test,announce,drift,pose}
})();
