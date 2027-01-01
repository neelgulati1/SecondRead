const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function field(){
 const a={x:0,z:0,side:'d',vx:0,vz:1,r:.6},b={x:0,z:1.2,vx:0,vz:0,r:.6};
 const runner={x:.2,z:.75,side:'o',r:.45};
 const S={ph:'catch',t:.6,P:{C:{run:true}},defending:true,unit:[a],pick:0,line:{qb:{x:0,z:6},dl:[a],ol:[b]},F:{o:[runner],runner}};
 const api=vm.runInNewContext(fs.readFileSync(require.resolve('../rush114.js'),'utf8')+';Rush114',
 {S,onDefense:()=>true,notifyDef(){},$:()=>null,footing:()=>1,defVector:()=>[0,0],driveBody(){},
 gap:(x,y)=>Math.hypot(x.x-y.x,x.z-y.z),clamp:(x,l,h)=>Math.max(l,Math.min(h,x)),lerp:(a,b,t)=>a+(b-a)*t,smooth:x=>x});
 return {S,a,b,runner,api}
}
test('a handoff preserves the original blocker and a stopped move can be countered',()=>{
 const {S,a,api}=field();
 S.ph='live';api.call(1);assert.ok(api.step(a,S.line,.3,.01));
 S.ph='catch';api.call(0);assert.equal(a.queue114,0);
 assert.ok(api.step(a,api.line(),.87,.01));assert.ok(a.move114.counter);assert.equal(a.move114.slot,0);
 assert.ok(Number.isFinite(a.move114.dir))
});
test('the runner cannot trigger a shed and ordinary catches and recoveries keep their controls',()=>{
 const {S,a,b,api}=field();
 b.z=4;api.call(2);assert.equal(api.step(a,api.line(),.61,.01),false);
 b.z=1.2;assert.ok(api.step(a,api.line(),.62,.01));assert.equal(a.move114.slot,0);
 S.F.recovery=true;assert.equal(api.available(),false);
 S.F.recovery=false;S.P.C.run=false;assert.equal(api.available(),false)
});
