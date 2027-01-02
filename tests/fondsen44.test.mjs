import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand,fondsenBeginstand} from './beginstand.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,world_coach_finance:UI}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_coach_finance:I,world_finance:F}=await engine();
const sample=C.createWorld(null,123);
const world=()=>structuredClone(sample);
const countries=Object.keys(sample.strength);
const units=k=>Math.round(k*1000);
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
function trace(total,known,seed=23901){
 const w={strength:sample.strength,year:1,day:17,seed,teams:{}};
 const z=D.owner21(w);
 z.market42=total;
 if(known!==undefined)z.origins44=known;
 return w;
}
const sum=obj=>Object.values(obj).reduce((a,b)=>a+units(b),0);
const anonymous=w=>units(w.owner21.market42)-sum(I.funds44(w));
function unchanged(w,tryIt){
 const before=structuredClone(w.owner21);
 assert.equal(tryIt(),false);
 assert.deepEqual(w.owner21,before);
}

test('Fonds 1 · dividend en vrije middelen bij faillissement behouden hun eigen herkomst',()=>{
 // De oorspronkelijke selectie laat de volledige winst van € 200.000 toe als grondslag.
 const w=oudeBeginstand(123,null),t=w.teams.c1;
 const start=units(t.cash);
 Object.assign(t.board20,{business:1,investment:.4,growth:.1,finance:.8});
 w.year=2;w.day=1;t.ledger={year:1,balance9:{profit:200}};
 D.shareholderDay42(w,t);
 assert.equal(t.flows.dividend21,-130);
 assert.equal(w.owner21.investors34[t.id],52);
 assert.deepEqual(I.funds44(w),{[t.country]:78});
 assert.equal(units(t.cash)+sum(w.owner21.investors34)+units(w.owner21.market42),start);
 D.shareholderDay42(w,t);
 assert.equal(w.owner21.market42,78);
 t.licence={action:'bankrupt'};
 D.ownerYear21(w,t,null);D.ownerYear21(w,t,null);
 assert.deepEqual(I.funds44(w),{[t.country]:130});
 assert.equal(units(t.cash)+sum(w.owner21.investors34)+units(w.owner21.market42),start);
 assert.equal(anonymous(w),0);
 assert.ok(I.validate(w));
});

test('Fonds 2 · echte herkomst van acht landen, geen dubbeltelling of mutatie via een opgevraagd saldo',()=>{
 const w=world(),z=D.owner21(w);
 const expected={};
 z.investors34={};
 let paid=0;
 for(const [k,c] of countries.entries()){
  const t=Object.values(w.teams).find(t=>t.country===c);
  const amount=(1001+1000*k)/1000;
  z.investors34[t.id]=amount;
  assert.equal(I.allot42(w,t,amount),true);
  assert.equal(z.investors34[t.id],0);
  assert.equal(I.allot42(w,t,.001),false);
  expected[c]=amount;
  paid+=units(amount);
 }
 assert.equal(countries.length,8);
 assert.deepEqual(I.funds44(w),expected);
 const query=I.funds44(w);
 delete query.Nederland;query.Engeland=100000;
 assert.deepEqual(UI.funds44(w),expected);
 assert.equal(units(z.market42),paid);
 assert.equal(anonymous(w),0);
 assert.ok(I.validate(w));
});

test('Fonds 3 · historische anonieme inleg blijft anoniem bij nieuwe inleg, opname en uitkoop',()=>{
 const w=trace(3);
 assert.deepEqual(I.funds44(w),{});
 unchanged(w,()=>I.direct44(w,'België',-1));
 assert.equal(I.take44(w,1.001),true);
 assert.equal(w.owner21.market42,1.999);
 assert.ok(!('origins44' in w.owner21));
 assert.equal(I.direct44(w,'Nederland',3.998),true);
 assert.equal(I.direct44(w,'België',5.997),true);
 assert.equal(anonymous(w),1999);
 unchanged(w,()=>I.direct44(w,'België',-5.998));
 assert.equal(I.take44(w,6),true);
 assert.deepEqual(I.funds44(w),{Nederland:1.998,België:2.997});
 assert.equal(anonymous(w),999);
 assert.equal(I.direct44(w,'Nederland',-1.998),true);
 assert.equal(I.direct44(w,'België',-2.997),true);
 assert.deepEqual(I.funds44(w),{});
 assert.equal(w.owner21.market42,.999);
 assert.equal(I.take44(w,.999),true);
 assert.equal(w.owner21.market42,0);
 assert.equal(I.take44(w,0),true);
 unchanged(w,()=>I.take44(w,.001));
});

