// Een terugbelproef vereist een betaalbare indicatie. Beide begrotingen blijven actief.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {voorDuurEnClubs49} from './clubstart49.mjs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,ui_desk:UI}=await engine('ui/game.js','ui/month.js');
const {data_clubs:K,world_finance:F,world_career:C,world_deals:D,talent29:Y}=await engine();
const sample=C.createWorld('c0',23903);
sample.day=1;C.academy14.open(sample);
const id='p1lkchag-2';
function fixture(age=18,key=id,funded=true,source=sample){
 const w=structuredClone(source);w.day=164;
 // Kas van deze twee clubs in de oorspronkelijke start 23903. De kandidaat,
 // concurrentie, loonkosten en alle controles zijn van de actuele wereld.
 if(funded){
  w.teams.c0.cash=3879.219;
  w.teams.c172.cash=158.581;
 }
 const {t,p}=Y.locate(w,key);
 Object.assign(p,{power:87,aim:87,mass:87,stamina:87,age});
 assert.match(Y.ask(w,t,t,p).reason,/wacht op bevestiging/);
 return {w,t,p};
}
function closing({w,t,p},placed=true,open=true){
 w.nextEntries41=[placed?[t.id]:[],[],[]];
 return Y.route42(w,t,p,w.year+1,open,{before:87,after:87});
}
function first({w,t,p}){
 // Only the relevant registration and field change. No calendar or match.
 w.entries=w.nextEntries41;delete w.nextEntries41;
 w.year++;t.intake14.year=w.year;w.day=0;
 Y.openContacts45(w);
}
test('JT13 · Zonder dekking maken PSV en Monaco in de actuele opening geen terugbelafspraak',()=>{
 const prior=voorDuurEnClubs49(C,F,K,'c0',23903);
 prior.day=1;C.academy14.open(prior);
 for(const stage of ['opening','voor-duur','voor-loonstap','gedekt']){
  const funded=stage==='gedekt';
  const {w,t,p}=fixture(18,id,funded,stage==='voor-duur'?prior:sample);
  const buyer=w.teams.c172;
  if(stage==='opening'){
   assert.equal(t.cash,852.087);
   assert.equal(buyer.cash,-534.176);
  }else if(stage==='voor-duur'){
   assert.equal(t.cash,746.308);
   assert.equal(buyer.cash,-238.499);
  }else if(stage==='voor-loonstap'){
   // Herhaal ook de vorige kasgrenzen met de huidige kandidaat.
   t.cash=846.069;
   buyer.cash=-520.206;
  }
  assert.equal(Y.canContact45(w,t,t,p),funded);
  assert.equal(Y.canContact45(w,buyer,t,p,true),funded);
  assert.equal(p.contact45,undefined);
 }
});
test('JT1 · Kaart, weigering en laden maken geen aanvraag. Geen bod, kosten of voorrang bij doorgeven',async()=>{
 const {w,t,p}=fixture(),cash=t.cash;
 const q=Y.ask(w,t,t,p);
 assert.ok(Y.canContact45(w,t,t,p));
 assert.ok(!Y.canContact45(w,t,t,p,true),'menselijke bevoegdheid');
 assert.match(Y.offer(w,t,t,p,q.weekly,q.years),/wacht op bevestiging/);
 assert.equal(p.contact45,undefined);
 assert.ok(S.validWorld(w));
 const load=async()=>S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}));
 const old=(await load()).w;
 assert.equal(Y.locate(old,p.id).p.contact45,undefined);
 assert.ok(Y.contact45(w,t,t,p));
 assert.ok(!Y.contact45(w,t,t,p));
 assert.equal(p.race29,undefined);assert.equal(t.cash,cash);
 const copy=(await load()).w,z=Y.locate(copy,p.id);
 assert.deepEqual(z.p.contact45,{year:1,school:t.id,clubs:[t.id]});
 assert.ok(!Y.contact45(copy,z.t,z.t,z.p));
 assert.match(Y.offer(copy,z.t,z.t,z.p,q.weekly,q.years),/wacht op bevestiging/);
});
test('JT2 · Zonder licentie, bij leeftijdsgrens en bij gesloten opleiding blijft de gewone uitstroom staan',()=>{
 for(const mode of ['geen aanvraag','geen ticket','opleiding dicht','21 jaar']){
  const a=fixture(),{w,t,p}=a;
  if(mode!=='geen aanvraag')assert.ok(Y.contact45(w,t,t,p));
  if(mode==='21 jaar')p.age=21;
  const route=closing(a,mode!=='geen ticket',mode!=='opleiding dicht');
  assert.ok(['free','outside'].includes(route),mode);
  assert.equal(p.contact45,undefined);
 }
 for(const change of [({w})=>w.day=26,({p})=>p.age=21,({w})=>w.finished=true,({w})=>w.nextEntries41=[[]],({t})=>t.watch11={level:4},({w})=>w.unemployed20={year:1}]){
  const a=fixture();change(a);
  assert.equal(Y.contact45(a.w,a.t,a.t,a.p),false,String(change));assert.equal(a.p.contact45,undefined);
 }
});
test('JT3 · Geen bod op de eerste ochtend geeft exact de eerdere vrije of definitieve uitkomst, ook na herladen',()=>{
 for(const age of [18,20]){
  const a=fixture(age),plain=fixture(age);
  const expected=closing(plain);
  assert.equal(expected,age===18?'free':'outside');
  assert.ok(Y.contact45(a.w,a.t,a.t,a.p));assert.equal(closing(a),'stay');
  first(a);assert.ok(a.w.news.some(n=>n.youth29===id));assert.equal(a.p.contact45.after,expected);
  const w=structuredClone(a.w),{p,t}=Y.locate(w,id);
  assert.equal(Y.enquiry44(w,p,t),true);
  Y.review(w);
  assert.ok(Y.list(w,t).includes(p));assert.ok(!p.race29);assert.equal(t.roster.includes(p),false);
  w.day=1;Y.review(w);
  assert.equal(p.contact45,undefined);
  assert.equal(Y.list(w,t).includes(p),false);
  assert.equal(w.free.filter(x=>x.id===p.id).length,Number(expected==='free'));
  assert.equal(!!p.life20?.outside,expected==='outside');
 }
});
test('JT4 · Alleen een echt nieuw bod kan de uitstroom voorkomen. Terugval na weigering en betaaltoets bij antwoord',()=>{
 for(const result of ['akkoord','te laag','toezicht']){
  const a=fixture(20),{w,t,p}=a;
  assert.ok(Y.contact45(w,t,t,p));assert.equal(closing(a),'stay');first(a);
  const q=Y.ask(w,t,t,p,undefined,2),cash=t.cash;
  assert.equal(q.reason,'');
  const weekly=result==='te laag'?.001:Math.round(q.weekly*1.12*1000)/1000;
  assert.equal(Y.offer(w,t,t,p,weekly,2),'');
  assert.ok(p.race29&&p.race29.due>=w.day);
  const fee=p.race29.offers[0].fee;
  assert.equal(t.cash,cash);
  if(p.race29.due>0){
   w.day=1;Y.review(w);assert.ok(Y.list(w,t).includes(p),'de gewone antwoordtermijn blijft open');
  }
  w.day=p.race29.due;
  if(result==='toezicht')t.watch11={level:3};
  assert.equal(Y.conclude(w,t,p),result==='akkoord',result);
  assert.equal(p.contact45,undefined);assert.equal(t.roster.includes(p),result==='akkoord');
  assert.equal(t.cash,Math.round((cash-(result==='akkoord'?fee:0))*1000)/1000);
  assert.equal(!!p.life20?.outside,result!=='akkoord');
 }
});
test('JT5 · Een verzoek vanuit de AI gebruikt dezelfde geld- en scouttoets. Ook een blijver mag weigeren',()=>{
 const a=fixture(19,'pi1at81-2'),{w,t,p}=a;
 assert.equal(t.id,'c34');
 assert.ok(!Y.contact45(w,t,t,p));
 assert.ok(Y.contact45(w,t,t,p,true));
 assert.equal(closing(a),'stay');assert.equal(p.contact45.after,'stay');
 first(a);
 t.watch11={level:3};
 Y.review(w);assert.ok(!p.race29);
 w.day=1;Y.review(w);
 assert.equal(p.contact45,undefined);
 assert.ok(Y.list(w,t).includes(p));
});
test('JT6 · Een andere AI-club vraagt zelf contact en moet na plaatsing een gewoon, nog te beoordelen bod doen',()=>{
 const a=fixture(),{w,t,p}=a;
 const buyer=w.teams.c172;
 assert.equal(Y.seen(w,buyer,t,p),true);
 assert.equal(Y.contact45(w,buyer,t,p),false,'geen toestemming namens de andere club');
 Y.review(w);
 assert.ok(!p.race29);assert.ok(p.contact45.clubs.includes(buyer.id));
 assert.ok(p.contact45.clubs.length>1);
 w.nextEntries41=[[buyer.id],[],[]];
 assert.equal(Y.route42(w,t,p,2,true,{before:87,after:87}),'stay');
 assert.deepEqual(p.contact45.clubs,[buyer.id]);
 first(a);
 assert.ok(Y.seen(w,buyer,t,p));
 const cash=buyer.cash;
 Y.review(w);
 assert.ok(p.race29.offers.some(x=>x.club===buyer.id));
 assert.ok(p.race29.due>0&&p.race29.due<=5);
 assert.equal(buyer.cash,cash);
 assert.equal(buyer.roster.includes(p),false);
});
test('JT7 · Het sportieve perspectief kan na een bevestigd ticket nog tegenvallen',()=>{
 const a=fixture(19,'p7ul4l0-0'),{w,t,p}=a;
 assert.equal(t.id,'extPOR');
 const mine=w.teams.c0;
 assert.ok(Y.contact45(w,mine,t,p));
 w.nextEntries41=[[mine.id],[],[]];
 assert.equal(Y.route42(w,t,p,2,true,{before:87,after:87}),'stay');
 first(a);
 const q=Y.ask(w,mine,t,p,undefined,2);
 const weekly=Math.round(q.weekly*1.25*1000)/1000;
 assert.match(Y.offer(w,mine,t,p,weekly,2),/sportieve niveau/);
 assert.equal(p.race29,undefined);
 assert.ok(Y.list(w,t).includes(p)&&!mine.roster.includes(p));
});
test('JT9 · Eén registratie na een handtekening vanuit een buitenlandse school',()=>{
 const a=fixture(17,'pwe6ap8-1'),{w,t,p}=a;
 assert.equal(t.id,'extCMR');
 const mine=w.teams.c36;
 assert.ok(Y.contact45(w,mine,t,p,true));
 w.nextEntries41=[[mine.id],[],[]];
 assert.equal(Y.route42(w,t,p,2,true,{before:87,after:87}),'stay');
 first(a);
 const q=Y.ask(w,mine,t,p,undefined,2);
 const weekly=Math.round(q.weekly*1.25*1000)/1000;
 assert.equal(Y.offer(w,mine,t,p,weekly,2,true),'');
 w.day=p.race29.due;
 assert.ok(Y.conclude(w,t,p));
 assert.equal(p.contact45,undefined);
 assert.ok(mine.roster.includes(p)&&!Y.list(w,t).includes(p)&&!t.roster.includes(p)&&!p.young42);
 assert.equal(w.free.some(x=>x.id===p.id),false);
});
test('JT8 · Als een plaats vervalt, de speler te oud is of een club onbekend is komt er geen nieuwe toegang',()=>{
 for(const mode of ['ouder','ticket']){
  const a=fixture(20),{w,t,p}=a;
  assert.ok(Y.contact45(w,t,t,p));assert.equal(closing(a),'stay');
  if(mode==='ouder')p.age=21;
  else w.nextEntries41=[[],[],[]];
  first(a);assert.ok(!p.contact45&&!Y.list(w,t).includes(p)&&p.life20.outside);
 }
 const {w,t,p}=fixture(),unknown=Object.values(w.teams).find(c=>c.division===0&&!Y.seen(w,c,t,p));
 assert.ok(unknown);
 assert.ok(!Y.contact45(w,unknown,t,p,true));
});

