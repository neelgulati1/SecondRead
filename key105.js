// Dead Air • The booth key. Stored on the existing QB, never on a league team.
const Key105=(()=>{
 const calls=[
  {n:'Bell Relay',R:{X:['curl',11],H:['drag',3],Y:['stick',6],Z:['go',25],R:['angle']}},
  {n:'Back Seat',R:{X:['post',14],H:['seam',24],Y:['cross',11],Z:['hitch',6],R:['flat']}},
  {n:'Open Mic',R:{X:['go',24],H:['corner',11],Y:['drag',4],Z:['dig',12],R:['angle']}},
  {n:'Dead Air',R:{X:['hitch',6],H:['seam',27],Y:['dig',9],Z:['corner',13],R:['flat']}}
 ];
 const club=c=>c.level==='pro'&&c.year<=2;
 const hits=a=>a.reps.filter(r=>r.ok).length;
 const pending=s=>s?.career?.level==='pro'&&s.career.year===1&&!s.week&&!s.live&&s.career.key105?.reps.length<3;
 const need=c=>c.draft?.pick&&c.draft.pick<=8?1:2;
 const rows=c=>c.log.filter(r=>r.level==='pro'&&r.year===c.year);
 function cue(s){
  const c=s.career,w=s.week,a=c.key105,b=serial(c),y=c.year;
  if(!club(c)||s.live)return false;
  const team=cities[s.id].city,last=rows(c)[0];
  function show(id,page,stat){
   if(b.seen.includes(id))return false;
   runEpisode(id,page,stat||team.toUpperCase());return true
  }
  if(y===1&&!w&&!a&&!c.log.some(r=>r.level==='pro'))return show('KeyCoachCamp',[
   'Keys on the desk',team+'  /  Rookie minicamp · 6:12 AM',2,
   'COACH|That key opens the film room. Bell’s had it nine years. He made a copy last night.',
   'YOU|He knows I’m here for his job?',
   'COACH|He asked the equipment kid how tall you were. Moved the chair up two holes.',
   'COACH|'+(c.draft?.pick?(need(c)===1?'First round buys you the first look. One conversion in three plays and you open Sunday.':'They spent a pick on you. I still need two conversions in three plays before I move Bell.'):'You came in on a visitor badge. Get two first downs in three snaps and you leave with the opener.'),
   'YOU|'+(c.tape96?.plan?.captain?'I ran the quick game in school. The line elected me captain for it.':'Micah used to give us the whole board.'),
   'COACH|Pick your three. Miss and Bell takes the first two snaps. After that, the calls are yours.',
   ['Learn Bell’s checks','Third and 4, 5, 6. Convert on a throw made within 2.4s. Earn Bell Relay.'],
   ['Bring the college tape','Third and 7, 9, 11. Take the first down by any route, including a scramble. Earn Back Seat.']]);
  if(!a)return false;
  if(y===1&&!w&&a.reps.length===3)return show('KeyCoachCut',[
   a.start?'The spare key':'The second chair','Equipment cage  /  Cut day',2,
   'COACH|'+(a.pass&&!a.start?'You let the last reps go. I’m starting Bell.':hits(a)+' conversions. '+(a.start?'You’re up first.':'Bell takes the opening pair.')),
   'YOU|'+(a.start?'Do you want me to tell him?':'Should I turn the key in?'),
   'COACH|'+(a.start?'I told him. He wants to know if you still want him in the room.':'You’ll be in by third down. Move the chair yourself.'),
   'YOU|I’ll be here at five.',
   'COACH|He gets here at four thirty. '+(a.start?'Your play is first on the sheet.':'Move the chains twice through the air in a game and I’ll put your play on the sheet.')],hits(a)+' / 3 · CAMP');
  if(y===1&&w===2&&last)return show('KeyRadioRoom',[
   'The cough button','WBRK  /  Sunday night',0,
   'JUNE|Bell sent me a story about your first morning. He says you sit on a phone book.',
   'YOU|'+(a.start?'He stood behind me the whole game. My first start and I spent it wondering where he was looking.':'I heard the crowd call for me on second down. I used to think I’d like that.'),
   'JUNE|His daughter was in my booth. She asked me how I can tell when a man’s about to lose his job.',
   'YOU|What did you tell her?',
   'JUNE|I pressed the cough button. It kills the sound. Then I asked her if she wanted to try calling a play.',
   'YOU|'+(last?.lost?'I hope you gave her one before the pick.':'I’d like to hear that.'),
   'JUNE|She’s keeping the recording. Bell wants to put a couple of his calls on film for a coaching interview. Your coordinator wants that time too.',
   ['Give Bell the first two snaps','He opens next week. Learn Open Mic immediately.'],
   ['Keep the first series','Start yourself. Convert a third down by air this week to install Open Mic.']]);
  if(y===1&&w===4&&a.share!=null)return show('KeyBellTape',[
   'References','Visitors’ locker room  /  The last bus',2,
   'BELL|You left your coat in my locker.',
   'YOU|They moved the nameplates. I thought somebody told you.',
   'BELL|They did. I’ve had my hand in your pocket looking for my keys for five minutes.',
   'YOU|How did the interview go?',
   'BELL|'+(a.share?(a.opened?'First thing I showed them was the handoffs. Guy asks if I’ve got anything where a quarterback throws.':'Clock got away from us. I went in without those snaps.'): 'I drew a protection on the window. Had to go outside and do it backwards so they could see it from the conference table.'),
   'BELL|'+(a.mic?'They want me back in February. They think I taught you that third-down package.':'They want tape of somebody I taught. I was going to ask you.'),
   'YOU|Put my bad ones on it. Leave your voice on the track.',
   'BELL|There’s a part where I ask Coach to take you out.',
   'YOU|Did I deserve it?',
   'BELL|No. I wanted to play.']);
  if(y===1&&w===8&&last)return show('KeyRadioEight',[
   'Two channels','Visiting booth  /  After the return fixture',0,
   'JUNE|I’ve got two versions of the same game. You played '+cities[last.o].city+' on opening day too.',
   'YOU|'+(last.won?'This one sounds better.':'I could do without the second one.'),
   'JUNE|'+(a.debut?'You went '+a.debut.cmp+' for '+a.debut.att+' the first time. '+last.cmp+' for '+last.att+' today.':'I’m keeping both.'),
   'JUNE|Listen just before the snap. You’re saying “easy” the exact way Bell does.',
   'YOU|Dad used to say it when the truck started sliding.',
   'JUNE|I know. I was in the truck.']);
  if(y===1&&w===12)return show('KeyBellWinter',[
   'A clean copy','Film room  /  Two Sundays left',2,
   'BELL|I found the play. You told me to quit calling the protection from the sideline. I told you to turn around and count the rushers.',
   'YOU|You left in the part where you tried to get me benched?',
   'BELL|My daughter watched the cut without it. She said, “Dad, you weren’t that nice.”',
   'YOU|Neither one of us comes off great.',
   'BELL|We can make a new one. Send this and they’ll see the checks we’re still using.',
   'YOU|What are you putting on the call sheet?',
   'BELL|Send the argument and I’ll take the first two while you signal the new checks. You can name the play.',
   ['Send the argument','Install Dead Air. Bell opens two snaps while you relay the new checks.'],
   ['Record a clean take','Keep the opening series. Earn Dead Air with two passing first downs this week.']]);
  if(y===1&&w===13&&a.raw!=null)return show('KeyRadioOffer',[
   'Forwarding address','WBRK  /  The last regular-season weekend',0,
   'JUNE|'+(a.job?'Bell took the job. His daughter wants to know if a coach is allowed up here.':'Bell didn’t get it. He asked for the equipment kid’s number. They’re starting a Saturday clinic.'),
   'YOU|'+(a.raw?'They heard the argument?':'I must have done that take twenty times.'),
   'JUNE|'+(a.raw?'They played it twice. He brought the chair in to show them how he taught you.':'He said you were trying so hard to make him look good you forgot to look at him.'),
   'YOU|Tell her I’ve got a spare key.']);
  if(y===2&&w===1)return show('KeyLenSpring',[
   'A second lock',team+'  /  First Monday in pads',2,
   'LEN|'+(c.tape96?.plan?.captain?'That transfer bought me a year of starts. My brother cut the tape down to a minute.':'I stayed. Finally got my own huddle. One year of starts, one phone call.'),
   'YOU|Is that a visitor badge?',
   'LEN|Until Friday. You told me the guy ahead of you made a key. I don’t want a key. I want a throw on Sunday.',
   'YOU|'+(c.tape96?.back?'I put my name on your tape.':'I kept your film in the building once.'),
   'LEN|Then put me on yours. One pass or tell me to take the job in the other league.',
   ['Ask for a real series','Len throws the opener this week. His result counts. Learn his crossing play.'],
   ['Tell him to take the start elsewhere','Keep every snap. Len leaves with his own team.']]);
  if(y===2&&w===2&&a.len!=null)return show('KeyRadioLen',[
   'The box score','WBRK  /  Out-of-town scores',0,
   'JUNE|'+(a.len?(a.throw?.caught?'Len’s first pro completion. '+a.throw.gain+' yards. His brother wants the audio.':a.throw?.pick?'He got picked. His brother wants the audio anyway.':a.throw?'Incomplete. His brother says to send it anyway.':'He never got the throw. He asked you to call.'):'Len started in the other league. His brother sent a two-hour file.'),
   'YOU|Keep the part before the snap.',
   'JUNE|What’s on it?',
   'YOU|Him telling ten people what to do.']);
  if(y===2&&w===7)return show('KeyRadioSeven',[
   'Local blackouts','Press level  /  Midseason',0,
   'JUNE|They’ll pay for a second broadcast truck if I give them the bench microphone. They want to hear the calls coming in.',
   'YOU|'+(a.raw?'I let one argument out of that room. I still think about it.':'Bell never trusted a live wire.'),
   'JUNE|Sol can reach the whole valley with that truck. I told him I’d ask you.',
   'YOU|Delay it until the game is over?',
   'JUNE|I asked. They want it live.',
   ['Keep the bench private','Keep your full sheet. June has to find another feed.'],
   ['Give June the channel','Sit your signature calls for one game. Sol gets the second truck.']]);
  if(y===2&&w===13&&a.truck!=null)return show('KeyRadioLast',[
   'Station identification','WBRK  /  7:59 PM',0,
   'JUNE|'+(a.truck?'We put the truck on the ridge. Sol says the mill got every word.':'Sol ran a cable from the old scoreboard. Mom’s shift got the second half.'),
   'YOU|'+(a.len?'I heard Len on the pregame.':'Len sent a ticket. I can’t make it.'),
   'JUNE|You can call him. I’ve got a minute before station ID.',
   'YOU|Who’s doing it?',
   'JUNE|Bell’s kid. She’s written it on her hand.',
   'YOU|Tell her she’s sitting on my helmet.',
   'JUNE|Tell her yourself. You’re on.']);
  return false
 }
 function choose(s,k,i){
  const c=s.career;
  if(k==='KeyCoachCamp'&&!c.key105)c.key105={short:i===0,reps:[],seed:Math.floor(Math.random()*1e8),club:s.id};
  const a=c.key105;
  if(!a||i==null)return;
  if(k==='KeyRadioRoom'){a.share=i===0;if(a.share)a.mic=true}
  if(k==='KeyCoachWinter'){a.raw=i===0;if(a.raw)a.deep=true}
  if(k==='KeyLenSpring')a.len=i===0;
  if(k==='KeyRadioSeven')a.truck=i===1
 }
 function camp(){
  const s=season;
  if(!pending(s)||episode||cinema||S.drill96)return;
  const c=s.career,a=c.key105;
  match=null;hideTempo();cancelPass();resetPad();
  const plays=['cover1','cover3','cover2'].map((cov,i)=>{
   const play=makePlay(a.seed+139*i,cov,null,true,[calls[a.short?0:1],CON[a.short?1:5],CON[a.short?4:7]][i]);
   play.down=3;play.ytg=(a.short?[4,5,6]:[7,9,11])[i];play.goal=37;applyQB96(play,c);return play
  });
  const team=cities[s.id],practice={name:'Scout Team',code:'DEF',color:'#162a42'};
  S={drill96:{camp:true,slot:qbSlot,hits:hits(a),teams:[team,practice]},n:3,i:a.reps.length,ph:'idle',scores:[],plays};
  show('game');fit();
  people.forEach(g=>g.userData.paint());startSnap()
 }
 function prepare(s){
  // Existing pro saves join on the next open week, never during a drive.
  const c=s.career;
  if(!club(c)||c.key105||s.live||c.year===1&&!s.week||!fixture(s))return;
  c.key105={short:true,club:s.id,reps:[],legacy:true,start:true,installed:true};
  saveSeason()
 }
 function reserve(){
  const d=S.drill96;if(!d?.camp||d.slot!==qbSlot)return;
  const a=season.career.key105;
  if(a.reps.length===S.i){
   // Log the snap first. Reloading an abandoned attempt cannot reroll it.
   a.reps.push({ok:false,note:'Left play'});saveSeason()
  }
 }
 function defer(){
  if(!pending(season)||episode||cinema||S.drill96)return;
  const a=season.career.key105;a.pass=true;
  while(a.reps.length<3)a.reps.push({ok:false,note:'Passed'});
  a.start=hits(a)>=need(season.career);saveSeason();careerHub()
 }
 function result(){
  if(S.ph==='res'||S.review)return;
  const d=S.drill96,c=season.career,a=c.key105;
  if(d.slot!==qbSlot||!a)return;
  reserve();
  const q=S.th,run=S.qbRun||S.run,catchOK=q&&!run&&S.out?.kind==='comp',f=S.F;
  const yds=Math.min(S.P.goal,Math.floor(-(f?.spotZ??f?.runner?.z??0)+.0001));
  const legal=!S.flag&&!S.sackT&&!f?.changed&&!f?.recovery?.lost;
  const ok=!!(legal&&yds>=S.P.ytg&&(a.short?catchOK&&q.t<=2.4:catchOK||run));
  const note=S.flag?'Flag':S.sackT?'Sack':!legal?'Turnover':S.out?.kind==='int'?'Intercepted':a.short&&run?'Pass required':!catchOK&&!run?'Incomplete':a.short&&q.t>2.4?'Late release':yds+' yd';
  a.reps[S.i]={ok,note};d.hits=hits(a);a.start=d.hits>=need(c);
  if(a.start)a.installed=true;
  saveSeason();S.ph='res';ui();$('#ban').style.display='none';
  const end=S.i===2,box=$('#res');box.hidden=false;
  box.innerHTML='<small>CAMP · '+(S.i+1)+'/3 · '+d.hits+' converted · need '+need(c)+'</small><h3>'+(ok?'First down':'Missed')+' · '+note+'</h3><p>'+(end?a.start?'You start. Your call is on the sheet.':'Bell opens. You take over after two snaps.':a.short?'Read the inside defender. Throw by 2.40s.':'Look past the sticks. A scramble counts.')+'</p><button class="btn" id="bNext">'+(end?'Meet coach':'Next rep')+'</button>';
  $('#bNext').onclick=Tape96.advance
 }
 function opening(s){
  const c=s.career,a=c.key105;
  if(!a||!club(c))return '';
  if(c.year===2)return s.week===1&&a.len?'Len':'';
  return (!s.week&&!a.start||s.week===2&&a.share||s.week===12&&a.raw)?'Bell':''
 }
 function packageFor(s){
  const c=s.career,a=c?.key105;if(!a||c.level!=='pro'||c.year===2&&s.week===7&&a.truck)return [];
  return [a.installed&&calls[a.short?0:1],a.mic&&calls[2],a.deep&&calls[3],a.len&&{n:'Eleven Seconds',R:{X:['dig',13],H:['drag',3],Y:['cross',9],Z:['go',27],R:['angle']}}].filter(Boolean)
 }
 const homeCalls=[
  {n:'Porch Light',R:{X:['curl',9],H:['flat'],Y:['drag',4],Z:['post',16],R:['angle']}},
  {n:'Night Shift',R:{X:['go',26],H:['dig',13],Y:['corner',12],Z:['hitch',6],R:['flat']}}
 ];
 function half(m){
  if(!m.season||season?.career?.level!=='prep'||season.week!==0)return '';
  const q=m.box[0][21]||{},card=m.half105;
  const line=q.lost?'I heard you say “my fault” and then you went quiet.':m.score[0]<m.score[1]?'You’re down '+(m.score[1]-m.score[0])+'. I know how loud that bus gets on a loss.':q.cmp?'You’ve hit '+q.cmp+' of '+q.att+'. I can hear you calling the plays all the way up here.':'They’ve got my headset plugged into the visitors’ band.';
  return `<section id="wireHalf105" aria-live="polite"><small>WBRK &nbsp; / &nbsp; Folded note from June</small>
  <p>${card?'Coach copied '+homeCalls[card.id].n+' onto your wristband. It’s first on the sheet. The call is yours.':line+' Found Dad’s play in my coat. Mine’s on the back. Coach will put one in for the second half. Which side up?'}</p>
  ${card?'':'<button onclick="Key105.pick(0)">Dad · Porch Light — curl to flat</button> <button onclick="Key105.pick(1)">June · Night Shift — corner over hitch</button>'}</section>`
 }
 function pick(id){
  const m=match;
  if(!m?.breakDue||!half(m)||!homeCalls[id]||m.half105||!$('#wireHalf105'))return;
  m.half105={id,tries:0,firsts:0};checkpoint();$('#wireHalf105').outerHTML=half(m)
 }
 // One slot for a family call. The week-three commitment, not a target
 // count on this specific play, decides whether it survives senior night.
 const family110=[
  {n:'Switchback',R:{X:['go',24],H:['cross',11],Y:['drag',3],Z:['post',16],R:['flat']}},
  {n:'After Hours',R:{X:['out',6],H:['hitch',5],Y:['seam',23],Z:['go',23],R:['angle']}}
 ];
 function familyCall(s){
  const c=s.career,n=c.serial?.route110;
  if(!n)return;
  if(c.level==='pro'&&n.graded&&c.year>=1&&
   (c.year===1&&s.week===10||n.sunday?.chains&&!n.sunday.lost&&(c.year>1||s.week>10)))return family110[n.id];
  if(c.level==='prep'&&(s.week===2||s.week===3&&n.ok)||c.level==='college'&&n.ok&&c.signal95?.term===1&&s.week===0)return family110[n.id]
 }
 function record(m,gain,ret){
  if(m.season&&season?.career&&(season.career.level==='prep'&&season.week===2||season.career.level==='pro'&&season.career.year===1&&season.week===10)&&!m.side&&!m.conversion&&!S.annulled&&S.P.C.n===familyCall(season)?.n){
   const a=m.route110??={uses:0,chains:0};a.uses++;if(ret)a.lost=true;else if(gain>=m.need)a.chains++
  }
  const note=m.half105;
  if(note&&m.side===0&&!m.conversion&&!S.annulled&&S.P.C.n===homeCalls[note.id].n){
   note.tries++;if(!ret&&gain>=m.need)note.firsts++;
   if(ret)note.lost=true
  }
 }
 function echo(c,k,page){
  const n=c.home105;if(!n||!page)return;
  const name=homeCalls[n.id].n;
  if(k==='H1')page.splice(4,0,'JUNE|'+(!n.tries?'I spent two quarters waiting for '+name+'. Coach said the safety never moved.':n.lost?'I almost said “sorry” on air when we lost it on '+name+'.':n.firsts?'They moved the chains on '+name+'. I wrote the time on my hand.':'We didn’t get a first on '+name+'. I saved it anyway.'));
  if(k==='H3')page.splice(3,0,'JUNE|'+(n.id?'They put Night Shift on the senior shirts. Coach still thinks you drew it.':'Dad called the station. He heard you kept Porch Light on the sheet. He asked if you still run it to the short side.'));
  if(k==='P1-0')page.splice(5,0,'YOU|I kept a folded piece of paper too. '+name+'. It’s going on the wristband Sunday.')
 }
 function book(m){
  const base=m.teams[0].book;
  if(!m.season||!season?.career)return base;
  const c=season.career,add=c.freq106&&c.year>=3?[...Frequency106.plays(season),...packageFor(season)]:packageFor(season);
  const note=m.half105||c.home105;
  if(note&&homeCalls[note.id]&&!(c.year===2&&c.level==='pro'&&season.week===7&&c.key105?.truck))add.push(homeCalls[note.id]);
  const family=familyCall(season);if(family)add.unshift(family);
  const book=add.length?[...add,...base]:base;
  return typeof Road112==="undefined"?book:Road112.book(season,m,book)
 }
 function snaps(){
  const m=match,who=opening(season);
  if(!who||m.keyOpened||m.side||m.kick||m.td||m.over||m.breakDue||m.plays[0]||m.d!==1||m.t<(who==='Len'?10:16))return;
  m.keyOpened=true;
  if(who==='Len'){
   // Reserve snap follows the same statistical model as sideline possessions.
   const r=Math.random(),pick=r<.037,caught=r>=.39,gain=caught?Math.min(m.y,Math.round(Math.random()**1.8*25)):0;
   m.len105={gain,caught,pick};
   countSeries(m,gain,pick);playOutcome(gain,6,'Len · '+(pick?'Intercepted':caught?'Complete for '+gain+' yd':'Incomplete'),pick,m.y,false)
  }else for(let i=0;i<2&&!m.side&&!m.td&&!m.kick&&!m.breakDue&&!m.over;i++){
   const gain=Math.min(m.y,Math.floor(Math.random()*10)-1);
   stat(m.box[0],2,'carries');stat(m.box[0],2,'rush',gain);
   if(gain===m.y)stat(m.box[0],2,'rtd');
   countSeries(m,gain,false);playOutcome(gain,6,'Bell · handoff '+gain+' yd',false,null,false)
  }
  logPlay('Coach sends you in')
 }
 function grade(s,row,r,g){
  const c=s.career,a=c.key105;
  if(c.level==='prep'&&!s.week&&g.half105)c.home105={...g.half105};
  if(!a||!club(c))return;
  if(g.len105)a.throw=g.len105;
  if(c.year===1&&s.week===2)a.opened=!!g.keyOpened;
  if(c.year!==1)return;
  if(!s.week)a.debut={att:row.att,cmp:row.cmp};
  if(r.chains105>=2)a.installed=true;
  if(s.week===2&&r.third105)a.mic=true;
  if(s.week===12){a.deep||=r.chains105>=2;a.job=!!(a.mic||a.deep&&r.chains105>=2)}
 }
 function role(s){
  const c=s.career;
  if(!c.key105||!club(c))return '';
  if(pending(s))return 'Competing for QB1';
  return opening(s)?opening(s)+' opens · QB rotation':c.trust>=80?'Captain':'Starting QB'
 }
 function card(s){
  const c=s.career,a=c.key105;if(!a||!club(c))return '';
  const w=s.week,coach=opening(s),pkg=packageFor(s);
  const progress=s.live?.box?.[0]?.[21];
  if(pending(s))return '<h2>Rookie camp</h2><p>'+hits(a)+' of '+need(c)+' conversions · '+(3-a.reps.length)+' snaps left. '+(a.short?'Throw by 2.40s and move the chains.':'Move the chains by pass or scramble.')+' A snap counts when it starts. No XP for camp.</p><button class="btn" onclick="Key105.camp()">Take the field →</button> <button class="btn sm alt" onclick="Key105.defer()">'+(hits(a)>=need(c)?'Finish early':'Skip to rotation')+'</button>';
  const task=c.year===1&&w===2&&!a.mic?'One third-down conversion by air this week earns Open Mic.':c.year===1&&w===12&&!a.deep?'Two passing first downs earn Dead Air this week.':!a.installed&&c.year===1?'Two passing first downs in one game earn your original call.':'';
  return '<p class="film104">'+(coach?(s.live?.keyOpened?coach+' opened. ':coach==='Len'?'Len opens if 10s remain. ':'Bell opens for two snaps if 16s remain. '):'')+(a.truck&&c.year===2&&w===7?'Live mic · signature calls rested this week':pkg.length?'Your calls · '+pkg.map(p=>p.n).join(' / '):'Base playbook')+'</p>'+(task?'<p>'+task+(progress?' Passing first downs · '+(progress.chains105||0):'')+'</p>':'')
 }
 return {half,pick,record,echo,prepare,cue,choose,pending,camp,reserve,defer,result,role,book,card,snaps,grade}
})();