test('Fonds 4 · ongeldige landen, bedragen, privékas en verouderde clubverwijzingen veranderen geen bron',()=>{
 const w=trace(2,{Nederland:1}),z=w.owner21,t=w.teams.c0={id:'c0',country:'Nederland'};
 z.investors34={c0:4};
 for(const c of [undefined,null,1,'',false,'Nergens','Nederland ','__proto__','constructor','toString']){
  t.country=c;
  unchanged(w,()=>I.allot42(w,t,1));
  unchanged(w,()=>I.direct44(w,c,1));
 }
 t.country='Nederland';
 unchanged(w,()=>I.allot42(w,{...t},1));
 unchanged(w,()=>I.allot42(w,null,1));
 unchanged(w,()=>I.allot42(w,t,4.001));
 for(const bad of [null,undefined,true,false,'0.001',[],{},NaN,Infinity,-Infinity,.0001,1.00001,.1+.2,
                  Number.MAX_VALUE,Number.MAX_SAFE_INTEGER]){
  unchanged(w,()=>I.allot42(w,t,bad));
  unchanged(w,()=>I.direct44(w,t.country,bad));
  unchanged(w,()=>I.take44(w,bad));
 }
 for(const bad of [0,-.001]){
  unchanged(w,()=>I.allot42(w,t,bad));
  unchanged(w,()=>I.direct44(w,t.country,0));
 }
 unchanged(w,()=>I.take44(w,-.001));
 for(const bad of [-1,1.0001,NaN,'4',null]){
  z.investors34.c0=bad;
  unchanged(w,()=>I.allot42(w,t,.5));
 }
 const empty={teams:w.teams,strength:w.strength};
 assert.deepEqual(I.funds44(empty),{});
 unchanged(empty,()=>I.direct44(empty,'Nederland',-.001));
 assert.ok(!('owner21' in empty));
 assert.ok(I.direct44(empty,'Nederland',.001));
 assert.deepEqual(I.funds44(empty),{Nederland:.001});
});

test('Fonds 5 · elke onbekende, ongeldige of ongedekte pot wordt ook bij herladen geweigerd',()=>{
 const w=world(),z=D.owner21(w);
 z.market42=2;
 assert.ok(S.validWorld(w));
 for(const bad of [[],null,1,false,'1',{Nederland:NaN},{België:Infinity},{Spanje:'1'},{Italië:-.001},
        {Duitsland:1.0001},{Nederland:1.001,Engeland:1},{Nep:0},JSON.parse('{"__proto__":1}')]){
  z.origins44=bad;
  assert.equal(I.validate(w),false);
  assert.equal(S.validWorld(w),false);
  assert.deepEqual(I.funds44(w),{});
  unchanged(w,()=>I.direct44(w,'Engeland',1));
  unchanged(w,()=>I.take44(w,1));
 }
 z.origins44={Nederland:1};
 delete z.market42;
 assert.equal(I.validate(w),false);
 z.market42=2;
 assert.ok(S.validWorld(w));
});

