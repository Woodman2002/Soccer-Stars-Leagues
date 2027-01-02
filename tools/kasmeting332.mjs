// Jaarcontrole naast de gespeelde wereld. Net als bij posten44-audit tellen
// alleen echte boekingen mee. De wereld en de toevalsstroom blijven ongemoeid.
import assert from 'node:assert/strict';
import {writeFileSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';

const copy=value=>structuredClone(value);
const keys=['sales','signings','term20','principal20','finance20','depot14','writeoff22'];
const picked=t=>keys.map(k=>t.flows?.[k]||0);
const EUR=n=>Math.round((n||0)*1000);
const owner=t=>({cash:t.cash,opening:t.opening,debt:t.debt20||0,bank:t.bank10,
 playerDue:t.playerDue11||0,salaryDue:t.salaryDue22||0,division:t.division,
 flows:picked(t),coach:t.flows?.coach||0,coach21:t.flows?.coach21||0});

export function kasmeting332(w,{finance:F,deals:D,licence:V,loans:L},dir,source,prior){
 const state=prior??{format:1,source:copy(source),year:w.year};
 assert.equal(state.format,1);
 assert.deepEqual(state.source,source);
 assert.equal(state.year,w.year);
 const trusted=t=>state.year===w.year&&t&&w.teams[t.id]===t;
 const bills=()=>w.globe20?.bills||[];
 const estates=()=>w.estates22||[];
 const snapshot=()=>copy({
  clubs:Object.fromEntries(Object.values(w.teams).map(t=>[t.id,owner(t)])),
  bills:bills(),estates:estates(),
 });
 let phase='';
 // Sommige verkooproutines bewaren de oorspronkelijke verwijzing naar
 // flow. Leg daarom ook alle mutaties per club tussen kalenderdagen vast.
 // Read the same non-binding credit decision as the game. Distinguish an
 // actual refusal from the absence of a deficit. Store transitions only,
 // never roll short spells into the following year or act on a quote.
 const lastRisk=new Map();
 function signature(r){
  return [r.players>0,r.coach>0,r.cash<0,r.debt>0,r.watch,r.ban,r.insolvent,r.credit?.ok,r.credit?.reason].join('/');
 }
 for(const r of state.signalen334||[])lastRisk.set(r.id,signature(r));
 function risks(phase){
  if(!state.signalen334)return; // A resumed old journal cannot prove earlier days.
  for(const t of Object.values(w.teams)){
   if(t.applicant11)continue;
   const players=t.playerDue11||0,coach=t.salaryDue22||0;
   const q=players||coach||t.cash<0?F.agree11(w,t,false):null;
   const r={id:t.id,day:w.day,phase,cash:t.cash,players,coach,watch:t.watch11?.level||0,
    ban:!!V.banned(t,w.year),insolvent:!!t.insolvent22,debt:t.debt20||0,
    credit:q?{ok:q.ok,reason:q.reason||''}:null};
   const key=signature(r);
   if(lastRisk.get(t.id)===key)continue;
   lastRisk.set(t.id,key);
   state.signalen334.push(r);
  }
 }
 function sample(){
  const stamp=w.day;
  for(const t of Object.values(w.teams)){
   const last=state.previous[t.id],row=picked(t);
   for(let j=0;j<keys.length;j++){
    const change=EUR(row[j])-EUR(last[j]);
    if(change)state.daily.push([stamp,t.id,j,change]);
   }
   state.previous[t.id]=row;
  }
  for(const d of w.deals||[])if(d.year===state.year&&d.share){
   const key=JSON.stringify([d.day,d.id,d.from,d.to]);
   if(!Object.hasOwn(state.resales,key))state.resales[key]=copy(d);
  }
 }
 function opening(){
  assert(w.day===0&&w.year===state.year);
  if(state.opening)return;
  lastRisk.clear();
  Object.assign(state,{signalen334:[],opening:snapshot(),last:-1,previous:{},daily:[],events:[],invoices:[],issued:[],banks:[],resales:{}});
  for(const [id,t] of Object.entries(state.opening.clubs))state.previous[id]=t.flows;
  sample();risks('opening');
 }
 function day(){
  if(!w.day&&!state.opening)opening();
  assert(w.year===state.year&&state.opening);
  if(state.last===w.day)return;
  assert(state.last<w.day);
  sample();
  risks('day');state.last=w.day;
 }
 function slot(){
  assert(w.finished&&state.year===w.year&&state.opening);
  if(state.slot)return;
  sample();
  risks('slot');state.slot=snapshot();
 }
 function close(){
  if(w.year===state.year&&!state.opening)return;
  assert(state.slot&&state.year+1===w.year&&w.day===0);
  // Het laatste kasboek omvat ook de feitelijke jaarafrekening. Nieuwe
  // aanstellingen op dag nul zijn afzonderlijke kosten van het nieuwe jaar.
  const final={...state,keys,following:snapshot()};
  delete final.previous;
  const bytes=gzipSync(JSON.stringify(final),{level:6});
  assert(bytes.length<=2*1024**2,'Het kasdossier overschrijdt 2 MiB.');
  const path=join(dir,'kas-'+state.year+'.json.gz');
  writeFileSync(path+'.new',bytes);
  renameSync(path+'.new',path);
  for(const k of Object.keys(state))if(!['format','source','year'].includes(k))delete state[k];
  state.year=w.year;
 }
 const flow=F.flow;
 F.flow=function(t,key,amount){
  const result=flow.apply(this,arguments);
  if(state.opening&&trusted(t)&&amount&&keys.includes(key))
   state.events.push([w.day,t.id,key,amount,phase,t.cash,t.debt20||0,t.flows?.[key]]);
  return result;
 };
 // Gebruik de actieve boekingsfase. Bij overleg, raming of een andere
 // wereld zien we geen daadwerkelijke betaling van deze rechtspersoon.
 for(const [object,k] of [[D,'day20'],[V,'distress22'],[D,'spread20'],[F,'agree11'],[F,'financeYear10'],
   [F,'endSales9'],[V,'restart22'],[V,'collectEstate11'],[F,'borrow9'],[F,'takeLoan44'],
   [L,'buyLoan'],[L,'end27'],[L,'deposit28']]){
  const original=object?.[k];
  if(typeof original!=='function')continue;
  object[k]=function(world,t){
   if(world!==w||!state.opening||w.year!==state.year)return original.apply(this,arguments);
   const last=phase;
   try{
    phase=k;
    if((k==='financeYear10'||k==='endSales9')&&trusted(t)&&!(t.bank10?.year===w.year&&t.bank10.closed)){
     state.banks.push(copy({day:w.day,id:t.id,phase,cash:t.cash,debt:t.debt20||0,
      length:w.long16?320:172,bank:t.bank10,charges:F.charges10(w,t)}));
    }
    if(k==='day20')for(const b of bills()){
     if(b.year<w.year||b.year===w.year&&(b.day??1)<=w.day)
      state.invoices.push(copy({day:w.day,bill:b,division:w.teams[b.to]?.division,due:!!F.billDue29(w,b)}));
    }
    if(k==='spread20'||k==='buyLoan'){
     // Houd zelfs twee identieke splitsingen als losse facturen. Het
     // volgnummer verbindt de uitstelposten aan de betreffende factuur.
     const count=bills().length,first=state.events.length;
     const result=original.apply(this,arguments);
     const player=k==='spread20'?arguments[3]?.id:t;
     for(const bill of bills().slice(count)){
      state.issued.push(copy({day:w.day,phase:k,player,price:k==='spread20'?arguments[4]:undefined,
       first,after:state.events.length,bill}));
     }
     return result;
    }
    if(k==='distress22')risks('beforeReview');
    const result=original.apply(this,arguments);
    if(k==='day20'||k==='distress22')risks(k==='day20'?'afterPayroll':'afterReview');
    return result;
   }finally{phase=last}
  };
 }
 return {state,day,slot,opening,close};
}
