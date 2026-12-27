// Independent accounting from completed years only. Do not start the engine,
// replay decisions, or rewrite saves. Convert k€ to integer euros at the edge.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const [src='dist/sim-23901-20',out='../Onderzoek-2.44/data']=process.argv.slice(2);
const build=createHash('sha256').update(readFileSync('dist/site/world/game-worker.js')).digest('hex');
const years=[];
for(let y=1;y<=10&&existsSync(join(src,'after-'+y+'.v8'));y++)years.push(y);
assert(years.length,'Nog geen voltooid seizoen');
const dates=[0,2,3,11,12,26,'172-close','jaargrens'];
const issues=[],rows=[],fields=[],accounts=[];
function check(condition,label){
 if(!condition)issues.push(label);
}
const sum=(list,f)=>list.reduce((s,x)=>s+f(x),0);
const eur=x=>Math.round(x*1000);
function euro(x,label){
 const n=eur(x);
 assert(Number.isSafeInteger(n)&&Number.isFinite(x),label+' is geen veilig bedrag');
 check(n/1000===x,label+' bevat een fractie van een euro');
 return n||0;
}
const optional=x=>x==null?'':eur(x);
const level=d=>d===4?'W':d+1;
const yn=x=>x?'ja':'nee';
const signed=a=>a&&['signed','settled','lost'].includes(a.status);
const state={held:'gereserveerd',refused:'geweigerd',expired:'vervallen',signed:'getekend',lost:'beëindigd bij faillissement',settled:'afgerekend'};
const balance=a=>a.local+a.fund+a.held;
const byKey=(array,k)=>Object.fromEntries(array.map(x=>[x[k],x]));
function portion(day){
 const payday=n=>Math.round(172*n/52);
 if(day>=172)return 1;
 let i=0;
 while(payday(i+1)<=day)i++;
 return (i+(day-payday(i))/(payday(i+1)-payday(i)))/52;
}
// Inputs for the municipality's own maximum hourly price and annual demand.
// These are reconstructed offers, not amounts actually paid to clubs.
function local(y,id,key){
 let hash=2166136261;
 for(const c of [23901,y,id,key].join('/'))hash=Math.imul(hash^c.charCodeAt(0),16777619);
 return (hash>>>0)/4294967296;
}