test('Fonds 6 · een onveilige euroboeking verdwijnt noch uit een bron noch uit een landensaldo',()=>{
 const big=2**43;
 const w=trace(big,{Nederland:big}),z=w.owner21;
 const t=w.teams.c0={id:'c0',country:'Nederland'};
 z.investors34={c0:.001};
 unchanged(w,()=>I.allot42(w,t,.001));
 unchanged(w,()=>I.direct44(w,t.country,.001));
 assert.equal(I.direct44(w,t.country,.002),true);
 unchanged(w,()=>I.take44(w,.001));
 unchanged(w,()=>I.direct44(w,t.country,-.001));
 assert.equal(I.take44(w,.002),true);
 assert.equal(w.owner21.market42,big);
 z.investors34.c0=big+.002;z.market42=0;z.origins44={};
 unchanged(w,()=>I.allot42(w,t,.001));
 assert.equal(I.allot42(w,t,.002),true);
 assert.equal(z.investors34.c0,big);
 assert.equal(z.market42,.002);
 assert.equal(I.validate(w),true);
});

test('Fonds 7 · uitkoop rondt één keer per herkomst af, onafhankelijk van invoervolgorde',()=>{
 const a=trace(.01,{Italië:.004,Engeland:.003,Spanje:.002});
 assert.equal(I.take44(a,.004),true);
 // Shares of the payment are 1.6, 1.2, 0.8 and 0.4 euros.
 assert.deepEqual(I.funds44(a),{Italië:.002,Engeland:.002,Spanje:.001});
 assert.equal(anonymous(a),1);
 const draws=new Set();
 for(let seed=1;seed<=64;seed++){
  const w=trace(.002,{België:.001,Nederland:.001},seed);
  const r=trace(.002,{Nederland:.001,België:.001},seed);
  assert.equal(I.take44(w,.001),true);
  assert.equal(UI.take44(r,.001),true);
  assert.deepEqual(I.funds44(w),I.funds44(r));
  draws.add(Object.keys(I.funds44(w))[0]);
 }
 assert.deepEqual(draws,new Set(['België','Nederland']));
});

test('Fonds 8 · herhaalde uitkoop met acht herkomsten en een onbekend deel sluit exact op alle euro’s',()=>{
 const known=Object.fromEntries(countries.map((c,i)=>[c,(43300917103*(i+1)+11)/1000]));
 const total=sum(known)+4177894271;
 const w=trace(total/1000,known);
 const r=trace(total/1000,Object.fromEntries(Object.entries(known).reverse()));
 for(let k=1;k<=250;k++){
  const prior=I.funds44(w),before=units(w.owner21.market42),old=anonymous(w);
  const price=k===250?before:Math.min(before,(k*98235779)%1054317744+1);
  assert.ok(I.take44(w,price/1000));
  assert.ok(I.take44(r,price/1000));
  assert.deepEqual(w.owner21,r.owner21);
  assert.equal(units(w.owner21.market42),before-price);
  assert.ok(I.validate(w));
  for(const key of [...countries,null]){
   const cash=key?units(prior[key]||0):old;
   const after=key?units(I.funds44(w)[key]||0):anonymous(w);
   const exact=BigInt(cash)*BigInt(price),charged=BigInt(cash-after)*BigInt(before);
   assert.ok(charged-exact<BigInt(before)&&exact-charged<BigInt(before));
  }
 }
 assert.equal(w.owner21.market42,0);
 assert.deepEqual(I.funds44(w),{});
});

test('Fonds 9 · oude en nieuwe saldi overleven de echte back-uproute en beide bundels boeken gelijk',async()=>{
 const w=world(),z=D.owner21(w);
 z.market42=32.109;
 const old=await restore(w);
 assert.deepEqual(UI.funds44(old),{});
 assert.equal(UI.direct44(old,'Duitsland',3.456),true);
 const saved=await restore(old);
 assert.ok(S.validWorld(saved));
 assert.deepEqual(I.funds44(saved),{Duitsland:3.456});
 assert.equal(anonymous(saved),32109);
 assert.equal(I.take44(saved,1.111),true);
 assert.equal(UI.take44(old,1.111),true);
 assert.deepEqual(saved.owner21,old.owner21);
 assert.ok(S.validWorld(saved));
});

