'use strict';
const el=id=>document.getElementById(id);
const show=(id,visible)=>{el(id).hidden=!visible};
const text=(id,v)=>{el(id).textContent=v};
const num=n=>n.toLocaleString('en-US');
const pct=n=>(100*n).toFixed(2)+'%';
const change=n=>(Math.abs(n)<.005?'0.00':(n>0?'+':'−')+Math.abs(n).toFixed(2))+' pp';
function create(tag,name,value){
  const e=document.createElement(tag);e.className=name;e.textContent=value;return e;
}
let data=null;
function clearResult(){
  data=null;show('error',false);show('results',false);
  for(const id of ['error','overall','mean','counts','largest','impact','scope','summary','chart'])text(id,'');
}
function run(raw,format){
  clearResult();
  try{ data=calculate(raw); }
  catch(e){text('error',e.message);show('error',true);return;}
  const {rows,matches,total,pooled,mean}=data,lead=rows[0];
  text('totalLabel',format?format+' share':'Overall share');
  text('overall',pct(pooled));text('mean',pct(mean));
  text('counts',num(matches)+' of '+num(total)+(format?' ads':' records'));
  text('scope','Average of '+rows.length+' group percentages');
  text('impact',change(lead.change));
  const equal=Math.abs(lead.change)<1e-11;
  text('largest',equal?'No change':'Without '+lead.name);
  text('summary',equal?'All groups have the same share.':('Leaving out '+lead.name+' changes the share from '+pct(pooled)+' to '+pct(lead.without)+'. That leaves '+num(matches-lead.hits)+' matches in '+num(total-lead.size)+' records.'));
  const fragment=document.createDocumentFragment();
  for(const r of rows){
    const row=create('div','row','');
    const head=create('div','group',r.name);
    head.append(create('small','',num(r.hits)+' of '+num(r.size)+' · '+pct(r.rate)));
    const track=create('div','track',''); track.setAttribute('aria-hidden','true');
    const bar=create('span',r.change<0?'minus':'plus','');
    bar.style.width=(equal?0:Math.abs(r.change/lead.change)*50)+'%';
    track.append(bar);
    const metric=create('div','amount',change(r.change));
    metric.append(create('small','',pct(r.without)+' without'));
    row.append(head,track,metric);fragment.append(row);
  }
  el('chart').replaceChildren(fragment);show('results',true);
}
function loadExample(){
  el('sheet').value='';
  show('input',false);show('source',true);
  const f=el('example').value;
  run(examples[f].map(row=>row.join('\t')).join('\n'),f);
}
el('example').onchange=loadExample;
el('custom').onclick=()=>{
  el('example').selectedIndex=-1;
  show('input',true);show('source',false);clearResult();el('sheet').focus();
};
el('sheet').oninput=clearResult;
el('run').onclick=()=>run(el('sheet').value);
el('clear').onclick=()=>{el('sheet').value='';clearResult();el('sheet').focus()};
el('sample').onclick=()=>{
  const sample=[['Search',30,150],['Events',12,30],['Social',44,400]];
  el('sheet').value=sample.map(r=>r.join('\t')).join('\n');
  run(el('sheet').value);
};
el('save').onclick=()=>{
  if(!data)return;
  const url=URL.createObjectURL(new Blob([report(data)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='mix-check.csv';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
loadExample();
