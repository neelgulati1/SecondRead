const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(require.resolve('../index.html'),'utf8');
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function pressure(count,covered,committed){
 const rush={x:0,z:4,vz:5,vx:0,r:.48};
 const S={ai:{next:1.5,bootAt:Infinity,reads:0,gather113:committed?{start:.94,i:1}:null},P:{C:{}},
 line:{qb:{x:0,z:6,vx:0,vz:0,r:.45},dl:Array.from({length:count},(_,i)=>({...rush,x:i*6})),ol:covered?[{z:5,r:.5}]:[]},t:1,unit:[]};
 vm.runInNewContext(code.slice(code.indexOf('function cpuPocket()'),code.indexOf('function qbOnly()'))+';cpuPocket()',
 {match:{},S,clamp,gap,between:(a,q,b)=>a.z<b.z&&b.z<q.z});
 return S.ai
}
test('only visible extra pressure shortens a committed motion, keeping target and reaction time',()=>{
 const ai=pressure(6,false,true);assert.equal(ai.gather113.i,1);
 assert.ok(ai.next>1.05&&ai.next<1.5);
 assert.equal(pressure(6,true,true).next,1.5);
 assert.equal(pressure(4,false,true).next,1.5);
 assert.equal(pressure(6,false,false).next,1.5)
});
test('personal protector reads the free edge, commits to one side and ignores the selected player',()=>{
 const S={t:.6,pick:7},b={x:0,z:4},k={o:{0:{x:-5,z:2},6:{x:4,z:1},9:b},
 d:{7:{x:-5,z:1.1,vx:0,vz:7},8:{x:5,z:2,vx:0,vz:8}},depth:13};
 const api=vm.runInNewContext(fs.readFileSync(require.resolve('../punt81.js'),'utf8')+';Punt80',
 {S,gap,clamp,lerp:(a,b,t)=>a+(b-a)*t,driveBody:(a,x,z)=>{a.target={x,z}}});
 api.protect(k,.016);assert.equal(b.help119,k.d[8]);assert.ok(b.target.x>0&&b.target.z>4);
 k.d[7].z=6;S.pick=8;api.protect(k,.016);assert.equal(b.help119,k.d[8])
});