test('Fonds 10 · uitkoop boekt lokale koopkracht en gemengd fonds één keer over naar de verkoper',()=>{
 const w=C.createWorld('c0',23901);
 D.payPrivate21(w,10000,'Voorafgaand dienstverband','c1');
 D.foundOwner21(w,{name:'Sport & Staal',place:'Alkmaar',stadium:'Sterrenpark',country:'Nederland',capital:8000,mark:'Bal',vision:'Jeugd',colour:'#ffeedd',trim:'#221122'});
 const z=w.owner21,t=w.teams[z.active],privateCash=units(w.private21.cash),clubCash=t.cash;
 z.market42=1.001;
 z.investors34={[t.id]:4.004};
 assert.ok(I.direct44(w,'Engeland',2.002));
 w.year=2;w.day=1;
 const offer=D.takeover42(w,t);
 assert.equal(offer.sale,7.007);
 // The reservation is already elsewhere when the bid is acted on.
 assert.ok(I.direct44(w,'Engeland',-.001));
 const refuse=()=>{
  const before=structuredClone([z,w.private21]);
  D.sellControl42(w,t,offer.sale);
  assert.deepEqual([z,w.private21],before);
  assert.equal(t.cash,clubCash);
 };
 refuse();
 assert.ok(I.direct44(w,'Engeland',.001));
 z.origins44.Engeland=3.004;
 refuse();
 z.origins44.Engeland=2.002;
 assert.match(D.sellControl42(w,t,offer.sale),/is verkocht/);
 assert.equal(z.market42,0);
 assert.deepEqual(z.origins44,{});
 assert.equal(z.investors34[t.id],0);
 assert.equal(units(w.private21.cash),privateCash+7007);
 assert.equal(t.cash,clubCash);
 assert.equal(z.active,null);
 assert.ok(I.validate(w));
 refuse();
});

test('Fonds 11 · validatie blijft werken zonder persoonlijk contract of privéjournaal',()=>{
 const w=world(),z=D.owner21(w);
 delete w.private21;
 z.market42=1;
 assert.ok(S.validWorld(w));
 z.origins44={Nederland:1.001};
 assert.equal(S.validWorld(w),false);
 z.origins44={Nederland:1};
 assert.ok(S.validWorld(w));
});

test('Fonds 12 · mislukte bestemming bij faillissement bewaart de bron voor een geldige afwikkeling',()=>{
 const w=world(),z=D.owner21(w),t=w.teams.c1,c=t.country;
 z.investors34={[t.id]:42.171};
 t.licence={action:'bankrupt'};
 delete t.country;
 const before=structuredClone(z);
 D.ownerYear21(w,t,null);
 assert.deepEqual(z,before);
 t.country=c;
 D.ownerYear21(w,t,null);
 assert.deepEqual(I.funds44(w),{[c]:42.171});
 assert.equal(z.market42,42.171);
 assert.ok(!Object.hasOwn(z.investors34,t.id));
});

test('Fonds 13 · een externe boeking accepteert alleen hele en daadwerkelijk boekbare euro’s',()=>{
 const w=trace(10,{Nederland:3}),z=w.owner21,t=w.teams.c0={id:'c0',country:'Nederland'};
 z.investors34={c0:1};
 for(const n of [.0006,1.0001,'1',NaN,Infinity,-1.001,null,[],false,Number.MAX_SAFE_INTEGER]){
  unchanged(w,()=>I.transfer(w,t,n,1));
 }
 unchanged(w,()=>I.transfer(w,t,.001,1.001));
 assert.ok(I.transfer(w,t,.001,1));
 assert.equal(z.investors34.c0,1.001);
 assert.ok(I.transfer(w,t,-1.001,1.001));
 assert.equal(z.investors34.c0,0);
 z.investors34.c0=2**43;
 unchanged(w,()=>I.transfer(w,t,.001,z.investors34.c0));
 z.investors34=Object.freeze({c0:5});
 unchanged(w,()=>I.allot42(w,t,2));
 z.investors34={c0:5};
 Object.freeze(z);
 unchanged(w,()=>I.allot42(w,t,2));
 unchanged(w,()=>I.take44(w,2));
 unchanged(w,()=>I.direct44(w,t.country,-2));
});