test('JT10 · Beschadigde aanvragen in binnenlandse en buitenlandse opleidingen worden afgewezen',()=>{
 for(const a of [fixture(),fixture(19,'p7ul4l0-0')]){
  const {w,t,p}=a;
  assert.ok(Y.contact45(w,w.teams.c0,t,p));
  assert.ok(S.validWorld(w));
  const c=p.contact45;
  for(const diff of [{year:2},{clubs:[]},{clubs:['c0','c0']},{clubs:['x']},{school:'g'},{after:'outside'}]){
   p.contact45={...c,...diff};assert.ok(!S.validWorld(w),JSON.stringify(diff));
  }
  p.contact45=c;
  w.teams.c0.roster[0].contact45=c;
  assert.ok(!S.validWorld(w));
 }
});
test('JT11 · De waarnemer bewaart vragen en geplaatste clubs apart en verandert de keuze niet',async context=>{
 const {observePlayers44}=await import('../tools/players44-audit.mjs');
 const {mkdtempSync,readFileSync,rmSync}=await import('node:fs');
 const {gunzipSync}=await import('node:zlib');
 const dir=mkdtempSync('dist/contact45-');
 context.after(()=>rmSync(dir,{recursive:true}));
 const {world_international:I,world_deals:D,world_abroad:B,core_players:P,talent29:T}=await engine();
 const a=fixture(),{w,t,p}=a;
 assert.ok(Y.contact45(w,t,t,p));p.contact45.clubs.push('c1');
 w.nextEntries41=[[t.id],[],[]];
 const reference=structuredClone(w),other=Y.locate(reference,id);
 const expected=Y.route42(reference,other.t,other.p,2,true,{before:87,after:87});
 const witness=observePlayers44({international:I,youth:T,deals:D,abroad:B,players:P},w,dir);
 assert.equal(T.route42(w,t,p,2,true,{before:87,after:87}),expected);
 witness.flush();
 assert.deepEqual(w,reference);
 const rows=gunzipSync(readFileSync(dir+'/spelers44-1.jsonl.gz')).toString().trim().split('\n').map(l=>JSON.parse(l));
 const matches=rows.filter(x=>x[2]==='terugbellen');
 assert.deepEqual(matches,[[1,164,'terugbellen',id,'c0',['c0','c1'],null,['c0'],p.contact45.after,'stay']]);
});
test('JT12 · Eigenaar met en zonder trainersbaan kan zelf bellen of de eigen jeugdtrainer machtigen',()=>{
 const sample=C.createWorld('c0',23903);
 const t=sample.teams.c34;
 t.owner20='Consortium';
 const price=D.shareQuote22(sample,t,51).ask;
 D.payPrivate21(sample,price+6500,'Loopbaan','c1');
 D.tradeOwner21(sample,t,51,price);
 assert.equal(sample.owner21.active,t.id);
 sample.day=1;C.academy14.open(sample);
 sample.day=164;
 for(const unemployed of [false,true]){
  for(const ai of [false,true]){
   const w=structuredClone(sample);
   if(unemployed)w.unemployed20={year:1};
   const {p,t}=Y.locate(w,'pi1at81-2');
   p.power=p.aim=p.mass=p.stamina=87;
   const office=D.office42(w,t);
   assert.equal(office.club,t.id);
   assert.equal(Y.canContact45(w,t,t,p,true),false);
   if(ai)assert.equal(Y.delegate42(w,t,true),true);
   const x=ai?w:office;
   const ok=Y.contact45(x,t,t,p,ai);
   assert.equal(ok,true);
   assert.deepEqual(p.contact45.clubs,[t.id]);
  }
 }
});