function read(y,date){
 const final=date==='jaargrens';
 const file=final?'after-'+y+'.v8':'before-'+y+'-'+date+'.v8.gz';
 const raw=readFileSync(join(src,file));
 const {w,build:actual,seed,half}=deserialize(final?raw:gunzipSync(raw));
 assert.equal(actual,build,file+' andere spelbundel');
 assert.equal(seed,23901);assert.equal(w.seed,seed);assert.equal(half,20);
 assert.equal(w.year,y+Number(final));assert.equal(w.day,final?0:parseInt(date));
 assert.equal(!!w.finished,date==='172-close');
 assert(w.exact&&w.unemployed20&&!w.coach&&w.perHalf===20&&!w.owner21?.active&&!w.long16);
 const z=w.owner21||{};
 assert.equal(Object.keys(z.portfolio||{}).length,0);
 assert.equal(z.acquisitions42?.length||0,0);
 const desc='S'+y+' '+date;
 const a={},clubs={};
 for(const c of Object.keys(w.strength)){
  const fund=euro(z.origins44?.[c]??0,desc+' '+c);
  check(fund>=0,desc+' negatief fonds '+c);
  a[c]={country:c,fund,local:0,held:0,div:0,cap:0,reserve:0,returned:0,advance:0,proceeds:0};
 }
 assert.equal(Object.keys(a).length,8);
 for(const c of Object.keys(z.origins44||{}))assert(Object.hasOwn(a,c),desc+' onbekende herkomst '+c);
 for(const id of Object.keys(z.investors34||{}))assert(Object.hasOwn(w.teams,id),desc+' reserve zonder club '+id);
 const unknown=euro(z.market42??0,desc+' marktfonds')-sum(Object.values(a),x=>x.fund);
 check(unknown===0,desc+' anoniem saldo in nieuwe loopbaan '+unknown);
 const exits=byKey((w.withdrawals22||[]).filter(r=>r.year===y),'club');
 for(const [id,t] of Object.entries(w.teams)){
  const tag=desc+' '+id,home=a[t.country];
  assert(home,tag+' onbekend vestigingsland');
  const b=final?t.ledger:t.flows||{};
  if(final)assert.equal(b.year,y,tag);
  const local=euro(z.investors34?.[id]??0,tag+' lokale kas');
  const div=-euro(b.dividend21??0,tag+' dividend')||0,cap=euro(b.ownerCapital21??0,tag+' storting');
  const advance=euro(b.investor??0,tag+' voorschot');
  check(local>=0&&div>=0&&cap>=0&&advance>=0,tag+' ongeldige richting boeking');
  home.local+=local;home.div+=div;home.cap+=cap;
  const m=t.media44,current=m?.year===y;
  const proceeds=final?euro(b.ceded44,tag+' afdracht'):0;
  check(proceeds>=0,tag+' negatieve afdracht');
  if(current){
   const source=a[m.country];
   assert(source,tag+' onbekende fondsherkomst');
   const n=euro(m.advance,tag+' aanbod');
   check(m.club===id&&m.pct>=1&&m.pct<100&&Number.isInteger(m.pct)&&n>0,tag+' ongeldige voorwaarden');
   source.reserve+=n;
   if(m.status==='held')source.held+=n;
   if(['expired','refused'].includes(m.status))source.returned+=n;
   source.advance+=advance;
   check(advance===(signed(m)?n:0),tag+' verschil voorschot en ontvangst');
  }else check(advance===0,tag+' ontvangst zonder nieuwe overeenkomst');
  if(proceeds){
   check(m?.year===y-1&&m.closed===y&&signed(m),tag+' afdracht zonder overeenkomst vorig seizoen');
   if(m&&a[m.country])a[m.country].proceeds+=proceeds;
  }
  if(final){
   const ongoing=m?.year===y&&m.status==='signed';
   check(euro(b.balance9.mediaAdvance44,tag+' vooruitontvangen')===(ongoing?advance:0),tag+' onjuiste vooruitontvangst op balans');
   check(eur(b.balance9.funding)===cap-div+eur(b.takeover20||0),tag+' verkeerd verwerkte kapitaalinbreng');
   if(ongoing||m?.closed===y&&signed(m))check(b.media44?.status===m.status&&b.media44?.country===m.country,tag+' contract ontbreekt in jaarboek');
   if(m?.closed===y&&signed(m))check(euro(m.proceeds,tag+' fondsontvangst')===proceeds,tag+' fondsontvangst wijkt af van afdracht');
  }
  const exit=exits[id]?.day;
  clubs[id]={
   id,name:t.name,country:t.country,d:t.division,pending:!!t.pending22,exit,local,div,cap,advance,proceeds,
   cash:eur(t.cash),media:m,field:t.site37?.field44,room:t.site37?.letting42,
   risk:t.board20?.risk,patience:t.board20?.patience,finance:t.board20?.finance,investment:t.board20?.investment,
   ledger:final?b:null,rank:final?w.history[0].clubs[id]?.place:null,
   failed:!!exit||t.licence?.action==='bankrupt'&&t.licence.year===y+1
  };
 }
 return {date,a,clubs,unknown};
}

