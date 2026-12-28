import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_licence:V,world_career:C,world_finance:F,world_deals:D,world_coach_finance:I}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const fresh=C.createWorld(null,23901);
// De investeerders kiezen uit de hele markt. Alleen de oorspronkelijke
// kas- en loonverhoudingen geven het hier onderzochte bod aan Cádiz.
const opening=oudeBeginstand(23901,null);
const euro=x=>Math.round(x*1000),sum=w=>Object.values(w.teams).reduce((n,t)=>n+euro(t.cash)+(t.media44?.status==='held'?euro(t.media44.advance):0),euro(w.owner21?.market42||0));
function window(reverse=false,source=opening){
 const w=structuredClone(source);w.day=2;
 // Same invested principal in the two countries. No change to a club.
 for(const country of ['België','Frankrijk'])assert(I.direct44(w,country,500));
 if(reverse)w.teams=Object.fromEntries(Object.entries(w.teams).reverse());
 const before=sum(w);
 F.mediaDay44(w);
 assert.equal(sum(w),before);
 return w;
}
const sample=window();
const ref='c131';
function pick(owner=false){
 const w=structuredClone(sample),t=w.teams[ref],a=t.media44;
 assert.equal(a.status,'held');
 if(owner){w.owner21.active=t.id;w.owner21.portfolio[t.id]={pct:100,since:1,day:0,old:t.owner20}}
 w.day=3;
 return {w,t,a,key:F.mediaKey44(a)};
}
test('Zonder werkelijk belegd landengeld geen enkel bod. Een oude anonieme overnamepot wordt niet verdeeld.',()=>{
 const w=structuredClone(fresh);D.owner21(w).market42=10000;
 w.day=2;const before=structuredClone(w);F.mediaDay44(w);assert.deepEqual(w,before);
});
test('Een bod is een reservering. Wereldvolgorde, inspectie, herladen en de dag herhalen geven geen tweede euro.',()=>{
 const w=window(true),offers=Object.values(w.teams).filter(t=>t.media44);
 assert(offers.length&&offers.length<272);
 for(const t of Object.values(w.teams))assert.deepEqual(t.media44,sample.teams[t.id].media44);
 assert.deepEqual(I.funds44(w),I.funds44(sample));
 const next=JSON.parse(JSON.stringify(w));
 assert(S.validWorld(next));
 const before=JSON.stringify(next);
 F.mediaDay44(next);
 for(const t of offers)F.mediaJudgment44(next,next.teams[t.id]);
 assert.equal(JSON.stringify(next),before);
 for(const [name,value] of [['pct',100],['pct',-1],['country','Onbekend'],['advance',-2],['advance',1e7],['club','c2']]){
  const old=next.teams[ref].media44[name];
  next.teams[ref].media44[name]=value;assert.equal(S.validWorld(next),false);
  next.teams[ref].media44[name]=old;
 }
});
test('Zelfde bevoegdheid, geld en voorwaarden. Een trainer tekent niet. Vooruitbetaling is geen directe winst of duurdere aandelen.',()=>{
 const x=pick(),y=pick(true);
 for(const z of [x,y]){
  const {w,t,a,key}=z;
  const before=F.snapshot9(w,t),cash=t.cash,v=D.ownerValue21(w,t).value,total=sum(w);
  const old=structuredClone(w);
  assert(!F.decideMedia44(w,t,true,key,z===y));
  assert(!F.decideMedia44(w,t,true,'oud',z===x));
  assert.deepEqual(w,old);
  assert.equal(F.mediaJudgment44(w,t).sign,true);
  assert(F.decideMedia44(w,t,true,key,z===x));
  assert(!F.decideMedia44(w,t,true,key,z===x));
  assert.equal(euro(t.cash-cash),euro(a.advance));assert.equal(sum(w),total);
  assert.equal(F.snapshot9(w,t).profit,before.profit);assert.equal(D.ownerValue21(w,t).value,v);
  assert.equal(t.flows.investor,a.advance);
  assert.equal(a.status,'signed');
  assert.equal(F.settlement(w,t).ceded44,0);
  assert.equal(F.settlement(w,t,null,1,true).ceded44,a.base);
  const no=structuredClone(t);delete no.media44;
  const years=u=>F.commitment42(w,u,null,{},undefined,3).rows.filter(r=>r.year>1);
  const oldPlan=years(no),plan=years(t);
  for(const [i,row] of plan.entries())assert.equal(euro(oldPlan[i].income-row.income),euro(i?0:a.base));
  console.log(t.name,'bron',a.country,'eigenaarsbesluit',a.owner,'nu',euro(a.advance),'kosten bij gelijk',euro(a.base),'promotie',euro(a.higher),'degradatie',euro(a.lower));
 }
 assert.equal(x.t.cash,y.t.cash);
 assert.equal(x.a.pct,y.a.pct);
});
test('Weigering en stilzitten van de eigenaar geven de reservering terug, een menselijke meerderheid wordt nooit overruled.',()=>{
 for(const refuse of [true,false]){
  const {w,t,a,key}=pick(true),cash=t.cash,old=I.funds44(w)[a.country];
  if(refuse)assert(F.decideMedia44(w,t,false,key));
  else{
   w.day=10;F.mediaDay44(w);assert.equal(a.status,'held');
   w.day=11;F.mediaDay44(w);
  }
  assert.equal(a.status,refuse?'refused':'expired');
  assert.equal(t.cash,cash);
  assert(euro(I.funds44(w)[a.country]-old)>=euro(a.advance));
  // Other clubs may turn down their own offers on this date. Check
  // every release before repeating the same review.
  F.mediaDay44(w);
  const balance=I.funds44(w);
  for(const [country,available] of Object.entries(balance)){
   const committed=Object.values(w.teams).map(c=>c.media44).filter(x=>x?.country===country&&['held','signed'].includes(x.status));
   assert.equal(euro(available)+committed.reduce((n,x)=>n+euro(x.advance),0),500000);
  }
  F.mediaDay44(w);
  assert.deepEqual(I.funds44(w),balance);
  assert(!F.decideMedia44(w,t,true,key));
 }
});
test('Dezelfde investering kan na promotie veel opbrengen en na degradatie verlies geven. Uitval geeft geen restschuld.',()=>{
 for(const level of [0,-1,1,null]){
  const {w,t,a,key}=pick();
  assert(F.decideMedia44(w,t,true,key,true));
  w.year=2;w.day=0;
  if(level===null)t.pending22=true;
  else t.division+=level;
  F.openBooks(t);
  const b=F.settlement(w,t),expected=level==null?0:level===0?a.base:level===1?a.lower:a.higher;
  assert.equal(b.ceded44,expected);assert.equal(euro(b.rights+b.ceded44),euro(b.grossRights44));
  assert.equal(F.settlement(w,t,null,1,true).ceded44,0);
  const cash=I.funds44(w)[a.country]||0;
  const withRights=structuredClone(t);delete withRights.media44;
  assert.equal(euro(F.accruedIncome42(w,withRights,1)-F.accruedIncome42(w,t,1)),euro(expected));
  w.day=172;t.ledger={...b,gate:0,prizes:0};
  F.closeBooks(t,2,w);
  assert.equal(t.ledger.media44.proceeds,expected);
  assert.equal(euro((I.funds44(w)[a.country]||0)-cash),euro(expected));
  if(level===1||level==null)assert(expected<a.advance);else assert(expected>a.advance);
  assert.equal(t.ledger.balance9.mediaAdvance44,0);
  const check=JSON.stringify(I.funds44(w));F.closeBooks(t,2,w);assert.equal(JSON.stringify(I.funds44(w)),check);
  console.log(t.name,'overgang',level,'werkelijk afgedragen',euro(expected),'fondsresultaat',euro(expected-a.advance));
 }
});
test('Een uitspraak beëindigt de afspraak, zonder verhaal op een nieuwe rechtspersoon.',()=>{
 const {w,t,a,key}=pick();
 assert(F.decideMedia44(w,t,true,key,true));
 w.day=172;
 t.licence={action:'bankrupt',year:2};
 t.ledger={...F.settlement(w,t),gate:0,prizes:0};
 const funds=I.funds44(w);
 F.closeBooks(t,1,w);w.year=2;w.day=0;
 assert.equal(a.status,'lost');assert.equal(a.proceeds,0);assert.deepEqual(I.funds44(w),funds);
 assert.equal(F.settlement(w,t).ceded44,0);
});
test('Na een wijziging in kas en loonruimte kunnen clubs afzien. Een landelijk en een buitenlands fonds volgen dezelfde regels.',()=>{
 const w=structuredClone(sample);
 w.day=3;F.mediaDay44(w);
 const agreed=Object.values(w.teams).filter(t=>t.media44?.status==='signed');
 assert(agreed.some(t=>t.country===t.media44.country));
 assert(agreed.some(t=>t.country!==t.media44.country));
 for(const t of Object.values(w.teams))if(t.media44?.status==='held')t.cash=100000;
 w.day=10;F.mediaDay44(w);
 assert(Object.values(w.teams).some(t=>t.media44?.status==='refused'&&t.media44.judge.gain===0));
 assert(!Object.values(w.teams).some(t=>t.media44?.status==='held'));
 assert(S.validWorld(w));
});
test('Uitval in het tweede seizoen rekent alleen de al verdiende rechten af. Geen dubbeltelling bij de doorstart.',()=>{
 const {w,t,a,key}=pick();
 assert(F.decideMedia44(w,t,true,key,true));w.year=2;w.day=0;
 F.openBooks(t);F.groundYear42(w);
 w.day=1;for(const team of Object.values(w.teams))F.licence9(w,team);
 w.day=17;F.groundYear42(w,true);
 w.day=35;
 const portion=D.portion11(w),part=F.round9(a.base*portion);
 t.cash=-1e9;t.deadline22={year:2,day:35};
 const old=I.funds44(w)[a.country]||0;
 V.distress22(w);
 assert.equal(t.withdrawn22,2);
 const b=t.ledger;
 assert.equal(b.ceded44,part);assert(b.ceded44>0&&b.ceded44<a.base);
 assert.equal(F.round9(b.rights+b.venue42),b.income);
 w.day=172;w.finished=true;
 V.restart22(w,t);
 F.closeBooks(t,2,w);
 assert.equal(F.round9((I.funds44(w)[a.country]||0)-old),part);
 assert.equal(b.media44.status,'lost');
 assert.equal(b.media44.proceeds,part);
 console.log('dag 35','aandeel t/m faillissement',euro(part),'van',euro(a.base));
});
test('De openingsraming scheidt verhuur en dit jaar ontvangen rechten van de verkochte rechten in de loonruimte.',()=>{
 const {w,t,a,key}=pick();
 const compare=()=>{const clean=structuredClone(t);delete clean.media44;delete clean.site37.field44;
  const before=F.wagePlan10(w,clean),after=F.wagePlan10(w,t);
  const field=F.fieldUse44(w,t)?.net||0;
  assert.equal(F.round9(after.outlook.current-before.outlook.current),F.round9(field-(w.year===2?a.base:0)));
  assert.equal(F.round9(before.baseIncome-after.baseIncome),w.year===1?a.base:0);
 };
 assert(F.decideMedia44(w,t,true,key,true));compare();
 w.year=2;w.day=0;F.groundYear42(w);compare();
 const u=Object.values(w.teams).find(t=>F.fieldUse44(w,t)?.net>0);
 const old=structuredClone(u);delete old.site37.field44;
 assert.equal(F.round9(F.wagePlan10(w,u).outlook.current-F.wagePlan10(w,old).outlook.current),F.fieldUse44(w,u).net);
});
test('Lokale aandeelhouders laten gedekte roodstand staan. Bij een echte loonachterstand staat hun eigen geld op het spel.',()=>{
 const w=structuredClone(fresh),t=w.teams.c1,payer=w.teams.c0;
 w.day=85;w.registered42=w.year;t.cash=-200;payer.cash=10000;
 t.owner20='Lokale aandeelhouders';
 D.owner21(w).investors34={[t.id]:5000};
 w.globe20.bills=[{year:1,day:86,amount:5000,to:payer.id,from:t.id}];
 assert(F.bridgeLine44(w,t).backed);
 assert(F.privateRoom42(w,t)>200);
 assert.equal(F.bridge42(w,t),false);assert.equal(t.cash,-200);
 assert.equal(w.owner21.investors34[t.id],5000);
 t.playerDue11=10;
 assert.equal(F.bridge42(w,t),true);
 assert.equal(w.owner21.investors34[t.id],4790);
 assert.equal(t.cash,0);assert.equal(t.playerDue11,0);assert.equal(t.flows.ownerCapital21,210);
});

