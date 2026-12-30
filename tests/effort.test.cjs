// node --test tests/effort.test.cjs
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','effort103.js'),'utf8');
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n)),smooth=x=>x*x*(3-2*x);
const S={},panel={children:[],firstElementChild:{}};
const api=vm.runInNewContext(source+'\n;Tip103',{S,clamp,smooth,$:()=>panel,
 qbOnly:()=>!!S.career,userSide:()=>S.defending?'d':'o',
 gap:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),direction:()=>[0,0],defVector:()=>[0,0],
 cam:{matrixWorld:{elements:[1,0,0]}},match:null,endRun:(f,label)=>f.ended=label});
function play(defending){
 const players=['d','o','d','o'].map((side,i)=>({p:{side,x:[4,1,2,3][i],z:0,vx:0,vz:0,cool:0,r:.45}}));
 const v={live:true,age:.2,players};
 Object.assign(S,{ph:'catch',defending,t:4,career:false,pick:0,F:{rebound102:v,all:players.map(a=>a.p),d:[players[0].p,players[2].p],loose:{x:0,z:0,vx:0,vz:0}}});
 return v
}
test('C selects nearest teammate and Tab cycles on each side',()=>{
 for(const defending of [false,true]){
  const v=play(defending);api.input('c');assert.equal(v.mine.p.x,defending?2:1);
  if(defending)assert.equal(S.pick,1);
  api.input('tab');assert.equal(v.mine.p.x,defending?4:3);
  api.input('c');assert.equal(v.mine.p.x,defending?2:1);
  api.input('dive');assert.ok(v.mine.p.vx<0);
  api.input('jump');assert.equal(v.action.kind,'dive')
 }
});
test('direct jump switches even without C, respects career and dead balls',()=>{
 const v=play(true);S.career=true;api.input('jump');assert.ok(!v.action);
 S.career=false;v.live=false;api.input('jump');assert.ok(!v.action);
 v.live=true;api.input('jump');assert.equal(v.action.p.x,2)
});
test('jump wins high balls, dive requires timing and direction',()=>{
 const jump={kind:'jump'},dive={kind:'dive',x:1,z:0};
 const reach=(a,t,x,h)=>api.reach(a,t,x,0,h,2,0);
 assert.ok(reach(jump,.21,.4,2.88)>0);
 assert.ok(reach(jump,.46,.4,2.88)<0);
 assert.ok(reach(dive,.29,1.5,.81)>0);
 assert.ok(reach(dive,.29,-1.5,.81)<0);
 assert.ok(reach(dive,.29,1.5,2.88)<0);
 assert.ok(reach(dive,.51,1.5,.81)<0)
});
test('grounded receiver slides, contact ends the play at the landing spot',()=>{
 const v=play(false);api.input('dive');v.action.secured={};S.t+=.36;
 const p=v.action.p;assert.ok(api.sliding(S.F));
 S.F.d[1].x=3;api.slide(S.F,p,.01);assert.ok(!S.F.ended);
 S.F.d[1].x=p.x+.93;api.slide(S.F,p,.01);assert.equal(S.F.ended,'Down by contact')
});
