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
const yesNo=x=>typeof x==='boolean'?yn(x):'';
const rate=(n,den)=>den>0?Math.round(n*10000/den)/100:null;
const percent=(n,den)=>den>0?rate(n,den).toLocaleString('nl-NL',{maximumFractionDigits:2})+'%':'—';
const count=(n,den)=>den>0?n+' ('+percent(n,den)+')':'—';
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
   cash:eur(t.cash),debt:eur(t.debt20||0),principal:eur(b.principal20||0),media:m,field:t.site37?.field44,room:t.site37?.letting42,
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
   if(s.date===3)check(x.reserve<=p.fund+into,tag+' voorschot gedekt met nog niet ontvangen opbrengst');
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

// Distinguish a principal draw during daily treasury management from a
// restructuring agreement, an annual movement and a restart advance.
function loans(y){
 const result=new Map();
 const lines=gunzipSync(readFileSync(join(src,'journaal-'+y+'.jsonl.gz'))).toString('utf8').split('\n');
 for(const line of lines){
  if(!line.includes('"principal20"')||!line.includes('"event":"flow"'))continue;
  const b=JSON.parse(line);
  if(b.key!=='principal20'||b.event!=='flow')continue;
  assert.equal(b.year,y);
  if(!result.has(b.id))result.set(b.id,[]);
  result.get(b.id).push({day:b.day,phase:b.phase,n:euro(b.amount,'S'+y+' '+b.id+' hoofdsom')});
 }
 return result;
}
function checkQuote(k,expected,day,tag){
 check(typeof k?.ok==='boolean'&&k.amount===expected,tag+' vergelijkingsbedrag wijkt af');
 if(!k?.ok)return;
 check(k.amount>0&&Number.isSafeInteger(k.amount)&&k.amount<=k.limit,tag+' onmogelijke offerte');
 let principal=k.amount,term=0,interest=0;
 // First period from draw date, then full years. An earlier draw in
 // the same year can move the combined first interest by one rounding euro.
 while(principal>0&&term<200){
  interest+=Math.round(principal*1000*(term?172:172-day)*.055/172);
  principal-=Math.min(principal,Math.round(principal*.24)+1);
  term++;
 }
 check(term===k.term&&Math.abs(interest-eur(k.totalInterest))<=1,tag+' rentelast of looptijd wijkt af');
 // The board's projection omits incoming transfer claims. The bank
 // admits only claims with real coverage on the date in question.
 // Even a positive bank year-end floor can conceal an earlier deficit.
 check(Number.isFinite(k.bankLow)&&typeof k.serviceable==='boolean'&&typeof k.reason==='string'&&
       (k.serviceable?k.bankLow>=0&&!k.reason:!!k.reason),tag+' bankdekking en beslissing komen niet overeen');
}
function analyse(y,id,stages,postings){
 const [o,day2,d3,d11,d12,reg,close,last]=stages.map(s=>s.clubs[id]);
 const b=last.ledger,tag='S'+y+' '+id;
 const draws=postings.filter(p=>p.n>0&&['saleDay9','takeLoan44'].includes(p.phase));
 const early=postings.filter(p=>p.day>=3&&p.day<12);
 check(sum(early,p=>p.n)===d12.principal-d3.principal,tag+' mutatie in hoofdsom wijkt af van de boekingen');
 check(draws.length<=1,tag+' meer dan één vrijwillige kredietopname');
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
  check(!prior&&day2.media?.year!==y&&d3.media?.year===y&&(d3.media.status==='held'||d3.media.status==='signed'&&d3.media.day===2&&d3.advance===eur(offer.advance)),tag+' depot niet gezien bij aanvang');
  for(const t of [d3,d11,d12,reg,close])for(const k of ['country','pct','advance','year','club','base','lower','higher','until']){
   check(t.media?.[k]===offer[k],tag+' wijziging bij bod '+k);
  }
  check(!['held','settled'].includes(offer.status)&&d12.media?.status!=='held',tag+' openstaand of vroeg afgewikkeld bod');
  check(offer.until===10&&offer.owner!==true,tag+' termijn of bestuur onjuist');
  if(offer.status!=='expired'){
   const j=offer.judge;
   check(offer.day>=2&&offer.day<=10&&offer.owner===false&&j?.sign===!!signed(offer),tag+' afwijkend bestuursbesluit');
   if(j){
    check(['wachten','lenen','rechten'].includes(j.riskChoice),tag+' afweging ontbreekt');
    check((j.riskChoice==='rechten')===j.sign,tag+' afweging en besluit verschillen');
    const needed=Math.ceil(j.imminent||Math.min(offer.advance,Math.max(j.gap,j.renewals)));
    checkQuote(j.bank,Math.ceil(offer.advance),offer.day,tag+' gehele bod');
    const extend=j.imminent>0&&j.funding?.amount>needed;
    if(extend)check(j.funding.serviceable&&j.peak44>needed&&j.peakDay44<=17&&j.peakDay44>=offer.day,tag+' te grote opname');
    checkQuote(j.funding,extend?Math.ceil(j.peak44):needed,offer.day,tag+' financieringsbehoefte');
    const k=j.funding;
    check(j.bankPrice===(k?.serviceable?k.price:null),tag+' gewogen prijs wijkt af van de relevante offerte');
    if(j.riskChoice==='lenen'){
     check(k?.ok&&k.serviceable&&j.imminent>0,tag+' leenvoorkeur zonder toereikende bankofferte');
     check(draws.some(p=>p.day===offer.day&&p.n===eur(k?.amount)),tag+' bankkeuze niet teruggevonden in het journaal');
    }
    if(j.sign)check(j.gain>j.price&&j.gain>0,tag+' recht afgestaan zonder aangetoonde meerwaarde');
   }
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
  advance:last.advance,proceeds:last.proceeds,gross,net,prior,market:offer?offer.country===o.country?'binnenland':'buitenland':'',
  debt3:d3.debt,debt12:d12.debt,principal:d12.principal-d3.principal,
  reserved:offer?eur(offer.advance):0,same:offer?eur(offer.base)-eur(offer.advance):null,
  choice:offer?.judge?.riskChoice,bank:offer?.judge?.bank,funding:offer?.judge?.funding,
  draw:sum(draws,p=>p.n),drawDay:draws[0]?.day,offerLevel:level(d3.d)};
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
 const stages=dates.map(d=>read(y,d)),journal=loans(y);
 reconcile(y,stages);
 for(const id of Object.keys(stages[0].clubs))analyse(y,id,stages,journal.get(id)||[]);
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
// In the observer career there is no takeover and no anonymous opening
// capital. Reconstruct the free balance only from contributions and signed
// contracts. The full proceeds include repayment of principal. They cannot
// be added again when calculating the cumulative realised result.
const byFund=new Map();
for(const a of accounts.filter(x=>x[1]==='jaargrens')){
 const [year,,country]=a;
 const deposits=byFund.get(country)?.deposits??0;
 const contributions=sum(rows.filter(r=>r.country===country&&r.y===year),r=>r.into);
 const issued=offers.filter(r=>r.offer.country===country&&r.y<=year&&r.advance>0);
 const done=issued.filter(r=>r.settlement&&r.settlement.y<=year);
 const amount=sum(issued,r=>r.advance),principal=sum(done,r=>r.advance);
 const outstanding=amount-principal;
 const payments=sum(done,r=>r.settlement.proceeds);
 const profit=sum(done,r=>Math.max(0,r.result)),loss=sum(done,r=>Math.max(0,-r.result));
 const free=a[4],gap=free-(deposits+contributions+profit-loss-outstanding);
 const row={deposits:deposits+contributions,amount,principal,payments,profit,loss,outstanding,free,gap};
 check(!gap&&!a[5]&&profit-loss===payments-principal,'S'+year+' '+country+' vrij fonds wijkt af met € '+gap);
 check(sum(accounts.filter(x=>x[0]===year&&x[2]===country),x=>x[9])===contributions,
  'S'+year+' '+country+' inleg wijkt af van clubbedragen');
 byFund.set(country,row);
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
 '|fondsland|herkomst|aandeel_pct|gereserveerd_d2|status_d11|status_d12|besluitdag|bod_eind|vrijgevallen|voorschot_ontvangen'+
 '|afdracht_bij_gelijk|bij_stijgen|bij_dalen|bestuursreden|afweging_nut|afweging_prijs|direct_tekort|verwacht_tekort|jaarprognose|kredietruimte|kasraming_volgend_jaar_na_bod|risico_d3|geduld_d3|kas_d3|kas_slot|jaarresultaat'+
 '|bruto_rechten|afdracht_dit_jaar|netto_rechten|afgedragen_aan|oorspronkelijk_bod_S'+
 '|afrekening_bod_S|klasse_bij_afrekening|uitvaldag_bij_afrekening|failliet_bij_afrekening|werkelijke_opbrengst_fonds|fondsresultaat'+
 '|verschil_bij_gelijk|verschil_bij_gelijk_pct|fondsresultaat_pct|bestuurskeuze|opvolging|projectie|buffer|dag_1|opvolging_eerste_weken|geraamde_afdracht|bankafweging'+
 '|bank_mogelijk|bank_draagbaar|kredietlimiet|lening|totale_rente|rente_pct_over_looptijd|looptijd_jaren|bank_jaarslot|bank_dag1|bank_volgend_slot|bank_laagste_slot'+
 '|schuld_d3|schuld_d12|netto_opname_d3_tm_d11|niveau_d3'+
 '|bank_voor_behoefte|draagbaar_voor_behoefte|relevante_hoofdsom|rente_behoefte|looptijd_behoefte|slot_behoefte|dag1_behoefte|volgend_slot_behoefte|laagste_slot_behoefte'+
 '|dag_vrijwillige_lening|geboekte_vrijwillige_lening'+
 '|laagste_jaarslot_bank_bij_volledig_bod|reden_afwijzing_volledig_bod|laagste_jaarslot_bank_bij_behoefte|reden_afwijzing_behoefte',
 rows.map(r=>{
  const a=r.offer,j=a?.judge,s=r.settlement,k=r.bank,f=r.funding;
  return [...common(r),r.opening,r.div,r.cap,r.beforeWindow,r.into-r.beforeWindow,r.closing,
   a?.country,r.market,a?.pct,optional(a?.advance),state[r.on11],state[r.on12],a?.day,state[a?.status],
   a&&!signed(a)?eur(a.advance):0,r.advance,
   optional(a?.base),optional(a?.higher),optional(a?.lower),j?.why,optional(j?.gain),optional(j?.price),optional(j?.imminent),
   optional(j?.gap),optional(j?.closing),optional(j?.credit),optional(j?.future),r.risk,r.patience,r.cash,r.finalCash,r.profit,
   r.gross,r.proceeds,r.net,r.prior?.country,r.prior?.year,
   s?.y,s?.level,s?.exit,s?yn(s.failed):'',s?.proceeds,r.result,
   r.same,rate(r.same,r.reserved),s?rate(r.result,r.advance):null,r.choice,optional(j?.succession),optional(j?.projected),
   optional(j?.buffer),optional(j?.opening),optional(j?.renewals),optional(j?.burden),optional(j?.bankPrice),
   yesNo(k?.ok),yesNo(k?.serviceable),optional(k?.limit),optional(k?.amount),optional(k?.totalInterest),
   k?.ok?rate(eur(k.totalInterest),eur(k.amount)):null,k?.term,optional(k?.closing),optional(k?.dayOne),optional(k?.next),optional(k?.low),
   r.debt3,r.debt12,r.principal,r.offerLevel,
   yesNo(f?.ok),yesNo(f?.serviceable),optional(f?.amount),optional(f?.totalInterest),f?.term,
   optional(f?.closing),optional(f?.dayOne),optional(f?.next),optional(f?.low),r.drawDay,r.draw,
   optional(k?.bankLow),k?.reason,optional(f?.bankLow),f?.reason];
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
const bankable=r=>r.bank?.ok&&r.bank.serviceable;
const feasible=r=>r.funding?.ok&&r.funding.serviceable;
const choices=['wachten','lenen','rechten'];
const bankAmount=r=>eur(r.bank.amount);
const bankInterest=r=>eur(r.bank.totalInterest);
const bankRate=rr=>percent(sum(rr,bankInterest),sum(rr,bankAmount));
const normalRate=rr=>percent(total(rr,'same'),total(rr,'reserved'));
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
say('### Hoeveel van het vrije fonds is verdiend?',
 'Een afrekening levert het geïnvesteerde bedrag geheel of gedeeltelijk terug. Alleen het verschil is winst of verlies. Daarom is op elke jaargrens per land onafhankelijk nagerekend of de totale inleg plus gerealiseerde winst min verlies en nog uitstaande voorschotten precies het vrije saldo oplevert. De controle gebruikt de feitelijke contracten en rekent een vrijgevallen reservering nooit als opbrengst.');
table('Fondsland|Inleg|Terugontvangen|Winst|Verlies|Uitstaand|Vrij slot|Verschil',
 [...byFund].map(([country,r])=>[country,...['deposits','payments','profit','loss','outstanding','free','gap'].map(k=>money(r[k]))]));
const funds=[...byFund.values()],fundGain=total(funds,'profit')-total(funds,'loss');
say('Over de hele meetperiode bedroeg de inleg '+amount(funds,'deposits')+'. De fondsen betaalden samen '+amount(funds,'amount')+' aan voorschotten. Daarvan is '+amount(funds,'principal')+' afgewikkeld. De rechten brachten '+amount(funds,'payments')+' op, een verschil van '+money(fundGain)+'. Op de laatste peildatum stond '+amount(funds,'outstanding')+' uit en was '+amount(funds,'free')+' opnieuw beschikbaar. Eerder ontvangen geld kan opnieuw worden ingezet. Cumulatief uitbetaalde voorschotten zijn daarom geen maat voor nieuw ingebracht vermogen.');
say('## Afweging en afloop van de biedingen',
 'De fondsen reserveerden '+offers.length+' biedingen. De clubs tekenden er '+agreements.length+' en weigerden er '+returned.filter(r=>r.offer.status==='refused').length+'. Het aantal verlopen biedingen was '+returned.filter(r=>r.offer.status==='expired').length+'. Vrijgevallen reserveringen bedroegen samen '+money(sum(returned,r=>eur(r.offer.advance)))+'. Het vestigingsland van de club en de vastgelegde herkomst van het fonds bepalen of het een binnenlandse of buitenlandse investering was.');
const groups=[
 ['Alle clubs',offers],['Binnenland',offers.filter(r=>r.market==='binnenland')],['Buitenland',offers.filter(r=>r.market==='buitenland')],
 ...[1,2,3,4,'W'].map(d=>['Niveau '+d,offers.filter(r=>r.offerLevel===d)]),
 ['Zonder inschrijving op d26',offers.filter(r=>!r.entered)]
];
table('Groep|Bod|Getekend|Afgewikkeld|Voorschot afgewikkeld|Afdracht|Saldo fonds|Open voorschot',groups.map(([name,rr])=>{
 const ok=rr.filter(r=>signed(r.offer)),done=ok.filter(r=>r.settlement);
 return [name,rr.length,ok.length,done.length,amount(done,'advance'),money(sum(done,r=>r.settlement.proceeds)),amount(done,'result'),amount(ok.filter(r=>!r.settlement),'advance')];
}));
say('### Prijs per gefinancierde euro',
 'De eerste drie percentages vergelijken de geraamde afdracht bij behoud van het niveau met het voorschot. De laatste twee prijspercentages gebruiken uitsluitend afgewikkelde overeenkomsten. Telkens is het totale verschil gedeeld door de bijbehorende som aan voorschotten. Een negatief percentage betekent dat de afdracht lager uitvalt dan het voorschot. Een streepje betekent dat er geen bruikbare waarneming is.');
table('Groep|Gelijk bij alle biedingen|Gelijk bij getekend|Gelijk bij afgewikkeld|Werkelijk bij afgewikkeld|Winstgevallen|Verliesgevallen',
 groups.map(([name,rr])=>{
  const ok=rr.filter(r=>r.advance>0),done=ok.filter(r=>r.settlement);
  return [name,normalRate(rr),normalRate(ok),normalRate(done),percent(total(done,'result'),total(done,'advance')),
   count(done.filter(r=>r.result>0).length,done.length),count(done.filter(r=>r.result<0).length,done.length)];
 }));
say((closed.length?'Het aantal afgeronde afspraken met een positief saldo voor het fonds was '+winners.length+', met een negatief saldo '+losses.length+' en met precies het voorschot terug '+(closed.length-winners.length-losses.length)+'.':'Binnen deze periode werd geen getekend contract afgerekend.')+' Het saldo betreft ontvangen rechten minus voorschot. De risicowaardering bij het bod is geen aparte geldstroom.'+
 (open.length?' De afrekening van '+open.length+' lopende afspraken met samen '+amount(open,'advance')+' aan voorschotten valt buiten de meetperiode.':'')+' De groepen overlappen.');
const position=r=>r.level==='W'?5:r.level;
const moved=r=>r.settlement&&r.y!==r.settlement.y&&r.entered&&r.settlement.entered&&!r.failed&&!r.settlement.failed;
say('### Wachten, lenen of rechten afstaan',
 'Alleen vastgelegde bestuursbesluiten tellen mee. Het niveau bij de biedingen is dat op dag 3. De percentages hieronder gebruiken het aantal besluiten in de rij. De bank beoordeelde hier het bedrag voor het acute tekort. Zonder acuut tekort gold het bruikbare deel van het bod. Voor een lening wordt naar boven afgerond op hele duizenden euro’s.',
 'Een offerte past binnen de indicatieve kredietlimiet. Draagbaar betekent ook dat de bank voldoende dekking vond bij rente, aflossingen, vervaldagen en seizoensopeningen. De drie keuzes geven de voorkeur op de beslisdag weer.',
 'De kasraming van het bestuur kan verschillen van de banktoets. De bank telt bijvoorbeeld alleen voldoende gedekte transfertermijnen mee die op tijd vervallen. Een positief geraamd jaarslot sluit een tekort op een eerdere betaaldag niet uit. De laatste vier kolommen in `investeerders44.csv` tonen het laagste geraamde jaarslot bij de bank en de eventuele afwijzingsreden voor beide bedragen.');
table('Groep|Besluiten|Offerte|Draagbaar|Wachten|Lenen|Rechten afstaan',
 groups.map(([name,rr])=>{
  const d=rr.filter(r=>r.choice),n=d.length;
  return [name,n,count(d.filter(r=>r.funding?.ok).length,n),count(d.filter(feasible).length,n),
    ...choices.map(k=>count(d.filter(r=>r.choice===k).length,n))];
 }));
say('De volgende vergelijking gaat over de afzonderlijke bankofferte voor het volledige voorschot, afgerond naar boven. Alleen draagbare offertes tellen mee. De rechtenprijs bij gelijk niveau is het verschil tussen de begrote afdracht en de geboden voorfinanciering als percentage van die voorfinanciering. De bankprijs is de som van alle geplande rente gedeeld door de totale onderzochte hoofdsom. Deze verhoudingen zijn geen jaarrentes. De looptijden, aflossingen en het risico bij daling of uitval verschillen.');
table('Groep|Draagbare offertes|Rente over looptijd|Rechten bij gelijk niveau|Wachten|Lenen|Rechten afstaan',
 groups.map(([name,rr])=>{
  const d=rr.filter(bankable);
  return [name,d.length,bankRate(d),normalRate(d),...choices.map(k=>count(d.filter(r=>r.choice===k).length,d.length))];
 }));
say('### Werkelijk opgenomen krediet',
 'Het kasjournaal registreert vrijwillige leningen los van een saldo op krediet, een herstructurering of de financiering van een doorstart. Het aandeel met een lening gebruikt alle clubjaren op het niveau van dag 3. Een club kan later in hetzelfde seizoen alsnog lenen. De bedragen zijn de positieve boekingen op het moment van opname.');
table('Niveau|Clubjaren|Bod|Lening geboekt|Zonder mediabod geleend|Geleend na wachten|Geleend na tekenen|Bedrag',
 [1,2,3,4,'W',null].map(d=>{
  const rr=d?rows.filter(r=>r.offerLevel===d):rows,loans=rr.filter(r=>r.draw);
  return [d??'Alle clubs',rr.length,count(rr.filter(r=>r.offer).length,rr.length),count(loans.length,rr.length),
   loans.filter(r=>!r.offer).length,loans.filter(r=>r.choice==='wachten'&&r.drawDay>r.offer.day).length,
   loans.filter(r=>r.choice==='rechten'&&r.drawDay>r.offer.day).length,amount(loans,'draw')];
 }));
const decisions=offers.filter(r=>r.choice);
if(decisions.length){
 table('Voorkeur|Besluiten|Direct tekort|Negatief jaarresultaat|Negatieve slotkas|Failliet|Netto opname d3–11|In W',
 choices.map(k=>{
  const rr=decisions.filter(r=>r.choice===k),n=rr.length;
  return [k,n,...[r=>r.offer.judge.imminent>0,r=>r.profit<0,r=>r.finalCash<0,r=>r.failed,r=>r.principal>0,r=>r.level==='W'].map(f=>count(rr.filter(f).length,n))];
 }));
 const borrowing=decisions.filter(r=>r.choice==='lenen');
 const booked=borrowing.filter(r=>r.drawDay===r.offer.day&&r.draw===eur(r.funding.amount));
 say('Direct tekort is het toenmalige tekort voor de eerstvolgende betalingen. Resultaat en slotkas komen uit het boekjaar van het bod. De kolom netto opname telt een positieve mutatie in de geboekte hoofdsom tussen het begin van dag 3 en het begin van dag 12. Ook een andere kredietbeslissing in die periode kan die mutatie veroorzaken.',
 'Bij '+booked.length+' van de '+borrowing.length+' keuzes voor lenen werd op dezelfde dag het afgewogen bedrag opgenomen. De boekingen bedroegen samen '+amount(booked,'draw')+'. De groepen verschilden mogelijk al vóór de keuze in kasruimte of sportieve positie.');
}
const chosen=new Set();
for(const [title,r] of [
 ['Hoge opbrengst voor het fonds',sample(winners,x=>x.result)],
 ['Verlies voor het fonds',sample(losses,x=>-x.result)],
 ['Overgang naar een hoger niveau',sample(closed.filter(x=>moved(x)&&position(x.settlement)<position(x)),x=>x.result)],
 ['Overgang naar een lager niveau',sample(closed.filter(x=>moved(x)&&position(x.settlement)>position(x)),x=>-x.result)],
 ['Getekend in W',sample(agreements.filter(x=>x.level==='W'),x=>x.advance)],
 ['Voorkeur voor lenen',sample(returned.filter(x=>x.choice==='lenen'),x=>x.offer.advance)],
 ['Voorkeur voor wachten',sample(returned.filter(x=>x.choice==='wachten'),x=>x.offer.advance)],
 ['Rechten verkocht met een draagbaar bankalternatief',sample(agreements.filter(feasible),x=>x.advance)],
 ['Nog in uitvoering',sample(open,x=>x.advance)]]){
 if(!r||chosen.has(r))continue;
 chosen.add(r);
 const a=r.offer,j=a.judge,s=r.settlement;
 const next=s?' De afrekening in S'+s.y+' op niveau '+s.level+(s.exit?' na uitval op dag '+s.exit:s.failed?' bij faillissement':'')+' bracht het fonds '+money(s.proceeds)+' op. Het saldo bedroeg '+money(r.result)+'.':
   signed(a)?' De afrekening viel buiten de waarneming.':' Het bedrag kwam volledig terug in het fonds.';
 const bank=j?.funding;
 const credit=bank?.ok?' De bankofferte van '+money(eur(bank.amount))+' kwam uit op '+money(eur(bank.totalInterest))+' rente over '+bank.term+' jaar. De raming beoordeelde die lening als '+(bank.serviceable?'draagbaar.':'te zwaar.'):
  bank?.amount?' Voor de benodigde '+money(eur(bank.amount))+' lag er geen geldige bankofferte.':' Er was geen leenbedrag nodig.';
 const draw=r.draw?' De club nam op dag '+r.drawDay+' een lening van '+money(r.draw)+' op.':'';
 const choice={rechten:'de verkoop van rechten',wachten:'afwachten',lenen:'lenen'}[r.choice];
 say('**'+title+' bij '+r.name+' ('+r.id+', S'+r.y+', niveau '+r.offerLevel+').** Het fonds uit '+a.country+' bood '+money(eur(a.advance))+' voor '+a.pct+'% van de volgende vaste mediarechten. De raming bij gelijk niveau was '+money(eur(a.base))+', een verschil van '+percent(r.same,r.reserved)+'.'+credit+' Het bestuur koos op dag '+a.day+' voor '+choice+' met als vastgelegde reden “'+j?.why+'”. Het waardeerde de ruimte nu op '+money(eur(j?.gain))+' en de prijs inclusief risico op '+money(eur(j?.price))+'.'+draw+' De club sloot dat jaar met een kas van '+money(r.finalCash)+' en een jaarresultaat van '+money(r.profit)+'.'+next);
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
