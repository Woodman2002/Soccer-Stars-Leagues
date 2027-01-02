// Uitvoeren vanaf de projectmap. Alleen de gepubliceerde spelcode en de
// bijgevoegde waarnemingen worden gelezen. Er wordt geen wedstrijd gespeeld.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInThisContext} from 'node:vm';
import assert from 'node:assert/strict';

const data=JSON.parse(file(new URL('huurprognose341.json',import.meta.url)));
const site=process.env.SSL_SITE||'dist/site';
const code=file(site+'/world/game-worker.js','utf8');
const sha=createHash('sha256').update(code).digest('hex');
const original=sha===data.source.build;
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} tegenover ${b}`);
const pct=x=>(100*x).toFixed(3).replace('.',',')+'%';
function moduleId(path){
 const first=code.split('// '+path+'.js\nconst ')[1];
 const id=first?.match(/^module\d+/)?.[0];
 assert(id,'Module ontbreekt '+path);
 return id;
}
globalThis.self={};
const {M,L,Q}=runInThisContext(code.replaceAll('import.meta.url',JSON.stringify(import.meta.url))+
 '\n;({M:'+moduleId('world/recruitment')+',L:'+moduleId('world/loans')+',Q:'+moduleId('core/players')+'})');
console.log('Rekenkern',sha);

// In een reeds gestelde vraag komt het antwoord via dezelfde reply49 als bij
// een nieuw verzoek. Test de publieke route zonder de dag opnieuw te draaien.
function decision(row,fresh=false){
 const {id,pid,reply,agreement,finalSquad}=row;
 const w=structuredClone(row.world56),t=w.teams[id],p=t.roster.find(x=>x.id===pid);
 if(finalSquad){
  // Géén volledige dag-140-opslag. Alleen de acht feitelijke spelers, met
  // het bekende profiel van dag 56, naast de werkelijk gemeten fitheid.
  const final=new Map(finalSquad.map(x=>[x.id,x]));
  t.roster=t.roster.filter(x=>final.has(x.id));
  assert.equal(t.roster.length,final.size);
  for(const x of t.roster){
   const f=final.get(x.id);
   assert.equal(Q.overall(x),f.rating);
   if(fresh)x.fit=f.fit;
  }
  w.day=reply.day;
  const r=p.usage14.rows.find(a=>a[1]===id&&a[2]==='*');
  r[7]=reply.q.minutes;r[8]=reply.q.available;
  p.loan.pact27=structuredClone(reply.a);
 }
 const q=L.progress27(w,t,p);
 close(q.minutes,reply.q.minutes);close(q.available,reply.q.available);
 const before=JSON.stringify(t);
 const route=M.minutes42(w,t,p,undefined,'now');
 assert.equal(JSON.stringify(t),before);
 assert.equal(route.games,row.route.route.games);
 const {minutes,available}=route.official49??route;
 const estimate=minutes/(90*available);
 assert(L.talk27(w,t,p,1,'request'));
 const a=p.loan.pact27;
 if(a.pledge)assert.deepEqual(a.pledge,agreement.pledge);
 const tag=!finalSquad?'dag 56':fresh?'vergelijking bij aftrap':'vergelijking met eerdere vermoeidheid';
 console.log(t.name,tag,pct(estimate),a.log.at(-1)[2]);
 return {estimate,promised:!!a.pledge,t,p};
}

// De verdeelfunctie telt vijf volledige plaatsen. Bij een vaste inzet h van
// Morales is het aandeel van elke concurrent monotoon in de spreiding. Neem
// voor elke concurrent het kleinste eindpunt per deelinterval. Komt de som
// dan al boven vijf, dan moet Morales in dat hele interval minder krijgen.
function ceiling({t,p},reply){
 assert(t.roster.every(x=>x.fit===100));
 assert.equal(Q.overall({...p,aim:p.aim+1}),Q.overall(p)+1);
 const limit=Math.max(reply.q.share,.65*Math.max(reply.goal/100,reply.target)-
  (.25*reply.tenant.relations-.32*reply.tenant.now+.2*reply.trust));
 let ceiling=0;
 for(const wanted of ['power','aim','mass','stamina']){
  const rows=M.allocation42({...t,policy21:{...t.policy21,wanted}},t.roster,0,.5);
  close(rows.reduce((s,x)=>s+x.share,0),5);
  const own=rows.find(x=>x.p===p);
  const share=(width,h,x)=>1/(1+(1-h)/h*Math.exp((own.score-x.score)/width));
  for(const x of rows)close(share(.75,own.share,x),x.share);
  for(let i=0;i<100;i++){
   const a=.5+.005*i,b=a+.005;
   let lo=0,hi=1;
   for(let j=0;j<40;j++){
    const h=(lo+hi)/2;
    const min=rows.reduce((s,x)=>s+Math.min(share(a,h,x),share(b,h,x)),0);
    if(min>5)hi=h;else lo=h;
   }
   ceiling=Math.max(ceiling,hi);
  }
 }
 assert(ceiling<limit);
 console.log('Coventry bij volledig herstel, bovengrens',pct(ceiling),'vereist meer dan',pct(limit));
}

// Onafhankelijke toewijzing van de vijf posities. Het zesde bit geeft aan
// of de onderzochte speler in de opstelling zit. De marge is het verschil
// tussen de beste opstelling met hem en de beste zonder hem.
function advantage(scores,pid,first){
 const best=new Float64Array(64).fill(-Infinity);
 best[0]=0;
 for(const [id,values] of scores)for(let mask=62;mask>=0;mask--){
  if(!Number.isFinite(best[mask]))continue;
  for(let i=0;i<5;i++){
   if(mask&(1<<i))continue;
   const dest=mask|(1<<i)|(id===pid?32:0);
   best[dest]=Math.max(best[dest],best[mask]+values[i]);
  }
 }
 assert.equal(new Set(first).size,5);
 const played=first.reduce((sum,id,i)=>sum+scores.find(([p])=>p===id)[1][i],0);
 close(played,Math.max(best[31],best[63]));
 return best[63]-best[31];
}
function selection({pid,reply,agreement:a,matches}){
 const [before,base,goal]=a.pledge;
 let minutes=0,available=0,observed=0,shift=0;
 for(const g of matches){
  if(g.scores){
   const {agreement,social,stubborn,intent}=g.rotation;
   const initial=a.goal/100;
   const share=available?minutes/available:null;
   const gap=available?Math.max(0,initial-share):0;
   const after=g.day>reply.day;
   const follow=after&&available>base?(minutes-before)/(available-base):null;
   const target=after?Math.max(initial,goal/100):initial;
   const shortage=Math.max(0,target-(follow??share??target));
   const weight=social/100*(1-stubborn/100)*5;
   close(agreement,(shortage+(g.day>a.log[0][0] ? .5*gap : 0))*weight);
   const margin=advantage(g.scores,pid,g.first);
   const factor=1.18-.48*g.importance;
   const old=margin-(shortage-gap)*weight*factor;
   assert.equal(g.start,margin>0);
   assert.equal(g.first.includes(pid),g.start);
   observed++;
   if((old>0)!==g.start)shift++;
   if(['f989','f2111','f166'].includes(g.id)){
    console.log(g.id,'marge',margin.toFixed(4),'zonder vervolg',old.toFixed(4),
     'zonder clubfactor',(margin-agreement*factor).toFixed(4),'zonder persoonlijke intentie',(margin-intent*factor).toFixed(4));
   }
  }
  minutes+=g.minutes;available+=90;
  if(available===base)close(minutes,before);
 }
 assert.equal(available,a.seen);
 console.log(reply.name,observed,'opstellingen geverifieerd, andere keuze zonder vervolg',shift,
  'werkelijke inzet na antwoord',pct((minutes-before)/(available-base)));
}

for(const row of data.cases){
 const {reply:r,agreement:a}=row;
 close(r.future,row.route.route.share);
 assert(r.future>r.q.share&&r.willing>.65*Math.max(r.target,r.goal/100));
 close(r.future+r.tenant.relations*.25+r.trust*.2-r.tenant.now*.32,r.willing);
 assert.deepEqual([r.q.minutes,r.q.available,r.goal],a.pledge);
 console.log('Vastgelegd op dag',r.day,r.name,pct(r.future),'toezegging',r.goal+'%');
 const result=decision(row);
 if(row.finalSquad){
  const fresh=decision(row,true);
  ceiling(fresh,r);
  assert(!fresh.promised);
  if(original)assert(result.promised);
  else{close(result.estimate,fresh.estimate);assert(!result.promised)}
 }else{
  assert(result.promised);
  if(original)close(result.estimate,r.future);
  else assert(Math.abs(result.estimate-.7102939)<1e-7);
 }
 selection(row);
}

// Deze vaste meetparen zijn géén nieuwe simulatie met een andere afloop.
// Kolommen zijn speler, oude prognose, nieuwe prognose en later aandeel.
const cohort=data.day56;
assert.equal(new Set(cohort.map(r=>r[0])).size,93);
assert(cohort.every(r=>r.slice(1).every(x=>x>=0&&x<=1+Number.EPSILON)));
const error=i=>cohort.reduce((sum,r)=>sum+Math.abs(r[i]-r[3]),0)/cohort.length;
const changed=cohort.filter(r=>Math.abs(r[1]-r[2])>.05).length;
console.log('Dag 56, vastgelegde prognoses, gemiddelde absolute afwijking in procentpunten',
 (100*error(1)).toFixed(3),(100*error(2)).toFixed(3),'verandering boven vijf punten',changed);
