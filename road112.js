// The second side of June's tape. An invitation, one live decision and the actual result.
const Road112=(()=>{
 const tapes=[["The missing eleven","JUNE","Eli’s mom bought a copy of Friday’s broadcast. She wanted to hear his name. He snapped you the ball all night. I never said it once.","I got it. You can hear Eli setting the protection, clear as a bell. His mom took the long way home so she could hear it twice.","I called Eli’s mom. She said to leave in the part where he goes over to pick you up. I didn’t even see him do it."],["The spare key","MICAH","My locker still has my brother’s name on it. At practice they call me by his number. Let me give you a call he never made.","They were still calling it my brother’s play. Then you made them run it back and look at the footwork. I saw that.","I kept the key. I’m going in early. You can sleep in if you want. But I could use somebody to throw."],["Second string","LEN","You ever notice how they cut me out of the practice tape? I’m the one who found that hole behind the backer. Tell them where you got it.","My dad saw it on the broadcast. He called to tell me you finally learned to throw it. I said, who do you think taught him?","I saw you look at the bench. I was hoping you’d miss. Then you did. I didn’t think it would feel that bad."],["The reference","MICAH","The scouts asked me for a reference. On you. They didn’t ask about the arm. They asked what you do when the first read’s gone.","I told them about the play. Then I told them you came back on Monday and threw it to the other side, just to see.","I told them about the miss. I told them I’d still get in a huddle with you. They seemed surprised I could mean both."],["Bell’s pencil","BELL","There’s a crease in that call sheet. That’s where I used to fold it so the kid behind me couldn’t see. Here. Take the whole thing.","I stood up when you hit it. Forgot for a second whose job you were taking.","That call got me benched in October. They put me back in by Christmas. Come sit down. I’ll show you the part I got wrong."],["Open frequency","JUNE","They want me to make a show about you. They sent a script. It says you carried every team you ever played on. I sent it back.","I’ve got the play. Now I want the guy who drew it. You think he’d pick up if I called?","The producer wants me to cut that series. It’s the only time you can hear all eleven guys talking to each other."],["The other huddle","LEN","I know the call. You know I know it. Half my defense thinks you’re too proud to change it. I put lunch on the other half.","I watched your guy break before you threw. I knew exactly where it was going. For a second I was standing on the wrong sideline again.","You know the worst part? I still mouth the protection when I watch you line up. I have to stop myself."]];
 const names=[['Roll Call','High Wire'],['Spare Key','Back Stair'],['Scout Team','Borrowed Time'],['Reference','Office Hours'],['Fold Line','Carbon Copy'],['Open Line','Long Distance'],['Old Habit','Lunch Money']];
 const sets=[
  [['curl',9],['flat'],['drag',3],['dig',12],['angle']],
  [['go',24],['seam',21],['cross',11],['post',15],['flat']],
  [['dig',12],['stick',6],['seam',18],['hitch',6],['angle']],
  [['post',14],['corner',12],['drag',3],['go',24],['flat']],
  [['slant',5],['flat'],['cross',10],['curl',11],['angle']],
  [['go',24],['dig',14],['corner',12],['post',13],['flat']],
  [['hitch',6],['cross',9],['stick',6],['dig',11],['angle']],
  [['post',16],['drag',4],['seam',23],['go',24],['flat']]
 ];
 const chapters=['Four Fridays','A place in the room','The other quarterback','The last fall','First Sundays','Who gets the credit','Opposite sidelines'];
 const reads=['Curl or flat','Seam over the cross','Stick or angle','Corner over drag','Slant or flat','Dig behind the safety','Hitch or cross','Post or seam'];
 const goals=['Move the chains by air','Complete a pass for 6+ yards','Hit the quick read in 2.5s','Complete to H, Y or R','Convert a first down by air','Complete a pass for 10+ yards','Move the chains by air'];
 const answers=[["JUNE|Let me put Eli on the air. Or I can keep his name off the tape. He told me to ask you.","YOU|Put him on. If the protection breaks down, give them my number.","YOU|Let him play a whole game without anybody grading him."],["MICAH|Write my name on the card and I have to explain it to the whole room tomorrow. Or we can leave it between us.","YOU|You take the front of the room. I’ll run the projector.","YOU|I’ll hand it in myself. We can keep working after practice."],["LEN|You want to tell the room who drew it? I might get a series out of this. Might be yours.","YOU|I’ll tell them. If you get a series, make it a good one.","YOU|You’ll get your shot. Today I need mine."],["MICAH|Let me send the full drive. They’ll see the missed read too. Unless you want me to cut it.","YOU|Send them the whole thing. Give them my number.","YOU|Cut it. I’m trying to get in the door."],["BELL|We can sit down with the coordinator together. Or you can walk in there like I never gave you a thing.","YOU|Walk in with me. I want them to hear you say it.","YOU|I want that room to myself for five minutes."],["JUNE|I booked the guys for Sunday. You can give them your time or come on alone. The producer wants an answer.","YOU|Give them the hour. Send me the tape.","YOU|I’ll do it alone. There are things I need to say."],["LEN|When this is over, let’s do one interview together. Unless you’re still afraid they’ll ask who was better.","YOU|One interview. We both get to ask a question.","YOU|You can have the cameras. I’ll see you at lunch."],["JUNE|I asked for a clean recording of your voice. They sent me a room full of people saying your name. I left them all in.","JUNE|I got the solo you kept asking for. It’s funny. You can hear every empty seat in the room.","JUNE|We never did get the perfect play. But listen. Everybody stayed until the end."]];
 const replies=[
  ['Give Eli the mic','Keep his name private'],
  ['Let Micah present','Hand it in yourself'],
  ['Give Len the credit','Protect your start'],
  ['Send the uncut drive','Send highlights'],
  ['Bring Bell inside','Meet the staff alone'],
  ['Give the line your hour','Tell your side alone'],
  ['Sit down with Len','Keep it off camera']
 ];
 const places=[0,2,2,2,3,0,2],keys112=['H0','SignalMicahFilm2','SignalLenVote96','SignalMicahFilm3','KeyBellWinter','P1-10','SignalLenLast96'];
 function choice(c,id){return c.answers112?.[id]?.side}
 function invitation(){
  const s=season,c=s.career,id=stage(c);
  if(!fixture(s)||s.live||episode||cinema||choice(c,id)!=null||Object.values(c.tapes112||{}).some(e=>e.id===id))return;
  const t=tapes[id],last=Object.values(c.tapes112||{}).at(-1);
  const context=last?(last.ok?'You kept ':'You lost ')+last.name+' · '+describe(last):chapters[id];
  runEpisode('Dial112'+id,[t[0],context,places[id],t[1]+'|'+t[2],answers[id][0],
   ...replies[id].map((v,i)=>[v,names[id][i]+' · '+(i?'One chance. Earn +3 trust on success.':id===2?'Len opens for two snaps if time allows.':'Share credit. Retry in a later game if you miss.')])],context)
 }
 function decide(s,k,side){
  const c=s.career,id=stage(c);
  if(k!=='Dial112'+id||choice(c,id)!=null||![0,1].includes(side))return;
  (c.answers112??={})[id]={side,week:s.week,year:c.year};
  if(!side)serial(c).bond++;
  saveSeason();
 }
 function response(s,k,side){
  const id=stage(s.career);
  runEpisode('Reply112'+id,[names[id][side],chapters[id],places[id],answers[id][side+1]],'');
 }
 function lastWord(c){
  const picks=Object.values(c.answers112||{}),clips=Object.values(c.tapes112||{});
  if(!picks.length)return '';
  return answers[7][!clips.some(e=>e.ok)?2:picks.filter(e=>!e.side).length*2>=picks.length?0:1]
 }
 function contract(c,id){
  const j=choice(c,id),film=Object.values(c.tapes112||{}).filter(e=>e.id===id);
  return {j,film,earned:film.some(e=>e.ok),limit:j===1?1:2}
 }
 function opportunity(s){
  const c=s.career,id=stage(c),{j,film,earned,limit}=contract(c,id);
  if(!fixture(s)||s.live||j!=null||film.length)return '';
  return '<button class="btn alt" onclick="Road112.invitation()">Answer '+tapes[id][1].toLowerCase().replace(/^./,v=>v.toUpperCase())+' →</button>'
 }
 function tell(s){
  const id=stage(s.career),{j,film,earned,limit}=contract(s.career,id),used=s.live?.spot112;
  if(used)return describe(used)+' · '+(used.ok?'Earned':'Missed');
  if(earned)return 'On your wristband · '+film.find(e=>e.ok).name+' carries into the next chapter.';
  if(film.length>=limit)return 'The window closed. Your next chapter brings a new call.';
  return (j==null?names[id].join(' or '):names[id][j])+' · '+goals[id]+'. A touchdown counts. '+(j==null?'Answer before kickoff to choose the stakes, or decide in the huddle.':(limit-film.length)+' game'+(limit-film.length===1?'':'s')+' with an attempt left.')
 }

 const stage=c=>c.level==='prep'?0:c.level==='college'?clamp(c.signal95?.term||1,1,3):Math.min(6,3+(c.year||1));
 const key=s=>[stage(s.career),s.career.year,s.week].join('-');
 function calls(id){
  return names[id].map((n,j)=>{
   const ix=(id*2+j)%sets.length;
   return {n,R:Object.fromEntries(sets[ix].map((r,k)=>['XHYZR'[k],r.slice()])),read112:reads[ix],tape112:j}
  })
 }
 // A missed call stays on film. In the next chapter, the player can
 // reclaim it on a money down. One live attempt per chapter.
 function second(s){
  const c=s.career,id=stage(c),all=Object.values(c.tapes112||{});
  if(all.some(a=>a.back===id))return;
  return all.reverse().find(a=>a.id<id&&!a.ok&&a.back==null&&!all.some(b=>b.ok&&b.name===a.name))
 }
 function record(m,gain,turn){
  if(!m.season||m.side||m.conversion||!season?.career||S.annulled||!S.P?.C||S.drill96)return;
  const id=stage(season.career),j=names[id].indexOf(S.P.C.n);
  const snap={play:S.P.C.n,down:m.d,need:m.need,q:m.q,gain:Math.trunc(gain),turn:!!turn,
   sack:!!S.sackT,pass:!S.qbRun&&!S.run&&!S.P.C.run&&S.out?.kind==='comp',
   target:S.th?.i,td:!turn&&gain>=m.y};
  if(!m.moment112||turn||snap.td||snap.down>=3&&!m.moment112.td)m.moment112=snap;
  if(j<0){
   const old=m.d>=3&&!m.return112&&second(season);
   if(old&&snap.play===old.name)m.return112={...snap,id:old.id,j:old.j,name:old.name,back:id,key:key(season)+'-return',ok:!turn&&snap.pass&&(gain>=snap.need||snap.td)};
   return
  }
  if(m.spot112)return;
  const agreement=contract(season.career,id);
  if(agreement.earned||agreement.film.length>=agreement.limit)return;
  const ok=!turn&&snap.pass&&(snap.td||[gain>=m.need,gain>=6,S.th?.t<=2.5,[1,2,3].includes(S.th?.i),gain>=m.need,gain>=10,gain>=m.need][id]);
  m.spot112={...snap,id,j,ok,name:names[id][j],key:key(season)}
 }
 function grade(s,g,row){
  const c=s.career,a=g.spot112;
  if(g.moment112)row.moment112=g.moment112;
  const back=g.return112;
  if(back&&back.key===key(s)+'-return'&&second(s)?.name===back.name){
   row.return112={...back};c.tapes112[back.key]=row.return112
  }
  if(!a||a.key!==key(s)||a.id!==stage(c))return;
  const tape=c.tapes112??={};
  if(tape[a.key])return;
  row.spot112=tape[a.key]={...a};
  if(a.ok&&choice(c,a.id)===1)c.trust=Math.min(100,c.trust+3);
 }
 function book(s,m,book){
  if(!s?.career||!m.season||m.conversion||m.side||S?.drill96)return book;
  const id=stage(s.career),choices=calls(id);
  const rights=Object.values(s.career.tapes112||{}).filter(a=>a.ok);
  const {j,earned,film,limit}=contract(s.career,id);
  if(earned||film.length>=limit)choices.length=0;
  else if(j!=null)choices.splice(1-j,1);
  if(m.spot112)choices.splice(0,choices.length,...(m.spot112.ok?[calls(id)[m.spot112.j]]:[]));
  const old=m.d>=3&&!m.return112&&second(s);
  if(old)choices.unshift(calls(old.id)[old.j]);
  const keep=rights.map(a=>calls(a.id)[a.j]);
  const out=book.slice();
  // Keep team and story signatures in their original slots. The featured calls
  // sit in the first tray and remain available to the same audible menu.
  out.splice(Math.min(2,out.length),0,...choices);
  for(const call of keep)if(!out.some(p=>p.n===call.n))out.push(call);
  return typeof Room115==='undefined'?out:Room115.book(s,m,out)
 }
 function describe(a){
  if(!a)return '';
  const end=a.turn?'turnover':a.sack?'sack':a.td?'touchdown':a.pass? a.gain+' yards'+(a.gain>=a.need?' · first down':' · short'):a.gain?a.gain+' yards':'no gain';
  return 'Q'+a.q+' · '+ord(a.down)+' & '+a.need+' · '+a.play+' · '+end
 }
 function bench(m){
  if(!qbOnly()||!m.season||m.side||m.conversion||m.kick||m.td||m.over)return '';
  const id=stage(season.career),[title,speaker]=tapes[id],a=m.spot112;
  const {j,earned,film,limit}=contract(season.career,id);
  const old=m.d>=3&&!m.return112&&second(season);
  const progress=Persona114.progress(season.career,m);
  const room=Room115.huddle(season,m);
  const strip=line=>line||progress?'<div class="bench112">'+[line,progress].filter(Boolean).join(' · ')+'</div>':'';
  if(old)return strip(tapes[old.id][1]+' / '+old.name+' · Convert by air to win it back. One attempt this chapter.');
  if(room&&m.d===3)return strip(room);
  if(earned||film.length>=limit||a){
   const line=Persona114.huddle(season.career,m);
   if(room||line||earned||film.length>=limit)return strip(room||line)
  }
  const tell=a?describe(a)+(a.ok?' · Added to your career playbook':' · '+a.name+' rests until next game'):
   speaker+' / '+(j==null?names[id].join(' or '):names[id][j])+' · First try · '+goals[id]+'';
  return strip(tell)
 }
 let voice=null,owner=null;
 function stop(){voice?.stop();voice=null;owner=null}
 function listen(i,n,button){
  const again=owner===button&&voice?.busy();if(owner)owner.textContent='▶ Listen';
  stop();if(again)return;
  if(!voiceEnabled110()){settings.narrate110=true;if(!Number(settings.dialog110??85))settings.dialog110=80;saveSettings()}
  const t=tapes[i];voice=dialogueTrack('phone112');owner=button;
  button.textContent='■ Stop';voice.play(t[1],t[n]);
  const done=()=>{if(owner!==button)return;if(!button.isConnected){stop();return}if(!voice.busy()){button.textContent='▶ Listen';stop();return}setTimeout(done,120)};setTimeout(done,140)
 }
 function note(id,n){
  const t=tapes[id];
  return '<small>'+t[1]+' &nbsp; / &nbsp; '+t[0]+'</small> <button class="listen112" onclick="Road112.listen('+id+','+n+',this)">▶ Listen</button><p>“'+t[n]+'”</p>'
 }
 function tab(i){
  stop();const root=$('#room112');if(!root)return;
  root.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.room)===i));
  root.querySelectorAll('[data-pane]').forEach(b=>b.hidden=Number(b.dataset.pane)!==i);
  window.scrollTo(0,0)
 }
 function show(s,role,headline,next,history){
  const c=s.career,id=stage(c),last=c.log[0],b=serial(c),g=fixture(s),team=careerClub(s.id),ready=!g&&s.week===s.weeks.length&&c.level!=='pro';
  const a=last?.spot112,rec=Object.values(c.tapes112||{}),rights=[...new Set(rec.filter(x=>x.ok).map(x=>x.name))];
  const step=c.level==='prep'?'FRIDAY '+Math.min(s.week+1,4)+' / 4':c.level==='college'?'COLLEGE  ·  YEAR '+id:'PRO  ·  YEAR '+c.year;
  const task=b.task,first=!rec.some(r=>r.id===id),t=tapes[id];

  const label=ready?c.level==='prep'?'Signing day':Signal95.next(s)?'Next season':'Draft night':headline;
  const lastFilm=last?'<aside class="last112"><small>LAST GAME &nbsp; / &nbsp; '+careerClub(last.o,last.level||'pro').city+'</small><h3>'+(last.won?'W':'L')+' '+last.score+'–'+last.against+' &nbsp; · &nbsp; '+last.cmp+'/'+last.att+' &nbsp; '+last.pass+' YD &nbsp; '+last.td+' TD &nbsp; '+last.lost+' INT</h3><p>'+describe(a||last.moment112)+'</p><b>+'+last.xp+' XP</b> &nbsp; '+(last.goal?'Coach goal met':'Goal missed')+'</aside>':'';
  const ledger=rec.slice().reverse().map(e=>'<article class="tape112">'+note(e.id,e.ok?3:4)+'<b>'+describe(e)+'</b></article>').join('');
  const stageNote=id===0?'Your four games decide who offers a scholarship.':id<4?'Finish first for the conference title. The scouts keep all three seasons.':id===4?'Earn the start over Bell. Coach trust shapes your offseason options.':id===5?'Keep the job. What you put on tape follows you into year three.':'Watch Len’s series. Your answer comes on the next possession.';
  const path=pathBoard();
  const {j,film,earned}=contract(c,id);
  const recent=film.at(-1);
  const old=second(s),back=last?.return112;
  const current=back?.back===id?note(back.id,back.ok?3:4)+'<b>'+describe(back)+(back.ok?' · Reclaimed':' · Missed')+'</b>':
   recent&&recent.key===a?.key?note(id,recent.ok?3:4):
   !recent&&j==null?note(id,2):
   '<small>'+t[1]+' / '+t[0]+'</small><p>“'+(j!=null?answers[id][j+1].split('|')[1]:t[2])+'”</p>';
  const pick=j==null?'':'<p><b>Your answer · '+replies[id][j]+'</b> / '+names[id][j]+'</p>';

  const options=names[id].flatMap((n,i)=>j!=null&&j!==i?[]:['<strong>'+n+'</strong> · '+calls(id)[i].read112]).join(' &nbsp; / &nbsp; ');
  const tabs=['Game day',id===0?'Recruiting':id<4?'Draft & awards':'League','Develop · '+c.xp+' XP','Story & film','My QB'];
  return `<div id="room112" style="--club:${team.color}">
  <div class="ident112"><div><small>SLOT 0${qbSlot} &nbsp; / &nbsp; ${step} &nbsp; · &nbsp; ${teamName(team)}</small><h2>#${c.num} ${c.name}</h2></div>
  <div><strong id="ovr112">${Signal95.overall(c)} OVR</strong> · ${Persona114.tag(c)}<br>${role} · Trust ${c.trust}</div></div>
  <nav>${tabs.map((x,i)=>'<button data-room="'+i+'" aria-pressed="'+(!i)+'" onclick="Road112.tab('+i+')">'+x+'</button>').join('')}</nav>
  <div data-pane="0">
   <section class="poster112"><canvas id="still112" aria-hidden="true"></canvas>
    <div><small>${chapters[id]} &nbsp; / &nbsp; ${g?weatherLabel(s.live?.conditions||scheduleWeather(s)):chapter(c)}</small>
    <h2>${label}</h2>
    ${g&&task?'<p><b>'+task.caption+'</b> · '+storyGoals[task.test]+'<br>+'+task.risk+' trust for success · −'+Math.ceil(task.risk*.6)+' on a miss</p>':''}
    ${g?'<p>Coach · '+careerGoal(s.week)+' (+25 XP)</p>':''}
    ${next} ${Persona114.prompt(s)}
    <small>${saveOK?'Saved locally':'Storage unavailable · progress unsaved'}</small></div>
   </section>
   ${ready?path:''}
   <div class="storyGrid112"><article class="tape112">${current}${pick}${opportunity(s)}
   ${g?'<p>'+(earned?'':options)+'</p><p>'+tell(s)+'</p>':''}
   ${g&&old&&!s.live?.return112?'<p><b>Second chance · '+old.name+'</b><br>'+tapes[old.id][1]+' kept the tape from '+chapters[old.id]+'. Convert a third or fourth down by air with that call to earn it back. One attempt this chapter.</p>':''}
   ${a?'<b>'+describe(a)+' · '+(a.ok?'Kept':'Missed')+'</b>':''}</article>
   <div>${lastFilm}${Persona114.response(last)}<p>${stageNote}</p>${Frequency106.card(s)}${!Key105.pending(s)?Key105.card(s):''}</div></div>
   ${g?Room115.reactions(s):''}
   ${Wire104.inbox(s)}
  </div>
  <div data-pane="1" hidden>${ready?'<button class="btn" onclick="Road112.tab(0)">'+label+' →</button>':path}${Recruiting.record(c)}${history[0]}</div>
  <div data-pane="2" hidden>${Signal95.lab(s)}</div>
  <div data-pane="3" hidden><h2>Your call sheet</h2><p>${rights.join(' · ')||'No permanent calls yet.'}</p>${Wire104.desk(s)}${ledger}${storyCard(s)}</div>
  <div data-pane="4" hidden><h2>${buildsQB[c.style]} &nbsp; / &nbsp; ${c.rings} titles</h2><button class="btn" onclick="editAppearance()">Edit appearance</button> <button class="btn alt" onclick="careerOpen()">Save slots</button> ${Persona114.profile(c)}${history[1]}</div>
  </div>`
 }
 function still(){
  const canvas=$('#still112');if(!canvas)return;
  const c=season.career,id=stage(c),speaker=tapes[id][1];
  const k=['H0','SignalMicahFilm2','SignalLenVote96','SignalMicahFilm3','KeyBellWinter','P1-10','SignalLenLast96'][id];
  let set;
  try{
   set=filmSet(canvas,[0,2,2,2,3,0,2][id],c,'',k);
   set.draw({index:1,time:1.25,life:1.25,speaker,mood:0,voiced110:true,caption70:''},0)
  }catch(err){canvas.hidden=true;console.warn('Career portrait unavailable',err)}finally{set?.close()}
 }
 return {invitation,decide,response,lastWord,keys112,show,stop,listen,tab,still,book,bench,record,grade}
})();
