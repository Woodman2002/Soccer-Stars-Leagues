// Gebruik alleen lokale simulatiebestanden uit de opgegeven stand. De kopie
// met omgewisselde eerste en derde plaats is een financiële gevoeligheidstest, geen extra carrière.
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

// Uitvoer in euro’s, één JSON-regel per beslismoment. De selectie vermeldt
// id, naam, weekloon, jaren, aandeel van de huurder, promotiebonus en loonclausule.
const [dir,id='c23']=process.argv.slice(2);
const euro=v=>v==null?null:Math.round(v*1000);
const worker=process.env.SSL_SITE||'dist/site';
const build=createHash('sha256').update(readFileSync(worker+'/world/game-worker.js')).digest('hex');
const {world_career:C,world_finance:F,world_market:M}=await engine();
function open(name){
 const raw=readFileSync(dir+'/'+name);
 const save=deserialize(name.endsWith('gz')?gunzipSync(raw):raw);
 assert.equal(save.build,build);
 return save.w;
}
function account(w,phase){
 const t=w.teams[id],o=F.wagePlan10(w,t),q=F.settlement(w,t),books=t.ledger;
 const contracts=t.roster.map(p=>[p.id,p.name,euro(p.week17),p.contract,p.loan?.share??null,euro(p.terms20?.promotion||0),!!p.terms20?.adjust]);
 const earnings=F.sponsor9(w,t);
 const dates=F.paymentCalendar43(w,t);
 const m={phase,club:t.name,klasse:t.division+1,kas:t.cash,afrekening:books?.net,loon12:Math.round(52000*o.weekly)/1000,
  loonverschuldigd:F.playerCost11(w,t).payroll,ruimte:o.capacity,uitzicht:o.outlook.current,rechten:q.rights,exploitatie:q.operating,
  onderhoud:q.maintenance,kaarten:F.gatePlan41(w,t),sponsor:earnings,vasteSponsor:F.guaranteedSponsor11(w,t),spelers:t.roster.length,
  premies:books?.bonus,overgang:books?.transition,eindstand:books?.merit,salaris:books?.payroll,meerkosten:books?.fees,trainer:books?.coach21,
  eersteTekort:dates[0]?.first?.cash,diepste:dates[0]?.deepest?.cash,min:dates[0]?.first?.day,prognose:dates[0]?.events.at(-1)?.cash,contracts};
 for(const [key,value]of Object.entries(m))if(!['phase','club','klasse','spelers','min','contracts'].includes(key))m[key]=euro(value);
 const trainer=t.boss20?.deal21;
 m.afsprakenTrainer=Object.fromEntries(['pay','bonus','title','promote','stay34'].map(k=>[k,euro(trainer?.[k])]));
 m.voorcontract=M.summers42(w,t).incoming.map(r=>[r.id,r.name,euro(r.weekly),r.day]);
 console.log(JSON.stringify(m));
 return m;
}
for(const day of [0,17,19,22,27,164,172])account(open('before-1-'+day+'.v8.gz'),'dag '+day);
const closing=open('before-1-172-close.v8.gz');
account(closing,'slotdag');
assert.ok(closing.finished);
const actual=account(open('after-1.v8'),'S2');
const t=closing.teams[id],pos=closing.pyramid[t.country][t.division];
const first=pos[0]===id;
assert.ok(first||pos[2]===id,'Deze proef vergelijkt de eerste en derde plaats');
assert.ok(t.division>0&&t.division<4&&pos.length>=3);
const branch=structuredClone(closing);
// Isolate the direct promotion spot. No fixture, wage, transfer, contract,
// financial policy or existing agreement is edited. The third placed
// club takes the direct place and the existing play-off stays untouched.
const ranking=branch.pyramid[t.country][t.division];
[ranking[0],ranking[2]]=[ranking[2],ranking[0]];
assert.ok(C.newSeason(closing));
assert.ok(C.newSeason(branch));
const repeated=account(closing,'S2 controle'),other=account(branch,first?'S2 zonder promotie':'S2 met promotie');
assert.deepEqual({...actual,phase:''},{...repeated,phase:''});
assert.equal(other.klasse,actual.klasse+(first?1:-1));

// Check every source of the difference, including the trainer's agreement.
// For another club, report other changed cash entries instead of hiding them.
const posA=closing.teams[id].ledger,posB=branch.teams[id].ledger;
const reversed=new Set('payroll operating maintenance interest fine signings fees projects coach'.split(' '));
const posts=('income merit transition prizes gate sales liquidation clubEvents rescue investor '+[...reversed].join(' ')+
 ' catering37 repairs37 depot14 event9 licence9 merch9 goods9 registration9 stadium9 writeoff22 coach21 ownerCapital21 dividend21 sponsor20 staff20 finance20 bonus term20 principal20 takeover20 loan20').split(' ');
const differences={};
for(const name of posts){
 const change=(euro(posA[name]||0)-euro(posB[name]||0))*(reversed.has(name)?-1:1);
 if(change)differences[name]=change;
}
assert.equal(Object.values(differences).reduce((a,b)=>a+b,0),actual.kas-other.kas);
console.log(JSON.stringify({phase:'Verschil feitelijk minus vergelijking',kas:actual.kas-other.kas,posten:differences}));
