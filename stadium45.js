// Stadium sound uses only embedded clips and local Web Audio nodes.
let livePA=null,lastLine=-1;
const paCache=new Map();
function stopPA(){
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
 const a=S.party,g=S.moment.model,u=g.userData,t=(performance.now()-a.start)/1000,j=a.move;
 if(j>=0&&t>2.65||j<0&&t>6){endMoves();return false}
 if(j<0)return false;
 const saved=[...u.details,g,u.spine,u.head,u.l,u.r,u.kl,u.kr,u.al,u.ar,u.fl,u.fr,u.bootl,u.bootr].map(o=>[o,o.position.clone(),o.quaternion.clone(),o.visible]);
 
 const z=g.position.z,x=g.position.x,held=ball.visible&&S.F?.runner&&fieldModel(S.F.runner)===g,ballPos=ball.position.clone();
 const ease=smooth(t/.38),wave=Math.sin(t*8),step=Math.sin(t*11),bump=Math.abs(step),spin=j===3?smooth((t-1.14)/.8)*Math.PI*2:0;
 try{
  g.visible=true;u.details.forEach(o=>o.visible=true);
  g.position.set(x+(j===3?.35*wave:0),j===3?.085*bump:0,z);g.rotation.set(0,Math.atan2(x-cam.position.x,z-cam.position.z)+.19*Math.sin(1.8*t)+spin,0);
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
  renderer.render(scene,cam)
 }finally{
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
 return settings.sound&&!S.review&&!S.booth&&!S.ruling&&!S.pendingDecision&&!S.modal&&!document.hidden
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
 const span={start,length:end-start};voiceEdges.set(b,span);return span
}
function voiceStrip(a){
 const input=a.createBiquadFilter(),presence=a.createBiquadFilter(),comp=a.createDynamicsCompressor(),output=a.createGain();
 input.type='highpass';input.frequency.value=78;
 presence.type='peaking';presence.frequency.value=2400;presence.gain.value=1.6;presence.Q.value=.82;
 comp.threshold.value=-19;comp.knee.value=14;comp.ratio.value=3.2;comp.attack.value=.008;comp.release.value=.15;
 output.gain.value=.88;input.connect(presence).connect(comp).connect(output).connect(a.destination);
 return {input,output}
}
function mixPhrase(a,strip,line,clips,start){
 let source;
 const rate=line.kind==='analyst'?1:1.006+.054*line.heat;
 for(let i=0;i<clips.length;i++){
  const clip=clips[i],span=speechSpan(clip),env=a.createGain();
  source=a.createBufferSource();source.buffer=clip;source.playbackRate.value=rate;
  const end=start+span.length/rate;
  env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(.96+.14*line.heat,start+.007);
  env.gain.setValueAtTime(.96+.14*line.heat,Math.max(start+.008,end-.015));env.gain.linearRampToValueAtTime(0,end);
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
   airLine=null;airBus=null;strip.output.disconnect();drainAir()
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
 if(replace)airQueue=[];
 for(const line of lines){
  if(line.keys.length&&line.keys.every(k=>Object.hasOwn(window.radioCalls,k)))airQueue.push(line)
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
 const key=film.find(k=>!history.recent.includes(k));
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
 else if(S.th.dist>23*YD||S.th.sep<5)liveCall([chooseLine('pop','tight','secure')],.91)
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
 return {words:words.flat(),heat,td,conversion:!!m.conversion,stars:currentStars(m)}
}
function resultLines(m,report){
 const {words,heat,td,conversion,analysis}=report;
 const lines=[];let segment=[];
 for(const key of [...words,'|']){
  if(key!=='|'){segment.push(key);continue}
  if(segment.length)lines.push(phrase(segment,'result',lines.length?heat*.48:heat));
  segment=[]
 }
 if(analysis){
  const name=analysis.star?.name;
  // A statistic about the passer may follow a call naming the receiver.
  if(!analysis.named&&name?.length&&!words.includes(name[0]))lines.push(phrase(['focus',name],'intro'));
  lines.push(phrase(['analyst_'+analysis.key],'analyst',.05))
 }
 const down=td||conversion?[]:compactDown(m);
 if(down.length)lines.push(phrase(down,'down',.09));
 return lines
}
function reportDown(m,report){
 if(!report)return;
 const lines=resultLines(m,report);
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
