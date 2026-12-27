// Separate, non-scoring continuation. Only after the ten-season run has
// completed. Never write into the simulation directory or replace a save.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const src=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.44/data';
const path=src+'/after-10.v8';
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const original=digest(path);
const {build,w,seed,half}=deserialize(readFileSync(path));
assert.equal(build,digest((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
assert.equal(seed,23901);assert.equal(half,20);assert.equal(w.perHalf,20);
assert.equal(w.year,11);assert.equal(w.day,0);assert(w.exact&&w.unemployed20&&!w.owner21?.active&&!w.coach);
assert.equal(w.history[0].year,10);
assert.equal(w.history.filter(x=>x.year>=1&&x.year<=10).length,10);
const {world_career:C,world_licence:V,world_competitions:K,world_recruitment:R,world_deals:D}=await engine();
assert(Object.values(w.teams).every(t=>!D.controls42(w,t.id)));
const euros=x=>Math.round(x*1000),records=[];
function check(stage){
 for(const t of Object.values(w.teams)){
  const a=V.report11(w,t),q=R.registration43(w,t);
  records.push({meting:'aparte kopie',S:w.year,dag:stage==='na'?17:w.day,fase:stage,id:t.id,club:t.name,
   niveau:t.division===4?'W':'D'+(t.division+1),kas:euros(t.cash),loon_open:euros(a.arrears),toezicht:t.watch11?.level||0,
   beslissing:t.licence?.action,verbod:+!!V.banned(t,w.year),eigen:q.owned.length,selectie:t.roster.length,
   fit:stage==='na'?'':q.available,vereiste_locatie:+!!q.venue,deelname:stage==='na'?+!t.pending22:'',
   programma:w.fixtures.filter(f=>f.h===t.id||f.a===t.id).length,
   spelers:t.roster.map(p=>p.id).join(','),reden:a.reason});
 }
}
check('opening');
const originalRegistration=K.registration22;
K.registration22=function(...args){
 assert.equal(w.day,17);
 check('voor');const result=originalRegistration.apply(this,args);check('na');return result;
};
for(let day=0;day<=17;day++){
 C.advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 if(day<17)check('ochtend');
}
assert.equal(w.registered42,11);
assert.equal(original,digest(path));
const starts=records.filter(x=>x.fase==='opening'),end=records.filter(x=>x.fase==='na');
assert.equal(starts.length,272);assert.equal(end.length,272);
const watch=new Set(['Fortuna Sittard','Telstar','FC Emmen','Sheffield United','Famalicão','Roda JC Kerkrade','Spezia','Lens']);
const selected=starts.filter((x,i)=>watch.has(x.club)||x.kas<0||x.eigen<5||x.verbod||x.loon_open||!end[i].deelname);
const text=[
 '## Losse kopie van de eerstvolgende inschrijving',
 '',
 'Deze proef staat buiten de tien afgesloten seizoenen. De kopie begon na de nieuwe S10 en eindigde direct na dag 17 van S11. De oorspronkelijke opslag bleef byte voor byte gelijk. Geen handmatige biedingen of clubkeuze. De proef kan de ontbrekende S11-opening van versie 2.43 niet reconstrueren.',
 '',
 'Geselecteerd zijn de acht namen uit de eerdere overdracht plus alle nieuwe negatieve openingen, tekorten aan eigen spelers, achterstallige lonen, openingsverboden en gemiste inschrijvingen. Een openingsverbod is een actuele maatregel. De jaaraantekening kan een langere sportieve geldigheid hebben.',
 '',
 '| Club | Kas opening | Eigen | Verbod open | Kas d17 | Fit voor inschrijving | Verbod d17 | Deelt mee |',
 '|---|---:|---:|---:|---:|---:|---:|---:|'
];
for(const x of selected){
 const before=records.find(r=>r.id===x.id&&r.fase==='voor'),after=end.find(r=>r.id===x.id);
 text.push('| '+[x.club,x.kas.toLocaleString('nl-NL'),x.eigen,x.verbod?'ja':'nee',after.kas.toLocaleString('nl-NL'),
  before.fit,after.verbod?'ja':'nee',after.deelname?'ja':'nee'].join(' | ')+' |');
}
text.push('','De afzonderlijke metingen per ochtend en de beschikbare spelers staan in na-tien44.csv.','');
const keys=Object.keys(records[0]);
mkdirSync(out,{recursive:true});
writeFileSync(out+'/na-tien44.csv','\uFEFF'+[keys.join(';'),...records.map(r=>keys.map(k=>'"'+String(r[k]??'').replaceAll('"','""')+'"').join(';'))].join('\n')+'\n');
writeFileSync(out+'/na-tien44.md',text.join('\n'));
console.log({original,build,year:w.year,day:w.day,selected:selected.length,clubs:end.length,entered:end.filter(x=>x.deelname).length});
