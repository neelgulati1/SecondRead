// Stadium sound uses only embedded clips and local Web Audio nodes.
let livePA=null,lastLine=-1;
const paCache=new Map();
function stopPA(){
 FieldAudio.stop();
 clearAir();stopCrowd()
}
function stopCrowd(){
 if(!livePA)return;
 livePA.disconnect();livePA=null
}
async function paClip(a,n){
 if(!paCache.has(n)){
  const buf=Uint8Array.from(atob(typeof n==='string'&&n.startsWith('radio:')?window.radioCalls[n.slice(6)]:window.paCalls[n]),c=>c.charCodeAt(0));
  paCache.set(n,a.decodeAudioData(buf.buffer))
 }
 return paCache.get(n)
}
function stands(a,bus,cheer,level){
 const t=a.currentTime,dur=cheer?3.85:2.94;
 // Scatter voices across the stands. Rounded vowels sink in pitch on a boo.
 for(let j=0;j<3;j++){
  const n=a.createBufferSource(),buf=a.createBuffer(1,Math.ceil(a.sampleRate*1.4),a.sampleRate);
  const samples=buf.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  n.buffer=buf;n.loop=true;
  const band=a.createBiquadFilter(),g=a.createGain(),pan=a.createStereoPanner();
  band.type='bandpass';band.frequency.value=(cheer?[540,1190,2970]:[310,480,830])[j];band.Q.value=cheer?1.3:4.2;
  pan.pan.value=(j-1)*.6;const start=t+.075*j;
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level*(cheer?.34:.22),start+.23);g.gain.linearRampToValueAtTime(level*.13,start+1.34);g.gain.exponentialRampToValueAtTime(.0001,start+dur);
  n.connect(band).connect(g).connect(pan).connect(bus);n.start(start);n.stop(start+dur)
 }
 for(let i=0;i<42;i++){
  const o=a.createOscillator(),g=a.createGain(),pan=a.createStereoPanner(),r=Math.random,st=t+r()*.66,hz=cheer?310+r()*330:116+r()*68;
  o.type=cheer?'sine':'triangle';o.frequency.setValueAtTime(hz,st);o.frequency.exponentialRampToValueAtTime(hz*(cheer?1.22+r()*.7:.81+r()*.12),st+.47);o.frequency.linearRampToValueAtTime(hz*(cheer?1.04:.75),st+1.98);
  pan.pan.value=r()*1.8-.9;g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(level*(cheer?.005:.019),st+.21);g.gain.exponentialRampToValueAtTime(.0001,st+1.4+r()*1.45);
  o.connect(g).connect(pan).connect(bus);o.start(st);o.stop(st+3)
 }
}
async function stadiumCall(indices,cheer,level=1){
 const a=audio();if(!a)return;
 stopPA();const bus=livePA=a.createGain();bus.gain.value=.82;bus.connect(a.destination);
 stands(a,bus,cheer,level);
 if(!settings.fullBooth||settings.crowd104){
  if(cheer)FieldAudio.play('humanRoar',.17*level,.02,4700);
  if(indices[0]===13||indices[0]===14)liveCall([indices[0]===13?'af_good':'af_miss']);
  return
 }
 const pool=indices.filter(i=>i!==lastLine),line=lastLine=pool.length?pool[Math.floor(Math.random()*pool.length)]:indices[0];
 try{
  const clip=await paClip(a,line);if(livePA!==bus||!settings.sound)return;
  const mic=a.createBufferSource(),body=a.createBiquadFilter(),presence=a.createBiquadFilter(),compress=a.createDynamicsCompressor(),amp=a.createGain();
  mic.buffer=clip;mic.playbackRate.value=.955;
  body.type='lowshelf';body.frequency.value=225;body.gain.value=4;
  presence.type='peaking';presence.frequency.value=2400;presence.gain.value=3;
  compress.threshold.value=-18;compress.ratio.value=3;compress.attack.value=.006;compress.release.value=.14;
  amp.gain.value=1.12;
  mic.connect(body).connect(presence).connect(compress).connect(amp).connect(bus);
  for(const [lag,vol] of [[.095,.16],[.185,.095],[.31,.052]]){
   const d=a.createDelay(),g=a.createGain();d.delayTime.value=lag;g.gain.value=vol;compress.connect(d).connect(g).connect(bus)
  }
  mic.start(a.currentTime+.21)
 }catch(err){console.warn('PA clip unavailable',err)}
}
function highlightEvent(m,gain,ret,loose){
 if(m.conversion||S.annulled)return;
 const f=S.F,run=S.qbRun||S.run||S.P.C.run,td=f?.ended==='Touchdown'||!ret&&gain>=m.y;
 const win=ret?1-m.side:m.side,stop=1-m.side;
 if(td)return bigMoment('Touchdown',win,ret?[19]:win===m.homeSide?[0,1,2]:[1,2],f?.runner);
 if(loose)return bigMoment(f.stripSack?'Strip sack':'Fumble',win,ret?[6]:[5],f.recovery?.winner||f.runner);
 if(ret)return bigMoment('Interception',win,[7,8],f?.runner);
 if(S.sackT!=null)return bigMoment('Sack',stop,[3,4],S.line.hit);
 if(m.d===4&&gain<m.need)return bigMoment('Fourth down stop',stop,[15],null,false);
 if(gain>= (run?15:20))return bigMoment(run?'Big run':'Big catch',win,run?[11,12]:[9,10],f?.runner);
 if(gain<=-4)bigMoment('Big hit',stop,[18],null,false);
 else if(gain>=m.need&&m.d>=3)bigMoment('First down',win,[16],null,false)
}
function bigMoment(title,side,clips,actor,wheel=true){
 const home=side===(S.match?.homeSide??0);
 if(!S.pendingDecision){
  if(S.st)stadiumCall(clips,home,wheel?1:.58);
  else {const ctx=audio();if(ctx){stopCrowd();livePA=ctx.createGain();livePA.gain.value=.76;livePA.connect(ctx.destination);stands(ctx,livePA,home,wheel?1:.58)}}
 }
 const model=actor?.g||(actor&&S.line?fieldModel(actor):null);
 if(wheel&&side===0&&model?.userData?.spine)S.moment={title,model}
}
function cheerButton(){
 if(!S.moment||$('#celebrate43'))return;
 if(S.moment.title==='Touchdown')return showMoves();
 const b=document.createElement('button');b.id='celebrate43';b.className='btn';b.textContent='★ Celebrate';b.onclick=()=>showMoves();
 $('#res').append(b)
}
const dances=['Flex','Salute','Hype','Shuffle'];
function showMoves(){
 if(S.ph!=='res'||S.review||!S.moment||S.party)return;
 const panel=document.createElement('div');panel.id='dance43';
 panel.innerHTML='<div class="wheel43" role="group" aria-label="Choose a celebration">'+dances.map((name,i)=>'<button data-move="'+i+'"><small>'+(i+1)+'</small>'+name+'</button>').join('')+'<b>★</b></div><div class="danceLabel">'+S.moment.title+'</div><button class="btn alt" data-close>Skip</button>';
 document.body.append(panel);document.body.classList.add('posing43');
 S.party={panel,move:-1,start:performance.now()};
 panel.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-close'))endMoves();else chooseMove(+b.dataset.move)}
}
function chooseMove(i){
 const a=S.party;if(!a||!dances[i])return;
 a.move=i;a.start=performance.now();a.panel.querySelector('.danceLabel').textContent=dances[i];a.panel.classList.add('chosen');
 a.panel.querySelector('[data-close]').textContent='Skip';
 if((S.match?.homeSide??0)===0&&settings.sound&&livePA)stands(audio(),livePA,true,.58)
}
function endMoves(){
 document.getElementById('dance43')?.remove();document.body.classList.remove('posing43');if(S?.party)delete S.party
}
window.addEventListener('keydown',e=>{
 if(!document.getElementById('dance43'))return;
 e.stopImmediatePropagation();
 if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();endMoves()}
 else if(/^[1-4]$/.test(e.key))chooseMove(+e.key-1)
},true);

