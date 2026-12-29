// Run with node --test tests/catch.test.cjs. No browser or packages needed.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('index.html');
const styles=source.slice(source.indexOf('const catchStyles='),source.indexOf('function catchUI()'));
const S={};
const noop=()=>{};
const bounce=source.slice(source.indexOf('function bounceBall('),source.indexOf('function kickPoint('));
const {Grip101,Edge100,Rebound102}=vm.runInNewContext(
 styles+'\n'+bounce+'\n'+read('rebound102.js')+'\n'+read('edge100.js')+'\n'+read('grip101.js')+'\n;({Grip101,Edge100,Rebound102})',{
 S,match:null,view:{},QX:90,LOS:190,driveBody:noop,checkBoundary:noop,gravity:10.73,clamp:(x,l,h)=>Math.min(h,Math.max(l,x)),smooth:t=>t*t*(3-2*t),
 lerp:(a,b,t)=>a+(b-a)*t,gap:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
 inertia:a=>1+.12*(a.force||0),jumpHeight:(y,t)=>Math.max(0,y-5.365*t*t),
 wx:x=>x,wz:z=>z,Gridiron:{targetHeight:()=>1.4},YD:3.4,separate:noop,
 onDefense:()=>true,notifyDef:noop,radioCatch:noop,ui:noop,sfx:{thud:noop,catchBall:noop}
});
test('mirrored drag, near miss, one-foot rule and back line',()=>{
 for(const side of [-1,1]){
  const path={x:side*24.51,z:-4.42,vx:side*7.26,vz:-.88};
  const drag=Edge100.plan(path,75,0,2);
  assert.ok(drag.ok&&drag.trail>drag.feet[1].clearance);
  path.x+=side*.06;
  assert.equal(Edge100.plan(path,75,0,2).ok,false);
  assert.equal(Edge100.plan(path,75,0,1).ok,true);
 }
 assert.equal(Edge100.plan({x:0,z:-19.9,vx:0,vz:-2},10,2,2).ok,false);
});
function attempt({speed=8,age=.135,t=.045,dist=.92,hands=0,style=0,across=0}={}){
 const a={x:-dist,z:0,vx:speed,vz:across,r:.45,side:'d'};
 const c={x:0,z:0,vx:0,vz:0,r:.45,side:'o'};
 const f={o:[c],d:[a],runner:c,car:['o',0],all:[c,a]};
 Object.assign(S,{line:{},P:{C:{},rec:[{hands}]},unit:[a],pick:0,ph:'fly',F:f,t:1-age,
 th:{i:0,style,x:0,y:0,mode:0,dist:40},out:{kind:'comp'}});
 if(age>=0)Grip101.strike();
 S.t=1;S.ph='catch';Grip101.begin(f,c);
 const broken=Grip101.test(f,t);
 if(broken){
  assert.equal(S.out.kind,'inc');assert.equal(f.runner,null);
  assert.ok(f.rebound102.live&&f.loose&&!f.fumble);assert.equal(Grip101.test(f,t),false)
 }
 return broken
}
test('same contact, different timing and leverage',()=>{
 assert.equal(attempt(),true);
 assert.equal(attempt({age:-1}),false);
 assert.equal(attempt({age:.41}),false);
 assert.equal(attempt({dist:1.14}),false);
 assert.equal(attempt({speed:-8}),false);
 assert.equal(attempt({across:11}),false);
 assert.equal(attempt({t:.17,speed:14}),false);
 assert.equal(attempt({speed:12,age:-1}),true)
});
test('hands and catch choice can protect the ball',()=>{
 assert.equal(attempt({speed:7.6,hands:1}),false);
 assert.equal(attempt({speed:7.6,hands:-1}),true);
 assert.equal(attempt({speed:6.5,style:0}),false);
 assert.equal(attempt({speed:6.5,style:3}),true)
});
function deflection(side,x=0,y=1.42,z=-8){
 const source={side:'o',x:3,z:-8,vx:0,vz:0},db={...source,side:'d',x:-3};
 const target={...source,x:0,side},o=[source],d=[db];
 (side==='o'?o:d).push(target);
 const f={o,d,all:[...o,...d],loose:{x,y,z,vx:0,vy:0,vz:0,angle:0,w:8,bounces:0}};
 Object.assign(S,{line:{},P:{C:{},goal:45,ytg:7,rec:[{},{}]},ph:'catch',F:f,t:2,tc:0,
  th:{i:0,catchable:true},out:{kind:'inc',jr:0,jd:0},tip:[x,y,z],cdir:[0,-1],defending:side==='d'});
 Rebound102.open(f);
 Object.assign(f.loose,{vx:0,vz:0,vy:-.1});
 for(let i=0;i<100&&f.rebound102.live;i++){S.tc+=1/120;S.t+=1/120;Rebound102.step(f,1/120)}
 return {f,target}
}
test('second receiver and defensive return each take possession at the new spot',()=>{
 for(const side of ['o','d']){
  const {f,target}=deflection(side);
  assert.equal(f.runner,target);
  assert.equal(f.loose,null);assert.equal(f.startZ,-8);
  assert.equal(f.car[1],1);assert.equal(S.tc,0);
  assert.equal(S.out.kind,side==='d'?'int':'comp');
  assert.equal(side==='d'?S.pick:S.th.i,1);
  assert.equal(f.direction,side==='d'?1:-1);
  assert.ok(S.th.ta>2)
 }
});
test('grass, soft turf contact, sideline and end line kill the pass permanently',()=>{
 for(const coords of [[0,.13,-8],[0,.122,-8],[26,1,-8],[-26,1,-8],[0,1,-55]]){
  const {f}=deflection('d',...coords);
  assert.equal(f.rebound102.live,false);
  assert.ok(f.deadAt>0);
  Object.assign(f.loose,{x:0,y:1.4,z:-8,vy:0});
  Rebound102.step(f,.23);
  assert.equal(S.out.kind,'inc');assert.ok(!f.runner&&!f.fumble)
 }
});