test('Actuele markt · reserveringen sluiten per land, ook bij een andere verdeling van de biedingen',()=>{
 const w=window(false,fresh),reversed=window(true,fresh);
 const offers=Object.values(w.teams).filter(t=>t.media44);
 assert.ok(offers.length>0&&offers.length<272);
 for(const t of Object.values(w.teams))assert.deepEqual(t.media44,reversed.teams[t.id].media44);
 const combined=()=>Object.fromEntries(['België','Frankrijk'].map(country=>{
  const assigned=offers.map(t=>t.media44).filter(a=>a.country===country&&['held','signed'].includes(a.status));
  return [country,euro(I.funds44(w)[country]||0)+assigned.reduce((n,a)=>n+euro(a.advance),0)];
 }));
 const original={België:500000,Frankrijk:500000};
 assert.deepEqual(combined(),original);
 const balances=offers.map(t=>euro(t.cash));
 w.day=3;F.mediaDay44(w);
 assert.deepEqual(combined(),original);
 const signed=offers.filter(t=>t.media44.status==='signed');
 assert.ok(signed.length>0);
 for(const [i,t] of offers.entries()){
  const cash=t.media44.status==='signed'?euro(t.media44.advance):0;
  assert.equal(euro(t.flows.investor||0),cash);
  assert.equal(euro(t.cash)-balances[i],cash+euro(t.flows.principal20||0));
 }
 assert.ok(S.validWorld(w));
});
