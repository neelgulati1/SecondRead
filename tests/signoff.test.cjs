const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','frequency106.js'),'utf8');
function setup(choice){
 const f={results:[{},{win:false}],start:0,rival:1};
 const career={freq106:f,year:3,level:'pro',serial:{seen:[],choices:{}},log:[{year:3,level:'pro',week:13,cmp:3,att:7,pass:48,score:7,against:17}]};
 const season={id:0,week:13,career},S={P:{C:{}},th:{i:1,t:1.6},out:{kind:'comp'},F:{startZ:-8}};
 const events=[];
 const api=vm.runInNewContext(src+';Frequency106',{S,season,serial:c=>c.serial,cities:[{},{}],runEpisode:(...args)=>events.push(args)});
 api.choose(season,'FreqRadioLast',choice);
 const m={season:true,side:0};
 if(choice!=null)S.P.C.n=api.plays(season)[0].n;
 function settle(){api.grade(season,{}, {},m);delete m.tape106}
 return {api,season,career,f,S,m,settle,events}
}
test('no two-game splicing, duplicated targets, defensive snaps or interceptions',()=>{
 const {api,season,career,f,S,m,settle}=setup(0);
 api.track(m,8,false);api.track(m,8,false);settle();
 assert.equal(f.reel109.ok,false);
 season.week++;S.th.i=2;api.track(m,8,false);S.th.i=0;api.track(m,0,true);
 m.side=1;api.track(m,8,false);m.side=0;S.annulled=true;api.track(m,8,false);
 assert.equal(m.tape106.last109.ids.length,1);settle();assert.equal(f.reel109.ok,false);
 S.annulled=false;api.track(m,8,false);S.F.car=['o',4];api.track(m,8,false);settle();
 assert.equal(f.reel109.ok,true);career.year=4;assert.equal(api.plays(season)[0].n,'Second Chair')
});
test('the downfield goal counts air yards, not yards after the catch',()=>{
 const {api,career,f,S,m,settle}=setup(1);
 api.track(m,37,false);settle();assert.equal(f.reel109.ok,false);
 S.F.startZ=-10;api.track(m,10,false);settle();assert.equal(f.reel109.ok,true);
 const earned=JSON.stringify(f);api.track(m,0,true);settle();assert.equal(JSON.stringify(f),earned);
 assert.equal(career.xp,undefined)
});
test('all four endings respect the last fixture and an archived season never reruns',()=>{
 for(const [week,champ,status] of [[13,1,'Outside'],[14,1,'Semifinal'],[15,1,'Lost'],[15,0,'League champions']]){
  const {api,season,career,events}=setup(null);season.week=16;season.champ=champ;career.log[0].week=week;
  assert.equal(api.cue(season),true);assert.ok(events[0][1][1].includes(status));
  career.serial.seen.push('FreqRadioEnd');assert.equal(api.cue(season),false);
  career.serial.seen=['P3-16'];assert.equal(api.cue(season),false)
 }
})
