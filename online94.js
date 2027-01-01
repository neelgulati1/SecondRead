// Host simulation. Coordinates are yards relative to the snap, offense toward -Z.
const FullGame=(()=>{
 const actions=['w','a','s','d','shift',' ','c','tab','b','1','2','3','4','5','j','q','t','e','f','v','r','aim','p','x','n','k','g'];
 const names=['Kickoff','Punt','Field goal','Pass','Carry','Reception','Interception','Return','Incomplete','Sack','Tackle','Touchdown','Safety','Out of bounds','Field goal good','No good','Touchback','Downs','Timeout','Game over','First down','Pass broken up','Delay of game','Halftime','Overtime','Blocked kick','Extra point','Extra point good','Two-point conversion','Try failed','Two-point return','Choose the try','Kick out of bounds','Loose ball','Recovery','Gang tackle','Broken tackle','Penalty','Spike','Two-minute warning'];
 names[48]='Tipped pass';
 const hot=['go','slant','out','dig','curl','hitch','drag','post'];
 const covers=['cover1','cover2','cover3','cover4','cover0','blitz3','cover2man','bracket'];
 const book=i=>cities[i].book.concat([{n:'Punt',kick:1},{n:'Field goal',kick:2}]);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const side=i=>+(i>=11), point=(x,z)=>({x,z,v:0,w:0});
 const fromPath=p=>point(wx(p[0]),wz(p[1]));
 const flags=()=>({bits:0,boost:0,jump:0,cool:0,blitz:-1,charge:0,target:-1});
 function create(teams,first,length=90){
  const m={teams,first,stats:[[0,0,0,0,0],[0,0,0,0,0]],voice:[],serial:0,challenges:[2,2],score:[0,0],outs:[3,3],q:1,length,time:length,tryType:0,seq:0,off:1-first,y:65,d:1,need:10,ko:true,running:false};
  prepare(m);return m
 }
 function prepare(m){
  Object.assign(m,{seq:m.seq+1,phase:m.ko?1:0,pc:m.ko?10:16,calls:[-1,-1],ctrl:[flags(),flags()],t:0,carrier:5,kick:m.ko?1:0,flight:null,crossed:false,play:null,event:m.ko?0:3,fall:-1,power:0,protect:0,hold:0});
  Object.assign(m,{filmKey:0,release:-1,secured:null,spot:null,fast:false,cadence:null,enforced:null,pending:null,evidence:null,tape:[],lastFrame:-1,decision:-1,coach:-1,verdict:0,flag:null,accepted:0,changed:false,spill:null,loose:null,reel:null,counts:0,pairs:new Map(),impeded:new Map(),taken:0});
  m.shed118=null;m.carryState=null;m.hot=[0,0,0,0,0];m.line=null;m.aim=0;m.meterTime=0;m.locked=false;m.pick=[5,16];if(m.ko)m.pick[1]=21;
  const a=[-19,-10,2,10,19].map((x,i)=>point(x,i===2?6:1));
  a.push(point(0,5));
  for(let i=-2;i<=2;i++)a.push(point(i*1.8,.6));
  for(const x of [-19,-10,0,10,19,-7,7])a.push(point(x,a.length>=16?-14:-6));
  for(const x of [-4,-1.5,1.5,4])a.push(point(x,-1.2));
  m.a=a;m.ball=point(0,0);m.ball.h=.3;
  if(m.tryType===3){m.phase=5;m.pc=12;m.event=31}
  if(m.tryType===1){m.phase=1;m.kick=3;m.pc=16;m.event=26}
  if(m.kick)kickSet(m)
 }
 function kickSet(m){
  const posts=m.kick===3,punt=m.kick===2,ko=m.ko;
  const k={ko,posts,punt,y:m.y,depth:ko?0:punt?13:7};
  kickFormation(k,[6,7,8,9,10,0,1,2,3,4,5],[18,19,20,17,11,12,13,14,15,16,21],
   (_,index,x,z)=>m.a[index]=point(x,z));
  m.pick[1]=ko?21:14
 }
 function select(m,team,n){
  if(m.phase>=6)return decision(m,team,n);
  if(m.phase===1&&team===m.off&&!m.kick&&Number.isInteger(n)&&n>=0&&m.pc>.25){
   if(n>=100){
    const i=Math.floor((n-100)/10),k=n%10;
    if(i>=5||!hot[k]||m.play.C.run||m.hot[i]===k+1)return;
    m.hot[i]=k+1;editRoute(m.play,i,hot[k]);const r=m.play.rec[i];
    r.path=buildPath(r.pts,r.v);sim(m.play);m.line=initLine(m.play);return
   }
   if(n>=cities[m.teams[team]].book.length||n===m.calls[team])return;
   const pc=m.pc,def=m.a.slice(11);m.phase=0;m.calls[team]=-1;m.hot.fill(0);
   select(m,team,n);m.pc=pc;m.a.splice(11,11,...def);return
  }
  if(m.phase===5){
   if(team!==m.off||![0,1].includes(n))return;
   m.tryType=n+1;m.y=m.need=n?2:16;prepare(m);return
  }
  if(m.phase!==0||m.calls[team]!==-1||!Number.isInteger(n)||n<0)return;
  const off=team===m.off,options=off?book(m.teams[team]):covers;
  if(n>=options.length||off&&m.tryType&&options[n].kick)return;
  if(off)m.pc=Math.min(m.pc,5);
  m.calls[team]=n;
  if(m.calls.includes(-1))return;
  const call=book(m.teams[m.off])[m.calls[m.off]];
  m.phase=1;m.pc=9;
  if(call.kick){m.event=call.kick;m.kick=1+call.kick;m.pc=16;kickSet(m);return}
  const p=m.play=makePlay(Math.floor(Math.random()*999999),covers[m.calls[1-m.off]],null,true,call,null,true);
  p.goal=m.y;p.down=m.d;p.ytg=m.need;
  m.line=initLine(p);
  const f=at(p,0);
  f.r.forEach((a,i)=>m.a[i]=fromPath(a));f.d.forEach((a,i)=>m.a[11+i]=fromPath(a));
  m.a[5]=fromPath(qbAt(p,0));
  if(call.run&&!call.keeper)m.a[2]=point(call.dir*1.7,6);
  m.ball=point(0,0);m.ball.h=.3
 }
 function nearest(m,role,target,skip=-1){
  let best=Infinity,k;
  for(let i=role*11;i<role*11+11;i++){
   const d=dist(m.a[i],target);
   if(i!==skip&&d<best){k=i;best=d}
  }
  return k
 }
 function snap(m){
  if(!m.kick&&!m.tryType){
   const over=m.a.findIndex((a,i)=>i>=11&&a.z>-.16);
   if(over>=0)flag(m,'off',over,m.a[over])
  }
  m.phase=2;m.pc=0;m.running=false;m.event=m.tryType===1?26:m.kick?m.kick-1:m.play.C.run?4:3;
  if(m.kick){
   const k={team:m.off,ko:m.ko,punt:m.kick===2,posts:m.kick===3,y:m.y,depth:m.ko?0:m.kick===2?13:7,power:m.power,aim:m.aim,wind:0};
   const cap=k.ko?74+5*rate(m.off,22,'power'):k.punt?61+6*rate(m.off,22,'power'):kickingRange(m.off);
   k.distance=lerp(kMin(k),cap,k.power)-(k.posts?0:Math.abs(k.aim)*5);
   kickLaunch(k,true);
   const [x,h,z]=kickPoint(k,k.finish);
   m.good=k.cross<=1&&h>=3.33&&Math.abs(x)<=3.08;
   m.flight={x,z,k,i:21,t:m.ko?0:k.posts?-1.43:-2.04,len:k.duration*k.finish,start:{...m.a[5]}};
   if(m.kick!==3)m.pick[0]=nearest(m,0,m.a[21])
  }
 }
 function throwBall(m){
  const c=m.ctrl[0],i=c.target;c.target=-1;
  if(i<0||m.phase!==2||m.flight||m.crossed||m.kick||m.carrier!==5||m.a[5].z<=0||m.play.C.run)return;
  const power=clamp((c.charge-.065)/(c.quick?.335:.585),0,1);
  const th=i===5&&c.point?throwAt(m.play,c.point[0],c.point[1],m.t,power):leadPass(Math.min(i,4),power,axis(c));
  m.release=m.t;m.flight={x:wx(th.x),z:wz(th.y),th,i:th.i,start:{...m.a[5]},t:0,len:Math.max(.01,th.T)};
  m.pick[0]=th.i;c.charge=0
 }
 function axis(c){
  const x=+!!(c.bits&8)-!!(c.bits&2),z=+!!(c.bits&4)-!!(c.bits&1);
  const n=Math.max(1,Math.hypot(x,z)),yaw=c.yaw||0;
  return [(x*Math.cos(yaw)-z*Math.sin(yaw))/n,(z*Math.cos(yaw)+x*Math.sin(yaw))/n]
 }
 function input(m,team,bits,key,down,opt={}){
  const role=team^m.off,c=m.ctrl[role];c.bits=bits;
  c.square=opt.square===true&&role!==side(m.carrier)&&!m.loose&&!m.flight?.tip;
  c.yaw=Number.isFinite(opt.yaw)?clamp(opt.yaw,-Math.PI,Math.PI):role?Math.PI:0;
  c.quick=opt.quick===true;
  if(Number.isInteger(opt.style)&&catchStyles[opt.style])c.style=opt.style;
  if(key===21&&Array.isArray(opt.point)&&opt.point.length===2&&opt.point.every(Number.isFinite))
   c.point=[clamp(opt.point[0],1,W-1),clamp(opt.point[1],LOS-(m.y+9)*YD,H)];
  if(!down){
   if(!role&&c.target>=0&&key===(c.target===5?21:9+c.target))throwBall(m);

   return
  }
  if(m.phase===3&&m.pending?.running&&!m.warnDue&&m.time>0){
   if(key===16&&m.outs[team]){
    m.outs[team]--;m.pending.running=false;m.timeout=true;m.fast=false
   }else if(key===24&&!role&&!m.verdict&&!m.accepted){m.fast=true;m.pc=Math.min(m.pc,.48)}
   return
  }
  if(key===25&&!role&&m.phase===1&&!m.kick&&m.running&&!m.tryType){
   snap(m);m.time=Math.max(0,m.time-.6);markWarning(m);
   settle(m,8);if(m.event===8)m.event=38;return
  }
  if(key===16&&m.phase<=1&&m.running&&m.outs[team]){
   m.outs[team]--;m.running=false;m.event=18;m.pc=Math.max(m.pc,12);return
  }
  if(m.phase!==1&&m.phase!==2)return;
  if(role===1&&canRush118(m)&&[15,17,20].includes(key)){
   const id=m.pick[1],n=[15,17,20].indexOf(key);
   const body=m.play.C.run?m.a[id]:m.line.dl.find(a=>rushIndex(a)===id);
   if(body?.move114)Rush114.queue(body,m.shed118||m.line,m.t,n);
   else{
    // Keep the pre-snap order through an offensive audible or hot route.
    // Only one outstanding opener, and no free rush by a whole secondary.
    if(c.rusher!=null&&c.rusher!==id&&m.phase===2)return;
    c.opener=c.rusher===id&&c.opener===n?null:n;
    c.rusher=c.opener==null?null:id
   }
   return
  }
  if(key===23&&!role&&m.phase===1&&!m.tryType&&!m.kick&&m.pc>1.5){
   if(m.pc>(m.cadence??Infinity)-.7)return;
   m.cadence=m.pc;m.counts++;
   if(m.counts>1&&Math.random()<.22){flag(m,'falseStart',6,m.a[6]);settle(m,8)}
   return
  }
  if(m.loose){
   if(key===6||key===7)m.pick[role]=nearest(m,role,m.loose.ball,key===7?m.pick[role]:-1);
   const a=m.a[m.pick[role]];
   if(key===5&&m.loose.time>a.react&&dist(a,m.loose.ball)<4)diveForBall(a,m.loose);
   return
  }
  if(m.flight?.tip&&m.phase===2){
   const f=m.flight;
   if(c.jump>0&&m.a[m.pick[role]]?.effort)return;
   if(key===6||key===7)m.pick[role]=tipChoice(m,role,f,key===7?m.pick[role]:-1);
   if((key===5||key===26)&&!c.cool){
    const i=m.pick[role],p=m.a[i];
    if(!tipReady(f,i))return;
    c.skill=key;c.jump=key===26?.95:.47;c.cool=c.jump+.12;
    if(key===26){
     const [sx,sz]=axis(c),aim=Math.hypot(sx,sz)>.2;
     const x=aim?sx:f.tip.x+f.tip.vx*.15-p.x,z=aim?sz:f.tip.z+f.tip.vz*.15-p.z;
     const n=Math.hypot(x,z)||1;
     p.effort={kind:'dive',x:x/n,z:z/n};
     const pace=clamp(3.6+.55*(p.v*x+p.w*z)/n,2.5,7.5);
     p.v=pace*x/n;p.w=pace*z/n
    }else p.effort={kind:'jump'}
   }
   return
  }
  if(key===22&&role!==side(m.carrier)&&m.phase===2&&!m.flight){
   if((c.nextPunch||0)<=m.t){
    c.nextPunch=m.t+1.15;m.a[m.pick[role]].punchUntil=m.t+.43
   }
   return
  }
  if(!role&&m.phase===1&&key===5){if(!m.kick)snap(m);
   else if(!m.locked){m.locked=true;m.meterTime=0;m.aim=-1}
   else snap(m);return}
  if(role!==side(m.carrier)||m.flight&&m.kick){
   if(key===7)m.pick[role]=role*11+(m.pick[role]+1)%11;
   if(key===6){
    const f=m.flight,air=f?.th&&!m.kick?{th:f.th,duration:f.len,elapsed:f.t}:null;
    const pick=bestAngle112(m.a.slice(role*11,role*11+11),f||m.a[m.carrier],air,m.t);
    if(pick>=0)m.pick[role]=role*11+pick
   }
   if(key===8)c.blitz=m.pick[role];
   if(key===5&&m.phase===2&&!c.cool){c.skill=0;c.jump=.39;c.cool=.87}
  }else if(m.phase===2&&!m.flight){
   if((key>=9&&key<=13||key===21)&&!role&&m.carrier===5&&!m.kick&&!m.play.C.run&&!m.crossed&&m.a[5].z>0){c.target=key===21?5:key-9;c.charge=0}
   if([14,15,17,18,5].includes(key)&&!c.cool&&(m.carrier!==5||m.crossed||m.play?.C.run)){
    const kind=key===5?'spin':key===18?'arm':key===15?'left':'right';
    const [duration,cost,dir]=maneuvers[kind],f=m.carryState;
    if(!f||f.energy<cost)return;
    const toward=m.a[nearest(m,1-role,f.runner)].x<f.runner.x?f.direction:-f.direction;
    f.move={kind,start:m.t-f.start,duration,dir:dir||(kind==='arm'?toward:-toward),used:false};
    f.energy-=cost;c.boost=duration;c.cool=duration+.23;c.dir=role?-dir:dir;c.skill=key
   }
  }
 }
 function steer(a,x,z,pace,h,direct=false){
  const d=Math.hypot(x,z),k=pace/Math.max(d,.01);
  a.vx=a.v;a.vz=a.w;(direct?userPlant111:plant)(a,x*k,z*k,h,16,1.35);a.v=a.vx;a.w=a.vz;
  a.x+=a.v*h;a.z+=a.w*h
 }
 function takePossession(m,i,event){
  if(event===6||event===5){
   const a=m.a[i],out=Math.abs(m.flight?.x??a.x)>26.28||a.z< -m.y-9.8;
   const edge=out||Math.abs(a.x)>25.75;
   if(event===6||edge||-a.z>=15||m.d>=3&&-a.z>=m.need-.4)saveEvidence(m,event===6?5:2,i,out?2:0,edge)
  }
  m.secured={i,at:m.t,from:m.ball,dive:!!m.a[i].lunge};
  // Keep the original flight until the first receiver tucks it. The
  // authority simulates contact and sends a normal tipped-ball frame.
  if(event===5&&!m.flight?.tip&&m.flight){
   const style=m.ctrl[0].style??0,c=m.a[i],hands=clamp(m.play.rec[i]?.hands||0,-1,1);
   m.secured.gather={flight:m.flight,c,style,hands,seen:new Set(),time:clamp([.16,.19,.265,.222][style]-.026*hands,.13,.30)}
  }
  const previous=m.flight?.tip&&m.pick.slice();
  m.flight=null;m.carrier=i;m.pick[side(i)]=i;m.event=event;m.protect=.27;
  m.ctrl.forEach(c=>{c.blitz=-1;c.target=-1;c.charge=0});
  if(side(i))m.pick[0]=nearest(m,0,m.a[i]);
  if(previous)previous.forEach((id,r)=>{
   if(id!==m.pick[r]&&m.a[id]?.effort)m.ctrl[r].jump=m.ctrl[r].skill=0
  })
 }
 function result(m,event,inbounds=false){
  const k=m.carrier,a=m.a[k],ret=side(k),owner=m.off^ret;
  const spot=m.spot??a.z;
  let y=ret?100-m.y-spot:m.y+spot;
  let off=owner,ko=false,d=1,run=inbounds,pts=0;
  if(m.tryType){
   const made=event===14||event===11||event!==8&&event!==21&&event!==15&&y<=0;
   pts=made?(ret||m.tryType===2?2:1):0;event=!made?29:ret?30:pts===2?28:27;
   ko=true;off=m.off
  }else if(event===14){pts=3;ko=true}
  else if(event===32){off=1-m.off;y=m.ko?60:100-m.y+m.ball.z*-1}
  else if(event===15){off=1-m.off;y=Math.min(80,100-m.y-7)}
  else if(event===16){off=1-m.off;y=m.ko?70:80}
  else if(event!==8&&event!==21&&y<=0){event=11;pts=6;ko=m.q>4}
  else if(event!==8&&event!==21&&y>=100){
   if(ret&&m.endCatch){event=16;y=80}
   else{event=12;m.score[1-owner]+=2;ko=true}
  }else if(!ret&&!m.changed){
   if(event===8||event===21)y=m.y;
   y=Math.max(1,Math.round(y));
   if(m.y-y>=m.need){event=20}
   else if(m.d===4){off=1-m.off;y=100-y;event=17;run=false}
   else d=m.d+1
  }
  m.score[owner]+=pts;
  if(ko)y=65;
  y=clamp(Math.round(y),1,99);
  const tryType=event===11&&!ko?3:0;
  if(tryType){y=2;d=1}
  m.pending={tryType,off,y,d,need:d===1?Math.min(10,y):m.need+y-m.y,ko,running:!tryType&&run&&!ret&&!ko&&off===m.off};
  m.phase=3;m.event=event;m.pc=2.8;m.running=false;
  if(event===10||event===9||event===20)m.fall=k
 }
 function boundary(m){
  if(m.q>=4&&m.score[0]!==m.score[1]){m.phase=4;m.event=19;m.pc=0;return}
  m.q++;m.time=m.length;m.running=false;
  if(m.q===3||m.q>4){
   m.outs=[3,3];m.ko=true;m.y=65;m.d=1;m.need=10;
   m.off=m.q===3?m.first:m.q%2
  }
  prepare(m);if(m.q===3||m.q>4){m.event=m.q===3?23:24;m.pc=14}
 }
  // Sweep the flight segment against reachable hands. One deflection can
 // still become a completion or a turnover until the football hits grass.
 function tipReady(f,i){
  return (i<5||i>=11)&&!f.missed?.has(i)&&!(i===f.tipper&&f.age<.39||i===f.shaken&&f.age<.68)
 }
 function tipChoice(m,role,f,skip=-1){
  let best=Infinity,win=m.pick[role];
  for(let i=11*role;i<11*role+11;i++){
   if(!tipReady(f,i)||i===skip)continue;
   const d=dist(m.a[i],f.tip);
   if(d<best){best=d;win=i}
  }
  return win
 }
 function tip(m,f,j,from){
  const b=m.ball,p=m.a[j],vx=b.x-from.x,vz=b.z-from.z;
  const speed=Math.max(.01,Math.hypot(vx,vz)),dx=vx/speed,dz=vz/speed;
  const cross=(b.x-p.x)*dz-(b.z-p.z)*dx;
  const spin=clamp(cross*6+((p.v||0)*dz-(p.w||0)*dx)*.32,-4.1,4.1);
  f.tip={x:b.x,z:b.z,y:b.h,vx:dx*4.5+dz*spin,vz:dz*4.5-dx*spin,vy:2.1+Math.min(1.9,speed*2),w:20,angle:0,bounces:0};
  f.tipper=j;f.age=0;m.evidence=null;f.x=b.x;f.z=b.z;m.event=48;
  m.pick[0]=tipChoice(m,0,f);m.pick[1]=tipChoice(m,1,f)
 }
 function tipped(m,f,h){
  const b=f.tip;f.age+=h;bounceBall(b,h);
  m.ball={x:b.x,z:b.z,h:b.y};
  f.x=b.x+b.vx*.13;f.z=b.z+b.vz*.13;
  if(Rebound102.grounded(b,m.y))return settle(m,21);
  if(b.y>3.13||b.y<.21)return;
  let best=0,win=-1;
  for(let i=0;i<22;i++){
   const a=m.a[i],r=side(i);
   if(!tipReady(f,i)||Math.abs(a.x)>=26||a.z<=-m.y-10||a.z>=110-m.y)continue;
   const manual=m.pick[r]===i,up=manual&&m.ctrl[r].jump;
   if(up&&a.effort){
    const score=Tip103.reach(a.effort,(a.effort.kind==='dive'?.95:.47)-up,b.x-a.x,b.z-a.z,b.y,Math.hypot(b.vx-a.v,b.vz-a.w),a.tech||0);
    if(score>best){best=score;win=i}
    continue
   }
   if(f.age<.175||b.y>2.88||b.y<.4)continue;
   const radius=(up?1.15:manual?.77:.57)-(i>=18||i>=6&&i<11?.17:0);
   const score=radius-dist(a,b)-Math.max(0,b.y-(up?2.77:2.32))*1.6;
   if(score>best&&((b.vy<1.45&&b.y>1.02)||up)){best=score;win=i}
  }
  if(win<0)return;
  const a=m.a[win],r=side(win),enemy=m.a[nearest(m,1-r,b)];
  const traffic=clamp(1.35-dist(enemy,b),0,1);
  const jump=m.pick[r]===win&&m.ctrl[r].jump;
  const relative=Math.hypot(b.vx-a.v,b.vz-a.w);
  // One shot at securing the rebound. A second pair of hands or a
  // sideways stretch makes a clean catch harder. Don't roll each frame.
  const grip=clamp(.96+.18*best-.42*traffic-.032*relative-
    (win===f.tipper?.25:0)+(jump?.18:0),.17,.995);
  if(Math.random()>grip){
   (f.missed??=new Set()).add(win);b.vx=b.vx*.34+a.v*.24;b.vz=b.vz*.34+a.w*.24;
   b.vy=-1.5;b.w*=-.74;return
  }
  f.x=b.x;f.z=b.z;m.endCatch=win>=11&&m.a[win].z<=-m.y;
  takePossession(m,win,win>=11?6:5)
 }
 function lane(m,f,from,u){
  if(f.th.oob||f.t<.16||u>.92||m.ball.h>3.16)return false;
  const b=m.ball,dx=b.x-from.x,dz=b.z-from.z;
  for(let j=11;j<22;j++){
   const a=m.a[j],jump=m.pick[1]===j&&m.ctrl[1].jump>0;
   const k=clamp(((a.x-from.x)*dx+(a.z-from.z)*dz)/(dx*dx+dz*dz||1),0,1);
   const d=Math.hypot(a.x-from.x-k*dx,a.z-from.z-k*dz);
   const height=lerp(from.h,b.h,k),ceiling=jump?3.05:j>=18?2.27:2.43;
   if(height>ceiling||d>(jump?1.08:.63)-Math.max(0,height-ceiling+.4)*.37)continue;
   const read=jump||u>.44&&j<18&&height<2.3&&velocity(f.th.mode)<.9;
   if(read&&d<(jump?.72:.36)&&j<18){
    f.x=b.x;f.z=b.z;m.endCatch=a.z<=-m.y;takePossession(m,j,6)
   }else tip(m,f,j,from);
   return true
  }
  return false
 }
 function air(m,h){
  const f=m.flight;f.t+=h;
  if(f.tip)return tipped(m,f,h);
  const from=m.ball;
  if(f.t<0){
   const u=smooth(m.t/(m.ko?.93:f.k.posts?1.43:2.04)),snap=Math.min(1,2.5*u);
   const kicker=m.a[5];
   kicker.x=lerp(f.start.x,-.34,u);kicker.z=lerp(f.start.z,f.k.depth+.44,u);
   m.ball={x:0,z:f.k.depth*snap,h:.22+(m.ko?0:Math.sin(Math.PI*snap)*.87+(f.k.punt?snap*(1-u)*1.6:0))};
   const j=m.pick[1];
   if(!m.ko&&f.t>-.33&&m.ctrl[1].jump&&dist(m.a[j],m.ball)<1.85){
    m.kick=0;takePossession(m,j,25)
   }
   return
  }
  const u=Math.min(1,f.t/f.len);
  const [x,hgt,z]=f.k?kickPoint(f.k,u*f.k.finish):inAir(f.th,u);
  m.ball={x,z,h:hgt};
  if(m.kick>1&&f.t<.34&&m.ctrl[1].jump&&dist(m.a[m.pick[1]],m.ball)<1.6&&m.ball.h<3.4){
   m.flight=null;m.kick=0;takePossession(m,m.pick[1],25);return
  }
  if(!m.kick&&lane(m,f,from,u))return;
  if(u<1)return;
  if(!m.kick&&f.th.oob){if(Math.abs(f.x)<27&&-f.z>=15)saveEvidence(m,6,f.i,0,true);return settle(m,8)}
  if(m.kick===3)return settle(m,m.good&&Math.abs(f.x)<3.1?14:15);
  if(m.kick){
   if(f.k.out&&-f.z<m.y)return settle(m,32);
   if(-f.z>=m.y)return settle(m,16);
   const a=m.a[21];a.x=f.x;a.z=f.z
   takePossession(m,21,7);return
  }
  const manual=m.ctrl[1].jump&&dist(m.a[m.pick[1]],f)<2.25;
  const j=manual?m.pick[1]:nearest(m,1,f),gap=dist(m.a[j],f),reach=dist(m.a[f.i],f);
  const style=m.ctrl[0].style??0;
  const read=m.pick[1]===j&&m.ctrl[1].jump>0;
  if(gap<(read?2.25:1.1)&&(read||gap+.15<reach||gap<.55&&Math.random()<.15)){
   m.endCatch=m.a[j].z<=-m.y;takePossession(m,j,6)
  }else if(reach>2.1+catchStyles[style].jump||gap<[.48,.32,.45,.78][style]){
   if(-f.z>=15||m.d>=3&&-f.z>=m.need){
    const secure=reach<=2.8&&reach>2.1+catchStyles[style].jump&&style===2&&gap>2&&Math.abs(f.x)<26;
    saveEvidence(m,6,f.i,secure?1:0,secure||reach<2.95&&reach>2)
   }
   if(gap<1.25&&reach<2.4&&!m.evidence?.change)return tip(m,f,j,from);
   settle(m,gap<1.6?21:8)
  }
  else takePossession(m,f.i,5)
 }
 // Use the same quarterback footwork, blocking assignments and rush contact as Quick Play.
 function canRush118(m){
  if(!m.line||m.kick||m.flight||m.crossed||m.loose||m.spill||m.carryState?.wrap)return false;
  return m.play.C.run?m.carrier===5||m.carrier===2:m.carrier===5
 }
 // Online run plays use the live field bodies, not the pocket simulation.
 // Translate velocity at the solver boundary and keep the collision pass.
 function shed118(m,i,h){
  const a=m.a[i],c=m.ctrl[1];
  if(c.rusher!==i||c.jump||m.carryState?.wrap)return false;
  const l=m.shed118??=Rush114.groundLine(m.a.slice(6,11),m.a,m.a[m.play.C.keeper?5:2]);
  if(!a.move114)a.queue114=c.opener;
  a.vx=a.v;a.vz=a.w;
  for(const b of l.ol){b.vx=b.v;b.vz=b.w}
  const active=Rush114.step(a,l,m.t,h,i===m.pick[1]?axis(c)[0]:0);
  if(!active)return false;
  c.opener=null;
  const b=l.ol[a.move114.slot];
  a.v=a.vx;a.w=a.vz;b.v=b.vx;b.w=b.vz;
  return true
 }
 const rushIndex=a=>a.blitz==null?18+a.slot:11+a.blitz;
 function pocket(m,h){
  const p=m.play,L=m.line,c=m.ctrl[0],def=m.ctrl[1],start=m.t-h;
  S.t=start;
  steerPocket(p,start,h,{xy:c.target>=0&&c.target<5?[0,0]:axis(c),leading:c.target>=0&&c.target<5,sprint:!!(c.bits&16)});
  const index=rushIndex;
  if(def.rusher!=null&&def.opener!=null){
   const id=def.rusher;
   let a=L.dl.find(x=>index(x)===id);
   if(!a&&id>=11&&id<18){
    const g=m.a[id],sign=Math.sign(g.x)||1;
    a=playerBody(g.x,g.z,.46,{blitz:id-11,vx:g.v,vz:g.w,side:sign,lane:sign,edge:Math.abs(g.x)>3,power:1,speed:7.6,wrap:0});
    applyBody(a,rosterFor(1-m.off)?.[jersey(id)]);
    L.blitz.set(id-11,a);L.dl.push(a);L.all.push(a);def.blitz=id
   }
   if(a&&!a.move114)a.queue114=def.opener
  }
  L.control=(a,dt)=>{
   if(a.queue114!=null||a.move114){
    const active=Rush114.step(a,L,m.t,dt,index(a)===m.pick[1]?axis(def)[0]:0);
    if(a.move114&&def.rusher===index(a))def.opener=null;
    if(active)return true
   }
   if(index(a)!==m.pick[1]||!(def.bits&15)&&!def.square)return false;
   const [x,z]=axis(def),speed=(def.square?5.35:def.bits&16?9.45:7.45)*(a.blitz==null?.88:1);
   userPlant111(a,x*speed,z*speed,dt,19,1.3);a.x+=a.vx*dt;a.z+=a.vz*dt;return true
  };
  for(const a of L.dl){
   const g=m.a[index(a)];a.x=g.x;a.z=g.z;
   if(index(a)===m.pick[1]&&def.jump)a.diveEnd=m.t+def.jump
  }
  const sack=stepLine(p,start,h,L);
  const sync=(i,b)=>{const a=m.a[i];a.v=(b.x-a.x)/h;a.w=(b.z-a.z)/h;a.x=b.x;a.z=b.z};
  sync(5,L.qb);L.ol.slice(0,5).forEach((a,j)=>sync(6+j,a));L.dl.forEach(a=>sync(index(a),a));
  S.t=m.t;
  return sack!=null
 }
 function runCarrier(m,h,ret){
  const u=m.ctrl[ret],p=m.a[m.carrier];
  if(!m.carryState||m.carryState.runner!==p){
   const id=jersey(m.carrier);
   applyBody(p,rosterFor(m.off^ret)?.[id]);p.trait=starUnit(m.off^ret)[id];
   m.carryState={runner:p,all:m.a,start:m.t,energy:100,direction:ret?1:-1,lane:m.play?.C.run?m.play.C.dir*m.play.C.width/44:0}
  }
  const f=S.F=m.carryState;
  S.tc=m.t-f.start;S.qbRun=m.crossed;S.out={kind:m.event===5?'comp':''};
  if(m.kick)S.st={};
  for(let i=0;i<22;i++){
   const a=m.a[i];a.side=i<11?'o':'d';a.vx=a.v;a.vz=a.w;a.cool=Math.max(0,(a.cool||0)-h)
  }
  const pace=m.event===34?smooth(clamp(S.tc/(m.secured?.dive?.5:.21),0,1)):m.event===5?lerp(catchStyles[u.style??0].pace,1,smooth(S.tc/.6)):1;
  carry(f,h,pace,{x:+!!(u.bits&8)-!!(u.bits&2),z:+!!(u.bits&4)-!!(u.bits&1),sprint:!!(u.bits&16)});
  for(const a of m.a){a.v=a.vx;a.w=a.vz}
  p.x+=p.v*h;p.z+=p.w*h
 }
 // Totals become official only after the window for a flag or review closes.
 function bookPlay(m){
  const p=m.pending,o=m.stats[m.off],d=m.stats[1-m.off];
  if(m.accepted===1){m.stats[m.flag.team][4]+=m.flag.yards;return}
  if(m.tryType)return;
  if(!m.kick&&m.play){
   if(m.event===9)d[2]++;
   if(m.event===20||m.event===11&&m.carrier<11)o[1]++;
   if(![8,21,38].includes(m.event)){
    const end=m.spill?.z??m.spot??(m.carrier>=11?0:m.a[m.carrier].z);
    o[0]+=clamp(Math.round(-end),m.y-100,m.y)
   }
  }
  if(m.carrier>=11&&(!m.kick||m.spill&&m.spill.i<11))d[3]++;
  else if(m.carrier<11&&m.spill?.i>=11)o[3]++
 }
 function markWarning(m){
  const half=Math.ceil(m.q/2),mark=120-(m.q%2?m.length:0);
  if(m.q>4||m.warned===half||mark<=0||mark>=m.length||m.time>mark)return;
  m.warned=half;
  if(m.phase===2)m.warnDue=true;
  else{m.running=false;m.time=mark;m.pc=Math.max(m.pc,15);m.event=39}
 }
 function step(m,h){
  if(m.phase>=6)return officiate(m,h);
  if(m.phase===4)return;
  if(m.phase===5){if((m.pc-=h)<=0)select(m,m.off,0);return}
  if(m.phase===3){
   if((m.pc-=h)>0)return;
   bookPlay(m);
   const hurry=m.fast,prior=m.calls[0];
   Object.assign(m,m.pending);m.endCatch=false;
   if(m.warnDue)m.running=false;
   if(!m.tryType&&(m.time<=0||m.q>4&&m.score[0]!==m.score[1]))boundary(m);else prepare(m);
   if(m.phase<2){
    if(m.warnDue)m.event=39;else if(m.timeout)m.event=18;
    else if(hurry&&m.phase===0&&prior>=0){select(m,m.off,prior);m.pc=2.5}
   }
   m.warnDue=m.timeout=false;
   return
  }
  if(!m.tryType&&(m.running||m.phase===2&&(!m.ko||!m.flight))){m.time=Math.max(0,m.time-h);markWarning(m)}
  if(!m.tryType&&m.phase<=1&&m.time<=0)return boundary(m);
  if(m.phase===0){
   if((m.pc-=h)<=0){select(m,0,0);select(m,1,0)}
   return
  }
  if(m.phase===1){
   m.pc-=h;
   if(m.kick){
    m.meterTime+=h;
    if(!m.locked)m.power=kickMeter(m.meterTime,true);
    else m.aim=2*kickMeter(m.meterTime,false)-1;
    if(m.pc>0)return;
    if(!m.locked){m.power=.52;m.aim=.4}
   }
   if(m.pc<=0)snap(m)
  }
  const live=m.phase===2,a=m.a,c=m.ctrl;
  if(live){
   if(m.loose||m.carryState?.wrap)for(const u of c)for(const k of ['jump','cool','boost'])u[k]=Math.max(0,u[k]-h);
   m.t+=h;S.t=m.t;
   if(m.loose)return looseStep(m,h);
   if(m.carryState?.wrap)return fight(m,h)
  }
  for(const u of c){for(const k of ['boost','jump','cool'])u[k]=Math.max(0,u[k]-h);if(u.target>=0)u.charge+=h}
  if(c[0].charge>1.4)throwBall(m);
  const play=m.play,run=play?.C.run;
  if(live&&run&&!m.spill&&!play.C.keeper&&m.carrier===5&&m.t>=play.C.delay)takePossession(m,2,4);
  const line=live&&!m.flight&&!m.kick&&!run&&m.carrier===5&&!m.crossed;
  if(line&&pocket(m,h)){
   const hit=m.line.hit;
   return contact(m,hit.blitz==null?18+hit.slot:11+hit.blitz,true)
  }
  if(live&&!m.flight&&!m.kick&&!run&&m.carrier===5&&a[5].z<=0){
   m.crossed=true;m.event=4;c[0].target=-1;c[0].charge=0
  }
  const f=m.flight,ball=a[m.carrier],ret=side(m.carrier),passing=!m.kick&&!ret&&m.carrier===5&&!run&&!m.crossed&&ball.z>0;
  const paths=passing?at(play,m.t):null;
  const running=live&&!f&&!passing&&(ret||m.carrier!==5||m.crossed||play?.C.keeper);
  const glide=running&&c[ret].skill===26&&c[ret].jump>.13&&ball.effort&&m.pick[ret]===m.carrier;
  if(running&&!glide)runCarrier(m,h,ret);
  if(glide){
   const damp=Math.exp(-h*(c[ret].jump>.63?2:8));
   ball.v*=damp;ball.w*=damp;ball.x+=ball.v*h;ball.z+=ball.w*h
  }
  const engaged=new Map();
  const ground=live&&run&&!ret&&!f&&!m.kick&&!m.spill&&ball.z>-4.5;
  if(ground&&m.a[6].rated!==true)bodies(m);
  const design=ground?Gridiron.assignments(m):null;
  for(let i=0;i<22;i++){
   const r=side(i),p=a[i],u=c[r],bits=u.bits;
   const [x,z]=axis(u);
   if(running&&i===m.carrier)continue;
   if(line&&(i>=5&&i<=10||i>=18||i>=11&&m.line.blitz.has(i-11)))continue;
   const selected=m.pick[r]===i;
   if(!live&&(!r||!selected))continue;
   let target,pace=i>=18||i>=6&&i<11?6.9:8.7;
   if(selected&&u.skill===26&&u.jump>.13&&p.effort){
    const drag=Math.exp(-h*(u.jump>.60?1.15:8));
    p.v*=drag;p.w*=drag;p.x+=p.v*h;p.z+=p.w*h;continue
   }
   if(live&&run&&r&&!ret&&!m.spill&&!f&&!m.kick&&u.rusher===i){
    if(!p.rated)bodies(m);
    if(shed118(m,i,h))continue
   }
   if(selected&&live&&(x||z))p.brake111=.18;
   else p.brake111=selected?Math.max(0,(p.brake111||0)-h):0;
   const square=u.square&&r!==side(m.carrier)&&!u.jump&&!m.loose&&!f?.tip;
   if(selected&&(square||x||z||u.boost||!live||r===1&&p.brake111>0)&&!(m.kick&&f&&i===21)){
    steer(p,x+(u.boost?u.dir*1.7:0),i===m.carrier&&!f&&!z?(ret?.77:-.77):z,square?5.35:pace+(bits&16?1.35:0)+(u.jump||u.boost?2:0),h,live&&!u.jump&&!u.boost)
   }else{
    if(!live)continue;
    if(ground&&i===2&&m.carrier===5&&!play.C.keeper){
     target={x:play.C.dir*1.42,z:2.2};pace=7.45
    }else if(ground&&i===5&&!play.C.keeper){
     target=m.carrier===5?{x:play.C.dir*.55,z:4.18}:{x:-(play.C.dir||1)*2.8,z:5.7};pace=6.6
    }else if(ground&&i>=6&&i<=10&&design.has(i)){
     target={x:p.aimX,z:p.aimZ};pace=4.35
    }else if(ground&&!r&&i<5){
     const assigned=a[11+i];
     const outside=Math.abs(p.x)>10;
     target={x:assigned.x+clamp((ball.x-assigned.x)*.16,-.68,.68),z:assigned.z+.52};
     pace=outside?8.7:7.5
    }else if(ground&&r&&design.has(i)){
     const b=a[design.get(i)],flank=b.flank||Math.sign(p.x-b.x)||1;
     const shed=smooth(((b.battle||0)-.48)/.85);
     target={x:b.x+flank*(.64+1.04*shed),z:b.z+.15};
     pace=1.35+4.6*shed
    }else if(ground&&i>=11&&i<18&&play.def[i-11].ty!=='b'&&m.t<play.C.delay+.22){
     target={x:p.x+(ball.x-p.x)*.17,z:Math.min(-1.6,p.z+.5)};pace=3
    }else if(ground&&i>=11&&i<18&&i!==u.blitz&&play.def[i-11].ty!=='b'){
     // The force defender protects the sideline. Deep support stays goal-side
     // until the runner has declared a gap, then takes an interception angle.
     const deep=i>=16,corner=i===11||i===15;
     const lateral=clamp(ball.v*.32,-2.5,2.5);
     const fits=deep?2.25:corner?1.88:1.52;
     const read=smooth((m.t-play.C.delay-.12)/(fits-.54));
     const aiming=Gridiron.pursue(p,ball,ball.v,ball.w,pace,.46);
     const edge=Math.sign(p.x||1)*(corner?8.8:deep?4.6:3.15);
     target={x:lerp(edge+lateral,aiming.x,read),z:lerp(deep?-8:corner?-3.4:-2.6,aiming.z,read)};
     pace=lerp(deep?5.8:5.3,8.8,read)
    }else if(f?.tip){
     const d=dist(p,f),line=i>=18||i>=6&&i<=10;
     target=d<(line?3.5:9.5)?f:p;pace=line?5.5:9.25
    }
    else if(m.kick&&f){
     target=f.t<0?(r&&(i===14||i===15)?a[5]:i===21&&m.kick===2?f:p):m.kick===3?p:i===21?f:r?a[nearest(m,0,p)]:a[21]
    }else if(i===m.carrier&&!f){
     if(passing)target=p;
     else if(run&&m.t<1.3&&!ret)target={x:play.C.dir*play.C.width/3,z:-3};
     else target={x:p.x,z:p.z+(ret?1:-1)*9}
    }else if(passing&&!r&&i<5){
     target=f&&i===f.i?f:fromPath(paths.r[i]);pace=f&&i===f.i?10:9.2
    }else if(passing&&r&&i<18&&i!==u.blitz&&play.def[i-11].ty!=='b'){
     target=f&&f.t>.28&&dist(p,f)<10?f:fromPath(paths.d[i-11]);pace=8.2
    }else if(r!==ret){
     target=f||Gridiron.pursue(p,ball,ball.v,ball.w,pace,ground?.38:.64);if(!f&&!ground&&i<18)pace=9.12;
     if(passing&&i>=18&&m.t<1.9){pace=5.6;target={x:(i===18?-5.2:i===21?5.2:p.x),z:3}}
    }else if(passing&&i>=6){
     const mark=a[i===8?nearest(m,1,p):i<8?i+12:i+11];
     const anchor=(i-8)*2.15;
     target={x:clamp(mark.x,anchor-1.15,anchor+1.15),z:.95+Math.min(1.45,m.t*.55)}
    }else{
     target=a[nearest(m,1-r,p)]
    }
    const dx=target.x-p.x,dz=target.z-p.z;
    steer(p,dx,dz,Math.min(pace,Math.hypot(dx,dz)*9),h)
   }
   if(!live)p.z=clamp(p.z,-m.y-7,m.tryType?-.8:.45);
   if(i!==m.carrier||f)p.x=clamp(p.x,-26,26);
   p.z=clamp(p.z,-m.y-8,108-m.y)
  }
  if(!live)return;
  watch(m,h);
  for(let i=0;i<21;i++)for(let j=i+1;j<22;j++){
   const l=a[i],b=a[j],d=dist(l,b);
   if(d>1.26||line&&i>=5&&i<=10&&(j<=10||j>=18||m.line.blitz.has(j-11)))continue;
   if(!f&&(i===m.carrier||j===m.carrier)&&side(i)!==side(j))continue;
   const block=side(i)!==side(j)&&(ret?j!==m.carrier:i>=6||run&&i!==m.carrier);
   if(Gridiron.clash(l,b,i,j,h,block,f?-1:m.carrier)&&block)engaged.set(ret?i:j,ret?b:l)
  }
  if(f){air(m,h);return}
  const tuck=m.secured,ratio=tuck?smooth(clamp((m.t-tuck.at)/.23,0,1)):1;
  const targetX=ball.x+(ret?-.27:.27);
  m.ball={x:lerp(tuck?.from.x??targetX,targetX,ratio),z:lerp(tuck?.from.z??ball.z,ball.z,ratio),h:lerp(tuck?.from.h??1.21,1.21,ratio)};
  if(tuck?.gather){
   const g=tuck.gather,age=m.t-tuck.at;
   if(age>=g.time)tuck.gather=null;
   else{
    bodies(m);
    const hit=Grip101.challenge(g,a.slice(11),age);
    if(hit){
     const flight=m.flight=g.flight;
     const j=a.indexOf(hit.a);
     flight.shaken=m.carrier;
     m.carrier=5;m.carryState=m.secured=null;m.protect=0;
     tip(m,flight,j,{x:m.ball.x-hit.nx*.13,z:m.ball.z-hit.nz*.13});
     flight.tip.vy=clamp(hit.impulse*.18,1.1,3.1);
     return
    }
   }
  }
  if(ret&&ball.z>-m.y)m.endCatch=false;
  if(ret?ball.z>=100-m.y:ball.z<=-m.y)return settle(m,11);
  if(Math.abs(ball.x)>=26.4||ball.z<=-m.y-7||ball.z>=107-m.y)return settle(m,13);
  if(glide){
   if(c[ret].jump<.62&&a.some((p,i)=>side(i)!==ret&&dist(p,ball)<1.1))return settle(m,10,true);
   return
  }
  m.protect-=h;
  for(let i=(1-ret)*11;i<(2-ret)*11;i++){
   const dive=m.pick[1-ret]===i&&c[1-ret].jump;
   if(line&&(i>=18||m.line.blitz.has(i-11)))continue;
   if(!(a[i].cool>0)&&m.protect<=0&&!(engaged.has(i)&&Gridiron.through(a[i],engaged.get(i),ball))&&dist(a[i],ball)<(dive?1.76:a[i].r>.55?1.05:.94))return contact(m,i,passing)
  }
 }
 // Both clubs operate on the same bodies, including after possession flips.
 function jersey(i){return i===5?21:i>=11&&i<18?i-6:i>=18?i-1:i>=6?i+6:i}
 function bodies(m){
  for(let i=0;i<22;i++){
   const p=m.a[i],r=side(i);
   p.side=r?'d':'o';p.r=i>=18||i>=6&&i<11?.61:.455;
   if(!p.rated){applyBody(p,rosterFor(m.off^r)?.[jersey(i)]);p.rated=true}
   p.vx=p.v;p.vz=p.w
  }
 }
 function spill(m,f,hit,force){
  if(!stripBall(f,hit,force))return false;
  const u=f.fumble;
  m.spill={i:m.carrier,z:f.runner.z,x:f.runner.x,at:m.t,late:f.struggle>.49&&hit.low||f.spill?.behind>.65};
  m.loose=u;m.flight=null;m.event=33;m.crossed=true;
  for(let r=0;r<2;r++){
   m.pick[r]=nearest(m,r,u.ball);m.ctrl[r].target=-1;m.ctrl[r].charge=0
  }
  for(const a of m.a){a.v=a.vx;a.w=a.vz;a.lunge=null}
  saveEvidence(m,3,m.spill.i,m.spill.late?1:0,m.spill.late||hit.low||f.struggle>.28);
  return true
 }
 function punched(m,i){
  const a=m.a[i];if(!(a.punchUntil>m.t))return false;
  a.punchUntil=0;return true
 }
 function contact(m,i,sack=false){
  bodies(m);
  const c=m.a[m.carrier],a=m.a[i],dir=side(m.carrier)?1:-1;
  const f=S.F=m.carryState??={all:m.a,runner:c,direction:dir,energy:100,start:m.t};
  a.diveEnd=m.pick[side(i)]===i&&m.ctrl[side(i)].jump?m.t+.21:0;
  const hit=hitRecord(c,a,sack),punch=punched(m,i);
  if(!sack&&!hit.low&&hit.height>1.39&&hit.speed>5&&Math.abs(hit.spin)>1.05&&dist(c,a)<1.18&&Math.random()<.033)
   flag(m,'mask',i,c);
  const chance=sack?clamp(.04+.011*hit.speed+(punch?.23:0)+(m.ctrl[0].charge?.08:0),.03,.55):
   punch?clamp(.2+.065*(a.tech||0)-.05*(c.tech||0)+(hit.speed>5?.08:0),.08,.45):0;
  if(chance&&Math.random()<chance){spill(m,f,hit,true);return}
  if(sack)return settle(m,9,true);
  if(spill(m,f,hit,false))return;
  lockTackle(f,a);if(punch)f.grip*=.6;
  c.v=c.vx;c.w=c.vz;a.v=a.vx;a.w=a.vz;m.event=35;
  f.stall=0;f.origin=c.z;f.previous=c.z
 }
 function fight(m,h){
  const f=S.F=m.carryState,c=f.runner,r=side(m.carrier);
  bodies(m);f.struggle+=h;
  const group=[f.wrap,...f.gang];
  for(let i=0;i<m.a.length;i++){
   const a=m.a[i];if(a===c)continue;
   const d=dist(c,a);
   if(side(i)!==r&&d<1.46&&!(a.cool>0)&&!group.includes(a)&&group.length<4){
    f.gang.push(a);group.push(a);
    const hit=hitRecord(c,a);if(spill(m,f,hit,false))return
   }
   if(group.includes(a)&&punched(m,i)){
    const hit=hitRecord(c,a);
    if(Math.random()<.18+.06*f.gang.length){spill(m,f,hit,true);return}
    f.grip*=.58
   }
   if(!group.includes(a)){
    const u=m.ctrl[side(i)],[x,z]=axis(u);
    if(m.pick[side(i)]===i&&(x||z))steer(a,x,z,8.8,h);
    else if(side(i)!==r&&d>1.2)steer(a,c.x-a.x,c.z-a.z,7.5,h);
    else {a.v*=.83;a.w*=.83;a.x+=a.v*h;a.z+=a.w*h}
    a.vx=a.v;a.vz=a.w
   }
  }
  f.help=f.gang.length;f.onlinePush=!!(m.ctrl[r].bits&17);
  pileDrive(f,h);
  c.x+=c.vx*h;c.z+=c.vz*h;
  for(const a of group)driveWrap(f,h,a);
  separate(m.a,3);
  for(const p of m.a){p.v=p.vx;p.w=p.vz}
  m.ball={x:c.x,z:c.z,h:1.1};m.protect=0;
  if(f.direction*(c.z-f.bestZ)>0)f.bestZ=c.z;
  const stopped=f.direction*(c.z-f.previous)<h*.24;
  f.stall=stopped?f.stall+h:0;f.previous=c.z;
  if((r?c.z>=100-m.y:c.z<=-m.y))return settle(m,11);
  if(Math.abs(c.x)>=26.4)return settle(m,13);
  const arm=f.move?.kind==='arm'&&m.ctrl[r].boost>0&&!f.move.used;
  if(group.length===1&&f.struggle>.29&&f.grip<.48+(arm?.21:0)&&f.onlinePush){
   f.wrap.cool=.78;f.wrap=null;f.gang=[];m.event=36;m.protect=.17;
   if(arm)f.move.used=true;return
  }
  if(f.stall>.42||f.struggle>clamp(1.12-.19*f.gang.length-.12*f.grip,.47,1.05)){
   m.spot=f.bestZ;settle(m,10,true)
  }
 }
 function looseStep(m,h){
  const u=m.loose,b=u.ball;u.time+=h;bounceBall(b,h);FieldDetail.ricochet(b,m.a,h);
  m.ball={x:b.x,z:b.z,h:b.y};
  const r=side(m.carrier),dir=r?1:-1;
  if(Math.abs(b.x)>=26.5||b.z<=-m.y||b.z>=100-m.y){
   const c=m.a[m.carrier];m.loose=null;
   if(r?b.z>=100-m.y:b.z<=-m.y){
    if(!r)return settle(m,16);
    m.carrier=5;m.a[5].z=80-m.y;return settle(m,13)
   }
   c.z=dir*(b.z-u.origin)>0?u.origin:b.z;
   return settle(m,13)
  }
  let best=Infinity,win=-1;
  for(let i=0;i<22;i++){
   const a=m.a[i],team=side(i),control=m.ctrl[team],mine=m.pick[team]===i;
   const d=dist(a,b),[x,z]=axis(control);
   if(a.lunge&&u.time-a.lunge.at>.84)a.lunge=null;
   if(!mine&&!a.lunge&&u.time>a.react&&d>.88&&d<2.15&&b.y<.95)diveForBall(a,u);
   if(a.lunge||u.time<a.react){
    const drag=Math.exp(-(a.lunge?4:6)*h);
    a.v=a.vx*=drag;a.w=a.vz*=drag;a.x+=a.v*h;a.z+=a.w*h
   }else if(mine&&(x||z))steer(a,x,z,control.bits&16?10:8,h,true);
   else steer(a,b.x+.12*b.vx-a.x,b.z+.12*b.vz-a.z,Math.min(8.6,d*9),h);
   const ext=a.lunge?1.15*smooth((u.time-a.lunge.at)/.19):0;
   const reach=Math.hypot(a.x+(a.lunge?.x||0)*ext-b.x,a.z+(a.lunge?.z||0)*ext-b.z);
   if(u.time>=a.react&&reach<best){win=i;best=reach}
  }
  separate(m.a,3);
  if(win<0||b.y>1.03||best>(u.time<4?.86:1.04))return;
  const a=m.a[win];a.x=clamp(a.x,-26,26);a.z=clamp(a.z,1-m.y,99-m.y);
  const restrict=!r&&!m.changed&&!m.kick&&win!==m.carrier&&win<11&&
   (m.d===4||m.q>4||m.time+(m.q%2?m.length:0)<=120);
  m.changed=m.changed||side(win)!==r;m.loose=null;m.carryState=null;
  if(restrict){
   m.spot=Math.max(u.origin,b.z);m.carrier=win;
   for(const p of m.a)p.lunge=null;
   return settle(m,10,true)
  }
  takePossession(m,win,34);
  for(const p of m.a){
   if(p.lunge&&p!==a)p.cool=.38;
   p.lunge=null
  }
  m.pick[1-side(win)]=nearest(m,1-side(win),a);m.protect=m.secured.dive?.38:.2;
  m.ball={x:b.x,z:b.z,h:b.y}
 }

 // Adjudication is host-only. Keep provisional points out of the scoreboard
 // until a flag is resolved, and rebuild the next series only once.
 const penalties=['','hold','off','falseStart','defHold','illegal','dpi','rough','mask'];
 const issues=['','Ball spot','Sideline catch','Fumble','Goal line','Interception','Incomplete pass','Pass interference'];
 function flag(m,type,i,p){
  if(m.flag||m.kick||m.tryType||m.spill||m.carrier>=11)return;
  const defense=i>=11;
  m.flag={type,i,team:m.off^+defense,x:p.x,z:p.z,at:m.t};
  m.flagClip=m.tape.slice(-18)
 }
 function watch(m,h){
  if(m.flight?.tip||m.flag||!m.play||m.tryType||m.crossed||m.carrier!==5||m.play.C.run||m.spill)return;
  const f=m.flight,q=m.a[5],j=m.pick[1],player=m.a[j];
  if(f&&f.t>.34&&f.t<.85&&dist(player,q)<1.15&&m.ctrl[1].jump&&Math.hypot(player.v,player.w)>3)
   return flag(m,'rough',j,q);
  if(!f){
   for(const b of m.line.ol){
    const a=b.mark;
    if(a!==b.dragMark){b.dragMark=a;b.dragTime=0}
    if(!a||a===m.line.hit||a.z<b.z-.58||dist(a,b)>a.r+b.r+.11||
       Math.abs(a.x-b.x)<.82||(b.strain||0)<.36){b.dragTime=0;continue}
    b.dragTime+=h;
    if(b.dragTime>.18&&Math.random()<h*.068*(.45+.55*b.strain)*(1-.18*(b.tech||0)))
     return flag(m,'hold',b.slot===5?2:6+b.slot,b)
   }
  }
  // Only count sustained displacement along a receiver's actual path.
  for(let k=0;k<5;k++){
   const r=m.a[k];
   if(r.z>-1||f&&(k!==f.i||f.len-f.t<.14||f.th.oob||dist(r,f)>(f.len-f.t)*11+2))continue;
   for(let i=11;i<18;i++){
    if(i===j&&m.ctrl[1].jump)continue;
    const pair=obstruct(m.pairs,k*32+i+(f?256:0),r,m.a[i],h,!!f);
    if(!pair)continue;
    // The collision solver keeps the two bodies apart each tick. Count
    // cumulative lost stride before separation, never just proximity.
    const key=k*32+i+(f?256:0),db=m.a[i],d=dist(r,db);
    if(!pair.time){m.impeded.delete(key);continue}
    const obstruction=m.impeded.get(key)||{loss:0,checked:false};
    m.impeded.set(key,obstruction);
    const closing=((db.x-r.x)*(r.v-db.v)+(db.z-r.z)*(r.w-db.w))/Math.max(.01,d);
    if(closing>2.4)obstruction.loss+=Math.max(0,.79-d)*.5;
    if(pair.checked||obstruction.checked||obstruction.loss<(f?.24:.34)||pair.time<(f?.084:.10))continue;
    obstruction.checked=true;
    pair.checked=true;
    if(Math.random()<(i===j?.42:f?.14:.06)){
     if(f)return flag(m,'dpi',i,r);
     if(pair.depth>5||Math.hypot(r.v,r.w)<4)return flag(m,pair.depth>5?'illegal':'defHold',i,r)
    }
   }
  }
 }
 function enforcement(m){
  const f=m.flag,def=f.team!==m.off,personal=['mask','rough'].includes(f.type);
  const base=personal&&m.pending.off===m.off&&!m.pending.ko?Math.min(m.y,m.pending.y):m.y;
  const yards=f.type==='dpi'?clamp(Math.round(-f.z),1,Math.max(1,m.y-1)):
   def?Math.min(personal?15:5,Math.max(0,Math.floor(base/2))):
   -Math.min(f.type==='hold'?10:5,Math.floor((100-base)/2));
  const y=clamp(base-yards,1,99),first=def&&(f.type!=='off'||m.y-y>=m.need);
  f.yards= Math.abs(yards);
  return {off:m.off,y,d:first?1:m.d,need:first?Math.min(10,y):m.need+y-m.y,tryType:0,running:false,ko:false}
 }
 function frame(m){
  return {t:m.t,b:[m.ball.x,m.ball.z,m.ball.h],p:m.a.flatMap(a=>[a.x,a.z,a.v,a.w])}
 }
 function saveEvidence(m,kind,i,change=0,close=false){
  m.evidence={kind,i,change,close,changed:m.changed,z:m.a[i].z,at:m.t,frames:m.tape.slice(-18).concat(frame(m))}
 }
 function record(m){
  if(m.t-(m.lastFrame??-1)<.05)return;
  m.lastFrame=m.t;
  const p=frame(m);m.tape.push(p);if(m.tape.length>36)m.tape.shift();
  if(m.evidence&&m.t-m.evidence.at<.38)m.evidence.frames.push(p);
  if(m.flag&&m.t-m.flag.at<.42)m.flagClip.push(p)
 }
 function settlement(m,event,inbounds){
  m.fall=-1;result(m,event,inbounds);
  m.after=m.score.slice();
  m.score=m.before.slice();
  m.raw=event
 }
 function settle(m,event,inbounds=false){
  if(m.phase===3||m.phase>=6)return;
  m.before=m.score.slice();
  const r=side(m.carrier),a=m.a[m.carrier];
  if(!m.tryType&&(!m.kick||m.spill)){
   const gain=-(m.spot??a.z),edge=r?-gain-(100-m.y):gain-m.y;
   if(!m.evidence||!m.evidence.change&&!m.evidence.close&&m.evidence.kind!==3&&m.evidence.kind!==5){
    if(event===11||Math.abs(edge)<.48&&[10,13].includes(event)){
     const wasOut=Math.abs(a.x)>26.4;
     const last=m.tape.at(-1);
     const prev=last?.p[m.carrier*4+1]??a.z;
     const px=last?.p[m.carrier*4]??a.x;
     const atLine=lerp(px,a.x,clamp(((r?100-m.y:-m.y)-prev)/(a.z-prev||.001),0,1));
     const outFirst=wasOut&&Math.abs(atLine)>26.4;
     saveEvidence(m,4,m.carrier,outFirst&&event===11?3:0,wasOut||Math.abs(a.x)>25.7||event!==11)
    }else if(!r&&!m.changed&&[10,13].includes(event)&&Math.abs(gain-m.need)<.56){
     // Use the actual ball position at contact, before the rounded yard-line spot.
     const reached=gain>=m.need-.0001;
     saveEvidence(m,1,m.carrier,!reached&&Math.round(m.y-gain)<=m.y-m.need?4:0,true)
    }else if(!m.evidence&&event===13&&gain>=10)saveEvidence(m,1,m.carrier)
   }
  }
  settlement(m,event,inbounds);
  if(m.flag){
   m.enforced=enforcement(m);
   if(m.flag.type==='falseStart'){decide(m,true);return}
   m.phase=6;m.pc=10;m.decision=1-m.flag.team;return
  }
  checkReview(m)
 }
 function decide(m,take){
  m.accepted=take?1:2;m.decision=-1;
  if(take){
   m.pending=m.enforced;m.event=37;m.fall=-1;m.phase=3;m.pc=3.8;
   m.after=m.before.slice();m.score=m.before.slice()
  }else checkReview(m)
 }
 function checkReview(m){
  const e=m.evidence,p=m.pending;
  m.score=m.after.slice();m.phase=3;m.pc=m.flag?3.8:2.8;
  if(!e||m.tryType||m.kick&&!m.spill)return;
  const auto=m.q>4||m.time+(m.q%2?m.length:0)<=120||m.event===11||p.off!==m.off||m.changed;
  const team=e.kind===3?m.off^side(e.i):e.kind===5||e.kind===6?m.off:
   e.kind===4?(m.off^side(e.i))^+(m.event===11):
   e.kind===1&&m.event!==20?m.off:1-m.off;
  if(auto){
   if(e.close||e.change)startReview(m,-1);
   return
  }
  if(m.challenges[team]&&m.outs[team]){
   m.phase=7;m.decision=team;m.pc=5
  }
 }
 function startReview(m,team){
  m.phase=8;m.pc=3.4;m.decision=-1;m.coach=team;
  if(team>=0)m.challenges[team]--;
  m.reel=m.evidence.frames;
  m.reelAt=0
 }
 function verdict(m){
  const e=m.evidence;
  m.verdict=e.change?2:1;
  if(e.change){
   m.score=m.before.slice();m.spill=null;m.spot=null;m.carryState=null;m.carrier=e.i;m.flight=null;m.changed=!!e.changed;
   const p=m.a[e.i];
   if(e.change===2){m.carrier=5;settlement(m,8,false)}
   else{
    p.z=e.change===3?(side(e.i)?99-m.y:1-m.y):e.change===4?1-m.need:e.z;
    m.ball={x:p.x,z:p.z,h:1.1};settlement(m,e.change===3?13:10,e.change!==3)
   }
   m.score=m.after.slice()
  }else if(m.coach>=0)m.outs[m.coach]--;
  m.phase=3;m.pc=3.85;m.reel=null
 }
 function decision(m,team,n){
  if(m.decision!==team||!(m.phase===6?[500,501]:[502,503]).includes(n))return;
  if(m.phase===6)decide(m,n===500);
  else if(m.phase===7){
   if(n===502&&m.challenges[team]>0&&m.outs[team]>0)startReview(m,team);
   else {m.phase=3;m.pc=.6;m.decision=-1}
  }
 }
 function officiate(m,h){
  m.pc=Math.max(0,m.pc-h);
  if(m.phase===8){
   m.reelAt=clamp(Math.floor((3.4-m.pc)/3.05*m.reel.length),0,m.reel.length-1);
   if(!m.pc)verdict(m);return
  }
  if(m.pc)return;
  if(m.phase===7)return decision(m,m.decision,503);
  const good=m.after[m.decision]>m.before[m.decision];
  const bad=m.after[1-m.decision]>m.before[1-m.decision];
  const value=p=>p.off!==m.off?-150:100-p.y-3*(p.d-1)-.32*p.need;
  const prefer=(value(m.enforced)-value(m.pending))*(m.decision===m.off?1:-1)>0;
  decide(m,!good&&(bad||prefer))
 }

 // Replicate a rolling journal of numbered cues so both local booths can
 // recover short events even if an unreliable position packet is dropped.
 function broadcast(m,phase,event,air,acc){
  const cue=(kind,i=m.carrier,value=0)=>{
   m.voice.push([++m.serial,kind,m.off,i,value]);if(m.voice.length>5)m.voice.shift()
  };
  if(m.accepted&&!acc)cue(45,0,m.accepted);
  if(m.phase===6)return cue(44,m.flag.i);
  if(m.phase===8)return cue(46);
  if(m.phase===3&&phase!==3){
   const gain=-(m.spot??m.a[m.carrier].z);
   const first=m.event===20;
   const pile=(m.carryState?.gang?.length??0)>0;
   m.filmKey=m.verdict&&m.evidence?.kind===1?1:
    m.spill&&m.spill.i===5&&m.spill.z>0?2:
    m.spill?3:m.carrier>=11&&!m.kick?(m.event===11?4:5):
    m.event===21?6:
    m.event===9?(m.line?.blitz.size?7:8):
    m.event===11&&!m.kick?(m.release>=0?9:10):
    first&&m.d===4?11:first&&m.d===3?12:
    pile?13:m.release>=0&&m.secured&&-m.secured.from.z>20?14:
    m.release>=0&&m.secured&&gain>8&&gain+m.secured.from.z>gain*.6?15:
    first&&m.play?.C.run?(Math.abs(m.a[m.carrier].x)>6?16:17):0;
   if(m.verdict)cue(47,0,m.verdict);
   if(m.event!==37&&(!m.accepted||m.verdict))cue(m.event,m.carrier,Math.round(-(m.spot??m.a[m.carrier].z)));
   return
  }
  if(m.event===39&&event!==39)return cue(39);
  if(m.event===23&&event!==23)return cue(23);
  if(m.phase===1&&phase!==1&&!m.kick)return cue(40,m.d,m.need===m.y?0:m.need);
  if(m.phase!==2)return;
  if(m.flight&&!air)return cue(m.kick?41:42,m.kick?5:m.flight.i,m.kick||Math.round(-m.flight.z));
  if(phase!==2)return cue(m.play?.C.run?4:43,m.play?.C.run?2:5);
  if(event!==m.event&&[5,6,7,25,33,34,35,36,48].includes(m.event))cue(m.event)
 }
 // Scope the shared helpers to this match without changing local saves or controls.
 const scoped=fn=>(m,...args)=>{
  const oldS=S,oldM=match;
  try{
   match=m.context??={teams:m.teams.map(i=>cities[i]),homeSide:0,conditions:scheduleWeather(null,'Day')};
   Object.assign(match,{side:m.off,q:m.q,t:m.time,y:m.y,score:m.score,d:m.d,need:m.need});
   S={P:m.play||{C:{run:false},goal:m.y},t:m.t,line:m.line,ph:m.phase===2?'live':'pre',activeStars:{}};
   const phase=m.phase,event=m.event,air=!!m.flight,acc=m.accepted;
   const v=fn(m,...args);
   if(fn===step&&m.phase===2)record(m);
   if(phase!==m.phase||event!==m.event||air!==!!m.flight||acc!==m.accepted)broadcast(m,phase,event,air,acc);
   return v
  }finally{S=oldS;match=oldM}
 };
 return {create,select:scoped(select),step:scoped(step),input:scoped(input),penalties,issues,jersey,hot,book,covers,names,actions,canRush118,rushIndex}
})();