function showDance(){
 const a=S.party,g=S.moment.model,u=g.userData,t=a.elapsed??(performance.now()-a.start)/1000,j=a.move;
 if(j>=0&&t>2.65||j<0&&t>6){endMoves();return false}

 const saved=[...u.details,g,u.spine,u.head,u.l,u.r,u.kl,u.kr,u.al,u.ar,u.fl,u.fr,u.bootl,u.bootr].map(o=>[o,o.position.clone(),o.quaternion.clone(),o.visible]);
 
 // The results and replay cameras continue updating behind the celebration.
 // Anchor the broadcast shot once, even if the underlying player is on the ground.
 const {x,z}=a.anchor??={x:g.position.x,z:g.position.z};
 const shot=a.shot??=new THREE.PerspectiveCamera(40,1,.1,320);
 const aspect=cam.aspect,waiting=j<0;
 const height=Math.max(waiting?4.65:3.6,(j===3?2.95:2.65)/aspect);
 const distance=height/(2*Math.tan(Math.PI/9));
 const yaw=(x>0?-1:1)*.36;
 shot.aspect=aspect;shot.updateProjectionMatrix();
 shot.position.set(x+distance*Math.sin(yaw),1.32,z+distance*Math.cos(yaw));
 shot.lookAt(x,waiting?.55:1.2,z);
 const held=ball.visible&&(a.held||S.F?.runner&&fieldModel(S.F.runner)===g),ballPos=ball.position.clone();
 const hide=[routeGroup,reticle,zone,arcLine,proRing,myRing,landRing,hintRing,passRing,selectedRing,...markers,...tagSprites.map(o=>o.s)];
 const sight=new THREE.Vector3().subVectors(shot.position,g.position);sight.y=0;sight.normalize();
 for(const other of people){
  if(other===g||!other.visible)continue;
  const dx=other.position.x-x,dz=other.position.z-z,along=dx*sight.x+dz*sight.z;
  if(along>-.5&&along<distance&&Math.abs(dx*sight.z-dz*sight.x)<1.35)hide.push(other,other.userData.sh)
 }
 const visible=hide.filter(o=>o.visible);
 const ease=smooth(t/.38),wave=Math.sin(t*8),step=Math.sin(t*11),bump=Math.abs(step),spin=j===3?smooth((t-1.14)/.8)*Math.PI*2:0;
 try{
  visible.forEach(o=>o.visible=false);
  g.visible=true;u.details.forEach(o=>o.visible=true);
  g.position.set(x+(j===3?.35*wave:0),j===3?.085*bump:0,z);g.rotation.set(0,Math.atan2(x-shot.position.x,z-shot.position.z)+.19*Math.sin(1.8*t)+spin,0);
  u.spine.rotation.set(j===2?-.12+.14*wave:-.055,.13*wave,j===3?step*.1:0);
  u.head.rotation.set(j===1?.12:-.08+.08*wave,-.18*Math.sin(t*3),0);
  for(const side of ['l','r']){
   const sign=side==='l'?-1:1;
   const thigh=j===3?Math.max(0,sign*step)*.78:.12;
   u[side].rotation.set(thigh,0,.13*sign);u['k'+side].rotation.set(-thigh*1.34,0,0);u['boot'+side].rotation.x=thigh*.34;
   let lift=.17,spread=.17,bend=.32,curl=0;
   if(j===0){spread=1.48;lift=.15;bend=.28;curl=1.95+.18*wave}
   if(j===1&&sign===1){lift=.76;spread=.95;bend=1.64;curl=1.05}
   if(j===2){lift=2.17+.69*wave;spread=.52;bend=.46-.36*wave}
   if(j===3){lift=.46+.79*sign*step;spread=.23;bend=1.36}
   u['a'+side].rotation.set(.18+ease*(lift-.18),0,sign*(.18+ease*(spread-.18)));
   u['f'+side].rotation.set(.3+ease*(bend-.3),0,sign*curl*ease)
  }

  if(held)ball.position.copy(u.hr.getWorldPosition(new THREE.Vector3()));
  renderer.render(scene,shot)
 }finally{
  visible.forEach(o=>o.visible=true);
  ball.position.copy(ballPos);
  for(const [o,pos,quat,v] of saved){o.position.copy(pos);o.quaternion.copy(quat);o.visible=v}
 }
 return true
}

