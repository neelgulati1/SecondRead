// Year three • The other frequency. Rival dates follow the league schedule.
// Only a completed fixture can settle a start. No XP is attached to a scene.
const Frequency106=(()=>{
 const plans=[
  {n:'Switchboard',R:{X:['go',26],H:['dig',8],Y:['hitch',5],Z:['post',14],R:['angle']}},
  {n:'Ghost Light',R:{X:['post',12],H:['drag',3],Y:['corner',12],Z:['dig',11],R:['flat']}}
 ];
 const reads=[
  {n:'Burn Line',R:{X:['slant',4],H:['flat'],Y:['hitch',5],Z:['go',26],R:['angle']}},
  {n:'Delay Line',R:{X:['go',26],H:['dig',11],Y:['corner',12],Z:['post',14],R:['flat']}}
 ];
 // A teaching tape needs a real rep. Keep the live tally with the match
 // and commit only the best completed tape on the ordinary fixture ledger.
 const lessons=[
  {n:'Second Chair',R:{X:['slant',5],H:['drag',3],Y:['hitch',6],Z:['go',26],R:['angle']}},
  {n:'Gate Eight',R:{X:['post',14],H:['dig',11],Y:['corner',12],Z:['hitch',8],R:['flat']}}
 ];
 const lesson=f=>lessons[f?.lesson109];
 function objective(f,t){
  if(f.reel109?.ok)return lesson(f).n+' · Saved to next year’s playbook';
  return lesson(f).n+(f.lesson109?' · Catch 10+ yards downfield · best '+(t?.air||0)+' yd':' · Complete to two receivers in one game · '+(t?.ids.length||0)+'/2')
 }
 function film(s,gain,ret,depth,a){
  const f=state(s),p=lesson(f);
  if(!p||s.week<13||S.P.C.n!==p.n)return;
  const t=a.last109??={ids:[],air:0,throws:0,lost:0,ok:false};
  t.throws++;
  if(ret){t.lost++;return}
  if(S.out?.kind!=='comp'||S.F?.recovery)return;
  const id=S.F?.car?.[0]==='o'?S.F.car[1]:S.th.i;
  if(Number.isInteger(id)&&!t.ids.includes(id))t.ids.push(id);
  t.air=Math.max(t.air,depth);
  t.ok=f.lesson109?t.air>=10:t.ids.length>=2
 }
 function signoff(s,f){
  const c=s.career,b=serial(c),r=c.log.find(x=>x.year===3&&x.level==='pro');
  if(!r)return null;
  const final=r.week===15,champ=s.champ===s.id,semis=r.week===14;
  const status=champ?'League champions':final?'Lost the final':semis?'Semifinal exit':'Outside the playoffs';
  const micah=b.room77,clip=f.reel109,p=lesson(f),h=b.choices?.H0,privateTape=b.choices?.H1===0;
  const work=clip?.ok?(f.lesson109?'He paused it at the catch. '+clip.air+' yards past the line. Then he backed it up to your feet.':'He circled both receivers. Then he drew the one you didn’t throw to.'):
   !clip?.throws?'There wasn’t a throw on that call. I left the blank leader on the tape.':
   clip.lost?'He kept the turnover. He wants to know what you saw a second too late.':
   f.lesson109?'He counted the yards himself. You never got the ten in the air.':'He kept waiting for that second receiver. I told him we couldn’t splice two games together.';
  return {status,page:[
   'The last eleven seconds','WBRK  /  After the season · '+status,0,
   'JUNE|Eleven seconds left on the first tape I ever made of you. Want to hear them?',
   'YOU|Is that me breathing?',
   'JUNE|'+(h===1?'You promised me the first interview. Neither of us remembered to ask a question.':h===0?'You promised everybody a win. Then you came in here and forgot how to talk.':'You were still in your high school pads. I was holding the mic upside down.'),
   'YOU|What do we put over it?',
   'JUNE|'+(champ?'You won the whole thing. The station wants the call at the whistle.':final?'You got to the last game. I can cut it before the whistle.':semis?'You were a win away from the final. I can use the semifinal walkout.':'They’re still playing and you’re here. The producer wants your draft tape instead.'),
   'YOU|'+(c.draft?.pick?'Pick '+c.draft.pick+'. All those people clapping before I’d done a thing.':'I spent draft night trying to get a signal on my phone.'),
   'JUNE|'+(micah?.share?'Micah’s mom sent the carbon copy. His name above yours. She still carries it in her purse.':micah?'Micah called. Said he still knows every frame of the tape he cut while you were taking his snaps.':'Len left the ticket on the board. Row D.'),
   'YOU|'+(p?'What did the kid make of '+p.n+'?':'Did Len get his copy?'),
   'JUNE|'+(p?work:'He kept the part where you turned the mic around. He says you can hear Dad.'),
   'YOU|'+(!p?'I heard him once. Right at the back.':clip?.ok?'I thought he’d want the highlight.':'I said I’d show him how to do it. I owe him another afternoon.'),
   'JUNE|'+(privateTape?'That night you asked me to cut the part about Dad. I kept it off the air. I can do that again.':f.share?'Vale’s brother saved the sound from the stands. No announcers.':'Sol left us the only copy. Nothing goes out unless we say so.'),
   'YOU|'+(privateTape?'Leave those eleven seconds alone. I’ll tell him myself how scared I was.':'Leave those eleven seconds alone. I want him to hear how scared I was.'),
   'JUNE|You know what’s on the end? You whisper, “Are we on?”',
   'YOU|Were we?',
   'JUNE|'+(privateTape?'No. That part was just us. Still is.':'We are now.')
  ],stat:r.score+'–'+r.against+' · '+r.cmp+'/'+r.att+' · '+r.pass+' YD'}
 }
 const year=s=>s?.career?.level==='pro'&&s.career.year===3;
 const opponent=(s,w)=>s.weeks[w]?.find(g=>g.ids.includes(s.id))?.ids.find(id=>id!==s.id);
 function prepare(s){
  if(!year(s)||s.live||s.career.freq106||s.week>=14)return;
  // Older slots enter only at an unplayed home/away pair. Never backfill a verdict.
  const start=s.week;
  if(start>4)return;
  const rival=opponent(s,start);
  if(rival==null||opponent(s,start+7)!==rival)return;
  s.career.freq106={start,rival,results:[],rotation:false,yearTeam:s.id}
 }
 function state(s){return year(s)?s.career.freq106:null}
 function home(s,f){return s.weeks[s.week].find(g=>g.ids.includes(s.id)).ids[0]===s.id}
 const line=r=>r.us+'–'+r.them+' · You '+r.cmp+'/'+r.att+' · Len '+r.otherCmp+'/'+r.otherAtt;
 const verdict=f=>f.results.length<2?'':f.results.every(r=>r.win)?'Sweep':f.results.every(r=>!r.win)?'Swept':'Split';
 const owner=f=>f.rotation?'Vale opens · QB2':'Starting QB';
 function aim(f){
  if(f.answer===0)return 'Convert a third down through the air';
  if(f.answer===1)return 'Complete a pass 12+ yards downfield';
  return f.dual?'Complete passes to three different receivers':'Two passing first downs without an interception'
 }
 function cue(s){
  const f=state(s);if(!f||s.live)return false;
  const c=s.career,k=c.key105||{},b=serial(c),w=s.week-f.start,city=cities[f.rival].city;
  const a=f.results[0],z=f.results[1];
  function show(key,page,stat){
   key='Freq'+key;if(b.seen.includes(key))return false;
   runEpisode(key,page,stat||city.toUpperCase());return true
  }
  if(s.week===16&&z&&!b.seen.includes('P3-16')&&!b.seen.includes('FreqRadioEnd')){
   const end=signoff(s,f);if(end){
     const word=typeof Road112!=='undefined'&&Road112.lastWord(c);
     if(word)end.page.push(word);
     return show('RadioEnd',end.page,end.stat)
    }
  }
  if(!w)return show('LenDoor',[
   'The other frequency',(home(s,f)?cities[s.id].city:city)+'  /  Week '+(s.week+1)+' · Service corridor',2,
   'LEN|Mind moving your bag? That’s our door.',
   'YOU|They gave you the job?',
   'LEN|'+(k.len?(k.throw?.caught?'I showed them the completion you gave me. They asked why I only had one.':'They played my one rep on a loop. I thought I was cooked. Then they asked me to draw the defense.'):'You told me to go someplace I could start. I started nineteen games. You never used the ticket.'),
   'YOU|I kept it.',
   'LEN|They’ve got Vale warming up behind you. When did that happen?',
   'YOU|'+(k.start?'Tuesday. I won the job in three snaps at camp. Now they want another look.':'Tuesday. When I got here I used to count the snaps until Bell sat down. Now somebody’s counting mine.'),
   'LEN|Then I’ll go first. Your guard taps his thigh when you check to a quick throw. That one’s free.',
   'YOU|Why tell me?',
   'LEN|I’ve spent four years hearing what you gave me. I want to beat you even.',
   ['Take Bell’s plan','Two passing first downs and no picks. A miss puts Vale in front.'],
   ['Use the whole room','Complete passes to three receivers. A miss puts Vale in front.']]);

  if(w===1&&a)return show('BellWindow',[
   a.win?(a.ok?'Keep the key':'The win nobody graded'):'Thirty seconds of room tone','Quarterback room  /  Monday',2,
   'BELL|'+(k.job?'First time I’ve been paid to sit on this side of the desk.':'Clinic’s closed on Mondays. Coach asked me in to grade your tape.'),
   'YOU|'+(a.win?'We won. I thought that counted.':'Len called. I let it ring.'),
   'BELL|Passing first downs, '+a.chains+'. Receivers with a catch, '+a.targets+'. '+(a.ok?'That’s the film you promised.':'You missed the mark.'),
   'BELL|'+(f.rotation?'Vale takes your first series. You get the next one. Two first downs by air get you back in front.':'You keep the opening drive. Vale’s taking every scout snap. He had my old key copied.'),
   'YOU|'+(k.start?'That key used to mean I was starting.':'I still remember waiting for you to finish those handoffs.'),
   'BELL|I used to park by the exit in case they cut me. He parks there now.'],line(a));
  if(w===2&&a)return show('LenWire',[
   'The seven-second delay','WBRK  /  Visiting locker room · Live link',2,
   'JUNE|Len, your brother’s on line two. Can I put him through?',
   'LEN|He’ll ask about the count.',
   'YOU|One Mississippi, two Mississippi.',
   'LEN|We had a couch for a pocket. By two he’d be over the back of it, taking my head off.',
   'JUNE|He wants to know who the other seat was for. Row D, seat eight.',
   'LEN|You tell him.',
   'YOU|It was mine.',
   'LEN|First start of my life. I kept looking up there.',
   'YOU|I had the ticket in my jacket. I got as far as the gate.',
   'JUNE|I’ve got seven seconds on the delay. I can take that out.',
   'YOU|Leave it.',
   'LEN|Good. Now tell me what you’d do if you were calling it against me.',
   'BELL|You’re on the air, kid. He gets to practice your answer.',
   'YOU|All right, Len. Here’s what I’d call.',
   ['“I’d bring your brother.”','Show five rushers. Get Burn Line slants through the rematch. Len can beat the blitz with a quick throw.'],
   ['“I’d let you count to three.”','Keep two safeties deep. Get Delay Line posts and digs through the rematch. Len gets room underneath.']],line(a));
  if(w===3&&a)return show('RadioRoom',[
   'One clean track','WBRK  /  A message from Vale',0,
   'JUNE|Vale’s brother sent me a file. You can hear the coaches arguing about who should start.',
   'YOU|'+(f.rotation?'I can tell you who’s going first. I’ve been watching him.':'We settled that on the field. I thought.'),
   'JUNE|'+(k.truck?'It came through the truck we got last year. My contract says we own the tape.':'You kept a live wire off that bench. Somebody used a phone instead.'),
   'YOU|Does Vale know?',
   'JUNE|I asked. He wants his play on the air. He doesn’t want his brother deciding which part.',
   'YOU|What if I let him call our first series?',
   'JUNE|Ask him. I’m not going to run it just because you say it’s fine.',
   ['Give Vale the series','Vale opens once. Keep his Switchboard concept for the season.'],
   ['Take it to the union','Keep the current depth chart. Keep the tape private. June gives up the exclusive.']]);
  if(w===4&&a)return show('RadioReceipt',[
   'Proof of service','WBRK  /  After the whistle',0,
   'JUNE|'+(f.share?(f.series?.snaps?'He asked us to run all '+f.series.snaps+' plays. Even the walk back to the huddle.':'Clock was short. He asked us to wait until he actually plays.'):'The union got the file pulled. The other station ran an hour of people guessing what was on it.'),
   'YOU|Was it worth it?',
   'JUNE|'+(f.share?'He called his brother himself. They’re speaking again. I’ll take that.':'I got the high school game back. Friday nights with Sol. Tell Dad he can stop sending me job listings.')]);
  if(w===6&&a)return show('BellCounter',[
   'The return address','Film room  /  One week to the rematch',2,
   ...(f.signal==null?['BELL|I pulled every pass from the first game. '+scout(a),
    'YOU|Did Len give you that?',
    'BELL|He sent a picture of your old locker. You left the ticket in there.',
    'YOU|I thought if I went, somebody would get a shot of me watching from the stands.',
    'BELL|My kid has a whole album of those. Which call are we putting in?']:[
    f.signal?'BELL|“Let him count to three.” Our safeties like you. The backers would like a word.':'BELL|“Bring your brother.” Five rushers. You gave him a month to work out who’s coming.',
    'YOU|Where’d you get that?',
    'BELL|Row D. Seat eight. It fell out of your jacket when I moved your stuff for Vale.',
    'YOU|I waited outside till I heard the first cheer. Then I went home.',
    'BELL|My boy used to come watch me hold a clipboard. He’d bring a pen so we could match.',
    'YOU|What am I supposed to say to Len?',
    'BELL|Try what you just told me.',
    f.signal?'BELL|Now, Delay Line. If both safeties get depth, take the dig. What did you see last time?':'BELL|Now, Burn Line. If the fifth man comes, throw behind him. What did you see last time?',
    'BELL|'+scout(a)+' Which call do you want?']),
   ['Work the sticks','Convert a third down by air against Len. Keep Switchboard if you do.'],
   ['Make them turn','Complete a catch at least 12 air yards downfield. Keep Ghost Light if you do.']],line(a));
  if(w===8&&z)return show('LenAfter',[
   verdict(f)==='Split'?'One apiece':'The empty locker','Loading dock  /  The return game',2,
   ...(f.signal==null?[]:[f.signal?'LEN|Two deep. I could hear my brother counting all the way to three.':'LEN|I told you to send five. I spent all week making the back point out the fifth guy.']),
   'LEN|'+(z.win?(a.win?'Twice. I had the second speech ready. Never needed it.':'You took the second one. Guess I don’t get to keep the ticket.'):a.win?'One each. I’m framing the second box score.':'Two games. My brother can finally stop sending people that practice tape.'),
   'YOU|'+(z.ok?'I got the throw Bell put on the board.':'I missed the throw we worked on all week.'),
   'LEN|'+(f.rotation?'You’ll get another series. Don’t spend it looking over there.':'Vale had your coat ready before the whistle. You finally got the lockers sorted.'),
   'YOU|'+(f.signal==null?'I didn’t come to your game because I was afraid you’d look better than me.':'I heard them cheer from outside the gate. I was scared you’d look better than me.'),
   'LEN|I did. For about a quarter. Then they rolled the safety down.',
   'YOU|You still have the ticket?',
   'LEN|Two of them. Next Friday. Your old school. I promised June we’d call it together.'],line(z));
  if(w===Math.min(11,13-f.start)&&z&&w>8)return show('RadioLast',[
   'Visitors’ side','Friday night  /  The home booth',0,
   'JUNE|'+(f.share?'Vale’s brother is running the board. I gave him the cough button.':'Sol put your names on the booth door. Nobody in here is recording the breaks.'),
   'YOU|'+(f.rotation?'I’m still going second on Sunday.':'I’ve got the first series Sunday.'),
   'JUNE|'+(z.win?'Len’s going first tonight. Winner has to spot the ball.':'You call the first drive. Len says you get one free correction.'),
   'LEN • HEADSET|Number twelve’s waving. What’s the call?',
   'YOU|'+(c.home105?(c.home105.id?'Night Shift. June drew it on the back of a note.':'Porch Light. Dad used to draw it on the back of envelopes.'):'Check the corner. There’s room underneath.'),
   'JUNE|Your father’s in the last row. He brought the good microphone.',
   'YOU|Turn it toward the bleachers. I want to keep that sound.',
   'JUNE|Twelve’s the backup. He’s got a question for you. What do you do when the play you practiced isn’t there?',
   'LEN • HEADSET|Tell him what you do. He’s seen the interviews.',
   'YOU|I’ll send him the whole play, from the huddle on.',
   'JUNE|I’ve got room on the other side of this tape. What should I label it?',
   ['Second Chair · share the read','Complete to two different receivers on Second Chair in one game. Week 14 or playoffs. Earn the call for next season.'],
   ['Gate Eight · wait for the break','Complete Gate Eight at least 10 yards downfield. Week 14 or playoffs. Earn the call for next season.']],verdict(f).toUpperCase());
  return false
 }
 function choose(s,id,i){
  const f=state(s);if(!f||i==null)return;
  if(id==='FreqRadioLast'&&f.lesson109==null&&lessons[i])f.lesson109=i;
  if(id==='FreqLenDoor')f.dual=i===1;
  if(id==='FreqLenWire')f.signal=i;
  if(id==='FreqRadioRoom')f.share=i===0;
  if(id==='FreqBellCounter')f.answer=i
 }
 function scout(a){
  return a.short?'Lots of early throws. Watch for a squat corner. Look behind him.':a.deep?'They saw your deep shots. Expect two high. Make them tackle underneath.':'You kept them guessing. Read the safeties again.'
 }
 function meeting(m){
  if(!m?.season)return;
  const f=state(season);if(f&&m.teams[1]===cities[f.rival])return f
 }
 function cover(m,plan){
  const f=meeting(m),a=f?.results[0];
  if(!a||season.week!==f.start+7||m.plays[0]>5||(!a.short&&!a.deep)||Math.random()>.52)return plan;
  return {...plan,cov:a.short?'cover2':'cover4',star:null,press:a.short}
 }
 function passRate(m){
  const rate=m.teams[1].run;
  if(!meeting(m))return rate;
  // Len's team spreads to throw on early downs but can still run out the clock.
  if(m.q>=4&&m.score[1]>m.score[0]&&m.t<50)return Math.max(.58,rate);
  return m.need<=2?rate:Math.max(.16,rate-.1)
 }
 function track(m,gain,ret){
  if(!m.season||m.side||!state(season)||m.conversion||S.annulled||S.run||S.qbRun||S.sackT||!S.th||S.out?.kind==='away')return;
  const a=m.tape106??={throws:0,early:0,shots:0,air:0};
  const depth=Math.floor(-(S.F?.startZ??((S.th.y-LOS)/YD))+.0001);
  film(season,gain,ret,depth,a);
  a.throws++;if(S.th.t<=2.4)a.early++;
  if(depth>=12)a.shots++;
  if(!ret&&S.out?.kind==='comp')a.air=Math.max(a.air,depth)
 }
 function grade(s,row,r,g){
  const f=state(s);if(!f)return;
  const tested=g.tape106?.last109;
  if(lesson(f)&&s.week>=13&&tested&&!f.reel109?.ok){
   f.reel109={...tested,ids:[...tested.ids],week:s.week}
  }
  const w=s.week-f.start,chains=r.chains105||0;
  if(w===3)f.series=g.vale106||null;
  if(w!==0&&w!==7){
   if(f.rotation&&chains>=2)f.rotation=false;
   return
  }
  const t=g.tape106||{},other=g.box[g.ids.indexOf(f.rival)]?.[21]||{};
  const ok=w===7?(f.answer===1?t.air>=12:r.third105>0):f.dual?row.targets>=3:chains>=2&&!row.lost;
  f.results.push({us:row.score,them:row.against,cmp:row.cmp,att:row.att,chains,targets:row.targets,
   otherCmp:other.cmp||0,otherAtt:other.att||0,win:row.won,ok,short:t.throws>=3&&t.early/t.throws>=.6,
   deep:t.throws>=3&&t.shots/t.throws>=.4&&t.early/t.throws<.6});
  f.rotation=!ok;
  if(w===7&&ok)f.earned=f.answer;
  cTrust(s,ok?6:-5)
 }
 function cTrust(s,n){s.career.trust=clamp(s.career.trust+n,0,100)}
 function vale(s,f){return f.rotation||s.week===f.start+3&&f.share}
 function snaps(){
  const m=match,f=state(season);
  if(!f||!vale(season,f)||m.vale106||m.side||m.td||m.kick||m.breakDue||m.over||m.plays[0]||m.d!==1||m.t<24)return;
  // One opening series, at most three plays. Hand back fourth down and
  // late-clock situations to the user. Reserve stats never enter QB21.
  const v=m.vale106={snaps:0,att:0,cmp:0,pass:0};
  while(v.snaps<3&&!m.over&&!m.breakDue&&!m.side&&!m.td&&!m.kick&&m.d<4&&m.t>=12){
   const run=Math.random()<m.teams[0].run,r=Math.random(),pick=!run&&r<.037,miss=!run&&r<.39;
   const y=Math.min(m.y,miss?0:run?Math.floor(Math.random()*10)-1:Math.round(Math.random()**1.8*25));
   v.snaps++;
   if(run){stat(m.box[0],2,'carries');stat(m.box[0],2,'rush',y);if(y===m.y)stat(m.box[0],2,'rtd')}
   else{v.att++;if(!miss){v.cmp++;v.pass+=y}if(pick)v.pick=true}
   countSeries(m,y,pick);playOutcome(y,6,'Vale · '+(pick?'Intercepted':miss?'Incomplete':(run?'Handoff ':'Complete ')+y+' yd'),pick,m.y,false)
   if(m.d===1)break
  }
  logPlay('Your next series · '+v.snaps+' Vale snaps')
 }
 function plays(s){
  const f=state(s);
  if(!f){
   const past=s.career.freq106;
   const keep=s.career.year>3&&past?.earned!=null?[plans[past.earned]]:[];
   if(s.career.year>3&&lesson(past)&&past.reel109?.ok)keep.push(lesson(past));
   return keep
  }
  const ids=new Set();if(f.share)ids.add(0);
  if(s.week===f.start+7&&f.answer!=null)ids.add(f.answer);
  if(f.earned!=null)ids.add(f.earned);
  const book=[...ids].map(i=>plans[i]);
  if(reads[f.signal]&&s.week<=f.start+7)book.unshift(reads[f.signal]);
  if(lesson(f)&&s.week>=13)book.unshift(lesson(f));
  return book
 }
 function progress(m){
  const f=m?.season&&state(season);if(!f)return '';
  const r=m.box[0][21]||{},w=season.week-f.start;
  if(!w||w===7){
   const n=w===7?(f.answer===1?(m.tape106?.air||0)+' / 12 yd':(r.third105||0)+' / 1'):f.dual?
    Wire104.facts(m.box[0],m.box[1])[0]+' / 3':(r.chains105||0)+' / 2 · '+(r.lost||0)+' INT';
   return aim(f)+' · '+n
  }
  if(lesson(f)&&season.week>=13)return objective(f,m.tape106?.last109);
  return f.rotation?'Win QB1 back · '+(r.chains105||0)+' / 2 passing first downs':''
 }
 function role(s){const f=state(s);return f?owner(f):''}
 function half(m){
  const f=meeting(m);
  if(!f||![f.start,f.start+7].includes(season.week))return '';
  const q=m.box[1][21]||{},prev=f.results[0];
  const coach=prev?scout(prev):f.dual?'The back and tight end both count toward the three.':'Take the checkdown if the safeties stay deep.';
  return '<div class="freq106"><small>RIVAL WATCH · LEN '+(q.cmp||0)+'/'+(q.att||0)+' · '+(q.pass||0)+' YD</small><p>'+progress(m)+'</p><p>Bell · '+coach+'</p></div>'
 }
 function card(s){
  const f=state(s);
  if(!f){
   const names=s.career.year>3?plays(s).map(p=>p.n):[];
   return names.length?'<p class="film104">Carried forward · '+names.join(' · ')+'</p>':''
  }
  const w=s.week-f.start,city=cities[f.rival].city,a=f.results[0],game=w===0||w===7;
  if(lesson(f)||s.week===16&&serial(s.career).seen.includes('FreqRadioEnd')){
   const end=s.week===16?signoff(s,f):null;
   return '<div class="freq106"><small>'+(end?'DEAD AIR · END OF STORY':'WBRK · THE TEACHING TAPE')+'</small><p>'+(end?end.status+' · '+end.stat:s.week<13?lesson(f).n+' goes on the wristband in week 14.':objective(f,s.live?.tape106?.last109))+'</p>'+
    (end?'<p>'+(!lesson(f)?'Your last broadcast is in the archive.':f.reel109?.ok?lesson(f).n+' stays on your wristband.':'The tape stays unfinished.')+' Your career can continue below.</p><button class="btn alt sm" onclick="replayEpisode(serial(season.career).history.findIndex(x=>x.k===\'FreqRadioEnd\'))">Replay sign-off</button>':'<p>'+ (f.lesson109?'Catch at least 10 yards beyond the line.':'Complete to two different receivers in a single game.')+' Use '+lesson(f).n+' in week 14 or the playoffs to keep it next year.</p>')+'</div>'
  }
  const detail=game?aim(f)+'. '+(w===7?'Earn the call for future seasons on success. ':'')+'+6 trust or −5 and Vale opens next week.':
    f.rotation?'Regain QB1 with two passing first downs in one game.':'';
  return `<div class="freq106"><small>THE OTHER FREQUENCY · LEN / ${city}</small>
   <p>${f.results.map((r,i)=>'W'+(f.start+1+i*7)+' · '+line(r)+' · '+(r.ok?'Grade met':'Grade missed')).join('<br>')||'Meetings in weeks '+(f.start+1)+' and '+(f.start+8)}</p>
   ${w===7&&a?'<p>'+scout(a)+'</p>':''}
   ${detail?'<p>'+detail+'</p>':''}
   ${vale(s,f)?'<p>Vale opens for up to three plays if 24s remain. His throws are separate from your stats.</p>':''}
   <p>${[verdict(f),...plays(s).map(p=>p.n)].filter(Boolean).join(' · ')}</p></div>`
 }
 return {half,state,prepare,cue,role,choose,grade,track,cover,passRate,meeting,snaps,plays,progress,card}
})();