let prior;
function reconcile(y,stages){
 let prev;
 const start=stages[0];
 for(const s of stages){
  const first=s.date===0;
  for(const [c,x] of Object.entries(s.a)){
   const tag='S'+y+' '+s.date+' '+c,base=start.a[c],p=prev?.a[c]??base;
   if(first){
    if(prior)check(prior.a[c].fund===x.fund&&prior.a[c].local===x.local,tag+' jaarovergang wijzigt saldo');
    else check(!balance(x),tag+' startkapitaal zonder bron');
    check(!x.held&&!x.reserve&&!x.advance&&!x.div&&!x.cap,tag+' mutatie voor opening');
   }
   const contributed=base.local+x.div-x.cap-x.local;
   const into=contributed-(base.local+p.div-p.cap-p.local);
   const difference=balance(x)-balance(base)-x.div+x.cap+x.advance-x.proceeds;
   const diffFund=x.fund-base.fund-contributed+x.reserve-x.returned-x.proceeds;
   check(into>=0,tag+' negatieve inleg in fonds');
   check(x.reserve===x.held+x.returned+x.advance,tag+' depot sluit niet');
   check(!difference&&!diffFund,tag+' onverklaard saldo van € '+difference+' en fondsafwijking € '+diffFund);
   accounts.push([y,s.date,c,x.local,x.fund,x.held,balance(x),x.div-p.div,x.cap-p.cap,into,
    x.reserve-p.reserve,x.returned-p.returned,x.advance-p.advance,x.proceeds-p.proceeds,difference,diffFund]);
  }
  for(const t of Object.values(s.clubs)){
   const tag='S'+y+' '+s.date+' '+t.id,old=first?prior?.clubs[t.id]:prev.clubs[t.id];
   if(!old)continue;
   check(old.country===t.country,tag+' wijziging herkomst');
   if(first)check(old.local===t.local,tag+' lokale kas wijzigt rond jaargrens');
   else{
    const into=old.local+t.div-old.div-t.cap+old.cap-t.local;
    check(into>=0,tag+' extra geld in lokale kas');
    check(t.div>=old.div&&t.cap>=old.cap,tag+' teruggedraaide mutatie');
    if(!t.failed&&t.div===old.div)check(!into,tag+' afboeking zonder dividend of faillissement');
   }
  }
  prev=s;
 }
 prior=prev;
}

