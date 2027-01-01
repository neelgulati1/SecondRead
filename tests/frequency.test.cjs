const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const source=fs.readFileSync(path.join(__dirname,'..','frequency106.js'),'utf8');
function world(){
 const cities=[{city:'Home',run:.4},{city:'Visitors',run:.33}];
 const season={id:0,week:0,career:{level:'pro',year:3,trust:40},weeks:Array.from({length:14},()=>[{ids:[0,1]}])};
 const match={season:true,teams:cities,plays:[0,0],d:1,side:0,y:70,t:55,box:[{},{}]};
 const api=vm.runInNewContext(source+';Frequency106',{season,cities,match,Math:Object.assign(Object.create(Math),{random:()=>.1}),stat(){},logPlay(){},countSeries(){},playOutcome(){match.d++;match.plays[0]++},clamp:(v,l,h)=>Math.min(h,Math.max(l,v))});
 api.prepare(season);
 const grade=(r={},tape={})=>api.grade(season,{att:8,cmp:4,targets:2,score:14,against:7,won:true,lost:0},r,{ids:[0,1],box:[{},{21:{cmp:5,att:9}}],tape106:tape});
 return {api,match,season,f:season.career.freq106,grade}
}
test('same win, different commitments and QB roles, once-only rotation',()=>{
 for(let i=0;i<2;i++){
  const {api,match,season,f,grade}=world();api.choose(season,'FreqLenDoor',i);grade({chains105:2});
  assert.equal(f.rotation,!!i);season.week=1;api.snaps();api.snaps();assert.equal(match.plays[0],i*3);
  grade({chains105:2});assert.equal(f.rotation,false);
 }
});
test('two high or squat read uses first-game evidence only, no coverage change after opening series',()=>{
 for(const early of [1,4]){
  const {api,match,season,grade}=world();grade({},{throws:5,shots:3,early});
  const plan={cov:'cover1'};assert.equal(api.cover(match,plan),plan);
  season.week=7;assert.equal(api.cover(match,plan).cov,early===4?'cover2':'cover4');
  match.plays[0]=6;assert.equal(api.cover(match,plan),plan);
  match.plays[0]=0;match.season=false;assert.equal(api.cover(match,plan),plan)
 }
});
test('private tape, earned rematch call and third-down miss have distinct consequences',()=>{
 for(let i=0;i<2;i++){
  const {api,season,f,grade}=world();grade({});season.week=3;api.choose(season,'FreqRadioRoom',1);assert.equal(api.plays(season).length,0);
  api.choose(season,'FreqBellCounter',i);season.week=7;assert.equal(api.plays(season).length,1);grade({third105:0},{air:12});
  season.week=8;assert.equal(f.rotation,!i);assert.equal(api.plays(season).length,i);assert.equal(f.results.length,2)
 }
});
test('legacy careers never interrupt an active match or fabricate an earlier game',()=>{
 const {api,season}=world();delete season.career.freq106;season.live={};api.prepare(season);assert.equal(api.state(season),undefined);
 season.live=null;season.week=9;api.prepare(season);assert.equal(api.state(season),undefined)
})