// Two voices share one microphone. Drop stale cues at sentence boundaries.
// Audio is fully local. The active line finishes even when the player hurries up.
let downStamp=null,airBus=null,airLine=null,airQueue=[],airNext=0;
const deskHistory=new WeakMap();
function clearAir(){
 airLine=null;airQueue=[];airNext=0;
 const old=airBus;airBus=null;
 if(old){const t=old.context.currentTime;old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.019);setTimeout(()=>old.disconnect(),170)}
}
function canSpeak(){
 return settings.sound&&!settings.crowd104&&!S.review&&!S.booth&&!S.ruling&&!S.pendingDecision&&!S.modal&&!document.hidden
}
function chooseLine(...options){
 const key=options.join();const i=chooseLine.counts.get(key)||0;
 chooseLine.counts.set(key,i+1);return options[i%options.length]
}
chooseLine.counts=new Map();
// Locate actual speech boundaries instead of overlapping the starts of words.
const voiceEdges=new WeakMap();
function speechSpan(b){
 if(voiceEdges.has(b))return voiceEdges.get(b);
 const d=b.getChannelData(0),sr=b.sampleRate;
 let i=0,j=d.length;
 while(i<j&&Math.abs(d[i])<.006)i++;
 while(j>i&&Math.abs(d[j-1])<.004)j--;
 const start=Math.max(0,i/sr-.022),end=Math.min(b.duration,j/sr+.04);
 // Level the different field microphones using speech energy, without
 // boosting the quiet tails of a clip or changing the announcer's pitch.
 let energy=0,n=0;
 for(let k=i;k<=j;k+=4)if(Math.abs(d[k])>.012){energy+=d[k]*d[k];n++}
 const level=n?Math.min(1.45,Math.max(.56,.121/Math.sqrt(energy/n))):1;
 const span={start,length:end-start,level};voiceEdges.set(b,span);return span
}
function voiceStrip(a){
 const input=a.createBiquadFilter(),presence=a.createBiquadFilter(),comp=a.createDynamicsCompressor(),output=a.createGain();
 input.type='highpass';input.frequency.value=78;
 presence.type='peaking';presence.frequency.value=2400;presence.gain.value=settings.fullBooth?1.6:-.75;presence.Q.value=.82;
 comp.threshold.value=-19;comp.knee.value=14;comp.ratio.value=3.2;comp.attack.value=.008;comp.release.value=.15;
 output.gain.value=.88;input.connect(presence).connect(comp).connect(output).connect(a.destination);
 return {input,output}
}
function mixPhrase(a,strip,line,clips,start){
 let source;
 const rate=!settings.fullBooth||line.kind==='analyst'?1:1.006+.054*line.heat;
 for(let i=0;i<clips.length;i++){
  const clip=clips[i],span=speechSpan(clip),env=a.createGain();
  source=a.createBufferSource();source.buffer=clip;source.playbackRate.value=rate;
  const end=start+span.length/rate;
  env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime((settings.fullBooth?1:span.level)*(.96+.14*line.heat),start+.007);
  env.gain.setValueAtTime((settings.fullBooth?1:span.level)*(.96+.14*line.heat),Math.max(start+.008,end-.015));env.gain.linearRampToValueAtTime(0,end);
  source.connect(env).connect(strip.input);source.start(start,span.start,span.length);
  const next=line.keys[i+1];
  const beat=/^(g\d|neg\d|td|endzone|sacked|dropped|inc|longrun|cut)/.test(next);
  start=end+(beat?.076:-.038)
 }
 return {source,end:start+.038}
}
async function drainAir(){
 if(airLine||!airQueue.length)return;
 if(!canSpeak()){clearAir();return}
 const a=audio();if(!a)return;
 const line=airLine=airQueue.shift();
 try{
  const clips=await Promise.all(line.keys.map(k=>paClip(a,'radio:'+k)));
  if(line!==airLine)return;
  if(!canSpeak()){clearAir();return}
  const strip=voiceStrip(a);airBus=strip.output;
  const at=Math.max(a.currentTime+.015,airNext+(line.kind==='analyst'?.22:.115));
  const mixed=mixPhrase(a,strip,line,clips,at);
  airNext=mixed.end;
  mixed.source.onended=()=>{
   if(airLine!==line)return;
   airLine=null;airBus=null;strip.output.disconnect();if(line.answer)airQueue.unshift(line.answer);drainAir()
  }
 }catch(err){
  if(airLine===line){airLine=null;drainAir()}
  console.warn('Local commentary unavailable',line.keys,err)
 }
}
function phrase(keys,kind='live',heat=.15){
 return {keys:keys.flat().filter(k=>k!=null),kind,heat}
}
function sayLines(lines,replace=true){
 if(!canSpeak())return;
 if(!settings.fullBooth&&typeof refereeQueue!=='undefined'&&refereeQueue.size)return;
 if(!settings.fullBooth){
  lines=FieldAudio.route(lines);if(!lines.length)return
 }
 if(replace)airQueue=[];
 for(const line of lines){
  if(line.keys.length&&line.keys.every(k=>Object.hasOwn(window.radioCalls,k))&&variedLine(line))airQueue.push(line)
 }
 drainAir()
}
function liveCall(words,heat=0){
 if(!canSpeak()||!words.length)return;
 const k=words.flat();
 if(k[0]==='hands'){
  const tag='rb'+k[1];
  if(window.radioCalls[tag])return sayLines([phrase([chooseLine(tag,'give',tag,'ground')])]);
  if(k.length<2)return sayLines([phrase([chooseLine('ground','give')])])
 }else if(k.at(-1)==='rush')return sayLines([phrase(['scrambling'],'live',heat)]);
 else if(k[0]==='loose')return sayLines([phrase(k,'live',1)]);
 sayLines([phrase(k,'live',heat)])
}
function compactDown(m){
 const down=radioDown(m);
 if(!settings.fullBooth)return down.length?FieldAudio.down(m.d,m.need,m.need===m.y):[];
 const tag=down.join('');
 return Object.hasOwn(window.radioCalls,tag)?[tag]:down
}
function compactYards(n){
 n=Math.trunc(n);
 const tag=(n<0?'neg':'g')+Math.abs(n);
 return Object.hasOwn(window.radioCalls,tag)?[tag]:yardCall(n)
}
function radioName(side,slot){
 if(slot==null||slot<0||slot>22)return [];
 const p=rosterFor(side)?.[slot],team=match?.teams[side],career=match?.season&&season?.career&&side===0&&slot===21;
 const name=career?season.career.name.trim().split(/\s+/).at(-1):p&&!p.emergency?playerName(p.id).split(' ')[1]:team?.schoolId!=null?seasonName(team.schoolId,slot):'';
 const known=Object.keys(window.radioCalls).find(k=>/^[A-Z]/.test(k)&&k.toLowerCase()===name.toLowerCase());
 if(known)return [known];
 const n=Number(career?season.career.num:jerseyF(slot));
 return Number.isInteger(n)&&n>=0&&n<100?['number',n]:[]
}
function actorName(a){
 if(!a)return [];
 const side=S.match?.side??0;
 if(S.st)return radioName(a.side==='d'?1-S.st.team:S.st.team,people.indexOf(a.g));
 if(a.side==='d')return radioName(1-side,defenderId(a));
 const slot=S.F?.o.indexOf(a);
 return radioName(side,a===S.line?.qb||slot===5?21:slot>=0?slot:people.indexOf(fieldModel(a)))
}
function radioDown(m){
 if(!m||m.kick||m.td||m.conversion||m.done||m.over||m.d<1||m.d>4)return [];
 const distance=Math.ceil(m.need);
 if(distance===10&&m.d===1&&m.need!==m.y)return ['drive'];
 if(m.need===m.y&&m.d===1)return ['red'];
 return [['','first','second','third','fourth'][m.d],m.need===m.y?'goal':distance]
}
function downKey(m){return [m.q,m.side,m.d,m.need,m.y,m.plays?.join(),m.history?.length].join('/')}
// Snapshot active players before trackSnap. Compare the official box score
// afterwards so substitutes do not inherit another player's milestones.
function currentStars(m){
 if(!m.box||m.conversion||m!==S.match)return [];
 const result=[];
 for(const side of [0,1]){
  const line=rosterFor(side);
  for(const slot of starSlots(line)){
   if(slot===21&&side===0&&m.season&&season?.career)continue;
   const p=line[slot],table=m.individual?.[side];
   const stats=()=>table?(table[p.id]?.stats||{}):(m.box[side][slot]||{});
   result.push({id:p.id,slot,side,stats,before:{...stats()},name:radioName(side,slot)})
  }
 }
 return result
}
const statBeats={cmp:[5,10],pass:[100,200],ptd:[2],carries:[5,10],rush:[50,100],rtd:[2],rec:[3,5,8],yards:[50,100],td:[2],picks:[2],tkl:[3,5],sacks:[2]};
const featuredStat={3:'carries',18:'sacks',8:'tkl',45:'cmp',24:'rec',29:'tkl',49:'carries',68:'cmp',66:'sacks',71:'rec',73:'rec',80:'tkl',114:'cmp',97:'rec',111:'sacks',116:'rec',118:'carries',122:'tkl',160:'cmp',142:'rec',148:'tkl',183:'cmp',179:'sacks',173:'tkl'};
function starNotes(stars){
 const notes=[];
 for(const star of stars||[]){
  const {before,id}=star,now=star.stats();
  const focus=featuredStat[id],amount=focus==='sacks'?1:focus==='cmp'||focus==='carries'?3:2;
  if(focus&&now[focus]===amount&&(before[focus]||0)<amount){
   notes.push({key:'star'+id,star,rank:9,named:true})
  }
  for(const [stat,marks] of Object.entries(statBeats)){
   for(const mark of marks){
    const value=now[stat]||0;
    const threshold=stat==='yards'&&mark===50?51:mark;
    if(value<threshold||(before[stat]||0)>=threshold)continue;
    if(!['yards','rush','pass'].includes(stat)&&value!==mark)continue;
    notes.push({key:stat+mark,star,rank:mark>=100||stat.endsWith('td')||stat==='picks'||stat==='sacks'?10:7})
   }
  }
 }
 return notes.sort((a,b)=>b.rank-a.rank)
}
function filmNotes(m,gain,ret,loose,td){
 const f=S.F,h=S.th,p=S.P,run=S.run||S.qbRun||p.C.run;
 const rushers=S.line?.dl?.length||0,pressure=rushers>4;
 if(loose)return f?.stripSack&&ret?['strip']:ret&&Math.abs(gain)>=10?['loose']:[];
 if(ret)return td?['six','pick']:['pick'];
 if(S.sackT!=null)return pressure?['pressure']:rushers===4?['rush']:[];
 if(!run&&S.out?.kind!=='comp')return [];
 const notes=[];
 if(f?.broke||f?.beaten)notes.push('broken');
 if(m.d>=3&&gain>=m.need)notes.push(m.d===4?'four':'third');
 if(td&&m.y<=5)notes.push('goal');
 if(!td&&gain<(run?15:20)&&!notes.length)return [];
 if(run){
  if(S.qbRun)notes.push(p.C.keeper?'keeper':'legs');
  else if(p.C.run&&gain>=10)notes.push(p.C.width>30?'edge':'inside');
  if(td)notes.push('rushTD')
 }else{
  const yac=f?.startZ-(f?.spotZ??f?.runner?.z);
  if(yac>gain/2&&gain>=10)notes.unshift('yac');
  if(p.escape)notes.push('scramble');
  if(pressure)notes.push('blitz');
  if(!S.defending&&h?.sep<1.5*YD)notes.push('tight');
  if(-f?.startZ>20)notes.push('deep');
  if(td)notes.push('airTD')
 }
 return notes
}
function selectAnalysis(m,report,gain,ret,loose){
 if(!report||report.conversion||S.annulled||S.pendingDecision||!settings.sound)return;
 const history=deskHistory.get(m)||{recent:[],seen:new Set(),quiet:2};
 deskHistory.set(m,history);
 const notes=starNotes(report.stars);
 const film=filmNotes(m,gain,ret,loose,report.td);
 const stat=notes.find(n=>!history.seen.has(n.star.id+':'+n.key));
 const key=film.find(k=>!history.recent.includes(k)&&!m.broadcast?.used.includes('analyst_'+k));
 const major=report.td||ret||gain>=20||m.d===4;
 const prioritizeFilm=major&&key&&history.lastStat;
 const analyst=!prioritizeFilm&&stat&&(!key||stat.named||stat.rank>=9||!major)?stat:key?{key}:stat;
 if(!analyst||!major&&!stat&&history.quiet===0){history.quiet++;return}
 if(analyst.star)history.seen.add(analyst.star.id+':'+analyst.key);
 history.recent=[analyst.key,...history.recent.slice(0,4)];
 history.quiet=0;history.lastStat=!!analyst.star;
 report.analysis=analyst
}
function preCall(){
 const m=S.match||S.drive;
 if(!m||!settings.sound)return;
 const line=compactDown(m);
 if(line.length&&downStamp!==downKey(m)){
  sayLines([phrase(line,'down')],false);downStamp=downKey(m)
 }
}
function snapCall(){
 if(!S.match&&!S.drive)return;
 downStamp=null;
 // Do not play the previous down after the ball has been snapped.
 airQueue=[];
 const p=S.P,who=radioName(S.match?.side??0,21);
 if(!p.C.run&&!airLine){
  const named='qb'+who[0];
  const alt=chooseLine('air','pocket','snapA');
  const key=window.radioCalls[named]?chooseLine(named,alt):alt;
  liveCall([key],.12)
 }
 for(const [i,r] of p.rec.entries())if(r.basePace&&r.v>r.basePace+.001)flashAbility(p.stars[i],i);
 for(const [i,d] of p.def.entries())if(d.trait==='shadow'&&d.ty==='m'||d.trait==='zone'&&['u','d'].includes(d.ty))flashAbility(d.trait,5+i,true)
}
function throwCall(th,out){
 if(!S.match&&!S.drive||out.kind==='away')return;
 const p=S.P;
 if(starPass(p,th.dist,th.t,th.mode)>1)flashAbility(p.stars[21],21);
 const deep=th.dist>23*YD;
 const action=deep?chooseLine('deep','go','deep2','launch'):p.escape?'roll':th.t<1.4?'quick':Math.abs(wx(th.x))<7?chooseLine('fires','middle'):chooseLine('fire','launch');
 liveCall([action],deep?.9:.36);
 if(!S.defending&&th.catchable){
  if(receiverEdge(p,th.i,th.yds,th.sep/YD))flashAbility(p.stars[th.i],th.i);
  if(th.nearKey==='patrol'&&th.yds>=15&&th.sep<8||th.nearKey==='hawk'&&th.sep<3)flashRival(th.nearKey)
 }
}
function radioCatch(){
 if(!S.match&&!S.drive||!S.F?.runner)return;
 if(S.out.kind==='int'){S.calledPick=true;liveCall([chooseLine('intercept','pickB')],1)}
 else if(!settings.fullBooth||S.th.dist>23*YD||S.th.sep<5)liveCall([chooseLine('pop','tight','secure')],.91)
}
function inStride(f){
 if(f.calledBreak||f.ended||!f.runner||f.fumble||!S.match&&!S.drive)return;
 const gain=(f.runner.z-f.startZ)*f.direction;
 if(gain>=13){
  f.calledBreak=true;
  liveCall([Math.abs(f.runner.x)>18?chooseLine('toe','long'):chooseLine('cut','room','open')],1)
 }
}
function yardCall(n){
 n=Math.trunc(n);if(!n)return ['zero'];
 const k=Math.abs(n);return k>99?[]:[n<0?'loss':k>30?'longgain':'gain',k,k===1?'yard':'yards']
}
function resultCall(m,gain,ret,loose){
 if(S.annulled||S.pendingDecision)return;
 const f=S.F,k=S.out?.kind,td=!m.conversion&&(f?.ended==='Touchdown'||!ret&&gain>=m.y);
 const runner=actorName(f?.runner);
 let words=[],heat=.16,net=Math.trunc(Math.min(m.y,gain));
 const split='|';
 if(m.conversion)words=[!ret&&gain>=2?'converts':'failed'];
 else if(td){
  const yards=ret?Math.round((f?.runner?.z??0)-f?.startZ):net;
  words=[runner,chooseLine('endzone','scoreB','td'),...(yards>0?[split,...compactYards(yards)]:[])];heat=1
 }else if(loose){
  words=f.recovery?.winner?[actorName(f.recovery.winner),'recover']:['loose'];heat=.87
 }else if(ret){
  const yards=Math.round((f?.spotZ??f?.runner?.z)-f?.startZ);
  words=S.calledPick&&yards>0?[runner,...compactYards(yards)]:[runner,'pick'];heat=.96
 }else if(S.sackT!=null){
  words=[radioName(1-(m.side??0),defenderId(S.line.hit)),'sack',split,...compactYards(net)];heat=.8
 }else if(k==='away'||k==='inc'||k==='none'){
  words=[k==='away'?chooseLine('out','toss'):chooseLine('inc','incomplete')]
 }else{
  const big=net>=(S.qbRun||S.P.C.run?15:20);
  words=big?['huge',runner,split,...compactYards(net)]:[runner,...compactYards(net)];
  heat=big?.94:net>=m.need?.47:.12
 }
 if(!td&&!m.conversion&&!ret&&m.d===4&&net<m.need){words.push(split,'stop');heat=.85}
 if(!settings.fullBooth&&!td&&!ret&&!loose&&!m.conversion&&S.sackT==null){
  if(k==='inc'&&S.th?.sep<2)words.push('danger56');
  else if(k==='comp'||S.qbRun||S.P.C.run){
   words.push('gain56_'+net,S.qbRun||S.P.C.run?'run56':'completion56');
   if(f?.runner&&f.startZ-(f.spotZ??f.runner.z)>=4)words.push('yac56')
  }
 }
 return {words:words.flat(),heat,td,conversion:!!m.conversion,stars:currentStars(m),ret,stop:!td&&m.d===4&&net<m.need,first:!ret&&net>=m.need,fourth:!ret&&m.d===4&&net>=m.need}
}
function resultLines(m,report){
 const {words,heat,td,conversion,analysis}=report;
 const lines=[];let segment=[];
 for(const key of [...words,'|']){
  if(key!=='|'){segment.push(key);continue}
  if(segment.length)lines.push(phrase(segment,'result',lines.length?heat*.48:heat));
  segment=[]
 }
 if(report.dialogue)lines.push(exchange(report.dialogue));
 else if(analysis){
  const name=analysis.star?.name;
  // A statistic about the passer may follow a call naming the receiver.
  if(!analysis.named&&name?.length&&!words.includes(name[0]))lines.push(phrase(['focus',name],'intro'));
  lines.push(phrase(['analyst_'+analysis.key],'analyst',.05))
 }
 const down=td||conversion?[]:report.fourth&&!report.dialogue&&!analysis?['humanFirst']:compactDown(m);
 if(down.length)lines.push(phrase(down,'down',.09));
 return lines
}
function reportDown(m,report){
 if(!report)return;
 dialogueFor(m,report);const lines=resultLines(m,report);
 if(lines.some(x=>x.kind==='down'))downStamp=downKey(m);
 sayLines(lines)
}
function flashRival(key){
 if(!key)return;
 const slot=Object.keys(S.P.rivals||{}).find(i=>S.P.rivals[i]===key);
 if(slot!==undefined)flashAbility(key,+slot,true)
}
function flashAbility(key,slot,defense=false){
 if(!key||!talents[key]||S.review||!S.match||S.calling||S.ph==='pre'||S.ph==='res')return;
 const side=S.st?S.st.team:defense?1-S.match.side:S.match.side;
 const tag=side+'/'+slot+'/'+key;
 if((S.activeStars??={})[tag])return;
 S.activeStars[tag]=true;
 const player=rosterFor(side)?.[slot];if(!player)return;
 let bar=document.getElementById('starFlash');
 if(!bar){bar=document.createElement('div');bar.id='starFlash';bar.setAttribute('role','status');$('#game').append(bar)}
 const item=document.createElement('div');item.className=side?'opponent':'mineStar';
 const heading=document.createElement('b');heading.textContent='★ '+talents[key][0];
 item.append(heading,document.createTextNode(S.match.teams[side].code+' · '+athleteLabel(player)));
 bar.prepend(item);if(bar.children.length>3)bar.lastChild.remove();
 item.onanimationend=()=>item.remove();setTimeout(()=>item.remove(),4000)
}
function lineFlash(p,a,b,now){
 if(a.trait==='jump'&&now<=1||a.trait==='chase'&&Math.abs(S.line.qb.x)>2)flashRival(a.trait);
 if(!b||gap(a,b)>a.r+b.r+.17)return;
 if(a.trait==='bull'||a.trait==='shed')flashRival(a.trait);
 if(p.stars?.[12+b.slot]==='anchor')flashAbility('anchor',12+b.slot)
}


