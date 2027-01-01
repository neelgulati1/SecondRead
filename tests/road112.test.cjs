const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const load=(name,env,fn)=>vm.runInNewContext(fs.readFileSync(require.resolve('../'+name+'.js'),'utf8')+'\n;'+fn,env)
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
test('C prefers leverage and a reachable interception window, skips the controlled player',()=>{
 const best=load('read112',{clamp,inAir:(_,u)=>[0,1.5+4*Math.sin(Math.PI*u),-20*u]},'bestAngle112');
 const team=[{x:0,z:-1.8,vz:-5},{x:0,z:5,vz:-4}];
 assert.equal(best(team,{x:0,z:0,vz:9},null,1),1)
 assert.equal(best(team,{x:0,z:0,w:9},null,1,1),0)
 assert.equal(best([{x:0,z:-1},{x:0,z:-18}],{x:0,z:0},{th:{wind59:.1},elapsed:0,duration:1},2),1)
})
test('third down can reclaim a lost concept once, without extra XP or trust',()=>{
 const c={level:'college',signal95:{term:2},trust:52,xp:17,tapes112:{lost:{id:1,name:'Back Stair',j:1,ok:false}}}
 const s={career:c,week:1},m={season:true,d:2,q:3,y:40,need:6},env={season:s,S:{},clamp};
 const api=load('road112',env,'Road112')
 assert.ok(!api.book(s,m,[]).some(a=>a.n==='Back Stair'))
 m.d=3
 const play=api.book(s,m,[]).find(a=>a.n==='Back Stair');assert.ok(play)
 env.S={P:{C:play},out:{kind:'comp'}}
 api.record(m,7,false);api.record(m,0,true);assert.ok(m.return112.ok)
 api.grade(s,m,{});api.grade(s,m,{})
 assert.equal(Object.keys(c.tapes112).length,2);assert.equal(c.xp,17);assert.equal(c.trust,52)
 assert.ok(api.book(s,{season:true,d:1},[]).some(a=>a.n==='Back Stair'))
})
