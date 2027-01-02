// Observe one AI morning from an unmodified archive, before the next kickoff.
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [base,snapshot]=process.argv.slice(2);
const worker=file(base+'/world/game-worker.js','utf8'),archive=file(snapshot);
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(worker);
assert.equal(hash(archive),'0cc1fb651d993ebd943d6f17017b91dc26f72a1aa91051960d3673e999eb24ab');
assert.equal(build,'f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b');
const n=x=>Number.isFinite(x)?+x.toFixed(5):null,eur=x=>Number.isFinite(x)?Math.round(1000*x):null;
function investigate(observe){
 const {w,source,build:old}=deserialize(gunzipSync(archive));
 const clubs={},active=t=>clubs[t.id]??={id:t.id,naam:t.name};
 const start=w.day;
 const before=Object.fromEntries(Object.entries(w.follow28||{}).map(([k,v])=>[k,{...v}]));
 const ident={archive:hash(archive),old:source?.build||old,build,year:w.year,day:start,seed:w.seed,prior:w.fixtures.filter(f=>f.type==='league'&&f.sc).length};
 let text=worker.slice(0,worker.indexOf('const module49='));
 function append(needle,extra){
  if(!observe)return;
  assert.equal(text.split(needle).length,2,needle);
  text=text.replace(needle,needle+extra);
 }
 append('const watch=mid&&watchCover42(w,buyer);','tracker.check(buyer,watch,continuityRisk42,w.day);');
 append("const sample=module0.random(module0.hash([w.seed,w.year,w.day,t.id,t.boss20?.id,channel].join('/')))();",`
   if(channel==='markt')tracker.visit(t,{planning,available,scan,urgency,rate,sample});
 `);
 append('const purpose=means*(policy.ambition*(1-policy.finance*.5)+Math.log1p(need.exposure)*policy.insight);',`
  tracker.initiative(t,{immediate,purpose,means,prob:1-(1-unit14(immediate))*Math.exp(-purpose)});
 `);
 append('const nextNeed=later||forwardCall?recruitmentNeed(buyer,projected):null;',`
  tracker.begin(buyer,{nowNeed,nextNeed,searchNow,watch,prepare,active,later,calls,held,pending,heldPay});
 `);
 append('seen.add(p.id);a.looked++;','tracker.seen(buyer,p,seller);');

 append('if(plan.count)\n    inspect29(contacts42,plan.aim,plan.count,consider,buyer,seen,focus,plan.profile,staff,network);',`
  tracker.plan(buyer,{funds,profile,options,focus,plans,contacts,resources,band,borrowing});
 `);
 append('const first=choices[0];\n   if(choices[1])talent29.aiObserve(w,buyer,choices[1],policy);',`
  tracker.choice(buyer,choices);
 `);
 append('m[t.id]=w.day+Math.ceil((1+plan.insight*5)*Math.log1p(1+fit)/(1+plan.pressure));','tracker.follow(t,p,fit,m[t.id],attr);');
 append("if(room<reserve-1e-8)return;\n  }\n  ","const geldVoorReis=t.cash;");
 append("t.mission29=[p.id,q.due,choice.seller?.id||'free',w.day,q.price,choice.seller?.country||''];","tracker.paid(t,p,choice.seller,q,geldVoorReis);");
 append("let proposalFit=grade.score,premium49;",'tracker.grade(buyer,p,grade,fee);');

 append('const rate=(.016+.015*plan.youth+.017*plan.finance+(expiring*.013+need*.08)*plan.insight)*preparation;',
  'tracker.advance(t,expiring,need,rate);');

 const tracker={
  advance(t,count,need,rate){active(t).vooruit={risicogroep:count,nodig:n(need),kans:n(-Math.expm1(-rate))}},
  follow(t,p,fit,until,attr){if(clubs[t.id]?.nu)(active(t).volgen??=[]).push([p.id,p.name,n(fit),until,attr,before[p.id]?.[t.id]??null])},
  grade(t,p,g,fee){if(clubs[t.id]?.nu)(active(t).afweging??=[]).push([p.id,p.name,n(g.sport),n(g.penalty),n(g.score),eur(fee),eur(g.cost),eur(g.uncovered)])},
  paid(t,p,s,q,cash){assert.equal(eur(cash-t.cash),eur(q.price));if(clubs[t.id]?.nu)(active(t).opdracht??=[]).push([p.id,p.name,s?.id,s?.name,q.due,eur(q.price)])},

  check(t,watch,risk,day){const a=active(t);a.mandaat=true;a.houdbaar=n(t.roster.reduce((s,p)=>s+1-risk(p,day),0))},
  visit(t,{planning,available,scan,urgency,rate,sample}){
   active(t).onderzoek={inzetbaar:available,risico:n(planning),basis:n(scan),nood:n(urgency),kans:n(-Math.expm1(-rate)),lot:n(sample)};
  },
  initiative(t,x){active(t).initiatief=Object.fromEntries(Object.entries(x).map(([k,v])=>[k,n(v)]))},
  begin(t,{nowNeed:now,nextNeed:next,searchNow,watch,prepare,active:go,later,calls,held,pending,heldPay}){
   const row=active(t),d=now.depth;
   const roster=t.roster.map(p=>[p.id,p.name,p.contract,p.loan?.owner??null,p.mood17?.request??null,p.injuredUntil||0,p.suspended20||0,p.mood17?.state,p.age,p.terms20?.step42||false,p.profile,p.fit]);
   function mismatch(z){
    const first=z.ranked.slice(0,5).map(x=>x.p);
    const style=t.policy21?.wanted||(t.style<.33?'mass':t.style>.66?'power':'aim');
    const stats=['power','aim','mass','stamina'].map(k=>[k,z.q-first.reduce((s,p)=>s+p[k],0)/Math.max(1,first.length)+(k===style?5:0)+(k==='stamina'?(z.depth.workload||0)*z.depth.fatigue*4:0)]);
    assert.equal(z.attr,[...stats].sort((a,b)=>b[1]-a[1])[0][0]);
    return Object.fromEntries(stats.map(([k,a])=>[k,n(a)]));
   }
   const need=z=>z&&({tekorten:mismatch(z),vak:[...z.ranked.slice(0,5)].map(x=>x.p.id),bankspelers:z.nextRank.filter(x=>!z.ranked.slice(0,5).some(y=>y.p.id===x.p.id)).map(x=>[x.p.id,n(x.value)]),beschikbaar:z.depth.available,gereed:z.depth.ready42,doel:n(z.depth.target),druk:n(z.depth.pressure),bloot:n(z.exposure),
    bank:n(z.coverPlan?.gap),heden:n(z.coverPlan?.immediate),toekomst:n(z.coverPlan?.future),plicht:n(z.coverPlan?.registration),verwacht:n(z.coverPlan?.expected),benodigd:n(z.coverPlan?.required),weekdoel:eur(z.coverPlan?.weekly),referentie:n(z.coverPlan?.reference),stijl:t.policy21?.wanted||(t.style<.33?'mass':t.style>.66?'power':'aim'),wens:z.attr,
    vijfde:z.q,volgend:z.next.length,plaats:z.places.map(x=>[x.p.id,n(x.value),n(x.risk),n(x.cover),n(x.priority)])});
   Object.assign(row,{aantal:t.roster.length,kas:eur(t.cash),loonruimte:eur(d.wageRoom),vast:eur(held),gereserveerd:eur(pending),loon:eur(heldPay),
    searchNow,watch,prepare,go,later,bel:calls?.length||0,nu:need(now),straks:need(next),roster,bekeken:[],toets:[],keuze:[],bod:[]});
  },
  seen(t,p,s){active(t).bekeken.push([p.id,s?.id||'vrij'])},
  plan(t,{funds,profile,options,focus,plans,contacts,resources,band,borrowing}){
   active(t).zoektocht={fonds:eur(funds),profiel:profile,aanwezig:options,focus:n(focus),gesprekken:contacts,capaciteit:n(resources),band:eur(band),huur:borrowing,
    plannen:plans.map(a=>[a.profile,n(a.weight),eur(a.aim),a.count])};
  },
  choice(t,choices){
   active(t).keuze=choices.map(x=>[x.p.id,x.p.name,x.seller?.id||'vrij',n(x.fit),eur(x.fee),eur(x.deal?.weekly),!!x.pre42,!!x.deferred]);
  }
 };
 const {C,D,M}=Function('self','tracker',text+'\nreturn {C:module48,D:module22,M:module37};')({},tracker);
 function watch(mod,method,fn){
  if(!observe)return;
  const old=mod[method];
  assert.ok(old,method);
  mod[method]=function(...args){const result=old.apply(this,args);fn(args,result);return result};
 }
 watch(D,'aiDeal',([,t,p,s,,,,,report,q],reply)=>{
  if(clubs[t.id]?.toets)clubs[t.id].toets.push([p.id,p.name,s?.id||'vrij',q?.rejection||'',!!reply,eur(reply?.weekly||q?.proposedWeekly),n(report?.confidence),q?.reason]);
 });
 watch(M,'hold28',([,t,x],result)=>{
  if(clubs[t.id]?.bod)clubs[t.id].bod.push([x.p.id,x.p.name,x.seller?.id||'vrij',!!result,eur(x.fee),eur(x.deal.weekly),eur(x.deal.fee)]);
 });
 C.advance(w,{until:start,arrive:start,stop:false});
 assert.equal(w.day,start);
 assert.equal(w.prepared,start);
 ident.after=hash(JSON.stringify(w));
 ident.clubs=Object.keys(w.teams).length;
 const bevoegd=Object.values(clubs).filter(x=>x.mandaat).length;
 const selected=Object.values(clubs).filter(t=>t.nu);
 for(const t of selected){
  assert.equal(new Set(t.bekeken.map(x=>x[0])).size,t.bekeken.length);
  for(const [id,, ,until] of t.volgen||[])assert.equal(w.follow28[id][t.id],until);
  t.open=w.tenders28?.filter(z=>z.buyer===t.id).map(x=>[x.id,x.due,eur(x.fee),eur(x.deal?.weekly)])||[];
  t.afgerond=w.globe20.transfers.filter(x=>x[0]===w.year&&x[1]===start&&x[5]===t.id);
 }
 return {ident,bevoegd,selected};
}
const r=investigate(true);
const control=investigate(false);
assert.deepEqual(r.ident,control.ident);
r.controle=control.ident.after;
assert.equal(r.selected.length,89);
assert.equal(r.selected.filter(x=>x.nu.beschikbaar>=10&&x.opdracht?.length).length,3);
console.log(JSON.stringify(r));
