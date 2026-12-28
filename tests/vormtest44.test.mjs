import {test} from 'node:test';
import assert from 'node:assert/strict';
import {oudeBeginstand} from './beginstand.mjs';
import {engine} from './bundle.mjs';
const {world_career:C,core_execution:execution,world_tactics:T,core_formations:F,world_simulation_jobs:J,core_random:{hash}}=await engine();
const sample=C.createWorld('c0',23903);
function sample44(source=sample){
 const w=structuredClone(source),t=w.teams.c0;
 t.formation=F.forms.Ruit;
 w.formationBook.Oefenvorm=F.forms.Pressie;
 const preview=(five=t.roster.slice(0,5),points=t.formation)=>T.preview44(w,t,five,points,Object.values(w.formationBook));
 return {w,t,preview};
}
const line=Array.from({length:5},(_,i)=>[.08,.1+.2*i]);

// The 2.47 worker f87327a6 used its plan as the release. Preserve the
// actual inputs of every four-turn drill, including the validation runs.
// Each row has its seed and four [slot,angle,power] triples. Only inject
// those launches in this test. Let today's physics and staff assess them.
function recorded(options,drills){
 const release=execution.release;
 let i=0;
 try{
  execution.release=m=>{
   const [seed,...inputs]=drills[Math.floor(i/4)];
   assert.equal(m.seed,seed);
   assert.equal(m.count,i%4);
   const [slot,angle,power]=inputs[i++%4];
   return {slot,angle,power};
  };
  const proposal=T.reviewFormation(options.team,options.rivals,options.seed,options.designs);
  assert.equal(i,drills.length*4);
  return proposal;
 }finally{execution.release=release}
}

test('Vorm testen · oorspronkelijke invoer 2.47 geeft dezelfde verbetering en dezelfde afwijzing',()=>{
 const old=sample44(oudeBeginstand(23903)),current=sample44();
 const before=structuredClone([old.w,current.w]);
 const diamond=recorded(old.preview(),[
  [99264379,[9,2.599667920845554,0.32710937500000004],[0,1.2266330866544417,0.8359375],[7,2.1445602545463256,1],[2,-0.6678235880385488,0.6328125]],
  [34778824,[1,-0.2501268036297606,0.86328125],[5,-0.2912150493496157,1],[0,-2.753305921123639,0.79],[5,-0.7330382858376184,0.85546875]],
  [45161023,[8,1.8378317023500292,1],[3,0.20420352248333656,0.79],[6,-0.4602333186787595,1],[0,1.1119120066076233,0.704375]],
  [99264379,[9,2.6232298657474775,0.39453125],[0,0.08824698465139869,0.652],[9,2.475194211919231,0.5073046875],[1,2.6813593349110336,0.79]],
  [34778824,[1,-0.2501268036297606,0.86328125],[5,-0.2912150493496157,1],[0,-2.753305921123639,0.79],[5,-0.7330382858376184,0.85546875]],
  [45161023,[8,1.8378317023500292,1],[3,0.20420352248333656,0.79],[6,-0.4602333186787595,1],[0,1.1119120066076233,0.704375]],
  [99264379,[8,-2.5211281045058094,0.484453125],[2,2.8406017406710102,0.890625],[7,-2.708918216269043,0.7553125],[3,-0.5340707511102649,0.38671875]],
  [34778824,[3,-1.4844025288211773,0.84765625],[5,-0.8471710526534273,1],[0,0,1],[8,-0.3455751918948773,1]],
  [45161023,[8,1.8378317023500292,0.704375],[3,0.3926990816987242,0.3828125],[5,-0.3088644462798954,0.60328125],[2,0.16930738851681518,1]],
  [17903736,[3,-0.3141592653589793,0.37109375],[5,-1.870836074609652,0.613],[3,-0.30146596170811146,0.40234375],[5,-1.1103905068722544,1]],
  [17903736,[3,-0.46338491640449453,0.59765625],[8,-0.3220132469929538,1],[0,-2.00320655158675,1],[7,-2.5866406578957877,0.84765625]],
  [26332280,[2,0.4514863693781738,0.8578125],[8,2.709623663721197,0.79],[1,2.571303541313939,1],[8,-2.6125679839438436,0.7665234375]],
  [26332280,[2,0.4514863693781738,0.8578125],[8,2.709623663721197,0.79],[1,2.471252819862035,1],[8,1.5056855982230875,0.8296875]],
  [37314265,[7,-2.708918216269043,0.52734375],[3,-0.4241150082346221,0.515625],[7,0.1628264485092271,1],[3,-0.11163019581283529,0.375]],
  [37314265,[7,-2.708918216269043,0.52734375],[3,-0.4241150082346221,0.515625],[7,0.1628264485092271,1],[1,1.2806492345843743,0.7446875]]
 ]);
 assert.deepEqual(diamond,{
  form:[[0.12,0.5],[0.24339010717812923,0.302371181177441],[0.29,0.79],[0.36,0.5],[0.465,0.4]],
  training:1.7801024734311195,validation:0.9925957983482959
 });
 assert.ok(diamond.validation>0&&F.legal(diamond.form));
 assert.notDeepEqual(diamond.form,old.t.formation);
 assert.equal(recorded(current.preview(undefined,line),[
  [99264379,[9,2.483175031579956,0.4140625],[3,1.9810789494652055,1],[6,0.6991405616370349,1],[3,1.059664188710843,0.828125]],
  [34778824,[1,-0.28147217416555953,0.8562500000000001],[9,2.6148585559819235,0.69140625],[0,2.1655011089559273,0.3984375],[5,-3.1157359239306177,1]],
  [45161023,[6,2.7330040136720455,0.707734375],[2,0.02171607825062069,1],[5,-1.861684535460618,0.7194921875],[2,-0.015250449774707733,1]],
  [99264379,[8,-2.5203075392604686,0.53015625],[2,1.3608742370388964,0.38390625],[9,-2.5207988956948038,1],[3,-0.5275062291475399,0.42578125]],
  [34778824,[0,-0.6076331469906184,0.8953125],[8,3.446374030430594,0.5078125],[0,2.024431472895147,0.8671875],[5,0.40077930971721637,1]],
  [45161023,[8,1.8755777036356975,0.86875],[3,0.48061678655664747,0.50390625],[7,0.014477385500413793,1],[0,2.113787649637577,0.86328125]]
 ]),null);
 assert.deepEqual([old.w,current.w],before);
});

