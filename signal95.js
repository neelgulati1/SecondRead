// All state lives in the active QB slot. No rewards on render, load or archive.
const Signal95=(()=>{
 const effects=['Tighter placement under pressure and better touch on contested throws.','More ball speed and less hang time on long throws.','Faster scrambles and rollouts behind the line.','Less placement error when the rush closes in.'];
 const drills=['3 completions','50 pass yards','6 rushing yards','3 attempts without a pick'];
 function init(c){
  if(!c.level)c.level='pro';
  c.log??=[];c.history??=[];c.xp??=0;c.year??=1;
  if(c.ratings.length===3)c.ratings.push(70);
  if(!c.signal95){
   c.signal95={term:1,legacy:c.level==='college',games:c.log.filter(played).length,paid:{},events:{},seasons:[],sol:0,micah:0};
   for(const r of c.log)c.signal95.paid[key(r.level||'pro',r.year||1,r.week)]=1
  }
  return c.signal95
 }
 const played=r=>!!(r.att||r.rush||r.td||r.carries);
 const key=(stage,year,w)=>stage+'-'+year+'-'+w;
 const cap=d=>d.games<4?82:d.games<10?86:d.games<17?90:d.games<24?94:d.games<38?97:99;
 const cost=v=>v<80?14:v<90?23:v<95?32:48;
 const overall=c=>Math.floor(c.ratings.reduce((a,b)=>a+b,0)/4);
 const year=c=>c.level==='college'?init(c).term:c.year;
 function claim(s,g){
  const c=s.career,d=init(c),id=key(c.level,year(c),s.week);
  if(!g.score||fixture(s)!==g||d.paid[id])return false;
  d.paid[id]=1;return true
 }
 function progress(s,r,focus){
  const c=s.career,d=init(c);
  if(played(r)){
  d.games++;
  const drill=[r.cmp>=3,r.pass>=50,r.rush>=6,r.att>=3&&!r.lost][focus]?10:0;
  const end=s.week===(c.level==='pro'?13:s.weeks.length-1);
  const milestone=end?60:0;
  r.drill=drill;r.milestone=milestone;r.focus=focus;r.xp+=drill+milestone;c.xp+=drill+milestone;
  }
  if(c.level==='college'&&d.term>1){
   const plan=d.assignment;
   if(plan&&!plan.done&&s.week===plan.week&&d.term===plan.term){
    const ok=plan.teach?r.cmp>=4&&r.lost===0:r.td>=2;
    const delta=ok?(plan.teach?2:4):plan.teach?0:-2;
    const trust=ok?6:-4;
    Object.assign(plan,{ok,done:true,delta,trust,cmp:r.cmp,td:r.td,lost:r.lost});
    serial(c).stock+=delta;c.trust=clamp(c.trust+trust,0,100);
    if(ok){c.xp+=25;r.xp+=25}
   }
  }
 }
 function train(i,buy){
  const s=season,c=s?.career;if(!c||s.live||!Number.isInteger(i)||i<0||i>3||episode||cinema)return;
  const d=init(c),v=c.ratings[i],price=cost(v);
  if(buy){
   if(v>=cap(d)||c.xp<price)return;
   c.xp-=price;c.ratings[i]++
  }else{
   if(!fixture(s))return;
   c.focus=c.focus===i?null:i
  }
  saveSeason();
  const link=document.getElementById("jump95");if(link)link.textContent="Develop QB · "+overall(c)+" OVR";
  const badge=document.querySelector('#ovr112'),tab=document.querySelector('#room112 [data-room="2"]');
  if(badge)badge.textContent=overall(c)+' OVR';if(tab)tab.textContent='Develop · '+c.xp+' XP';
  const panel=document.getElementById('lab95');
  if(panel){
   panel.outerHTML=lab(s);
   document.querySelector('#lab95 [data-action="'+i+'-'+Number(buy)+'"]')?.focus({preventScroll:true})
  }
 }
 function lab(s){
  const c=s.career,d=init(c),ceiling=cap(d),next=[4,10,17,24,38].find(n=>n>d.games),last=c.log[0];
  return '<section class="qbCard" id="lab95"><div class="bar95"><div><small>QUARTERBACK DEVELOPMENT</small><h2>'+overall(c)+' OVR</h2></div><b aria-live="polite">'+c.xp+' XP</b></div>'+
  '<p>'+d.games+(d.games===1?' game':' games')+' on tape · Training cap '+ceiling+(next?' · Next tier at '+next:' · All tiers unlocked')+'. OVR is the four-skill average rounded down.</p>'+
  '<div class="grid95">'+skillsQB.map((name,i)=>{
   const v=c.ratings[i],active=c.focus===i,price=cost(v),lock=v>=ceiling;
   return '<article class="'+(active?'active':'')+'"><strong>'+name+' <b>'+v+'</b></strong><meter min="50" max="99" value="'+v+'"></meter><p>'+effects[i]+'</p>'+
   '<button class="btn sm" data-action="'+i+'-1" onclick="qbTraining('+i+',true)" '+(s.live||lock||c.xp<price?'disabled':'')+'>'+(v===99?'Maxed':lock?'Tier limit':'+1 · '+price+' XP')+'</button>'+
   '<button class="btn alt sm" data-action="'+i+'-0" onclick="qbTraining('+i+')" aria-pressed="'+active+'" '+(s.live||!fixture(s)?'disabled':'')+'>'+(active?'Focused +'+Math.min(5,99-v):'Focus')+'</button><small>'+drills[i]+'</small></article>'
  }).join('')+'</div><p>'+(s.live?'Locked until the final whistle.':'Pick one focus for +5 this game (max 99). Meet its drill for 10 XP. Permanent upgrades cost 14 / 23 / 32 / 48 XP at ratings below 80 / 90 / 95 / 99.')+'</p>'+
  '<details><summary>Where XP comes from</summary><p>Take a QB snap with a pass or carry. Earn 15 XP, plus 20 for a win, 25 for the weekly goal, 8 per TD (up to 4), and 1 per 10 yards (up to 25). Season finale +60. Promises, story choices, honors and titles can add more.</p>'+
  (last?'<p>Last game +'+last.xp+' total · includes '+(last.drill||0)+' drill and '+(last.milestone||0)+' finale XP.</p>':'')+'</details></section>'
 }
 function next(s){
  const c=s.career,d=init(c);
  return c.level==='college'&&!d.legacy&&d.term<3
 }
 function advance(){
  const s=season,c=s.career,d=init(c),b=serial(c);
  if(!next(s)||episode||cinema||s.live||s.week!==s.weeks.length||!b.final||!b.seen.includes(d.term===1?'C6':'Signal2End'))return;
  d.seasons.push({...b.final,awards:b.awards.slice()});b.awards=[];b.final=null;b.last=null;
  d.term++;d.assignment=null;
  season=makeSeason(s.id,s.length);season.career=c;
  season.weeks=season.weeks.slice(d.term===2?7:0,d.term===2?14:7);
  if(d.term===3)season.weeks.push(...season.weeks.splice(0,3));
  saveSeason();careerHub()
 }
 function rotation(s){
  const d=s.career.signal95,p=d?.assignment;
  const intro=s.career.answers112?.[2];
  if(s.career.level==='college'&&d.term===2&&intro?.side===0&&s.week===intro.week)return true;
  return !!(p&&s.career.level==='college'&&p.term===d.term&&(s.week===p.week&&p.teach||s.week===p.week+1&&p.done&&!p.ok))
 }
 function planText(p){
  return p.teach?'Len opens with two handoffs. Complete 4 passes without a pick for +2 draft.':'Start every snap. Two TDs earn +4 draft. Miss for −2 draft.'
 }

 function cue(s){
  const c=s.career,b=serial(c),d=init(c),w=s.week,t=d.term,e=d.events,last=c.log[0];
  if(s.live)return false;
  const show=(k,page)=>{
   k='Signal'+k;if(b.seen.includes(k))return false;
   runEpisode(k,page,last?last.pass+' YD / '+last.td+' TD':'WBRK');return true
  };
  const link=e.SolPrep===0,local=e.SolMail===0,shared=b.room77?.share;
  if(c.level==='prep'){
   if(w===1)return show('SolPrep',['The hollow','WBRK · 10:16 PM',0,
    'SOL|My mom works second shift at the mill. She heard June call the kickoff. Then she drove down the hill and got weather from three counties over.',
    'YOU|How much of the game did she miss?',
    'SOL|All but the coin toss. I can get the mill to carry us on the break room speakers. I need somebody who can explain the plays without pointing.',
    'YOU|Coach gave me the keys to the film room for tonight.',
    'SOL|Keep the keys. I need twenty minutes of your voice.',
    ['Call the plays for Sol','+2 Sol · +10 XP. Build a local feed.'],['Keep the film session','+3 trust · +25 XP. Sol finds another voice.']]);
   if(w===4&&b.seen.includes('H4'))return show('SolMail',['The buyout','WBRK · Before the pens come out',0,
    'SOL|'+(link?'Mom says you call every run a sweep. She can tell the difference now.':'The night foreman calls the games now. Every tackle sounds like a workplace incident.'),
    'SOL|A dealer wants the only live feed of your announcement. His money covers my first term at trade school.',
    'YOU|What happens to the people on second shift?',
    'SOL|They get a recording on Monday. I told him it was your call.',
    ['Give the mill the live feed','+2 Sol · +1 June. Weekend shifts for Sol.'],['Take the exclusive','+35 XP for training · −1 June. Sol can enroll now.']]);
   return false
  }
  if(c.level==='college'&&t===1&&w===3&&e.SolMail!=null&&b.seen.includes('C3'))return show('SolRoad',['A two-second delay','WBRK · Away weekend',0,
   'SOL|'+(local?'I took the repair shift. Got into night classes, too.':'First week of school they made us build the circuit I sold your signing to buy.'),
   'YOU|June hears a second voice underneath hers.',
   'SOL|That’s the mill. Somebody left the return channel open. Listen to them calling your checks before you do.',
   'YOU|'+(b.knock85?.ok?'Tell them Coach lets me make those calls now.':'Tell them the next check is theirs.')]);
  if(c.level==='college'&&t>1){
   const p=d.assignment;
   if(w===0&&t===2)return show('Micah2',['A key of his own','Graduate assistants · 5:40 AM',2,
    'MICAH|Equipment took my jersey back. They gave me a whistle and a parking permit for a lot that doesn’t exist.',
    'YOU|Coach hired you?',
    'MICAH|Through December. My first job is Len. Kid can throw through a door. Can’t bring himself to open one.',
    'MICAH|'+(shared?'Mom still carries that chart in her purse. You know what two snaps can do.':'You took the start last fall. I spent that Saturday drawing up everything they threw at you.'),
    'YOU|What does Len need?',
    'MICAH|A bad practice in front of somebody whose opinion he cares about.',
    ['Stay for Len’s first install','+2 Micah · +2 trust. Len gets private work.'],['Ask Micah for the pressure cutups','+30 XP · −1 Micah. Len practices alone.']]);
   if(w===2&&t===3)return show('SolFinal',['A fourth headset','WBRK · 6:02 AM',0,
    'SOL|'+(d.sol>=3?'They made me supervisor. First order of business was getting the night crew a vote.':'I passed my license exam. Mom pinned the receipt to the break room wall.'),
    'SOL|The mill’s dropping the road feed. June found a local school that wants the equipment.',
    'YOU|What if we put the students on the air? Pay them out of the money for my draft party.',
    'SOL|You’d have to teach them. Your private workouts start that week.',
    ['Fund the student booth','+2 Sol · +2 June. Student crew calls your draft.'],['Keep the private workouts','+40 XP · +1 draft. Sol takes the equipment home.']]);
   if(w===(t===2?1:4))return show('Coach'+t,[t===2?'First fifteen':'The headset',careerClub(s.id).city+' · Quarterback room',2,
    'COACH|'+(t===2?(e.Micah2===0?'Len stayed until the custodian turned off the lights.':'Len learned the signals off a phone video.'):(d.micah>0?'Micah’s interviewing for the full-time job. They want to know who he developed.':'Micah’s contract runs out Friday. Len’s still waiting for you to teach him the checks.')),
    'COACH|Last game you threw for '+last.pass+' yards. '+(last.lost?'We need a second voice in that huddle.':'The scouts want to see you call the whole script.'),
    'YOU|And if I hand Len the opening calls?',
    'COACH|Then I grade how you settle the room when you come in. Miss either test and Len opens the next game.',
    ['Coach Len through the opening','+1 Micah. '+planText({teach:true})],['Own the full script','−1 Micah. '+planText({teach:false})]]);
   if(p?.done&&w===p.week+1)return show('MicahFilm'+t,[p.ok?'The room settles':'Next man up','Film cart · Sunday',2,
    'MICAH|'+(p.teach?'Len saved both of his wristbands. One’s for his little brother.':'Len ran the stopwatch on every drop. He can tell you where you were late.'),
    'YOU|'+(p.teach?p.cmp+(p.cmp===1?' completion. ':' completions. ')+p.lost+(p.lost===1?' pick.':' picks.'):p.td+(p.td===1?' touchdown.':' touchdowns.')),
    'MICAH|'+(p.ok?'You earned the first call back. I told Coach I’d put that game on my résumé.':'Len takes the first two calls next week. Sit next to him. He’s scared you’re mad.')]);
   if(t===2&&w===4)return show('June2',['Station break','West coast · Collect call',0,
    'JUNE|The director wants a family feature. Dad in the truck. You in the tunnel. Me trying to sound like I don’t know you.',
    'YOU|'+(b.choices.H1===0?'You pulled that halftime clip for me. I remember.':'I said yes to that halftime clip once. You still have it?'),
    'JUNE|I want to pitch a story about Sol’s night crew instead. They’d give me ninety seconds. The family piece gets eight minutes.',
    ['Let June pitch the crew','+2 June · +1 Sol. She gets the byline.'],['Record the family feature','+25 XP from the media session · −1 June.']]);
   if(w===7)return show(t+'End',[t===2?'A line on the résumé':'Last bus home','Campus · Conference finish',2,
    'MICAH|Conference rank '+b.final.rank+'. '+(b.awards.length?b.awards.join(' / ')+'.':'No names on the trophy this time.'),
    'YOU|What did they say about your job?',
    'MICAH|'+(t===2?'They gave me the spring. I’m putting Len on the board in ink.':d.micah>=2?'Quarterbacks coach. Real salary. Mom can give up Sundays.':'They went with someone else. I’m taking the job back at your high school.'),
    'YOU|'+(t===2?'See you at five.':'I kept the bottom copy this time.')]);
  }
  if(c.level==='pro'&&e.SolFinal!=null){
   if(c.year===1&&w===1)return show('SolPro',['The return channel','Local broadcast · Monday',0,
    'SOL|'+(e.SolFinal===0?'The students called your name on draft night. The youngest one forgot to breathe.':'I rigged the old receiver to Mom’s car antenna. She drove the whole hill without losing you.'),
    'YOU|How did I sound?',
    'SOL|'+(last.won?'Like you’d won a pro game.':'Like you needed a ride home.'),
    'SOL|'+(d.sol>=3?'Twenty-three people on second shift signed this card. Mom made them clock out first.':'Mom sent you an invoice for all those sweeps.')]);
   if(c.year===2&&w===0)return show('JunePro',['On the hour','WBRK · Opening morning',0,
    'JUNE|'+(e.June2===0?'They let me take the night crew story national.':'They still play that family feature every Father’s Day.'),
    'JUNE|'+(d.micah>=2?'Micah’s sending two of his players to the booth this fall.':'Micah got the high school kids a working scoreboard.'),
    'YOU|Who’s calling the opener?',
    'JUNE|'+(b.bond>1?'I am. Get off my headset.':'Someone new. I’m coming to sit with Dad.')]);
  }
  return false
 }
 function choose(s,k,i){
  const c=s.career,d=init(c),b=serial(c),id=k.slice(6);
  if(i==null||d.events[id]!=null)return;
  d.events[id]=i;
  const yes=i===0;
  let xp=0,trust=0;
  if(id==='SolPrep'){d.sol+=yes?2:0;trust=yes?0:3;xp=yes?10:25}
  if(id==='SolMail'){d.sol+=yes?2:0;b.bond+=yes?1:-1;xp=yes?0:35}
  if(id==='Micah2'){d.micah=(b.room77?.share?1:0)+(yes?2:-1);xp=yes?0:30;trust=yes?2:0}
  if(id==='Coach2'||id==='Coach3'){
   d.micah+=yes?1:-1;d.assignment={term:d.term,week:s.week,teach:yes,done:false}
  }
  if(id==='June2'){b.bond+=yes?2:-1;d.sol+=yes?1:0;xp=yes?0:25}
  if(id==='SolFinal'){if(yes){b.bond+=2;d.sol+=2}else{xp=40;b.stock++}}
  c.trust=clamp(c.trust+trust,0,100);c.xp+=xp
 }
 function card(s){
  const c=s.career,d=init(c),p=d.assignment;
  if(!Object.keys(d.events).length)return '';
  let info='';
  if(c.level==='college'&&p){
   info=p.done?(p.ok?'Passed':'Missed')+' · Draft '+(p.delta>=0?'+':'')+p.delta+' · Trust '+p.trust+(rotation(s)?' · Len opens this game.':''):planText(p)+' Success +25 XP and 6 trust. Miss −4 trust and Len opens next week.'
  }
  return '<p>Signal Hill · Sol '+d.sol+' · June '+serial(c).bond+(d.events.Micah2!=null?' · Micah '+d.micah:'')+'</p>'+ (info?'<p>'+info+'</p>':'')+d.seasons.map((a,i)=>'<small>College '+(i+1)+' · #'+a.rank+' · '+(a.awards.join(' / ')||'No honors')+'</small><br>').join('')
 }
 return {init,played,claim,progress,overall,lab,train,cue,choose,card,rotation,next,advance,year,cap,cost}
})();
