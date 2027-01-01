const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const src=name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8');
function clock(m){
 const events=[];
 const api=vm.runInNewContext(src('rival107')+';Rival107',{
  window:{addEventListener(){}},cpuPace:()=>11,warningMark:()=>10,
  logPlay:v=>events.push(v),twoMinute:()=>events.push('warning'),
  checkPeriod:()=>events.push('period'),newDown:()=>events.push('reset')
 });
 api.between(m);return events
}
test('rival runoff stops at the warning and the period boundary',()=>{
 const m={q:2,t:16,rolling:true};
 assert.deepEqual(clock(m),['warning']);assert.equal(m.t,10);
 assert.deepEqual(clock(m),['period','reset']);assert.equal(m.t,0);assert.equal(m.driveSec,16);
 m.q=5;m.t=25;m.rolling=true;clock(m);assert.equal(m.t,25)
});
test('sideline can stop a late rival kneeldown only with a remaining timeout',()=>{
 const m={q:4,t:26,rolling:true,score:[0,3],teams:[{code:'CHI'}],timeout:[1,0]};
 assert.deepEqual(clock(m),['CHI timeout']);assert.equal(m.t,26);assert.equal(m.timeout[0],0);
 m.rolling=true;clock(m);assert.equal(m.t,15)
});
test('the two radio answers lend different calls until the return game, without awarding XP',()=>{
 const api=vm.runInNewContext(src('frequency106')+';Frequency106');
 for(let i=0;i<2;i++){
  const s={week:2,career:{level:'pro',year:3,xp:18,freq106:{start:0}}};
  api.choose(s,'FreqLenWire',i);
  for(s.week=2;s.week<=7;s.week++)assert.equal(api.plays(structuredClone(s))[0].n,i?'Delay Line':'Burn Line');
  assert.equal(api.plays(s).length,0);assert.equal(s.career.xp,18)
 }
})
