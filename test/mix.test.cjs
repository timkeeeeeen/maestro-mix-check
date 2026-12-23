const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {calculate,report,parseSheet} = require('../docs/stats.js');
const examples = runInNewContext(readFileSync(require.resolve('../docs/examples.js'),'utf8')+';examples');
const sheet = rows => rows.map(r=>r.join('\t')).join('\n');

test('the pooled share weights each record equally',()=>{
  const a=calculate(sheet([['A',1,4],['B',12,16]]));
  assert.equal(a.mean,.5);
  assert.equal(a.pooled,.65);
  assert.equal(a.rows[0].name,'B');
  assert.equal(a.rows[0].without,.25);
  assert.equal(a.rows[0].change,-40);
});
test('the study examples share the same population',()=>{
  assert.equal(Object.keys(examples).length,4);
  for(const rows of Object.values(examples)){
    const d=calculate(sheet(rows));
    assert.equal(d.total,24135);
    assert.equal(d.rows.length,10);
  }
});
test('document share excluding IT and security',()=>{
  const d=calculate(sheet(examples.Document));
  assert.equal(d.matches,1286);
  assert.equal(d.rows[0].name,'IT & security');
  assert.equal(d.rows[0].without,832/18209);
  assert.equal(d.rows[0].change.toFixed(2),'-0.76');
});
test('a tie keeps input order',()=>{
  const t=calculate(sheet([['A',0,10],['B',10,10]]));
  assert.deepEqual(t.rows.map(r=>[r.name,r.change]),[['A',50],['B',-50]]);
});
test('zero, equal and full shares stay constant',()=>{
  for (const n of [0,1,2]){
    const d=calculate(sheet([['A',n,2],['B',2*n,4]]));
    assert.equal(d.pooled,n/2);
    assert.ok(d.rows.every(row=>row.change===0));
  }
});
test('labels are trimmed, compared case insensitively and normalized',()=>{
  assert.deepEqual(parseSheet('\ufeff A \t1\t3\r\n\r\nB\t0\t2'),[['A',1,3],['B',0,2]]);
  for(const name of ['A','a','Ａ'])assert.throws(()=>calculate(sheet([['a',1,2],[name,1,4]])),/different/);
});
test('rejects empty data, single rows and malformed counts',()=>{
  for(const bad of ['',null,'A\t0\t1','A\t0\t1\nB,2,3'])assert.throws(()=>calculate(bad));
  for(const row of [['b',0,0],['b',2,1],['b',-1,3],['b','',1],['b','1e2',300],
    ['b',1.2,3],['b','5%',8],['b',1,1e10],['',1,1],['x'.repeat(91),0,1]]){
    assert.throws(()=>calculate(sheet([['a',1,2],row])),/Row 2/);
  }
});
test('maximum accepted counts and group limit',()=>{
  const rows=Array.from({length:501},(_,i)=>['G'+i,1,9999999999]);
  assert.throws(()=>calculate(sheet(rows)),/500/);
  assert.equal(calculate(sheet(rows.slice(1))).total,4999999999500);
});
test('exports quoted labels and neutralizes spreadsheet formulas',()=>{
  const csv=report(calculate(sheet([['He said, "Yes"',1,4],['=1+1',2,4],['＠name',3,4]])));
  assert.ok(csv.includes('"He said, ""Yes"""'));
  assert.ok(csv.includes('"\'=1+1"'));
  assert.ok(csv.includes('"\'＠name"'));
  assert.equal(csv.trim().split('\r\n').length,4);
});
