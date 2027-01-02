import assert from 'node:assert/strict';
// Voer elke spelstap precies eenmaal uit. Lees lokale uitkomsten op hun eigen plaats.
// De bundel op schijf blijft ongewijzigd. Controleer alle meetpunten vooraf.
export function instrument(source){
 function add(needle,code){
  assert.equal(source.split(needle).length,2,needle);
  source=source.replace(needle,needle+'\n '+code);
 }
 const tap='globalThis.observe1229?.';
 add('m[t.id]=w.day+Math.ceil((1+plan.insight*5)*Math.log1p(1+fit)/(1+plan.pressure));',tap+'follow(w,p,t,m[t.id]);');
 if(source.includes('function responses42(w')){
  const insert=source.includes('if(!list.includes(p))list.push(p);')?'if(!list.includes(p))list.push(p);':'invitations.get(id).push(p);';
  add(insert,tap+'callback(w,p,id);');
 }
 add('function live28(w,p,exclude){','const __reviews1229=[];');
 add('const r=tender28(w,x);','__reviews1229.push([x.buyer,!!r]);');
 const start=source.indexOf('function live28(w,p,exclude){');
 const end=source.indexOf('return best;',start);assert(end>start&&end<start+1250);
 source=source.slice(0,end)+tap+'checked(w,p,__reviews1229);\n '+source.slice(end);
 add('const src=locate(w,first.owner,id),p=src?.[1],win=p&&live28(w,p);','if(p&&first.owner==="free")'+tap+'resolved(w,p,win?.buyer?.id);');
 add('function recordDeal(w,p,from,to,fee,type,by32){','if(from==="free")'+tap+'moved(w,p,to,type);');
 return source;
}
export function observer(o,rows){
 const {w,C,D,M,V,B}=o;
 const clubs={};let serial=0;
 const pre=Object.fromEntries(rows.map(({id,name,rating})=>[id,{id,name,rating,events:[]}]));
 const open=p=>pre[p?.id]&&!pre[p.id].signed;
 const track=(p,k,t,more={})=>{
  if(!open(p))return;
  const club=t?.id??t;if(t?.id)clubs[t.id]=t.name;
  pre[p.id].events.push({d:w.day,i:++serial,k,c:club,...more});
 };
 const last=new Map();
 function live(p){
  const exp=Object.entries(w.follow28?.[p.id]||{}).filter(([,until])=>until>=w.day);
  return exp.filter(([id])=>{
   if(!D.liveInterest42)return true;
   const desk=w.teams[id]||w.globe20?.nations?.['n'+id.slice(3)]?.employer42;
   return desk?.id===id&&!B.banned(desk,w.year)&&desk.licence?.action!=='bankrupt';
  }).map(([id])=>id);
 }
 globalThis.observe1229={
  follow(v,p,t,expiry){track(p,'f',t,{expiry})},
  callback(v,p,id){track(p,'c',id)},
  checked(v,p,a){if(open(p))last.set(p.id,a)},
  resolved(v,p,id){if(!open(p))return;assert(last.has(p.id));track(p,'r',id,{trials:last.get(p.id)});last.delete(p.id)},
  moved(v,p,to,type){if(!pre[p.id])return;const x=pre[p.id];if(x.moved)return;x.moved=[w.day,to,type];}
 };
 const wrap=(obj,k,f)=>{
  const prior=obj[k];assert.equal(typeof prior,'function',k);
  obj[k]=function(...args){const result=prior.apply(this,args);f(args,result);return result};
 };
 wrap(D,'aiDeal',([,t,p,s,,,,,report,review],result)=>{
  if(!s&&open(p))track(p,'a',t,{ok:!!result,confidence:report?.confidence,rejection:review?.rejection});
 });
 if(D.bid42)wrap(D,'bid42',([,t,p,,report],result)=>{
  if(t?.outside42&&open(p))track(p,'x',t,{ok:!!result,confidence:report?.confidence});
 });
 wrap(M,'hold28',([,t,b],held)=>{
  if(b.seller||!open(b.p))return;
  const due=held?w.tenders28?.find(x=>x.id===b.p.id&&x.buyer===t.id)?.due:w.day;
  track(b.p,'b',t,{held,due,live:live(b.p),weekly:b.deal.weekly});
 });
 const sign=D.sign17;
 D.sign17=function(p,t,v,deal){
  if(open(p)){
   track(p,'s',t,{live:live(p),weekly:deal.weekly});
   pre[p.id].signed=[w.day,t.id];
  }
  return sign.apply(this,arguments)
 };
 return {end(){
  for(const {id,p}of rows){
   const x=pre[id];
   assert.equal(!!x.signed,!w.free.includes(p),JSON.stringify([id,x.name,x.signed,x.moved]));
   if(x.signed)assert.deepEqual(x.signed,x.moved?.slice(0,2),JSON.stringify([id,x.signed,x.moved]));
  }
  delete globalThis.observe1229;
  return {clubs,players:Object.values(pre)}
 }};
}
