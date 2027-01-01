// One opener and one counter against the same block. Contact and clearance
// still go through the normal line solver, including help from the guard.
const Rush114=(()=>{
 const labels=['Swim','Bull','Spin'];
 const spans=[.45,.56,.62];
 // Display only legal inputs. Keep the buttons mounted while a pointer is down.
 function prompt(root,used=-1,queued=-1,online=false,titleText='Beat the block'){
  if(!root)return;
  if(used===-2){if(!root.hidden)root.hidden=true;return}
  if(!root.firstChild){
   const title=document.createElement('span');
   title.setAttribute('role','status');root.append(title);
   labels.forEach((name,i)=>{
    const b=document.createElement('button'),key='QER'[i];
    b.innerHTML='<kbd>'+key+'</kbd>'+name;
    b.setAttribute('aria-keyshortcuts',key);
    if(online)b.dataset.key=[15,17,20][i];
    else b.onclick=()=>call(i);
    root.append(b)
   })
  }
  if(root.hidden)root.hidden=false;
  const key=used+':'+queued+':'+titleText;if(root.dataset.mode===key)return;
  root.dataset.mode=key;root.dataset.counter=String(used>=0);
  root.firstChild.textContent=queued>=0?labels[queued]+' queued':used<0?titleText:'Counter';
  for(let i=0;i<3;i++)root.children[1+i].hidden=i===used
 }
 // Preserve OL slot IDs through the exchange, then include stalk blocks.
 function groundLine(ol,receivers,runner){
  return {ol:ol.slice(0,5).concat(receivers.slice(0,5)),qb:runner,ground:true}
 }
 function ground(){
  return S.ph==='catch'&&S.P?.C.run&&!S.F?.recovery&&S.F?.runner?.side==='o'
 }
 function line(){
  return ground()?(S.F.shed118??=groundLine(S.line.ol,S.F.o,S.F.runner)):S.line
 }
 function localCue(){
  const root=$('#rushCue116');
  if(!root||!available()||S.calling||S.booth||S.ruling||S.annulled)return prompt(root,-2);
  const a=S.unit[S.pick],l=line(),m=a?.move114;
  if(!a||a.diveEnd>S.t||(l.ground?a.cool>0||inPile(S.F,a):!l.dl.includes(a)))return prompt(root,-2);
  if(m)return prompt(root,S.t-m.start>=m.span*.28&&stalled(a,l,S.t)?m.n:-2,a.queue114??-1);
  const engaged=l.ol.some(b=>b!==l.qb&&b.z>=a.z-.14&&gap(a,b)<=a.r+b.r+.18);
  const ready=S.ph!=='pre'&&engaged;
  const front=S.line.dl.includes(a)&&(!l.ground||S.F.runner.z>-4);
  prompt(root,ready||front?-1:-2,a.queue114??-1,false,ready?(l.ground?'Shed block':'Beat the block'):'Queue move')
 }
 function onlineCue(m,active,move){
  const root=$('#netCue116');
  if(!active||![1,2].includes(m.phase)||m.jump[1]||m.pile)return prompt(root,-2);
  if(move?.n===-1)return prompt(root,-1,move.status,true);
  if(move)return prompt(root,move.status>=4?move.n:-2,move.status-5,true);
  // A live online rush is committed to its original defender until the snap ends.
  for(const id in m.rush115)return prompt(root,-2);
  // Check the selected defender against the five visible linemen in the
  // same authoritative snapshot, never interpolated client positions.
  const i=m.pick[1],x=m.a[4*i],z=m.a[4*i+1];
  for(let j=m.run?0:6;m.phase===2&&j<=10;j++){
   if(j===5||j===m.carrier||j===2&&m.carrier===5)continue;
   const dz=m.a[4*j+1]-z;
   if(dz>=-.14&&Math.hypot(m.a[4*j]-x,dz)<=(m.run?(i>=18?.61:.455)+(j>=6?.61:.455)+.18:i>=18?1.463:1.295))return prompt(root,-1,-1,true,m.run?'Shed block':'Beat the block')
  }
  prompt(root,i>=18&&(!m.run||m.a[m.carrier*4+1]>-4)?-1:-2,-1,true,'Queue move')
 }
 function stalled(a,l,t){
  const m=a.move114,b=m&&l.ol[m.slot];
  return !!(b&&!m.counter&&!m.clear&&t-m.start<=m.span+.52&&b.z>=a.z-.1&&
   gap(a,b)<=a.r+b.r+.23&&Math.abs(a.x-b.x)<a.r+b.r+.08)
 }
 function queue(a,l,t,n){
  const m=a.move114;
  if(a.diveEnd>t||!Number.isInteger(n)||n<0||n>2)return false;
  if(m&&(n===m.n||t-m.start<m.span*.28||!stalled(a,l,t)))return false;
  a.queue114=a.queue114===n?null:n;
  return true
 }
 function available(){
  return S.defending&&!S.st&&onDefense()&&(['pre','live'].includes(S.ph)||ground())&&!!S.line
 }
 function cycle(){
  if(!available())return;
  switchTo(S.pick>=7?7+(S.pick-6)%4:8);
  localCue()
 }
 function call(n){
  if(!available())return;
  const a=S.unit[S.pick];
  if(!queue(a,line(),S.t,n))return;
  if(!ground()&&!S.line.dl.includes(a))blitz();
  notifyDef(a.queue114==null?'Move cancelled':labels[n]+(a.move114?' · counter queued':' · at contact'));
  hud(a)
 }
 function hud(a){
  const group=$('#moves114');if(!group)return;
  group.hidden=!available();
  if(group.hidden)return;
  const m=a.move114,can=m&&S.t-m.start>=m.span*.28&&stalled(a,line(),S.t);
  for(let i=0;i<3;i++){
   const b=group.children[i],on=(a.queue114??m?.n)===i;
   b.classList.toggle('on',on);b.disabled=!!m&&(!can||i===m.n);
   const label='QER'[i]+' '+labels[i]+(can&&i!==m.n?' ↪':'');
   if(b.textContent!==label)b.textContent=label;
   if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',on)
  }
 }
 function step(a,l,t,h,netX=null){
  if(a.queue114==null&&!a.move114||a.diveEnd>t)return false;
  let m=a.move114;
  const local=netX===null&&a===S.unit[S.pick];
  let counter=false;
  if(m&&!m.counter){
   const age=t-m.start;
   if(age>=m.span*.28&&!stalled(a,l,t)){m.clear=true;a.queue114=null}
   if(!m.clear&&age>=m.span){
    if(a.queue114!=null){counter=true}
    else if(local&&!m.prompt){notifyDef('Blocked · Counter with another move');m.prompt=true}
   }
  }
  if(!m||counter){
   let b,d=Infinity;
   for(const o of l.ol){
    if(o===l.qb||counter&&o!==l.ol[m.slot])continue;
    const dist=gap(a,o);
    if(o.z>=a.z-.14&&dist<=a.r+o.r+(counter?.23:.18)&&dist<d){b=o;d=dist}
   }
   if(!b)return false;
   const n=a.queue114,offset=a.x-b.x;
   const outside=Math.sign(offset)||(typeof a.side==='number'?a.side:Math.sign(a.x))||1;
   const input=local?defVector()[0]:netX||0;
   const dir=Math.abs(input)>.35?Math.sign(input):counter?-m.dir:n===2?-outside:outside;
   const speed=clamp(a.vz/7,0,1),edge=clamp(Math.abs(offset)/1.2,0,1);
   const base=n===1?.32*(1-edge)+.32*speed:n===0?.4*edge+.18*speed:.3*edge+.22*clamp(-dir*b.vx/3,0,1);
   const skill=n===1?(a.force||0)-(b.force||0):(a.tech||0)-(b.tech||0);
   const drive=clamp(.44+base+.22*skill+.22*(b.strain||0)-.12*Math.max(0,b.tech||0),.22,1.25);
   const transfer=counter?clamp(.87-dir*b.vx*.07,.72,1.12):1;
   m=a.move114={n,start:t,span:spans[n],dir,slot:l.ol.indexOf(b),drive:drive*transfer,counter};
   a.queue114=null;
   if(local)notifyDef((counter?'Counter · ':'')+labels[n]+(n===1?' · Drive':' · Turn the corner'))
  }
  const u=(t-m.start)/m.span;
  if(u>=1||l.ol[m.slot]===l.qb)return false;
  const b=l.ol[m.slot],dir=m.dir,q=l.qb;
  const touch=gap(a,b)<=a.r+b.r+.19;
  // Once the defender has cleared the near shoulder, the same blocker
  // needs to reset his feet before refitting. Other blockers stay live.
  if(l.ground&&!m.resetUntil&&u>.18&&touch&&
     (a.z>b.z+.15||Math.abs(a.x-b.x)>(a.r+b.r)*.82&&a.z>b.z-.75)){
   m.resetUntil=t+clamp(.38+.13*m.drive-.08*(b.tech||0),.26,.6);
   m.clear=true;a.queue114=null
  }
  if(m.n===1){
   // Lower the pads and move the blocker with the rush, not through him.
   const align=clamp(1-Math.abs(a.x-b.x)*.85,0,1);
   if(touch&&b.z>a.z){
    const push=Math.sin(Math.PI*u)*align*m.drive*footing();
    b.vz+=h*49*push;b.strain=clamp((b.strain||0)+h*.82*push,0,1)
   }
   driveBody(a,lerp(b.x,q.x,.25),q.z,4+3.8*m.drive,h,17)
  }else{
   const spin=m.n===2,plant=spin&&u<.19;
   const through=(a.x-b.x)*dir>1.19||a.z>b.z+.15;
   const turn=through?smooth(clamp((u-.38)*2,0,1)):0;
   const x=b.x+dir*(plant?-.52:1.84);
   // Plant across the block before turning upfield. Driving directly
   // into a pulling guard lets him carry the defender along with him.
   const z=b.z+(plant?-1.32:through?2.5:l.ground&&u<.42?-.75:.44);
   if(touch&&!plant){
    b.vx-=dir*h*(spin?6:10)*m.drive*(l.ground?2:1);
    b.strain=clamp((b.strain||0)+h*.52*m.drive,0,1)
   }
   driveBody(a,lerp(x,q.x,turn),lerp(z,q.z,turn),3.1+4.75*m.drive,h,18)
   if(l.ground&&touch&&!plant){
    const leverage=clamp((a.x-b.x)*dir,0,1);
    a.vx+=dir*h*15*m.drive*(1-leverage);
    if(leverage>.7)b.hold68=(b.hold68||0)+h*2*m.drive
   }
  }
  return true
 }
 function pose(g,a,now=null){
  const m=a.move114;if(!m||now===null&&S.ph!=='live'&&!ground())return;
  const t=clamp(((now??S.t)-m.start)/m.span,0,1),w=Math.sin(Math.PI*t);
  const u=g.userData,s=m.dir,k=s>0?'l':'r';
  if(m.n===2){
   g.rotation.y+=s*Math.PI*2*smooth(t);
   u.spine.rotation.z+=s*.27*w;
   for(const j of ['l','r']){u['a'+j].rotation.x=lerp(u['a'+j].rotation.x,.48,w);u['f'+j].rotation.x+=.65*w}
  }else if(m.n===0){
   u.spine.rotation.y+=s*.7*w;u.spine.rotation.z-=s*.28*w;
   u['a'+k].rotation.x=lerp(u['a'+k].rotation.x,2.88,w);
   u['a'+k].rotation.z+=s*w*(t-.5)*2.1
  }else{
   u.spine.rotation.x-=w*.3;u.head.rotation.x+=w*.21;
   u.al.rotation.x+=w*.31;u.ar.rotation.x+=w*.31
  }
 }
 return {available,groundLine,line,call,hud,step,pose,queue,stalled,labels,spans,localCue,onlineCue,cycle}
})();