async function compare(probe,points,expected){
 const {w,t,preview}=probe,before=structuredClone(w);
 const options=preview(undefined,points);
 assert.equal(options.seed,hash(w.seed+'/'+w.year+'/'+t.id+'/vorm'));
 assert.deepEqual(options.rivals.map(a=>a.formation),[F.forms.Balans,F.forms.Breed,F.forms.Compact,F.forms.Pressie]);
 const staff=T.reviewFormation({...t,formation:points},options.rivals,options.seed,[{points:F.forms.Pressie}]);
 assert.deepEqual(staff,expected);
 if(expected){
  assert.ok(staff.validation>0&&F.legal(staff.form));
  assert.notDeepEqual(staff.form,points);
 }
 const job={job:'formation44',options};
 assert.deepEqual((await J.executeJob(job)).proposal,expected);
 const warnings=[];
 const local=await J.runJob(job,item=>warnings.push(item),()=>{throw Error('Geen worker')});
 assert.deepEqual(warnings,[{fallback:true}]);
 assert.deepEqual(local.proposal,expected);
 assert.deepEqual(w,before);
}

test('Vorm testen · dezelfde proef als de staf, ook met lokale uitvoering en zonder verandering in de loopbaan',async()=>{
 // The new controller can improve on this line. All three validation
 // differences are positive (+2.9811, +5.8476 and +2.2724).
 await compare(sample44(),line,{
  form:[[0.18,0.52],[0.30704826606437563,0.19810292444191874],[0.42,0.14],[0.41,0.52],[0.42,0.84]],
  training:0.06941200578207833,validation:3.700393102977186
 });
});

test('Vorm testen · een onveranderde opstelling mag het advies zijn, geen gedwongen ingreep',async()=>{
 // This variant wins in training, then loses the first validation case
 // by 3.0152. The staff must reject it despite its training score.
 const probe=sample44(oudeBeginstand(23903));
 await compare(probe,probe.t.formation,null);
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

// Check the other opening roster with its diamond too.
test('Vorm testen · bij het nieuwe PSV volstaat de bestaande ruit',async()=>{
 const {w,t,preview}=sample44(),before=structuredClone(w);
 const options=preview();
 assert.equal(T.reviewFormation(t,options.rivals,options.seed,[{points:F.forms.Pressie}]),null);
 assert.equal((await J.executeJob({job:'formation44',options})).proposal,null);
 assert.deepEqual(w,before);
});