function analyse(y,id,stages){
 const [o,day2,d3,d11,d12,reg,close,last]=stages.map(s=>s.clubs[id]);
 const b=last.ledger,tag='S'+y+' '+id;
 const exit=close.exit??last.exit,part=exit?portion(exit):1;
 const club={id,name:o.name,y,country:o.country,level:level(b.division),entered:!reg.pending,
  exit,rank:last.rank,next:level(last.d),failed:last.failed};
 const gross=euro(b.grossRights44,tag+' bruto rechten'),net=euro(b.rights,tag+' netto rechten');
 const venue=euro(b.venue42,tag+' verhuur'),wages=euro(b.wageAid42,tag+' loondekking');
 check(gross===net+last.proceeds,tag+' bruto rechten ongelijk aan netto plus overdracht');
 check(net+venue+wages===euro(b.income,tag+' vast inkomen'),tag+' inkomsten sluiten niet op nettorechten en huur');
 check(!wages,tag+' loondekking zonder oude loopbaan');
 const m=last.media,offer=m?.year===y?m:null;
 const prior=o.media?.status==='signed'?o.media:null;
 if(prior){
  check(!offer&&prior.year===y-1&&m?.year===prior.year&&m.closed===y&&['settled','lost'].includes(m.status),
   tag+' oude overeenkomst niet afzonderlijk afgewikkeld');
  check(prior.country===m?.country&&prior.pct===m.pct&&prior.advance===m.advance,tag+' gewijzigde oorsprong of aanspraak');
 }
 const due=prior?Math.round(gross*prior.pct/100):0;
 check(Math.abs(due-last.proceeds)<=Number(!!exit),tag+' percentage afdracht wijkt af');
 if(offer){
  check(!prior&&day2.media?.year!==y&&d3.media?.status==='held'&&d3.media.year===y,tag+' depot niet gezien bij aanvang');
  for(const t of [d3,d11,d12,reg,close])for(const k of ['country','pct','advance','year','club','base','lower','higher','until']){
   check(t.media?.[k]===offer[k],tag+' wijziging bij bod '+k);
  }
  check(!['held','settled'].includes(offer.status)&&d12.media?.status!=='held',tag+' openstaand of vroeg afgewikkeld bod');
  check(offer.until===10&&offer.owner!==true,tag+' termijn of bestuur onjuist');
  if(offer.status!=='expired'){
   const j=offer.judge;
   check(offer.day>=3&&offer.day<=10&&offer.owner===false&&j?.sign===!!signed(offer),tag+' afwijkend bestuursbesluit');
   if(j)check(j.sign?j.gain>=j.price:j.gain<=j.price,tag+' oordeel strijdig met bestuurlijke afweging');
  }
 }else check(d3.media?.year!==y,tag+' zoekgeraakt bod');
 const paid=last.div;
 const into=o.local+paid-last.cap-last.local;
 const beforeWindow=o.local+day2.div-day2.cap-day2.local;
 const expected=eur((day2.div/1000)*(1-day2.investment));
 if(!day2.failed&&Number.isFinite(expected))check(beforeWindow===expected,tag+' afwijkende inleg na dividend');
 check(paid===day2.div,tag+' dividend buiten uitkeringsdag');
 const a={...club,opening:o.local,div:paid,cap:last.cap,into,beforeWindow,closing:last.local,offer,
  on11:d11.media?.year===y?d11.media.status:null,on12:d12.media?.year===y?d12.media.status:null,
  cash:d3.cash,finalCash:eur(b.closing),profit:optional(b.balance9.profit),risk:d3.risk,patience:d3.patience,
  advance:last.advance,proceeds:last.proceeds,gross,net,prior,market:offer?offer.country===o.country?'binnenland':'buitenland':''};
 rows.push(a);

 const f=o.field;
 assert.equal(f?.year,y,tag+' geen jaarcontract bij opening');
 const max=25+Math.floor(40*local(y,id,'veldbudget')),demand=40*Math.floor(13*local(y,id,'schoolsport'));
 const proposed=Math.floor(Math.min(demand,f.capacity)/40)*40;
 check(f.demand===demand&&f.hours===(f.rate<=max&&f.rate>f.cost?proposed:0),tag+' veldvraag of tarief sluit niet');
 check(f.hours<=f.capacity&&f.hours<=f.demand&&f.capacity<=500&&f.hours%40===0,tag+' ongeldige uren');
 let end;
 for(const s of stages.slice(0,-1)){
  const g=s.clubs[id].field;
  if(!g){check(!!s.clubs[id].exit,tag+' veldafspraak verdween voor faillissement');continue}
  for(const k of ['year','capacity','demand','rate','cost','hours','start'])check(f[k]===g[k],tag+' wijziging veldcontract '+k);
  check(g.start<=g.end&&g.end<=(end??1),tag+' verruimde einddatum');
  end=g.end;
 }
 const rendered=b.fieldHours44,limit=Math.floor(f.hours*Math.max(0,Math.min(part,end)-f.start)+1e-8);
 check(Number.isInteger(rendered)&&rendered>=0&&rendered<=limit,tag+' ongedekte uren');
 if(!exit||end<=part)check(rendered===limit,tag+' uurverschil bij sluiting');
 const revenue=euro(b.fieldGross44,tag+' veldomzet'),cost=euro(b.fieldCost44,tag+' veldkosten'),paidNet=euro(b.fieldNet44,tag+' veldnetto');
 check(revenue===rendered*f.rate&&cost===rendered*f.cost&&revenue-cost===paidNet,tag+' onjuist veldbedrag');
 const room=venue-paidNet;
 check(room>=0,tag+' negatieve zaalhuur');
 if(!exit){
  const r=close.room;
  const expected=r?.year===y?r.rate*Math.max(0,r.end-r.start):0;
  check(venue===eur(expected+paidNet/1000),tag+' zaalhuur sluit niet naast veldhuur');
 }
 const reason=!f.demand?'geen vraag':f.capacity<40?'geen volledig lesblok':f.rate>max?'boven gemeentebudget':
  f.rate<=f.cost?'tarief dekt kosten niet':rendered<f.hours?'deels of niet geleverd':'volledig geleverd';
 fields.push({...club,...f,hourCost:f.cost,rendered,end:close.field?.end,max,revenue,cost,paidNet,venue,room,reason});
}

for(const y of years){
 const stages=dates.map(d=>read(y,d));
 reconcile(y,stages);
 for(const id of Object.keys(stages[0].clubs))analyse(y,id,stages);
 console.log('S'+y,Object.keys(stages[0].clubs).length,'clubjaren beoordeeld, cumulatief',issues.length,'afwijkingen');
}
const index=new Map(rows.map(r=>[r.y+'/'+r.id,r]));
const offers=rows.filter(r=>r.offer);
for(const r of offers.filter(x=>signed(x.offer))){
 const closed=r.offer.status==='lost'?r:index.get((r.y+1)+'/'+r.id);
 check(!!closed||r.y===years.at(-1),'Geen afrekening '+r.y+' '+r.id);
 if(!closed)continue;
 r.settlement=closed;
 r.result=closed.proceeds-r.advance;
 if(closed!==r)check(closed.prior?.year===r.y,'Ontbrekende overdracht '+r.y+' '+r.id);
}

