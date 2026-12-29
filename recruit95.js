// Dead Air: the recruiting desk. All durable state belongs to the QB slot.
const Recruiting=(()=>{
 const coaches=['Vega','Bell','Holt','Reyes','Kline','Ellis','Gray','Ward'];
 const pitches=[
  'There’s no aid left. Run the opening script clean and I’ll put your name on a locker.',
  'Our starter left. You’ll get the first snap, even if the first pass ends up in the band.',
  'We kept our line together. Come run play action behind five seniors.',
  'Bring your legs. The last guy won us three games on broken plays.',
  'You’ll get the opener. The student section will have your number memorized by noon.',
  'Our senior calls the first two plays. Earn the headset and they’re yours.',
  'The canyon seats forty thousand. They’ll all be calling for the other guy.',
  'I’ve sent two starters to the league. Neither of them started on opening day.'
 ];
 const name=i=>campusClubs[i][0],code=i=>campusClubs[i][2];
 const rep=i=>i===0?0:i<3?1:i<5?2:i-2;
 const badge=n=>n?'★'.repeat(n)+'☆'.repeat(5-n):'UNRATED';
 const label=f=>f.rank?'#'+f.rank+' QB':'Unranked';
 const plus=n=>n>0?'+'+n:''+n;
 // A stable fictional class. Counting peers above a grade keeps ties and reloads consistent.
 const peers=Array.from({length:1199},(_,i)=>Math.round(9+87*(1-((i+.5)/1199)**.46)));
 function evaluate(c,r){
  const tape=gradeTape(c),played=c.log.some(g=>g.level==='prep');
  const weight=[0,78,86,94,100][Math.min(4,c.log.filter(g=>g.level==='prep').length)];
  const film=Math.round(tape*weight/100);
  const score=clamp(film+r.word,0,99),rank=played?1+peers.filter(n=>n>score).length:0;
  const stars=played?[15,30,48,65,82].filter(n=>score>=n).length:0;
  return {score,rank,stars,tape,film,weight,word:r.word}
 }
 function file(c){
  return c.recruit??={word:0,mail:[],offers:[],visits:[],trail:[],seen:[],meet:{},pending:null}
 }
 function update(s,game=null){
  const c=s.career;if(c.level!=='prep')return;
  const legacy=!c.recruit&&!game&&s.week>0,r=file(c);
  if(game){
   const p=serial(c).last;
   if(p?.stage==='prep'&&p.week===game.week){
    const change=p.ok?(p.risk>=9?3:1):p.risk>=9?-2:-1;
    const old=r.word;r.word=clamp(old+change,-6,6);game.promise=r.word-old
   }
  }
  const w=game?game.week+1:s.week,f=evaluate(c,r);
  if(!r.trail.some(x=>x.w===w))r.trail.push({w,...f,delta:game?.promise||0});
  if(!w)return;
  for(let i=1;i<8;i++){
   if(r.offers.includes(i))continue;
   if(f.score>=collegeCut[i]||legacy&&f.tape>=collegeCut[i])offer(r,i,w,'film');
   else if(collegeCut[i]-f.score<=6&&!r.mail.some(x=>x.i===i)){
    r.mail.unshift({i,w,kind:'invite'})
   }
  }
  if(w===4&&!r.mail.some(x=>x.i===0))r.mail.push({i:0,w,kind:'trial'})
 }
 function offer(r,i,w,kind){
  if(r.offers.includes(i))return;
  r.offers.push(i);r.mail.unshift({i,w,kind})
 }
 function current(){
  const s=season,c=s?.career;
  if(!c||c.level!=='prep'||s.live||episode||cinema||c.recruit?.pending)return null;
  return file(c)
 }
 function terms(i){
  return (i?rep(i)+' / 5 prestige':'Walk-on')+' · '+(i===0?'Two-game trial':i<5?'Start now':'QB rotation')+' · +4 '+skillsQB[campusTracks[i][0]]
 }
 const button=(action,title,alt=false)=>'<button class="btn sm '+(alt?'alt':'')+'" onclick="Recruiting.'+action+'">'+title+'</button>';
 function visitOK(r,i,w){
  return w>0&&w<=4&&i>0&&r.visits.length<2&&!r.visits.some(v=>v.w===w||v.i===i)&&
   (r.offers.includes(i)||evaluate(season.career,r).score>=collegeCut[i]-6)
 }
 function board(){
  const s=season,c=s.career,r=file(c),w=s.week,f=evaluate(c,r),ready=w===4;
  const before=r.trail.at(-2),move=before?.rank?before.rank-f.rank:0;
  const locked=s.live||r.pending;
  const row=i=>{
   const t=careerClub(i,'college'),held=r.offers.includes(i),v=r.visits.find(v=>v.i===i);
   return `<article style="--team:${t.color}"><div><small>${t.code} / COACH ${coaches[i].toUpperCase()} · ${t.style}</small>
   <h3>${teamName(t)}</h3>${terms(i)}<br><b>${!i?'Open tryout':held?'Scholarship offered':collegeCut[i]+' points needed'}</b>
   ${v?'<p>Visited · '+(v.choice?'Film session · +2 accuracy':'Open competition · +8 trust here')+'</p>':''}</div>
   <div>${!locked&&visitOK(r,i,w)?button('visit('+i+')','Visit campus',true):''}
   ${!locked&&ready&&(held||!i)?button('review('+i+')',i?'Review offer':'Review trial'):''}</div></article>`
  };
  return `<section class="wire58"><header><small>WBRK &nbsp; / &nbsp; THE RECRUITING WIRE &nbsp; · &nbsp; FRIDAY ${w} / 4</small>
  <h2>${label(f)} <span aria-label="${f.stars} stars">${badge(f.stars)}</span></h2>
  <b>${f.score} / 99 &nbsp; · &nbsp; ${f.tape} film × ${f.weight}% ${f.word<0?'−':'+'} ${Math.abs(f.word)} promises${f.score!==f.film+f.word?' (capped)':''}${move?' · '+(move>0?'↑ ':'↓ ')+Math.abs(move)+' places':''}</b></header>
  <details><summary>How your rank works · simulated national class of 1,200 QBs</summary>
  <p>Film starts at 10 after your first game. Average yards adjusted for quarter length add up to 30, completions 20, TDs 24, wins 12 and goals 5. Each interception per game costs 11. Film caps at 99. Scouts count 78%, 86%, 94%, then 100% of that grade as the sample grows from one to four games. They round before adding promises and keep the result between 0 and 99.</p>
  <p>Keep a promise for +1 or miss for −1. High stakes (9+ trust) pay +3 or cost 2. Total adjustment is limited to ±6. Stars start at 15, 30, 48, 65 and 82. Rank is one plus the number of simulated QBs above your score.</p>
  ${r.trail.filter(a=>a.w).map(a=>'<p>Friday '+a.w+' · '+a.film+' weighted film · promise '+plus(a.delta)+' · '+a.score+' total · '+label(a)+'</p>').join('')}</details>
  <h3>${ready?'Signing day':'Recruiting mail'} &nbsp; / &nbsp; ${r.mail.filter(x=>!x.read).length} unread</h3>
  ${r.mail.map((m,j)=>`<details ontoggle="if(this.open)Recruiting.read(${j},this)"><summary>${m.read?'':'● '}${name(m.i)} · ${({invite:'Come meet us',trial:'Walk-on invitation',film:'Scholarship offer',visit:'Written offer after your visit'})[m.kind]} · Week ${m.w}</summary>
  <p>Coach ${coaches[m.i]} &nbsp; / &nbsp; ${pitches[m.i]}</p><p>${m.kind==='invite'?'Come within six points of our cutoff and meet us in person for a scholarship.':m.i?'Your scholarship is reserved through signing day.':'No scholarship. Earn your spot on the field.'} ${terms(m.i)}</p></details>`).join('')||'<p>Play your first game to put tape on a coach’s desk. Iron County always holds a walk-on trial.</p>'}
  <p>${r.visits.length} / 2 visits used · One trip per Friday. A visit can close a six-point gap. Written offers stay open even if your ranking drops.</p>
  <p>Prestige adds draft points. Rotation means the veteran takes the first two snaps until you earn the job. ${ready?'Review the terms before you sign.':'Decide after your fourth game.'}</p>
  ${[7,6,5,4,3,2,1,0].sort((a,b)=>+r.offers.includes(b)-+r.offers.includes(a)).map(row).join('')}</section>`
 }
 function read(j,el){
  const m=season?.career?.recruit?.mail[j];
  if(m&&!m.read&&el.isConnected){m.read=true;el.querySelector('summary').textContent=el.querySelector('summary').textContent.replace('● ','');saveSeason();
   el.closest('.wire58').querySelector('h3').textContent=(season.week===4?'Signing day':'Recruiting mail')+' / '+season.career.recruit.mail.filter(x=>!x.read).length+' unread'}
 }
 function visit(i){
  const r=current();if(!r||!visitOK(r,i,season.week))return;
  runEpisode('Visit'+i,['The red pencil',name(i)+' · Coach '+coaches[i]+' / Saturday, 6:05 AM',2,
   'COACH|'+pitches[i],'YOU|Dad used to mark my bad reads in red. You’ve circled the whole fourth quarter.',
   'COACH|You looked at the rush. Watch your guard. He’s pointing at the open man.',
   'YOU|Can you teach me that here? Or am I watching from the bench?',
   'COACH|'+(i<5?'You start. Even after the first mistake.':'My senior gets two snaps. A win or four completions earns you the start. Keep the promise we make today and you can start, too.'),
   'COACH|'+(r.offers.includes(i)?'That letter still stands.':'I watched the whole game, not just the clips. I’m offering you a scholarship.')+' We’ve got an hour before your bus. Field or film room?',
   ['Take reps with the ones','Sign here for +8 trust. Score a TD in the opener for 25 XP'+(i>=5?' and the starting job.':'.')],['Stay and study the tape','+2 accuracy anywhere. Here, attempt 3 passes without a turnover in the opener for 25 XP'+(i>=5?' and the starting job.':'.')]],code(i)+'   /   OFFICIAL VISIT')
 }
 function review(i){
  const r=current();if(!r||season.week!==4||!(i===0||r.offers.includes(i)))return;
  const f=evaluate(season.career,r);
  seasonPage(`<section class="wire58"><header><small>DEAD AIR &nbsp; / &nbsp; SIGNING DAY · 8:55 AM</small><h2>${name(i)}</h2>${label(f)} · ${terms(i)}</header>
  <p>“${pitches[i]}” &nbsp; — Coach ${coaches[i]}</p>
  <p>${i===0?'No aid yet. Win or complete four passes in either of your first two games to earn a scholarship and +30 XP. Miss both and you stay a walk-on.':('Scholarship guaranteed. +'+rep(i)+' draft points. '+(i>=5?'The veteran takes the first two snaps each game until you win or complete four passes in one game.':'You start from the first snap.'))}</p>
  <p>${r.meet[i]?'First team workout · +8 trust. ':''}${r.visits?.some(v=>v.i===i&&v.pencil)?(r.meet[i]?'Score a TD':'Attempt 3 passes without a turnover')+' in the opener for 25 XP'+(i>=5?' and the starting job. ':'. '):''}This decision is permanent. Your next stop is the signing table.</p>
  ${button('sign('+i+')',i?'Sign scholarship →':'Accept walk-on trial →')} <button class="btn alt sm" onclick="careerHub()">Back to offers</button></section>`)
 }
 function sign(i){
  const r=current();if(!r||season.week!==4||!(i===0||r.offers.includes(i)))return;
  const f=evaluate(season.career,r);
  r.pending={i,...f,press:f.stars===5?38:f.stars===4?17:f.stars===3?7:f.stars===2?3:1};
  saveSeason();ceremony()
 }
 function ceremony(){
  const c=season.career,r=file(c),p=r.pending,{i,press}=p;
  if(p.answer!=null)return advancePath(i);
  const visit=r.visits?.find(v=>v.i===i&&v.pencil);
  const q=!i&&press>1?'You turned down the easy road. What will you tell people if the scholarship never comes?':press>20?'Thirty-eight people just watched you sign. What can you promise them on opening day?':
   press>6?'They’re calling you the face of this class. Who gets the ball when the game is on the line?':
   press>1?'There are kids ahead of you on every list. Why should we remember your name?':
   'It’s just us and Dad’s old recorder. What do you want the people back home to hear?';
  runEpisode('Ink'+i,[i?'The letter':'No hat on the table',press+' '+(press===1?'reporter':'reporters')+' · '+badge(p.stars)+' · '+label(p)+' · '+name(i),3,
   'JUNE|'+(serial(c).bond<0?'They gave me thirty seconds. Can we get through this one without fighting?':'I saved you a seat by the mic. Dad’s listening from the truck.'),
   'YOU|'+(i?'I’m signing with '+name(i)+'. Coach '+coaches[i]+', you’ve got my word.':'I’m walking on at Iron County. There’s no check in that envelope. Just a time and a field number.'),
   'JUNE|'+(visit?(visit.choice===0?'Coach says you asked for the first team. Dad’s already drawn up your first touchdown. ':'I found Dad’s red pencil in your film notebook. He’d have liked that you stayed. '):'')+q,
   ['“I’ll win the opener.”','Win for +3 draft points or lose 2 · national headline'],
   ['“June, play the tape of our line.”','+1 bond with June · +6 coach trust']],code(i)+'   /   '+press+' PRESS')
 }
 function finish(k,choice){
  const c=season.career,r=file(c);
  if(k.startsWith('Visit')){
   const i=+k.slice(5);if(!visitOK(r,i,season.week))return;
   r.visits.push({i,w:season.week,choice,pencil:true});offer(r,i,season.week,'visit');
   if(choice===0)r.meet[i]=true;
   else c.ratings[0]=Math.min(99,c.ratings[0]+2)
  }else if(k.startsWith('Ink')&&r.pending&&r.pending.answer==null){
   r.pending.answer=choice;
   if(choice===1)serial(c).bond++
  }
 }
 function enroll(c,i){
  const r=file(c),p=r.pending;
  const visit=r.visits?.find(v=>v.i===i&&v.pencil);
  if(visit)r.pencil={field:visit.choice===0};
  r.signed=p;r.pending=null;r.starter=i<5;r.aid=i>0;
  c.trust=25+(r.meet[i]?8:0)+(p.answer===1?6:0);
  serial(c).stock+=rep(i)
 }
 function snaps(){
  const c=season.career,r=c.recruit,m=match;
  const later=c.signal95?.term>1,pact=!later&&season.week===4&&c.serial?.room77;
  if(c.level!=='college'||!r?.signed||(later?!Signal95.rotation(season):pact?!pact.share:r.starter)||m.rotation58||m.side||m.kick||m.td||m.over||m.breakDue||m.plays[0]!==0||m.t<22||m.d!==1)return;
  m.rotation58=true;
  for(let j=0;j<2&&!m.side&&!m.td&&!m.kick&&!m.breakDue&&!m.over;j++){
   const gain=Math.min(m.y,Math.floor(Math.random()*10)-1);
   stat(m.box[0],2,'carries');stat(m.box[0],2,'rush',gain);
   if(gain===m.y)stat(m.box[0],2,'rtd');
   countSeries(m,gain,false);playOutcome(gain,6,(later?'Len · handoff ':pact?'Micah · handoff ':'Senior QB · handoff ')+gain+' yd',false,null,false)
  }
  logPlay('Coach '+coaches[r.signed.i]+' sends you in')
 }
 function result(s,g){
  const c=s.career;
  if(c.level==='prep')return update(s,g);
  const r=c.recruit;if(c.level!=='college'||!r?.signed)return;
  if(g.week===0&&r.signed.answer===0){r.pressResult=g.won?3:-2;serial(c).stock+=r.pressResult}
  if(g.week===0&&r.pencil&&r.pencil.met==null){
   const met=r.pencil.met=r.pencil.field?g.td>0:g.att>=3&&!g.lost;
   if(met){
    c.xp+=25;g.xp+=25;
    if(!r.starter){r.starter=true;r.promotion=1}
   }
  }
  if(g.won||g.cmp>=4){
   if(!r.starter){r.starter=true;r.promotion=g.week+1}
   if(!r.aid&&g.week<2){r.aid=true;c.xp+=30;g.xp+=30;r.promotion=g.week+1}
  }
 }
 function follow(s){
  const c=s.career,r=c.recruit;
  if(c.level==='prep'&&r?.pending){ceremony();return true}
  if(c.level!=='college'||!r?.signed||s.live)return false;
  const i=r.signed.i,key='Coach'+s.week;
  if(serial(c).seen.includes(key))return false;
  if(s.week===1||s.week===r.promotion||s.week===2&&!r.aid){
   const headline=r.promotion===s.week?(i?'The first snap is yours':'A locker with your name'):!r.aid&&s.week===2?'Still a walk-on':'Monday film';
   runEpisode(key,[headline,name(i)+' · Coach '+coaches[i],2,
    'COACH|'+(s.week!==1?'Bring your playbook in here.':r.pressResult===3?'Saw June’s headline. You called the win. Now you have to do it again.':r.pressResult===-2?'Every station ran your guarantee over the final score. Leave the predictions to June.':'June sent me that clip of the line. They played it before warmups.'),
    ...(s.week===1&&r.pencil?[r.pencil.met?
    (r.pencil.field?'COACH|I circled that touchdown in red. You kept your word.':'COACH|No turnovers. I saved you the last page of the notebook.'):
    (r.pencil.field?'COACH|We never found the end zone. Bring the receivers in early tomorrow.':'COACH|We missed the clean tape goal. Sit with me. We’ll run it back together.')]:[]),
    'YOU|Should I get here early tomorrow?',
    'COACH|'+(r.promotion===s.week?(i?'First through the door. No more rotations. You start.':'You earned the scholarship. Call your sister before the school posts it.'):!r.aid?(s.week===1?'One more game to earn aid. Four completions or a win.':'I can’t give you the scholarship. You still have the huddle.') :r.starter?'You’re still our guy. We’ve got five more games.':'You’re still sharing snaps. Give me four completions or a win.')],code(i)+'  /  QB ROOM');
   return true
  }
  return false
 }
 function record(c){
  const r=c.recruit,p=r?.signed;if(!p)return '';
  const pencil=r.pencil?' · Visit goal '+(r.pencil.met==null?((r.pencil.field?'Score a touchdown':'3 pass attempts, no turnovers')+' in opener for 25 XP'+(!r.starter?' and QB1':'')):r.pencil.met?'earned · +25 XP':'missed'):'';
  return `<p class="tapeLine">${name(p.i)}${pencil} · ${label(p)} at signing · ${p.press} press · ${r.aid?'Scholarship':season.week<2&&c.level==='college'?'Trial · four completions or a win by game two':'Walk-on'} · ${r.starter?'Starter':'Rotation · win or complete four passes to start'} · +${rep(p.i)} draft points${p.answer===1?' · Line tribute +6 trust':r.pressResult?' · Opener '+plus(r.pressResult)+' draft points':' · Win the opener for +3 draft points or lose 2'}</p>`
 }
 return {update,board,visit,read,review,sign,finish,enroll,snaps,result,follow,record}
})();
