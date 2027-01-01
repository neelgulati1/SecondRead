// Choose from the live roster only. No knowledge of the outcome or intended receiver.
function bestAngle112(team,ball,flight,now,skip=-1){
 const vx=ball.v??ball.vx??0,vz=ball.w??ball.vz??0;
 const samples=[];
 if(flight){
  const {th,elapsed,duration}=flight;
  for(let j=1;j<=12;j++){
   const dt=Math.max(0,duration-elapsed)*j/12;
   if(j<12&&elapsed+dt<(th.wind59||0)+.055)continue;
   const [x,h,z]=inAir(th,Math.min(1,(elapsed+dt)/duration));
   if(h>.18&&h<=(j===12?3.35:2.8)&&Math.abs(x)<26.7)samples.push({x,z,dt,h})
  }
 }
 if(!samples.length)for(let j=0;j<=10;j++){
  const dt=j*.12;
  samples.push({x:clamp(ball.x+vx*dt,-26.5,26.5),z:ball.z+vz*dt,dt,h:0})
 }
 let best=Infinity,chosen=-1;
 team.forEach((a,i)=>{
  if(i===skip||!a)return;
  const xSpeed=a.v??a.vx??0,zSpeed=a.w??a.vz??0;
  const pace=(a.r>.53?8.2:9.25)*(1+.1*(a.ath||0));
  const recovery=Math.max(0,a.cool||0,a.diveEnd? a.diveEnd+.3-now:0);
  const delay=Math.min(.75,recovery)+(a.lunge?.25:0)+(a.mark?.18:0);
  for(const p of samples){
   const dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz);
   const closing=(xSpeed*dx+zSpeed*dz)/Math.max(.01,d);
   const turn=clamp((pace-closing)/52,0,.38)*Math.min(1,d/2.4);
   const arrive=delay+turn+Math.max(0,d-(flight?.82:1.05))/pace;
   const late=Math.max(0,arrive-p.dt);
   const cost=p.dt+late*2.65+arrive*.15+Math.max(0,p.h-2.15)*.14;
   if(cost<best){best=cost;chosen=i}
  }
 });
 return chosen
}
