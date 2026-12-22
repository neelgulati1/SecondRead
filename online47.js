// Second Read • six-snap online duel. The offense runs the simulation.
// Only a coverage choice, field positions and the snap outcome cross the wire.
const onlineDuel = (() => {
 const prefix='secondread-duel-v1-', alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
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
 let current=null;
 function page(title,html){
  menu(title,styles+'<div id="srNet">'+html+'</div>');
  panel.scrollTop=0
 }
 function lobby(note=''){
  stop();
  page('Two players',`<div class="strip">3 ROUNDS &nbsp; / &nbsp; THIRD &amp; 10</div>
  <p>Trade snaps at quarterback. On defense, pick a coverage and watch the play live.</p>
  <p role="status">${note}</p>
  <button class="btn" id="findDuel">Find online opponent</button>
  <div class="duo"><button class="btn alt" id="hostDuel">Create room</button><button class="btn alt" id="joinDuel">Join room</button></div>
  <small>Unranked · PeerJS connects you directly. Your opponent may see your IP address. Share room codes privately.</small>
  <div class="duo"><button class="btn alt" id="localDuel">Play on this device</button></div>`);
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
  current=null;clearInterval(s.timer);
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
    if(s.ready)return fail('Opponent disconnected. The duel has ended.');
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
    c.on('open',()=>{if(active()&&!host)send('join')});
    c.on('data',m=>{
     if(!active()||!m||typeof m!=='object')return;
     if(m.type==='leave')return retry();
     if(!s.ready){
      if(host?m.type!=='join':m.type!=='start'||!validSeed(m.seed))return;
      s.ready=true;s.last=Date.now();s.me=host?0:1;s.game=0;
      const seed=host?randomSeed():m.seed;
      if(host)send('start',{seed});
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
   if(s.phase!=='final'&&now-s.turnTime>180000)return fail('Match timed out after three minutes on one snap.');
   if(now-(s.ping||0)>3000){send('ping');s.ping=now}
   if(s.phase==='play'&&s.conn.open&&s.conn.dataChannel?.bufferedAmount<16384){
    const dots=[];
    for(const g of [...offense,...blockers,qbFigure,...defense,...rushers,ball]){
     dots.push(Math.round(g.position.x*10),Math.round(g.position.z*10))
    }
    if(dots.some(x=>x!==0))send('field',{dots})
   }
  },125);
  attempt(mode!=='join')
 }
 function send(type,data={}){
  const s=current;
  if(s?.conn?.open)s.conn.send({type,game:s.game,i:s.i,...data})
 }
 const randomSeed=()=>Math.floor(Math.random()*1e9);
 const validSeed=n=>Number.isInteger(n)&&n>=0&&n<1e9;
 function begin(seed){
  const s=current;s.i=0;s.again=s.other=false;
  duel={score:[0,0],seed,conditions:scheduleWeather(null,seed%2?'Day':'Night')};
  turn()
 }
 const strip=s=>'<div class="strip">YOU &nbsp;'+duel.score[s.me]+' &nbsp; / &nbsp; '+duel.score[1-s.me]+' &nbsp; OPPONENT</div>';
 function turn(){
  const s=current;s.turnTime=Date.now();
  if(s.i===6){
   s.phase='final';
   const lead=duel.score[s.me]-duel.score[1-s.me];
   page(!lead?'Tie game':lead>0?'You win':'Opponent wins',strip(s)+'<p id="againState">Final · 3 rounds</p><button class="btn" id="again">Rematch</button><div class="duo"><button class="btn alt" id="leaveDuel">Leave match</button></div>');
   bind('#leaveDuel',()=>lobby());
   bind('#again',()=>{s.again=true;$('#again').disabled=true;$('#againState').textContent='Waiting for your opponent…';send('again');rematch(s)});
   return
  }
  const qb=s.me===s.i%2;
  s.phase=qb?'wait':'choose';
  page('Round '+(1+Math.floor(s.i/2))+' of 3',strip(s)+(qb?
   '<p>You’re at quarterback. Waiting for the defensive call…</p><small>First down +3 · Short completion +1 · Turnover −2</small>':
   '<label for="coverage">Your defense · Third and 10</label><div class="duo"><select id="coverage">'+Object.entries(CNAME).map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select></div><button class="btn" id="commitCall">Lock coverage</button>'));
  if(!qb)bind('#commitCall',()=>{
   const cov=$('#coverage').value;s.phase='watch';
   page('Live defense',strip(s)+'<small>'+CNAME[cov]+' · Offense in orange</small><canvas id="duelField" width="540" height="390"></canvas><p role="status" id="snapState">Waiting for the snap…</p>');
   draw([]);send('call',{cov})
  })
 }
 function rematch(s){
  if(!s.host||!s.again||!s.other)return;
  const seed=randomSeed();send('restart',{seed});s.game++;s.me=1-s.me;begin(seed)
 }
 function receive(s,m){
  if(s.game!==m.game||s.i!==m.i)return;
  if(s.phase==='wait'&&m.type==='call'&&typeof m.cov==='string'&&Object.hasOwn(CNAME,m.cov)){
   s.phase='play';startDuelSnap(s.i,m.cov)
  }else if(s.phase==='watch'&&m.type==='field'&&Array.isArray(m.dots)&&m.dots.length===2*(offense.length+blockers.length+defense.length+rushers.length+2)&&m.dots.every(Number.isFinite)){
   draw(m.dots);$('#snapState').textContent='Live · Third and 10'
  }else if(s.phase==='watch'&&m.type==='score'&&[-2,0,1,3].includes(m.points)){
   s.phase='result';duel.score[s.i%2]+=m.points;
   $('#srNet .strip').outerHTML=strip(s);
   $('#snapState').textContent=({'-2':'Takeaway!','0':'Stopped short.','1':'Short completion.','3':'First down.'})[m.points]+' Waiting for your opponent to continue…'
  }else if(s.phase==='result'&&m.type==='next'){
   s.i++;turn()
  }else if(s.phase==='final'&&m.type==='again'){
   s.other=true;$('#againState').textContent='Your opponent wants a rematch.';rematch(s)
  }else if(s.phase==='final'&&!s.host&&s.again&&s.other&&m.type==='restart'&&validSeed(m.seed)){
   s.game++;s.me=1-s.me;begin(m.seed)
  }
 }
 function draw(dots){
  const g=$('#duelField').getContext('2d'),top=Math.min(-27,Math.floor((dots.at(-1)||0)/10)-12);
  g.fillStyle='#12483b';g.fillRect(0,0,540,390);
  g.fillStyle='#ffffff55';
  for(let y=0;y<390;y+=10){g.fillRect(237,y,5,1);g.fillRect(298,y,5,1)}
  for(let z=Math.ceil(top/5)*5;z<top+39;z+=5){
   const y=(z-top)*10;g.fillStyle=z===-10?'#ffd04a':z===0?'#7aceff':'#ffffff30';g.fillRect(0,y,540,2);
   if(z===-10||z===0){g.font='bold 12px Arial';g.fillText(z===0?'LOS':'1ST',8,y-5)}
  }
  for(let i=0;i<dots.length;i+=2){
   const last=i===dots.length-2;
   g.fillStyle=last?'white':i/2<offense.length+blockers.length+1?'#ff8639':'#59bcff';
   g.beginPath();g.arc(270+dots[i],dots[i+1]-top*10,last?4:7,0,Math.PI*2);g.fill();g.stroke()
  }
 }
 function scored(points){
  if(current?.phase==='play'){current.phase='done';send('score',{points})}
 }
 function advance(){
  if(!current)return false;
  if(current.phase==='done'){send('next');current.i++;quit(true);turn()}
  return true
 }
 window.addEventListener('pagehide',stop);
 document.addEventListener('close',e=>{if(e.target===panel&&!panel.open&&current&&!S.duel)stop()},true);
 return {lobby,stop,scored,advance}
})();
