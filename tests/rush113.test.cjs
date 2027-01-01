const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const code=require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
function pocket(dl,ol=[]){
 const match={};const S={ai:{next:1.5,bootAt:Infinity,reads:0},P:{C:{}},line:{qb:{x:0,z:6,vx:0,vz:0,r:.45},dl,ol},extraRush:true,t:1,unit:[]};
 const cpu=vm.runInNewContext(code.slice(code.indexOf('function cpuPocket()'),code.indexOf('function qbOnly()'))+';cpuPocket',
 {match,S,gap:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),between:(a,q,b)=>a.z<b.z&&b.z<q.z,breakPocket:()=>{S.P.escape=true}});
 return {S,cpu}
}
const rush={x:0,z:4,vz:5,vx:0,r:.48};
test('calling blitz alone does not reveal pressure behind a block',()=>{
 const {S,cpu}=pocket([rush],[{z:5,r:.5}]);cpu();S.t+=.22;cpu();
 assert.equal(S.ai.contact64,Infinity);assert.ok(!S.P.escape);assert.equal(S.ai.next,1.5)
});
test('an unblocked rush gives a reaction window before the QB escapes',()=>{
 const {S,cpu}=pocket([rush]);cpu();assert.ok(!S.P.escape);assert.ok(S.ai.contact64<.5);
 S.t+=.18;cpu();assert.ok(S.P.escape)
})
