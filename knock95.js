// Dead Air • Two knocks. Only settled snaps count. The live counters travel
// with the match checkpoint, so quitting pre-snap never burns a call.
const Knock85=(()=>{
 const title=p=>p.hot?'Flash':'Latch';
 function offer(c){
  const b=serial(c),sign=c.recruit.signed,logs=c.log.filter(g=>g.level==='college'&&g.week<2);
  const sum=k=>logs.reduce((n,g)=>n+(g[k]||0),0),cmp=sum('cmp'),att=sum('att'),lost=sum('lost');
  const clean=att>=4&&cmp/att>=.6&&!lost;
  const backed=b.choices.C1===0;
  const rank=sign.rank||0,known=rank>0&&rank<=100;
  // One guaranteed trial. Reputation can open a door, clean tape and
  // accountability can independently buy the same opportunity.
  return {rank,att,cmp,lost,clean,backed,known,limit:1+Number(known)+Number(clean)+Number(backed)}
 }
 function cue(s){
  const c=s.career;
  if(c.level!=='college'||!c.recruit?.signed||s.live||![2,3].includes(s.week))return false;
  const b=serial(c),p=b.knock85;
  if(s.week===2&&!p&&!b.seen.includes('C2')&&!b.seen.includes('Coach85')){
   const a=offer(c),n=a.limit;
   runEpisode('Coach85',['Two knocks','Wednesday · After the lights go out',2,
    'COACH|Hear that? Two knocks on the locker. Your center’s been doing that all week. Says he’d like to know which one of you gets to change the play.',
    'YOU|'+(b.choices.H1===0?'June killed a clip for me in high school. I keep thinking about what he heard in that interview.':'I let June air that bus tape in high school. Figured if I could talk about Dad on the radio, I could talk about a sack.'),
    'COACH|'+(a.backed?'He heard you take the heat for him. He wants you to get first crack at it.':'He heard the whole interview. He’s glad June cleared it up. He wishes you’d come to him first.'),
    'YOU|'+(a.known?'Being number '+a.rank+' in the class got me in this room. It didn’t get me his protection calls.':a.rank?'I signed as quarterback number '+a.rank+'. I used to count the names ahead of me.':'Nobody put a number next to my name on signing day.'),
    'COACH|'+a.cmp+' completions on '+a.att+' throws. '+(a.lost?a.lost+' turnovers. When the edge comes free, you need an answer.':a.clean?'Clean tape. You earned another call.':'No giveaways. I still need more tape.')+' You get '+n+(n===1?' check':' checks')+' on Saturday.',
    'YOU|If I keep the back in, he loses his route. If I send him out, I’m asking five guys to buy me that last step.',
    'COACH|Tap your helmet twice. Four yards or a first down on one check buys you another next week. Lose the ball on a check and the deal’s off.',
    ['Flash · trust five','K sends the slot across and the back into the flat. Earn 3 draft points with a winning check. A giveaway costs 2 instead.'],
    ['Latch · bring six','K keeps the back in and gives the slot a short hitch. Earn 4 trust with a winning check. A giveaway costs 2 instead.']
   ],n+' CHECK'+(n===1?'':'S'));return true
  }
  if(s.week===3&&p?.graded&&!b.seen.includes('Coach85Film')&&!b.seen.includes('C3')){
   runEpisode('Coach85Film',['The door','Sunday · Film room steps',2,
    'YOU|I knocked twice. He knocked twice back.',
    'COACH|'+(!p.used?'He stayed up waiting for a call that never came.':p.turn?'He rewound the turnover six times. You can stop the tape before the ball comes out. He already knows.':p.ok?'He cut out the play. '+p.best+' yards. He’s showing it to the freshmen.':'He drew the rush on the back of his hand. We needed one more good read.'),
    'YOU|'+(p.hot?'I wanted the ball gone before he had to look over his shoulder.':'I wanted him to feel the back behind him.'),
    'COACH|'+(p.ok?'He left the door open. Go on in. You two have another check on Saturday.':'He’s in there alone. Sit next to him. This week the checks come from me.')
   ],summary(p));return true
  }
  return false
 }
 function choose(s,i){
  const c=s.career,b=serial(c);if(b.knock85||s.week!==2||c.level!=='college'||![0,1].includes(i))return;
  b.knock85={...offer(c),hot:i===0}
 }
 function summary(p){return title(p)+' · '+p.used+' called · '+p.wins+' won · '+(p.delta>0?'+':'')+p.delta+(p.hot?' draft points':' trust')}
 function card(s){
  const c=s.career,p=c.serial?.knock85;
  if(!p||c.level!=='college'||s.week>3)return '';
  const notes=['1 trial',p.known&&'top 100 +1',p.clean&&'clean film +1',p.backed&&'backed the line +1'].filter(Boolean).join(' · ');
  return '<p><b>Two knocks / '+title(p)+'</b> · '+(p.graded?summary(p)+(p.ok?' · One more call this week.':''):
   notes+' · '+p.limit+' total. On a pass, tap '+title(p)+' or press K before the snap. Gain 4 yards or convert once. Any giveaway on a check cancels the reward.')+'</p>'
 }
 function active(){
  if(!S.match?.season||S.match!==match||S.defending||match.side||match.conversion||S.st||!season?.career)return;
  const c=season.career,p=c.serial?.knock85;
  if(c.level==='college'&&!(c.signal95?.term>1)&&p&&(season.week===2&&!p.graded||season.week===3&&p.ok))return p
 }
 function left(p){return (season.week===2?p.limit:1)-(match.knock85?.used||0)}
 function button(){
  const el=$('#knock85'),p=canCheck()&&!S.P.C.run&&active();
  el.hidden=!p||left(p)<=0;
  if(el.hidden)return;
  el.textContent=title(p)+' · K ×'+left(p);
  el.disabled=!!S.P.knock85;
  el.title=p.hot?'Slot slant • RB flat':'RB blocks • slot hitch'
 }
 function call(){
  const p=active();
  if(!p||!canCheck()||S.P.C.run||S.P.knock85||left(p)<=0)return;
  const play=S.P;
  editRoute(play,1,p.hot?'slant':'hitch');
  if(p.hot)editRoute(play,2,'flat');
  else if(!play.protect)keepBack85(play);
  play.knock85=true;S.signal85=performance.now();S.checkNote=p.hot?'Flash · H slant / RB flat':'Latch · H hitch / RB protects';
  showChecks('');rework();ui()
 }
 function signal(u){
  const t=(performance.now()-S.signal85)*.001;
  if(!(t>=0&&t<.72))return;
  const w=smooth(clamp(Math.min(t,.72-t)/.19,0,1));
  const tap=Math.sin(Math.PI*clamp((t-.17)/.38,0,1)*2)**2;
  u.al.rotation.x=lerp(u.al.rotation.x,1.16,w);
  u.al.rotation.z=lerp(u.al.rotation.z,-.79,w);
  u.fl.rotation.x=lerp(u.fl.rotation.x,1.99,w);
  u.fl.rotation.z=lerp(u.fl.rotation.z,.63+tap*.24,w);
  u.head.rotation.y-=.19*w
 }
 function record(m,gain,turn){
  if(!S.P?.knock85||S.annulled||S.knockLogged85)return;
  const p=active();if(!p||left(p)<=0)return;
  S.knockLogged85=true;
  const r=m.knock85??={used:0,wins:0,best:0,turn:false};
  const won=!turn&&gain>=Math.min(4,m.need,m.y);
  r.used++;r.wins+=Number(won);r.best=Math.max(r.best,gain);r.turn||=!!turn;
  S.knockNote85=title(p)+' · '+(turn?'Giveaway':won?'Check won':'Short')+' · '+left(p)+' left'
 }
 function grade(s,g){
  const c=s.career,p=c.serial?.knock85;
  if(!p||p.graded||c.level!=='college'||s.week!==2)return;
  const r=g.knock85||{};
  p.graded=true;p.used=r.used||0;p.wins=r.wins||0;p.turn=!!r.turn;p.best=r.best||0;
  p.ok=p.wins>0&&!p.turn;p.delta=p.turn?-2:p.ok?(p.hot?3:4):0;
  if(p.hot)c.serial.stock+=p.delta;else c.trust=clamp(c.trust+p.delta,0,100)
 }
 return {cue,choose,card,button,call,signal,record,grade}
})();
