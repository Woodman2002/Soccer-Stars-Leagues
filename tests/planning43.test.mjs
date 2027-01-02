import {oudeBeginstand} from './beginstand.mjs';
// De verkoop- en loongevallen gebruiken de oude vraag en de kandidaat van €1.677.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
import {observeDecisions} from '../tools/decision-audit.mjs';
const {world_career:C,world_deals:D,world_prices:P,world_recruitment:R,world_finance:F,
 world_market:M,world_competitions:K,world_loans:L}=await engine();
const sample=C.createWorld('c0',23901);

test('Inschrijfdatum volgt het registratiemoment. Schorsing, blessure, herstel en faciliteiten blijven apart',()=>{
 const w=structuredClone(sample),t=w.teams.c1;
 w.day=16;
 t.roster.splice(7);
 const [a,b,c]=t.roster;
 a.injuredUntil=85;b.suspended20=18;c.suspended20=17;
 const before=structuredClone(t),first=R.registration43(w,t);
 assert.equal(first.year,w.year);assert.equal(first.day,17);
 assert.equal(first.available,5);assert.equal(first.missing,0);
 assert.deepEqual(first.unavailable,[a,b]);
 assert.equal(first.bench.length,0);
 assert.ok(first.quality);
 assert.deepEqual(t,before);
 w.day=17;
 assert.equal(R.registration43(w,t).missing,K.registrationGap42(w,t));
 t.absent9=['stand'];
 assert.equal(R.registration43(w,t).venue,false);
 assert.equal(K.registrationGap42(w,t),Infinity);
 delete t.absent9;
 w.registered42=w.year;
 assert.equal(R.registration43(w,t).year,w.year+1);
 delete w.registered42;w.day=18;
 assert.equal(R.registration43(w,t).year,w.year+1);
 w.day=0;t.founded21={wait42:w.year};
 assert.equal(R.registration43(w,t).year,w.year+1);
});

test('Inschrijving verwerkt gelijktijdig huur, koop, terugkeer, onderhandeling, opleiding en voorcontract één keer',()=>{
 const w=structuredClone(sample),t=w.teams.c1,u=w.teams.c3;
 M.intake12(w,t,1);w.year=2;w.day=131;
 t.roster.splice(8);
 const [rent,must,option,pre,expired,open,...secure]=t.roster;
 const [back,sold,arrival,proposed]=u.roster;
 for(const p of [...t.roster,...u.roster])p.contract=3;
 rent.loan={owner:u.id,option:20,share:.5};
 must.loan={owner:u.id,must28:true,option:30,share:.5,agreed17:{weekly:4,years:2,role:5}};
 back.loan={owner:t.id,option:25,share:.75,paused17:{role:3}};
 sold.loan={owner:t.id,must28:true,option:40,share:.5,agreed17:{weekly:2,years:3,role:4}};
 L.loanChange22(w);
 option.contract=pre.contract=expired.contract=open.contract=arrival.contract=proposed.contract=1;
 option.terms20={extend:true};
 const signature=(p,from,to)=>({id:p.id,from:from.id,to:to.id,weekly:3,years:3,role:4,year:w.year,summer42:true});
 w.summer42=[signature(pre,t,u),signature(arrival,u,t)];
 w.preBids42=[signature(proposed,u,t),signature(open,t,u)];
 const original=JSON.stringify(w);
 const entry=R.registration43(w,t);
 assert.equal(JSON.stringify(w),original);
 const ids=rows=>rows.map(p=>p.id).sort();
 assert.deepEqual(ids(entry.players),ids([must,...secure,back,arrival]));
 assert.equal(entry.available,5);assert.equal(entry.missing,0);
 assert.deepEqual(ids(entry.owned),ids([option,pre,expired,open,...secure,back,sold]));
 assert.deepEqual(ids(entry.arrivals),ids([must,back,arrival]));
 assert.deepEqual(ids(entry.options),ids([option,rent,back]));
 const reason=p=>entry.rows.find(row=>row.p.id===p.id)?.reason;
 assert.match(reason(open),/bod/);
 assert.match(reason(must),/Verplichte koop/);
 assert.match(reason(back),/Terug van huur/);
 assert.match(reason(sold),/Verplichte verkoop/);
 assert.match(reason(pre),/Voorcontract elders/);
 assert.equal(reason(proposed),undefined);
 assert.ok(entry.youth.length);
 for(const p of entry.youth)assert.match(reason(p),/Jeugd/);
 assert.equal(new Set(entry.rows.map(x=>x.p.id)).size,entry.rows.length);
 const saved=JSON.parse(original);
 assert.deepEqual(ids(R.registration43(saved,saved.teams.c1).players),ids(entry.players));
});

