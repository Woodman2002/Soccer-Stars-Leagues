// Externe waarnemer. Gebruik vanaf de projectmap met node tools/spelers43.mjs.
// Eventueel twee paden als argumenten voor een kopie van dezelfde proef.
import assert from 'node:assert/strict';
import {createReadStream,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {deserialize} from 'node:v8';
import {gunzipSync,createGunzip} from 'node:zlib';
import {passages} from './generation-audit.mjs';

const dir=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.43/data';
const present=name=>existsSync(join(dir,name));
let years=0;
while(years<10&&present('after-'+(years+1)+'.v8')&&present('season-'+(years+2)+'-opening.json.gz'))years++;
assert(years,'Nog geen volledige jaarovergang beschikbaar');
mkdirSync(out,{recursive:true});
let build;
function read(y,stage){
 const d=JSON.parse(gunzipSync(readFileSync(join(dir,'season-'+y+'-'+stage+'.json.gz'))));
 build??=d.build;
 assert.equal(d.build,build);
 assert.equal(d.year,y);
 assert.equal(d.seed,23901);
 return d;
}
const scalar=x=>x==null?'':typeof x==='number'?String(+x.toFixed(5)).replace('.',','):String(x);
const csv=(key,header,rows)=>{
 const quote=x=>'"'+scalar(x).replaceAll('"','""')+'"';
 const body=[header,...rows].map(r=>{assert.equal(r.length,header.length,key);return r.map(quote).join(';')});
 writeFileSync(join(out,'spelers43-'+key+'.csv'),'\uFEFF'+body.join('\r\n')+'\r\n');
};
const grades=[70,80,85,90,93,95];
const total=a=>a.reduce((s,n)=>s+n,0);
const mean=a=>a.length?total(a)/a.length:null;
const med=a=>a.length?mean(a.toSorted((a,b)=>a-b).slice(Math.floor((a.length-1)/2),Math.floor(a.length/2)+1)):null;
const num=(n,k=2)=>n==null?'—':n.toLocaleString('nl-NL',{minimumFractionDigits:k,maximumFractionDigits:k});
const money=n=>n==null?'—':'€ '+num(n*1000,0);
const frac=(n,d)=>!d?'—':n+' ('+num(n*100/d,2)+'%)';
const bound=(a,v)=>v==null?'onbekend':a.findLast(n=>v>=n)??'onbekend';
const sort=(a,b)=>b.rating-a.rating||a.id.localeCompare(b.id,'en');
const count=(rows,p)=>rows.reduce((s,x)=>s+Number(!!p(x)),0);
const pro=p=>p&&['club','extern','vrij'].includes(p.status);
const world=[],life=new Map(),clubs={},names={},nations=[],flows=[],work=[],foreignOffers=[];
const get=id=>{
 if(!life.has(id))life.set(id,{id,seen:[],history:[]});
 return life.get(id);
};
const club=id=>clubs[id]||id||'—';
function school(p,entry){
 if(!entry)return;
 const [origin,year,rating,promoted,first,own,firstRating]=entry;
 p.school??=origin;p.entry??=year;p.entryRating??=rating;
 if(promoted&&first){p.signed=promoted;p.signedFor=first}
 p.contractRating??=firstRating;p.ownPlayed||=!!own;
}
// Contract and school exit dates come from the career dossier, not an
// inferred number of days deduced from a transfer window or birthday.
function studentEvents(a,events){
 for(const [year,day,kind,id] of events||[]){
  if(kind==='Jeugdcontract')a.directContract??={year,day,id};
  if(kind==='Jeugdopleiding verlaten'||kind==='Jeugdopleiding onderbroken')a.leftSchool??={year,day};
 }
}
function opening(year){
 const raw=read(year,'opening'),market=read(year,'market-opening');
 assert.equal(raw.day,0);
 const unique=new Map();
 function add(p,status,team,division,position){
  const r={...p,year,status,club:team,division,position};
  assert(!unique.has(p.id),'Dubbele inschrijving '+p.id);
  unique.set(p.id,r);
  const a=get(p.id);
  a.name??=p.name;a.nat??=p.nat;a.origin42??=p.origin42;
  school(a,p.school);
  a.seen.push(r);
 }
 for(const [id,t] of Object.entries(raw.clubs)){
  clubs[id]=t.name;
  t.roster.toSorted(sort).forEach((p,i)=>add(p,'club',id,t.division,i+1));
 }
 for(const p of raw.freeRegistration42)add(p,'vrij',null);
 for(const p of raw.academy42)add(p,'jeugd',p.club);
 for(const p of raw.external42)add(p,p.young42?'externe jeugd':'extern',p.club);
 const all=[...unique.values()],pros=all.filter(pro).sort(sort);
 const old=pros.filter(p=>p.status!=='extern');
 assert.equal(old.length,market.rows.players.length);
 for(const p of market.rows.players)assert.equal(unique.get(p.id)?.rating,p.rating);
 const fore=pros.filter(p=>p.status==='extern');
 world.push({year,unique,all,pros,old,fore,clubs:raw.clubs});
}
for(let y=1;y<=years+1;y++)opening(y);
function after(year,rows){
 const {w,build:actual,seed,half}=deserialize(readFileSync(join(dir,'after-'+year+'.v8')));
 assert.equal(half,20);assert.equal(w.perHalf,20); // durationFor(20) geeft 240 seconden per wedstrijd.
 assert.equal(seed,23901);assert.equal(build,actual);
 assert.equal(w.year,year+1);assert.equal(w.day,0);
 const n=world[year],people=new Map(),exits=new Map();
 assert(!w.long16,'Een seizoen van 320 dagen vraagt een andere tijdrekening');
 const add=p=>{
  if(p.coverSlot!=null)return;
  assert(!people.has(p.id));people.set(p.id,p);
  const a=get(p.id);a.nat??=p.nat;a.name??=p.name;a.origin42??=p.origin42;
  school(a,p.school29);studentEvents(a,p.life20?.events);
  a.firstPlayed??=p.life20?.firstRating42;
  a.firstGame??=p.life20?.firstGame26;
  a.firstCap??=p.life20?.firstCap26;
 };
 for(const t of Object.values(w.teams)){t.roster.forEach(add);t.intake14?.players?.forEach(add)}
 w.free.forEach(add);
 for(const [id,t] of Object.entries(w.globe20.nations)){
  names[id.slice(1)]=t.employer42?.country||id.slice(1);
  if(t.employer42)clubs[t.employer42.id]=t.employer42.name;
  t.depth21?.forEach(add);
 }
 for(const list of Object.values(w.nationalCamp?.reserves16||{}))list.forEach(add);
 assert.equal(people.size,n.unique.size);
 for(const row of w.globe20.retired){
  const archive=JSON.parse(row[9]);
  if(archive.end26!==year)continue;
  const a=get(row[0]);a.name??=row[1];a.nat??=row[2];a.origin42??=archive.origin42;
  school(a,archive.school29);studentEvents(a,archive.events);
  a.firstPlayed??=archive.firstRating42;a.firstGame??=archive.firstGame26;a.firstCap??=archive.firstCap26;
  a.exit={year,reason:archive.outside?'ander werk':'pensioen',age:row[3]};
  exits.set(row[0],archive);
 }
 for(const id of people.keys())assert(!exits.has(id),'Gelijktijdige uitstroom en inschrijving '+id);
 const pool=Object.fromEntries(Object.keys(w.globe20.nations).map(k=>[k.slice(1),[]]));
 for(const [id,p] of people){
  assert(n.unique.has(id));
  if(!(p.injuredUntil>w.day||p.suspended20>w.day)&&pool[p.nat])pool[p.nat].push(n.unique.get(id));
 }
 for(const [code,group] of Object.entries(pool)){
  const played=rows.filter(x=>x.nat===code&&x.intl>0);
  nations.push([year+1,code,names[code],group.length,...['club','extern','vrij','jeugd','externe jeugd'].map(k=>count(group,r=>r.status===k)),
   count(group,r=>r.rating>=85),played.length,total(played.map(r=>r.intl))]);
 }
 flows.push(...(w.foreignFlows42||[]).filter(f=>f.year===year));
 for(const r of rows){
  const a=get(r.id),end=n.unique.get(r.id),start=world[year-1].unique.get(r.id);
  a.nat??=r.nat;a.name??=r.name;a.origin42??=r.origin42;
  if(r.entry)school(a,[r.origin,r.entry,r.entryRating,r.promoted,r.graduateClub,r.playedForAcademy,r.firstContractRating]);
  a.firstPlayed??=r.firstPlayedRating;
  const d=people.get(r.id)?.development?.find(m=>m.year===year);
  const retired=exits.get(r.id)?.progress12?.find(m=>m[0]===year);
  // Like context12, use zero stored minutes for a biography not started yet.
  const prior=(r.prior||0)+(r.exposure||0)+(r.estimatedPrior||0);
  const days=r.work?.[2],coaching=days?r.work[3]/days:null;
  const before=r.before??start?.rating??(r.entry===year?r.entryRating:null);
  const rating=end?.rating,delta=before!=null&&rating!=null?rating-before:null;
  const actual=r.actualClubMinutes??r.minutes??0,intl=r.intl||0;
  const row={...r,year,before,after:rating,delta,days,coaching,priorAll:prior,actual,intl,played:actual+intl,
   activity:actual+intl+(r.estimated||0),attributes:d?.delta??retired?.[4],ending:end?.status??a.exit?.reason??'onbekend',
   injury:r.injuries?.some(i=>i[1]>=20)?'minstens 20 dagen':r.injuries?.length?'korter dan 20 dagen':'geen diagnose',
   setting:r.loanMinutes?'huurminuten':r.status==='academy'?'opleiding':r.status==='externalAcademy'?'externe opleiding':
    r.status==='external'?'extern contract':r.status==='free'?'vrij':!r.entry?'overige profs':r.team===r.origin?'eigen opleider':'andere club'};
  work.push(row);a.history.push(row);
 }
}
for(let y=1;y<=years;y++){
 const data=read(y,'players'),rows=[...data.rows,...data.external42];
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 after(y,rows);
 const path='season-'+y+'-events.jsonl.gz';
 if(present(path)){
  const input=createReadStream(join(dir,path)).pipe(createGunzip());
  for await(const line of createInterface({input,crlfDelay:Infinity})){
   if(line.includes('"event":"international-offer"'))foreignOffers.push(JSON.parse(line));
  }
 }
}
const first=world[0],last=world.at(-1),people=[...life.values()];
const name=id=>life.get(id)?.name||id;
const status=(a,point=last)=>point.unique.get(a.id)?.status||(a.exit?.year<point.year?a.exit.reason:'onbekend');
function origin(a){
 const start=first.unique.get(a.id);
 if(a.id.startsWith('herstart-'))return 'doorstart';
 if(pro(start))return start.status==='extern'?'start extern':start.status==='vrij'?'start vrij':'start club';
 if((a.origin42&&!a.origin42.initial)||a.school?.startsWith('ext'))return 'externe opleiding';
 if(a.school)return !a.signedFor?'opleiding zonder profcontract':a.signedFor===a.school?'eerste contract bij opleider':'eerste contract elders';
 return 'overige of onbekend';
}
for(const a of people){
 const observed=a.seen.filter(pro);
 a.debut=observed[0];
 a.peak=observed.toSorted((a,b)=>b.rating-a.rating)[0];
 a.longest=0;
 let run=0,previous;
 for(const p of observed){
  run=p.rating===a.peak.rating?(p.year===previous+1?run+1:1):0;a.longest=Math.max(run,a.longest);previous=p.year;
 }
}
const text=[];
const write=(...lines)=>text.push(...lines.flatMap(line=>[line,'']));
function table(labels,rows){
 assert(rows.every(r=>r.length===labels.length));
 const clean=x=>x==null?'—':String(x).replaceAll('|','/').replaceAll('\n',' ');
 text.push(...[labels,labels.map(()=> '---'),...rows].map(row=>'| '+row.map(clean).join(' | ')+' |'),'');
}
const subset=(s,k)=>s.pros.filter(p=>p.status===k);
const top=(rows,n)=>rows.length>=n?mean(rows.slice(0,n).map(p=>p.rating)):null;
function topReport(tag,rows){
 const median=med(rows.map(p=>p.rating)),best=top(rows,50);
 return [tag,rows.length,...[85,90,93,95].map(k=>frac(count(rows,p=>p.rating>=k),rows.length)),num(median,1),num(top(rows,10)),num(best),best==null?'—':num(best-median)];
}
write('# Spelers, generaties en landelijke selecties',
 'Deze meting volgt startwaarde 23901 gedurende '+(years===1?'één afgerond seizoen':years+' afgeronde seizoenen')+'. Elke opening is dag 0 na de jaarafrekening en vóór de volgende gewone markt. De laatste opening is die van seizoen '+last.year+'. De wedstrijdklok rekent met twee reguliere helften van 120 seconden. De wereldgroep bevat de acht gespeelde landen, inclusief wachtkamers, plus externe profs en vrije spelers. Dit is dezelfde afbakening die in AE bij de start 3.550 spelers, dertien vanaf 95 en een top 50 van 92,72 gaf. De vroegere marktgroep omvat alleen de gespeelde landen en vrije spelers. De ondertekening door een externe werkgever, een verhuur en een interland kunnen dus van betekenis verschillen voor beide metingen.',
 'Elke identiteit telt per opening op precies één speelregistratie. Bij huur is de werkgever afzonderlijk vastgelegd. Jongeren in opleiding staan apart. Afgestudeerden zonder eerste contract kunnen op de vrije markt staan en tellen dan mee in de historische profgroep. Een nationale selectie is een doorsnede van deze groepen. We tellen haar nergens nog eens op. Een lege cel of streep betekent dat een waarneming ontbreekt.');
table(['Opening','D1–D4','Wachtkamer','Extern','Vrij','Jeugd acht landen','Externe jeugd','Zonder dubbeltelling','Eerdere marktgroep'],world.map(s=>[s.year,count(s.all,p=>p.division<=4),count(s.all,p=>p.division===5),s.fore.length,subset(s,'vrij').length,count(s.all,p=>p.status==='jeugd'),count(s.all,p=>p.status==='externe jeugd'),s.all.length,s.old.length]));
write('## Hoe schaars is de top?',
 'De percentages staan per meetgroep. Het verschil in de laatste kolom is het gemiddelde van de beste vijftig min de mediaan van dezelfde groep. Bij gelijkstand bepaalt de spelerscode wie in de lijst van vijftig staat. Dat kan het aantal terugkerende namen beïnvloeden en heeft geen invloed op het gemiddelde.');
const distributions=[];
for(const s of world){
 const groups={'Wereld':s.pros,'Acht landen en vrij':s.old,'D1–D4':s.pros.filter(p=>p.division<=4),'Wachtkamer':s.pros.filter(p=>p.division===5),'Extern':s.fore,'Vrij':subset(s,'vrij')};
 for(const [k,g] of Object.entries(groups))distributions.push([s.year,k,g.length,...grades.flatMap(t=>[count(g,p=>p.rating>=t),g.length?100*count(g,p=>p.rating>=t)/g.length:null]),med(g.map(p=>p.rating)),top(g,10),top(g,50)]);
}
csv('verdeling',['opening','groep','aantal',...grades.flatMap(t=>[t+'+',t+'+ procent']),'mediaan','beste tien','beste vijftig'],distributions);
const topLabels=['Opening','Spelers','85+','90+','93+','95+','Mediaan','Top 10','Top 50','Verschil'];
table(topLabels,world.map(s=>topReport(s.year,s.pros)));
table(['Groep en opening',...topLabels.slice(1)],[first,last].flatMap(s=>['D1–D4','Wachtkamer','Extern','Vrij','Acht landen en vrij'].map((g,i)=>topReport(g+' · '+s.year,[s.pros.filter(p=>p.division<=4),s.pros.filter(p=>p.division===5),s.fore,subset(s,'vrij'),s.old][i]))));
write('In spelers43-verdeling.csv staan alle seizoenen en groepen, ook 70+ en 80+. De tellingen vanaf een grens overlappen. Een speler van 95 hoort ook bij de groep vanaf 90.');
const stocks=[],transfers90=[],long90=new Set(first.pros.filter(p=>p.rating>=90).map(p=>p.id)),overview=[];
for(let i=1;i<world.length;i++){
 const a=world[i-1],b=world[i];
 const group=[];
 for(const k of ['pros','old','fore']){
  const transitions=passages(a[k],b[k]);
  for(const [grade,g] of Object.entries(transitions)){
   stocks.push([i,k,grade,g.start,g.up.length,g.added.length,g.down.length,g.out.length,count(g.out,id=>get(id).exit?.reason==='pensioen'),g.end]);
  }
  if(k!=='pros')continue;
  const g=transitions[90];
  for(const [event,ids] of [['up',g.up],['added',g.added],['down',g.down],['out',g.out]]){
   for(const id of ids){
    const player=get(id),before=a.unique.get(id),after=b.unique.get(id);
    const reason=event==='down'?'onder 90':event==='out'?status(player,b):long90.has(id)?'terug op 90':event==='up'?'doorgegroeid':
     player.contractRating>=90?'eerste contract op 90+':player.contractRating!=null?'na eerste contract':'eerste waarneming op 90+';
    if(after?.rating>=90&&pro(after))long90.add(id);
    group.push(reason);transfers90.push([i,id,name(id),origin(player),reason,before?.rating,after?.rating,before?.age,after?.age,player.entryRating,player.contractRating,player.firstPlayed]);
   }
  }
  const tally=term=>count(group,k=>k===term);
  overview.push([i,g.start,tally('doorgegroeid'),tally('eerste contract op 90+'),tally('na eerste contract'),tally('eerste waarneming op 90+'),tally('terug op 90'),g.down.length,tally('pensioen'),g.out.length-tally('pensioen'),g.end]);
 }
}
csv('grenzen',['seizoen','groep','grens','begin','omhoog','ingestroomd','omlaag','uitgestroomd','waarvan pensioen','eind'],stocks);
csv('passage90',['seizoen','id','naam','herkomst','reden','begin','eind','leeftijd begin','leeftijd eind','jeugdniveau','eerste contract','eerste gespeelde clubwedstrijd'],transfers90);
write('## Wie passeert de grens van 90?',
 'Groei telt hier de eerste passage vanaf een eerdere profopening onder 90. Nieuwkomers van 90 of hoger zijn uitgesplitst naar een eerste contract al op minstens 90, een lager eerste contract en onbekend contractniveau. Een terugkeer telt apart. Onder 90 telt alleen nog waarneembare profs. Een pensioen of ander vertrek staat ernaast. Overgangen binnen één seizoen kunnen buiten deze dagmetingen vallen. De lijst met namen en waarden staat in spelers43-passage90.csv.');
table(['Seizoen','Begin','Groei','Contract 90+','Na contract','Onbekend','Terug','Onder 90','Pensioen','Overig uit','Eind'],overview);
const thresholds=(key,g)=>passages(first[key],last[key])[g];
table(['Grens','Begin wereld','Gestegen','Nieuw in groep','Gedaald','Uit groep','Eind wereld','Acht landen en vrij','2.42A volgens opdracht'],grades.map((g,i)=>{
 const r=thresholds('pros',g),o=thresholds('old',g);
 return [g+'+',r.start,r.up.length,r.added.length,r.down.length,r.out.length,r.end,o.start+' → '+o.end,[731,224,83,37,22,11][i]+' → '+[1167,339,133,43,16,5][i]];
}));
write('De tabel hierboven vergelijkt alleen de eerste met de laatste opening. Elke overgang van een speler telt per grens maximaal één keer. Een instromer kan al bij de opleiding die waarde hebben gehad. De cijfers van 2.42A zijn een oudere tienjaarsmeting en hebben een andere populatie dan de huidige wereldgroep. De controles per seizoen staan in spelers43-grenzen.csv. Daar staat pros voor de wereldgroep, old voor de eerdere markt en fore voor de externe registratie.');
const paths=[];
for(const s of world){
 const curr=s.pros.slice(0,50);
 const baseline=first.pros.slice(0,50),still=baseline.map(p=>s.unique.get(p.id)).filter(pro);
 const near=first.pros.filter(p=>p.rating>=85&&p.rating<90);
 const remaining=near.map(p=>s.unique.get(p.id)).filter(pro);
 const veterans=first.pros.filter(p=>p.rating>=90).map(p=>s.unique.get(p.id)).filter(p=>pro(p)&&p.rating>=90);
 paths.push([s.year,count(curr,p=>baseline.some(x=>x.id===p.id)),still.length,num(mean(still.map(p=>p.rating))),veterans.length,num(mean(veterans.map(p=>p.age)),1),remaining.length,count(remaining,p=>p.rating>=90),num(mean(remaining.map(p=>p.rating)))]);
}
write('## Oorspronkelijke toppers en de groep er net onder',
 'Bij de start hadden '+count(first.pros,p=>p.rating>=90)+' spelers een rating van minstens 90 en '+count(first.pros,p=>p.rating>=85&&p.rating<90)+' spelers een rating van 85 tot en met 89. De volgende gemiddelden volgen alleen degenen die op de genoemde opening nog in de profgroep zaten. De vaste top 50 en de actuele top 50 zijn twee verschillende vragen.');
table(['Opening','Van start-50 nu in top 50','Start-50 nog prof','Hun niveau','Start-90 nog 90+','Hun leeftijd','Start 85–89 nog prof','Daarvan 90+','Hun niveau'],paths);
const oldTop=new Set(first.pros.slice(0,50).map(p=>p.id));
const topPeople=world.flatMap(s=>s.pros.slice(0,50).map((r,i)=>{
 const a=get(r.id);
 return [s.year,i+1,r.id,name(r.id),r.rating,r.age,origin(a),r.status,club(r.club),oldTop.has(r.id)?1:0,a.entry,a.entryRating,a.contractRating,a.firstPlayed];
}));
csv('top50',['opening','positie','id','naam','niveau','leeftijd','herkomst','groep','speelclub','starttop50','lichting','jeugdwaarde','eerste contract','eerste wedstrijd'],topPeople);
const current=last.pros.slice(0,50),entered=current.filter(r=>!oldTop.has(r.id));
const ever95=people.filter(a=>a.peak?.rating>=95).sort((a,b)=>a.peak.year-b.peak.year||b.peak.rating-a.peak.rating);
const chain=a=>world.map(s=>{const p=s.unique.get(a.id);return pro(p)?p.rating:'·'}).join(' → ');
const describe=a=>[a.name||a.id,origin(a),a.entryRating??'—',a.contractRating??'—',a.firstPlayed??'—',a.peak.age,chain(a),status(a)];
write('Sinds de start zijn er '+entered.length+' andere namen in de actuele top 50 gekomen. De verdeling naar herkomst is '+(Object.entries(Object.groupBy(entered,p=>origin(get(p.id)))).map(([k,group])=>k+' ('+group.length+')').join(', ')||'leeg')+'. De volledige lijst per opening staat in spelers43-top50.csv.',
 '### Iedereen die bij een opening minstens 95 had',
 'Elke positie in de reeks is een opening, vanaf seizoen 1. Een punt betekent dat die speler toen buiten de profgroep viel. De leeftijd is die bij de eerste gemeten piek. Het eerste contractniveau is alleen bekend als er een vastgelegd eerste profcontract was. Een eerste gemeten clubwedstrijd kan jaren later zijn.');
const lifeLabels=['Speler','Herkomst','Jeugd','Contract','Debuut','Leeftijd piek','Niveau per opening','Eindstatus'];
table(lifeLabels,ever95.map(describe));
const young=people.filter(a=>a.entry&&a.entry<=years&&!a.origin42?.initial),academy=young.filter(a=>!a.school?.startsWith('ext')),outside=young.filter(a=>a.school?.startsWith('ext'));
const new90=young.filter(a=>a.peak?.rating>=90).sort((a,b)=>a.entryRating-b.entryRating||b.peak.rating-a.peak.rating);
const first90=young.filter(a=>a.contractRating>=90);
write('### Nieuwe wereldtoppers en latere doorbraken',
 'Van de '+young.length+' geregistreerde jongeren uit gevolgde lichtingen kregen er '+first90.length+' een eerste profcontract op minstens 90. Het aantal met een latere profopening op minstens 90 is '+new90.length+'. Binnen deze groep was de jeugdwaarde '+count(new90,a=>a.entryRating>=90)+' keer al minstens 90, '+count(new90,a=>a.entryRating<90)+' keer lager en '+count(new90,a=>a.entryRating==null)+' keer onbekend. De eerste gemeten clubwedstrijd verwijst naar de eerste gespeelde wedstrijd in het loopbaanregister. Geschatte buitenlandse clubminuten leveren geen geregistreerd profdebuut op.');
if(new90.length)table(lifeLabels,new90.slice(0,12).map(describe));
const late=people.filter(a=>a.peak&&a.seen.some(p=>pro(p)&&p.rating>=90)&&a.debut.rating<90).map(a=>[a,a.seen.find(p=>pro(p)&&p.rating>=90)]).sort((a,b)=>b[1].age-a[1].age);
if(late.length){
 const [a,p]=late[0];
 write('De oudste gemeten eerste overschrijding vanaf een lagere profopening was van '+a.name+'. De eerste profmeting was '+a.debut.rating+' op '+a.debut.age+' jaar. Op opening '+p.year+' was de speler '+p.age+' jaar en stond op '+p.rating+'. Een vroegere passage vóór de start is voor de beginprofs onbekend.');
}else write('In de beschikbare openingen is nog geen late eerste passage vanaf een lager profniveau gemeten.');
const info=(a,property)=>total(a.history.map(h=>h[property]||0));
const long=people.filter(a=>a.peak?.rating>=90).sort((a,b)=>b.longest-a.longest||b.peak.rating-a.peak.rating)[0];
if(long)write(long.name+' hield de hoogst gemeten eigen rating van '+long.peak.rating+' gedurende '+long.longest+' opeenvolgende openingen. De looptijd van waarneming kan de gemeten reeks afkappen.');
const journey=a=>[a.id,a.name,a.nat,origin(a),club(a.school),a.entry,a.entryRating,a.signed,club(a.signedFor),a.contractRating,a.firstPlayed,
 a.debut?.year,a.debut?.rating,a.debut?.age,a.peak?.year,a.peak?.rating,a.peak?.age,a.longest,a.exit?.year,a.exit?.age,status(a),
 info(a,'actual'),info(a,'intl'),info(a,'estimated'),info(a,'loanMinutes'),a.firstCap?.[0],...world.map(s=>s.unique.get(a.id)?.rating)];
csv('loopbanen',['id','naam','land','herkomst','opleiding','lichting','niveau opleiding','eerste contract jaar','eerste werkgever','niveau eerste contract','niveau eerste clubwedstrijd','eerste profopening','eerste profwaarde','eerste leeftijd','piekopening','hoogste niveau','leeftijd bij piek','langste reeks op piek','uitstroomjaar','leeftijd uitstroom','laatste status','clubminuten','interlandminuten','geschatte externe minuten','huurminuten','eerste interland',...world.map(s=>'alle registraties opening '+s.year)],people.map(journey));
const initialDay=a=>a.entry===1&&!a.school?.startsWith('ext')?1:0;
const waiting=a=>{
 const date=a.directContract;
 return date&&date.year===a.signed&&date.id===a.signedFor?(a.signed-a.entry)*172+date.day-initialDay(a):null;
};
const youthValues=(label,group)=>[label,group.length,...['entryRating','contractRating','firstPlayed'].flatMap(key=>{
 const known=group.filter(a=>a[key]!=null);
 return [known.length,num(mean(known.map(a=>a[key]))),count(known,a=>a[key]>=90)];
})];
write('## Van opleiding naar contract en minuten',
 'De opleidingswaarde komt uit het eerste opleidingsdossier, het contractniveau uit de ondertekening en het debuutniveau uit de eerste werkelijk geregistreerde clubminuten. De drie gemiddelden kunnen verschillende spelers omvatten. De verschillen ertussen meten dus ook selectie. De laatst aangemaakte volgende lichting heeft nog geen volledig meetjaar en blijft buiten de vergelijking. Alle individuele leeftijden, beginwaarden, pieken en bestemmingen staan in spelers43-loopbanen.csv.');
table(['Opleiding','Totaal','Jeugd bekend','Gem. jeugd','90+','Contract bekend','Gem. contract','90+','Debuut bekend','Gem. debuut','90+'],[youthValues('Acht landen',academy),youthValues('Extern',outside)]);
const classRows=[];
for(const [k,students] of [['Acht landen',academy],['Extern',outside]]){
 for(const period of [1,3,5,10]){
  for(let y=1;y+period<=last.year;y++){
   const horizon=y+period,cohort=students.filter(a=>a.entry===y);
   const hired=cohort.filter(a=>a.signed<horizon);
   const at=cohort.map(a=>world[horizon-1].unique.get(a.id)).filter(pro);
   const played=hired.filter(a=>a.history.some(r=>r.year<horizon&&r.actual>0));
   classRows.push([k,y,period,cohort.length,hired.length,count(hired,a=>a.school===a.signedFor),played.length,count(played,a=>a.history.some(r=>r.year<horizon&&r.actual>0&&r.team===a.school)),at.length,count(at,p=>p.rating>=90),num(mean(at.map(p=>p.rating))),count(cohort,a=>a.exit?.year<horizon)]);
  }
 }
}
csv('lichtingen',['groep','lichting','jaren gevolgd','totaal','getekend','bij opleider','clubminuten','minuten en bij opleider aan einde van dat jaar','waarneembare profs inclusief vrije','90+','gemiddeld niveau','uitstroom'],classRows);
table(['Opleiding','Lichting','Jaren','Totaal','Contract','Bij opleider','Clubminuten','Profgroep','90+','Gem.','Gestopt of ander werk'],classRows.filter(r=>r[1]===1||r[1]+r[2]===last.year).map(r=>r.filter((_,i)=>i!==7)));
const signed=academy.filter(a=>a.signed);
write('De tabel vergelijkt bij elke volgduur de eerste en laatst volledig waarneembare lichting. Alle tussengelegen cohorten staan in spelers43-lichtingen.csv. Een seizoen betekent één doorlopen jaargrens. Een aanmelding laat in het jaar heeft minder trainingsdagen dan een aanmelding op dag 0. De uitsplitsing naar werkelijk beschikbare training volgt hieronder.',
 'Bij de opleidingen in de acht landen tekenden '+signed.length+' jongeren een eerste profcontract, van wie '+count(signed,a=>a.signedFor===a.school)+' bij de opleider. Voor '+count(signed,a=>a.ownPlayed)+' van hen is ook daadwerkelijke inzet voor die opleider vastgelegd. Onder de '+(academy.length-signed.length)+' zonder geregistreerd eerste contract waren er '+count(academy,a=>!a.signed&&a.exit)+' die het register verlieten en '+count(academy,a=>!a.signed&&status(a)==='vrij')+' die aan het meeteinde vrij waren. Bij de externe opleidingen bleven '+count(outside,a=>!a.signed)+' jongeren zonder geregistreerd eerste contract. Een vrije registratie betekent niet per definitie dat iemand eerder betaald prof was.');
write('### Hoe lang duurde het vóór het eerste contract?',
 'Op dag 1 van seizoen 1 komen de eerste jongeren van de acht landen in beeld. De externe lichting en de volgende lichtingen staan al bij de opening geregistreerd. De duur hieronder is de verlopen kalendertijd vanaf aanmelding tot een rechtstreeks gedateerd jeugdcontract. Wie eerst via de vrije markt vertrok, telt bij de contracten maar niet in deze tijdmeting. De gemiddelde niveauverandering vergelijkt uitsluitend diezelfde gedateerde contracten met hun jeugdwaarde.');
const durationRows=[];
for(const [k,students] of [['Acht landen',academy],['Extern',outside]]){
 const hired=students.filter(a=>a.signed),direct=hired.filter(a=>waiting(a)!=null);
 const lengths=direct.map(waiting);
 const gains=direct.filter(a=>a.entryRating!=null&&a.contractRating!=null).map(a=>a.contractRating-a.entryRating);
 durationRows.push([k,hired.length,direct.length,hired.length-direct.length,num(med(lengths),1),lengths.length?Math.max(...lengths):null,count(lengths,n=>n>=172),num(mean(gains)),count(gains,x=>x>0)]);
}
table(['Jeugd','Getekend','Gedateerd','Andere route of datum onbekend','Mediaan dagen','Langste duur','172 dagen of langer','Verschil','Verbeterd'],durationRows);
csv('opleiding',['id','naam','opleiding','jaar aanmelding','dag aanmelding','niveau aanmelding','eerste contract jaar','bij','dag direct jeugdcontract','kalenderdagen tot jeugdcontract','niveau bij contract','eerste opening in de profgroep','eerste profwaarde','niveau bij eerste wedstrijd','trainingsruimte voor contractjaar','laatste status'],
 young.map(a=>[a.id,a.name,club(a.school),a.entry,initialDay(a),a.entryRating,a.signed,club(a.signedFor),a.directContract?.day,waiting(a),a.contractRating,a.debut?.year,a.debut?.rating,a.firstPlayed,total(a.history.filter(r=>r.year<(a.signed??last.year)&&['academy','externalAcademy'].includes(r.status)).map(r=>r.days||0)),status(a)]));
const missing=young.filter(a=>!a.signed),talent=missing.filter(a=>a.entryRating>=70).sort((a,b)=>b.entryRating-a.entryRating);
write('In spelers43-opleiding.csv is bij ieder dossier de eerste opleiding gekoppeld aan de afzonderlijke contract- en debuutwaarden. Van '+missing.length+' jongeren zonder vastgelegd eerste contract hadden er '+talent.length+' bij aanmelding minstens 70. De redenen van individuele afwijzingen volgen niet uit de ontbrekende handtekening.');
if(talent.length)table(['Zonder eerste contract','Opleider','Lichting','Aanvang','Laatste groep','Laatste opening','Gemeten trainingsruimte in dagen'],talent.slice(0,5).map(a=>[a.name,club(a.school),a.entry,a.entryRating,status(a),last.unique.get(a.id)?.rating,num(info(a,'days'),1)]));
const ages=[];
for(const s of world){
 const clubs=s.pros.filter(p=>p.status==='club');
 const first5=clubs.filter(p=>p.position<=5),bench=clubs.filter(p=>p.position>5);
 const groups=Object.values(s.clubs).filter(t=>t.roster.length);
 const clubAge=groups.map(t=>mean(t.roster.map(p=>p.age)));
 ages.push([s.year,clubs.length,frac(count(clubs,r=>r.age<=20),clubs.length),num(mean(first5.map(r=>r.age)),1),num(mean(bench.map(r=>r.age)),1),num(Math.min(...clubAge),1),num(Math.max(...clubAge),1),num(mean(clubs.map(p=>p.contract))),count(clubs,p=>p.contract===1)]);
}
write('## Leeftijd en bezetting',
 'De eerste vijf en de bank zijn op rating gerangschikt binnen de speelclub. De tabel omvat de acht landen, inclusief de wachtkamer. Het jongste en oudste gemiddelde gebruiken uitsluitend clubs met spelers. Ook een onvolledige selectie kan het uiterste zijn.');
table(['Opening','Spelers','Tot 21','Leeftijd eerste vijf','Leeftijd bank','Jongste club','Oudste club','Jaren contract','Laatste jaar'],ages);
const debutAges=young.map(p=>p.history.find(h=>h.year===p.signed)?.age).filter(Number.isFinite);
const retired=people.filter(a=>a.exit?.reason==='pensioen');
write('De geschatte leeftijd in het jaar van het eerste contract was gemiddeld '+num(mean(debutAges),1)+' jaar bij '+debutAges.length+' jongeren met een bekende seizoensleeftijd. De '+retired.length+' geregistreerde pensioneringen hadden een mediane leeftijd van '+num(med(retired.map(a=>a.exit.age)),1)+' jaar. Daarvan behoorden '+count(retired,a=>a.entry!=null)+' tot een gevolgde jeugdlichting. Volledige loopbanen van nieuwe generaties zijn binnen deze meetduur schaars. Een gelijkwaardige toets van de hele levensloop blijft open.');
write('## Ontwikkeling per spelersjaar',
 'Elk seizoen telt een speler maximaal één keer. We vergelijken het niveau aan het begin van de ontwikkeling met de volgende opening. Een speler die daarna ontbreekt, telt mee bij gezien, zonder fictieve eindwaarde. De groep begint bij het genoemde getal en loopt tot de volgende ondergrens. Waar de biografie van een nieuw aangemaakte speler nog geen eerdere officiële minuten bevat, gebruikt de leerberekening nul eerdere geregistreerde minuten. Bij blessures telt de langste nieuwe diagnose van het seizoen. Onder begeleiding staat de gemiddelde trainingskwaliteit per toegankelijke oefendag op een schaal van nul tot één. De extra trainingsgroep telt uitgevoerde sessies.',
 'Eerdere ervaring voor het leerproces is de som van de oorspronkelijke schatting, eerdere echte club- en interlandminuten en eerdere geschatte buitenlandse activiteit. Officiële minuten van dit jaar bevatten geen schattingen. In de rij voor totale activiteit tellen de geschatte buitenlandse clubminuten van het lopende seizoen wel mee. Deze vergelijkingen beschrijven samenhang. Een oudere groep kan meer ervaring én meer slijtage hebben. De gepaarde proeven uit het functieoverzicht isoleren de invloed van extra minuten, training en letsel.');
const dims=[
 ['Leeftijd',r=>r.age,[0,20,23,26,29,32,35]],
 ['Beginniveau',r=>r.before,[0,55,65,70,75,80,85,90,93,95]],
 ['Oorspronkelijk niveau',r=>get(r.id).seen[0]?.year===1&&pro(first.unique.get(r.id))?first.unique.get(r.id).rating:get(r.id).entryRating??get(r.id).debut?.rating,[0,55,65,70,75,80,85,90,93,95]],
 ['Eerdere ervaring',r=>r.priorAll,[0,450,1350,4500,9000,13500,20000]],
 ['Schatting bij start',r=>r.exposure,[0,450,1350,4500,9000,13500,20000]],
 ['Officiële minuten',r=>r.played,[0,1,240,450,900,1350,1800]],
 ['Totale activiteit',r=>r.activity,[0,1,240,450,900,1350,1800]],
 ['Oefendagen',r=>r.days,[0,60,120,150,170]],
 ['Begeleiding',r=>r.coaching,[0,.25,.5,.75]],
 ['Blessure',r=>r.injury],['Extra training',r=>r.extra?.some(n=>n>0)?'ja':'nee'],
 ['Werkplek of huur',r=>r.setting],['Herkomst',r=>origin(get(r.id))],
 ['Aanleg',r=>mean(r.aptitude),[0,.25,.5,.75]]
];
const growth=[];
for(const [title,fn,limits] of dims){
 const grouped=Object.groupBy(work,r=>limits?bound(limits,fn(r)):fn(r));
 for(const k of (limits?[...limits,'onbekend']:Object.keys(grouped).sort())){
  const list=grouped[k];
  if(!list)continue;
  const measured=list.filter(x=>x.delta!=null),delta=measured.map(x=>x.delta);
  const fields=measured.filter(x=>x.attributes);
  growth.push([title,k,list.length,measured.length,mean(delta),count(delta,n=>n>0),count(delta,n=>n===0),count(delta,n=>n<0),count(list,x=>x.ending==='pensioen'),
   fields.length,...[0,1,2,3].map(i=>mean(fields.map(r=>r.attributes[i])))]);
 }
}
csv('groei',['kenmerk','groep vanaf','gevolgd','gemeten','verschil','gestegen','gelijk','gedaald','pensioen','eigenschappen bekend','schotkracht','precisie','massa','conditie'],growth);
table(['Kenmerk','Groep vanaf','Gezien','Gemeten','Gem. verschil','Omhoog','Gelijk','Omlaag','Pensioen'],growth.filter(r=>!['Oorspronkelijk niveau','Schatting bij start','Totale activiteit','Aanleg'].includes(r[0])).map(([k,tag,n,m,d,a,b,c,p])=>[k,scalar(tag),n,m,num(d,3),a,b,c,p]));
write('De tabel hieronder scheidt de groei per eigenschap. Alleen spelersjaren met een volledige vastgelegde jaarontwikkeling én eindmeting tellen mee. Het beginniveau is dat van het betreffende jaar. In spelers43-groei.csv staan ook de groepen naar oorspronkelijke rating, aanleg en eerdere schatting. De onderliggende registraties staan in spelers43-spelersjaren.csv.');
table(['Begin vanaf','Gemeten','Schotkracht','Precisie','Massa','Conditie'],growth.filter(r=>r[0]==='Beginniveau').map(r=>[r[1],r[9],...r.slice(10).map(x=>num(x,3))]));
csv('spelersjaren',['seizoen','id','naam','leeftijd','niveau begin jaar','niveau volgende opening','verandering','status voor afrekening','club','eindstatus','eerdere officiële minuten','schatting bij start','eerdere buitenlandse activiteit','clubminuten','interlandminuten','huurminuten','externe schatting dit jaar','trainingsdagen','gemiddelde begeleiding','blessure','aanleg kracht','aanleg precisie','aanleg massa','aanleg conditie','groei kracht','groei precisie','groei massa','groei conditie'],
 work.map(r=>[r.year,r.id,r.name,r.age,r.before,r.after,r.delta,r.status,club(r.team),r.ending,r.prior,r.exposure,r.estimatedPrior,r.actual,r.intl,r.loanMinutes,r.estimated,r.days,r.coaching,r.injury,...r.aptitude,...(r.attributes||[null,null,null,null])]));
write('## Buitenlandse werkgevers, overstappen en interlands',
 'De volgende tabel volgt de externe contractspelers van elke opening tot de opening daarna. Wie tijdelijk elders speelde en bij de volgende opening terug is, telt als nog extern. Nieuwe externe registraties kunnen van buiten de groep komen of uit de opleiding. Elke jaarregel sluit aan op de volgende.');
const foreign=[];
for(let i=1;i<world.length;i++){
 const a=world[i-1],b=world[i];
 const f=new Set(a.fore.map(r=>r.id));
 const dest=a.fore.map(r=>status(get(r.id),b));
 const stayed=count(dest,k=>k==='extern'),add=b.fore.filter(r=>!f.has(r.id));
 const clubs=count(dest,k=>k==='club'),free=count(dest,k=>k==='vrij'),retired=count(dest,k=>k==='pensioen');
 assert.equal(stayed+add.length,b.fore.length);
 foreign.push([i,f.size,stayed,clubs,free,retired,f.size-stayed-clubs-free-retired,add.length,count(add,p=>get(p.id).signed===i),b.fore.length]);
}
table(['Seizoen','Begin','Nog extern','Naar acht landen','Vrij','Pensioen','Overig uit','Toegevoegd','Waarvan eerste contract','Eind'],foreign);
const initialExternal=first.fore.map(r=>get(r.id));
write('Van de oorspronkelijke '+initialExternal.length+' externe profs zijn er bij de laatste opening '+count(initialExternal,a=>status(a)==='extern')+' opnieuw of nog extern geregistreerd. '+count(initialExternal,a=>status(a)==='club')+' spelen in de acht landen, '+count(initialExternal,a=>status(a)==='vrij')+' zijn vrij en '+count(initialExternal,a=>a.exit!=null)+' hebben een geregistreerde eindbestemming. Het totaal in AE ging in tien jaar van 1.002 naar 651. Of bereik, kosten en contractkeuzes dezelfde invloed hebben, volgt niet uit een verschil tussen twee aantallen.');
const incoming=flows.filter(f=>f.club&&f.club===f.to),outgoing=flows.filter(f=>f.club&&f.club===f.from);
const accepted=(f,o)=>o.player===f.id&&o.year===f.year&&o.club===f.to&&o.from===f.from&&o.day<=f.day;
const rankOffer=f=>Number(info(get(f.id),'intl')>0)*4+Number(foreignOffers.some(o=>accepted(f,o)))*2+Number(!f.loan);
const example=incoming.map(f=>[f,rankOffer(f)]).sort((a,b)=>b[1]-a[1]||b[0].price-a[0].price)[0]?.[0]??outgoing[0];
write('Via Transfers → Markt → Internationaal kun je externe profs en vrije spelers met een buitenlandse achtergrond zoeken. Open de speler om de club en de geschatte voorwaarden te bekijken. Huur loopt via Huren. Een contract, een lopende huur, de marktdatum en de bevoegdheid van de gebruiker bepalen welke acties beschikbaar zijn. De verkoper kent zijn eigen ondergrens. De koper gebruikt zijn informatie en krijgt de reactie op zijn voorstel. De bedragen hieronder zijn ontleend aan het onderzoeksregister, breder dan wat één club tijdens de onderhandelingen ziet.',
 'Er zijn '+incoming.length+' rechtstreeks geboekte verhuizingen van een externe werkgever naar de acht landen en '+outgoing.length+' terug, waaronder respectievelijk '+count(incoming,r=>r.loan)+' en '+count(outgoing,r=>r.loan)+' huurafspraken. Een vrijgekomen speler die later tekent, staat niet bij deze rechtstreekse stromen. De waargenomen aanbiedingen staan in spelers43-buitenlandse-biedingen.csv en de afgesloten transacties in spelers43-buitenlandse-transacties.csv.');
if(example){
 const f=example,a=get(f.id),bids=foreignOffers.filter(o=>accepted(f,o));
 const offers=bids.length?'Biedverloop in seizoen '+f.year+' op '+bids.slice(-6).map(o=>'dag '+o.day+' voor '+money(o.fee)+(o.refused?' afgewezen':'')).join(', '):'Geen afzonderlijke offerte voor deze route geregistreerd in seizoen '+f.year;
 const intl=info(a,'intl'),intro=a.origin42?(a.origin42.initial?'al aanwezig bij de start':'vanaf seizoen '+a.origin42.year)+' bij '+club(a.origin42.employer)+' op niveau '+a.origin42.rating:'voor het eerst geregistreerd op niveau '+(a.debut?.rating??'onbekend');
 write('### '+a.name+' bij '+club(f.to),
  a.name+' was '+intro+'. De speler is internationaal speelgerechtigd voor '+(names[a.nat]||a.nat)+'. '+offers+'. Op dag '+f.day+' ging de speler van '+club(f.from)+' naar '+club(f.to)+' via '+(f.loan?'huur':'een definitieve overstap')+'. De overeengekomen som was '+money(f.price)+', het weekloon '+money(f.weekly)+' en het tekengeld '+money(f.signing)+'. '+(f.loan?'Het geregistreerde loonaandeel bedroeg '+num(f.share*100,1)+'%.':'Het contract liep '+f.years+' jaar.'),
  'De directe boeking bij '+club(f.to)+' was −'+money(f.price+f.signing)+'. De verkoper ontving '+money(f.price)+'. Het tekengeld kwam toe aan de speler. Over de gevolgde periode zijn '+num(info(a,'actual'),1)+' clubminuten en '+num(intl,1)+' officiële interlandminuten vastgelegd. De afzonderlijke schatting voor externe clubactiviteit is '+num(info(a,'estimated'),1)+' minuten. '+(a.firstCap?'De eerste geregistreerde interland viel in seizoen '+a.firstCap[0]+' op dag '+a.firstCap[1]+'.':'Een datum van een eerste interland ontbreekt.')+' Het dossier toont geen bewijs dat een interland deze transfer heeft veroorzaakt.');
}
csv('buitenlandse-biedingen',['seizoen','dag','id','naam','verkoper','koper','som in euro','weekloon in euro','tekengeld in euro','huur','afwijzing','tegenbod','beslisdag'],
 foreignOffers.map(o=>[o.year,o.day,o.player,name(o.player),club(o.from),club(o.club),o.fee==null?null:o.fee*1000,o.weekly==null?null:o.weekly*1000,o.sign==null?null:o.sign*1000,o.loan,o.refused,JSON.stringify(o.counter),o.due]));
csv('buitenlandse-transacties',['seizoen','dag','id','naam','van','naar','prijs in euro','netto transfersom speelbare club in euro','weekloon in euro','tekengeld in euro','jaren','huur','loonaandeel'],
 flows.map(f=>[f.year,f.day,f.id,name(f.id),club(f.from),club(f.to),f.price*1000,f.fee*1000,f.weekly*1000,f.signing*1000,f.years,f.loan,f.share]));
csv('landen',['opening','code','land','beschikbaar','acht landen','extern','vrij','jeugd','externe jeugd','85+','spelers met interlandminuten vorig seizoen','officiële interlandminuten vorig seizoen'],nations);
write('### Beschikbaar voor het nationale team',
 'De dag na de jaarwisseling gebruiken we alle geregistreerde spelers met de betreffende nationaliteit, inclusief vrije spelers en jeugd. Geblesseerde en geschorste spelers zijn uitgesloten volgens de peildag. De beschikbaarheid op een latere oproepdatum kan afwijken. De twee laatste kolommen gaan over werkelijk gespeelde interlands in het voorafgaande seizoen. Een speler met nul minuten kan wel zijn opgeroepen. Vanaf opening 2 zijn alle 87 landendossiers per opening beschikbaar in spelers43-landen.csv.');
table(['Opening','Landen','Minder dan vijf','Vijf tot acht','Minstens negen','Minimaal','Vrij beschikbaar','Jeugd beschikbaar','Gebruikte spelers','Minuten'],world.slice(1).map(s=>{
 const pool=nations.filter(r=>r[0]===s.year);
 return [s.year,pool.length,count(pool,p=>p[3]<5),count(pool,p=>p[3]>=5&&p[3]<9),count(pool,p=>p[3]>=9),Math.min(...pool.map(r=>r[3])),total(pool.map(r=>r[6])),total(pool.map(r=>r[7]+r[8])),total(pool.map(r=>r[10])),num(total(pool.map(r=>r[11])),0)];
}));
const small=nations.filter(r=>r[0]===last.year).sort((a,b)=>a[3]-b[3]).slice(0,6);
table(['Kleinste groepen','Beschikbaar','Acht landen','Extern','Vrij','Jeugd','Waarvan 85+ in totaal','Interlandspelers afgelopen seizoen'],small.map(r=>[r[2],r[3],r[4],r[5],r[6],r[7]+r[8],r[9],r[10]]));
const g90=thresholds('pros',90),g95=thresholds('pros',95);
const changed=top(last.pros,50)-top(first.pros,50),retained=paths.at(-1)[4];
const noFollow=young.filter(a=>years-a.entry<3);
write('## Oordeel over de wereldtop',
 '**Niveau.** Het wereldgemiddelde van de beste vijftig veranderde van '+num(top(first.pros,50))+' naar '+num(top(last.pros,50))+' ('+(changed>0?'+':'')+num(changed)+'). Bij dezelfde vijftig startnamen is de laatste gemeten waarde onder de '+paths.at(-1)[2]+' resterende profs '+paths.at(-1)[3]+'. De mediaan van alle profs verschoof van '+num(med(first.pros.map(p=>p.rating)),1)+' naar '+num(med(last.pros.map(p=>p.rating)),1)+'. De opgegeven tienjaarswaarde van AE voor de actuele top 50 was 92,26.',
 '**Schaarste.** De groep vanaf 90 ging van '+frac(g90.start,first.pros.length)+' naar '+frac(g90.end,last.pros.length)+'. Vanaf 95 waren het er '+g95.start+' en vervolgens '+g95.end+'. Bij de oorspronkelijke spelers vanaf 95 zien we '+g95.down.length+' teruggevallen en '+g95.out.length+' uitgestroomde spelers. De andere kant van die beweging bestond uit '+g95.up.length+' spelers die vanuit een lagere beginwaarde doorgroeiden en '+g95.added.length+' toetreders die aan het begin buiten de profgroep stonden.',
 '**Opvolging.** Van de oorspronkelijke '+g90.start+' spelers op minstens 90 zijn er '+retained+' bij de laatste meting nog minstens 90. Het aantal spelers uit de gevolgde opleidingen dat dit niveau bereikte bij een profopening is '+new90.length+'. '+(new90.some(a=>a.entryRating<90)?'Er is dus gemeten doorgroei vanuit een lager jeugdniveau.':'Doorgroei vanuit een lagere jeugdwaarde tot 90 is in deze openingsmetingen nog niet aangetoond.')+' Van '+young.length+' jongeren hebben er '+noFollow.length+' hoogstens drie jaarovergangen meegemaakt. Vooral hun uiteindelijk haalbare niveau is onzeker. De meetreeks maakt onderscheid tussen achteruitgang, uitstroom en nieuwe instroom. Eén carrière kan geen structureel tekort of overschot van volgende generaties vaststellen.');
assert(!text.some(line=>/\b(?:NaN|undefined|Infinity)\b/.test(line)));
writeFileSync(join(out,'spelers43.md'),text.join('\n'));
console.log(years+' seizoenen, '+world.length+' openingen, '+people.length+' personen, '+work.length+' spelersjaren, '+nations.length+' landenmetingen');
