// Externe analyse van uitsluitend de eigen, vertrouwde meetbestanden.
// node tools/jaaruitspraken27.mjs MAP UITVOERMAP [AANTAL_AFGESLOTEN_JAREN]
import {deserialize} from 'node:v8';
import {existsSync,readFileSync as file,readdirSync,mkdirSync,writeFileSync as write,createReadStream} from 'node:fs';
import {gunzipSync as unzip,createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const [, ,input,out,requested]=process.argv;
assert.ok(input&&out,'Geef de meetmap en de uitvoermap op.');
const path=name=>join(input,name),all=readdirSync(input);
const json=name=>JSON.parse(file(path(name),'utf8'));
const get=name=>JSON.parse(unzip(file(path(name+'.json.gz'))));
const years=[];
for(let y=1;!requested||y<=Number(requested);y++){
 const name='season-'+y+'.json';
 if(!all.includes(name))break;
 const run=json(name);
 const end=all.filter(n=>n.startsWith('step-'+y+'-')&&n.endsWith('.json'))
  .sort((a,b)=>parseInt(b.split('-').at(-1))-parseInt(a.split('-').at(-1))).map(json).find(d=>d.finished);
 if(!end||!run.finished||!all.includes('season-'+y+'-cash.json.gz'))break;
 assert.ok(run.year===y&&run.seed===end.seed&&end.year===y&&end.nextYear===y+1);
 assert.ok(end.valid&&end.afterValid&&!end.issues&&!end.cash.issues.length&&end.unexplained42===0);
 years.push({y,build:run.build,seed:run.seed,day:run.day,end});
}
if(requested)assert.equal(years.length,Number(requested),'Niet alle gevraagde jaren zijn afgesloten.');
if(!years.length){console.log('Nog geen afgesloten jaarrekening.');process.exit(0)}
const n=years.length,first=years[0],{build,seed}=first;
assert.ok(years.every(x=>x.build===build&&x.seed===seed),'Geen verschillende metingen samenvoegen.');
// A world at the following opening is best. A later checkpoint may
// include new payments. Public events and payments are cut off below.
const checkpoint=['after-'+n+'.v8',...[0,17,22].map(d=>'before-'+(n+1)+'-'+d+'.v8.gz'),'world.v8'].find(s=>existsSync(path(s)));
const bytes=file(path(checkpoint)),saved=deserialize(checkpoint.endsWith('.gz')?unzip(bytes):bytes),w=saved.w;
assert.ok(saved.build===build&&saved.seed===seed&&w.year>=n+1,'Controleer herstelpunt en versie.');
const euro=x=>Math.round((x||0)*1000),fmt=x=>x==null?'–':x.toLocaleString('nl-NL');
const cash=x=>x==null?'–':(x<0?'−':'')+'€ '+fmt(Math.abs(x));
const sum=(list,fn)=>list.reduce((s,x)=>s+fn(x),0);
const warn=x=>['warning','plan','oversight','limit','ban','points','drop','refuse','bankrupt'].includes(x);
const stamp=x=>x?'S'+x.year+' d'+x.day:'';
const day=x=>sum(years.slice(0,x.year-1),y=>y.day)+x.day;
const ids=rows=>new Set(rows.map(r=>r.id));
const instances=[],observations=[],cases=[],summaries=[];
const current=new Map(),restored=new Map();
const decisions=(w.decisions11||[]).filter(q=>q.year<=n);
const names={warning:'waarschuwing',plan:'herstelplan',oversight:'toezicht',limit:'uitgavenbeperking',ban:'verbod',
 points:'puntenaftrek',drop:'degradatie',refuse:'hogere licentie geweigerd',bankrupt:'failliet',watch:'volgen',clear:'hersteld',ok:'geen'};
const events=new Map(),liquidations=new Map();
const counting=(m,id)=>m.set(id,(m.get(id)||0)+1);
for(const q of decisions){
 assert.ok(q.year>=1&&q.day<=years[q.year-1].day);
 if(!events.has(q.year))events.set(q.year,[]);
 events.get(q.year).push(q);
}
const anonymous=label=>String(label).replace(/[|\n\r]/g,' ');
const checks=[],credit=[];
const lines=['# Toezicht en herstel in '+(n===1?'één afgesloten seizoen':n+' afgesloten seizoenen'),'',
 'Startwaarde '+seed+' · spelmotor `'+build+'` · jaarstukken en publicaties tot en met S'+n+
 '. De toets gebruikt alleen afgesloten jaren uit één meetreeks.','',
 '| S | Clubjaren | Ooit waarschuwing of zwaarder | Jaarbesluit waarschuwing | Jaarbesluit vanaf waarschuwing | Jaarbesluit herstel | Formele opheffingen | Terugval | Eindtermijn | Faillissement |',
 '|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|'];
for(const {y,day:last,end} of years){
 const h=w.history.find(x=>x.year===y);
 assert.ok(h,'Ontbrekend jaar in het herstelpunt');
 const fileYear=name=>{
  const data=get(name);
  assert.ok(data.year===y&&data.build===build&&(data.seed==null||data.seed===seed));
  return data;
 };
 const opening=fileYear('season-'+y+'-opening').clubs;
 const ledger=fileYear('season-'+y+'-cash');
 assert.equal(ledger.issues.length,0);
 // Unranked non-bankrupt clubs have a money row but no position.
 // Their hearing is still on the same year's closing snapshot. Never
 // read it from a later season, or reassess their current contracts.
 const unranked=new Map();
 const absent=Object.keys(h.unrankedMoney22||{}).filter(id=>
  !h.clubs[id]&&!(w.estates22||[]).some(e=>e.id===id&&e.year===y));
 if(absent.length){
  const openingFile=['after-'+y+'.v8','before-'+(y+1)+'-0.v8.gz'].find(name=>existsSync(path(name)));
  if(openingFile){
   const load=()=>deserialize(openingFile.endsWith('.gz')?unzip(file(path(openingFile))):file(path(openingFile)));
   const next=openingFile===checkpoint?saved:load();
   assert.deepEqual([next.build,next.w.seed,next.w.year,next.w.day],[build,seed,y+1,0],
    'Verkeerd openingsarchief voor de jaarbeoordeling van S'+y);
   for(const id of absent){
    const l=next.w.teams[id]?.licence;
    if(l?.year===y+1&&l.review43?.annual&&l.action===ledger.clubs[id]?.status)unranked.set(id,l.review43);
   }
  }
 }
 const games=new Map();
 for(const f of fileYear('duels-'+y).results){
  if(!f.sc||f.forfeit14||f.forfeit||['friendly','intl'].includes(f.type))continue;
  for(const id of [f.h,f.a])counting(games,id);
 }
 const snapshots=new Map(),sales=new Map(),reviews=new Map();
 function observe(id,day,amount,over,phase){
  if(!snapshots.has(id))snapshots.set(id,{});
  const t=snapshots.get(id);
  const x={day,amount,over,phase};
  if(over>0&&(!t.first||day<t.first.day))t.first=x;
  if(over>0&&(!t.highest||over>t.highest.over))t.highest=x;
  if(!t.low||amount<t.low.amount)t.low=x;
  if(t.sale&&day>t.sale.day){
   if((amount<0||over>0)&&(!t.red||day<t.red.day))t.red=x;
  }
 }
 const continuous=all.includes('continuity-'+y+'.jsonl.gz');
 const trace=all.includes('herstel-'+y+'.jsonl.gz');
 if(trace)for await(const line of createInterface({input:createReadStream(path('herstel-'+y+'.jsonl.gz')).pipe(createGunzip()),crlfDelay:Infinity})){
  const q=JSON.parse(line);
  if(q.event==='review'&&q.day<=last&&q.report?.shortfall>0){
   assert.equal(q.year,y);
   if(!reviews.has(q.id))reviews.set(q.id,[]);
   reviews.get(q.id).push(q);
  }
  if(q.event==='sale'&&q.ok&&q.before){
   if(!sales.has(q.id))sales.set(q.id,[]);
   sales.get(q.id).push(q);
  }
 }
 for(const id of Object.keys(opening))snapshots.set(id,{sale:sales.get(id)?.find(q=>q.cash>0&&!q.players&&!q.coach)});
 if(continuous){
  for await(const line of createInterface({input:createReadStream(path('continuity-'+y+'.jsonl.gz')).pipe(createGunzip()),crlfDelay:Infinity})){
   const [year,d,phase,id,balance,player,coach]=JSON.parse(line);
   assert.equal(year,y);
   if(d<=last)observe(id,d,euro(balance),euro(player)+euro(coach),phase);
  }
 }else{
  const dates=all.filter(s=>s.startsWith('wacht-'+y+'-')&&s.endsWith('.json.gz'))
    .sort((a,b)=>parseInt(a.split('-')[2])-parseInt(b.split('-')[2]));
  for(const name of dates){
   const q=fileYear(name.slice(0,-8));
   for(const t of q.clubs)observe(t.id,q.day,euro(t.cash),euro(t.arrears),'wachtmeting');
  }
 }
 // A hearing may see a missed morning payment that is cured the same
 // afternoon. Those amounts disappear from the daily closing snapshot.
 for(const records of reviews.values())for(const q of records)
  observe(q.id,q.day,euro(q.report.cash),euro(q.report.playerDue)+euro(q.report.coachDue),'review');
 const year=events.get(y)||[],open=new Set(current.keys()),deadline=new Set();
 const rowByClub=new Map();
 for(const q of year){
  if(!rowByClub.has(q.id))rowByClub.set(q.id,[]);
  rowByClub.get(q.id).push(q);
  const id=q.id;
  if(q.action==='oversight'&&q.reason?.startsWith('Hersteltermijn van'))deadline.add(id);
  if(warn(q.action)){
   open.add(id);
   if(!current.has(id)){
    const prior=restored.get(id);
    const period={id,club:q.name,begin:stamp(q),eerste:names[q.action],vanaf:day(q),tot:'',einde:'lopend',dagen:null,
     eerdere_opheffing:stamp(prior),terugval_na_dagen:prior?day(q)-day(prior):null,jaar:y};
    current.set(id,period);instances.push(period);
    restored.delete(id);
   }
  }
  if(q.action==='clear'||q.action==='bankrupt'){
   const period=current.get(id);
   if(period){
    period.tot=stamp(q);period.einde=names[q.action];period.dagen=day(q)-period.vanaf;
    assert.ok(period.dagen>=0);
    current.delete(id);
    if(q.action==='clear')restored.set(id,q);
   }
   if(q.action==='bankrupt')restored.delete(id);
  }
 }
 const rows=[];
 let heavy=0;
 for(const [id,t] of Object.entries(ledger.clubs)){
  const pos=h.clubs[id],licence=pos?.licence,b=t.ledger;
  const start=opening[id],samples=snapshots.get(id),list=rowByClub.get(id)||[];
  const x=(w.estates22||[]).find(e=>e.id===id&&e.year===y);
  // A club denied entry need not have a final position. A restart may
  // already show a fresh licence. The estate records the effective ruling.
  const code=x?'bankrupt':licence?.action||t.status||'ok';
  if(warn(code)){open.add(id);heavy++}
  const review=x?.review43||licence?.review43||unranked.get(id);
  const coverage=review?euro(review.finalCoverage44??review.eligible44??review.total):null;
  const left=review?euro(review.finalShortfall??review.shortfall):null;
  const emergency=euro(b?.liquidation);
  if(emergency)counting(liquidations,id);
  const played=games.get(id)||0;
  const record={jaar:y,id,club:t.name,klasse:start?.division,duels:played,kas_begin:euro(b?.opening),
   kas_dag0:euro(start?.cash),loon_opening:euro(start?.arrears),contracten_begin:start?.roster.length,
   loon_eerst_dag:samples?.first?.day,loon_eerst:samples?.first?.over,loon_piek:samples?.highest?.over,
   laagste_gemeten_kas:samples?.low?.amount,laagste_dag:samples?.low?.day,
   uitspraak_eerst:list.find(e=>warn(e.action))?.day,reden_eerst:list.find(e=>warn(e.action))?.reason,
   waarschuwing_of_zwaarder:Number(open.has(id)),noodtermijn:Number(deadline.has(id)),jaarbesluit:names[code]||code,
   verloop:list.map(e=>e.day+' '+(names[e.action]||e.title)).join(', '),sluiting:euro(x?.review43?.finalCash??b?.closing),jaarboekkas:euro(b?.closing),loonbetaald:euro(b?.payroll),
   afstoting:emergency,positief_na_verkoop:samples?.sale?.day,kas_na_verkoop:samples?.sale?euro(samples.sale.cash):null,volgende_tekort:samples?.red?.day,kas_terugval:samples?.red?.amount,loon_terugval:samples?.red?.over,
   uitspraakbedrag:review?euro(review.shortfall):null,na_verkoop:left,erkende_dekking:coverage,ruimte:review?coverage-left:null,boedel:x?euro(x.claims11):null};
  rows.push(record);
  if(trace&&(reviews.has(id)||record.loon_eerst_dag!=null||record.waarschuwing_of_zwaarder)){
   const records=reviews.get(id)||[],first=records[0],denied=records.find(q=>q.credit?.ok===false);
   const report=denied?.report;
   credit.push({jaar:y,id,club:t.name,klasse:record.klasse,eerste_loondag_open:record.loon_eerst_dag,loon:record.loon_eerst,
    eerste_toets_met_tekort:first?.day,tekort:first?euro(first.report.shortfall):null,
    eerste_negatieve_offerte:denied?.day,reden:denied?.credit?.reason,
    kas:report?euro(report.cash):null,spelersloon:report?euro(report.playerDue):null,trainersloon:report?euro(report.coachDue):null,
    opeisbaar:report?euro(report.shortfall):null,ruimte:report?euro(report.credit):null,
    termijn:denied?.deadline,eerste_maatregel:record.uitspraak_eerst,reden_maatregel:record.reden_eerst,
    opgeheven:list.find(q=>q.action==='clear')?.day,jaarbesluit:record.jaarbesluit});
  }
  if(x){
   const r=x.review43||licence.review43;
   assert.ok(x.creditors11&&x.payments11&&r);
   const amounts=kind=>sum(x.creditors11.filter(a=>a.kind===kind),a=>euro(a.amount));
   const claims=euro(x.claims11),paid=sum(x.payments11.filter(p=>p.year<=n),p=>euro(p.amount));
   assert.equal(sum(x.creditors11,a=>euro(a.amount)),claims);
   assert.equal(euro(x.paid11)+euro(x.unpaid11),claims);
   assert.equal(sum(x.payments11,p=>euro(p.amount)),euro(x.paid11));
   assert.ok(euro(x.received)>=paid&&claims>=paid);
   cases.push({jaar:y,dag:x.day,id,club:t.name,klasse:start?.division,duels:played,kas_begin:record.kas_begin,
    loon_begin:record.loon_opening,laagste_kas:record.laagste_gemeten_kas,eerste_signaal:record.uitspraak_eerst,
    eerste_loon:record.loon_eerst_dag,termijn:deadline.has(id),afstoting:emergency,
    tekort:euro(r.shortfall),dekking:euro(r.eligible44??r.total),spelerrechten:euro(r.players),gebouwen:euro(r.property),
    kas_slot:euro(r.finalCash),spelers:amounts('players'),trainer:amounts('salary'),roodstand:amounts('overdraft'),
    hoofdsom:amounts('principal'),transfers:amounts('transfer'),vorderingen:claims,betaald:paid,open:claims-paid,
    krediet_nieuw:euro(x.loan),herstart:x.restarted43,opgeheven:x.closed});
  }
 }
 assert.equal(rows.length,end.clubBooks);
 assert.equal(rows.filter(t=>t.boedel!=null).length,end.estates.length);
 assert.ok(rows.every(t=>(t.boedel!=null)===(t.jaarbesluit===names.bankrupt)),'Een boedel zonder uitspraak of andersom.');
 const summary={jaar:y,clubs:rows.length,waarschuwing:open.size,licht:rows.filter(t=>t.jaarbesluit===names.warning).length,
  zwaar:heavy,herstel:rows.filter(t=>t.jaarbesluit===names.clear).length,
  opheffingen:year.filter(q=>q.action==='clear').length,terugval:instances.filter(p=>p.jaar===y&&p.eerdere_opheffing).length,
  termijn:deadline.size,failliet:end.estates.length};
 summaries.push(summary);observations.push(...rows);
 lines.push('| '+Object.values(summary).join(' | ')+' |');
 checks.push((continuous?'daglog':'wachtmetingen')+(trace?' en verkoopregistratie':''));
}
const clear=instances.filter(q=>q.einde==='hersteld');
const relapses=instances.filter(q=>q.eerdere_opheffing);
const annual=observations.filter(q=>q.jaarbesluit==='hersteld');
const recovery=observations.filter(q=>q.afstoting>0);
const deadline=observations.filter(q=>q.noodtermijn);
const waiting=observations.filter(q=>q.klasse===5);
const noGame=observations.filter(q=>!q.duels);
const median=values=>{
 const a=values.sort((x,y)=>x-y),mid=Math.floor(a.length/2);
 return a.length?(a.length%2?a[mid]:(a[mid-1]+a[mid])/2):null;
};
const who=list=>[...new Set(list.map(t=>t.club))].map(anonymous).join(', ')||'geen';
const repeated=[...liquidations.entries()].filter(x=>x[1]>1);
const margin=observations.filter(q=>q.na_verkoop>0&&q.boedel==null&&q.ruimte>=0).sort((a,b)=>a.ruimte-b.ruimte);
const same=observations.filter(q=>q.volgende_tekort!=null);
lines.push('',
 'De derde kolom telt unieke clubs per seizoen vanaf een formele waarschuwing, ook bij een eerdere maatregel die nog liep. Alleen volgen telt niet. De volgende twee kolommen betreffen uitsluitend de jaaruitspraak. Een jaaruitspraak kan ook volgen op tussentijds herstel.',
 '',
 '## Hoe lang duurde het?',
 '',
 annual.length+' jaaruitspraken tot herstel betreffen '+ids(annual).size+' verschillende clubs. In het publicatieregister zijn '+clear.length+
 ' afgesloten perioden onder toezicht bij '+ids(clear).size+' clubs aangetroffen. De mediane duur van die afgesloten perioden is '+fmt(median(clear.map(q=>q.dagen)))+
 ' kalenderdagen. Er waren '+relapses.length+' nieuwe maatregelen na formele opheffing bij '+ids(relapses).size+
 ' clubs. Een verzwaring tijdens een lopende zaak telt niet als terugval. Een faillissement sluit de zaak zonder herstel af. Aan de meetgrens liepen '+current.size+' perioden nog door.',
 '',
 '## Nood en herstel',
 '',
 (deadline.length?'In '+deadline.length+' clubjaren kregen de volgende clubs een laatste hersteltermijn wegens ontoereikende dekking. '+who(deadline)+'. In '+deadline.filter(t=>t.boedel!=null).length+' gevallen volgde datzelfde jaar een boedel.':'De bond publiceerde geen laatste termijn wegens ontoereikende dekking. Gebruik voor risico bij de jaargrens ook de clubjaren met open loon en beperkte dekking.')+' Een waarschuwing of roodstand alleen telt niet als laatste termijn.',
 '',
 'Bij '+margin.length+' jaarbeoordelingen zonder faillissement bleef na de eigenlijke afrekening een tekort waarop de erkende dekking nog toereikend was. Onderstaande bedragen laten per jaar de krapste van deze dekkingen zien. Dit is een schatting van verhaalbare middelen, geen geld op de bank of garantie op verkoop.',
 '',
 ...years.flatMap((_,i)=>{
  const t=margin.find(q=>q.jaar===i+1);
  return t?['- S'+t.jaar+' '+anonymous(t.club)+' · tekort '+cash(t.na_verkoop)+' · erkend '+cash(t.erkende_dekking)+' · ruimte '+cash(t.ruimte)]:[];
 }),
 '',
 'Het jaarboek bevat '+recovery.length+' clubjaren met een opbrengst uit het afstoten van voorzieningen bij '+ids(recovery).size+
 ' clubs. Daarvan eindigden '+recovery.filter(t=>t.sluiting<0).length+' jaren met een negatieve bankstand en '+recovery.filter(t=>t.boedel!=null).length+
 ' met een afwikkeling. De volgende clubs stootten in meer dan één jaar voorzieningen af.',
 '',
 ...(repeated.length?repeated.map(([id,count])=>'- '+anonymous(recovery.find(t=>t.id===id).club)+' in '+count+' jaren') : ['Geen in deze reeks.']),
 '',
 ...(checks.some(a=>a.includes('verkoopregistratie'))?[
  'In '+observations.filter(t=>t.positief_na_verkoop!=null).length+
  ' clubjaren was de kas na een geregistreerde verkoop positief en was het loon voldaan. In '+same.length+' daarvan was de kas op een latere dag van dat jaar weer negatief of was er opnieuw achterstallig loon.',
  ...same.map(t=>'- S'+t.jaar+' '+anonymous(t.club)+' · dag '+t.positief_na_verkoop+' na verkoop '+cash(t.kas_na_verkoop)+' · dag '+t.volgende_tekort+' kas '+cash(t.kas_terugval)+' · loon open '+cash(t.loon_terugval))
 ]:['De intradagstanden onmiddellijk na een verkoop zijn hier niet gemeten. Een positief jaarsaldo bewijst niet dat de verkoop een probleem blijvend verhielp.']),
 '',
 '## Deelname en faillissementen',
 '',
 'De wachtkamer telde bij aanvang '+waiting.length+' clubjaren met '+waiting.filter(t=>t.boedel!=null).length+
 (waiting.filter(t=>t.boedel!=null).length===1?' uitspraak.':' uitspraken.')+' Het gehele veld telde '+observations.length+' clubjaren met '+cases.length+' '+(cases.length===1?'faillissement':'faillissementen')+' bij '+ids(cases).size+(ids(cases).size===1?' club':' clubs')+'. Er waren '+noGame.length+' clubjaren zonder gespeeld officieel duel. Internationale landenwedstrijden, oefenwedstrijden en reglementaire uitslagen blijven buiten de telling.',
 ...noGame.map(t=>'- S'+t.jaar+' '+anonymous(t.club)+' · beginsaldo '+cash(t.kas_begin)+' · jaarbesluit '+t.jaarbesluit),
 '');
for(const q of cases){
 const past=observations.filter(t=>t.id===q.id&&t.jaar<=q.jaar),after=observations.find(t=>t.id===q.id&&t.jaar===q.jaar+1);
 lines.push('### '+anonymous(q.club)+' · S'+q.jaar+' dag '+q.dag,'',
  '| S | Duels | Beginkas | Eerste waargenomen achterstand | Eerste uitspraak | Noodverkoop | Eindkas | Jaarbesluit |',
  '|---:|---:|---:|---|---|---:|---:|---|',
  ...past.map(t=>'| '+[t.jaar,t.duels,cash(t.kas_begin),t.loon_eerst_dag!=null?'Dag '+t.loon_eerst_dag+' · '+cash(t.loon_eerst):'Niet waargenomen',
    t.uitspraak_eerst!=null?'Dag '+t.uitspraak_eerst:'–',cash(t.afstoting),cash(t.sluiting),t.jaarbesluit].join(' | ')+' |'),
  '',
  'Tijdens de beoordeling stond '+cash(q.tekort)+' tekort tegenover '+cash(q.dekking)+' erkende mogelijkheden. De geraamde spelersrechten waren '+cash(q.spelerrechten)+
   ' en de resterende gebouwen '+cash(q.gebouwen)+'. Na afwikkeling waren er '+cash(q.vorderingen)+' aan vorderingen. Daarvan werd voor de meetgrens '+cash(q.betaald)+' voldaan. Afzonderlijk nieuw krediet bedroeg '+cash(q.krediet_nieuw)+'.',
  '',
  q.opgeheven?'De opgerichte club is gesloten.':after?'De opvolger in S'+after.jaar+' speelde '+after.duels+' officiële wedstrijden en sloot af op '+cash(after.sluiting)+'.':'De eerstvolgende volledige jaargang ligt na de meetgrens.',
  '');
}
if(credit.length){
 const declined=credit.filter(q=>q.eerste_negatieve_offerte!=null);
 const reasons=[...new Set(declined.map(q=>q.reden))];
 lines.push('## Eerste rekening en kredietbeoordeling','',
  'Een uitspraak en opheffing op dezelfde dag tellen mee, ook als het dagrapport alweer een gezonde club laat zien. De gemeten loonpiek en laagste kas omvatten ook de tussentijdse kredietbeoordelingen bij een opeisbaar tekort.',
  '',
  'Het [overzicht per club en jaar](kredieten.csv) vergelijkt de vroegst gemeten loonachterstand, kredietbeperking bij een opeisbaar tekort en formele maatregel. De kolommen vanaf de negatieve offerte tot en met de termijn beschrijven het moment van die offerte. Een melding zonder tekort is geen afwijzing. Een offerte is een toets, ook wanneer het bestuur daarna geen krediet aanvraagt.',
  '',
  'Bij '+declined.length+' clubjaren en '+ids(declined).size+' afzonderlijke clubs was er een negatieve beoordeling. Per clubjaar telt de eerste reden.',
  '',
  ...reasons.map(reason=>'- '+declined.filter(q=>q.reden===reason).length+' × '+anonymous(reason)),
  '');
}
lines.push('## Afbakening','',
 'De duur loopt van dag tot dag, inclusief eventuele seizoenovergang. Periode en terugval zijn alleen aan gepubliceerde besluiten gekoppeld. De eindkas bij faillissement is het saldo na de laatste verkoop vóór afwikkeling. De kolom jaarboekkas kan al het nieuwe krediet bevatten. De boedel telt betaalde vorderingen tot en met het laatste afgesloten jaar. Nieuw krediet blijft apart. Als het laatste dagbestand al een volgend jaar bevat, tellen latere uitkeringen niet mee.',
 '',
 'Bij een club zonder eindpositie en zonder boedel komen de bedragen van de zitting uit het archief op de eerste ochtend na die zitting. Latere loonafspraken, verkopen of maatregelen wijzigen deze gegevens niet. Zonder passend openingsarchief blijven die bedragen leeg.',
 '',
 'Bronnen per jaar zijn '+checks.map((s,i)=>'S'+(i+1)+' '+s).join(', ')+'. Het daglog registreert wijzigingen en controledagen. De wachtmetingen zijn losse waarnemingen. Ontbrekende daggegevens bewijzen geen afwezigheid van korter durende problemen. Een leeg bedrag bij een datum betekent dat de gebeurtenis niet is waargenomen.',
 '',
 '[Clubjaren](clubjaren.csv) · [Perioden en terugval](perioden.csv)'+(cases.length?' · [Boedels](boedels.csv)':'')+' · [Jaaroverzicht](jaren.csv)','');
mkdirSync(out,{recursive:true});
function csv(name,rows,empty=[]){
 const keys=rows.length?Object.keys(rows[0]):empty;
 const quote=x=>x==null?'':'"'+String(x).replaceAll('"','""')+'"';
 const data=[keys.join(';'),...rows.map(row=>keys.map(k=>quote(row[k])).join(';'))];
 write(join(out,name+'.csv'),data.join('\n')+'\n');
}
csv('clubjaren',observations);
csv('perioden',instances,['id','club','begin','einde','dagen']);
csv('boedels',cases,['jaar','dag','id','club']);
csv('jaren',summaries);
if(credit.length)csv('kredieten',credit);
write(join(out,'toezicht.md'),lines.join('\n'));
console.log({seed,build,years:n,checkpoint,clubs:observations.length,clear:clear.length,relapses:relapses.length,estates:cases.length});
