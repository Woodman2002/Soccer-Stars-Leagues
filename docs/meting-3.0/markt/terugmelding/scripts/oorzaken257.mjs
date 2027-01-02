import assert from 'node:assert/strict';
const ids={'prwp43c-0':'c65','ph4yccl-0':'c164'};
const diary=[];
globalThis.gronden257=diary;
globalThis.controle257=(w,x,gate,value,extra)=>{
 if(x&&ids[x.id]===x.buyer&&x.owner==='free'&&(value||gate==='vergelijking'||gate==='voorwaarden'))diary.push({day:w.day,p:x.id,t:x.buyer,gate,value,extra});
 return value;
};
globalThis.melding257=(w,t,p,gate,value,extra)=>{
 if(t.id==='c203'&&(!p||p.id==='p4q96k1-0'))diary.push({day:w.day,t:t.id,p:p?.id,gate,value,extra,roster:t.roster.length});
 return value;
};
export function instrumentDetail(input){
 const check='globalThis.controle257',research='globalThis.melding257';
 // Wikkel alleen reeds berekende expressies. De kortsluiting van || blijft intact.
 function replace(a,b){
  assert.equal(input.split(a).length,2,a);
  input=input.replace(a,b);
 }
 const from=input.indexOf('function tender28(w,x,verifyRefusal=false){'),to=input.indexOf('\n}',from);
 const t=input.slice(from,to);
 for(const key of ['if(!t||!p||','if(!Number.isSafeInteger(x.fee)','if(!current?.willing||d.weekly<current.minimum)']){
  const start=t.indexOf(key),end=t.indexOf(')return;',start);assert(start>=0&&end>start);
  const old=t.slice(start,end+1);
  const chain=old.slice(3,-1).split('||');
  const wrapped=chain.map(q=>check+'(w,x,'+JSON.stringify(q.trim())+',('+q+'))').join('||');
  replace(old,'if('+wrapped+')');
 }
 const proposal="const current=module22.negotiate20(w,t,p,module22.proposal(w,t,p,s,d.years,d.role,'standalone'),{...f,sign28:d.fee});";
 replace(proposal,proposal+'\n '+check+'(w,x,"voorwaarden",current?.willing,{offer:d.weekly,minimum:current?.minimum,reason:current?.reason});');
 const comp='const r=module37.liveCandidate44(w,p,x);';
 replace(comp,comp+'\n '+check+'(w,x,"vergelijking",!!r);');
 const first='function research(buyer){\n  if(!mandate14(w,buyer))return;';
 replace(first,'function research(buyer){\n  if('+research+'(w,buyer,null,"geen mandaat",!mandate14(w,buyer)))return;');
 for(const gate of ["banned(buyer,w.year+(mid?0:1))||buyer.licence?.action==='bankrupt'&&buyer.insolvent22||controlled(buyer)||module26.availablePlaces(w,buyer)<=0","pledge&&(!review||module26.availablePlaces(w,buyer)<=pledges.length)","seen.has(p.id)||module22.linked21(w,buyer.id,seller?.id)||module37.agreement14(w,p)"]){
  const player=gate.startsWith('seen.')?'p':'null';
  const wrapped=gate.split('||').map(q=>research+'(w,buyer,'+player+','+JSON.stringify(q)+',('+q+'))').join('||');
  replace('if('+gate+')return;','if('+wrapped+')return;');
 }
 const learned='module35.follow28(w,buyer,p,policy,fit0,need.attr);';
 replace(learned,learned+'\n '+research+'(w,buyer,p,"sportieve beoordeling",fit0);');
 const threshold='if(fit>=0&&(choices.length<reach20||fit>choices.at(-1).fit)){';
 replace(threshold,research+'(w,buyer,p,"beschikbaar voor contractberekening",fit,{reach:reach20,n:choices.length,last:choices.at(-1)?.fit});\n    '+threshold);
 return input;
}