// Facts may recur. Keep authored exchanges and analysis unique to this game.
function boothBook(m){
 return m.broadcast??={used:[],last:-4,scorers:[],score:m.score.slice(),stops:0,chain:0}
}
function noteScore(m){
 const b=boothBook(m),prev=b.score;
 const side=m.score.findIndex((n,i)=>n-prev[i]>=3);
 b.score=m.score.slice();
 if(side<0)return;
 b.scorers=[...b.scorers.slice(-2),side];b.chain=0;b.stops=0;
 const before=prev[side]-prev[1-side],after=m.score[side]-m.score[1-side];
 b.swing=before<0&&after>0?'lead':after===0?'even':before<0&&after<0?'rally':'';
 b.pendingScore=true
}
function topicFor(m,report){
 if(!m.teams||!report||m.over||m.breakDue||report.conversion)return;
 const b=boothBook(m),plays=m.plays[0]+m.plays[1],margin=m.score[m.side]-m.score[1-m.side];
 const gap=Math.abs(margin),late=m.q===4&&m.t<=60,scored=b.pendingScore,options=[];
 const force=report.ret||scored||late&&m.t<30;
 if(report.ret||report.stop){b.stops++;b.chain=0}
 else if(report.first&&!scored)b.chain++;
 if(scored){
  if(b.swing==='lead')options.push('lead','lead2');
  else if(b.swing)options.push(b.swing);
  if(b.scorers.length>=2&&b.scorers.at(-1)===b.scorers.at(-2))options.push('streak');
  b.pendingScore=false;b.swing=''
 }
 if(m.q>4)options.push('ot');
 if(!m.kick&&!m.td){
  if(late&&margin>0)options.push('drain');
  if(late&&margin<=0){
   if(!m.timeout[m.side])options.push('dry');
   if(m.t<30&&m.t>2)options.push('last');
   if(m.t<60)options.push('late')
  }
  if(m.q===2&&m.t>3&&m.t<=32)options.push('halfclock');
  if(b.stops>=2&&!report.first)options.push('stops');
  if(report.ret)options.push('turn','take');
  if(report.fourth)options.push('fourth');
  if(b.chain>=2&&report.first)options.push('march');
  if(m.y<20)options.push('danger');
  if(gap>8&&margin<0)options.push('wide');
  if(gap>8&&margin>0)options.push('protect');
 }
 if(!gap&&plays>=3)options.push(m.score[0]?'tie':'blank');
 if(gap>0&&gap<=8&&plays>=3)options.push('close');
 if(gap>0&&gap<=6&&plays>=4)options.push('close2');
 if(!force&&(plays-b.last<3||report.analysis?.star))return;
 if(plays===b.last)return;
 const key=options.find(k=>!b.used.includes(k));
 if(key&&canSpeak()){b.used.push(key);b.last=plays;return key}
}
function exchange(key){
 const host=phrase(['host_'+key],'host',.25);
 host.answer=phrase(['guest_'+key],'analyst',.06);
 return host
}
function dialogueFor(m,report){
 const key=topicFor(m,report);if(!key)return;
 report.dialogue=key
}
function variedLine(line){
 if(!settings.fullBooth||!match?.teams)return true;
 const history=variedLine.history??=new Map(),now=performance.now();
 const core=line.keys.filter(k=>typeof k==='string'&&!/^(g\d|neg\d|gain56_|rb\d|qb\d)/.test(k)).join('/');
 if(core){
  if(now-(history.get(core)??-Infinity)<(line.heat>=.9?8000:36000))return false;
  history.set(core,now);
  if(history.size>120)history.delete(history.keys().next().value)
 }
 const b=boothBook(match),key=line.keys.join('/');
 if(line.kind==='analyst'){
  if(b.used.includes(key))return false;
  b.used.push(key)
 }
 if(line.kind==='live'&&!['loose','intercept','pickB'].includes(key)){
  b.recent??=[];
  if(b.recent.includes(key))return false;
  b.recent=[key,...b.recent.slice(0,6)]
 }
 return true
}
function clipKind(){
 if(S.st)return 'hKick';
 if(S.F?.firstCarrier||S.F?.recovery||S.F?.fumble)return 'hLoose';
 if(S.out?.kind==='int')return 'hPick';
 if(S.sackT!=null)return 'hSack';
 if(S.qbRun||S.P.C.run||S.run)return 'hRun';
 return S.out?.kind==='comp'?'hPass':'hStop'
}
function halftimeClips(m){
 const clips=(reels.get(m)||[]).filter(c=>c.period<=2&&c.tape.length>=2);
 const picks=[];
 for(const c of clips)if(!picks.some(p=>p.kind===c.kind)&&picks.length<3)picks.push(c);
 return picks
}

