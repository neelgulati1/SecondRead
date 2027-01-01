// WBRK: the receiver room, staff and home supporters keep separate memories.
// No multipliers to catch odds or opponent ratings. Trust changes at final only.
const Room115=(()=>{
 const names=['Union','Marquee','Chalk Talk','Reset'];
 const schemes=[
  [['curl',9],['drag',4],['angle'],['stick',6],['post',16]],
  [['post',16],['cross',10],['flat'],['seam',20],['corner',13]],
  [['dig',13],['out',6],['angle'],['cross',9],['go',24]],
  [['hitch',6],['flat'],['angle'],['drag',4],['curl',9]]
 ];
 const reads=['Drag underneath the curl','Seam or crossing route','Out underneath the dig','Check the flat first'];
 function outlook(s){
  const c=s.career,p=Persona114.style(c),key=c.level+'-'+s.id;
  const memory=c.room115?.key===key?c.room115:null;
  const locker=clamp((memory?.locker||0)+[1,0,0][p],-3,3);
  const staff=clamp((memory?.staff||0)+[0,0,1][p],-3,3);
  const crowd=clamp((memory?.crowd||0)+[0,1,0][p],-3,3);
  const plan=staff<0?3:p;
  return {p,key,locker,staff,crowd,plan,memory}
 }
 function grade(s,row,box){
  if(row.room115||row.att<1)return;
  const c=s.career,{p,key,memory,plan}=outlook(s);
  const catches=Array.from({length:5},(_,i)=>box[i]?.rec||0);
  const hands=catches.filter(Boolean).length;
  const delivered=row.mic114?.ok;
  const trust=row.mic114?.side??p;
  const clean=row.att>=5&&!row.lost&&row.cmp/row.att>=.65;
  const spread=hands>=3,show=row.td>=2;
  const kept=delivered===true,missed=delivered===false;
  const room=spread?1:row.att>=5&&hands<=1?-1:0;
  const coaching=clean?1:row.lost?-1:0;
  const fans=show?1:row.won?1:row.lost||!row.td?-1:0;
  const add=(k,v)=>clamp((memory?.[k]||0)+v,-3,3);
  const next={
   key,style:p,hands,catches,clean,show,plan,
   locker:add('locker',room+(trust===0?(kept?1:missed?-1:0):trust===1&&missed?-1:0)),
   staff:add('staff',coaching+(missed?-1:kept&&trust===2?1:0)),
   crowd:add('crowd',fans+(trust===1?(kept?1:missed?-1:0):0))
  };
  // The coach values different tape depending on the assignment.
  // Never pay the same interview promise twice.
  if(delivered==null){
   const ok=[spread,show,clean,clean][plan];
   const before=c.trust;
   c.trust=clamp(before+(ok?2:0),0,100);next.delta=c.trust-before
  }
  c.room115=next;row.room115={...next}
 }
 function receiver(s,view){
  const attempts=view.memory?.catches;
  const ids=[1,3,0,4];
  const id=attempts?ids.sort((a,b)=>view.locker<0?attempts[a]-attempts[b]:attempts[b]-attempts[a])[0]:[1,4,3][view.p];
  return seasonName(s.id,id)+' · '+ROLES[id]
 }
 function reactions(s){
  const c=s.career,v=outlook(s),{p,locker,staff,crowd,plan,memory}=v;
  const player=receiver(s,v);
  const line=locker<0?'I ran that clear-out all night. When do I get to turn around?':
   locker>=2?'Keep that call in. I got the guys to stay and walk it with me.':
   ['You get me a touch early, I’ll keep everyone talking.','Wave me down if you want the deep one. I want to be in the picture too.','I marked the hips of the corner on your cut-up. Look at the second step.'][p];
  const coach=staff<0?'We’re going back to Reset. Five throws, 65% complete and no giveaways. Stack clean games and I’ll put your package back in.':
   staff>=2?'You’ve earned the extra call. Change it at the line if they show you something else.':
   ['I want three different hands on the ball. Find the guy they forgot.','Give me two touchdowns. Then you can point at their bench.','Run the numbers back for me. Five throws, 65% complete and no giveaways.'][p];
  const supporters=crowd<0?'The student section folded the banner. They’re waiting for a reason to put it back up.':
   crowd>=2?'They start a chant before the snap. The home ribbon has your name on it.':
   ['They want the whole line on June’s show next week.','Kids at the rail are copying your fist pump.','Someone brought a clipboard to the front row. They’re charting your reads.'][p];
  const reward=c.mic114?.at(-1)?.ok===null?'This week’s radio promise sets the trust stakes.':
   'Coach offers +2 trust for '+['three receivers','two TDs','65% on 5+ attempts, no turnovers','65% on 5+ attempts, no turnovers'][plan]+'.';
  const support=locker>=2&&plan!==3?' · Players added '+names[(p+2)%3]:'';
  const extra=staff>=2?' + '+names[(p+1)%3]:'';
  return '<article class="tape112" id="inside115"><small>INSIDE THE TEAM · '+Persona114.tag(c)+'</small>'+
   '<p><b>'+player+'</b> “'+line+'”</p><b>Coach installed '+names[plan]+extra+support+'</b><p>“'+coach+'”</p><div>'+reward+
   (memory?.delta?' Last game +'+memory.delta+' trust.':'')+'</div><p><b>Home crowd</b> '+supporters.replace('student section',c.level==='pro'?'end zone crew':'student section')+'</p></article>'
 }
 function call(i){
  return {n:names[i],read112:reads[i],room115:true,R:Object.fromEntries(ROLES.map((k,j)=>[k,schemes[i][j].slice()]))}
 }
 function book(s,m,out){
  const {p,plan,locker,staff}=outlook(s);
  const add=[call(plan)];
  if(staff>=2)add.push(call((p+1)%3));
  if(locker>=2&&plan!==3&&!add.some(a=>a.n===names[(p+2)%3]))add.push(call((p+2)%3));
  // Leave signed calls and second chances in their established order.
  out.splice(Math.min(out.length,Math.max(3,2+out.filter(a=>a.tape112!=null).length)),0,...add);
  return out
 }
 function huddle(s,m){
  const v=outlook(s),who=receiver(s,v);
  if(m.d===1&&!(m.plays?.[0]))return 'Coach · '+names[v.plan]+' · '+reads[v.plan];
  if(m.d===3){
   const deep=m.need>6;
   return who+' · '+(v.locker<0?(deep?'I can get behind him. Look my way.':'I need a look too.'):
    v.locker>=2?(deep?'I’ll clear it out. Hit the guy under me.':'We walked this one. I’ve got you.'):
    (deep?['Take the first clean look.','Give me room to run.','Eyes on the safety.']:['I’ll find the soft spot.','Just let me turn upfield.','I’ll sit if they drop.'])[v.p])
  }
  return ''
 }
 function fans(m){
  if(!m?.season||!season?.career||m.homeSide||S.online||S.drill96)return null;
  if(m.fans115)return m.fans115;
  const c=season.career,{crowd,p}=outlook(season);
  const sign=crowd<0?'EARN IT BACK':crowd>=2?c.name.split(' ').at(-1).toUpperCase()+'  #'+c.num:
   ['ALL ELEVEN','SHOWTIME  #'+c.num,'TRUST THE READ'][p];
  return m.fans115={crowd,sign}
 }
 return {outlook,grade,reactions,book,huddle,fans}
})();
