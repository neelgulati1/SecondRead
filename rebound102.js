// Second chances on a forward pass. Keep the original play clock running
// until the ball is caught, touches the field, or leaves the playing area.
const Rebound102=(()=>{
 function open(f,hit=false){
  const b=f.loose,o=S.out,th=S.th;
  if(!b||o.kind!=='inc'||th.oob||S.st||S.qbRun||S.P.C.run)return;
  const tipped=!!S.tip||o.jd>=0;
  if(!hit&&!tipped&&!(th.catchable&&o.jr===th.i))return;
  const wr=f.o[o.jr],db=f.d[o.jd];
  if(!hit){
   // Redirect the incoming velocity at the contact, retaining more
   // forward speed on a glancing deflection than on a body bobble.
   const p=tipped?db:wr,dx=S.cdir[0],dz=S.cdir[1];
   const cross=p?(b.x-p.x)*dz-(b.z-p.z)*dx:0;
   const side=clamp(5*cross+.26*((p?.vx||0)*dz-(p?.vz||0)*dx),-4,4);
   const speed=clamp(Math.hypot(b.vx,b.vz),2,8)*(tipped?.94:.65);
   b.vx=dx*speed+dz*side+.21*(p?.vx||0);
   b.vz=dz*speed-dx*side+.21*(p?.vz||0);
   // Glancing swats tend to carry forward, centered hits pop up.
   b.vy=tipped?2.32-Math.min(3,Math.abs(cross)*3.1):-.85;
  }
  const v=f.rebound102={at:S.t,age:0,hit,wr,db,live:true,label:hit?'Knocked loose':tipped?'Tipped pass':'Bobbled pass',players:[]};
  for(const list of [f.o,f.d])for(const p of list){
   if(p.line||p===S.line.qb||gap(p,b)>13)continue;
   const same=p===wr||p===db;
   const skill=clamp((p.tech||0)+(p.side==='o'?(S.P.rec[list.indexOf(p)]?.hands||0):0),-1,1);
   // Players already tied up at contact have to regain balance and
   // relocate the ball. A free player can track it immediately.
   const balance=hit?.43+.023*f.break101.impulse:.32+.018*Math.hypot(p.vx,p.vz);
   v.players.push({p,same,skill,delay:(same?balance:.145)-.036*skill})
  }
  if(S.match||S.drive)liveCall(['tip52'],.7);
  ui()
 }
 function grounded(b,goal){
  return b.bounces>0||b.turf||Math.abs(b.x)>=26||b.z<=-goal-10||b.z>=110-goal
 }
 function stop(f,v){
  v.live=false;v.end=S.t;f.deadAt=S.tc;
  S.out.msg='INCOMPLETE · '+v.label+(f.loose.turf||f.loose.bounces?' hit the ground.':' went out of bounds.');
  S.th.ev=-.25;sfx.catchBall('inc');ui()
 }
 function take(f,v,a){
  const b=f.loose,db=a.side==='d',i=f[a.side].indexOf(a),th=S.th;
  v.live=false;v.end=S.t;v.winner=a;v.pick=db;v.height=b.y;
  // Return controls, review evidence, stats and the hand animation all
  // start at this touch, not at the original target or the hit.
  if(v.action?.p===a){
   v.action.secured={at:S.t-v.action.t,x:b.x,y:b.y,z:b.z};
  }else if(v.action?.kind==='dive')v.action.p.cool=.68;
  f.break101=f.grip101=f.feet100=f.loose=null;
  f.runner=a;a.inv=0;f.car=[a.side,i];f.startZ=a.z;f.direction=db?1:-1;
  f.protectedUntil=.18;f.ready=.11;f.follow=null;
  if(v.action?.secured&&v.action.kind==='dive')f.protectedUntil=f.ready=Math.max(.18,.82-v.action.secured.at);
  S.wr=null;S.tip=null;S.tc=0;
  Object.assign(th,{ta:S.t,x:QX+b.x*YD,y:LOS+b.z*YD,style:0,catchable:true,
   reboundHeight:b.y,yds:-a.z,fd:-a.z>=S.P.ytg,ev:db?-3.2:-a.z*.05});
  if(!db)th.i=i;
  Object.assign(S.out,{kind:db?'int':'comp',jr:db?-1:i,jd:db?i:-1,
   msg:db?'Intercepted off the deflection!':'Caught off the deflection!'});
  if(db&&S.defending){S.pick=i;view.fK=1}
  if(!Edge100.begin(f,a)){checkBoundary(f);Grip101.announce()}else ui()
 }
 function step(f,dt){
  const b=f.loose,v=f.rebound102,goal=S.P.goal||60;
  const n=Math.ceil(dt*120),h=dt/n;
  for(let j=0;j<n;j++){
   if(v.live&&grounded(b,goal))stop(f,v);
   bounceBall(b,h);
   v.age+=h;
   if(v.live&&grounded(b,goal))stop(f,v);
   // Read the current arc only. Take the two best pursuit angles per
   // side, without pulling distant players off their assignments.
   for(const r of v.players)r.pursue=false;
   if(v.live){
    const lead=clamp((b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*gravity*(b.y-1.48))))/gravity,0,.34);
    const x=b.x+lead*b.vx,z=b.z+lead*b.vz;
    if(v.mine)Tip103.move(v,b,h);
    for(const side of ['o','d']){
     let first,second;
     for(const r of v.players){
      const p=r.p;if(r.pursue||p.side!==side||v.age<r.delay||p.cool>0)continue;
      r.cost=Math.hypot(x-p.x-.1*p.vx,z-p.z-.1*p.vz);
      if(r.cost>6.4)continue;
      if(!first||r.cost<first.cost){second=first;first=r}
      else if(!second||r.cost<second.cost)second=r
     }
     for(const r of [first,second])if(r){
      r.pursue=true;
      driveBody(r.p,x,z,7.4+.45*r.skill,h,10)
     }
    }
   }
   const damp=Math.exp(-h*(v.live?2.4:7));
   for(const p of f.all){
    if(v.players.some(r=>r.pursue&&r.p===p))continue;
    p.x+=h*p.vx;p.z+=h*p.vz;p.vx*=damp;p.vz*=damp
   }
   separate(f.all,2);
   if(!v.live||b.y<.21||b.y>3.13)continue;
   let winner,score=0;
   for(const r of v.players){
    const a=r.p;
    const move=v.action?.p===a?v.action:null;
    if((v.age<r.delay&&(!move||r.same))||a.cool>0||Math.abs(a.x)>=26||a.z<=-goal-10||a.z>=110-goal)continue;
    const d=gap(a,b),relative=Math.hypot(b.vx-a.vx,b.vz-a.vz);
    if(move){
     const margin=Tip103.reach(move,S.t-move.t,b.x-a.x,b.z-a.z,b.y,relative,r.skill);
     if(margin>score){score=margin;winner=a}
     continue
    }
    if(b.y<.42||b.y>2.63)continue;
    const margin=.86+.095*r.skill-.025*relative-.33*Math.abs(b.y-1.58)-d;
    if(r.same&&b.vy>.25)continue;
    if(margin>score){score=margin;winner=a}
   }
   if(winner){take(f,v,winner);return}
  }
 }
 function pose(v){
  if(!v.live)return;
  for(const r of v.players){
   const a=r.p,d=gap(a,S.F.loose);
   if(d>2.25||v.age<r.delay-.085)continue;
   const g=fieldModel(a);if(!g)continue;
   const w=smooth(clamp((2.25-d)/1.35,0,1))*smooth(clamp((v.age-r.delay+.085)/.115,0,1));
   g.userData.spine.rotation.x-=w*.46*clamp(1.36-ball.position.y,0,1);
   Athletic.hands(g,ball.position,w)
  }
 }
 return {open,grounded,step,pose}
})();