mkdirSync(out,{recursive:true});
function csv(file,header,body){
 const h=header.split('|'),quote=v=>'"'+(typeof v==='number'?String(v).replace('.',','):String(v??'')).replaceAll('"','""')+'"';
 const all=[h,...body].map(row=>{
  assert.equal(row.length,h.length,file);
  return row.map(quote).join(';');
 });
 writeFileSync(join(out,file+'.csv'),'\uFEFF'+all.join('\r\n')+'\r\n');
}
const head='id|club|S|land|klasse|ingeschreven_d26|uitvaldag|plaats|volgend_niveau_d0|failliet';
const common=r=>[r.id,r.name,r.y,r.country,r.level,yn(r.entered),r.exit,r.rank,r.next,yn(r.failed)];
csv('investeerders44',head+
 '|lokale_kas_begin|dividend|lokale_storting_club|inleg_fonds_voor_d2|inleg_fonds_later|lokale_kas_eind'+
 '|fondsland|herkomst|aandeel_pct|in_depot_d3|status_d11|status_d12|besluitdag|bod_eind|vrijgevallen|voorschot_ontvangen'+
 '|afdracht_bij_gelijk|bij_stijgen|bij_dalen|bestuursreden|afweging_nut|afweging_prijs|direct_tekort|verwacht_tekort|jaarprognose|kredietruimte|kasraming_volgend_jaar_na_bod|risico_d3|geduld_d3|kas_d3|kas_slot|jaarresultaat'+
 '|bruto_rechten|afdracht_dit_jaar|netto_rechten|afgedragen_aan|oorspronkelijk_bod_S'+
 '|afrekening_bod_S|klasse_bij_afrekening|uitvaldag_bij_afrekening|failliet_bij_afrekening|werkelijke_opbrengst_fonds|fondsresultaat',
 rows.map(r=>{
  const a=r.offer,j=a?.judge,s=r.settlement;
  return [...common(r),r.opening,r.div,r.cap,r.beforeWindow,r.into-r.beforeWindow,r.closing,
   a?.country,r.market,a?.pct,optional(a?.advance),state[r.on11],state[r.on12],a?.day,state[a?.status],
   a&&!signed(a)?eur(a.advance):0,r.advance,
   optional(a?.base),optional(a?.higher),optional(a?.lower),j?.why,optional(j?.gain),optional(j?.price),optional(j?.imminent),
   optional(j?.gap),optional(j?.closing),optional(j?.credit),optional(j?.future),r.risk,r.patience,r.cash,r.finalCash,r.profit,
   r.gross,r.proceeds,r.net,r.prior?.country,r.prior?.year,
   s?.y,s?.level,s?.exit,s?yn(s.failed):'',s?.proceeds,r.result];
 }));
csv('veldverhuur44',head+
 '|capaciteit_uren|vraag_uren|max_gemeente_per_uur|prijs_per_uur|kosten_per_uur|afspraak_uren|laatste_eindfractie|geleverde_uren|niet_geleverd|gemeente_bruto|veldkosten|veld_netto|zalen_netto|totaal_verhuur|uitkomst',
 fields.map(r=>[...common(r),r.capacity,r.demand,r.max,r.rate,r.hourCost,r.hours,r.end,r.rendered,r.hours-r.rendered,
  r.revenue,r.cost,r.paidNet,r.room,r.venue,r.reason]));
csv('fondsbalansen44','S|moment|fondsland|lokale_kassen|vrij_fonds|in_depot|totaal|dividend|storting_in_club|uit_lokaal_naar_fonds|gereserveerd|vrijgevallen|voorschot_uitbetaald|rechten_ontvangen|onverklaard_totaal|onverklaard_fonds',accounts);