test('Fonds 14 · gewone koop en verkoop vereisen dat beide rekeningen op de euro sluiten',()=>{
 const w=world(),t=w.teams.c1,ask=D.shareQuote22(w,t,2).ask;
 const capture=()=>structuredClone([w.owner21,w.private21,t.cash,t.flows,t.owner20]);
 const first=capture();
 D.tradeOwner21(w,t,2,ask);
 assert.deepEqual(capture(),first);
 const z=D.owner21(w);
 D.payPrivate21(w,ask,'Vorig inkomen','c1');
 assert.ok(I.direct44(w,'Italië',31.004));
 z.investors34={[t.id]:2**43-.001};
 const tooLarge=capture();
 D.tradeOwner21(w,t,2,ask);
 assert.deepEqual(capture(),tooLarge);
 z.investors34[t.id]=2.001;
 D.tradeOwner21(w,t,2,ask);
 assert.equal(w.private21.cash,0);
 assert.equal(units(z.investors34[t.id]),units(ask)+2001);
 assert.equal(z.portfolio[t.id].pct,2);
 w.year++;w.day=12;
 const sale=D.shareQuote22(w,t,1).sale;
 assert.ok(sale>0);
 w.private21.cash=Number.MAX_SAFE_INTEGER/1000;
 const noRoom=capture();
 D.tradeOwner21(w,t,-1,0);
 assert.deepEqual(capture(),noRoom);
 w.private21.cash=0;
 D.tradeOwner21(w,t,-1,0);
 assert.equal(z.portfolio[t.id].pct,1);
 assert.equal(w.private21.cash,sale);
 assert.equal(units(z.investors34[t.id]),units(ask)+2001-units(sale));
 assert.equal(z.market42,31.004);
 assert.deepEqual(I.funds44(w),{Italië:31.004});
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
});

function fondsOpening49(){
 const w=fondsenBeginstand();
 assert.ok(S.validWorld(w));
 return w;
}

test('Fonds 15 · onboekbaar dividend laat kas, eigenaars, marktfonds en uitkeringsrecht intact',()=>{
 const w=fondsOpening49(),t=w.teams.c1,ask=D.shareQuote22(w,t,51).ask;
 const z=D.owner21(w);
 D.payPrivate21(w,ask,'Vorig inkomen','c1');
 D.tradeOwner21(w,t,51,ask);
 assert.equal(z.portfolio[t.id].pct,51);
 assert.ok(I.direct44(w,t.country,11.012));
 w.year++;w.day=1;
 t.ledger={year:1,balance9:{profit:200}};
 assert.ok(D.ownerDividend21(w,t)>0);
 const start=t.cash;
 const refuse=()=>{
  const capture=()=>structuredClone([z,w.private21,t.cash,t.flows,t.dividend21]);
  const before=capture();
  D.ownerFund21(w,t,'dividend',1);
  assert.deepEqual(capture(),before);
 };
 z.investors34[t.id]=2**43-.001;
 refuse();
 z.investors34[t.id]=2.001;
 w.private21.cash=Number.MAX_SAFE_INTEGER/1000;
 refuse();
 w.private21.cash=0;
 D.ownerFund21(w,t,'dividend',1);
 assert.equal(w.private21.cash,.51);
 assert.equal(z.investors34[t.id],2.491);
 assert.equal(z.market42,11.012);
 assert.deepEqual(I.funds44(w),{[t.country]:11.012});
 assert.equal(units(t.cash),units(start)-1000);
 assert.equal(t.dividend21,w.year);
 assert.ok(D.validOwner21(w,Object.values(w.teams)));
});

