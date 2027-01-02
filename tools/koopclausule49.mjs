// Herhaal een onderhandelingsronde op de eigen historische worker.
// In de tweede uitvoering gebruikt alléén de gekozen huurclub voor de
// gekozen speler en dag de nieuwe kostenvergelijking. Alle andere
// beslissingen, inclusief die van speler en verhuurder, blijven vrij.
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [archive,source,trial,file,season='3',day='3',club='c164',id='p185z45l-6']=process.argv.slice(2);
assert.ok(file,'ARCHIEF OUDE_SITE NIEUWE_SITE RAPPORT [JAAR DAG CLUB SPELER]');
const year=+season;
const sha=x=>createHash('sha256').update(x).digest('hex');
const hash=x=>sha(JSON.stringify(x));
const worker='world/game-worker.js';
const manifest=site=>JSON.parse(read(site+'/../../src/bundles.json'))[worker];
const code=path=>read(path+'/'+worker,'utf8');
const before=code(source),after=code(trial);
const reference=sha(before),candidate=sha(after);
const names=manifest(trial),old=manifest(source);
function load(d){
 const bytes=read(archive+'/before-'+season+'-'+d+'.v8.gz');
 const s=deserialize(unpack(bytes));
 assert.deepEqual([s.build,s.seed,s.w.year,s.w.day,s.w.exact,s.w.perHalf],[reference,23901,year,d,true,20]);
 return s.w;
}
function replace(code){
 // Behoud de verwijzingen van de oude worker wanneer een module is verplaatst.
 const start='function purchaseRisk49(',end='function preference42(';
 assert.ok(after.includes(start)&&after.indexOf(start)<after.indexOf(end));
 const risk=after.slice(after.indexOf(start),after.indexOf(end))
  .replace(/\bmodule(\d+)\b/g,(_,i)=>{
   const j=old.indexOf(names[+i]);
   assert.ok(j>=0);
   return 'module'+j;
  }).replace('function tenant42(','function trial49(');
 const signature='function tenant42(w,buyer,p,pact,terms,review){';
 assert.equal(code.split(signature).length,2);
 // De ene keuze ligt buiten de bronbestanden en de opgeslagen wereld.
 return code.replace(signature,risk+signature+'\n if(w.day==='+Number(day)+'&&buyer.id==='+JSON.stringify(club)+'&&p.id==='+JSON.stringify(id)+')return trial49(...arguments);');
}
const euro=x=>x==null?null:Math.round(1000*x);
process.env.SSL_SITE=source;
async function run(changed){
 const w=load(0),start=hash(w);
 const {world_finance:F,world_loans:L,world_career:C,world_prices:P}=await engine(undefined,undefined,changed?replace:undefined);
 const quote=L.tenant42,offers=[],days=[];
 L.tenant42=function(w,b,p,pact,terms,review){
  const grade=quote.apply(this,arguments);
  if(w.day!==+day||b.id!==club||p.id!==id)return grade;
  const proposal=L.budget42(terms);
  const plan=F.commitment42(w,b,p,proposal);
  const [end,next]=plan.rows;
  const clause=terms.purchase42;
  const x=grade.purchase49;
  if(x){
   assert.equal(x.chance,P.promotionView42(w,b));
   assert.equal(x.due,L.due42(terms));
   if(x.due){
    assert.equal(x.close,end.cash);
    assert.equal(x.open,next.dayOne44);
    assert.equal(x.gap,F.round9(Math.max(0,x.due-x.later-Math.max(0,end.cash),x.due-Math.max(0,next.dayOne44))));
   }
  }
  offers.push({fee:euro(terms.fee),share:terms.share,option:euro(terms.option),trigger:clause?.trigger,
   start:euro(b.cash),price:euro(review.limit),confirmed:plan.ok,close:euro(end.cash),open:euro(next.dayOne44),
   contingent:euro(end.conditional),chance:x?.chance,gap:euro(x?.gap),penalty:x?.penalty,score:grade.score});
  return grade;
 };
 while(w.day<17){
  const now=w.day;
  await C.advanceInBatches(w,{until:now,stop:false},async matches=>{assert.equal(matches.length,0);return []});
  assert.equal(w.day,now+1);
  const t=w.teams[club],z=t.roster.find(x=>x.id===id)?.loan;
  days.push({day:w.day,cash:euro(t.cash),count:t.roster.length,loan:z?{owner:z.owner,share:z.share,fee:euro(z.fee),option:euro(z.option),trigger:z.purchase42?.trigger}:null,sha:hash(w)});
 }
 if(!changed)assert.deepEqual(w,load(17));
 assert.ok(offers.length);
 return {start,offers,days};
}
const original=await run(false);
const alternative=await run(true);
assert.equal(original.start,alternative.start);
assert.deepEqual(original.days.slice(0,+day),alternative.days.slice(0,+day));
const data={reference,candidate,seed:23901,year,day:+day,club,id,original,alternative};
write(file,JSON.stringify(data,null,2)+'\n');
console.log(original.days.at(-1),alternative.days.at(-1));
