const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

test('offline dialogue uses the exact character and never guesses results',()=>{
 const html=read('index.html');
 const src=html.slice(html.indexOf('function clip110('),html.indexOf('function dialogueTrack('));
 const pick=vm.runInNewContext(src+';clip110');
 const clips={'JUNE|Hello.':'one','DAD|Hello.':'two'};
 assert.equal(pick('DAD','Hello.',clips),'two');
 assert.equal(pick('JUNE','Hello.',clips),'one');
 assert.equal(pick('YOU','Hello.',clips),null);
 assert.equal(pick('JUNE','Hello. 10',clips),null);
 assert.equal(pick('JUNE • POSTGAME','Hello. 1 yard, 0 touchdowns, 0 interceptions.',clips),'one');
 assert.equal(pick('JUNE • POSTGAME','Hello. -6 yards, 1 touchdown, 0 interceptions.',clips),'one')
});

test('unplayed radio scene, return meeting and older week-seven saves keep both play choices',()=>{
 const cities=[{city:'Chicago'},{city:'Charlotte'}];
 for(const route of [0,1,null]){
  const f={start:0,results:[{us:10,them:17,cmp:6,att:15,otherCmp:10,otherAtt:21}],rival:1};
  const s={week:2,id:0,career:{level:'pro',year:3,freq106:f}};
  const events=[];
  const api=vm.runInNewContext(read('frequency106.js')+';Frequency106',{
   cities,serial:()=>({seen:[]}),runEpisode:(k,page)=>events.push({k,page})
  });
  if(route!=null){
   s.live={};assert.equal(api.cue(s),false);s.live=null;
   api.cue(s);const radio=events.pop();
   assert.equal(radio.k,'FreqLenWire');assert.equal(radio.page.filter(Array.isArray).length,2);
   api.choose(s,radio.k,route)
  }
  s.week=6;api.cue(structuredClone(s));
  const meeting=events.pop();
  assert.equal(meeting.k,'FreqBellCounter');
  assert.equal(meeting.page.filter(Array.isArray).length,2);
  if(route==null)assert.ok(!meeting.page.join(' ').includes('Row D.'));
  else assert.ok(meeting.page.join(' ').includes(route?'Delay Line':'Burn Line'));
  s.week=7;api.choose(s,meeting.k,1);
  const names=Array.from(api.plays(s),play=>play.n);
  assert.deepEqual(names,route==null?['Ghost Light']:[route?'Delay Line':'Burn Line','Ghost Light'])
 }
})
