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
 ${starSlots(line).map(slot=>`<div class="aceRow"><b>★</b><small>${line[slot].pos}</small><span>${athleteLabel(line[slot])}</span><strong>${overall(line[slot])}</strong></div>`).join('')}</section>`
}
function openScout(id,league=false){
 const box=document.createElement('dialog');box.className='clubReport';document.body.appendChild(box);box.onclose=()=>box.remove();
 function select(i){
  const t=cities[i],line=scoutingLine(i,league),stars=starSlots(line),g=cityGrades(line);
  box.style.setProperty('--ink',t.color);
  box.innerHTML=`<header><select aria-label="Scout team">${cities.map((team,j)=>`<option value="${j}" ${i===j?'selected':''}>${team.city} ${team.name}</option>`).join('')}</select><button class="btn alt sm">Close</button></header>
  <div class="scoutHero">${helmet(i)}<div><small>${t.style}</small><h2>${t.name}</h2>${teamNumbers(line)}</div><b>${g.total}<small>OVR</small></b></div>
  <h3>Players to watch</h3>
  ${stars.map(k=>`<div class="aceRow"><b>★</b><small>${line[k].pos}</small><span>${athleteLabel(line[k])}</span><em>${signature(line[k])}</em><strong>${overall(line[k])} OVR</strong></div>`).join('')}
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
