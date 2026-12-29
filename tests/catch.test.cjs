// Run with node --test tests/catch.test.cjs. No browser or packages needed.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('index.html');
const styles=source.slice(source.indexOf('const catchStyles='),source.indexOf('function catchUI()'));
const S={};
const noop=()=>{};
const {Grip101,Edge100}=vm.runInNewContext(
 styles+'\n'+read('edge100.js')+'\n'+read('grip101.js')+'\n;({Grip101,Edge100})',{
 S,gravity:10.73,clamp:(x,l,h)=>Math.min(h,Math.max(l,x)),smooth:t=>t*t*(3-2*t),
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
 const f={d:[a],runner:c,car:['o',0],all:[c,a]};
 Object.assign(S,{P:{C:{},rec:[{hands}]},unit:[a],pick:0,ph:'fly',F:f,t:1-age,
 th:{i:0,style,x:0,y:0,mode:0,dist:40},out:{kind:'comp'}});
 if(age>=0)Grip101.strike();
 S.t=1;S.ph='catch';Grip101.begin(f,c);
 const broken=Grip101.test(f,t);
 if(broken){
  assert.equal(S.out.kind,'inc');assert.equal(f.runner,null);
  assert.ok(f.loose&&!f.fumble);assert.equal(Grip101.test(f,t),false)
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
