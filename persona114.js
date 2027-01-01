// The Mic. A public answer carries to the next game the QB actually plays.
const Persona114=(()=>{
 const tape=["JUNE|You won. Dad’s pretending he didn’t cry. I’ll cut that part. What do you want left in?","JUNE|I can give you a ride home or I can give you five minutes on the air. I can’t be your sister and let you dodge this one.","JUNE|I watched the pick again. You knew before it left your hand, didn’t you?","JUNE|They want a clip for the broadcast. Tell me something they couldn’t get from the box score.","YOU|Leave the sound up when the pocket caves in. You’ll hear three guys yell my name. They got me home.","YOU|Leave the part where I wave at their bench. They told me I’d be sitting on mine.","YOU|Hear that little pause before the snap? Their safety moved. That’s when I knew.","YOU|Give me the ride. Tell them to put this one on me. I’m the one who called the play.","YOU|Give me the mic. I’m tired of hearing how close we got. Next time I want the ball in my hands at the end.","YOU|Five minutes. Run the last drive. Stop it when I take that extra step. That’s where we lost it.","YOU|Yeah. If somebody asks you whose fault it was, give them my number. Leave my receiver out of it.","YOU|I thought I could fit it in there. I’ll take that matchup again. You can play this back if I’m wrong.","YOU|Yeah. My eyes took him straight to the ball. Next week I move him with the first look.","YOU|The first voice in my helmet wasn’t the coach. It was the backup telling me what he saw. Put him on.","YOU|I’ve got a list of everybody who said I couldn’t start here. I used to read it before games. Now I read it after.","YOU|I keep a photo in my locker of the first defense that fooled me. It’s getting pretty crowded in there.","JUNE|You always turn my interviews into a team meeting. All right. I’ll bring another chair.","JUNE|You know they’re going to play that in the other locker room. You’re smiling. Of course you know.","JUNE|I asked for a quote and got a film session. Go on. I’ve got a pencil.","JUNE|I still have the tape of what you promised. Funny how much better it sounds after you deliver.","JUNE|I nearly erased last week’s tape for you. Then I thought, if I do that, what’s the next good one worth?"];
 const labels=['Captain','Showman','Film rat'];
 const intro=['Put the room first. Even when it costs you credit.','Say it before you do it. Give the other sideline something to remember.','You can’t leave a mistake alone until you understand it.'];
 const goals=['Complete passes to three teammates','Score two passing or rushing TDs','Complete 65% on 5+ attempts with no turnovers'];
 const titles=['The part you keep','The ride home','Before it left your hand','Nothing in the box score'];
 const answers=[
 ['Let the line take the bow','Send their bench a message','Explain the pause'],
 ['Take the blame','Demand the last drive','Rewind your footwork'],
 ['Shield your receiver','Call for the rematch','Admit you stared him down'],
 ['Bring the backup on air','Read the doubters’ list','Show her the locker photo']
 ];
 const comments=[
 ['You pulled three guys into the game. Now the defense has to guess.','You kept going to the same hands. Who stopped getting the ball?'],
 ['Two trips to the end zone. I’ll let you pick the headline.','They ran your quote after the game. You stayed for the questions.'],
 ['I checked the numbers twice. You can put the notebook down.','Bring the notebook. We’re watching every throw, even the ugly ones.']
 ];
 function creation(){
  return '<h3>Who are you off the field?</h3><div class="qbGrid">'+labels.map((v,i)=>'<label><input type="radio" name="persona" value="'+i+'" '+(!i?'checked':'')+'> '+v+'<p>'+intro[i]+'</p></label>').join('')+'</div>'
 }
 function style(c){
  const scores=[0,0,0];scores[c.persona114??0]=1;
  let best=c.persona114??0;
  for(const item of c.mic114||[]){
   scores[item.side]+=item.ok===true?3:2;
   if(scores[item.side]>=scores[best])best=item.side
  }
  return best
 }
 function tag(c){return labels[style(c)]}
 function topic(s){
  const c=s.career,row=c.log[0],list=c.mic114||[];
  if(!row||s.live||!fixture(s)||!row.att||list.at(-1)?.ok===null||list.at(-1)?.at===c.log.length)return -1;
  const id=row.lost?2:!row.won?1:row.td>=2?0:3;
  return list.some(x=>x.id===id)?-1:id
 }
 function prompt(s){
  const c=s.career,id=topic(s),last=c.mic114?.at(-1);
  if(last?.ok===null)return '<p><b>On the record · '+labels[last.side]+'</b><br>'+goals[last.side]+' in your next appearance. +3 trust if kept, −1 if missed.</p>';
  return id<0?'':'<button class="btn alt" onclick="Persona114.open()">On air with June →</button>'
 }
 function open(){
  const c=season.career,id=topic(season);if(id<0||episode||cinema)return;
  const last=c.log[0],prior=c.mic114?.at(-1),order=[style(c),0,1,2].filter((n,j,v)=>v.indexOf(n)===j);
  runEpisode('Mic114'+id,[titles[id],'WBRK  /  '+last.score+'–'+last.against+'  /  '+tag(c),0,
   ...(prior&&last.mic114?[tape[prior.ok?19:20]]:[]),tape[id],
   ...order.map(i=>[answers[id][i],labels[i]+' · '+goals[i]+' next game (+3 / −1 trust)'])],'')
 }
 function answer(s,k,choice,page){
  const c=s.career,id=topic(s);if(id<0||k!=='Mic114'+id)return;
  const caption=page.filter(Array.isArray)[choice]?.[0],side=answers[id].indexOf(caption);if(side<0)return;
  (c.mic114??=[]).push({side,id,at:c.log.length,ok:null});saveSeason();
  runEpisode('Quote114'+id,[titles[id],'On the record  /  '+labels[side],0,tape[4+id*3+side],tape[16+side]],'')
 }
 function grade(c,row,box){
  const item=c.mic114?.at(-1);if(!item||item.ok!==null)return;
  const hands=Object.entries(box).filter(([k,r])=>+k<5&&r?.rec>0).length;
  const ok=[hands>=3,row.td>=2,row.att>=5&&row.cmp/row.att>=.65&&!row.lost][item.side];
  item.ok=ok;item.result=[hands+' receivers',row.td+' TD',row.cmp+'/'+row.att+' · '+row.lost+' turnovers'][item.side];
  const trust=clamp(c.trust+(ok?3:-1),0,100);item.delta=trust-c.trust;c.trust=trust;
  row.mic114={...item}
 }
 function response(row){
  const a=row?.mic114;if(!a)return '';
  return '<p><b>'+a.result+' · '+(a.ok?'Kept':'Missed')+' · '+(a.delta>0?'+':'')+a.delta+' trust</b><br>June · “'+comments[a.side][a.ok?0:1]+'”</p>'
 }
 function profile(c){
  return '<h3>'+tag(c)+'</h3><p>'+intro[style(c)]+' Your answers and the promises you keep shape your reputation.</p>'+
  (c.mic114||[]).map(x=>'<p><b>'+labels[x.side]+' · '+titles[x.id]+'</b><br>“'+tape[4+x.id*3+x.side].split('|')[1]+'”<br>'+goals[x.side]+' · '+(x.ok===null?'Pending':x.ok?'Kept':'Missed')+'</p>').join('')
 }
 function progress(c,m){
  const item=c.mic114?.at(-1);if(item?.ok!==null)return '';
  const box=m.box?.[0]||{},r=box[21]||{};
  const count=Object.entries(box).filter(([k,v])=>+k<5&&v?.rec>0).length;
  const pct=Math.round(100*(r.cmp||0)/Math.max(1,r.att||0));
  return [count+'/3 receivers',((r.ptd||0)+(r.rtd||0))+'/2 TD',r.lost?'Turnover · promise missed':pct+'% of '+(r.att||0)+' throws · need 65% on 5+'][item.side]
 }
 function huddle(c,m){
  const n=style(c),r=m.box?.[0]?.[21]||{};
  const i=m.d===4?0:m.y<=10?1:m.d===3&&m.need>6?2:m.d===3?3:r.lost&&m.d===1?4:-1;
  if(i<0)return '';
  const lines=[
   ['If they bring six, somebody’s free. Talk to me.','I want all eleven of us in that picture.','Get to the sticks. I’ll take the hit.','Stay with me if I break the pocket.','That one was mine. Same hands, next ball.'],
   ['Leave the punt team right where they are.','Anybody got a dance picked out?','Good. I like it loud.','Make the spot obvious. Give me five.','I owe them one. Go get it.'],
   ['Watch the safety. He’ll tell us where to go.','Back line is close. Flatten the break.','Find the sticks before you turn.','Check the front. Watch the inside gap.','Reset. New picture. Eyes downfield.']
  ];
  return '“'+lines[n][i]+'”'
 }
 function gesture(c,u,t){
  const n=style(c),wave=.5-.5*Math.cos(t*2.8),beat=Math.sin(t*4.2);
  // Captain points around the circle, showman pumps a fist,
  // film rat looks down at the wristband before calling the play.
  if(n===0){
   u.ar.rotation.set(.44+.8*wave,0,.22+.68*wave);
   u.fr.rotation.x=1.2-.85*wave;u.spine.rotation.y=.17*beat
  }else if(n===1){
   u.ar.rotation.set(.66+1.45*wave,0,.42);
   u.fr.rotation.x=1.05+.24*beat;u.spine.rotation.x=-.18+.16*wave
  }else{
   u.head.rotation.x+=.45*wave;u.head.rotation.y*=1-wave;
   u.al.rotation.x=.45+.5*wave;u.fl.rotation.z=-.88*wave;
   u.spine.rotation.x=-.1-.16*wave
  }
 }
 return {style,creation,tag,prompt,open,answer,grade,profile,response,huddle,gesture,progress}
})();
