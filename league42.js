// Starter profiles in QB / WR / RB / OL / DB / DL / K order.
// Each standout uses a depth-chart slot and explicit speed, skill and power.
const clubSheets=[
 [[72,71,77,81,75,82,78],[[2,91,94,98],[17,89,96,97],[7,90,94,85]]],
 [[80,81,70,71,77,73,75],[[21,81,96,99],[0,97,95,80],[5,96,94,80]]],
 [[79,76,79,84,72,76,81],[[2,95,97,91],[21,86,93,92],[19,79,95,99]]],
 [[78,80,74,73,82,78,72],[[1,93,98,80],[3,89,94,88],[10,96,97,87]]],
 [[79,78,71,76,71,80,76],[[21,80,94,99],[4,94,96,90],[18,81,94,98]]],
 [[75,82,78,69,76,71,76],[[0,99,94,82],[2,98,92,81],[6,97,92,77]]],
 [[82,78,69,72,73,72,83],[[21,87,98,97],[3,94,95,83],[9,93,91,82]]],
 [[77,72,79,75,79,77,78],[[21,98,93,90],[17,95,91,91],[11,94,95,87]]]
];
const starterCache=[];
function cityStarters(id){
 if(!Number.isInteger(id)||!clubSheets[id])return null;
 if(starterCache[id])return starterCache[id];
 const [bases,stars]=clubSheets[id],r=rng(38493+id*7919);
 const shape={QB:[-4,1,2],WR:[7,0,-7],RB:[6,0,-1],DB:[6,0,-5],OL:[-10,1,9],DL:[-3,0,6],K:[-7,1,5]};
 return starterCache[id]=rolesF.map((pos,i)=>{
  const base=bases[['QB','WR','RB','OL','DB','DL','K'].indexOf(pos)];
  const elite=stars.find(v=>v[0]===i);
  let [speed,skill,power]=elite?elite.slice(1):shape[pos].map(delta=>base+delta+Math.floor(r()*9)-4);
  const uid=id*23+i+1;
  const twin=p=>p.speed===speed&&p.skill===skill&&p.power===power;
  while(!elite&&Array.from({length:id},(_,j)=>cityStarters(j)).some(line=>line.some(twin)))skill++;
  return {pos,id:uid,speed,skill,power}
 })
}
function seedCityClub(f,id){
 for(const starter of cityStarters(id)){
  const p=newPlayer(f,starter.pos);
  Object.assign(p,starter);p.cap=Math.min(99,Math.max(p.speed,p.skill,p.power)+2+p.id%5);
  f.clubs[id].push(p)
 }
}
function fieldCity(side){
 if(!match||side!==0&&side!==1)return -1;
 return cities.indexOf(match.teams?.[side])
}
function starSlots(line){
 if(!line)return [];
 const sorted=Array.from({length:23},(_,i)=>i).filter(i=>line[i]&&!line[i].emergency).sort((a,b)=>overall(line[b])-overall(line[a])||a-b);
 const offense=i=>i<5||i>=12&&i<17||i===21,defense=i=>!offense(i)&&i!==22;
 const keys=[sorted.find(offense),sorted.find(defense)];
 return [...new Set([...keys,...sorted])].filter(Number.isInteger).slice(0,3).sort((a,b)=>overall(line[b])-overall(line[a])||a-b)
}
function cityGrades(line){
 const mean=ids=>ids.reduce((sum,i)=>sum+overall(line[i]),0)/ids.length;
 const off=Math.round(.26*mean([21])+.29*mean([0,1,3,4])+.15*mean([2])+.30*mean([12,13,14,15,16]));
 const def=Math.round(.54*mean([5,6,7,8,9,10,11])+.46*mean([17,18,19,20]));
 const kick=overall(line[22]);
 return {off,def,kick,total:Math.round(off*.465+def*.465+kick*.07)}
}
function scoutingLine(id,league=false){
 if(!league||!season?.franchise)return cityStarters(id);
 const slot=season.live&&fixture(season)?.ids.includes(id)?(id===season.id?0:1):-1;
 return slot>=0&&season.live?.units?.[slot]?season.live.units[slot]:activeUnit(id)
}
function athleteLabel(p){return p.emergency?'Reserve':playerName(p.id)}
function signature(p){
 const skill={QB:'Accuracy',WR:'Hands',RB:'Ball skills',OL:'Technique',DL:'Pass rush',DB:'Coverage',K:'Accuracy'}[p.pos];
 return [[skill,p.skill],['Speed',p.speed],[p.pos==='QB'?'Arm power':'Power',p.power]].sort((a,b)=>b[1]-a[1])[0].join(' ')
}
function teamNumbers(line){
 const g=cityGrades(line);
 return '<div class="teamNums"><span>OFF <i>'+g.off+'</i></span><span>DEF <i>'+g.def+'</i></span><span>K <i>'+g.kick+'</i></span></div>'
}
function teamScout(id,league=false){
 const line=scoutingLine(id,league),t=cities[id],g=cityGrades(line);
 return `<section class="scoutBlock" style="--ink:${t.color}"><button onclick="openScout(${id},${league})"><span>${t.code} · ${g.total} OVR</span><span>Lineup ↗</span></button>
 ${starSlots(line).map(slot=>`<div class="aceRow"><b>★</b><small>${line[slot].pos}</small><span class="name43">${athleteLabel(line[slot])}<i>${talents[talent(line[slot])][0]}</i></span><strong>${overall(line[slot])}</strong></div>`).join('')}</section>`
}
function openScout(id,league=false){
 const box=document.createElement('dialog');box.className='clubReport';document.body.appendChild(box);box.onclose=()=>box.remove();
 function select(i){
  const t=cities[i],line=scoutingLine(i,league),stars=starSlots(line),g=cityGrades(line);
  box.style.setProperty('--ink',t.color);
  box.innerHTML=`<header><select aria-label="Scout team">${cities.map((team,j)=>`<option value="${j}" ${i===j?'selected':''}>${team.city} ${team.name}</option>`).join('')}</select><button class="btn alt sm">Close</button></header>
  <div class="scoutHero">${helmet(i)}<div><small>${t.style}</small><h2>${t.name}</h2>${teamNumbers(line)}</div><b>${g.total}<small>OVR</small></b></div>
  <h3>Players to watch</h3>
  ${stars.map(k=>`<div class="aceRow"><b>★</b><small>${line[k].pos}</small><span>${athleteLabel(line[k])}</span><em>${signature(line[k])}</em><strong>${overall(line[k])} OVR</strong></div><div class="ability43"><b>${talents[talent(line[k])][0]}</b>${talents[talent(line[k])][1]}</div>`).join('')}
  <h3>${league&&season?.franchise?'Active lineup':'Starting lineup'}</h3>
  <table><thead><tr><th>Player</th><th>Pos</th><th>SPD</th><th>SKL</th><th>PWR</th><th>OVR</th></tr></thead><tbody>
  ${[21,2,0,1,3,4,12,13,14,15,16,17,18,19,20,5,6,7,8,9,10,11,22].map(k=>{
    const p=line[k];return `<tr class="${stars.includes(k)?'featuredGuy':''}"><td><small>#${jerseyF(k)}</small> ${athleteLabel(p)}</td><td>${p.pos}</td><td>${p.speed}</td><td>${p.skill}</td><td>${p.power}</td><td>${overall(p)}</td></tr>`
  }).join('')}</tbody></table>
  <p>Speed, skill and power affect play. Skill counts twice toward player OVR. Team ratings weight starters by position, with offense and defense each worth 46.5% and kicking worth 7%.</p>`;
  box.querySelector('button').onclick=()=>box.close();box.querySelector('select').onchange=e=>select(+e.target.value);box.scrollTop=0
 }
 select(id);box.showModal()
}

// Traits follow player IDs through trades. Replacements earn archetypes from their best rating.
const talents={
 freight:['Freight Train','Drives through contact on designed runs.'],
 bull:['Bull Rush','Pushes blockers back with extra force.'],
 hammer:['Hammer','Locks up runners on contact.'],
 cannon:['Cannon','Faster throws beyond 18 yards.'],
 burner:['Burner','Accelerates on go routes, seams and fades.'],
 shadow:['Shadow','Extra closing speed in man coverage.'],
 cut:['One Cut','Bursts through inside handoffs.'],
 boot:['Bootleg','More zip on throws outside the pocket.'],
 shed:['Block Shed','Wears down blockers faster.'],
 break:['Chain Mover','Secures tight throws at the first-down marker.'],
 cross:['Crossfire','Runs drags, slants and crossers faster.'],
 hawk:['Ball Hawk','Higher pick chance near the catch point.'],
 laser:['Laser','Fires bullets faster.'],
 tower:['High Point','Wins more contested deep catches.'],
 jump:['First Step','Explodes off the line in the first second.'],
 jet:['Afterburner','Extra speed in open field after a catch.'],
 edge:['Turn the Corner','Bursts on outside handoffs.'],
 close:['Closing Speed','Faster pursuit once the ball is thrown.'],
 quick:['Quick Draw','Faster delivery in the first two seconds.'],
 velvet:['Soft Hands','Secures short passes in traffic.'],
 zone:['Zone Reader','Covers more ground in zone.'],
 wheels:['Escape Artist','Extra speed on scrambles and keepers.'],
 chase:['Chase Down','Accelerates against a moving pocket.'],
 patrol:['Deep Patrol','Tighter coverage on deep passes.'],
 anchor:['Anchor','Stays balanced against the rush.'],
 ice:['Ice Water','Less drift on long field goals.']
};
const starIds=new Map();
['freight bull hammer','cannon burner shadow','cut boot shed','break cross hawk','laser tower jump','jet edge close','quick velvet zone','wheels chase patrol'].forEach((row,id)=>{
 row.split(' ').forEach((key,j)=>starIds.set(id*23+clubSheets[id][1][j][0]+1,key))
});
function talent(p){
 const native=starIds.get(p.id);
 if(native&&rolesF[(p.id-1)%23]===p.pos)return native;
 const fast=p.speed>Math.max(p.skill,p.power),strong=p.power>p.skill;
 return {QB:fast?'wheels':strong?'cannon':'quick',RB:fast?'edge':strong?'freight':'cut',WR:fast?'burner':strong?'tower':'cross',DB:fast?'close':strong?'hammer':'hawk',DL:fast?'jump':strong?'bull':'shed',OL:'anchor',K:'ice'}[p.pos]
}
function starUnit(side){
 const line=rosterFor(side),keys={};
 if(!line)return keys;
 for(const i of starSlots(line)){
  if(i===21&&side===0&&match?.season&&season?.career)continue;
  keys[i]=talent(line[i])
 }
 return keys
}
function starSnap(p,side){
 p.stars=starUnit(side);p.rivals=starUnit(1-side);
 p.def.forEach((a,j)=>{
  a.trait=p.rivals[j+5];
  if(a.trait==='shadow'&&a.ty==='m'||a.trait==='zone'&&['u','d'].includes(a.ty))a.v*=1.105
 });
 p.rec.forEach(r=>r.basePace=r.v);starRoutes(p)
}
const speedRoute=(key,route)=>key==='burner'&&['go','fade','seam'].includes(route)||key==='cross'&&['drag','cross','slant'].includes(route);
function starRoutes(p){
 if(!p.stars)return;
 p.rec.forEach((r,i)=>{
  r.v=r.basePace*(speedRoute(p.stars[i],p.C.R[ROLES[i]][0])&&!p.C.run?1.086:1);
  r.path=buildPath(r.pts,r.v)
 })
}
function starPass(p,dist,t,mode){
 const k=p.stars?.[21];
 return k==='cannon'&&dist>=18*YD||k==='boot'&&!!(p.escape||p.scn.k==='rollout')||k==='laser'&&velocity(mode)>.77||k==='quick'&&t<=2?1.115:1
}
function receiverEdge(p,i,yards,space){
 if(space>2.8)return 0;
 const k=p.stars?.[i];
 return (k==='break'&&yards>=p.ytg||k==='tower'&&yards>=15||k==='velvet'&&yards<=10)?.115:0
}
function starCarry(f){
 const c=f.runner;if(!c||c.side!=='o'||f.firstCarrier)return 1;
 const k=c.trait,run=S.P.C.run;
 return (k==='wheels'&&S.qbRun||k==='jet'&&!run&&S.tc>.6||run&&S.tc<1.45&&(k==='cut'&&S.P.C.width<=30||k==='edge'&&S.P.C.width>30))?1.095:1
}
function gamePlan(){
 const own=starUnit(1),opp=starUnit(0);
 return {own,opp,front:Object.keys(opp).filter(i=>i>=17&&i<=20).map(Number),targets:Object.keys(own).filter(i=>i<5).map(Number)}
}
function starOdds(g,t){
 const {own,front}=g;
 const stopped=t.rate(p=>p.run&&p.gain<3),covered=t.rate(p=>!p.run&&p.gain<1);
 return (own[2]?.14:0)+(own[21]==='wheels'?.08:own[21]?-.065:0)-((own[0]||own[4])?.04:0)-.05*front.length-.21*stopped+.12*covered
}
function likesRoute(k,r){
 return speedRoute(k,r)||k==='tower'&&['go','fade','post','corner','seam'].includes(r)||['jet','velvet','edge','cut'].includes(k)&&['flat','drag','slant','angle','stick','hitch'].includes(r)||k==='break'&&['curl','dig','out','stick','hitch'].includes(r)
}
function targetLift(g,t,i,route){
 const key=g.own[i];if(!key)return 0;
 const recent=t.plays.slice(-5).filter(p=>p.i===i);
 const stopped=recent.filter(p=>p.gain<3).length;
 return clamp(1.35+(likesRoute(key,route)?.85:0)-stopped*.94-t.usage[i]*.75-.55*Math.max(0,(i<2?-1:1)*t.tilt),-.7,2.2)
}
function starCall(g,c,t,m){
 const own=g.own,group=bookGroup(c);let w=1;
 if(c.run){
  if(c.keeper)w*=own[21]==='wheels'?3.2:own[2]?.34:1;
  else if(own[2])w*=(own[2]==='edge')===(group==='Edge')?2.3:.83;
  for(const i of g.front)if(c.dir)w*=Math.sign(i-18.5)===c.dir?.55:1.33
 }else{
  const q=own[21];
  if(group==='Deep'&&['laser','cannon'].includes(q)&&m.y>16)w*=1.72;
  if(group==='Quick'&&(q==='quick'||g.front.length))w*=1.85;
  if(ROLLOUT.includes(c)&&['wheels','boot'].includes(q))w*=2.2;
  for(const i of g.targets){
   const route=c.R[ROLES[i]][0];
   if(likesRoute(own[i],route))w*=1+.55*targetLift(g,t,i,route)
  }
 }
 return clamp(w,.32,3.7)
}
function starDefense(plan,t,m,roll=Math.random()){
 const {own,opp}=gamePlan();
 const ranked=[0,1,3,4,2].filter(i=>opp[i]&&(i!==2||t.usage[i]>.2)).sort((a,b)=>t.usage[b]-t.usage[a]);
 const i=ranked[0],cold=t.plays.slice(-5).filter(p=>p.i===i&&p.gain<2).length;
 if(opp[21]==='wheels'&&roll<.73)plan.contain=true;
 if(opp[2]&&t.run>=.24&&m.need<=6||opp[2]&&t.plays.length<3&&roll<.42)plan.box=true;
 if(plan.star!=null||t.run>.51||m.need<=2){
  if(plan.box&&plan.cov==='cover1'&&!plan.contain)plan.cov='cover3';
  return plan
 }
 if(i!=null&&roll<clamp(.31+t.usage[i]*.88-cold*.12,.1,.68)){
  plan.cov='bracket';plan.star=i
 }else if(['laser','cannon'].includes(opp[21])&&roll<.66&&m.y>16)plan.cov='cover2man';
 else if(opp[21]==='quick'&&roll<.65)plan.press=true;
 else if(Object.values(own).includes('shadow')&&roll<.72)plan.cov='cover1';
 else if(Object.values(own).includes('zone')&&roll<.75)plan.cov='cover3';
 else if(Object.values(own).includes('patrol')&&m.y>=16&&roll<.69)plan.cov='cover4';
 else if([17,18,19,20].some(slot=>own[slot])&&m.need>6&&roll>.74)plan.cov='cover3';
 return plan
}
