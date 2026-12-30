// Manual second effort, measured on the live forward-pass clock.
const Tip103=(()=>{
 function active(){
  return S.ph==='catch'&&!S.review&&!S.modal&&!qbOnly()&&S.F?.rebound102?.live
 }
 function hud(){
  const bar=$('#secondEffort'),live=active();
  bar.hidden=!live;
  if(!live)return;
  const v=S.F.rebound102;
  $('#pad').hidden=!v.mine;
  bar.firstElementChild.textContent=v.mine?'C · Nearest':'C · Switch';
  for(const b of bar.children)b.disabled=!!v.action
 }
 function input(key){
  if(!active())return;
  const f=S.F,v=f.rebound102,b=f.loose;
  if(v.action)return;
  const side=userSide(),list=v.players.filter(r=>r.p.side===side&&r.p.cool<=0&&Math.abs(r.p.x)<26);
  // A player still staggering from the hit cannot launch a second effort.
  const free=list.filter(r=>!r.same||v.age>=r.delay);
  const options=(free.length?free:list).sort((a,d)=>gap(a.p,b)-gap(d.p,b));
  if(!options.length)return;
  if(!v.mine||key==='c'||key==='tab'){
   v.mine=key==='tab'?options[(options.indexOf(v.mine)+1)%options.length]:options[0];
   if(side==='d')S.pick=f.d.indexOf(v.mine.p)
  }
  if(key==='jump'||key==='dive'){
   const r=v.mine,p=r.p;
   if(r.same&&v.age<r.delay)return;
   const [x,z]=stick(),direct=Math.hypot(x,z)>.25;
   const dx=direct?x:b.x+b.vx*.15-p.x,dz=direct?z:b.z+b.vz*.15-p.z,d=Math.hypot(dx,dz)||1;
   const a=v.action={p,kind:key,t:S.t,x:dx/d,z:dz/d};
   if(key==='dive'){
    const push=clamp(3.6+.55*(p.vx*a.x+p.vz*a.z)+.4*(p.ath||0),2.5,7.5);
    p.vx=a.x*push;p.vz=a.z*push
   }
  }
  hud()
 }
 function stick(){
  if(S.defending)return defVector();
  const [x,z]=direction(),e=cam.matrixWorld.elements;
  const n=Math.hypot(e[0],e[2])||1;
  return [(x*e[0]-z*e[2])/n,(x*e[2]+z*e[0])/n]
 }
 function move(v,b,h){
  const r=v.mine,p=r.p,a=v.action;
  if(a&&a.kind==='dive'){
   const drag=Math.exp(-h*(S.t-a.t<.35?1.15:8));
   p.vx*=drag;p.vz*=drag;p.x+=p.vx*h;p.z+=p.vz*h;r.pursue=true;return
  }
  const [x,z]=stick(),n=Math.hypot(x,z);
  if(n<.15||r.same&&v.age<r.delay)return;
  const speed=(keys.shift?9.35:8.2)/Math.max(1,n);
  plant(p,x*speed,z*speed,h,a?5:18);p.x+=p.vx*h;p.z+=p.vz*h;r.pursue=true
 }
 function reach(a,t,dx,dz,y,relative,skill){
  if(a.kind==='jump'){
   const lift=Math.max(0,1-((t-.235)/.235)**2);
   if(y<.57+lift*.66||y>2.41+lift*.72)return -1;
   return .92+.18*lift-.021*relative-.29*Math.abs(y-1.71-.66*lift)+.08*skill-Math.hypot(dx,dz)
  }
  if(t<.055||t>.455)return -1;
  const extend=smooth(clamp(t/.225,0,1)),lower=smooth(clamp((t-.125)/.33,0,1));
  const height=1.39-.98*lower;
  if(y>height+.61||y<Math.max(.21,height-.95))return -1;
  const along=dx*a.x+dz*a.z,across=dx*a.z-dz*a.x;
  return .72+.085*skill-.017*relative-Math.hypot(along-(.34+extend*1.02),across*1.14,(y-height)*.69)
 }
 function dive(g,t,x,z,point,secured){
  const u=g.userData;
  const load=smooth(clamp(t/.20,0,1)),land=smooth(clamp((t-.17)/.31,0,1));
  const rise=smooth(clamp((t-.57)/.38,0,1)),w=1-rise;
  const yaw=Math.atan2(-x,-z),d=yaw-g.rotation.y;
  g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*smooth(clamp(t/.135,0,1))*w;
  // Rotate about the pelvis rather than sweeping the feet underground.
  const tilt=load*(1.17+.34*land)*w;
  g.rotation.x=-tilt;
  g.position.y=lerp(g.position.y,1-.986*Math.cos(tilt)+.13*Math.sin(Math.PI*load)-.74*land,w);
  g.position.x-=x*.986*Math.sin(tilt);g.position.z-=z*.986*Math.sin(tilt);
  const blend=load*w;
  u.spine.rotation.x=lerp(u.spine.rotation.x,.10+.04*land,blend);
  u.head.rotation.x=lerp(u.head.rotation.x,.49-.31*land,blend);
  u.spine.rotation.z+=.13*land*blend;
  for(const k of ['l','r']){
   const s=k==='l'?-1:1;
   u[k].rotation.set(lerp(u[k].rotation.x,.045+s*.11+.44*rise,blend),0,s*.13*blend);
   u['k'+k].rotation.x=lerp(u['k'+k].rotation.x,-.53+s*.22-.52*rise,blend);
   u['boot'+k].rotation.x=lerp(u['boot'+k].rotation.x,-.44,blend);
   u['a'+k].rotation.x=lerp(u['a'+k].rotation.x,2.88-.68*land,blend);
   u['f'+k].rotation.x=lerp(u['f'+k].rotation.x,.19+.8*land,blend)
  }
  if(secured){
   const tuck=smooth(clamp((t-secured.at-.034)/.26,0,1));
   u.spine.updateWorldMatrix(true,false);
   const pocket=u.spine.localToWorld(new V3(.08,lerp(1.19,.51,tuck),lerp(-.22,-.28,tuck)));
   pocket.y=Math.max(.22,pocket.y);
   const aim=new V3(secured.x,secured.y,secured.z).lerp(pocket,tuck);
   point.lerp(aim,w)
  }
  if(point){
   u.spine.updateWorldMatrix(true,false);
   Athletic.hands(g,point,w*(secured?1:load*(1-land)));
   if(secured){
    // Carry the ball between the gloves while rotating into the landing.
    const grip=u.hl.getWorldPosition(new V3()).lerp(u.hr.getWorldPosition(new V3()),.5);
    grip.y=Math.max(.19,grip.y);
    point.lerp(grip,w*smooth(clamp((t-secured.at)/.06,0,1)))
   }
  }
 }
 function sliding(f){
  const a=f?.rebound102?.action;
  return a?.kind==='dive'&&a.secured&&S.t-a.t<.82
 }
 function slide(f,c,h){
  const a=f.rebound102.action,t=S.t-a.t;
  const damp=Math.exp(-h*(t<.32?2:8));
  c.vx*=damp;c.vz*=damp;
  if(t>=.33){
   if(!a.spot)a.spot={z:c.z};
   const touched=f.all.some(p=>p.side!==c.side&&gap(p,c)<=p.r+c.r+.17);
   if(touched||match?.season&&['prep','college'].includes(season?.career?.level)){
    f.spotZ=a.spot.z;
    endRun(f,touched?'Down by contact':'Down');return
   }
  }
 }
 function render(f){
  const v=f.rebound102,a=v.action;
  if(v.live&&v.mine){
   const p=v.mine.p;selectedRing.visible=passRing.visible=true;
   putRing(selectedRing,p.x,p.z,1.13);putRing(passRing,f.loose.x,f.loose.z,.63)
  }
  if(!a)return;
  const t=S.t-a.t,g=fieldModel(a.p);
  if(!g||t>.95||f.wrap||f.tk||f.fumble)return;
  if(a.kind==='dive')dive(g,t,a.x,a.z,v.live||v.winner===a.p?ball.position:null,a.secured);
  else if(t<.47){
   const lift=.66*Math.max(0,1-((t-.235)/.235)**2);
   leap(g,lift);
   if(v.winner===a.p)ball.position.y+=lift*smooth(clamp(S.tc/.15,0,1));
   if(v.live||v.winner===a.p)Athletic.hands(g,ball.position,1-smooth(clamp((t-.32)/.15,0,1)))
  }
 }
 return {active,hud,input,move,reach,dive,render,sliding,slide}
})();