const text=[],say=(...s)=>text.push(...s,'');
const nf=new Intl.NumberFormat('nl-NL',{maximumFractionDigits:0});
const money=n=>n==null||n===''?'—':(n<0?'−€ ':'€ ')+nf.format(Math.abs(n));
const total=(list,k)=>sum(list,r=>r[k]??0);
const amount=(list,k)=>money(total(list,k));
const season=(all,y)=>all.filter(x=>x.y===y);
const agreements=offers.filter(x=>signed(x.offer));
const closed=agreements.filter(r=>r.settlement),open=agreements.filter(x=>!x.settlement);
const returned=offers.filter(r=>!signed(r.offer));
const winners=closed.filter(r=>r.result>0),losses=closed.filter(r=>r.result<0);
const sample=(list,metric)=>list.slice().sort((a,b)=>metric(b)-metric(a))[0];
function table(header,body){
 const h=header.split('|'),line=r=>'| '+r.map(x=>String(x??'—').replaceAll('|','/')).join(' | ')+' |';
 say(line(h),line(h.map(()=>'---')),...body.map(r=>{assert.equal(r.length,h.length);return line(r)}));
}
say('# Investeringen, mediarechten en veldverhuur',
 'De controle omvat '+rows.length+' clubjaren uit S1 t/m S'+years.at(-1)+'. Per jaar zijn zeven bewaarde dagstanden en de eerstvolgende seizoensopening gelezen. Een dagstand ligt vóór de handelingen van die dag. De jaargrens omvat de boekingen na de laatste wedstrijd. Alle bedragen staan in hele euro’s.');
say('## Waar het vermogen vandaan kwam',
 'Dividend verlaat de clubkas. De aandeelhouders houden het lokaal beschikbaar of leggen het in bij het fonds van het vestigingsland. Een lokale storting in een club kost die aandeelhouders hetzelfde bedrag. Een mediabod brengt geld van het vrije fonds naar het depot. Bij weigering of verval komt dat geld vrij. Na een handtekening ontvangt de club het voorschot en deelt het fonds in de vaste mediarechten van het volgende seizoen.');
const endRows=accounts.filter(a=>a[1]==='jaargrens');
check(total(rows,'div')-total(rows,'cap')-total(rows,'advance')+total(rows,'proceeds')===sum(endRows.filter(r=>r[0]===years.at(-1)),a=>a[6]),'Meerjarig saldo sluit niet');
table('S|Dividend|Terug in clubs|Van lokaal naar fonds|Voorschotten|Afdrachten|Lokaal slot|Fonds slot|Depot slot',years.map(y=>{
 const rr=season(rows,y),end=endRows.filter(a=>a[0]===y);
 return [y,...['div','cap','into','advance','proceeds'].map(k=>amount(rr,k)),...[3,4,5].map(k=>money(sum(end,a=>a[k])))];
}));
say('De totale kas van aandeelhouders en fondsen inclusief depot verandert met dividend minus lokale stortingen en voorschotten plus werkelijke afdrachten. Inleg uit de lokale kas verplaatst alleen geld. De bedragen zijn gecontroleerd per land en tussen de opeenvolgende standen op dag 0, 2, 3, 11, 12, 26, na de laatste wedstrijd en bij de jaargrens.',
 'De '+accounts.length+' landstanden zijn opgenomen in `fondsbalansen44.csv`. De mutaties gelden sinds de voorgaande stand in dat seizoen. De laatste twee kolommen tonen het cumulatieve verschil sinds de seizoensopening. Het grootste absolute verschil in de totale kas was '+money(Math.max(...accounts.map(r=>Math.abs(r.at(-2)))))+' en bij het fonds afzonderlijk '+money(Math.max(...accounts.map(r=>Math.abs(r.at(-1)))))+'.');
say('## Afweging en afloop van de biedingen',
 'De fondsen reserveerden '+offers.length+' biedingen. De clubs tekenden er '+agreements.length+' en weigerden er '+returned.filter(r=>r.offer.status==='refused').length+'. Het aantal verlopen biedingen was '+returned.filter(r=>r.offer.status==='expired').length+'. Vrijgevallen reserveringen bedroegen samen '+money(sum(returned,r=>eur(r.offer.advance)))+'. Het vestigingsland van de club en de vastgelegde herkomst van het fonds bepalen of het een binnenlandse of buitenlandse investering was.');