function mountReel(m,clips=reels.get(m)){
 const canvas=$('#reelScreen');if(!canvas)return;
 const ctx=canvas.getContext('2d'),bar=$('#reelTime'),play=$('#reelPlay');
 const views=['Sideline','End zone','Skycam'];
 let clip,elapsed=0,last=0,angle=0,speed=1,playing=false,job=0;
 function pause(){playing=false;play.textContent='Play';cancelAnimationFrame(job)}
 function draw(){
  if(match!==m||!canvas.isConnected||$('#league').hidden)return pause();
  const t=clip.tape[0].t+elapsed;
  const f=clip.tape.find(p=>p.t>=t)||clip.tape.at(-1);
  bar.value=elapsed;
  const camera=new THREE.PerspectiveCamera(39,16/9,.15,380);
  const [x,y,z]=f.b;
  
  if(angle===0)camera.position.set(x+clip.cameraSide*14,6+y*.5,z+7);
  if(angle===1)camera.position.set(x*.8,7,z+14*(clip.kicking?-1:1));
  if(angle===2)camera.position.set(x*.68,32,z+10);
  camera.lookAt(x,Math.max(1,y*.84),z);
  projectTape(f);
  const hide=[...tagSprites.map(o=>o.s),routeGroup,reticle,zone,arcLine,proRing,myRing,landRing,hintRing,selectedRing,passRing,...markers,...venue.boards.map(b=>b.video)].filter(g=>g.visible);
  hide.forEach(g=>g.visible=false);
  try{renderer.render(scene,camera);ctx.drawImage(gl,0,0,canvas.width,canvas.height)}
  finally{hide.forEach(g=>g.visible=true)}
 }
 function tick(ts){
  if(!playing)return;
  elapsed=Math.min(+bar.max,elapsed+(last?Math.min(.15,(ts-last)/1000):0)*speed);last=ts;draw();
  if(elapsed>=+bar.max)pause();else if(playing)job=requestAnimationFrame(tick)
 }
 function choose(i){
  pause();clip=clips[i];clip.cameraSide=clip.tape.at(-1).b[0]>0?-1:1;
  S={ph:'idle',defending:clip.defending,st:clip.kicking?{team:+clip.defending}:null,P:{goal:clip.goal,C:{}},calling:true};
  moveField(clip.goal);people.forEach(g=>g.userData.paint());
  renderer.setPixelRatio(1);renderer.setSize(960,540,false);
  atmosphere(0);fieldStaff();
  bar.max=Math.max(.01,clip.tape.at(-1).t-clip.tape[0].t);bar.step=.005;elapsed=0;
  $('#clipStamp').textContent=(i?'REPLAY '+(i+1):'PLAY OF THE GAME')+'  /  '+clip.clock;
  document.querySelectorAll('[data-clip]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));draw();
  S.calling=false;S.st=null
 }
 play.onclick=()=>{if(playing)return pause();if(elapsed>=+bar.max)elapsed=0;last=0;playing=true;play.textContent='Pause';job=requestAnimationFrame(tick)};
 bar.oninput=()=>{pause();elapsed=+bar.value;draw()};
 $('#reelAngle').onclick=e=>{angle=(angle+1)%3;e.target.textContent=views[angle];draw()};
 $('#reelRate').onclick=e=>{speed=speed===1?.5:speed===.5?.25:1;e.target.textContent=speed+'×'};
 document.querySelectorAll('[data-clip]').forEach(b=>b.onclick=()=>{choose(+b.dataset.clip);play.click()});choose(0);
 return {pause,show(i,view=0){angle=view;speed=.82;choose(i);play.click()},resume(){play.click()},get ended(){return !playing&&elapsed>=+bar.max}}
}
const boothScript={"tie":["All square. Who's got the edge?","I'd give it to whoever gets the next stop."],"even":["We're level again. Does that change your call?","Absolutely. You can use the entire playbook now."],"lead":["A new leader! How do you answer that?","I'd start with a high percentage throw. Settle everybody down."],"lead2":["They've turned this game around!","And now the other sideline has to respond."],"close":["One score between them. Get aggressive?","Yes, but keep a back in to protect the quarterback."],"close2":["Still within a touchdown. What's the priority?","Win first down. Keep those third downs manageable."],"wide":["Two scores down. Is it time to hurry?","Pick up the pace, sure. Just don't force the deep ball."],"protect":["They've got a cushion. Sit on it?","I wouldn't. Run your offense and keep moving the chains."],"rally":["They're right back in it. What's changed?","That score gives the defense something to play for."],"streak":["That's two scores in a row. How do you stop this?","Slow it down. Give your defense a breather."],"march":["Another first down. What's the adjustment?","I'd change the look up front. They're getting too comfortable."],"stops":["Two straight stops. How do you shake this up?","Try a little motion. Make the defense show its hand."],"turn":["How big a swing is that?","Huge. I'd take a shot now, before the defense settles in."],"take":["They've taken it away! What are you calling?","Play action. See if the safeties bite."],"late":["Under a minute left. What's your call?","Work the sidelines. Every second matters now."],"last":["Less than thirty seconds. Time for one more?","Only if you can stop the clock. Know where the boundary is."],"drain":["The lead and the ball. What's the plan?","Stay in bounds. Make them spend those timeouts."],"dry":["No timeouts left. Where do you go?","Outside the numbers. You can't afford a tackle in bounds."],"halfclock":["Not long until halftime. Push for points?","I'd try. Even three here could matter later."],"ot":["Overtime. Do you play this any differently?","Down here I want my best matchup, right away."],"blank":["Still waiting for our first points. Any ideas?","I'd get the ball to a back in space."],"danger":["Inside the twenty. What do you see?","Less room behind the safeties. Watch for the quick slant."],"fourth":["They went for it and got it! Like the decision?","I do. You're telling your offense you trust them."],"hTie":["We've reached halftime, and there's nothing between them.","One play could decide it. Let's see where the openings were."],"hLead":["That's the first half. What stood out to you?","It's still a one score game. The next drive is going to be fascinating."],"hWide":["At the half, there's a gap to close. Where do you start?","Get one stop, put a drive together. You don't need it all at once."],"hRun":["Let's go back to this run. What do you like?","Watch where he makes his cut. That's where the pursuit has to adjust."],"hPass":["Take us through this completion.","Watch the receiver as the ball comes out. That's the timing you want."],"hPick":["What did you see on this interception?","Watch the defender, not the ball. Look how quickly he closes."],"hSack":["Let's take another look at the pressure.","Watch the pocket shrink. There's just no room to step up."],"hLoose":["Here's the loose ball again. What's the coaching point?","Cover it with both hands going into contact."],"hKick":["Here's that special teams play again.","Field position can change so quickly on a play like this."],"hStop":["Let's run this stop back.","Look at the point of contact. That's where the play is decided."],"hBalance":["What would you change at the break?","I'd mix in some early down play action. Give them a different look."],"hAir":["More yards through the air than on the ground. Your adjustment?","I'd show pressure, then drop into coverage. Change the picture after the snap."],"hGround":["The ground game leads the way. How do you counter it?","Bring a safety down. Make them beat you over the top."],"hEnd":["Ready for the second half?","Absolutely. Let's see who made the better adjustments."]};
const halfCSS=document.createElement('style');halfCSS.textContent="\n#halfShow{font-family:Arial,sans-serif;color:#f3f7ff;padding:12px 4px;--mint:#bcfa70;--dim:#9ab0c9}\n#halfShow *{box-sizing:border-box}\n#halfShow header,#halfShow .htTop,.htButtons,.htCompare,.htTeams,.htCrew,.htCaption,.htRow{display:flex;align-items:center}\n#halfShow header{gap:12px;margin:2px 0 14px}\n#halfShow header strong{font:italic 1000 clamp(23px,4.6vw,41px)/1 Arial;letter-spacing:-1.8px}\n#halfShow .htMark{background:var(--mint);color:#081828;transform:skew(-9deg);padding:6px 10px;font:1000 20px Arial;border-radius:4px}\n#halfShow button{cursor:pointer;min-height:34px;font:700 13px Arial;color:#e4effd;background:#172a40;border:1px solid #344e69;border-radius:6px;padding:6px 10px}\n#halfShow button:hover,#halfShow button:focus-visible{border-color:var(--mint)}\n#halfShow #secondHalf{margin-left:auto;background:var(--mint);color:#081624;padding:11px 16px;font-size:14px}\n.htTeams{gap:7px;margin-bottom:14px}\n.htTeam{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:10px 18px 10px 10px;background:linear-gradient(115deg,color-mix(in srgb,var(--club) 78%,#11283f),#0c1c30);border-bottom:3px solid var(--club);border-radius:8px}\n.htTeam svg{width:19%}\n.htTeam b{font:italic 1000 clamp(16px,2.65vw,27px)/1 Arial;letter-spacing:-.7px;text-transform:uppercase}\n#halfShow small,.htCompare label,.htCrew{font:800 11px/1.3 'Courier New',monospace;letter-spacing:.75px;text-transform:uppercase;color:var(--dim)}\n.htTeam b small{display:block;color:#eff7ffe8!important;margin-bottom:4px}\n.htTeam strong{font:900 46px/.92 Arial;letter-spacing:-2px;margin-left:auto}\n.htGrid{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(0,1fr);gap:14px}\n.htScreen{position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:9px 9px 0 0;background:#0b1c2e}\n#halfShow canvas{width:100%;height:100%;display:block;position:absolute;inset:0}\n.htScreen .htCrew{position:absolute;left:10px;top:10px;background:#071422e8;padding:6px 9px;border-left:3px solid var(--mint);color:white}\n.htCaption{min-height:84px;background:#122337;gap:13px;border-radius:0 0 9px 9px;padding:12px}\n.htCaption strong{font:italic 900 13px/1 Arial;color:var(--mint);min-width:65px;text-transform:uppercase}\n.htCaption span{font:600 16px/1.38 Arial;text-align:left;border-left:1px solid #43617c;padding-left:13px}\n.htButtons{gap:6px;margin-top:9px}\n.htButtons progress{height:5px;accent-color:var(--mint);flex:1;min-width:32px}\n#halfShow .htTop{justify-content:space-between;border-bottom:1px solid #344b64;padding:8px 5px;color:var(--mint);font:800 13px Arial}\n.htCompare{justify-content:space-between;padding:6px 5px;border-bottom:1px solid #24394f}\n.htCompare b{font-size:15px}\n.htCompare label{letter-spacing:0}\n.htSide{min-width:0}\n.htSide .htTop:first-child{padding-top:0}\n#halfShow button.htRow{width:100%;justify-content:space-between;text-align:left;margin-top:5px;gap:7px;background:#102236}\n#halfShow .htRow[aria-current=true]{border-color:var(--mint);color:var(--mint)}\n#halfShow .htRow small{font-size:10px;white-space:nowrap}\n.htFocus{font:600 14px/1.4 Arial;background:#122337;padding:10px;border-left:3px solid #ffd26c;margin-top:10px;text-align:left}\n#halfShow .htFocus small{display:block;color:#ffd26c;margin-bottom:3px}\n.htPanel{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px;background:repeating-linear-gradient(112deg,#16283b55 0px 4px,transparent 5px 18px),linear-gradient(120deg,#1b4055,#09172a)}\n.htPanel[hidden]{display:none}\n.htPanel b{font:italic 1000 clamp(29px,4.5vw,50px)/1 Arial;letter-spacing:-1.2px;text-transform:uppercase}\n.htPanel span{color:var(--mint);font:900 clamp(21px,3.7vw,39px)/1 Arial}\n.htPanel em{font:700 14px Arial;color:#d5e5f6}\n#halfShow .htOff{display:none}\n@media(max-width:720px){.htGrid{grid-template-columns:1fr}.htTeam{padding:9px 7px;gap:5px}.htTeam strong{font-size:30px}.htTeam b{font-size:14px}.htTeam b small{font-size:9px!important;letter-spacing:0!important}.htCaption{min-height:75px;padding:9px;gap:6px}.htCaption span{font-size:14px;padding-left:8px}.htCaption strong{font-size:11px;min-width:57px}#halfShow header{gap:7px}#halfShow #secondHalf{font-size:12px;padding:8px}#halfShow .htMark{font-size:15px}.htTeam svg{display:none}#halfShow .htButtons button{font-size:11px;padding:6px}.htButtons{gap:4px}.htScreen .htCrew{font-size:9px;top:4px;left:4px}}\n";document.head.append(halfCSS);

// The halftime player never advances simulation time. It consumes only recorded frames.
function firstHalfNotes(m){
 const stats=statLines(m),rows=[];
 for(let i=0;i<2;i++){
  const city=m.teams[i].schoolId??cities.indexOf(m.teams[i]);
  const totals=m.individual?.[i];
  const entries=totals?Object.entries(totals).map(([id,p])=>[+id,p.slot,p.stats]):Object.entries(m.box[i]).map(([slot,p])=>[null,+slot,p]);
  for(const [id,slot,p] of entries){
   const name=id!=null?id>=80000?'Reserve':playerName(id):m.season?seasonName(city,slot):playerName(cityStarters(city)[slot].id);
   if(p.pass>0)rows.push([p.pass*.55+(p.ptd||0)*25,name,i,p.pass+' pass yd · '+p.cmp+'/'+p.att+' complete']);
   if(p.rush>0)rows.push([p.rush+(p.rtd||0)*22,name,i,p.rush+' rush yd · '+p.carries+' carries']);
   if(p.yards>0)rows.push([p.yards+(p.td||0)*22,name,i,p.rec+' catches · '+p.yards+' yd']);
   if(p.picks||p.sacks)rows.push([(p.picks||0)*55+(p.sacks||0)*27,name,i,(p.picks||0)+' INT · '+(p.sacks||0)+' sacks'])
  }
 }
 const focus=rows.sort((a,b)=>b[0]-a[0])[0];
 return {stats,focus:focus?m.teams[focus[2]].code+' · '+focus[1]+' / '+focus[3]:m.teams[m.side].city+' receives to start the third quarter.'}
}
function halfSegments(m,clips,stats){
 const diff=m.score[0]-m.score[1],air=stats[0][2]+stats[1][2],ground=stats[0][3]+stats[1][3];
 const top=diff>0?0:1;
 const segments=[{key:!diff?'hTie':Math.abs(diff)<=8?'hLead':'hWide',title:'At the break',big:diff?m.teams[top].code+' +'+Math.abs(diff):'Tied',note:m.teams[m.side].city+' receives next'}];
 for(const [i,c] of clips.entries())segments.push({key:c.kind,title:m.teams[c.side].code+' · '+c.label,clip:i,stamp:c.clock});
 segments.push({key:air===ground?'hBalance':air>ground?'hAir':'hGround',title:'Second-half adjustments',big:air+' / '+ground,note:'Combined passing / rushing yards'});
 segments.push({key:'hEnd',title:'Back to the field',big:m.teams[m.side].code+' ball',note:'Third quarter · '+gameTime(m.length)});
 return segments
}
function openHalf(m){
 hideTempo();stopPA();stopReferee();ambience(false);checkpoint();
 S={ph:'idle'};show('league');window.scrollTo(0,0);
 const host=$('#league'),clips=halftimeClips(m),{stats,focus}=firstHalfNotes(m);
 const pages=halfSegments(m,clips,stats);
 host.innerHTML=`<article id="halfShow">
 <header><span class="htMark">SR</span><strong>HALFTIME</strong><button id="secondHalf">Start second half →</button></header>
 <div class="htTeams">${m.teams.map((t,i)=>`<div class="htTeam" style="--club:${t.color}">${helmet(selected[i])}<b><small>${t.city}</small>${t.name}</b><strong>${m.score[i]}</strong></div>`).join('')}</div>
 ${Key105.half(m)}${Frequency106.half(m)}
 <div class="htGrid"><div>
 <div class="htScreen"><canvas id="reelScreen" width="960" height="540"></canvas><div class="htPanel"><b></b><span></span><em></em></div><div class="htCrew"></div></div>
 <div class="htCaption" aria-live="polite"><strong></strong><span></span></div>
 <div class="htButtons"><button id="htPrev" aria-label="Previous segment">◀</button><button id="htPause">Pause</button><progress id="htBar" max="1" value="0"></progress><button id="htNext">Next ▶</button><button id="htAudio"></button></div>
 <div class="htOff"><input id="reelTime" type="range"><button id="reelPlay"></button><button id="reelRate"></button><button id="reelAngle"></button><b id="clipStamp"></b></div>
 </div>
 <div class="htSide"><div class="htTop">${m.teams[0].code}<small>First half</small>${m.teams[1].code}</div>
 ${['Net yards','Completions','Pass yards','Rush yards','First downs','Third downs','Sacks','Turnovers'].map((label,i)=>`<div class="htCompare"><b>${stats[0][i]}</b><label>${label}</label><b>${stats[1][i]}</b></div>`).join('')}
 <div class="htFocus"><small>Spotlight</small><div></div></div>
 <div class="htTop">RUNDOWN<small id="htCount"></small></div>
 ${pages.map((p,i)=>`<button class="htRow" data-part="${i}"><span>${p.title}</span><small>${p.stamp||'STUDIO'}</small></button>`).join('')}
 </div></div></article>`;
 const root=$('#halfShow'),panel=root.querySelector('.htPanel'),audioBtn=$('#htAudio'),toggle=$('#htPause'),bar=$('#htBar');
 $('.htFocus div').textContent=focus;host.scrollTop=0;
 const reel=clips.length?mountReel(m,clips):null;
 let index=0,turn=0,paused=false,closed=false,generation=0,until=0,begin=0,duration=0,frame=0,looped=false;
 const active=()=>!closed&&match===m&&root.isConnected;
 function close(){
  if(closed)return;
  closed=true;generation++;cancelAnimationFrame(frame);reel?.pause();clearAir();
  document.removeEventListener('visibilitychange',visibility);
  if(match!==m)return;
  delete m.breakDue;boothBook(m).pendingScore=false;
  S={ph:'idle'};downStamp=null;checkpoint();huddle()
 }
 function caption(){
  const page=pages[index];
  $('.htCaption strong').textContent=turn?'Analyst':'Play by play';
  $('.htCaption strong').style.color=turn?'#ffd26c':'#bcfa70';
  $('.htCaption span').textContent=boothScript[page.key][turn]
 }
 async function speak(){
  const token=++generation;clearAir();caption();
  const page=pages[index],key=(turn?'guest_':'host_')+page.key;
  until=0;duration=Math.max(2.15,boothScript[page.key][turn].length*.052);
  const a=audio();
  if(a&&settings.fullBooth&&!settings.crowd104){
   try{
    const clip=await paClip(a,'radio:'+key);
    if(!active()||token!==generation||paused)return;
    const strip=voiceStrip(a);airBus=strip.output;
    const start=a.currentTime+.035;
    const mix=mixPhrase(a,strip,phrase([key],turn?'analyst':'host',.12),[clip],start);
    duration=mix.end-start+.06
   }catch(e){console.warn('Halftime voice unavailable',key,e)}
  }
  if(!active()||token!==generation||paused)return;
  begin=performance.now();until=begin+1000*duration+(turn?670:240)
 }
 function select(i){
  if(i>=pages.length)return close();
  index=Math.max(0,i);turn=0;looped=false;paused=false;toggle.textContent='Pause';
  const page=pages[index];reel?.pause();
  panel.hidden=page.clip!=null;
  if(panel.hidden)reel.show(page.clip,page.clip%3);
  else{
   panel.querySelector('b').textContent=page.title;
   panel.querySelector('span').textContent=page.big;
   panel.querySelector('em').textContent=page.note
  }
  $('.htCrew').textContent=page.stamp?'Replay · '+page.stamp:'SR / Studio';
  $('#htCount').textContent=(index+1)+' / '+pages.length;
  root.querySelectorAll('[data-part]').forEach((b,j)=>b.setAttribute('aria-current',j===index));
  bar.value=0;speak()
 }
 function pause(){
  if(paused)return;
  paused=true;generation++;clearAir();reel?.pause();toggle.textContent='Resume'
 }
 function visibility(){if(document.hidden)pause()}
 function tick(now){
  if(!active()){reel?.pause();document.removeEventListener('visibilitychange',visibility);return}
  if(!paused){
   if(until)bar.value=(turn+clamp((now-begin)/(until-begin),0,1))*.5;
   if(panel.hidden&&reel.ended&&!looped){looped=true;reel.show(pages[index].clip,(pages[index].clip+1)%3)}
   if(until&&now>=until){if(!turn){turn=1;speak()}else select(index+1)}
  }
  if(!closed)frame=requestAnimationFrame(tick)
 }
 toggle.onclick=()=>{
  if(!paused)return pause();
  paused=false;toggle.textContent='Pause';if(panel.hidden)reel.resume();speak()
 };
 root.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>select(+b.dataset.part));
 $('#htNext').onclick=()=>select(index+1);$('#htPrev').onclick=()=>select(index-1);
 $('#secondHalf').onclick=close;
 const label=()=>audioBtn.textContent=settings.sound?'Mute':'Sound on';
 audioBtn.onclick=()=>{settings.sound=!settings.sound;saveSettings();label();if(!paused)speak()};
 label();document.addEventListener('visibilitychange',visibility);select(0);frame=requestAnimationFrame(tick)
}

