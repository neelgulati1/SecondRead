// Exit tape. Optional fields on the existing career, never an independent save.
const Tape96=(()=>{
 const objective=p=>p.fast?'Complete three passes released within 2.40 seconds.':'Complete a pass caught at least 16 yards beyond the line.';
 function cue(s){
  const c=s.career,d=c.signal95,t=d.term,w=s.week,a=c.tape96,p=a?.plan;
  if(s.live||c.level!=='college'||d.legacy)return false;
  const show=(id,page)=>{
   const k='Signal'+id;if(serial(c).seen.includes(k))return false;
   runEpisode(k,page,'QB ROOM');return true
  };
  if(t===2&&w===5)return show('Len96',['The blank reel','Visitors’ locker room · 11:48 PM',2,
   'LEN|You know how many throws I have on game film?',
   'YOU|'+(d.assignment?.teach?'The two plays I gave you were runs.':'I took the whole opening script. I know.'),
   'LEN|My brother cut me a highlight reel. It’s eleven seconds long. Seven of those are my name.',
   'LEN|I’m here through next season. After that I need a place where I can start. Micah says you have our seven-on-seven tape.',
   'YOU|The practice where you beat me twice?',
   'LEN|Yeah. I need somebody to say who was on the other side of the ball.',
   ['Put your name on Len’s film','+2 Micah. Vouch for a rival. Coach will ask about the tape.'],['Keep practice in the building','+3 coach trust. Len will have to make his own case.']]);
  if(!a||t!==3)return false;
  if(w===0)return show('CoachReel96',['The last word','Quarterback room · Week one',2,
   'COACH|'+(a.back?'I saw your name under two picks on Len’s tape. You could’ve cut those.':'Len came to my office with eleven seconds of film. He told me why you kept the rest here.'),
   'YOU|Who gets the C?',
   'COACH|The line votes after Saturday. They want you to get the ball out. The scouts asked for something downfield.',
   'YOU|And if they sit two high all day?',
   'COACH|Take the checkdown. A grade can wait. A teammate with a bad shoulder can’t.',
   ['Make a promise to the line',objective({fast:true})+' Earn the C and +6 trust. Miss for −3 trust.'],
   ['Send the scouts a deep cut',objective({fast:false})+' +3 draft stock on success, −1 on a miss.']]);
  if(w===1&&p?.done)return show('LenVote96',[p.captain?'The patch':'The ballot','Locker room · Sunday',2,
   'LEN|'+(p.captain?'The center wants you to have this. He sewed it on upside down first.':p.fast?'The line voted for the center. I kept your ballot.':'The center got the patch. The scout was still in his seat when we left.'),
   'YOU|'+(p.fast?p.quick===1?'One quick completion. I counted on the bus.':p.quick+' quick completions. I counted them on the bus.':p.deep>0?'Longest catch was '+p.deep+(p.deep===1?' yard':' yards')+' downfield. Did they get the angle?':'I never got one downfield. Can we see the wide angle?'),
   'LEN|'+(a.back?'I put the whole drive on your reel. Same deal you gave me.':'Ask video. I’m cutting my own tape now.'),
   'YOU|'+(p.ok?'Save me a seat at film.':'I missed it. Tomorrow I’ll sit up front.')]);
  if(w===6&&p?.done)return show('LenLast96',['Eleven seconds','Last home walkthrough · 4:05 PM',2,
   'LEN|'+(a.back?'That practice tape got me a call. They want me to compete for the start in January.':'I got a walk-on invite. Sent them the eleven seconds and asked for ten minutes on a whiteboard.'),
   'YOU|You taking it?',
   'LEN|'+(p.captain?'Yeah. Watching those guys pick you, I finally got it. I want my own huddle.':'I’m staying. Micah made me stand up in front of the line and call the protections. They listened.'),
   'LEN|My brother’s making your senior video. Guess how long your name stays up.']);
  return false
 }
 function choose(c,k,i){
  if(k==='SignalLen96'&&!c.tape96){
   c.tape96={back:i===0};if(i===0)c.signal95.micah+=2;else c.trust=Math.min(100,c.trust+3)
  }
  if(k==='SignalCoachReel96'&&c.tape96&&!c.tape96.plan)c.tape96.plan={fast:i===0}
 }
 function grade(s,r){
  const c=s.career,p=c.tape96?.plan;
  if(!p||p.done||c.level!=='college'||c.signal95.term!==3||s.week!==0)return;
  p.quick=r.quick96||0;p.deep=r.deep96||0;p.done=true;
  p.ok=p.fast?p.quick>=3:p.deep>=16;p.captain=p.fast&&p.ok;
  if(p.fast)c.trust=clamp(c.trust+(p.ok?6:-3),0,100);
  else serial(c).stock+=p.ok?3:-1
 }
 function card(s){
  const c=s.career,p=c.tape96?.plan;
  if(c.level!=='college')return '';
  const goal=p?(p.done?(p.fast?p.quick+' quick completions · '+(p.ok?'Elected captain · +6 trust':'−3 trust'):p.deep+' air yards · '+(p.ok?'+3 draft stock':'−1 draft stock')):objective(p)):'';
  return (goal?'<p>Line vote · '+goal+'</p>':'')+
   (fixture(s)&&!s.live?'<p><button class="btn alt sm" onclick="Tape96.begin()">Quick release · 3 snaps</button> '+(paid(c)?'Practice only · XP earned':'Processing drill · +15 XP once this college year')+'</p><small>Complete 2 of 3 passes. Release within 2.40 seconds. Use your normal passing controls.</small>':'')
 }
 const paid=c=>c.drills96?.[c.signal95.term];
 function begin(){
  const c=season?.career;
  if(c?.level!=='college'||season.live||!fixture(season)||episode||cinema||S.drill96)return;
  match=null;hideTempo();cancelPass();resetPad();
  const plays=['cover1','cover2','cover3'].map((cov,i)=>{
   const play=makePlay(7480+i*79,cov,null,true,openBook.find(x=>x.n==='Slant-Flat'));
   play.down=2;play.ytg=6;applyQB96(play,c);return play
  });
  S={drill96:{hits:0,slot:qbSlot,term:c.signal95.term},n:3,i:0,ph:'idle',scores:[],plays};
  show('game');fit();startSnap()
 }
 function result(){
  if(S.ph==='res'||S.review)return;
  const d=S.drill96,c=season.career,h=S.th,pass=h&&!S.run&&!S.qbRun&&!S.sackT&&!S.flag&&S.out?.kind==='comp';
  const good=pass&&h.t<=2.4;
  if(good)d.hits++;
  const end=S.i===2,earn=end&&d.hits>=2&&!paid(c)&&d.slot===qbSlot&&c.signal95.term===d.term;
  if(earn){(c.drills96??={})[d.term]=true;c.xp+=15;saveSeason()}
  S.ph='res';ui();$('#ban').style.display='none';
  const verdict=good?'On time':pass?'Caught too late':S.flag?'Flag on the play':S.out?.kind==='int'?'Intercepted':!h||S.run?'No pass':'Incomplete';
  const time=h&&!S.run?' · '+h.t.toFixed(3)+' s':'';
  const note=end?(earn?(saveOK?'+15 XP · saved':'+15 XP · storage unavailable'):d.hits>=2?'Passed · already rewarded':'Try again. Release as the slant breaks.'):'Read the flat if the corner sits inside.';
  const box=$('#res');box.hidden=false;box.innerHTML='<small>QUICK RELEASE · '+(S.i+1)+'/3 · '+d.hits+' on time · need 2</small><h3>'+verdict+time+'</h3><p>'+note+'</p><button class="btn" id="bNext">'+(end?'Return to career':'Next rep')+'</button>';
  $('#bNext').onclick=advance
 }
 function advance(){if(S.ph!=='res')return;if(S.i===2)return leave();S.i++;startSnap()}
 function leave(){cancelPass();resetPad();hideTempo();stopPA();ambience(false);S={ph:'idle'};match=null;careerHub()}
 return {cue,choose,grade,card,begin,result,advance,leave}
})();