const groups=[
 ['Alle clubs',offers],['Binnenland',offers.filter(r=>r.market==='binnenland')],['Buitenland',offers.filter(r=>r.market==='buitenland')],
 ...[1,2,3,4,'W'].map(d=>['Niveau '+d,offers.filter(r=>r.level===d)]),
 ['Zonder inschrijving op d26',offers.filter(r=>!r.entered)]
];
table('Groep|Bod|Getekend|Afgewikkeld|Voorschot afgewikkeld|Afdracht|Saldo fonds|Open voorschot',groups.map(([name,rr])=>{
 const ok=rr.filter(r=>signed(r.offer)),done=ok.filter(r=>r.settlement);
 return [name,rr.length,ok.length,done.length,amount(done,'advance'),money(sum(done,r=>r.settlement.proceeds)),amount(done,'result'),amount(ok.filter(r=>!r.settlement),'advance')];
}));
say((closed.length?'Het aantal afgeronde afspraken met een positief saldo voor het fonds was '+winners.length+', met een negatief saldo '+losses.length+' en met precies het voorschot terug '+(closed.length-winners.length-losses.length)+'.':'Binnen deze periode werd geen getekend contract afgerekend.')+' Het saldo betreft ontvangen rechten minus voorschot. De risicowaardering bij het bod is geen aparte geldstroom.'+
 (open.length?' De afrekening van '+open.length+' lopende afspraken met samen '+amount(open,'advance')+' aan voorschotten valt buiten de meetperiode.':'')+' De groepen overlappen.');
const position=r=>r.level==='W'?5:r.level;
const moved=r=>r.settlement&&r.y!==r.settlement.y&&r.entered&&r.settlement.entered&&!r.failed&&!r.settlement.failed;
if(agreements.length){
 const choices=[['Getekend',agreements],['Geweigerd',returned.filter(r=>r.offer.status==='refused')]];
 table('Bestuur|Besluiten|Direct tekort|Negatief resultaat|Negatieve slotkas|Faillissement in dat jaar|In W',choices.map(([label,rr])=>[
  label,rr.length,rr.filter(r=>r.offer.judge?.imminent>0).length,rr.filter(r=>r.profit<0).length,
  rr.filter(r=>r.finalCash<0).length,rr.filter(r=>r.failed).length,rr.filter(r=>r.level==='W').length]));
 say('Een direct tekort is de toenmalige inschatting van opeisbare verplichtingen na beschikbare dekking. Resultaat en slotkas komen uit hetzelfde boekjaar als het bod. De groepen kunnen bij aanvang al verschillen in financiële ruimte en sportieve positie.');
}
const chosen=new Set();
for(const [title,r] of [
 ['Hoge opbrengst voor het fonds',sample(winners,x=>x.result)],
 ['Verlies voor het fonds',sample(losses,x=>-x.result)],
 ['Overgang naar een hoger niveau',sample(closed.filter(x=>moved(x)&&position(x.settlement)<position(x)),x=>x.result)],
 ['Overgang naar een lager niveau',sample(closed.filter(x=>moved(x)&&position(x.settlement)>position(x)),x=>-x.result)],
 ['Getekend in W',sample(agreements.filter(x=>x.level==='W'),x=>x.advance)],
 ['Voorstel geweigerd',sample(returned.filter(x=>x.offer.status==='refused'),x=>x.offer.advance)],
 ['Nog in uitvoering',sample(open,x=>x.advance)]]){
 if(!r||chosen.has(r))continue;
 chosen.add(r);
 const a=r.offer,j=a.judge,s=r.settlement;
 const next=s?' De afrekening in S'+s.y+' op niveau '+s.level+(s.exit?' na uitval op dag '+s.exit:s.failed?' bij faillissement':'')+' bracht het fonds '+money(s.proceeds)+' op. Het saldo bedroeg '+money(r.result)+'.':
   signed(a)?' De afrekening viel buiten de waarneming.':' Het bedrag kwam volledig terug in het fonds.';
 say('**'+title+' bij '+r.name+' ('+r.id+', S'+r.y+', niveau '+r.level+').** Het fonds uit '+a.country+' bood '+money(eur(a.advance))+' voor '+a.pct+'% van de volgende vaste mediarechten. De raming bij gelijk niveau was '+money(eur(a.base))+'. Het bestuur koos op dag '+a.day+' voor '+(signed(a)?'acceptatie':'weigering')+' met als vastgelegde reden “'+j?.why+'”. Het waardeerde de ruimte nu op '+money(eur(j?.gain))+' en de prijs inclusief risico op '+money(eur(j?.price))+'. De club sloot dat jaar met een kas van '+money(r.finalCash)+' en een jaarresultaat van '+money(r.profit)+'.'+next);
}
say('De prognoses zijn waarden ten tijde van het besluit. Latere resultaten bewijzen geen oorzakelijk verband met één financieringskeuze. In `investeerders44.csv` hoort een bod bij het aanbiedingsjaar. De werkelijke opbrengst bij dat bod is dezelfde afdracht die in het afrekenjaar bij de rechten staat. Tel die twee bedragen niet bij elkaar op. Een lege afrekenkolom is geen gemeten verlies. Risico en geduld zijn kenmerken op dag 3, nut en prijs zijn gewogen afwegingen in euro’s.');
say('## Gemeentelijke huur van trainingsvelden',
 'De gemeente betaalt per volledig geleverd uur. Na de kosten blijft '+amount(fields,'paidNet')+' over uit '+money(total(fields,'revenue'))+' bruto. Zaalverhuur staat apart. Alleen de netto veldhuur en de zaalhuur tellen mee in de totale huur. De controle vergelijkt vraag, capaciteit en gereconstrueerd gemeentebudget met de vastgelegde prijs en afgenomen lesblokken.');
