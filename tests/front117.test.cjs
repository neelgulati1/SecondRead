const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../index.html'),'utf8');
test('CPU snaps and rush practice start on the front without giving away run vs pass',()=>{
 const S={ai:{random:()=>.5},P:{C:{},scn:{}}},match={teams:[{},{}]};
 const set=vm.runInNewContext(source.slice(source.indexOf('function setUnit()'),source.indexOf('function onDefense()'))+';setUnit',
  {S,match,cadence:()=>1,tagSprites:[],bindUnit89(){S.unit=Array.from({length:11},(_,index)=>({index,x:index-2,z:-3}))}});
 for(const run of [true,false]){
  S.P.C.run=run;
  for(const [tut,practice] of [[false,false],[true,true],[true,false]]){
   S.tut=tut;match.rushPractice117=practice;set();
   assert.equal(S.pick,tut&&!practice?2:8)
  }
 }
});
test('F jumps to the line and cycles all four rushers, even from the defense lesson',()=>{
 const S={tut:true,pick:2,defending:true,ph:'pre',line:{}};
 const rush=vm.runInNewContext(fs.readFileSync(require.resolve('../rush114.js'),'utf8')+';Rush114',{S,onDefense:()=>true,$:()=>null,switchTo:i=>S.pick=i});
 for(const i of [8,9,10,7,8]){rush.cycle();assert.equal(S.pick,i)}
 S.ph='fly';rush.cycle();assert.equal(S.pick,8)
});
