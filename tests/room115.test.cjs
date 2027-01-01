const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
function load(name,scope){
 return vm.runInNewContext(fs.readFileSync(require.resolve('../'+name.toLowerCase()+'.js'),'utf8')+'\n;'+name,{clamp,...scope})
}
function rush(){
 const a={r:.6,x:0,z:0,vz:6,queue114:1},b={x:0,z:1.2,r:.6,vx:0,vz:0},line={ol:[b],qb:{x:0,z:6}};
 const r=load('Rush114',{gap:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),lerp:(a,b,t)=>a+(b-a)*t,footing:()=>1,smooth:x=>x,driveBody(){}});
 const tick=t=>r.step(a,line,t,.01,0);
 tick(.1);return {a,b,r,line,tick}
}
test('one different counter, locked to the original block',()=>{
 const {a,r,line,tick}=rush();
 assert.equal(r.queue(a,line,.4,1),false);
 assert.ok(r.queue(a,line,.4,2));tick(.5);assert.equal(a.move114.n,1);
 tick(.69);assert.equal(a.move114.n,2);assert.ok(a.move114.counter);
 assert.equal(r.queue(a,line,1,0),false);assert.equal(tick(1.5),false)
});
test('turning the corner cancels a buffered counter even if a guard arrives',()=>{
 const {a,b,r,line,tick}=rush();
 assert.ok(r.queue(a,line,.4,0));line.ol.push({...b});b.x=2.4;tick(.55);
 assert.equal(tick(.7),false);assert.equal(a.queue114,null);assert.equal(r.queue(a,line,.8,2),false)
});
function team(style){
 const season={id:0,career:{name:'Jordan Reed',level:'prep',persona114:style,num:12,trust:50}};
 const Persona114=load('Persona114',{}),api=load('Room115',{season,Persona114,S:{},ROLES:['X','H','R','Y','Z']});
 return {season,api,c:season.career,book:()=>Array.from(api.book(season,{},[]),a=>a.n)}
}
test('identical stats lead to different team responses without changing catch ratings',()=>{
 for(const [key,play,bonus] of [[0,'Union',2],[1,'Marquee',0],[2,'Chalk Talk',2]]){
  const {season,api,c,book}=team(key),row={att:8,cmp:6,td:1,lost:0,won:true};
  api.grade(season,row,{0:{rec:2},1:{rec:2},3:{rec:2}});api.grade(season,row,{});
  assert.equal(c.trust,50+bonus);assert.equal(book()[0],play);
  assert.equal(book().length,key===1?1:2);
  assert.equal(api.fans({season:true,homeSide:1}),null);
  assert.equal(api.fans({season:true,homeSide:0}).crowd,key===1?2:1)
 }
});
test('missed promise puts the staff on Reset, clean film rebuilds trust, new school has fresh memory',()=>{
 const {season,api,c,book}=team(1);
 api.grade(season,{att:7,cmp:2,td:0,lost:1,mic114:{side:1,ok:false}},{1:{rec:2}});
 assert.deepEqual(book(),['Reset']);assert.ok(api.outlook(season).crowd<0);
 assert.equal(c.trust,50);
 for(let i=0;i<2;i++)api.grade(season,{att:7,cmp:6,td:1,lost:0,won:true},{1:{rec:6}});
 assert.equal(book()[0],'Marquee');assert.equal(c.trust,54);
 c.level='college';assert.equal(api.outlook(season).memory,null)
})
