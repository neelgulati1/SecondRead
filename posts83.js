// Shared by the visual rig and the short-kick contact test, in field yards.
const Posts82=(()=>{
 function setup(k){
  const center=k.o[3],holder=k.o[9];
  const timing=rate(k.team,22,'speed');
  const flight=.417-.023*(center.force||0);
  const placement=.265-.042*(holder.tech||0)-.028*(center.tech||0);
  k.set82={flight,ready:flight+placement,height:.164};
  // The approach starts with the snap. Only the plant and swing
  // wait on the set, so a slow exchange can overlap slower footwork.
  const stride=1.378-.052*timing;
  const late=flight+placement-.682;
  k.release=Math.max(flight+placement+.60,stride+.34*late);
 }
 function snap(k,t){
  const a=k.set82,f=clamp(t/a.flight,0,1),set=smooth(clamp((t-a.flight)/(a.ready-a.flight),0,1));
  return [.195*f*(1-set),lerp(.22,.96,f)+.22*Math.sin(Math.PI*f)-(.96-a.height)*set,k.depth*f]
 }
 function launch(k,a){
  if(a.up82!=null)return;
  a.up82=S.t;
  a.vx*=.78;a.vz*=.81;
  a.side82=Math.sign(a.x)||Math.sign(a.startX)||1;
  // Once the last foot leaves the turf there is no steering.
  a.hang82=clamp(.54+.025*(a.force||0)+.024*(a.ath||0),.46,.61)
 }
 function lift(a){
  const t=clamp(S.t-a.up82,0,a.hang82);
  return .5*gravity*t*(a.hang82-t)
 }
 function advance(a,dt){
  if(S.t-a.up82>a.hang82){const drag=Math.exp(-dt*9);a.vx*=drag;a.vz*=drag}
  a.x+=a.vx*dt;a.z+=a.vz*dt
 }
 function rush(k,a,dt){
  const manual=k.team&&a.index===S.pick;
  if(a.up82==null&&!manual&&S.t>=k.set82.ready&&a.z>2.3){
   const eta=(k.release-S.t)+.083,extend=.265+.03*(a.tech||0);
   // Read the holder and plant only if the approach can reach the lane.
   if(eta<=extend&&Math.abs(a.x+a.vx*eta)<1.34)launch(k,a)
  }
  if(a.up82==null)return false;
  advance(a,dt);return true
 }
 function wing(k,a,dt){
  const edge=k.d[a.index],side=Math.sign(a.startX);
  // Anticipate the inside turn, maintaining a staggered set rather than
  // retreating straight back as the rusher bends around the corner.
  const base=clamp((a.tech||0)*.14+(a.force||0)*.08,-.24,.24);
  const lane=clamp(side*(edge.x+edge.vx*.062)-.87+base,4.83,5.7);
  driveBody(a,side*lane,clamp(edge.z+.88,.64,1.76),4.36+base*2,dt,12);
  const gapX=side*(edge.x-a.x),gapZ=a.z-edge.z;
  if(gapZ>0&&gapX>0&&gapX*gapX+gapZ*gapZ<1.28**2){
   const force=dt*(9+base*12)*clamp(gapZ/.72,0,1)/inertia(edge);
   edge.vx+=side*force;edge.vz-=.39*force;
   a.vx-=side*force*.54
  }
 }
 function approach(k,a,t){
  const plant=smooth(clamp((t-.19)/(k.release-.31),0,1));
  a.x=lerp(a.startX,-.172,plant);a.z=lerp(a.startZ,k.depth+.405,plant)
 }
 // A full extension takes time. The inside arm attacks the kick lane
 // and the outside arm trails through the jump.
 function hand(a,sign){
  const h=lift(a),w=Math.sin(Math.PI*clamp((S.t-a.up82)/a.hang82,0,1));
  const reach=sign===a.side82;
  return new V3(a.x-sign*(.355+(reach?.48:.08)*w),1.59+h+(reach?.27:.45)*w-.31*(1-w),a.z+.22+.12*w)
 }
 function blocks(k,a,prev){
  const [x,y,z]=k.ball;
  if(Math.abs(a.x-x)>1.6||Math.abs(a.z-z)>1.5)return false;
  const jumping=a.up82!=null,h=jumping?lift(a):0;
  const from=new V3().fromArray(prev),to=new V3(x,y,z);
  const path=new THREE.Line3(from,to),closest=new V3();
  function hit(point,radius){
   path.closestPointToPoint(point,true,closest);
   return closest.distanceToSquared(point)<radius*radius
  }
  // Chest, helmet and thighs can meet a low kick even without a jump.
  if(hit(new V3(a.x,1.32+h,a.z),.355)||hit(new V3(a.x,1.87+h,a.z),.3))return 'body';
  for(const sign of [-1,1]){
   if(hit(new V3(a.x-sign*.14,.72+h,a.z+.12),.221))return 'leg';
   if(!jumping||S.t-a.up82>a.hang82)continue;
   const palm=hand(a,sign);
   const shoulder=new V3(a.x-sign*.35,1.59+h,a.z);
   if(hit(palm,.174)||hit(palm.lerp(shoulder,.42),.176)||hit(palm.lerp(shoulder,.65),.2))return 'arm'
  }
  return false
 }
 function airborne(k,dt,prev){
  for(let i=0;i<10;i++){
   const a=k.d[i];if(a.up82!=null)advance(a,dt);
   else{a.vx*=Math.exp(-dt*6);a.vz*=Math.exp(-dt*6);a.x+=a.vx*dt;a.z+=a.vz*dt}
  }
  separate(k.all,3);
  for(let i=0;i<10;i++){
   const part=blocks(k,k.d[i],prev);
   if(part){k.hit82=part;k.blocker=i<4?17+i:1+i;return true}
  }
  return false
 }
 function pose(k,a,g){
  const u=g.userData,t=S.t-k.release;
  if(a.side==='d'){
   if(a.up82==null||S.t-a.up82>a.hang82)return;
   leap(g,lift(a));g.rotation.y=Math.PI;
   for(const sign of [-1,1])reachPad(g,sign<0?'l':'r',hand(a,sign));
   return
  }
  if(a.index===9){
   g.rotation.y=Math.PI/2;g.position.y=-.43;
   u.l.rotation.set(1.58,0,-.09);u.kl.rotation.x=-1.48;
   u.r.rotation.set(.02,0,.06);u.kr.rotation.x=-1.49;
   const ready=k.set82?.ready??.68;
   const low=smooth(clamp((S.t-ready+.29)/.31,0,1));
   u.spine.rotation.set(-.46-.53*low,-.15*(1-low),0);u.head.rotation.x=.26;
   const take=smooth(clamp((S.t-.12)/.3,0,1));
   const clear=smooth(clamp((t+.04)/.14,0,1));
   const p=new V3(.22,.99,k.depth).lerp(new V3(k.ball[0],k.ball[1]+.12,k.depth),take);
   if(t>=0)p.set(.05,.28,k.depth);
   p.x+=clear*.33;p.y+=clear*.38;
   reachPad(g,'r',p);p.z-=.14;p.x+=.33*low;p.y+=.08;
   reachPad(g,'l',p)
  }else if(a.index===10){
   const plant=smooth(clamp((t+.38)/.26,0,1));
   if(!plant)return;
   const swing=smooth(clamp((t+.19)/.19,0,1)),follow=smooth(clamp(t/.23,0,1));
   g.rotation.y*=1-plant;g.position.y=lerp(g.position.y,-.052,plant);
   u.l.rotation.set(lerp(u.l.rotation.x,.55,plant),0,0);
   u.kl.rotation.x=lerp(u.kl.rotation.x,-.55,plant);
   u.bootl.rotation.x*=1-plant;
   u.r.rotation.set(lerp(u.r.rotation.x,-.82+1.23*swing+1.01*follow,plant),0,.05*plant);
   u.kr.rotation.x=lerp(u.kr.rotation.x,-.95+.75*swing-.06*follow,plant);
   u.bootr.rotation.x=-.21;
   u.spine.rotation.z=.105*plant;u.spine.rotation.x=-.09+.21*follow;
   u.al.rotation.z=-1.09*plant;u.ar.rotation.z=.54*plant
  }
 }
 return {setup,snap,launch,rush,wing,approach,airborne,pose}
})();
