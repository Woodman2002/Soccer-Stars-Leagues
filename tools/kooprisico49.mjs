// Eén handtekening op een tijdelijke kopie, zonder latere resultaten in te voeren.
// De referentie moet exact eindigen bij het volgende opgeslagen meetmoment.
// Alleen lokale, vertrouwde meetbestanden uit een afgesloten beslisproef.
import fs from 'node:fs';
import v8 from 'node:v8';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [dir,season='2',club='c89',player='p1s1ultx-0',opening='19',end='22']=process.argv.slice(2);
assert.ok(dir,'node tools/kooprisico49.mjs SIMULATIEMAP SEIZOEN CLUB SPELER VAN TOT');
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(fs.readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const amount=v=>v==null?null:Math.round(1000*v);
const before=(y,d)=>'before-'+y+'-'+d+'.v8.gz';
const y=Number(season);
function read(file){
 const raw=fs.readFileSync(dir+'/'+file);
 const save=v8.deserialize(file.endsWith('gz')?zlib.gunzipSync(raw):raw);
 assert.equal(save.build,build);
 assert.ok(save.w.unemployed20&&!save.w.coach&&!save.w.owner21?.active&&save.w.exact);
 return save.w;
}
const file=before(y,opening),finish=before(y,end);
const {world_career:C,world_loans:L,world_finance:F}=await engine();
const permit=L.loanPermit11,budget=F.commitment42;
const print=x=>console.log(JSON.stringify(x));
function figures(w,step){
 const t=w.teams[club],q=F.wagePlan10(w,t);
 const p=t.roster.find(p=>p.id===player),l=p?.loan;
 const item={step,year:w.year,day:w.day,id:club,club:t.name,klasse:t.division+1,kas:amount(t.cash),
  achterstand:amount((t.salaryDue22||0)+(t.playerDue11||0)),verkoop:amount(t.flows?.sales||0),
  aankopen:amount(t.flows?.signings||0),loonruimte:amount(q.capacity),loon:amount(q.weekly*52),
  speler:p?.name??null,bij_club:!!p,huur:amount(l?.fee),aandeel:l?.share,
  afspraak:l?.purchase42?.trigger??(l?.option?'optie':l?'gewone huur':null),
  koopsom:amount(l?.option),depot:amount(l?.purchase42?.deposit),vooruit:amount(l?.purchase42?.advance),later:amount(l?.purchase42?.later)};
 print(item);
 return item;
}
async function replay(decline){
 const w=read(file),quotes=[];let rejected=0;
 assert.ok(w.day===+opening&&w.year===y&&+end>+opening);
 const focus=(a,t,p)=>a.day===+opening&&t?.id===club&&p?.id===player;
 if(!decline){
  print({worker:build,seed:w.seed,season:y,club,player,opening:+opening,end:+end});
  figures(w,'voor het besluit');
 }
 // Observe the actual assessments, including the feasible offer that was
 // not taken. A refusal removes just this club's conditional purchase for
 // this player on this date. All other desks and permitted offers remain.
 F.commitment42=function(a,t,p,o,...rest){
  const q=budget.call(this,a,t,p,o,...rest);
  if(focus(a,t,p)&&o.loan){
   const year=q.rows?.[0];
   quotes.push({kas:amount(t.cash),huur:amount(o.fee),koop:amount(o.option),voorwaarde:o.purchase42?.trigger,
     loon:amount(o.weekly),voorwaardelijk:amount(year?.conditional),geraamd:amount(year?.cash),waarschuwing:q.warning,reden:q.reason});
  }
  return q;
 };
 L.loanPermit11=function(a,t,p,o){
  const q=permit.call(this,a,t,p,o);
  if(decline&&focus(a,t,p)&&q.ok&&o.purchase42&&!o.must28){
   rejected++;return {...q,ok:false,reason:'Huurclub ziet op deze kopie af van de voorwaardelijke koop.'};
  }
  return q;
 };
 try{
  for(let day=w.day;day<+end;day++){
   await C.advance(w,{until:day,stop:false});
   assert.equal(w.day,day+1);
   if(day===+opening)figures(w,decline?'na keuze kopie':'na keuze echt');
  }
 }finally{L.loanPermit11=permit;F.commitment42=budget}
 assert.ok(quotes.some(x=>x.voorwaarde&&x.waarschuwing));
 print({kopie:decline,afgewezen:rejected,beoordeeld:quotes});
 if(decline)assert.ok(rejected>0);
 else{
  const target=read(finish);
  for(const key of new Set([...Object.keys(target),...Object.keys(w)])){
   const digest=v=>hash(JSON.stringify(v)??'leeg');
   assert.equal(digest(w[key]),digest(target[key]),key);
  }
  assert.deepEqual(w,target);
  print({gelijk_aan:finish,wereld:hash(JSON.stringify(w))});
 }
 return figures(w,decline?'volgende meting kopie':'volgende meting echt');
}
const actual=await replay(false),other=await replay(true);
assert.ok(actual.afspraak&&actual.afspraak!==other.afspraak);
const last=figures(read(before(y,'172-close')),'vóór werkelijke afrekening');
const next=read('after-'+y+'.v8');
const book=next.teams[club].ledger;
const later=figures(next,'volgende opening echt');
assert.equal(book.year,y);
assert.equal(later.kas,amount(book.closing));
assert.ok(last.koopsom&&last.afspraak===actual.afspraak);
print({jaar:y,koopverplichting:last.koopsom,verschil:later.kas-last.kas,
 overige_mutaties:later.kas-last.kas+last.koopsom,overgang:amount(book.transition),plaats:amount(book.merit)});
if(fs.existsSync(dir+'/'+before(y+1,27)))figures(read(before(y+1,27)),'na eerste markt echt');
