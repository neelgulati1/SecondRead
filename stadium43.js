// Stadium sound uses only embedded clips and local Web Audio nodes.
let livePA=null,lastLine=-1;
const paCache=new Map();
function stopPA(){
 if(!livePA)return;
 livePA.disconnect();livePA=null
}
async function paClip(a,n){
 if(!paCache.has(n)){
  const buf=Uint8Array.from(atob(window.paCalls[n]),c=>c.charCodeAt(0));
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
 if(!S.pendingDecision)stadiumCall(clips,home,wheel?1:.58);
 const model=actor?.g||(actor&&S.line?fieldModel(actor):null);
 if(wheel&&side===0&&model?.userData?.spine)S.moment={title,model}
}
function cheerButton(){
 if(!S.moment||$('#celebrate43'))return;
 const b=document.createElement('button');b.id='celebrate43';b.className='btn';b.textContent='★ Celebrate';b.onclick=()=>showMoves();
 $('#res').append(b)
}
const dances=['Flex','Salute','Hype','Shuffle'];
function showMoves(){
 if(S.ph!=='res'||S.review||!S.moment||S.party)return;
 const panel=document.createElement('div');panel.id='dance43';
 panel.innerHTML='<div class="wheel43" role="group" aria-label="Choose a celebration">'+dances.map((name,i)=>'<button data-move="'+i+'"><small>'+(i+1)+'</small>'+name+'</button>').join('')+'<b>★</b></div><div class="danceLabel">'+S.moment.title+'</div><button class="btn alt" data-close>Back</button>';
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
// Render only the cutaway pose. Save and restore all transforms so replays stay authentic.
function showDance(){
 const a=S.party,g=S.moment.model,u=g.userData,t=(performance.now()-a.start)/1000,j=a.move;
 if(j>=0&&t>2.65||j<0&&t>12){endMoves();return false}
 const shot=new THREE.PerspectiveCamera(36,cam.aspect,.08,380),flat=shot.aspect>1;
 const saved=[...u.details,g,u.spine,u.head,u.l,u.r,u.kl,u.kr,u.al,u.ar,u.fl,u.fr,u.bootl,u.bootr].map(o=>[o,o.position.clone(),o.quaternion.clone(),o.visible]);
 const hidden=[...people.filter(p=>p!==g),ball,...tagSprites.map(o=>o.s),...markers,myRing,proRing,passRing,selectedRing,hintRing,routeGroup,arcLine,landRing,zone,reticle].filter(o=>o.visible);
 const z=clamp(g.position.z,-(S.P.goal||60)-6,104-(S.P.goal||60)),x=g.position.x;
 const ease=smooth(t/.38),wave=Math.sin(t*8),step=Math.sin(t*11),bump=Math.abs(step),spin=j===3?smooth((t-1.14)/.8)*Math.PI*2:0;
 try{
  hidden.forEach(o=>o.visible=false);g.visible=true;u.details.forEach(o=>o.visible=true);
  g.position.set(x+(j===3?.35*wave:0),j===3?.085*bump:0,z);g.rotation.set(0,Math.PI+.19*Math.sin(1.8*t)+spin,0);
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
  const dist=(flat?5.06:j<0?7.6:5.85)-.42*Math.min(1,t/2);
  shot.position.set(x+Math.sin(t*.76)*.86,.97,z+dist);
  shot.lookAt(x+(flat&&j<0?.82:0),flat||j>=0?1.23:.15,z);renderer.render(scene,shot)
 }finally{
  hidden.forEach(o=>o.visible=true);
  for(const [o,pos,quat,v] of saved){o.position.copy(pos);o.quaternion.copy(quat);o.visible=v}
 }
 return true
}
