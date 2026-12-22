// Host simulation. Coordinates are yards relative to the snap, offense toward -Z.
const FullGame=(()=>{
 const actions=['w','a','s','d','shift',' ','c','tab','b','1','2','3','4','5','j','q','t','e'];
 const names=['Kickoff','Punt','Field goal','Pass','Carry','Reception','Interception','Return','Incomplete','Sack','Tackle','Touchdown','Safety','Out of bounds','Field goal good','No good','Touchback','Downs','Timeout','Game over','First down','Pass broken up','Delay of game','Halftime','Overtime','Blocked kick'];
 const covers=['cover1','cover2','cover3','cover4','cover0','blitz3','cover2man','bracket'];
 const book=i=>cities[i].book.concat([{n:'Punt',kick:1},{n:'Field goal',kick:2}]);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const side=i=>+(i>=11), point=(x,z)=>({x,z,v:0,w:0});
 const fromPath=p=>point(wx(p[0]),wz(p[1]));
 const flags=()=>({bits:0,boost:0,jump:0,cool:0,blitz:-1,charge:0,target:-1});
 function create(teams,first){
  const m={teams,first,score:[0,0],outs:[3,3],q:1,time:90,seq:0,off:1-first,y:65,d:1,need:10,ko:true,running:false};
  prepare(m);return m
 }
 function prepare(m){
  Object.assign(m,{seq:m.seq+1,phase:m.ko?1:0,pc:m.ko?10:16,calls:[-1,-1],ctrl:[flags(),flags()],t:0,carrier:5,kick:m.ko?1:0,flight:null,crossed:false,play:null,event:m.ko?0:3,fall:-1,power:0,protect:0,hold:0});
  m.pick=[5,16];if(m.ko)m.pick[1]=21;
  const a=[-19,-10,2,10,19].map((x,i)=>point(x,i===2?6:1));
  a.push(point(0,5));
  for(let i=-2;i<=2;i++)a.push(point(i*1.8,.6));
  for(const x of [-19,-10,0,10,19,-7,7])a.push(point(x,a.length>=16?-14:-6));
  for(const x of [-4,-1.5,1.5,4])a.push(point(x,-1.2));
  m.a=a;m.ball=point(0,0);m.ball.h=.3;
  if(m.ko)kickSet(m)
 }
 function kickSet(m){
  const a=m.a;
  if(m.ko){
   for(let i=0,j=0;i<11;i++)if(i!==5)a[i]=point(-22.5+5*j++,1);
   for(let i=11;i<21;i++)a[i]=point(((i-11)%5-2)*9,i<16?-16:-39)
  }
  a[5]=point(0,m.ko?4:m.kick===2?13:7);
  if(m.kick!==3){a[21]=point(0,-Math.min(m.y-2,m.ko?60:42));m.pick[1]=m.ko?21:18}
  else m.pick[1]=18
 }
 function select(m,team,n){
  if(m.phase!==0||m.calls[team]!==-1||!Number.isInteger(n)||n<0)return;
  const off=team===m.off,options=off?book(m.teams[team]):covers;
  if(n>=options.length)return;
  if(off)m.pc=Math.min(m.pc,5);
  m.calls[team]=n;
  if(m.calls.includes(-1))return;
  const call=book(m.teams[m.off])[m.calls[m.off]];
  m.phase=1;m.pc=9;
  if(call.kick){m.event=call.kick;m.kick=1+call.kick;kickSet(m);return}
  const p=m.play=makePlay(Math.floor(Math.random()*999999),covers[m.calls[1-m.off]],null,null,call);
  p.goal=m.y;p.down=m.d;p.ytg=m.need;
  const f=at(p,0);
  f.r.forEach((a,i)=>m.a[i]=fromPath(a));f.d.forEach((a,i)=>m.a[11+i]=fromPath(a));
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
  m.phase=2;m.pc=0;m.running=false;m.event=m.kick?m.kick-1:m.play.C.run?4:3;
  if(m.kick){
   const power=.55+.45*m.power;
   const depth=m.ko?65*power:m.kick===2?55*power:m.y+10;
   const range=cities[m.teams[m.off]].range;
   m.good=(m.y+17<=power*range);
   const aim=m.ctrl[0].bits;
   const x=((aim&8?1:0)-(aim&2?1:0))*(m.kick===3?5:15);
   m.flight={x,z:-depth,i:21,t:m.ko?0:m.kick===3?-1.15:-1.5,len:m.kick===3?1.55:2.65,start:{...m.a[5]},loft:m.kick===3?6:12};
   if(m.kick!==3)m.pick[0]=nearest(m,0,m.a[21])
  }
 }
 function throwBall(m){
  const c=m.ctrl[0],i=c.target;c.target=-1;
  if(i<0||m.phase!==2||m.flight||m.crossed||m.kick||m.carrier!==5||m.a[5].z<=0||m.play.C.run)return;
  const speed=17+14*clamp(c.charge/.66,0,1),start={...m.a[5]};
  let len=.45,p;
  for(let n=0;n<3;n++){
   p=fromPath(at(m.play,m.t+len).r[i]);len=clamp(dist(start,p)/speed,.24,2.6)
  }
  m.flight={...p,i,start,t:0,len,loft:len*(33-speed)*.23+.25};
  m.pick[0]=i;c.charge=0
 }
 function input(m,team,bits,key,down){
  const role=team^m.off,c=m.ctrl[role];c.bits=bits;
  if(!down){
   if(!role&&c.target>=0&&key===9+c.target)throwBall(m);
   if(!role&&key===5&&m.phase===1&&m.kick&&m.hold>0)snap(m);
   return
  }
  if(key===16&&m.phase<=1&&m.running&&m.outs[team]){
   m.outs[team]--;m.running=false;m.event=18;m.pc=Math.max(m.pc,12);return
  }
  if(m.phase!==1&&m.phase!==2)return;
  if(!role&&m.phase===1&&key===5){if(m.kick)m.hold=.001;else snap(m);return}
  if(role!==side(m.carrier)||m.flight&&m.kick){
   if(key===6||key===7)m.pick[role]=key===7?role*11+(m.pick[role]+1)%11:nearest(m,role,m.flight||m.a[m.carrier]);
   if(key===8)c.blitz=m.pick[role];
   if(key===5&&m.phase===2&&!c.cool){c.jump=.39;c.cool=.87}
  }else if(m.phase===2&&!m.flight){
   if(key>=9&&key<=13&&!role&&m.carrier===5&&!m.kick&&!m.play.C.run&&!m.crossed&&m.a[5].z>0){c.target=key-9;c.charge=0}
   if((key===14||key===15)&&!c.cool){c.boost=.32;c.cool=1.6;c.dir=key===14?1:-1}
  }
 }
 function steer(a,x,z,pace,h){
  const d=Math.hypot(x,z),k=pace/Math.max(d,.01),r=Math.min(1,h*14);
  a.v+=(x*k-a.v)*r;a.w+=(z*k-a.w)*r;
  a.x+=a.v*h;a.z+=a.w*h
 }
 function carry(m,i,event){
  m.flight=null;m.carrier=i;m.pick[side(i)]=i;m.event=event;m.protect=.27;
  m.ctrl.forEach(c=>{c.blitz=-1;c.target=-1;c.charge=0});
  if(side(i))m.pick[0]=nearest(m,0,m.a[i])
 }
 function settle(m,event,inbounds=false){
  const k=m.carrier,a=m.a[k],ret=side(k),owner=m.off^ret;
  let y=ret?100-m.y-a.z:m.y+a.z;
  let off=owner,ko=false,d=1,run=inbounds,pts=0;
  if(event===14){pts=3;ko=true}
  else if(event===15){off=1-m.off;y=Math.min(80,100-m.y-7)}
  else if(event===16){off=1-m.off;y=m.ko?70:80}
  else if(event!==8&&event!==21&&y<=0){event=11;pts=7;ko=true}
  else if(event!==8&&event!==21&&y>=100){
   if(ret&&m.endCatch){event=16;y=80}
   else{event=12;m.score[1-owner]+=2;ko=true}
  }else if(!ret){
   if(event===8||event===21)y=m.y;
   y=Math.max(1,Math.round(y));
   if(m.y-y>=m.need){event=20}
   else if(m.d===4){off=1-m.off;y=100-y;event=17;run=false}
   else d=m.d+1
  }
  m.score[owner]+=pts;
  if(ko)y=65;
  y=clamp(Math.round(y),1,99);
  m.pending={off,y,d,need:d===1?Math.min(10,y):m.need+y-m.y,ko,running:run&&!ret&&!ko&&off===m.off};
  m.phase=3;m.event=event;m.pc=2.8;m.running=false;
  if(event===10||event===9||event===20)m.fall=k
 }
 function boundary(m){
  if(m.q>=4&&m.score[0]!==m.score[1]){m.phase=4;m.event=19;m.pc=0;return}
  m.q++;m.time=90;m.running=false;
  if(m.q===3||m.q>4){
   m.outs=[3,3];m.ko=true;m.y=65;m.d=1;m.need=10;
   m.off=m.q===3?m.first:m.q%2
  }
  prepare(m);if(m.q===3||m.q>4){m.event=m.q===3?23:24;m.pc=14}
 }
 function air(m,h){
  const f=m.flight;f.t+=h;
  if(f.t<0){
   m.ball={x:f.start.x,z:f.start.z,h:.95};
   const j=m.pick[1];
   if(m.ctrl[1].jump&&dist(m.a[j],m.ball)<1.85){
    m.kick=0;carry(m,j,25)
   }
   return
  }
  const u=Math.min(1,f.t/f.len);
  m.ball={x:lerp(f.start.x,f.x,u),z:lerp(f.start.z,f.z,u),h:1.55+4*f.loft*u*(1-u)+(m.kick===3?3*u:0)};
  if(m.kick>1&&u<.25&&m.ctrl[1].jump&&dist(m.a[m.pick[1]],m.ball)<1.6&&m.ball.h<3.4){
   m.flight=null;m.kick=0;carry(m,m.pick[1],25);return
  }
  if(u<1)return;
  if(m.kick===3)return settle(m,m.good&&Math.abs(f.x)<3.1?14:15);
  if(m.kick){
   if(-f.z>=m.y)return settle(m,16);
   const a=m.a[21];if(dist(a,f)>3){a.x=f.x;a.z=f.z}
   carry(m,21,7);return
  }
  const manual=m.ctrl[1].jump&&dist(m.a[m.pick[1]],f)<2.25;
  const j=manual?m.pick[1]:nearest(m,1,f),gap=dist(m.a[j],f),reach=dist(m.a[f.i],f);
  const read=m.pick[1]===j&&m.ctrl[1].jump>0;
  if(gap<(read?2.25:1.1)&&(read||gap+.15<reach||gap<.55&&Math.random()<.15)){
   m.endCatch=m.a[j].z<=-m.y;carry(m,j,6)
  }else if(reach>2.3||gap<.52){settle(m,gap<1.6?21:8)}
  else carry(m,f.i,5)
 }
 function step(m,h){
  if(m.phase===4)return;
  if(m.phase===3){
   if((m.pc-=h)>0)return;
   Object.assign(m,m.pending);m.endCatch=false;
   if(m.time<=0||m.q>4&&m.score[0]!==m.score[1])boundary(m);else prepare(m);
   return
  }
  if(m.running||m.phase===2&&(!m.ko||!m.flight))m.time=Math.max(0,m.time-h);
  if(m.phase<=1&&m.time<=0)return boundary(m);
  if(m.phase===0){
   if((m.pc-=h)<=0){select(m,0,0);select(m,1,0)}
   return
  }
  if(m.phase===1){
   m.pc-=h;
   if(m.hold){m.hold+=h;m.power=1-Math.abs(1-(m.hold*1.15)%2)}
   if(m.pc<=0||m.hold>1.72){if(!m.hold)m.power=.72;snap(m)}
   else if(m.kick)return
  }
  const live=m.phase===2,a=m.a,c=m.ctrl;
  if(live)m.t+=h;
  for(const u of c){for(const k of ['boost','jump','cool'])u[k]=Math.max(0,u[k]-h);if(u.target>=0)u.charge+=h}
  if(c[0].charge>1.4)throwBall(m);
  const play=m.play,run=play?.C.run;
  if(live&&run&&!play.C.keeper&&m.carrier===5&&m.t>=play.C.delay)carry(m,2,4);
  if(live&&!m.flight&&!m.kick&&!run&&m.carrier===5&&a[5].z<=0){
   m.crossed=true;m.event=4;c[0].target=-1;c[0].charge=0
  }
  const f=m.flight,ball=a[m.carrier],ret=side(m.carrier),passing=!m.kick&&!ret&&m.carrier===5&&!run&&!m.crossed&&ball.z>0;
  const paths=passing?at(play,m.t):null;
  const engaged=new Set();
  for(let i=0;i<22;i++){
   const r=side(i),p=a[i],u=c[r],bits=u.bits;
   const x=+!!(bits&8)-!!(bits&2),z=+!!(bits&4)-!!(bits&1);
   const selected=m.pick[r]===i;
   if(!live&&(!r||!selected))continue;
   let target,pace=i>=18||i>=6&&i<11?6.9:8.7;
   if(selected&&(x||z||u.boost||!live)&&!(m.kick&&f&&i===21)){
    steer(p,x+(u.boost?u.dir*1.7:0),z,pace+(bits&16?1.35:0)+(u.jump||u.boost?2:0),h)
   }else{
    if(!live)continue;
    if(m.kick&&f){
     target=f.t<0?(r&&i>=18?a[5]:i===21&&m.kick===2?f:p):m.kick===3?p:i===21?f:r?a[nearest(m,0,p)]:a[21]
    }else if(i===m.carrier&&!f){
     if(passing)target=p;
     else if(run&&m.t<1.3&&!ret)target={x:play.C.dir*play.C.width/3,z:-3};
     else target={x:p.x,z:p.z+(ret?1:-1)*9}
    }else if(passing&&!r&&i<5){
     target=f&&i===f.i?f:fromPath(paths.r[i]);pace=f&&i===f.i?10:9.2
    }else if(passing&&r&&i<18&&i!==u.blitz&&play.def[i-11].ty!=='b'){
     target=f&&f.t>.28&&dist(p,f)<10?f:fromPath(paths.d[i-11]);pace=8.2
    }else if(r!==ret){
     target=f||{x:ball.x+.2*ball.v,z:ball.z+.12*ball.w};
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
   if(!live)p.z=clamp(p.z,-m.y-7,-.8);
   if(i!==m.carrier||f)p.x=clamp(p.x,-26,26);
   p.z=clamp(p.z,-m.y-8,108-m.y)
  }
  if(!live)return;
  for(let i=0;i<21;i++)for(let j=i+1;j<22;j++){
   const l=a[i],b=a[j],d=dist(l,b);
   if(d>1.14)continue;
   if(!f&&(i===m.carrier||j===m.carrier)&&side(i)!==side(j))continue;
   const block=side(i)!==side(j)&&(ret?j!==m.carrier:i>=6||run&&i!==m.carrier);
   const push=((block?1.14:.79)-d)*.5;if(push<=0)continue;
   const dx=d?(b.x-l.x)/d:1,dz=d?(b.z-l.z)/d:0;
   l.x-=dx*push;b.x+=dx*push;l.z-=dz*push;b.z+=dz*push;
   if(block){engaged.add(ret?i:j);if(passing&&m.t>1.65){b.x+=Math.sign(b.x||1)*h*2.25;b.z+=h*1.35}}
  }
  if(f){air(m,h);return}
  m.ball={x:ball.x+.27,z:ball.z,h:1.21};
  if(ret&&ball.z>-m.y)m.endCatch=false;
  if(ret?ball.z>=100-m.y:ball.z<=-m.y)return settle(m,11);
  if(Math.abs(ball.x)>=26.4||ball.z<=-m.y-7||ball.z>=107-m.y)return settle(m,13);
  m.protect-=h;
  for(let i=(1-ret)*11;i<(2-ret)*11;i++){
   const dive=m.pick[1-ret]===i&&c[1-ret].jump;
   if(m.protect<=0&&!engaged.has(i)&&dist(a[i],ball)<(dive?2.05:c[ret].boost?.57:1.02))return settle(m,passing?9:10,true)
  }
 }
 return {create,select,step,input,book,covers,names,actions}
})();
const onlineDuel = (() => {
 const prefix='secondread-grid-v2-', alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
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
  <p>Control your team live on both sides of the ball. 90-second quarters, automatic extra points and sudden-death overtime.</p>
  <label for="netCity">Your team</label><div class="duo"><select id="netCity">${cities.map((t,i)=>'<option value="'+i+'">'+t.city+' '+t.name+'</option>').join('')}</select></div>
  <p role="status">${note}</p>
  <button class="btn" id="findDuel">Find online opponent</button>
  <div class="duo"><button class="btn alt" id="hostDuel">Create room</button><button class="btn alt" id="joinDuel">Join room</button></div>
  <small>Unranked · PeerJS connects you directly. Your opponent may see your IP address. Share room codes privately.</small>
  <div class="duo"><button class="btn alt" id="localDuel">Local QB duel · Same device</button></div>`);
  $('#netCity').value=city;$('#netCity').onchange=e=>city=+e.target.value;
  bind('#localDuel',beginDuel);
  bind('#findDuel',()=>connect('public'));
  bind('#hostDuel',()=>connect('host',code(6)));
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
  s.peer?.destroy()
 }
 function fail(reason){
  stop();
  if(S.duel){if(breakTimeDialog.open)breakTimeDialog.close();quit()}
  lobby(reason)
 }
 function connect(mode,room=''){
  if(room&&!/^[A-Z2-9]{6}$/.test(room))return lobby('Check the six-character code.');
  if(!window.Peer||!window.RTCPeerConnection)return lobby('Online play requires a browser with WebRTC.');
  const s=current={mode,room,tries:0,started:Date.now()};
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
      s.teams=host?[city,m.city]:[m.city,city];s.ready=true;s.last=Date.now();s.me=host?0:1;s.game=0;
      const seed=host?randomSeed():m.seed;
      if(host)send('start',{seed,city});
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
    $('#linkState').textContent=room?'Share this code with your opponent. Waiting for them to join…':'Waiting for another player to search…'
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
   if(now-(s.ping||0)>3000){send('ping');s.ping=now}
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
 const G=FullGame;
 function pack(m,viewer){
  const a=[m.seq,m.phase,m.q,m.time,m.pc,m.off,m.y,m.d,m.need,...m.score,...m.outs,
   m.kick,m.event,m.carrier,...m.pick,m.t,m.ball.x,m.ball.z,m.ball.h,+!!m.flight,
   m.power,m.ctrl[0].charge,m.calls[viewer],+(m.calls[1-viewer]>=0),m.fall,
   +m.running,+((!!m.play?.C.run||m.crossed)&&(viewer===m.off||m.phase>=2)),m.ctrl[0].jump,m.ctrl[1].jump,m.ctrl[0].boost,m.ctrl[1].boost,viewer===m.off&&m.play?m.play.seed:0];
  for(const p of m.a)a.push(p.x,p.z,p.v,p.w);
  return a.map(n=>Math.round(n*100)/100)
 }
 function unpack(a){
  if(!Array.isArray(a)||a.length!==123||!a.every(n=>Number.isFinite(n)&&Math.abs(n)<1e6))return;
  const [seq,phase,q,time,pc,off,y,d,need,u,v,ta,tb,kick,event,carrier,o,b,t,x,z,h,air,power,charge,call,locked,fall,running,run,j0,j1,e0,e1,seed]=a;
  if(![0,1].includes(off)||![0,1,2,3,4].includes(phase)||![o,b,carrier].every(i=>Number.isInteger(i)&&i>=0&&i<22)||o>=11||b<11||y<1||y>99||!Number.isInteger(event)||!G.names[event])return;
  return {seq,phase,q,time,pc,off,y,d,need,score:[u,v],outs:[ta,tb],kick,event,carrier,pick:[o,b],t,x,z,h,air,power,charge,call,locked,fall,running,run,jump:[j0,j1],boost:[e0,e1],seed,a:a.slice(35)}
 }
 function state(s,a){
  const m=unpack(a);if(!m)return;
  if(!s.host)s.lastFrame=Date.now();
  if(m.phase===4)return finish(s,m);
  if(!s.view||s.view.seq!==m.seq||m.phase!==s.view.phase){
   s.ui='';s.page=0;
   if(!s.view||s.view.seq!==m.seq){s.bits=0;s.cam=false;s.pose=m.a.slice();s.ball=[m.x,m.z,m.h]}
   if(m.phase===2)sfx.snap();
   if(m.phase===3){if(m.event===11||m.event===14)sfx.cheer();else if(m.fall>=0)sfx.thud()}
  }else if(m.air&&!s.view.air)sfx.throw();
  else if(!m.air&&s.view.air&&m.phase===2)sfx.catchBall('comp');
  s.view=m
 }
 function receive(s,m){
  if(m.game!==s.game)return;
  if(s.phase==='final'){
   if(m.type==='again'){s.other=true;$('#againState').textContent='Your opponent wants a rematch.';rematch(s)}
   if(!s.host&&m.type==='restart'&&s.again&&s.other&&validSeed(m.seed))begin(m.seed);
   return
  }
  if(s.phase!=='match')return;
  if(!s.host){
   if(m.type==='frame')state(s,m.data);
   return
  }
  if(m.type==='ready'){s.startedPlay=true;return}
  const g=s.model;
  if(m.type!=='pad'||!Number.isInteger(m.bits)||m.bits<0||m.bits>31)return;
  s.lastFrame=Date.now();
  if(m.seq!==g.seq)return;
  if(m.call!=null){G.select(g,1,m.call);return}
  if(!Number.isInteger(m.k)||m.k< -1||m.k>=G.actions.length)return;
  G.input(g,1,m.bits,m.k,m.down===true)
 }
 function control(s,k=-1,down=false,call=null){
  if(s.phase!=='match'||!s.view)return;
  if(k>=0&&k<5)s.bits=down?s.bits|1<<k:s.bits&~(1<<k);
  if(s.host){
   if(s.model.seq!==s.view.seq)return;
   if(call!==null)G.select(s.model,0,call);
   else G.input(s.model,0,s.bits,k,down)
  }else send('pad',{seq:s.view.seq,bits:s.bits,k,down,call})
 }
 function begin(seed){
  const s=current;s.game++;s.phase='match';s.again=s.other=false;s.ui='';s.bits=0;s.cam=false;
  s.startedPlay=false;s.view=null;s.lastFrame=Date.now();s.lastKit=-1;s.routeSeq=-1;s.bug='';
  if(s.host)s.model=G.create(s.teams,seed%2);
  else send('ready');
  panel.close();mount(s);
  let time=performance.now(),debt=0,last=0;
  function tick(){
   if(s!==current||s.phase!=='match')return;
   const now=performance.now();
   if(s.host){
    debt+=Math.min(.2,(now-time)/1000);time=now;
    while(debt>=1/60){if(s.startedPlay)G.step(s.model,1/60);debt-=1/60}
    if(now-last>=45||s.view?.phase!==s.model.phase||s.view?.seq!==s.model.seq){
     if(s.conn.dataChannel.bufferedAmount>32768)return;
     last=now;send('frame',{data:pack(s.model,1)});state(s,pack(s.model,0))
    }
   }else if(now-last>250){last=now;control(s)}
  }
  s.tick=setInterval(tick,15);tick();
  let prev=0;
  function paint(now){
   if(s!==current||s.phase!=='match')return;
   if(s.view){const dt=clamp((now-prev)/1000,.001,.1);draw(s,s.view,dt);hud(s,s.view)}
   prev=now;s.raf=requestAnimationFrame(paint)
  }
  s.raf=requestAnimationFrame(paint)
 }
 function cleanup(s){
  clearInterval(s.tick);cancelAnimationFrame(s.raf);s.abort?.abort();
  if(!s.root)return;
  stage.prepend(gl);s.root.remove();s.root=null;ambience(false);routeGroup.visible=false;
  selectedRing.visible=passRing.visible=false;
  gl.style.filter='';fit()
 }
 function finish(s,m){
  cleanup(s);s.phase='final';
  const lead=m.score[s.me]-m.score[1-s.me];
  page(lead>0?'You win':'Opponent wins','<div class="strip">'+cities[s.teams[0]].code+' '+m.score[0]+' &nbsp; / &nbsp; '+cities[s.teams[1]].code+' '+m.score[1]+'</div><p id="againState">Final · '+(m.q>4?'Overtime':'Four quarters')+'</p><button class="btn" id="again">Rematch</button><div class="duo"><button class="btn alt" id="leaveDuel">Leave match</button></div>');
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
   S={ph:pre?'pre':live?m.air?'fly':'live':'res',t:m.t,defending:!!m.off,P:s.play,fakeAt:-1,calling:false,frames:[]};
   if(m.kick||m.carrier!==5)S.st={team:m.off,name:G.names[m.event],phase:'live'};
   if(m.event===11)S.F={ended:'Touchdown'};
   frameDt=dt;
   if(s.lastKit!==m.off){
    s.lastKit=m.off;models.forEach(g=>{g.visible=true;g.userData.paint()});
    for(const o of [routeGroup,reticle,zone,arcLine,proRing,myRing,landRing,hintRing,passRing,...markers])o.visible=false;
    tagSprites.forEach(o=>o.s.visible=false);olMats.forEach(mat=>mat.opacity=1)
   }
   const routes=!role&&m.phase===1&&!m.kick&&Number.isInteger(m.call)&&m.call>=0&&m.call<cities[s.teams[s.me]].book.length;
   if(routes&&s.routeSeq!==m.seq){
    const call=cities[s.teams[s.me]].book[m.call];
    buildRoutes(makePlay(m.seed,'cover1',null,null,call));s.routeSeq=m.seq
   }
   routeGroup.visible=routes;
   moveField(m.y);goalLine.position.z=-m.y;firstDown.position.z=-m.need;
   firstDown.visible=scrimmage.visible=!m.kick;
   const w=innerWidth,h=innerHeight;
   if(s.width!==w||s.height!==h||cam.aspect!==w/h){
    s.width=w;s.height=h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.25,Math.sqrt(1550000/w/h)));
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset()
   }
   const blend=pre&&s.pre!==m.phase?1:1-Math.exp(-dt*23);
   s.pre=m.phase;
   const a=s.pose;
   for(let i=0;i<a.length;i++)a[i]=lerp(a[i],m.a[i],blend);
   const b=s.ball;
   [m.x,m.z,m.h].forEach((x,i)=>b[i]=lerp(b[i],x,blend));
   const px=a[slot*4],pz=a[slot*4+1],wide=pre||!m.kick&&m.carrier===5&&!m.run;
   const focus=role?.47:.32,lookX=lerp(b[0],px,focus),lookZ=lerp(b[1],pz,focus);
   const zoom=clamp(1.58/cam.aspect,1,1.85),span=Math.min(22,Math.hypot(px-b[0],pz-b[1])*.38);
   const altitude=(wide?16:10)+span,depth=(wide?18:12)+span;
   const rate=s.cam?1-Math.exp(-dt*7):1;s.cam=true;
   cam.position.lerp(new THREE.Vector3(lookX*.88,altitude*zoom,lookZ+depth*zoom),rate);
   s.aim.lerp(new THREE.Vector3(lookX,1,lookZ-(wide?6:m.carrier>=11? -2:2)),rate);
   cam.fov=clamp(58/Math.min(1,cam.aspect),58,84);cam.lookAt(s.aim);cam.updateProjectionMatrix();
   atmosphere(dt);
   for(let i=0;i<22;i++){
    const g=models[i],u=g.userData,x=a[i*4],z=a[i*4+1],r=+(i>=11);
    const lineman=!m.kick&&m.carrier===5&&(i>=6&&i<=10||i>=18);
    animate(g,x,z,i,a[i*4+2],a[i*4+3],r?Math.PI:0,true,lineman?'b':r?'d':'o');
    if(m.pick[r]===i&&m.jump[r])g.position.y+=Math.sin(m.jump[r]*Math.PI/.39)*.69;
    if(m.fall===i){const f=clamp((2.8-m.pc)*3,0,1);g.rotation.x=-1.3*f;g.position.y+=.23*f}
    if(i===m.carrier&&!m.air&&!pre){u.ar.rotation.x=.66;u.fr.rotation.x=1.35}
    u.sh.visible=true;u.sh.position.set(x,.045,z)
   }
   ball.visible=true;ball.position.set(b[0],b[2],b[1]);ball.rotation.x+=dt*(m.air?14:1);
   selectedRing.visible=true;putRing(selectedRing,px,pz,1.05);
   if(m.phase===3&&m.event===11){
    S.moment={model:models[m.carrier]};
    if(s.dance?.seq!==m.seq)s.dance={seq:m.seq,move:m.seq%4,held:true};
    S.party=s.dance;S.party.elapsed=clamp(2.8-m.pc,0,2.65)
   }
   stadiumRender();
   for(let i=0;i<5;i++){
    const el=s.labels[i],pt=new THREE.Vector3(a[i*4],2.85,a[i*4+1]).project(cam);
    el.hidden=!!(role||m.run||m.kick||m.air||m.carrier!==5||!m.phase||m.phase>2||pt.z>1||pt.z<0);
    if(!el.hidden)el.style.transform='translate('+clamp((pt.x+1)*w/2-13,4,w-30)+'px,'+clamp((1-pt.y)*h/2-13,60,h-90)+'px)'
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
  </style><div class="gScore"></div><button id="gExit">Leave</button>
  <div id="gTouch" hidden></div><div class="gTray"><div id="gNote">Connecting teams…</div><div id="gMeter" hidden><i></i></div><div id="gPicks"></div></div>
  ${[1,2,3,4,5].map(i=>'<button class="gNum" data-key="'+(i+8)+'" hidden>'+i+'</button>').join('')}`;
  document.body.append(root);root.prepend(gl);
  s.labels=root.querySelectorAll('.gNum');s.aim=new THREE.Vector3();
  s.board={teams:s.teams.map(i=>cities[i]),homeSide:0,conditions:scheduleWeather(null,'Day')};
  s.abort=new AbortController();s.width=0;s.snap=0;
  audio();ambience(true);
  const opts={signal:s.abort.signal,capture:true};
  const key=e=>{
   const k=G.actions.indexOf(e.key.toLowerCase());
   if(k<0||e.metaKey||e.ctrlKey||e.altKey)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   if(s.view?.phase===0&&k>=9&&k<=12){
    if(e.type==='keydown')$('#gPicks')?.querySelectorAll('[data-call]')[k-9]?.click();return
   }
   control(s,k,e.type==='keydown')
  };
  window.addEventListener('keydown',key,opts);window.addEventListener('keyup',key,opts);
  window.addEventListener('blur',()=>{s.bits=0;control(s)},opts);
  const held=new Map();
  root.onpointerdown=e=>{
   const b=e.target.closest('[data-key]');if(!b)return;
   e.preventDefault();root.setPointerCapture(e.pointerId);
   held.set(e.pointerId,+b.dataset.key);control(s,+b.dataset.key,true)
  };
  root.onlostpointercapture=e=>{if(held.has(e.pointerId)){control(s,held.get(e.pointerId),false);held.delete(e.pointerId)}};
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.id==='gExit'){
    if(s.confirm>Date.now())return lobby();
    b.textContent='Leave match?';s.confirm=Date.now()+2800;setTimeout(()=>b.textContent='Leave',2900)
   }
   if(b.dataset.call!=null)control(s,-1,false,+b.dataset.call);
   if(b.dataset.page!=null){s.page=+b.dataset.page;s.ui=''}
  }
 }
 function hud(s,m){
  const role=m.off^s.me,clubs=s.board.teams;
  const score=clubs.map((t,i)=>'<b style="--c:'+t.color+'">'+(i===s.me?'<em>YOU </em>':'')+t.code+' '+m.score[i]+'</b>').join('');
  const timer=(m.q>4?'OT':'Q'+m.q)+' '+clockText(Math.ceil(m.time));
  const situation=m.kick?G.names[m.kick-1]:ord(m.d)+' &amp; '+(m.need===m.y?'Goal':m.need)+' · '+(m.y>50?'Own '+(100-m.y):m.y);
  const bug=score+'<span>'+timer+' &nbsp; '+situation+' <em>'+(m.phase<2?' · '+Math.ceil(m.pc):'')+'</em></span>';
  if(s.bug!==bug){$('.gScore').innerHTML=bug;s.bug=bug}
  const defense=role!==+(m.carrier>=11),pre=m.phase===1,kick=m.kick,canPass=!role&&!kick&&!m.run&&m.carrier===5&&!m.air;
  const bar=$('#gMeter');bar.hidden=!(m.charge||pre&&kick&&!role);
  bar.firstChild.style.width=Math.min(100,100*(kick?m.power:m.charge/.66))+'%';
  const signature=[m.phase,role,m.call,m.locked,m.event,m.carrier,m.air,m.running,...m.outs,s.page].join('/');
  if(signature===s.ui)return;s.ui=signature;
  const tray=$('#gPicks'),touch=$('#gTouch');tray.innerHTML='';touch.hidden=m.phase===0||m.phase===3;
  let note='<strong>'+(role?'DEFENSE':'OFFENSE')+'</strong> &nbsp; ';
  if(!m.phase){
   const list=role?G.covers:G.book(s.teams[s.me]),total=Math.ceil(list.length/4);
   if(m.call>=0)note+='Locked in · Waiting for opponent';
   else{
    note+='Choose a play · '+(s.page+1)+' / '+total+(m.locked?' · Opponent ready':'');
    if(!role&&m.d===4)note+=' &nbsp; <button data-call="'+(list.length-2)+'">Punt</button> <button data-call="'+(list.length-1)+'">FG · '+(m.y+17)+' yd</button>';
    const nav=(dir,label)=>'<button data-page="'+((s.page+dir+total)%total)+'">'+label+'</button>';
    tray.innerHTML=nav(-1,'▲')+list.slice(4*s.page,4*s.page+4).map((p,i)=>
     '<button data-call="'+(4*s.page+i)+'">'+(role||p.kick?'':routeArt(p))+(i+1)+' · '+(role?CNAME[p]:p.n)+'</button>').join('')+nav(1,'▼')
   }
  }else if(m.phase===3)note='<strong>'+G.names[m.event].toUpperCase()+'</strong> &nbsp; '+(m.event===11?'7 points · Automatic PAT':'Next play in a moment');
  else{
   if(kick&&pre)note='<strong>'+(m.event===23?'HALFTIME · ':m.event===24?'OVERTIME · ':'')+G.names[kick-1].toUpperCase()+'</strong> &nbsp; '+(role?kick===1?'Return toward the camera · S + Shift':'WASD rush · Space block':'Hold Space for power · Release near full');
   else if(kick&&m.air&&role)note=kick===1?'Receiving · S to run toward the camera':'WASD rush · Space block';
   else if(defense)note='<strong>DEFENSE</strong> &nbsp; WASD move · C nearest · Tab cycle · B blitz · Space tackle / intercept';
   else if(m.air)note+='WASD steer receiver · Shift sprint';
   else if(canPass||pre)note+=(pre?'Space snap · ':'')+'WASD move · '+(m.run?'Run play':'Hold 1–5 for power · Release to pass');
   else note='<strong>'+G.names[m.event].toUpperCase()+'</strong> &nbsp; '+(m.carrier>=11?'S to return':'WASD steer')+' · Shift sprint · Q / J juke';
   const buttons=keys=>'<div>'+keys.map(([k,label])=>'<button data-key="'+k+'">'+label+'</button>').join('')+'</div>';
   touch.innerHTML=buttons([[4,'Run'],[0,'↑'],[16,'TO'],[1,'←'],[2,'↓'],[3,'→']])+buttons(defense?[[6,'Swap'],[8,'Blitz'],[5,'Hit']]:[[15,'Cut L'],[5,kick?'Kick':'Snap'],[14,'Cut R']])
  }
  if(m.running)note+=' &nbsp; <button data-key="16">T · Timeout ('+m.outs[s.me]+')</button>';
  $('#gNote').innerHTML=note
 }
 window.addEventListener('pagehide',stop);
 document.addEventListener('close',e=>{if(e.target===panel&&!panel.open&&current&&!current.ready)stop()},true);
 return {lobby,stop}
})();
