const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const game=read('index.html'),grid=read('grid94.js');
const section=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
function start(sky='Day'){
 const keys={},thumb={x:0,z:0},a={x:0,z:-4,vx:0,vz:0,r:.455,index:0};
 const S={defending:true,ph:'live',t:1,pick:0,P:{goal:60},unit:[a]};
 const api=vm.runInNewContext([
  section(game,'function footing()','function impact('),
  section(grid,'function accelerate(','function pursue('),
  'const Gridiron={accelerate};',
  section(game,'function defVector()','function tackle()'),
  section(game,'function userPlant111','function coverStep('),
  '({manualDef,align111})'
 ].join('\n'),{S,keys,thumb,fieldWeather:()=>({sky}),onDefense:()=>true,
 gap:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),lerp:(a,b,k)=>a+(b-a)*k,clamp:(x,l,h)=>Math.max(l,Math.min(h,x)),smooth:x=>x*x*(3-2*x)});
 return {a,S,thumb,keys,advance(n,pre=false){let last;while(n--)last=(pre?api.align111:dt=>api.manualDef(a,dt))(1/120);return last}}
}
test('a planted reversal changes direction without teleporting or raising sprint speed',()=>{
 const {a,keys,advance}=start();assert.equal(advance(1),false);
 keys.w=keys.shift=true;advance(120);assert.ok(a.vz>9.4&&a.vz<=9.45);
 keys.w=false;keys.s=true;advance(1);assert.ok(a.vz>0);advance(20);assert.ok(a.vz<0);
 keys.s=false;advance(18);assert.ok(Math.abs(a.vz)<.2);assert.equal(advance(10),false);
 keys.x=true;assert.equal(advance(120),true);keys.d=true;advance(60);assert.ok(Math.abs(a.vx+5.35)<.02)
});
test('pre-snap alignment stays onside, within reach and outside another player',()=>{
 const {a,S,keys,advance}=start();S.ph='pre';S.unit.push({...a,index:1,z:-2});
 keys.w=true;advance(150,true);assert.ok(a.z<=-2.95&&a.z>-4);
 keys.w=false;keys.d=true;advance(150,true);
 assert.ok(Math.hypot(a.x,a.z+4)<=3.5001);
 S.unit.pop();keys.d=false;keys.w=true;advance(150,true);assert.ok(a.z<=-a.r)
});
test('camera-relative touch and keyboard steering retain traction and recovery',()=>{
 const dry=start(),snow=start('Snow');for(const state of [dry,snow]){
  state.S.camera={yaw:Math.PI/2};state.thumb.z=-1;state.advance(10);
  assert.ok(state.a.vx>0&&Math.abs(state.a.vz)<.001)
 }
 assert.ok(dry.a.vx>snow.a.vx);dry.a.diveEnd=1.2;dry.thumb.z=1;dry.advance(10);assert.ok(dry.a.vx>0)
});