test('Fonds 16 · bij hetzelfde winstbedrag begrenst de ruimte na loonreserve en onderhoud de uitkering',()=>{
 const w=fondsOpening49(),t=w.teams.c1;
 Object.assign(t.board20,{business:1,investment:.4,growth:.1,finance:.8});
 w.year=2;w.day=1;t.ledger={year:1,balance9:{profit:200}};
 const plan=F.budgetForecast(w,t);
 assert.equal(D.ownerValue21(w,t).due,0);
 assert.equal(F.dueNow42(w,t),0);
 assert.equal(units(Math.min(t.cash,plan.prudent29)-plan.payroll/2-plan.maintenance),98003);
 const start=units(t.cash);
 // € 98.003 geeft 98 hele duizenden. Het bestuur keert 65% uit, afgerond naar beneden.
 D.shareholderDay42(w,t);D.shareholderDay42(w,t);
 assert.equal(t.flows.dividend21,-63);
 assert.equal(units(w.owner21.investors34[t.id]),25200);
 assert.deepEqual(I.funds44(w),{[t.country]:37.8});
 assert.equal(units(t.cash)+sum(w.owner21.investors34)+units(w.owner21.market42),start);
 t.licence={action:'bankrupt'};
 D.ownerYear21(w,t,null);D.ownerYear21(w,t,null);
 assert.deepEqual(I.funds44(w),{[t.country]:63});
 assert.equal(anonymous(w),0);
 assert.equal(units(t.cash)+sum(w.owner21.investors34)+units(w.owner21.market42),start);
 assert.ok(I.validate(w));
});

test('Fonds 17 · een nieuwe selectie keert alleen uit wat er na de verplichtingen overblijft',()=>{
 const w=world(),t=w.teams.c1;
 const ask=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,ask,'Vorig inkomen',t.id);
 D.tradeOwner21(w,t,51,ask);
 assert.equal(w.owner21.portfolio[t.id].pct,51);
 w.year++;w.day=1;
 t.ledger={year:1,balance9:{profit:200}};
 const plan=F.budgetForecast(w,t);
 const outstanding=Math.max(D.ownerValue21(w,t).due,F.dueNow42(w,t));
 const room=units(Math.min(t.cash-outstanding,plan.prudent29)-plan.maintenance)-units(plan.payroll)/2;
 const allowed=Math.max(0,Math.floor(Math.min(200000,room)/1000));
 assert.equal(D.ownerDividend21(w,t),allowed);
 const capture=()=>structuredClone([w.owner21,w.private21,t.cash,t.flows,t.dividend21]);
 const before=capture();
 D.ownerFund21(w,t,'dividend',allowed+1);
 assert.deepEqual(capture(),before);
 if(!allowed){
  D.ownerFund21(w,t,'dividend');
  assert.deepEqual(capture(),before);
 }
});

test('Fonds 18 · een halve euro onder de grens is geen hele duizend, exact op de grens wel',()=>{
 for(const [kosten,correctie,ruimte,verwacht] of [[3,0,98000,98],[4,0,97999,97],[2,1,97999.5,97],[1,1,98000.5,98]]){
  const w=fondsOpening49(),t=w.teams.c1,ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask,'Vorig inkomen',t.id);
  D.tradeOwner21(w,t,51,ask);
  assert.equal(w.owner21.portfolio[t.id].pct,51);
  w.year++;w.day=1;t.ledger={year:1,balance9:{profit:200}};
  Object.assign(t.board20,{business:1,investment:.4,growth:.1,finance:.8});
  t.cash=(units(t.cash)-kosten)/1000;
  t.payAdjustment=correctie/1000;
  const plan=F.budgetForecast(w,t);
  assert.equal(units(2*(Math.min(t.cash,plan.prudent29)-plan.maintenance)-plan.payroll)/2,ruimte);
  assert.equal(D.ownerDividend21(w,t),verwacht);
  const kas=units(t.cash);
  D.ownerFund21(w,t,'dividend',verwacht+1);
  assert.equal(units(t.cash),kas);
  D.ownerFund21(w,t,'dividend',verwacht);
  assert.equal(units(t.cash),kas-1000*verwacht);
  assert.equal(t.dividend21,w.year);
  assert.ok(D.validOwner21(w,Object.values(w.teams)));
 }
});