// Only complete, recorded utterances qualify in field audio mode.
// Never splice names or synthesized numbers into the PA recordings.
const FieldAudio=(()=>{
 let epoch=0,lastDown=-Infinity;
 const playing=new Set(),last=new Map();
 function stop(){
  epoch++; // Crowd stingers also call stop(). Preserve booth memory.
  for(const node of playing)node.stop();
  playing.clear();last.clear()
 }
 async function play(key,volume,wait=0,interval=0){
  if(!settings.sound||document.hidden||performance.now()-(last.get(key)??-Infinity)<interval)return;
  const ctx=audio();if(!ctx)return;
  last.set(key,performance.now());
  const token=epoch;
  try{
   const clip=await paClip(ctx,'radio:'+key);
   if(epoch!==token||!settings.sound||document.hidden)return;
   const node=ctx.createBufferSource(),gain=ctx.createGain();
   node.buffer=clip;node.connect(gain).connect(ctx.destination);
   const t=ctx.currentTime+wait;
   gain.gain.setValueAtTime(volume,t);
   gain.gain.setValueAtTime(volume,t+clip.duration*.74);
   gain.gain.linearRampToValueAtTime(0,t+clip.duration);
   node.onended=()=>playing.delete(node);playing.add(node);node.start(t)
  }catch(e){console.warn('Field recording',e)}
 }
 // AFN excerpts are whole calls. Keep the read, response and next down
 // in the same queue so a snap can clear stale analysis.
 const counts=new Map(),recent=new Map();
 let lastRoutine=-Infinity,lastLive=-Infinity;
 // Keep natural pauses and vary the next call even when a crowd cue
 // interrupts the previous one. Clock is local and independent of physics.
 function pick(...pool){
  const tag=pool.join('|'),i=counts.get(tag)||0;
  counts.set(tag,i+1);
  return pool.slice(i%pool.length).concat(pool.slice(0,i%pool.length)).sort((a,b)=>(recent.get(a)??-Infinity)-(recent.get(b)??-Infinity))[0]
 }
 function down(d,need,goal){
  if(d===1)return [need===10&&!goal?pick('af_firstTen','af_first','humanFirstB','humanFirst'):pick('af_first','humanFirstB','humanFirst')];
  if(d===2)return [pick('af_second','af_secondB')];
  if(d===3)return [need>=8?'af_thirdLong':pick('af_third','af_thirdB','humanThird')];
  if(d===4)return [need<=2?'af_shortDown':pick('af_fourth','af_fourthB')];
  return []
 }
 function route(lines){
  const words=lines.flatMap(l=>l.keys),now=performance.now();
  const has=(...keys)=>keys.some(k=>words.includes(k));
  const tagged=words.find(k=>typeof k==='string'&&k.startsWith('af_')&&!/^af_(first|second|third|fourth|shortDown)/.test(k));
  const call=words.find(k=>/^(human(First|Third)|af_(first|second|third|fourth|shortDown))/.test(k));
  const out=[];
  function add(key,kind='result',interval=0){
   const major=score||has('pickB','intercept','pick','strip52','loose');
   const gap=major?9500:kind==='analyst'?105000:kind==='down'?70000:58000;
   if(!key||!Object.hasOwn(window.radioCalls,key)||now-(recent.get(key)??-Infinity)<Math.max(gap,interval))return;
   if(!major&&!out.length&&now-lastRoutine<(live?5700:2400))return;
   if(live&&!major&&now-lastLive<8000)return;
   if(live)lastLive=now;
   lastRoutine=now;recent.set(key,now);
   out.push(phrase([key],kind,kind==='result'?.32:.04))
  }
  const reply=(...options)=>add(pick(...options),'analyst',23000);
  const gain=words.find(k=>typeof k==='string'&&k.startsWith('gain56_'));
  const yards=gain?Number(gain.slice(7)):null;
  const score=has('endzone','scoreB','td');
  const live=lines.some(l=>l.kind==='live');
  if(score){
   add(pick('af_td','humanTD','humanStadium'));play('humanRoar',.22,.16,3900)
  }else if(has('loose','strip52'))add('humanLoose','result',2200);
  else if(has('pickB','intercept','pick')){
   add('af_int','result',5000)
  }else if(has('sack','sacked')){
   add('humanSack');reply('af_protect')
  }else if(has('inc','incomplete','bat52','out','toss')){
   add(pick('af_inc','af_inc2'));
   if(has('danger56'))reply('af_close','af_near')
  }else if(has('review52'))add('af_refs');
  else if(has('recover','converts'))add('humanPraise','result',11000);
  else if(has('caught','secure','pop','tight'))add(pick('af_caught','af_catchB'),'result',950);
  else if(has('scrambling'))add('af_takeoff','result',5500);
  else if(has('kick'))add('af_kick');
  else if(has('return')&&S.st?.type==='punt')add('af_puntReturn');
  else if(has('deep','go','deep2','launch','quick','fire','fires','middle')){
   if(S.line?.nearest<1.75)add('af_pressure','result',6000);
   else if(has('deep','go','deep2','launch'))add('af_deep','result',14000);
   else add('af_read','result',8000)
  }else if(has('open','room','long','cut','toe')){
   add(pick('humanGo','humanRun','af_room'),'result',7200)
  }else if(has('ground','give')||words.some(k=>/^rb/.test(k))){
   if(S.P?.C?.width>=30)add('af_outside','result',7000)
  }else if(has('air','snapA','pocket')||(!call&&words.length===1&&words.some(k=>/^qb/.test(k)))){
   if(!airLine)add(pick('af_ready','af_passReady','af_action'),'result',17500)
  }else if(tagged)add(tagged,'result',1600);
  else if(yards!==null){
   if(yards===0)add('af_nothing','result',6500);
   else if(yards>0&&yards<=3&&has('stop'))add('af_short');
   else if(has('run56')&&yards>=7){
    add('af_greatRun','result',8000);
    if(yards>=12)reply('af_hole','af_room','af_ground')
   }else if(has('completion56')&&yards>=5){
    if(has('yac56'))reply('af_passRun','af_momentum');
    else if(yards>=15)reply('af_momentum','humanWow')
   }
  }
  if(!out.length&&call==='af_firstTen'&&S.P?.goal<=28&&!(S.P?.goal<=10))reply('af_zone','af_pos');
  if(!score&&call&&now-lastDown>16500&&!out.length){
   add(call,'down');if(out.length)lastDown=now
  }
  if(!out.length&&has('tip52'))add('humanWhoa','result',11000);
  return out
 }
 function ruling(ids){
  const k=String(ids[0]);
  if(k==='yes'||k==='no'){
   if(ids.includes('goal'))return ['af_td'];
   const d=ids.find(x=>/^down[1-4]$/.test(x));
   const yard=k==='yes'?(ids.includes('dist5')?'af_five':ids.includes('dist10')?'af_ten':''):'';
   return [...(yard?[yard]:[]),...(d?down(+d.at(-1)):[])]
  }
  const violation=k.replace(/(attack|defend)$/,'');
  const clip={hold:'af_holdB',defHold:'af_holdB',dpi:'af_dpi',falseStart:'af_falseB',mask:'af_face',illegal:'af_contact'}[violation];
  return ['humanWhistle',clip||pick('af_flagB','af_flag','af_penalty','af_checkB')]
 }
 return {route,play,down,stop,ruling}
})();