function listing(){
 const w=oudeBeginstand(23901),t=w.teams.c1,p=t.roster.find(a=>a.id==='p1ad8vj-7');
 t.cash=100000;
 t.roster.forEach((x,i)=>{
  Object.assign(x,{contract:i<5?1:3,age:26,fit:100,potential:Math.max(x.potential,60)});
  if(i<5)x.mood17.promise20={kind:'sale'};
 });
 w.day=85;p.contract=1;p.week17=6.8;p.mood17.state=2;
 w.teams={c0:w.teams.c0,c1:t};
 p.available20=w.year;p.recovery43={club:t.id,year:w.year,day:0};
 return {w,t,p};
}
test('Geen bod na plaatsing op de verkooplijst. Een haalbare verlenging mag terug op tafel, nooit over een belofte of handtekening heen',()=>{
 for(const mode of ['oud','nieuw','verkocht','belofte','eigenaar']){
  const {w,t,p}=listing();
  if(mode==='nieuw')p.recovery43.day=w.day;
  if(mode==='verkocht')w.forward14=[{id:p.id,from:t.id,to:'c0',fee:4,weekly:3,years:2,signing:0,start:164}];
  if(mode==='belofte')p.mood17.promise20={kind:'sale'};
  if(mode==='eigenaar')w.owner21={active:t.id};
  const cash=t.cash;
  D.planWindow20(w);
  if(mode==='oud'){
   assert.equal(p.contract,3);assert.equal(p.available20,undefined);
   assert.equal(p.recovery43,undefined);assert.equal(p.role42.day,85);
  }else{
   assert.equal(p.contract,1,mode);assert.equal(t.cash,cash);
   assert.equal(p.available20,w.year);
  }
 }
});
test('Een langere vruchteloze zoektocht kan de vraagprijs verlagen, nooit de loonachterstand',()=>{
 const w=structuredClone(sample),t=w.teams.c1;t.cash=-300;t.playerDue11=180;
 D.listForRecovery11(w,t);
 const p=t.roster.find(x=>x.available20===w.year);
 assert.equal(D.listingAge43(w,t,p),0);
 w.day=25;
 const old=P.askingPrice(w,t,p);
 assert.equal(P.askingPrice(w,t,p),old);
 p.recovery43.day=25;
 const fresh=P.askingPrice(w,t,p);
 assert.ok(old<fresh);
 assert.deepEqual([t.cash,t.playerDue11,w.moves],[-300,180,0]);
});
test('Zeven spelers na verkoop kunnen op de inschrijfdatum vier worden. Afwegen blijft een keuze',()=>{
 const w=structuredClone(sample),t=w.teams.c34;
 t.roster.splice(8);
 t.roster.forEach((x,i)=>Object.assign(x,{contract:i<5?3:1,age:26,fit:100}));
 t.cash=3000;
 Object.assign(t.board20,{risk:.01,patience:.95,ambition:.99,immediate:.99,finance:.4});
 w.day=171;w.fixtures=[];
 const p=t.roster[0];
 delete p.exit20;delete p.terms20;
 assert.equal(D.releaseRisk42(w,t,p).available,7);
 assert.equal(R.registration43(w,t).available,5);
 assert.equal(D.combinedSale42(w,t,p),false);
 assert.equal(D.combinedSale42(w,t,t.roster.at(-1)),true);
 t.roster[5].contract=2;
 assert.equal(D.combinedSale42(w,t,p),true);
 t.roster[5].contract=1;t.cash=-300;
 assert.equal(D.combinedSale42(w,t,p),true);
 t.cash=3000;w.club=t.id;
 assert.equal(D.combinedSale42(w,t,p),true);
});

test('Een financieel afgewezen meerjarenbod kan een kortere offerte opleveren. De agent en de begroting beslissen opnieuw',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c32;
 t.roster.splice(4);
 w.teams={c0:{...w.teams.c0,roster:[]},c32:t};w.globe20.nations={};
 const pay=F.shortTerm42(w,t);
 t.cash=F.dueNow42(w,t)+pay.total-F.payCoverage42(w,t,pay)+50;
 // The weekday lease of €22,340 now survives a missed registration.
 // Losing that income cannot be a reason to run a deficit by signing.
 const candidate=w.free.find(x=>x.id==='p4akdl1-0');
 const single={years:1,weekly:1.677,fee:0};
 assert.equal(F.commitment42(w,t,candidate,single).ok,false);
 assert.equal(F.settlement(w,t).venue42,F.settlement(w,{...t,pending22:true}).venue42);
 // Compare the same player and both proposed durations at two balances.
 const limited=structuredClone(w);
 t.cash+=10;
 assert.equal(F.commitment42(w,t,candidate,single).ok,true);
 function retry(w){
 const t=w.teams.c32;
 for(const p of t.roster)p.contract=2;
 const original=D.aiDeal,records=[];
 D.aiDeal=(...args)=>{
  const d=original(...args);
  if(!args[3])records.push({p:args[2].id,ok:!!d,...args[9]});
  return d;
 };
 try{R.recruitBetweenSeasons(w,()=>.999,true)}finally{D.aiDeal=original}
 const replies=records.filter((x,i)=>records[i-1]?.rejection==='budget'&&records[i-1].p===x.p);
 assert.ok(t.quoted43.ids.every(id=>!t.roster.some(x=>x.id===id)));
 const retry=replies.find(x=>x.p===candidate.id);
 assert.equal(retry.duration,1);assert.equal(retry.proposedSigning,0);
 return [retry.ok,retry.rejection,t.quoted43.ids.includes(candidate.id)];
 }
 assert.deepEqual(retry(limited),[false,'budget',true]);
 assert.deepEqual(retry(w),[true,undefined,false]);
});

test('De waarnemer kan overleg en ondertekening onderscheiden zonder de carrière te wijzigen',async context=>{
 const a=listing(),b=listing();
 const dir=mkdtempSync('dist/gesprek43-');
 context.after(()=>rmSync(dir,{recursive:true}));
 D.planWindow20(a.w);
 const {world_deals:deals,world_market:market,world_recruitment:recruitment,world_prices:prices,core_players:players}=await engine();
 const observer=observeDecisions({deals,market,recruitment,prices,players},b.w,dir);
 deals.planWindow20(b.w);observer.close('controle');
 assert.deepEqual(a.w,b.w);
 const events=gunzipSync(readFileSync(dir+'/season-1-events.jsonl.gz')).toString().trim().split('\n')
  .map(line=>JSON.parse(line)).filter(e=>e.player===a.p.id);
 assert.ok(events.some(x=>x.event==='retention'&&x.listed&&x.retain));
 assert.ok(events.some(x=>x.event==='renewal'&&x.review?.offers>0&&x.accepted&&x.review.cheapest));
 assert.ok(events.some(x=>x.event==='signed'&&x.years===3));
});