table('Klasse|Clubjaren|Opdracht|Volledig|Uren afgesproken|Uren geleverd|Bruto|Kosten|Netto',[
 ...[1,2,3,4,'W'].map(d=>[d,fields.filter(r=>r.level===d)]),['Zonder inschrijving op d26',fields.filter(r=>!r.entered)],['Alle clubs',fields]
].map(([label,rr])=>[label,rr.length,rr.filter(r=>r.hours).length,rr.filter(r=>r.hours&&r.rendered===r.hours).length,
 nf.format(total(rr,'hours')),nf.format(total(rr,'rendered')),amount(rr,'revenue'),amount(rr,'cost'),amount(rr,'paidNet')]));
const waiting=fields.filter(r=>r.level==='W'),paidW=waiting.filter(r=>r.paidNet>0);
const example=sample(paidW,x=>x.paidNet),short=sample(fields.filter(r=>r.rendered<r.hours),x=>x.hours-x.rendered);
say('In W ontvingen clubs in '+paidW.length+' van '+waiting.length+' clubjaren opbrengsten uit veldhuur. In '+waiting.filter(r=>r.hours===0).length+' clubjaren kwam er geen opdracht tot stand.'+
 (example?' '+example.name+' ('+example.id+', S'+example.y+') leverde '+example.rendered+' uur en hield '+money(example.paidNet)+' over.':'')+
 (short?' '+short.name+' ('+short.id+', S'+short.y+') leverde '+short.rendered+' van '+short.hours+' afgesproken uren. De resterende uren brachten geen huur op.':''));
say('In `veldverhuur44.csv` staat elke club per seizoen, ook zonder opdracht. W is het vijfde niveau. Inschrijving op dag 26 staat apart. De kolom zonder inschrijving overlapt de niveaus. Bij een tussentijdse sluiting kan de oude locatie al verwijderd zijn. Dan zijn de werkelijke uren en bedragen gecontroleerd aan de hand van de jaarboeken, met de laatst bewaarde overeenkomst en de uitvaldag als bovengrens. Het precieze tijdstip van een eerdere onderbreking is dan mogelijk onbekend.');
say('## Controle van de bronnen',
 'De controle vond '+issues.length+' afwijkingen bij de waarneembare bedragen, voorwaarden en statussen. Bij tussentijdse uitval kan eenmaal afronden van de afzonderlijke delen van de mediarechten één euro verschillen van een percentage toegepast ná afronding van het bruto bedrag. De geboekte rechten, inhouding en fondsontvangst moeten ook dan precies sluiten.');
if(issues.length){
 say(...issues.slice(0,20).map(s=>'- '+s));
 if(issues.length>20)say('Overige afwijkingen staan in het uitvoerlogboek.');
 for(const s of issues)console.error(s);
 process.exitCode=1;
}
writeFileSync(join(out,'financiering44.md'),text.join('\n')+'\n');
console.log(rows.length,'clubjaren,',offers.length,'biedingen,',closed.length,'afrekeningen,',fields.filter(f=>f.rendered).length,'verhuurde velden,',issues.length,'controleverschillen');
