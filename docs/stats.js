'use strict';
// Three columns of spreadsheet data. Each row is a distinct group.
function parseSheet(input) {
  if (typeof input !== 'string' || input.length > 120000) throw Error('Use at most 120,000 characters.');
  const lines=input.replace(/^\ufeff/,'').split(/\r\n?|\n/);
  const rows=[], seen=new Set();
  for (let i=0;i<lines.length;i++) {
    const line=lines[i];
    if(!line.trim())continue;
    const cols=line.split('\t').map(s=>s.trim());
    const fail=why=>{throw Error('Row '+(i+1)+'. '+why);};
    if(cols.length!==3)fail('Paste three tab-separated columns without a header.');
    const [label,a,n]=cols;
    if(!label || label.length>90 || /[\u0000-\u001f\u007f]/.test(label))fail('Give the group a name of 1 to 90 characters.');
    const key=label.normalize('NFKC').toLowerCase();
    if(seen.has(key))fail('Use a different name for each group.');
    if(![a,n].every(s=>/^[0-9]{1,10}$/.test(s)))fail('Use whole counts up to 10 digits, without commas or percentage signs.');
    if(+n===0 || +a>+n)fail('Total must be positive and at least as large as the matching count.');
    rows.push([label,+a,+n]);
    if(rows.length>500)fail('Use at most 500 groups.');
    seen.add(key);
  }
  if(rows.length<2)throw Error('Paste at least two groups to compare.');
  return rows;
}
function calculate(input) {
  const groups=parseSheet(input);
  const matches=groups.reduce((s,r)=>s+r[1],0);
  const total=groups.reduce((s,r)=>s+r[2],0);
  const pooled=matches/total;
  const mean=groups.reduce((s,r)=>s+r[1]/r[2],0)/groups.length;
  const rows=groups.map(([name,hits,size])=>{
    const without=(matches-hits)/(total-size);
    return {name,hits,size,rate:hits/size,without,change:100*(without-pooled)};
  }).sort((a,b)=>Math.abs(b.change)-Math.abs(a.change));
  return {rows,matches,total,pooled,mean};
}
function report(data) {
  const cols=['Group','Matches','Total','Group percent','Percent without group','Change in percentage points'];
  const fields=data.rows.map(r=>{
    // A spreadsheet must interpret a group name as text.
    const name=/^[=+@\-＝＋＠－]/u.test(r.name) ? "'"+r.name : r.name;
    return ['"'+name.replaceAll('"','""')+'"',r.hits,r.size,(100*r.rate).toFixed(6),
      (100*r.without).toFixed(6),r.change.toFixed(6)].join(',');
  });
  return [cols.join(','),...fields].join('\r\n')+'\r\n';
}
if(typeof module!=='undefined')module.exports={calculate,parseSheet,report};
