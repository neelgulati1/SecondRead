// Room tone. Keep the game, the archive and the live promise on the same data.
const Wire104=(()=>{
 function facts(off={},def={}){
  const rows=Object.values(off).filter(r=>r?.rec>0);
  return [rows.length,Object.values(def).reduce((n,r)=>n+(r?.sacks||0),0)]
 }
 function cue(s){
  const c=s.career,b=serial(c),t=c.signal95.term,w=s.week,p=b.choices;
  if(s.live||!fixture(s))return false;
  const first=p.C1===0,solo=p.Wire2===0,own=p.Wire3===0;
  const offer=b.wire?.Wire2?.ok,credit=b.wire?.Wire3?.ok;
  const show=(k,page)=>{
   if(b.seen.includes(k))return false;
   const prev=b.wire?.[k==='Wire3'?'Wire2':k==='WirePro'?'Wire3':'C1'];
   if(prev&&k==='Wire2')page.splice(4,0,'YOU|'+(prev.ok?'He still carries the stat sheet from our game in his wallet. He had me sign the back.':'Last I saw him he was taking his name off the story. I didn’t know he wanted to go into radio.'));
   runEpisode(k,page,prev?prev.line:'WBRK  /  TAPE 14');return true
  };
  if(c.level==='college'&&t===2&&w===3)return show('Wire2',[
   'Room tone','Visitor radio booth  /  32 minutes to kickoff',0,
   'JUNE|Remember Eli? Your old center sent me his job application. There’s a space for a link to a story about yourself.',
   'YOU|Please tell me he didn’t use that clip.',
   'JUNE|'+(p.C1==null?'The first result for his name is a story about a sack.':first?'Your correction ran at midnight. The cut version still comes up first.':'We got the clip pulled. The replacement has my name on it. His isn’t in there anywhere.'),
   'YOU|He called every protection my first year. I’d look at the safety, then down at his left hand.',
   'JUNE|He knows. He recorded a whole drive from memory. Even the gaps between plays. I want to use your film under his voice.',
   'YOU|That gives every coach in the league a pretty good look at our checks.',
   'JUNE|Or I can put him on by himself. He’s scared people will turn it off.',
   ['Give Eli the whole segment',6,8,1],['Put our checks on film',7,11,0]]);
  if(c.level==='college'&&t===3&&w===3)return show('Wire3',[
   'Reference check','Campus station  /  Before the draft interviews',0,
   'JUNE|'+(offer===false?'Eli took a paid shift at the mill. The station offered him “exposure.” He does a show from his truck on lunch break.':p.Wire2==null?'Eli, your old center, works the desk here now.':solo?'Eli got the job. His first show was forty minutes on the long snapper. I listened to all forty.':'Eli got the job. They freeze your hand signals on a monitor when they teach the interns.'),
   'YOU|He called me last night. A scout asked him who changed the protection on that sack.',
   'JUNE|What did you say?',
   'YOU|I told him I didn’t remember. I remember. He checked left. I checked back. I liked the matchup.',
   'JUNE|'+(offer===false?'He cut that part. He figured one of you should get paid to do the thing you love.':'He left that part out of the piece. Now he thinks he got hired because he did you a favor.'),
   'YOU|Can I come in after the game?',
   'JUNE|You can. But he’s got a byline now. You don’t get to use it for a confession unless he wants you to.',
   ['Tell the scouts privately',7,10,1],['Offer Eli a follow-up on his terms',6,8,0]]);
  if(c.level==='pro'&&c.year===1&&w===3&&p.Wire3!=null)return show('WirePro',[
   'Hold for sound','WBRK  /  The Sunday desk',0,
   'JUNE|Eli sent the station a bill for fourteen seconds of silence.',
   'YOU|What does fourteen seconds of silence go for?',
   'JUNE|Union rate. It’s the sound of the booth when nobody’s talking. You lay it under an edit so the room doesn’t disappear.',
   'YOU|'+(own?'Did he hear what I told the scouts?':'Did he ever finish the follow-up?'),
   'JUNE|'+(own?'He was one of the references. They asked him if you owned your mistakes. He said, “Eventually.”':'He interviewed the guy who hit you. Turns out he got cut that Monday. It’s about him now.'),
   'JUNE|'+(offer===false?(credit?'His lunch show got picked up. They wanted both of you as a package. I told them to sign him first.':'He still records at the mill. I mailed him the mic from the away kit. He sent me a check for three dollars a week.'):(credit?'They gave him Sunday mornings. He turned down the network so he could keep editing his own stuff.':'They wanted a weekly show with the two of you. Eli passed. Said he was tired of getting work through you.')),
   'JUNE|He wants one interview this Sunday. I told him to call your agent. Then I deleted your number from the booking sheet.',
   'YOU|Why?',
   'JUNE|I’d like one call a week where I can tell you how my day went.',
   ['Call June first. No tape.',3,5,2],['Book Sunday with Eli',6,8,0]]);
  return false
 }
 function report(b,task,row,ok){
  if(!['C1','Wire2','Wire3','WirePro'].includes(task.source))return;
  const line=row.targets+' receivers • '+row.sacks+' sacks • '+row.pass+' yd';
  const note=task.test===7?(ok?'Four throws or more, nobody put you down. Eli asked for the wide shot.':'Eli kept the whole drive in the edit. Even the walk back to the huddle.'):
   task.test===6?(ok?'We had three different guys come through. We had to borrow another mic for the postgame.':'We never got three receivers on the sheet. Eli made me keep the empty chair in the photo.'):
   (ok?'I saved your message. Just for me.':'I got home late. Try me tomorrow.');
  (b.wire??={})[task.source]={line,note,ok}
 }
 // A reply can be left unanswered. Revisiting the inbox never pays XP.
 const calls=[
  ['June','I’ve got one family pass. Dad’s name is still on the envelope. Where do you want it?',
   ['Leave it at will call','Give it to your sound engineer'],
   ['Okay. I’ll check the window after the game. Once.','Sol says thanks. He’s bringing his own extension cord.']],
  ['Dad','I heard somebody say my name on the radio. Was that supposed to go out?',
   ['I was looking for you','Ask June yourself'],
   ['I drove past twice. Didn’t think I could come in after the half.','I still have her old number. Does it end in 49?']],
  ['June','An engineer out west offered to listen to my reel. I can fit one more call. Pick one.',
   ['The touchdown from the car','Your call of the loss in the rain'],
   ['I’ll have to find that cassette. Dad took the box.','There’s a long pause in that one. I’m leaving it in.']],
  ['June','The scholarship envelopes are in the kitchen. Should I bring the recorder when you open them?',
   ['Just come as my sister','Record it for the town'],
   ['Fine. I get the wobbly chair.','I’ll bring batteries. You bring a pen that works.']]
 ];
 function inbox(s){
  if(s.live||s.career.level!=='prep'||!calls[s.week])return '';
  const [from,line,replies,answers]=calls[s.week],j=serial(s.career).texts104?.[s.week];
  return `<aside id="inbox104"><small>${from} / Private message</small><p>${line}</p>${j==null?replies.map((t,i)=>`<button class="btn sm alt" onclick="Wire104.reply(${s.week},${i})">${t}</button>`).join(' '):`<p><b>You</b> · ${replies[j]}</p><p>${answers[j]}</p>`}</aside>`
 }
 function reply(w,i){
  if(!season?.career||season.live||season.week!==w||season.career.level!=='prep'||!calls[w]?.[2][i]||!$('#inbox104'))return;
  const b=serial(season.career);b.texts104??={};if(b.texts104[w]!=null)return;
  b.texts104[w]=i;saveSeason();$('#inbox104').outerHTML=inbox(season)
 }
 function desk(s){
  const c=s.career,b=serial(c),p=b.task,last=b.history.at(-1),next=fixture(s);
  const pick=last?.page.filter(Array.isArray)[last.choice]?.[0];
  const step=c.level==='prep'?'High school':c.level==='college'?'College '+c.signal95.term:'Pro '+c.year;
  const path=c.level==='prep'?'Film earns offers. Visit schools between games, then sign after game four.':c.level==='college'?'Wins decide the conference. Your film and promises follow you to the draft.':'Coach trust opens offseason offers.';
  const previous=b.last,receipt=previous?.source&&b.wire?.[previous.source];
  return `<section class="wire104"><small>DEAD AIR &nbsp; / &nbsp; ${step} · ${Math.min(s.week,s.weeks.length)}/${s.weeks.length} played</small>
   <p>${path}</p>
   ${last?`<button class="rec104" onclick="replayEpisode(${b.history.length-1})">▶ &nbsp; ${last.page[0]} · Replay</button>`:''}
   ${p&&next?`<p><b>${p.caption||pick||'Your promise'}</b> &nbsp; ${storyGoals[p.test]}<br><span>Keep it for +${p.risk} trust and ${p.risk*3} XP. Miss it and lose ${Math.ceil(p.risk*.6)} trust.</span></p>`:''}
   ${previous&&previous.stage===c.level&&previous.week===s.week-1&&(!previous.term||previous.term===c.signal95.term)?`<p>Last promise · ${previous.ok?'Kept':'Missed'} (${previous.trust>0?'+':''}${previous.trust} trust)${receipt?'<br>June / “'+receipt.note+'”':''}</p>`:''}
  </section>`
 }
 function snap(m){
  if(m.conversion||m.side||S.run||S.sackT||S.qbRun||S.P?.C?.run||!S.th||!Number.isFinite(S.th.sep)||S.out?.kind==='away')return '';
  const th=S.th,dist=th.sep/YD,release=Number.isFinite(th.t)?(th.t+(th.wind59||0)).toFixed(2)+'s release · ':'';
  const text=S.F?.rebound102?'Deflected':dist<1.2?'Contested':dist<2.6?'Tight window':'Open window';
  return '<div class="film104">'+release+text+(S.F?.rebound102?'':' · '+dist.toFixed(1)+' yd separation')+'</div>'
 }
 return {cue,report,facts,desk,snap,inbox,reply}
})();
