// Rival series. Resolve exactly one ordinary scrimmage snap before playback.
// Only the football engine touches the scorebook. Transport is never saved.
const Rival107=(()=>{
 let fast=false,skip=false,paused=false,previous;
 const panel=()=>$('#rival107');
 function speed(){fast=!fast;$('#speed107').textContent=fast?'F · 2×':'F · 1×'}
 function jump(){skip=true;paused=false}
 function pause(){paused=!paused;$('#hold107').textContent=paused?'Resume':'Pause'}
 // Between snaps the sideline clock uses the CPU's ordinary pace, bounded
 // by the warning and end of period. The career QB cannot call defensive timeouts.
 function between(m){
  if(!m.rolling||m.q>4)return;
  if(m.q===4&&m.score[1]>m.score[0]&&m.t<=60&&m.timeout[0]>0){
   m.timeout[0]--;m.rolling=false;m.pc=25;logPlay(m.teams[0].code+' timeout');return
  }
  const mark=warningMark(m),until=mark>=0&&m.t>mark?m.t-mark:Infinity;
  const elapsed=Math.min(m.t,until,cpuPace(m));
  m.driveSec=(m.driveSec||0)+elapsed;
  m.t-=elapsed;
  if(elapsed===until)twoMinute(m);
  if(m.t<=0){m.rolling=false;checkPeriod();newDown(m,false,'Quarter break')}
 }
 function start(m){
  const f=Frequency106.meeting(m);
  if(!f||m.over||m.breakDue||!m.side&&!m.td&&!m.kick)return false;
  const save=Math.random;
  // Render cadence, film speed and cosmetic randomness must not reroll a snap.
  m.seed107??=Math.floor(save()*2147483647);
  const rand=Math.random=rng(m.seed107);
  try{
   m.seed107=Math.floor(rand()*2147483647);
   while(!m.over&&!m.breakDue&&(m.kick||m.td))sidelineKick(m.td?'pat':'ko');
   if(!m.side||m.over||m.breakDue){skip=false;return false}
   between(m);
   if(!m.side||m.over||m.breakDue){skip=false;return false}
   loadUnits(m);
   const label='Q'+m.q+'  '+gameTime(m.t)+'   ·   '+ord(m.d)+' & '+m.need+'   ·   '+positionText(m.y);
   const score=()=>m.teams.map((t,i)=>t.code+' '+m.score[i]).join('   ');
   const before=score();
   m.cpuPlan=planOffense(m);
   const special=m.cpuPlan.special;
   if(special){
    m.cpuPlan=null;
    if(special==='Spike'){stat(m.box[1],21,'att');playOutcome(0,1,'Spike • Incomplete')}
    else if(special==='Kneel'){trackKneel();playOutcome(-1,1,'Victory formation',false,null,true)}
    else sidelineKick(special==='Punt'?'punt':'fg');
    checkpoint();return start(m)
   }
   const pool=m.need>=8?[0,2,3,6,1]:[0,1,2,4,1];
   const idx=season.week===f.start+7&&f.signal!=null&&rand()<.44?(f.signal?2:4):pool[Math.floor(rand()*pool.length)];
   defensiveSnap(idx);
   S.cpu107=true;snap();
   S.watch107={label,before,score,rand,idx,sim:true,hold:0};
   $('#game').classList.add('rivalView');
   $('#hold107').textContent='Pause';$('#name107').textContent='LEN   /   '+m.teams[1].city.toUpperCase()+'   ·   '+packages[idx][1];
   $('#state107').textContent=before+'   ·   '+label;
   return true
  }finally{Math.random=save}
 }
 function record(w){
  const save=Math.random;
  Math.random=w.rand;
  const start=performance.now();
  try{
   do{
    if(S.booth){
     if(!['offer','verdict'].includes(S.booth.stage))announceVerdict(S.booth);
     closeBooth(S.booth?.stage==='verdict')
    }else if(S.ruling)ruleOnFlag(S.ruling.cpu??true);
    else if(S.ph==='res')break;
    else {
     for(let i=0;i<5&&S.ph!=='res'&&!S.booth&&!S.ruling;i++)update(1/120);
     if(S.ph!=='res'&&!S.booth&&!S.ruling)render(5/120)
    }
    if(performance.now()-start>18)return
   }while(true);
   w.sim=false;w.end=w.score()+'   ·   '+match.logs[0];
   S.party=null;
   previous=[$('#angle').value,$('#rate57').value];
   if(S.frames.length){
    review();$('#angle').value='Broadcast';$('#rate57').value='1';
    $('#scrub').value=0;S.playhead=0;S.playing=true
   }
  }finally{Math.random=save}
 }
 function frame(dt){
  const w=S.watch107;if(!w||paused)return;
  if(w.sim){record(w);if(w.sim)return}
  if(!skip&&S.playing){
   const save=Math.random;
   try{Math.random=w.rand;render(dt*(fast?2:1))}finally{Math.random=save}
   return
  }
  if(!skip&&(w.hold+=dt)<(fast?.72:1.48)){$('#state107').textContent=w.end;return}
  $('#game').classList.remove('rivalView');
  $('#angle').value=previous[0];$('#rate57').value=previous[1];
  $('#film').hidden=$('#res').hidden=true;
  if(!match.side||match.over||match.breakDue||match.td)skip=false;
  S={ph:'idle'};huddle();
  if(!S.watch107)skip=false
 }
 window.addEventListener('keydown',e=>{
  if(!S.watch107||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Tab'||e.key==='Enter'&&panel().contains(e.target))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.repeat)return;
  if(e.code==='Space')jump();else if(e.code==='KeyF')speed();else if(e.key==='Escape')pause()
 },true);
 return {start,frame,speed,jump,pause,between}
})();