test('JT14 · Terugbelbericht opent de juiste jeugdspeler bij de bevoegde club, ook bij een buitenlandse opleiding',()=>{
 for(const external of [false,true]){
  const a=fixture(19,external?'p7ul4l0-0':id),{w,t,p}=a,mine=w.teams.c0;
  assert.ok(Y.contact45(w,mine,t,p));
  w.nextEntries41=[[mine.id],[],[]];
  assert.equal(Y.route42(w,t,p,2,true,{before:87,after:87}),'stay');
  first(a);
  const n=w.news.find(x=>x.youth29===p.id);
  assert.equal(n.office32,mine.id);assert.match(n.msg,/Champions League/);
  const old={...n,msg:p.name+' · Het Champions League-ticket van PSV is bevestigd. Bekijk vandaag bij Scouting › Jeugd opnieuw of je een voorstel wilt doen.'};
  delete old.office32;
  const link='academy14:inspect:'+p.id;
  for(const source of [n,old]){
   assert.ok(UI.letter(w,source).includes(link));
   assert.doesNotMatch(UI.letter(w,source),/vandaag|openbids/);
  }
  assert.ok(!UI.letter(w,{...n,office32:'c1'}).includes(link));
  if(external){
   // Two present desks, one old letter without an office ID. Player
   // identity alone cannot tell us which club received that message.
   const other=w.teams.c172;
   D.owner21(w).active=other.id;
   p.contact45.clubs.push(other.id);w.entries[0].push(other.id);
   assert.doesNotMatch(UI.letter(w,old),/office42:|academy14:/);
   assert.ok(UI.letter(w,n).includes(link));
   p.contact45.clubs.shift();
   assert.ok(UI.letter(w,old).includes('office42:Jeugd:'+p.id));
   p.contact45.clubs=[mine.id];w.entries[0]=[mine.id];
   delete w.owner21.active;
  }
  const owner={...n,owner32:true};
  D.owner21(w).active=mine.id;
  assert.ok(UI.letter(w,owner).includes('office42:Jeugd:'+p.id));
  delete w.owner21.active;
  assert.doesNotMatch(UI.letter(w,owner),/office42:|academy14:/);
  assert.doesNotMatch(UI.letter(w,{...n,youth29:'onbekend'}),/academy14:/);
  w.day=1;
  assert.ok(!Y.returning45(w,p,mine));
  if(external)assert.ok(!UI.letter(w,n).includes(link));
  assert.doesNotMatch(UI.letter(w,old),/vandaag/);
  assert.ok(old.msg.includes('vandaag'));
 }
});
test('JT15 · De verjaardag op de dag van het nieuwe seizoen telt vóór het terugbelbericht',async()=>{
 const {world_birthdays:B}=await engine();
 for(const key of [705,706]){
  const a=fixture(20),{w,t,p}=a;
  p.birth={key,year:2006};
  assert.ok(Y.contact45(w,t,t,p));assert.equal(closing(a),'stay');
  w.entries=w.nextEntries41;delete w.nextEntries41;
  w.year++;t.intake14.year=w.year;w.day=0;
  B.birthdays(w,true);
  assert.equal(p.age,key===705?21:20);
  Y.openContacts45(w);
  assert.equal(w.news.some(n=>n.youth29===p.id),key===706);
  assert.equal(!!p.contact45,key===706);
 }
});
test('JT16 · Gespreksverzoek of uitgesteld besluit gaat naar overleg, een bestuurswissel naar de bestuurskamer',()=>{
 const {w,t}=fixture();
 const note={year:w.year,day:w.day,office32:t.id};
 for(const text of ['Een voorstel. Bekijk Bestuur › Overleg.','Een voorstel. Ga naar Overleg in de bestuurskamer.','Jeugdproject · Akkoord.']){
  const n={...note,msg:'Bestuur · '+text};
  assert.match(UI.letter(w,n),/go15:Bestuur:Overleg/);
  assert.doesNotMatch(UI.letter(w,{...n,office32:'c1'}),/go15:Bestuur:Overleg/);
 }
 assert.match(UI.letter(w,{...note,msg:'Bestuur · De voorzitter vertrekt. De lopende afspraken blijven geldig.'}),/office:Bestuur/);
});