const onlineDuel = (() => {
 const prefix='secondread-grid-v4-', alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const code=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('');
 const styles=`<style>
 #srNet{width:min(410px,72vw);text-align:left}
 #srNet .duo{display:flex;gap:8px;align-items:center;margin:10px 0}
 #srNet .duo>*{flex:1;min-width:0}
 #srNet .room{font:900 30px monospace;letter-spacing:.15em;user-select:all}
 #srNet input{font:bold 17px monospace;text-transform:uppercase;width:100%;padding:10px;border:1px solid #75838d;border-radius:6px}
 #srNet .strip{background:#112333;color:white;border-left:5px solid #ff9944;padding:12px;font:bold 14px monospace;letter-spacing:.06em;margin:12px 0}
 #srNet button,#srNet select{width:100%;white-space:normal;height:auto}
 #srNet canvas{width:100%;max-height:42vh;object-fit:contain;display:block}
 #srNet small{display:block;line-height:1.5}
 </style>`;
 let current=null,city=0;
 function page(title,html){
  menu(title,styles+'<div id="srNet">'+html+'</div>');
  panel.scrollTop=0
 }
 function lobby(note=''){
  stop();
  page('Two players',`<div class="strip">11 ON 11 &nbsp; / &nbsp; FOUR QUARTERS</div>
  <p>Control your team live on both sides of the ball. Quick Match uses 90-second quarters. Private hosts choose the length.</p>
  <label for="netCity">Your team</label><div class="duo"><select id="netCity">${cities.map((t,i)=>'<option value="'+i+'">'+t.city+' '+t.name+'</option>').join('')}</select></div>
  <p role="status">${note}</p>
  <button class="btn" id="findDuel">Find online opponent</button>
  <div class="duo"><button class="btn alt" id="hostDuel">Create room</button><button class="btn alt" id="joinDuel">Join room</button></div>
  <small>Unranked · PeerJS connects you directly. Your opponent may see your IP address. Share room codes privately.</small>
  <div class="duo"><button class="btn alt" id="localDuel">Local QB duel · Same device</button></div>`);
  $('#netCity').value=city;$('#netCity').onchange=e=>city=+e.target.value;
  bind('#localDuel',beginDuel);
  bind('#findDuel',()=>connect('public'));
  bind('#hostDuel',()=>{
   page('Private game','<div class="strip">'+cities[city].city+' · '+cities[city].name+'</div><label for="privateLength">Quarter length</label><div class="duo"><select id="privateLength"><option value="90">90 seconds</option><option value="180">3 minutes</option><option value="300">5 minutes</option></select></div><button class="btn" id="openRoom">Create room code</button><div class="duo"><button class="btn alt" id="backNet">Back</button></div>');
   bind('#backNet',()=>lobby());bind('#openRoom',()=>connect('host',code(6),+$('#privateLength').value))
  });
  bind('#joinDuel',()=>{
   page('Join room','<form id="roomForm"><label for="roomKey">Six-character room code</label><div class="duo"><input autofocus id="roomKey" maxlength="6" required autocomplete="off" pattern="[a-zA-Z2-9]{6}"><button class="btn">Connect</button></div></form><button class="btn alt" id="goBack">Back</button>');
   $('#roomKey').focus();$('#roomForm').onsubmit=e=>{e.preventDefault();connect('join',$('#roomKey').value.toUpperCase())};
   bind('#goBack',()=>lobby())
  })
 }
 function stop(){
  const s=current;if(!s)return;
  current=null;clearInterval(s.timer);cleanup(s);
  try{if(s.conn?.open)s.conn.send({type:'leave'})}catch{}
  s.fast?.close();s.peer?.destroy()
 }
 function fail(reason){
  stop();
  if(S.duel){if(breakTimeDialog.open)breakTimeDialog.close();quit()}
  lobby(reason)
 }
 function connect(mode,room='',length=90){
  if(room&&!/^[A-Z2-9]{6}$/.test(room))return lobby('Check the six-character code.');
  if(!window.Peer||!window.RTCPeerConnection)return lobby('Online play requires a browser with WebRTC.');
  const s=current={mode,room,length,tries:0,started:Date.now()};
  const key=prefix+(room?'room-'+room:'queue');
  function attempt(host){
   const old=s.peer;s.peer=null;s.conn=null;old?.destroy();
   s.host=host;s.deadline=Date.now()+14000;
   page(room?(host?'Your room':'Joining room'):'Quick match',
    (room?'<div class="room">'+room+'</div>':'')+
    '<p id="linkState" role="status">Connecting…</p><button class="btn alt" id="cancelDuel">Cancel</button>');
   bind('#cancelDuel',()=>lobby());
   const p=s.peer=new Peer(host?key:prefix+code(18),{secure:true,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
   const active=()=>current===s&&s.peer===p;
   function retry(){
    if(!active())return;
    if(s.phase==='final'){
     stop();$('#again').remove();$('#againState').textContent='Final · Opponent left the match.';return
    }
    if(s.ready)return fail('Opponent disconnected. The game has ended.');
    if(mode==='public'&&++s.tries<5){
     s.peer=null;s.conn=null;p.destroy();s.deadline=Infinity;
     setTimeout(()=>{if(current===s)attempt(true)},300+Math.random()*900)
    }else fail(room?'Couldn’t connect. Check the room code and try again.':'Unable to match. Try again or create a private room.')
   }
   s.retry=retry;
   function attach(c){
    if(!active()||s.conn||c.label!==prefix||c.serialization!=='json'){c.close();return}
    s.conn=c;s.deadline=Date.now()+14000;
    $('#linkState').textContent='Opponent found. Connecting…';
    c.on('close',retry);c.on('error',retry);
    c.on('open',()=>{if(active()&&!host)send('join',{city})});
    c.on('data',m=>{
     if(!active()||!m||typeof m!=='object')return;
     if(m.type==='leave')return retry();
     if(!s.ready){
      if(host?m.type!=='join':m.type!=='start'||!validSeed(m.seed))return;
      if(!Number.isInteger(m.city)||!cities[m.city])return;
      if(!host){if(![90,180,300].includes(m.length)||mode==='public'&&m.length!==90)return;s.length=m.length}
      s.teams=host?[city,m.city]:[m.city,city];s.ready=true;s.last=Date.now();s.me=host?0:1;s.game=0;
      const seed=host?randomSeed():m.seed;
      if(host)send('start',{seed,city,length:s.length});
      // Free the public waiting ID while keeping the data channel alive.
      p.disconnect();begin(seed);return
     }
     s.last=Date.now();receive(s,m)
    })
   }
   p.on('connection',c=>host?attach(c):c.close());
   p.on('open',()=>{
    if(!active())return;
    if(!host)return attach(p.connect(key,{label:prefix,reliable:true,serialization:'json'}));
    s.deadline=Infinity;
    $('#linkState').textContent=room?'Share this code with your opponent. '+(s.length===90?'90 seconds':s.length/60+' minutes')+' per quarter.':'Waiting for another player to search…'
   });
   p.on('error',err=>{
    if(!active()||s.ready)return;
    if(host&&mode==='public'&&err.type==='unavailable-id')return attempt(false);
    if(err.type==='peer-unavailable')return retry();
    fail('Couldn’t reach matchmaking. Check your connection and try again.')
   })
  }
  s.timer=setInterval(()=>{
   if(current!==s)return;
   const now=Date.now();
   if(!s.ready){
    if(now-s.started>180000)return fail('No opponent joined in three minutes. Search again when ready.');
    if(now>s.deadline)s.retry();return
   }
   if(now-s.last>30000)return s.retry();
   if(s.phase==='match'&&now-s.lastFrame>35000)return fail('The other browser stopped updating the game.');
   if(now-(s.ping||0)>3000){send('ping',{stamp:performance.now()});s.ping=now}
  },125);
  attempt(mode!=='join')
 }
 function send(type,data={}){
  const s=current;
  if(s?.conn?.open)s.conn.send({type,game:s.game,i:s.i,...data})
 }
 const randomSeed=()=>Math.floor(Math.random()*1e9);
 const validSeed=n=>Number.isInteger(n)&&n>=0&&n<1e9;

 
// Only the host advances football rules. Send numbers, never remote markup or code.
 const G=FullGame,{canRush118,rushIndex}=G;
 function pack(m,viewer){
  const a=[m.seq,m.phase,m.q,m.time,m.pc,m.off,m.y,m.d,m.need,...m.score,...m.outs,
   m.kick,m.event,m.carrier,...m.pick,m.t,m.ball.x,m.ball.z,m.ball.h,+!!m.flight,
   m.power,m.ctrl[0].charge,m.calls[viewer],+(m.calls[1-viewer]>=0),m.fall,
   +m.running,(m.phase===2&&m.play?.C.run&&canRush118(m)?2:+((!!m.play?.C.run||m.crossed)&&(viewer===m.off||m.phase>=2))),m.ctrl[0].jump,m.ctrl[1].jump,m.ctrl[0].boost,m.ctrl[1].boost,viewer===m.off&&m.play?m.play.seed:0,m.tryType,m.aim,+m.locked,m.meterTime,...[0,1].map(r=>m.ctrl[r].square&&r!==+(m.carrier>=11)&&!m.ctrl[r].jump&&m.phase<=2&&!m.loose&&!m.flight?.tip?27:m.ctrl[r].skill||0),...(viewer===m.off?m.hot:[0,0,0,0,0])];
  const f=m.carryState,flag=m.flag,idx=p=>m.a.indexOf(p);
  const film=m.phase===8?m.reel[m.reelAt]:m.phase===6&&m.flagClip.length?m.flagClip[Math.min(m.flagClip.length-1,Math.floor((10-m.pc)%2.8/2.8*m.flagClip.length))]:null;
  if(film){a.splice(19,3,...film.b);a.push(...film.p)}
  else for(const p of m.a)a.push(p.x,p.z,p.v,p.w);
  const pile=!film&&!m.loose&&f?.wrap?[f.wrap,...f.gang]:[];
  const mask=test=>m.a.reduce((bits,p,i)=>test(p)?bits|1<<i:bits,0);
  a.push(...m.challenges,m.decision,m.coach,m.verdict,m.evidence?.kind||0,m.accepted,
    flag?G.penalties.indexOf(flag.type):0,flag?.i??-1,flag?.team??-1,flag?.yards||0,
    m.pending?.d||0,m.pending?.need||0,m.pending?.off??-1,m.pending?.y||0,
    +!!m.loose,idx(f?.wrap),mask(p=>pile.includes(p)),film?0:mask(p=>!!p.lunge),film?0:mask(p=>p.punchUntil>m.t),
    flag?.x||0,flag?.z||0,flag?.at||0,m.evidence?.i??-1,m.enforced?.d||0,m.enforced?.need||0,
    m.counts,m.serial);
  for(let i=0;i<5;i++)a.push(...(m.voice[i]||[0,0,0,0,0]));
  a.push(...m.stats[0],...m.stats[1],+(!!m.pending?.running&&!m.warnDue&&m.time>0),+!!m.timeout,m.release,m.secured?.at??-1,m.flight?.tip?.angle??m.loose?.ball.angle??0,m.filmKey,+!!m.secured?.dive);
  // Append only live animations. Buffered inputs are private to the defense.
  if(!film&&(m.phase===1||m.phase===2)&&canRush118(m)){
   const def=m.ctrl[1],mine=viewer!==m.off;
   if(mine&&def.opener!=null)a.push(def.rusher,-1,0,0,def.opener);
   const ground=m.play.C.run;
   for(const p of ground?m.a.slice(11):m.line.dl){
    const v=p.move114;if(!v)continue;
    const id=ground?m.a.indexOf(p):rushIndex(p);
    const ready=mine&&m.t-v.start>=v.span*.28&&Rush114.stalled(p,m.shed118||m.line,m.t);
    a.push(id,v.n,v.dir,v.start,ready?(p.queue114??-1)+5:v.counter?-2:-1)
   }
  }
  return a.map(n=>Math.round(n*100)/100)
 }
 function unpack(a){
  if(!Array.isArray(a)||a.length<204||a.length>259||(a.length-204)%5||!a.every((n,j)=>j>=151&&j<=153?Number.isInteger(n)&&n>=0&&n<2**22:Number.isFinite(n)&&Math.abs(n)<1e6))return;
  const rush115={};
  for(let j=204;j<a.length;j+=5){
   const [id,n,dir,start,status]=a.slice(j,j+5);
   if(!Number.isInteger(id)||id<11||id>21||rush115[id]||![-1,0,1,2].includes(n))return;
   if(n===-1?![0,1,2].includes(status):![-1,1].includes(dir)||![-2,-1,4,5,6,7].includes(status))return;
   rush115[id]={n,dir,start,span:Rush114.spans[n],status}
  }
  const [seq,phase,q,time,pc,off,y,d,need,u,v,ta,tb,kick,event,carrier,o,b,t,x,z,h,air,power,charge,call,locked,fall,running,run,j0,j1,e0,e1,seed,tryType,aim,accuracy,meterTime,k0,k1]=a;
  if(![0,1].includes(off)||![0,1,2,3,4,5,6,7,8].includes(phase)||![o,b,carrier].every(i=>Number.isInteger(i)&&i>=0&&i<22)||o>=11||b<11||y<1||y>99||!Number.isInteger(event)||!G.names[event])return;
  const [ca,cb,decision,coach,verdict,issue,accepted,penalty,offender,guilty,yards,nextDown,nextNeed,nextSide,nextY,loose,wrap,pile,diving,punch,fx,fz,at,subject,enforceDown,enforceNeed,counts,serial]=a.slice(134);
  if(!Number.isInteger(penalty)||!G.penalties[penalty]&&penalty!==0||!Number.isInteger(issue)||issue<0||issue>=G.issues.length)return;
  const voice=[];for(let i=162;i<187;i+=5)if(a[i])voice.push(a.slice(i,i+5));
  return {rush115,shed118:run===2,dove:a[203],filmKey:a[202],release:a[199],caught:a[200],spin:a[201],stats:[a.slice(187,192),a.slice(192,197)],roll:a[197],timeout:a[198],challenges:[ca,cb],decision,coach,verdict,issue,accepted,penalty,offender,guilty,yards,nextDown,nextNeed,nextSide,nextY,loose,wrap,pile,diving,punch,fx,fz,at,subject,enforceDown,enforceNeed,counts,serial,voice,seq,phase,q,time,pc,off,y,d,need,score:[u,v],outs:[ta,tb],kick,event,carrier,pick:[o,b],t,x,z,h,air,power,charge,call,locked,fall,running,run,jump:[j0,j1],boost:[e0,e1],seed,tryType,aim,accuracy,meterTime,skill:[k0,k1],hot:a.slice(41,46),a:a.slice(46,134)}
 }
 function speakGame(s,m){
  // Cues use host sequence numbers and the bundled voices. Playback settings
  // stay local. Never use an opponent's text as an audio or DOM instruction.
  const previous=match;
  try{
   match=s.board;match.score=m.score;match.side=m.off;
   for(const [id,k,off,i,value] of m.voice){
    if(![id,k,off,i,value].every(Number.isInteger)||id<=s.spoken||id>m.serial||off<0||off>1||i<0||i>21)continue;
    s.spoken=id;
    if(!settings.sound||s.muted||document.hidden)continue;
    const team=off^+(i>=11),who=radioName(team,G.jersey(i)),pick=(...a)=>a[(id+m.seq)%a.length];
    const call=(words,level=.3)=>sayLines([phrase(words,'result',level)]);
    const down={d:i,need:value||1,y:value?100:1};
    if(k===18&&!settings.fullBooth)call(["af_time"]);else if(k===23){clearAir();sayLines([exchange(m.score[0]===m.score[1]?'hTie':Math.abs(m.score[0]-m.score[1])>13?'hWide':'hLead')])}
    else if(k===39){tone(880,.16,'sine',.04);sayLines([exchange('halfclock')])}
    else if(k===44||k===45){
     clearAir();
     if(k===44&&m.penalty)announceFoul({type:G.penalties[m.penalty],def:m.guilty!==off,number:jerseyF(G.jersey(m.offender))});
     if(k===45){
      const end=m.event===11?['goal']:m.nextSide!==off?['change','down1']:['down'+m.nextDown];
      playReferee([value===1?'yes':'no',...yardWords(value===1?m.yards:0),...end])
     }
    }else if(k===46||k===47){
     clearAir();call([k===46?'review52':value===2?'over52':'stands52']);tone(k===46?550:value===2?760:430,.18,'triangle',.05)
    }else if(k===40){if(!settings.fullBooth||i!==1||m.seq%3===0)call(compactDown(down))}
    else if(k===41)call([value===2?'punt':'kick']);
    else if(k===42)call([value>22?pick('deep','launch'):pick('quick','fires','fire')],.5);
    else if(k===43){
     const qb='qb'+who[0];
     if(m.seq%4!==1)call([m.seq%3&&window.radioCalls[qb]?qb:pick('air','pocket','snapA')])
    }
    else if(k===4){
     const rb='rb'+who[0];
     call([window.radioCalls[rb]&&m.seq%3?rb:pick('give','ground')])
    }
    else if(k===5)call([who,pick('caught','secure')],.52);
    else if(k===6)call([pick('intercept','pickB')],1);
    else if(k===7)call(['return']);
    else if(k===33||k===34){
     clearAir();call(k===33?[pick('loose','strip52')]:[who,'recover'],1)
    }
    else if(k===48)call(['tip52'],.92);
    else if(k===36)call(['break'],.6);
    else if(k===35){if(!s.host)sfx.thud();if(m.seq%4===0)call(['drive52'],.65)}
    else if(k===25)call(['loose'],1);
    else{
     let words=[],topic='';
     const score=m.score[0]-m.score[1],margin=Math.abs(score);
     if(k===11){clearAir();words=[who,pick('endzone','td','scoreB')];topic=!margin?'tie':margin>14?'wide':(score>0?0:1)===team&&margin<6?'lead':'close'}
     else if(k===9){words=[pick('sack','sacked')];topic=m.seq%2?'stops':''}
     else if(k===21)words=['bat52'];
     else if(k===38||k===8)words=[pick('inc','incomplete')];
     else if(k===15||k===29)words=['failed'];
     else if(k===14||k===27||k===28||k===30)words=['converts'];
     else if(k===17){words=['stop'];topic=pick('turn','take')}
     else if([10,20,13].includes(k)&&!m.kick&&team===off){
      words=compactYards(value);
      if(!settings.fullBooth)words.push('gain56_'+value,m.run?'run56':'completion56');
      if(value>=20)topic='march'
     }
     if([10,13].includes(k)&&team!==off&&!m.kick){words=[who,'return'];topic='turn'}
     if(!topic&&m.q===4&&m.time<45&&m.seq%3===1)topic=m.time<20?'last':'late';
     if(words.length){
      const lines=[phrase(words,'result',k===11?1:.45)];
      if(settings.fullBooth&&k===20&&value>=10&&!topic)lines.push(phrase(['humanFirst'],'result',.3));
      const angle=['','inches52','analyst_strip','analyst_loose','analyst_six','analyst_pick','hands52','analyst_pressure','analyst_rush','analyst_airTD','analyst_rushTD','analyst_four','analyst_third','wrap52','analyst_deep','analyst_yac','analyst_edge','analyst_inside'][m.filmKey];
      s.recentFilm??=[];
      if(angle&&(!topic||m.seq%2)&&!s.recentFilm.includes(angle)&&m.seq-(s.lastTalk??-4)>=2){
       lines.push(phrase([angle],'analyst'));s.recentFilm=[angle,...s.recentFilm.slice(0,4)];s.lastTalk=m.seq
      }
      if(topic&&m.seq-(s.lastTalk??-4)>=3){lines.push(exchange(topic));s.lastTalk=m.seq}
      sayLines(lines)
     }
    }
   }
  }finally{match=previous}
 }
 function state(s,a,id=0){
  if(id&&id<=s.frameId)return;
  const m=unpack(a);if(!m)return;
  if(id)s.frameId=id;
  s.arrival=performance.now();
  if(!s.host)s.lastFrame=Date.now();
  if(m.phase===4)return finish(s,m);
  if(!s.view||s.view.seq!==m.seq||m.phase!==s.view.phase){
   s.ui='';s.page=0;s.check='';s.rec=0;s.kind120=null;
   if(!s.view||s.view.seq!==m.seq){s.bits=0;s.square=false;s.cam=false;s.rig={};s.defCam=null;s.yaw=0;s.pan=0;s.pose=m.a.slice();s.ball=[m.x,m.z,m.h]}
   if(m.phase===2)sfx.snap();
   if(m.phase===3){if(m.event===11||m.event===14)sfx.cheer();else if(m.fall>=0)sfx.thud()}
  }else if(m.air&&!s.view.air)sfx.throw();
  else if(!m.air&&s.view.air&&m.phase===2)sfx.catchBall('comp');
  s.view=m;try{speakGame(s,m)}catch(err){console.warn('Online commentary unavailable',err)}
 }
 function receive(s,m){
  if(m.game!==s.game)return;
  if(m.type==='ping'){send('pong',{stamp:m.stamp});return}
  if(m.type==='pong'&&Number.isFinite(m.stamp)){
   const sample=performance.now()-m.stamp;
   if(sample>=0&&sample<5000)s.rtt=s.rtt?lerp(s.rtt,sample,.3):sample;
   return
  }
  if(s.phase==='final'){
   if(m.type==='again'){s.other=true;$('#againState').textContent='Your opponent wants a rematch.';rematch(s)}
   if(!s.host&&m.type==='restart'&&s.again&&s.other&&validSeed(m.seed))begin(m.seed);
   return
  }
  if(s.phase!=='match')return;
  if(!s.host){
   if(m.type==='frame'&&Number.isSafeInteger(m.id)&&m.id>0)state(s,m.data,m.id);
   return
  }
  if(m.type==='stream'){s.streaming=true;return}
  if(m.type==='ready'){s.startedPlay=true;return}
  const g=s.model;
  if(m.type!=='pad'||!Number.isInteger(m.bits)||m.bits<0||m.bits>31)return;
  s.lastFrame=Date.now();
  if(m.seq!==g.seq)return;
  if(m.call!=null){G.select(g,1,m.call);return}
  if(!Number.isInteger(m.k)||m.k< -1||m.k>=G.actions.length)return;
  G.input(g,1,m.bits,m.k,m.down===true,m)
 }
 function control(s,k=-1,down=false,call=null){
  if(s.phase!=='match'||!s.view)return;
  if(k===19&&down){if(s.me!==s.view.off)s.wide=!s.wide;else {cycleView94();s.chase=settings.chase}s.ui='';return}
  if(k===23&&(s.square||(s.me^s.view.off)!==+(s.view.carrier>=11))){
   s.square=down;k=-1
  }
  const opt={square:!!s.square,style:s.style,quick:!!settings.quickCharge,yaw:s.yaw||0,point:k===21?s.point:null};
  if(k>=0&&k<5)s.bits=down?s.bits|1<<k:s.bits&~(1<<k);
  if(s.host){
   if(s.model.seq!==s.view.seq)return;
   if(call!==null)G.select(s.model,0,call);
   else G.input(s.model,0,s.bits,k,down,opt)
  }else send('pad',{seq:s.view.seq,bits:s.bits,k,down,call,...opt})
 }
 function begin(seed){
  const s=current;s.game++;s.phase='match';s.again=s.other=false;s.ui='';s.bits=0;s.cam=false;
  s.startedPlay=false;s.view=null;s.lastFrame=Date.now();s.lastKit=-1;s.routeSeq=-1;s.bug='';
  s.flagSeq=-1;s.dance=null;s.snap=-1;s.frameId=0;s.spoken=0;s.recentFilm=[];s.lastTalk=-4;s.style=settings.catchStyle??0;s.wide=!!settings.defWide;s.chase=!!settings.chase;s.numbered=!!settings.numbered;
  // A delayed position update must not hold up newer positions or reliable controls.
  // Negotiate an optional second SCTP stream over the existing WebRTC connection.
  if(!s.fast)try{
   const ch=s.fast=s.conn.peerConnection.createDataChannel('positions',{negotiated:true,id:48,ordered:false,maxRetransmits:0});
   ch.onmessage=e=>{
    if(current!==s||s.host||s.phase!=='match'||typeof e.data!=='string'||e.data.length>3000)return;
    let msg;try{msg=JSON.parse(e.data)}catch{return}
    if(msg?.type==='frame')receive(s,msg)
   };
   ch.onopen=()=>{if(current===s)send('stream')};
   ch.onclose=()=>{s.streaming=false}
  }catch{}
  if(s.host)s.model=G.create(s.teams,seed%2,s.length);
  else send('ready');
  panel.close();mount(s);
  let time=performance.now(),debt=0,last=0,reliable=0,id=0;
  function tick(){
   if(s!==current||s.phase!=='match')return;
   const now=performance.now();
   if(s.host){
    if(s.bits&&s.view&&s.view.seq===s.model.seq)s.model.ctrl[s.me^s.model.off].yaw=s.yaw;
    debt+=Math.min(.2,(now-time)/1000);time=now;
    while(debt>=1/60){if(s.startedPlay)G.step(s.model,1/60);debt-=1/60}
    const g=s.model,change=s.view?.phase!==g.phase||s.view?.seq!==g.seq||s.view?.serial!==g.serial||s.view?.penalty!==(g.flag?G.penalties.indexOf(g.flag.type):0);
    if(change||now-last>=30){
     const fresh=change||now-reliable>=500;
     const msg={id:++id,data:pack(g,1)};
     if(!fresh&&s.streaming&&s.fast?.readyState==='open'){
      if(s.fast.bufferedAmount<4096)s.fast.send(JSON.stringify({...msg,type:'frame',game:s.game}))
     }else if(fresh||s.conn.dataChannel.bufferedAmount<4096){
      send('frame',msg);reliable=now
     }
     last=now
    }
    state(s,pack(g,0))
   }else if(now-last>90){last=now;control(s)}
  }
  s.tick=setInterval(tick,1000/60);tick();
  let prev=0;
  function paint(now){
   if(s!==current||s.phase!=='match')return;
   if(s.view){
    const dt=clamp((now-prev)/1000,.001,.1);
    s.cost=lerp(s.cost||.017,dt,.05);
    if(now>(s.nextScale||0)){
     s.nextScale=now+2000;
     const scale=clamp((s.scale||1)+(s.cost>.026?-.12:s.cost<.019?.06:0),.64,1);
     if(s.scale!==scale){s.scale=scale;s.width=0}
    }
    draw(s,s.view,dt);hud(s,s.view)
   }
   prev=now;s.raf=requestAnimationFrame(paint)
  }
  s.raf=requestAnimationFrame(paint)
 }
 function cleanup(s){
  clearInterval(s.tick);cancelAnimationFrame(s.raf);s.abort?.abort();
  if(!s.root)return;
  stage.prepend(gl);s.root.remove();s.root=null;clearAir();stopReferee();ambience(false);routeGroup.visible=false;
  selectedRing.visible=passRing.visible=false;
  gl.style.filter='';fit()
 }
 function linescore(s,m){
  const teams=s.teams.map(i=>cities[i].code);
  return '<table style="margin:10px auto;width:min(100%,370px);text-align:center;font-variant-numeric:tabular-nums"><thead><tr><th>'+teams[0]+'</th><th>GAME STATS</th><th>'+teams[1]+'</th></tr></thead><tbody>'+
   ['Offensive yards','First downs','Sacks','Takeaways','Penalty yards'].map((key,i)=>'<tr><td>'+m.stats[0][i]+'</td><th style="opacity:.74">'+key+'</th><td>'+m.stats[1][i]+'</td></tr>').join('')+'</tbody></table>'
 }
 function finish(s,m){
  cleanup(s);s.phase='final';
  const lead=m.score[s.me]-m.score[1-s.me];
  page(lead>0?'You win':'Opponent wins','<div class="strip">'+cities[s.teams[0]].code+' '+m.score[0]+' &nbsp; / &nbsp; '+cities[s.teams[1]].code+' '+m.score[1]+'</div>'+linescore(s,m)+'<p id="againState">Final · '+(m.q>4?'Overtime':'Four quarters')+'</p><button class="btn" id="again">Rematch</button><div class="duo"><button class="btn alt" id="leaveDuel">Leave match</button></div>');
  bind('#leaveDuel',()=>lobby());
  bind('#again',()=>{s.again=true;$('#again').disabled=true;$('#againState').textContent='Waiting for your opponent…';send('again');rematch(s)})
 }
 function rematch(s){
  if(!s.host||!s.again||!s.other)return;
  const seed=randomSeed();send('restart',{seed});begin(seed)
 }

 
function draw(s,m,dt){
  const oldS=S,oldM=match;
  try{
   const role=s.me^m.off,slot=m.pick[role],live=m.phase===2,pre=m.phase<=1;
   const models=[...offense,qbFigure,...blockers,...defense,...rushers];
   match=s.board;Object.assign(match,{side:m.off,score:m.score,q:m.q,t:m.time,d:m.d,need:m.need,y:m.y});
   if(s.snap!==m.seq){s.snap=m.seq;s.play={goal:m.y,down:m.d,ytg:m.need,C:{run:!!m.run}}}
   S={online:true,ph:pre?'pre':live?m.air?'fly':'live':'res',t:m.t,defending:!!m.off,P:s.play,fakeAt:-1,calling:false,frames:[]};
   s.play.C.run=!!m.run;
   if(m.release>=0)S.th={t:m.release};
   if(m.charge)S.charge={start:performance.now()-m.charge*1000};
   if(m.kick||m.carrier!==5||m.run)S.st={team:m.off,name:G.names[m.event],phase:'live'};
   if(m.event===11&&m.phase===3)S.F={ended:'Touchdown'};
   if(m.penalty&&!m.accepted){
    if(s.flagSeq!==m.seq){s.flagSeq=m.seq;s.flagTime=venue.time}
    S.onlineSignal=m.phase===6&&m.pc<9.15;S.flag={type:G.penalties[m.penalty],x:m.fx,z:m.fz,time:s.flagTime,at:m.at};
   }
   if(m.phase===8)S.onlineReview=G.issues[m.issue];
   frameDt=dt;
   if(s.lastKit!==m.off+2*!!m.kick){
    const st=S.st;if(!m.kick)delete S.st;
    s.lastKit=m.off+2*!!m.kick;models.forEach(g=>{g.visible=true;g.userData.paint()});S.st=st;
    for(const o of [routeGroup,reticle,zone,arcLine,proRing,myRing,landRing,hintRing,passRing,...markers])o.visible=false;
    tagSprites.forEach(o=>o.s.visible=false);olMats.forEach(mat=>mat.opacity=1)
   }
   const routes=!role&&m.phase===1&&!m.kick&&Number.isInteger(m.call)&&m.call>=0&&m.call<cities[s.teams[s.me]].book.length;
   const routeID=m.seq+'/'+m.seed+'/'+m.hot.join('');
   if(routes&&s.routeSeq!==routeID){
    const call=cities[s.teams[s.me]].book[m.call];
    const plan=makePlay(m.seed,'cover1',null,true,call,null,true);plan.goal=m.y;
    m.hot.forEach((k,i)=>{if(G.hot[k-1]){editRoute(plan,i,G.hot[k-1]);const r=plan.rec[i];r.path=buildPath(r.pts,r.v)}});
    buildRoutes(plan);s.routeSeq=routeID
   }
   routeGroup.visible=routes;
   moveField(m.y);goalLine.position.z=-m.y;firstDown.position.z=-m.need;
   firstDown.visible=scrimmage.visible=!m.kick;
   const w=innerWidth,h=innerHeight;
   if(s.width!==w||s.height!==h||cam.aspect!==w/h){
    s.width=w;s.height=h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.25,Math.sqrt(1550000/w/h))*(s.scale||1));
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset()
   }
   const blend=pre&&s.pre!==m.phase?1:1-Math.exp(-dt*(s.host?65:32));
   s.pre=m.phase;
   const a=s.pose;
   // Project only a short distance ahead. Correction is visual; the host decides contact.
   const lag=s.host?0:clamp((performance.now()-s.arrival+(s.rtt||0)*.5)/1000,0,.085);
   for(let i=0;i<a.length;i++){
    let x=m.a[i];
    if(i%4<2&&live){
     let speed=m.a[i+2];
     if(Math.floor(i/4)===slot&&s.bits&15&&!m.charge){
      const dx=+!!(s.bits&8)-!!(s.bits&2),dz=+!!(s.bits&4)-!!(s.bits&1);
      const yaw=s.yaw||0;
      const v=i%4?dx*Math.sin(yaw)+dz*Math.cos(yaw):dx*Math.cos(yaw)-dz*Math.sin(yaw);
      speed=lerp(speed,7*v/Math.max(1,Math.hypot(dx,dz)),.58)
     }
     x+=clamp(speed,-11,11)*lag
    }
    a[i]=lerp(a[i],x,blend)
   }
   const b=s.ball;
   const prevX=b[0],prevZ=b[1],prevY=b[2];
   [m.x,m.z,m.h].forEach((x,i)=>b[i]=lerp(b[i],x,blend));
   const px=a[slot*4],pz=a[slot*4+1],ret=m.carrier>=11;
   const quarterback=!role&&!m.kick&&!ret&&m.carrier===5&&!m.air&&m.phase<3;
   const defender=role&&!ret&&(!m.kick||m.kick>1&&!m.air)&&m.phase>=1&&m.phase<3;
   const vector=i=>({x:a[i*4],z:a[i*4+1],vx:a[i*4+2],vz:a[i*4+3]});
   s.yaw=role?Math.PI:0;
   if(m.phase===8||m.phase===6||m.loose||m.pile&&(live||m.fall>=0)){
    const film=m.phase===8||m.phase===6,dx=m.phase===6?m.fx:b[0],dz=m.phase===6?m.fz:b[1];
    const range=clamp(1.25/cam.aspect,1,1.75),u=s.focus===m.phase?1-Math.exp(-dt*12):1;
    const side=dx>0?-1:1;
    s.focus=m.phase;
    const pos=film?tgtP.set(dx+side*7.4*range,5.2+(m.phase===6?0:Math.max(0,b[2]-2)),dz+4.8*range):tgtP.set(dx,7*range,dz+(role?-1:1)*8*range);
    cam.position.lerp(pos,u);s.aim.lerp(tgtL.set(dx,film?m.phase===6?1:clamp(b[2],1,6):.75,dz),u);
    cam.fov=film?43:62;cam.lookAt(s.aim);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
   }else if(quarterback){
    pocketCamera(dt,pre?'pre':'live',false,ease(clamp(m.t/.7,0,1)),[a[20],a[21]],[a[22],a[23]],s.rig,s.pan||0,-.26,s.chase,m.run?undefined:settings.passView94);
    s.aim.set(0,1,a[21]-7);
   }else if(defender){
    S.camera=s.defCam;
    defenseCamera(dt,{a:vector(slot),b:m.air?{x:b[0],z:b[1]}:vector(m.carrier),wide:s.wide});
    s.defCam=S.camera;
    const angle=s.wide?0:S.camera.yaw;
    s.yaw=Math.atan2(Math.sin(angle),-Math.cos(angle));
    s.aim.copy(cfL)
   }else{
    const scale=clamp(1.28/cam.aspect,1,1.7);
    const sign=role?1:-1,air=m.air&&live,wait=m.phase===0||m.phase===5;
    const flight=air&&!m.kick;
    const follow=flight?clamp(1-Math.hypot(b[0]-px,b[1]-pz)/13,0,1):0;
    const focus=wait?{x:0,z:1}:air&&m.kick&&role&&m.kick!==3?vector(21):air?{x:lerp(b[0],px,.42*follow),z:lerp(b[1],pz,.42*follow)}:vector(slot);
    const speed=clamp(Math.hypot(a[slot*4+2],a[slot*4+3])/9,0,1);
    const height=wait?17:air?7+b[2]*.55-1.5*follow:pre?9:4.4+.68*speed;
    const depth=wait?19:air?12-2.8*follow:pre?15:7.05+1.35*speed;
    const rate=s.cam&&s.previously!==0?1-Math.exp(-dt*9):1;
    cam.position.lerp(tgtP.set(focus.x-.07*a[slot*4+2],height*scale,focus.z-sign*depth*scale),rate);
    s.aim.lerp(tgtL.set(focus.x+.18*a[slot*4+2],air?Math.max(1,b[2]*.88):1.05,focus.z+sign*(wait?6:flight?1.85:4.1)),rate);
    cam.fov=clamp((settings.steady57?57:57+speed*3)/Math.min(1,cam.aspect),57,84);cam.lookAt(s.aim);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
   }
   if(m.air&&live&&!m.kick){
    // Track the spiral and keep the receiving lane in the bottom half.
    if(!role){
     cam.position.y=Math.max(cam.position.y,b[2]+2.8);
     s.aim.y=Math.min(s.aim.y,cam.position.y-3.2);cam.lookAt(s.aim);cam.updateMatrixWorld(true)
    }
    const target=tgtL.set(b[0],b[2],b[1]);
    const projected=tgtP.copy(target).project(cam);
    if(projected.z>0&&projected.z<1&&projected.y>.66){
     const up=clamp((projected.y-.66)/Math.max(.001,projected.y),0,.85);
     s.aim.lerp(target,Math.min(up,.42));s.aim.y=Math.min(s.aim.y,cam.position.y-1.45);
     cam.lookAt(s.aim);cam.updateMatrixWorld(true)
    }
   }
   s.previously=m.phase;s.cam=true;
   reticle.visible=quarterback&&!pre&&!s.numbered&&!m.run;
   if(reticle.visible){s.point=groundPoint();putRing(reticle,wx(s.point[0]),wz(s.point[1]),1.2)}
   qbFigure.visible=!(quarterback&&live&&!s.chase&&m.t>.5);
   atmosphere(dt);
   if(m.phase===8||m.phase===6)venue.showFeed=true;
   // Rotate at the hips, with the first tackler following the runner to ground.
   const down=m.fall>=0&&(m.phase===3||m.phase===7);
   const age=(m.phase===7?5:m.verdict?3.85:m.accepted?3.8:2.8)-m.pc;
   const fall=down?smooth(clamp(age/.42,0,1)):0;
   for(let i=0;i<22;i++){
    const g=models[i],u=g.userData,x=a[i*4],z=a[i*4+1],r=+(i>=11);
    let lineman=!m.kick&&m.carrier===5&&(i>=6&&i<=10||i>=18);
    if(!lineman&&!m.kick&&live&&(i>=6&&i<=10||i>=18)){
     for(let j=r?6:11;j<(r?11:22);j++){
      if((a[j*4]-x)**2+(a[j*4+1]-z)**2<2.2){lineman=true;break}
     }
    }
    const strafe=m.pick[r]===i&&m.skill[r]===27;
    animate(g,x,z,i,a[i*4+2],a[i*4+3],r?Math.PI:0,true,lineman?'b':r?'d':'o',strafe?{x:m.x,z:m.z}:null);
    if(i===5&&m.kick&&m.air)strikingPose(g,m.t-(m.kick===1?.93:m.kick===2?2.04:1.43));
    if(i===4&&m.kick===3){g.position.y=-.37;u.spine.rotation.x=-.91;u.kl.rotation.x=-1.6}
    if(m.pick[r]===i&&m.jump[r]&&m.skill[r]!==26)g.position.y+=Math.sin(m.jump[r]*Math.PI/(m.event===48?.47:.39))*.69;
    if(i===m.carrier&&m.boost[r]>0){
     if(m.skill[r]===5)g.rotation.y+=Math.PI*2*(1-m.boost[r]/.58);
     if(m.skill[r]===18){u.al.rotation.x=1.52;u.fl.rotation.x=.15}
    }
    if(m.pile&1<<i){
     const j=m.carrier*4;
     g.rotation.y=Math.atan2(x-a[j],z-a[j+1]);
     u.spine.rotation.x=-.73;u.al.rotation.x=1.32;u.ar.rotation.x=1.32;
     u.fl.rotation.x=.58;u.fr.rotation.x=.58;g.position.y-=.1
    }
    if(live&&m.air&&!m.kick&&(i!==5||m.event===48)){
     const dx=b[0]-x,dz=b[1]-z,d=Math.hypot(dx,dz);
     const raise=smooth(clamp((2.35-d)/1.5,0,1))*clamp((3.95-b[2])/.83,0,1);
     if(raise>.02){
      const angle=Math.atan2(-dx,-dz)-g.rotation.y;
      g.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*raise;
      const lift=clamp((b[2]-1.45)*.84,0,1);
      for(const hand of ['l','r']){
       const arm=u['a'+hand],fore=u['f'+hand];
       arm.rotation.x=lerp(arm.rotation.x,1.19+1.34*lift,raise);
       arm.rotation.z=lerp(arm.rotation.z,(hand==='l'?1:-1)*.29,raise);
       fore.rotation.x=lerp(fore.rotation.x,.42,raise)
      }
      if(!m.jump[r])g.position.y+=.31*raise*lift
     }
    }
    if(m.punch&1<<i){u.ar.rotation.x=1.55;u.fr.rotation.x=.09}
    if(m.diving&1<<i){g.rotateX(-1.22);g.position.y=.23;u.al.rotation.x=u.ar.rotation.x=2.72}
    if(m.event===34&&i===m.carrier){
     const rise=1-smooth(clamp((m.t-m.caught)/(m.dove?.48:.24),0,1));
     if(m.dove){g.rotateX(-1.18*rise);g.position.y+=.21*rise}
     else{u.spine.rotation.x-=.82*rise;g.position.y-=.21*rise}
    }
    if(i===m.carrier&&m.pile){u.spine.rotation.x=-.62;g.position.y-=.13}
    if(fall&&(m.fall===i||m.pile&1<<i)){
     const runner=m.fall===i,primary=m.wrap===i,drop=runner?fall:smooth(clamp((age-(primary?.065:.13))/.38,0,1));
     const angle=(runner?1.36:primary?1.02:.66)*drop;
     u.spine.rotation.x=lerp(u.spine.rotation.x,runner?-.12:-.38,drop);
     u.head.rotation.x=lerp(u.head.rotation.x,.22,drop);
     for(const leg of ['l','r']){
      u[leg].rotation.x=lerp(u[leg].rotation.x,runner?.08:.46,drop);
      u['k'+leg].rotation.x=lerp(u['k'+leg].rotation.x,runner?-.38:-1.08,drop)
     }
     g.position.y=lerp(g.position.y,runner?.21:primary?.02:-.19,drop);
     const offset=(runner?.76:.62)*Math.sin(angle);
     g.position.x+=Math.sin(g.rotation.y)*offset;g.position.z+=Math.cos(g.rotation.y)*offset;
     g.rotateX(-angle);g.rotateZ((i%2?1:-1)*drop*(runner?.34:.19))
    }
    if(i===m.carrier&&!m.loose&&!m.air&&!pre&&(i!==5||m.run)){
     const tuck=m.caught>=0?smooth(clamp((m.t-m.caught)/.25,0,1)):1;
     u.ar.rotation.set(lerp(2.32,.48,tuck),0,lerp(-.32,.13,tuck));
     u.fr.rotation.set(lerp(.46,1.98,tuck),0,-.67*tuck);
     if(tuck<1){
      u.al.rotation.x=lerp(2.32,u.al.rotation.x,tuck);u.fl.rotation.x=lerp(.46,u.fl.rotation.x,tuck)
     }
    }
    const move=m.rush115?.[i];if(move?.n>=0)Rush114.pose(g,{move114:move},m.t);
    u.sh.visible=true;u.sh.position.set(x,.045,z)
   }
   ball.visible=true;ball.position.set(b[0],lerp(b[2],.35,fall),b[1]);if(live&&!m.air&&!m.loose&&(!m.kick||m.carrier!==5)&&!m.pile){
    const holder=models[m.carrier],hand=holder.userData.hr.getWorldPosition(new THREE.Vector3());
    const grip=m.caught>=0?smooth(clamp((m.t-m.caught)/.21,0,1)):smooth(clamp(m.t/.15,0,1));
    const at=holder.localToWorld(new THREE.Vector3(.215,1.36,-.22));
    hand.lerp(at,m.carrier===5&&!m.run?.12:.46);
    ball.position.lerp(hand,grip);ball.rotation.set(-.19,holder.rotation.y+1.32,.12)
   }else if(m.air&&!m.kick&&m.event!==48){
    const v=new THREE.Vector3(b[0]-prevX,b[2]-prevY,b[1]-prevZ);
    if(v.lengthSq()>.0001){ball.quaternion.setFromUnitVectors(XA,v.normalize());ball.rotateX(m.t*45)}
   }else if(m.loose||m.event===48)ball.rotation.set(m.spin,m.spin*.17,m.spin*.72);
   else if(m.kick&&m.air)ball.rotation.set(m.t*13,0,1.55);
   else ball.rotation.set(.1,1.34,.26);
   selectedRing.visible=m.phase<3;
   const subject=m.phase===6?m.offender:m.phase===8?m.subject:-1;
   passRing.visible=!!m.loose&&live||subject>=0&&subject<22;
   if(passRing.visible)putRing(passRing,subject<0?b[0]:a[subject*4],subject<0?b[1]:a[subject*4+1],subject<0?1.24:1.05);
   putRing(selectedRing,px,pz,1.05);
   if(m.phase===3&&m.event===11){
    S.moment={model:models[m.carrier]};
    if(s.dance?.seq!==m.seq)s.dance={seq:m.seq,move:m.seq%4,held:true};
    S.party=s.dance;S.party.elapsed=clamp(2.8-m.pc,0,2.65)
   }
   if(live&&m.air)Athletic.contest(models);
   if(live)for(let r=0;r<2;r++)if(m.skill[r]===26&&m.jump[r]>0){
    const i=m.pick[r],x=a[i*4+2],z=a[i*4+3],n=Math.hypot(x,z)||1;
    const age=.95-m.jump[r],caught=!m.air&&m.carrier===i;
    Tip103.dive(models[i],age,x/n,z/n,m.air||caught?ball.position:null,caught?{at:age-(m.t-m.caught),x:b[0],z:b[1],y:b[2]}:null)
   }
   if(live&&m.pile&&!fall){
    for(let i=0;i<22;i++)if(m.pile&1<<i)Athletic.wrap(models[i],models[m.carrier],.91,i!==m.wrap)
   }else if(live&&!m.air&&!m.loose&&!fall&&m.caught>=0&&m.t-m.caught<.24){
    Athletic.hands(models[m.carrier],ball.position,1-smooth(clamp((m.t-m.caught)/.24,0,1)))
   }
   stadiumRender();
   const placed=[],gap=settings.large57?36:28;
   for(let i=0;i<5;i++){
    const el=s.labels[i],pt=new THREE.Vector3(a[i*4],2.85,a[i*4+1]).project(cam);
    el.hidden=!!(!s.numbered||role||m.run||m.loose||m.pile||m.kick||m.air||m.carrier!==5||!m.phase||m.phase>2||pt.z>1||pt.z<0);
    if(!el.hidden){
     const x=clamp((pt.x+1)*w/2,gap*.6,w-gap*.6);
     let y=clamp((1-pt.y)*h/2,72,h-78);
     for(let k=0;k<=10;k++){
      const candidate=y+(k%2?1:-1)*Math.ceil(k/2)*gap;
      if(candidate>=72&&candidate<=h-78&&placed.every(p=>(x-p.x)**2+(candidate-p.y)**2>=gap*gap)){
       y=candidate;break
      }
     }
     placed.push({x,y});el.style.transform='translate('+(x-13)+'px,'+(y-13)+'px) scale('+(settings.large57?1.25:1)+')'
    }
   }
  }finally{S=oldS;match=oldM}
 }

 
function mount(s){
  const root=s.root=document.createElement('section');
  root.id='grid48';root.innerHTML=`<style>
  #grid48{position:fixed;inset:0;z-index:9999;background:#091523;color:white;font:700 14px/1.35 Arial,sans-serif;letter-spacing:0;overflow:hidden;touch-action:none;user-select:none}
  #grid48 #gl{position:absolute;inset:0;width:100%;height:100%;filter:none;cursor:default}
  #grid48 button{background:#122339ee;color:white;border:1px solid #ffffff38;border-radius:7px;font:inherit;cursor:pointer;padding:10px;touch-action:none}
  #grid48 button:hover,#grid48 button:active{background:#325071}
  #grid48 .gScore,#grid48 .gTray{position:absolute;left:50%;transform:translateX(-50%);text-align:center;background:#08131df2;box-shadow:0 6px 25px #0004;border-radius:10px}
  #grid48 .gScore{top:10px;display:flex;align-items:center;white-space:nowrap;overflow:hidden}
  .gScore b,.gScore span{display:block;padding:9px 15px}
  .gScore b{font:900 17px Arial;border-bottom:4px solid var(--c)}
  .gScore em,#grid48 strong{color:#c2ff60;font-style:normal}
  #grid48 .gTray{bottom:14px;width:min(810px,94vw);padding:10px}
  #gPicks{display:flex;align-items:stretch;gap:6px;margin-top:7px}
  #gPicks button[data-call]{flex:1;min-width:0;overflow-wrap:anywhere}
  #gPicks svg{height:min(10vh,76px);display:block;margin:auto;width:100%}
  #grid48 .gNum{position:absolute;left:0;top:0;padding:0;border-radius:50%;height:27px;width:27px;background:#d4ff64;border:2px solid #172535;color:#152535;box-shadow:0 2px 6px #0008}
  #grid48 #gExit{position:absolute;right:10px;top:10px;padding:8px}
  #gMeter{background:#ffffff32;width:210px;height:7px;margin:7px auto 1px}
  #gMeter i{display:block;background:#beff56;height:100%}
  #gTouch{display:none}#gTouch button{padding:13px}
  @media(pointer:coarse){#gTouch:not([hidden]){position:absolute;display:flex;bottom:74px;left:10px;right:10px;justify-content:space-between;align-items:end;pointer-events:none}#gTouch div{pointer-events:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;max-width:48%}}
  @media(max-width:750px){#grid48{font-size:11px}#grid48 button{padding:6px}.gScore b,.gScore span{padding:7px 5px}.gScore b{font-size:12px}#grid48 #gExit{top:49px;right:4px}#grid48 .gTray{bottom:6px;padding:6px}}
  #gMeter.accurate{position:relative;background:linear-gradient(90deg,#7d4835,#283f47 38%,#baff51 47% 53%,#283f47 62%,#7d4835)}
  #gMeter.accurate i{position:absolute;top:-4px;height:15px;width:4px;background:white;box-shadow:0 0 3px black}
  #grid48 .gTray button[data-mode]{font-size:12px;padding:5px 9px}
  #grid48 button[aria-pressed=true]{background:#c2ff60;color:#0b1720}
  #grid48 #gPicks:empty{margin:0}
  #gBroadcast{position:absolute;left:12px;top:12px;z-index:1}
  #grid48 .gold{color:#ffd061}
  #grid48 #gPicks .verdict51{flex:1;font-size:15px;border-color:#708fa2}
  #grid48 #gPicks .verdict51:first-child{background:#bdff64;color:#0b1b29}
  #grid48 .gTray.review51{border:1px solid #e8b34e}
  #grid48 .gTray.review51 strong{color:#ffcf6a}
  #gNote .detail51{font-weight:400;color:#adc5d5;display:block;margin-top:4px}
  @media(max-width:750px){#grid48 #gBroadcast{top:49px;left:4px}}
  </style><button id="gBroadcast">Booth</button><div class="gScore"></div><button id="gExit">Leave</button>
  <div class="rushCue116" id="netCue116" hidden></div>
  <div id="gTouch" hidden></div><div class="gTray"><div id="gNote">Connecting teams…</div><div id="gMeter" hidden><i></i></div><div id="gPicks"></div></div>
  ${[1,2,3,4,5].map(i=>'<button class="gNum" data-key="'+(i+8)+'" hidden>'+i+'</button>').join('')}`;
  document.body.append(root);root.prepend(gl);
  s.labels=root.querySelectorAll('.gNum');s.aim=new THREE.Vector3();
  s.board={score:[0,0],teams:s.teams.map(i=>cities[i]),homeSide:0,conditions:scheduleWeather(null,'Day')};
  s.abort=new AbortController();s.width=0;s.snap=0;
  audio();ambience(true);
  s.muted=!settings.sound;$('#gBroadcast').textContent=s.muted?'Booth off':'Booth on';
  const opts={signal:s.abort.signal,capture:true};
  function adjust(tab){s.check=s.check===tab?'':tab;s.ui='';s.page=0}
  const key=e=>{
   if(s.view?.off===s.me&&!s.view.kick&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    const digit=e.key.toLowerCase();
    if(s.view.phase===1&&['r','h','escape'].includes(digit)){
     if(e.type==='keydown'&&!e.repeat)adjust(digit==='r'&&!s.view.run?'routes':digit==='h'?'plays':'');e.preventDefault();return
    }
    if(s.view.phase===1&&s.check==='routes'&&/^[1-5]$/.test(digit)){
     if(e.type==='keydown'){s.rec=+digit-1;s.ui=''}return
    }
    if(s.view.phase<=2&&/^[6-9]$/.test(digit)){
     if(e.type==='keydown'){s.style=+digit-6;s.ui='';control(s)}return
    }
   }
   if((s.view?.phase===0||s.check==='plays')&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();if(e.type==='keydown')pagePlays(e.key==='ArrowUp'?-1:1);return
   }
   if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&root.querySelector('.callKinds')){
    e.preventDefault();
    if(e.type==='keydown'&&!e.repeat){
     const tabs=[...root.querySelectorAll('.callKinds button:enabled')],i=tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true');
     tabs[(i+tabs.length+(e.key==='ArrowLeft'?-1:1))%tabs.length].click()
    }
    return
   }
   const k=e.code==='KeyZ'&&s.me===s.view?.off?19:G.actions.indexOf(e.key.toLowerCase());
   if(k<0||e.metaKey||e.ctrlKey||e.altKey)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   if(([0,5,6,7].includes(s.view?.phase)||s.check==='plays')&&k>=9&&k<=12){
    if(e.type==='keydown')$('#gPicks')?.querySelectorAll('[data-call]')[k-9]?.click();return
   }
   control(s,k,e.type==='keydown')
  };
  window.addEventListener('keydown',key,opts);window.addEventListener('keyup',key,opts);
  window.addEventListener('blur',()=>{s.bits=0;s.square=false;control(s)},opts);
  function pagePlays(dir){
   const arrows=root.querySelectorAll('[data-page]');arrows[dir===1?1:0]?.click()
  }
  root.onwheel=e=>{if((!s.view?.phase||s.check==='plays')&&performance.now()>(s.scrollAt||0)){pagePlays(Math.sign(e.deltaY));s.scrollAt=performance.now()+180}};
  root.onpointermove=e=>{
   if(!s.view||s.view.off!==s.me||s.view.phase!==2)return;
   pointer[0]=2*e.clientX/innerWidth-1;pointer[1]=1-2*e.clientY/innerHeight;
   if(!s.numbered)s.point=groundPoint();
   else if(e.pointerType==='mouse')s.pan=clamp(pointer[0]*.83,-.83,.83)
  };
  const held=new Map();
  root.onpointerdown=e=>{
   if(e.target===gl&&!s.numbered&&s.view?.phase===2&&s.me===s.view.off){
    root.onpointermove(e);root.setPointerCapture(e.pointerId);held.set(e.pointerId,21);control(s,21,true);return
   }
   const b=e.target.closest('[data-key]');if(!b)return;
   e.preventDefault();root.setPointerCapture(e.pointerId);
   held.set(e.pointerId,+b.dataset.key);control(s,+b.dataset.key,true)
  };
  root.onlostpointercapture=e=>{if(held.has(e.pointerId)){control(s,held.get(e.pointerId),false);held.delete(e.pointerId)}};
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.id==='gBroadcast'){
    s.muted=!s.muted;if(s.muted){clearAir();stopReferee()}else{settings.sound=true;audio();ambience(true)}
    b.textContent=s.muted?'Booth off':'Booth on';return
   }
   if(b.id==='gExit'){
    if(s.confirm>Date.now())return lobby();
    b.textContent='Leave match?';s.confirm=Date.now()+2800;setTimeout(()=>b.textContent='Leave',2900)
   }
   if(b.dataset.check!=null){adjust(b.dataset.check);return}
   if(b.dataset.rec!=null){s.rec=+b.dataset.rec;s.ui='';return}
   if(b.dataset.style!=null){s.style=(s.style+1)%4;s.ui='';control(s);return}
   if(b.dataset.mode!=null){s.numbered=b.dataset.mode==='1';s.ui='';s.pan=0;return}
   if(b.dataset.call!=null){control(s,-1,false,+b.dataset.call);adjust('')}
   if(b.dataset.kind!=null){s.kind120=+b.dataset.kind;s.page=0;s.ui='';return}
   if(b.dataset.page!=null){s.page=+b.dataset.page;s.ui=''}
  }
 }
 function hud(s,m){
  const role=m.off^s.me,clubs=s.board.teams;
  const score=clubs.map((t,i)=>'<b style="--c:'+t.color+'">'+(i===s.me?'<em>YOU </em>':'')+t.code+' '+m.score[i]+'</b>').join('');
  const timer=(m.q>4?'OT':'Q'+m.q)+' '+clockText(Math.ceil(m.time));
  const situation=m.tryType?['','Extra point','Two-point try','Try'][m.tryType]:m.kick?G.names[m.kick-1]:ord(m.d)+' &amp; '+(m.need===m.y?'Goal':m.need)+' · '+(m.y>50?'Own '+(100-m.y):m.y);
  const bug=score+'<span>'+timer+' &nbsp; '+situation+' <em>'+(m.phase<2||m.phase===5?' · '+Math.ceil(m.pc):'')+'</em></span>';
  if(s.bug!==bug){$('.gScore').innerHTML=bug;s.bug=bug}
  const defense=role!==+(m.carrier>=11),pre=m.phase===1,kick=m.kick,canPass=!role&&!kick&&!m.run&&m.carrier===5&&!m.air;
  const bar=$('#gMeter');bar.hidden=m.phase>=3||!(m.charge||pre&&kick&&!role);
  const power=clamp((m.charge-.065)/(settings.quickCharge?.335:.585),0,1);
  bar.classList.toggle('accurate',!!kick&&!!m.accuracy);
  const lag=s.host?0:clamp((performance.now()-s.arrival+(s.rtt||0))/1000,0,.18);
  const v=kick?kickMeter(m.meterTime+lag,!m.accuracy):power;
  bar.firstChild.style.width=kick&&m.accuracy?'4px':100*v+'%';
  bar.firstChild.style.left=kick&&m.accuracy?100*v+'%':'0';
  const pocketD=role===1&&defense&&!kick&&!m.air&&!m.loose&&!m.pile&&(m.shed118||m.carrier===5&&(pre||!m.run));
  const move=pocketD?m.rush115?.[m.pick[1]]:null;
  Rush114.onlineCue(m,pocketD,move);
  const signature=[pocketD,move?.n,move?.status,m.roll,m.timeout,m.penalty,m.verdict,m.accepted,m.decision,m.pile,m.loose,m.counts,m.phase>=6?Math.ceil(m.pc):0,s.check,s.rec,s.style,m.accuracy,s.numbered,m.charge?passLabel(power):'',m.phase,role,m.call,m.locked,m.event,m.carrier,m.air,m.running,...m.outs,s.page].join('/');
  if(signature===s.ui)return;s.ui=signature;
  const tray=$('#gPicks'),touch=$('#gTouch');tray.innerHTML='';touch.hidden=m.phase===0||m.phase===3;
  let note='<strong>'+(role?'DEFENSE':'OFFENSE')+'</strong> &nbsp; ';
  tray.parentElement.classList.toggle('review51',m.phase>=6||!!m.penalty||!!m.loose);
  const choice=m.decision===s.me;
  const foul=m.penalty?foulNames[G.penalties[m.penalty]]+' · '+clubs[m.guilty]?.code+' #'+jerseyF(G.jersey(m.offender)):'';
  const detail=t=>'<span class="detail51">'+t+'</span>';
  const pair=(n,l,r)=>'<button class="verdict51" data-call="'+n+'">1 · '+l+'</button><button class="verdict51" data-call="'+(n+1)+'">2 · '+r+'</button>';
  const outcome=m.nextSide>=0?clubs[m.nextSide]?.code+' · '+ord(m.nextDown)+' &amp; '+(m.nextNeed===m.nextY?'Goal':m.nextNeed):'';
  if(m.phase>=6){
   touch.hidden=true;
   const clock=' &nbsp; '+Math.ceil(m.pc)+'s',who=clubs[m.decision]?.code;
   if(m.phase===6){
    note='<strong>FLAG &nbsp; '+foul+'</strong>'+clock+detail((choice?'Your decision':who+' to decide')+' · '+m.yards+' yards · '+ord(m.enforceDown)+' &amp; '+m.enforceNeed+' if accepted · Play result: '+G.names[m.event]);
    if(choice)tray.innerHTML=pair(500,'Accept','Decline')
   }else if(m.phase===7){
    note='<strong>'+G.names[m.event]+' · '+G.issues[m.issue]+'</strong>'+clock+
      detail(choice?m.challenges[s.me]+' challenges · '+m.outs[s.me]+' timeouts · A failed challenge costs a timeout':who+' can challenge this ruling');
    if(choice)tray.innerHTML=pair(502,'Challenge','Keep call')
   }else note='<strong>'+(m.coach<0?'BOOTH REVIEW':clubs[m.coach]?.code+' CHALLENGE')+'</strong> &nbsp; '+G.issues[m.issue]+clock+detail('Slow motion · Official replay');
   $('#gNote').innerHTML=note;return
  }
  if(m.phase===5){
   touch.hidden=true;
   note=role?'Touchdown · Waiting for the scoring team to choose':'<strong>TOUCHDOWN · 6 POINTS</strong> &nbsp; Choose the try';
   if(!role)tray.innerHTML='<button data-call="0">1 · Kick extra point</button><button data-call="1">2 · Go for two</button>'
  }else if(!m.phase||s.check==='plays'){
   const list=role?G.covers:m.tryType||s.check?cities[s.teams[s.me]].book:G.book(s.teams[s.me]);
   if(!s.check&&m.call>=0)note+='Locked in · Waiting for opponent';
   else{
    const groups=role?null:callGroups(list);
    const kind=role?null:s.kind120??callDepth(list[m.call]&&!list[m.call].kick?list[m.call]:list[0]);
    const ids=role?list.map((_,i)=>i):groups[kind],total=Math.ceil(ids.length/4);
    s.page=clamp(s.page,0,total-1);
    note+='Choose a play · '+(s.page+1)+' / '+total+(m.locked?' · Opponent ready':'');
    if(!role&&!s.check&&!m.tryType)note+=' &nbsp; <button data-call="'+(list.length-2)+'">Punt</button> <button data-call="'+(list.length-1)+'">FG · '+(m.y+17)+' yd</button>';
    if(!role)note+=kindBar(groups,kind,true);
    const nav=(dir,label)=>'<button data-page="'+((s.page+dir+total)%total)+'">'+label+'</button>';
    tray.innerHTML=nav(-1,'▲')+ids.slice(4*s.page,4*s.page+4).map((id,i)=>
     '<button data-call="'+id+'">'+(role?'':routeArt(list[id]))+(i+1)+' · '+(role?CNAME[list[id]]:list[id].n)+'</button>').join('')+nav(1,'▼')
   }
  }else if(m.phase===3)note='<strong>'+G.names[m.event].toUpperCase()+'</strong> &nbsp; '+(m.event===11?'6 points':'Next play in a moment');
  else{
   if(kick&&pre)note='<strong>'+(m.event===23?'HALFTIME · ':m.event===24?'OVERTIME · ':'')+(m.tryType?'EXTRA POINT':G.names[kick-1].toUpperCase())+'</strong> &nbsp; '+(role?kick===1?'Return · W + Shift':'WASD rush · Space block':''+(m.accuracy?'Space · Lock accuracy in the center':'Space · Lock power near full')+'');
   else if(kick&&m.air&&role)note=kick===1?'Receiving · W + Shift to return':'WASD rush · Space block';
   else if(pocketD){
    const names=Rush114.labels;
    const action=!move?(m.shed118?'Shed block':'Pass rush'):move.n<0?names[move.status]+' queued':move.status===4?'Blocked? Chain a different move':move.status>4?names[move.status-5]+' counter queued':(move.status===-2?'Counter · ':'')+names[move.n];
    note='<strong>'+action+'</strong> · Q swim · E bull · R spin · C switch · B blitz · X strafe · Space tackle'
   }
   else if(defense)note='<strong>DEFENSE</strong> &nbsp; WASD move · X strafe · C best angle · Tab cycle · B blitz · Space tackle / intercept · V view';
   else if(m.air)note+='WASD steer receiver · Shift sprint';
   else if(canPass||pre)note+=(pre?'Space snap · ':'')+'WASD move · '+(m.run?'Run play':m.charge?passLabel(power)+' · Release to pass':s.numbered?'Hold 1–5 · WASD lead · V view':'Aim and hold · Release to pass · V view');
   else note='<strong>'+G.names[m.event].toUpperCase()+'</strong> &nbsp; '+(m.carrier>=11?'W to return':'WASD steer')+' · Shift sprint · Q / E juke · Space spin · F stiff-arm';
   const buttons=keys=>'<div>'+keys.map(([k,label])=>'<button data-key="'+k+'">'+label+'</button>').join('')+'</div>';
   const defenseKeys=[[6,'Swap'],[23,'Strafe'],[8,'Blitz']];
   if(pocketD)defenseKeys.push([15,'Swim'],[17,'Bull'],[20,'Spin']);
   defenseKeys.push([5,'Hit']);
   touch.innerHTML=buttons([[4,'Run'],[0,'↑'],[16,'TO'],[1,'←'],[2,'↓'],[3,'→']])+buttons(m.event===48?[[6,'Swap'],[5,'Jump'],[26,'Dive']]:defense?defenseKeys:[[15,'Cut L'],[5,kick&&pre?'Kick':pre?'Snap':'Spin'],[17,'Cut R'],[18,'Arm']])
  }
  if(m.phase===3){
   if(m.accepted)note='<strong>'+foul+' · '+(m.accepted===1?'Accepted · '+m.yards+' yd':'Declined')+'</strong>'+detail(m.event===11?'Touchdown':outcome);
   if(m.verdict)note='<strong>'+(m.verdict===2?'OVERTURNED':'CALL STANDS')+'</strong> &nbsp; '+G.issues[m.issue]+detail(G.names[m.event]+' · '+(m.coach>=0&&m.verdict===1?clubs[m.coach].code+' charged a timeout · ':'')+(m.event===11?'6 points':outcome))
  }
  if(m.phase===2){
   if(m.event===48)note='<strong>TIPPED BALL</strong> &nbsp; C nearest · WASD steer · Space jump · G dive';
   else if(m.loose)note='<strong>LOOSE BALL</strong> &nbsp; WASD pursue · C switch · Space dive · Stay upright to return';
   else if(m.pile){
    const count=m.pile.toString(2).split('1').length-1;
    note='<strong>'+(count>1?count+' ON THE TACKLE':'CONTACT')+'</strong> &nbsp; '+(defense?'C switch · Join the tackle · P punch':'Hold W or Shift to drive · F stiff-arm')
   }else if(defense)note+=' · P punch';
   if(m.penalty)note='<b class="gold">⚑ FLAG</b> &nbsp; '+note;
   if(m.loose)touch.innerHTML=touch.innerHTML.replace('Hit','Dive').replace('Spin','Dive');
   else if(defense)touch.lastElementChild?.insertAdjacentHTML('beforeend','<button data-key="22">Punch</button>')
  }
  if(!role&&!kick&&m.phase<=1)note+=' &nbsp; <button data-mode="0" aria-pressed="'+!s.numbered+'">Aim</button> <button data-mode="1" aria-pressed="'+s.numbered+'">Receivers</button>';
  if(!role&&pre&&!kick){
   note+=' <button data-check="plays">H · Audible</button> <button data-key="23">X · Hard count</button>';
   if(!m.run)note+=' <button data-check="routes">R · Routes</button>';
   if(s.check==='routes'&&!m.run){
    tray.innerHTML='<div>'+ROLES.map((r,i)=>'<button data-rec="'+i+'" aria-pressed="'+(s.rec===i)+'">'+(i+1)+' '+r+'</button>').join('')+'<br>'+G.hot.map((name,i)=>'<button data-call="'+(100+10*s.rec+i)+'">'+name+'</button>').join('')+'</div>'
   }
  }
  if(!m.loose&&!m.pile&&!role&&m.phase===2&&!m.run&&!kick&&m.carrier===5)note+=' <button data-style>6–9 · '+catchStyles[s.style].name+'</button>';
  if(m.phase===3&&m.roll){
   if(!role&&!m.accepted&&!m.verdict)note+=' <button data-key="24">N · No huddle</button>';
   if(m.outs[s.me])note+=' <button data-key="16">T · Timeout ('+m.outs[s.me]+')</button>'
  }
  if(m.timeout)note+=detail('Timeout · Clock stopped');
  if(m.event===39)note='<strong>TWO-MINUTE WARNING</strong> &nbsp; '+note;
  if(m.event===23&&pre)note+=detail(clubs.map((team,i)=>team.code+' '+m.stats[i][0]+' yards · '+m.stats[i][3]+' takeaways').join(' &nbsp; / &nbsp; '));
  if(m.running&&!role&&pre&&!kick)note+=' <button data-key="25">K · Spike</button>';
  if(m.running)note+=' &nbsp; <button data-key="16">T · Timeout ('+m.outs[s.me]+')</button>';
  $('#gNote').innerHTML=note
 }
 window.addEventListener('pagehide',stop);
 document.addEventListener('close',e=>{if(e.target===panel&&!panel.open&&current&&!current.ready)stop()},true);
 return {lobby,stop}
})();
