const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=require('node:fs').readFileSync(require.resolve('../index.html'),'utf8');
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {cities,callGroups,callDepth}=vm.runInNewContext(
 section('const CON=[','const FORM=')+section('const extraPasses=[','let selected=[0,5]')+
 section('const callKinds=','function kindBar(')+';({cities,callGroups,callDepth})',
 {ROLES:['X','H','R','Y','Z']});
test('all eight playbooks keep the original 40 call IDs, excluding kicks',()=>{
 assert.equal(cities.length,8);
 for(const {book} of cities){
  const groups=callGroups([...book,{kick:1},{kick:2}]);
  assert.equal(book.length,40);
  assert.deepEqual(Array.from(groups.flat()).sort((a,b)=>a-b),Array.from(book,(_,i)=>i));
  assert.ok(groups.every(g=>g.length>0));
  assert.ok(groups[3].every(i=>book[i].run));assert.equal(groups[3].length,12)
 }
});
test('one deep clearing route does not turn a short play into a long pass',()=>{
 const book=cities[0].book;
 for(const [n,i] of [['Four Verticals',0],['Dagger',1],['Stick',2],['Mesh',2],['QB draw',3]])
  assert.equal(callDepth(book.find(c=>c.n===n)),i);
 assert.equal(callDepth({R:{X:['go',26],H:['stick',6],Y:['drag',4],Z:['slant']}}),2)
});
