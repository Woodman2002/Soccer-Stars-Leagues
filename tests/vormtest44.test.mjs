import {test} from 'node:test';
import assert from 'node:assert/strict';
import {oudeBeginstand} from './beginstand.mjs';
import {engine} from './bundle.mjs';
const {world_career:C,world_tactics:T,core_formations:F,world_simulation_jobs:J,core_random:{hash}}=await engine();
const sample=C.createWorld('c0',23903);
function sample44(source=sample){
 const w=structuredClone(source),t=w.teams.c0;
 t.formation=F.forms.Ruit;
 w.formationBook.Oefenvorm=F.forms.Pressie;
 const preview=(five=t.roster.slice(0,5),points=t.formation)=>T.preview44(w,t,five,points,Object.values(w.formationBook));
 return {w,t,preview};
}
test('Vorm testen · dezelfde proef als de staf, ook met lokale uitvoering en zonder verandering in de loopbaan',async()=>{
 const {w,t,preview}=sample44(oudeBeginstand(23903)),before=structuredClone(w);
 const options=preview();
 assert.equal(options.seed,hash(w.seed+'/'+w.year+'/'+t.id+'/vorm'));
 assert.deepEqual(options.rivals.map(a=>a.formation),[F.forms.Balans,F.forms.Breed,F.forms.Compact,F.forms.Pressie]);
 const expected=T.reviewFormation(t,options.rivals,options.seed,[{points:F.forms.Pressie}]);
 assert.ok(expected&&expected.validation>0&&F.legal(expected.form));
 assert.notDeepEqual(expected.form,t.formation);
 const job={job:'formation44',options};
 assert.deepEqual((await J.executeJob(job)).proposal,expected);
 const warnings=[];
 const local=await J.runJob(job,item=>warnings.push(item),()=>{throw Error('Geen worker')});
 assert.deepEqual(warnings,[{fallback:true}]);
 assert.deepEqual(local.proposal,expected);
 assert.deepEqual(w,before);
 console.log('PSV 23903, alleen oefenscore',expected);
});

test('Vorm testen · een onveranderde opstelling mag het advies zijn, geen gedwongen ingreep',async()=>{
 const {w,preview}=sample44(),points=Array.from({length:5},(_,i)=>[.08,.1+.2*i]);
 const before=structuredClone(w);
 const task=preview(undefined,points);
 assert.equal((await J.executeJob({job:'formation44',options:task})).proposal,null);
 assert.deepEqual(w,before);
});

test('Vorm testen · geen verborgen rivalen, ongeldige selectie of opdracht voor andermans trainer',()=>{
 const {w,t,preview}=sample44(),five=t.roster.slice(1,6),ids=five.map(p=>p.id);
 const options=structuredClone(preview(five));
 for(const opponent of options.rivals){
  assert.equal(opponent.id,t.id);
  assert.deepEqual(opponent.roster.slice(0,5).map(p=>p.id),ids);
 }
 const peers=Object.values(w.teams).filter(x=>x!==t&&x.country===t.country&&x.division===t.division);
 for(const club of peers){
  club.roster[0].power=1;club.formation=F.forms.Counter;
  club.boss20.book18={private:'niet delen'};
 }
 assert.deepEqual(preview(five),options);
 assert.equal(preview(five.slice(0,4)),null);
 assert.equal(preview([...five.slice(0,4),five[0]]),null);
 assert.equal(preview(five,Array(5).fill([.1,.2])),null);
 assert.equal(T.preview44(w,peers[0],peers[0].roster.slice(0,5),F.forms.Balans),null);
 five[0].suspended20=w.day+1;
 assert.equal(preview(five),null);
 five[0].suspended20=0;
 for(const club of peers.slice(1))club.pending22=true;
 assert.equal(preview(five),null);
});

// A changed starting five can make the same variant less useful.
test('Vorm testen · bij het nieuwe PSV volstaat de bestaande ruit',async()=>{
 const {w,t,preview}=sample44(),before=structuredClone(w);
 const options=preview();
 assert.equal(T.reviewFormation(t,options.rivals,options.seed,[{points:F.forms.Pressie}]),null);
 assert.equal((await J.executeJob({job:'formation44',options})).proposal,null);
 assert.deepEqual(w,before);
});
