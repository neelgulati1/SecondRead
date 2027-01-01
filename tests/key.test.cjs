const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'..','key105.js'),'utf8');
function setup(pick=1){
 const career={level:'pro',year:1,draft:{pick},xp:125,log:[]},season={week:0,id:0,career};
 const match={season:true,teams:[{book:[{n:'Stick'}]}],side:0,need:6,plays:[0],d:1,t:60,y:75,box:[{},{}]};
 const S={i:0,drill96:{camp:true,slot:1},P:{C:{n:'Night Shift'},ytg:6,goal:37},th:{t:2},out:{kind:'comp'},F:{spotZ:-7},ph:'catch'};
 const panel={style:{}},ctx={season,match,S,episode:null,cinema:null,qbSlot:1,saveSeason(){},checkpoint(){},ui(){},stat(){},countSeries(){},logPlay(){},playOutcome(){match.plays[0]++},careerHub(){},$:()=>panel,Tape96:{advance(){}}};
 const api=vm.runInNewContext(source+';Key105',ctx);
 api.choose(season,'KeyCoachCamp',0);
 return {api,season,career,match,S};
}
test('family play follows the saved decision, earned film and rookie performance',()=>{
 for(const id of [0,1]){
  const {season,career,match,S,api}=setup();
  const name=id?'After Hours':'Switchback';
  const first=()=>api.book(match)[0].n;
  career.level='prep';season.week=2;career.serial={};
  assert.notEqual(first(),name);
  const route=career.serial.route110={id};
  assert.equal(first(),name);S.P.C.n=name;api.record(match,7,false);
  assert.equal(match.route110.chains,1);S.annulled=true;api.record(match,8,false);assert.equal(match.route110.uses,1);
  S.annulled=false;season.week=3;assert.notEqual(first(),name);
  Object.assign(route,{ok:true,graded:true});assert.equal(first(),name);
  season.week=0;career.level='college';career.signal95={term:1};assert.equal(first(),name);
  career.signal95.term=2;assert.notEqual(first(),name);
  career.level='pro';season.week=10;assert.equal(first(),name);
  delete match.route110;api.record(match,8,false);assert.equal(match.route110.uses,1);
  season.week=11;assert.notEqual(first(),name);
  route.sunday={chains:1,lost:true};assert.notEqual(first(),name);
  route.sunday.lost=false;assert.equal(first(),name);
  match.season=false;assert.notEqual(first(),name);
 }
});

test('early pick and camp invitation have different starting requirements, no training XP',()=>{
 for(const pick of [1,0,48]){
  const {api,season,career,S,match}=setup(pick);
  api.reserve();api.reserve();api.result();api.result();
  assert.equal(career.key105.reps.length,1);
  S.i++;S.ph='catch';S.th.t=2.55;api.result();
  assert.equal(career.key105.reps[1].ok,false);
  S.drill96=null;api.defer();api.defer();assert.equal(career.key105.reps.length,3);
  assert.equal(career.key105.start,pick===1);assert.equal(career.xp,125);
  api.snaps();api.snaps();assert.equal(match.plays[0],pick===1?0:2);
  assert.equal(api.pending(season),false)
 }
});
test('performance recovery and broadcast choice only affect personal calls',()=>{
 const {api,season,career,match,S}=setup(0);S.drill96=null;api.defer();
 api.grade(season,{att:7,cmp:4},{chains105:2},{});
 assert.equal(api.book(match)[0].n,'Bell Relay');
 career.year=2;season.week=7;api.choose(season,'KeyRadioSeven',1);
 assert.equal(api.book(match)[0].n,'Stick');
 season.week++;assert.equal(api.book(match)[0].n,'Bell Relay');
 assert.deepEqual(match.teams[0].book,[{n:'Stick'}]);assert.equal(api.book({...match,season:false}).length,1)
});
test('one halftime choice, play-specific results and persistence through graduation',()=>{
 const {api,season,career,match}=setup();
 career.level='prep';delete career.key105;match.breakDue=true;match.score=[0,7];api.pick(1);api.pick(0);
 assert.equal(api.book(match)[0].n,'Night Shift');
 api.record(match,7,false);api.record(match,0,true);match.side=1;api.record(match,8,false);
 api.grade(season,{}, {}, match);assert.equal(career.home105.tries,2);assert.equal(career.home105.firsts,1);
 career.level='college';delete match.half105;assert.equal(api.book(match)[0].n,'Night Shift');
 const page=['','','','One','Two'];api.echo(career,'H1',page);assert.match(page[4],/lost it on Night Shift/)
});
test('no simulated reserve snaps while the two-minute drive is ending',()=>{
 const {api,match,S}=setup();S.drill96=null;api.defer();match.t=8;api.snaps();assert.equal(match.plays[0],0);
});
