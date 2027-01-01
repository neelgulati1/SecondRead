const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function mod(name,scope={}){return vm.runInNewContext(fs.readFileSync(require.resolve('../'+name.toLowerCase()+'.js'),'utf8')+'\n;'+name,{clamp,...scope})}
test('an old QB slot can develop a reputation and only earns trust once',()=>{
 const p=mod('Persona114'),c={trust:78},row={cmp:5,att:7,lost:0};
 assert.equal(p.tag(c),'Captain');
 c.mic114=[{side:2,ok:null}];p.grade(c,row,{});p.grade(c,row,{});
 assert.equal(c.trust,81);assert.equal(p.tag(c),'Film rat');
 const save=JSON.parse(JSON.stringify(c));p.grade(save,row,{});assert.equal(save.trust,81)
});
test('captain needs three different receivers, not three catches',()=>{
 const p=mod('Persona114'),c={trust:40,mic114:[{side:0,ok:null}]};
 p.grade(c,{},{1:{rec:3},21:{cmp:3}});assert.equal(c.trust,39);
 c.mic114.push({side:0,ok:null});p.grade(c,{},{0:{rec:1},1:{rec:1},4:{rec:1}});
 assert.equal(c.trust,42)
});
test('pre-snap rush move waits for contact and rejects an instant second move',()=>{
 const a={x:0,z:-2,r:.6,vz:6},b={x:0,z:1,r:.6,vx:0,vz:0},line={dl:[a],ol:[b],qb:{x:0,z:7}};
 const S={ph:'pre',t:0,unit:[a],pick:0,defending:true,line};
 const r=mod('Rush114',{S,onDefense:()=>true,notifyDef(){},$:()=>null,footing:()=>1,defVector:()=>[0,1],driveBody(){},lerp:(a,b,t)=>a+(b-a)*t,gap:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)});
 r.call(1);S.ph='live';assert.equal(r.step(a,line,.05,.01),false);
 a.z=-.2;assert.equal(r.step(a,line,.2,.01),true);r.call(2);assert.equal(a.move114.n,1);
 r.step(a,line,.42,.01);assert.ok(b.vz>0);assert.equal(r.step(a,line,.9,.01),false)
});
