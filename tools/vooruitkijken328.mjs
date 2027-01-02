// H-F06. Lees de werkelijke zoeklijst en de afweging vóór verzending.
// Alleen in de afzonderlijke tegenproef mag nummer twee als eerste aan bod komen.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync as file,createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack,createGunzip} from 'node:zlib';
const [run,site,mode]=process.argv.slice(2);
const c='c28',hart='p1qmecga-3',silva='p8o4raw-7',reo='p8y4czv-6',pedro='pfsnfno-0';
if(run==='signalen'){
 const log=createInterface({input:createReadStream(site+'/season-4-events.jsonl.gz').pipe(createGunzip())});
 for await(const line of log){
  if(!line.startsWith('{"year":4,')||!line.slice(0,95).includes('"club":"c28"'))continue;
  const q=JSON.parse(line);
  if(q.day<0||q.day>154)continue;
  if(q.player===pedro||q.event==='retention'&&q.day===140||
    [reo,silva,hart,'px4qkcp-5','p1vvi7ls-8'].includes(q.player))console.log(line);
 }
 process.exitCode=0;
}else if(run==='controle'){
 check(site||'docs/meting-3.0/duur327/vooruitkijken');
}else{
const variants=['121','153','154','tweede','kaal'];
assert(variants.includes(mode));
const old=mode==='121',observer=mode!=='kaal';
const from=mode==='154'?154:153;
const hash=x=>createHash('sha256').update(x).digest('hex');
const state=w=>hash(JSON.stringify(w));
const euro=n=>n==null?null:Math.round(n*1000);
const src=file(site+'/world/game-worker.js','utf8');
const builds=['99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510',
              'f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b'];
const history=JSON.parse(file('docs/meting-3.0/venlo40/dagen.jsonl','utf8').split('\n')[0]);
assert.deepEqual([history.soort,history.motor,history.vanaf,history.build],['markt','121',153,builds[0]]);
assert.equal(hash(src),builds[+!old]);
const out={route:mode,build:hash(src),bron:history.herkomst[from-153],ochtenden:[],markt:[],lijsten:[],weigering:[]};
async function engine(){
 globalThis.self={};
 let code=src;
 function watch(target,extra){
  if(!observer)return;
  assert.equal(code.split(target).length,2,target);
  code=code.replace(target,extra+target);
 }
 watch('if(!searchNow&&!prepare&&!calls)return;',
       'if(buyer.id==="c28")globalThis.zoek328(w.day,watch,searchNow,prepare,calls);');
 watch('return {score:sport-penalty,sport,penalty,',
       'if(t.id==="c28"&&sport>penalty)globalThis.punten328(w,p,offer,plan,{sport,penalty,free,exposed,uncovered,cost,held,futurePay,'+
       'kalender:timing?.penalty??0,ruimte:(Math.max(0,sport)*pressure+'+(old?'0':'overlap')+')/(1+pressure),'+
       'beslag:tied*retention*(policy.finance+risk),krapte:squeeze*(policy.insight+caution),'+
       'saldo:strain*risk,rol:policy.insight*(conflict*(3+policy.ambition)+blocked*policy.youth)});');
 watch('const refused=[],proposals20=matchOffers9(w,desks20,refused);','globalThis.besluit328(w,desks20);');
 if(!old)watch('return {rows,free,reserved,due,years,nextWeekly49,owner,warning,hard,late49,bridge44,',
     'if(t.id==="c28"&&blocked&&p?.id==="p1qmecga-3")globalThis.nee328(w,terms,blocked,rows);');
 const list=JSON.parse(file(site+'/../../src/bundles.json'))['world/game-worker.js'];
 const name=s=>{const i=list.indexOf('world/'+s+'.js');assert(i>=0);return 'module'+i+' as '+s};
 assert.equal((src.match(/^const module\d+=/gm)||[]).length,list.length);
 code+='\nexport {'+['career','deals','finance','market'].map(name).join(',')+'}';
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
}
async function inspect(){
 const {career:C,deals:D,finance:F,market:M}=await engine();
 const {build,w}=deserialize(unpack(file(run+'/voor-'+from+'.v8.gz')));
 assert.deepEqual([build,w.seed,w.year,w.day,w.perHalf,w.exact,!!w.unemployed20,state(w)],
                  [builds[0],23901,4,from,20,true,true,out.bron]);
 const t=w.teams[c],grades=new Map();
 assert.equal(t.name,'VVV-Venlo');
 assert.deepEqual(w.summer42.filter(q=>q.to===c).map(q=>q.id),[pedro]);
 assert(!D.controls42(w,t));
 const pay=q=>({week:euro(q.weekly),teken:euro(q.fee),jaren:q.years,rol:D.roles17[q.role]});
 const next=rows=>{
  const r=rows.find(x=>x.year===5);
  return {omzet:euro(r.income),loon:euro(r.payroll),vast:euro(r.fixed),termijnen:euro(r.instalments),
    opening:euro(r.dayOne44),saldo:euro(r.cash),tegen:euro(r.downside)};
 };
 globalThis.zoek328=(dag,bewaken,zoeken,vooruit,calls)=>
  out.markt.push({dag,bewaken,zoeken,vooruit,oproepen:(calls||[]).map(p=>p.id)});
 globalThis.nee328=(w,terms,reden,rows)=>{
  const r={dag:w.day,reden,week:euro(terms.weekly),teken:euro(terms.fee),S5:next(rows)};
  if(JSON.stringify(r)!==JSON.stringify(out.weigering.at(-1)))out.weigering.push(r);
 };
 globalThis.punten328=(w,p,offer,plan,g)=>{
  const {sport,penalty,free,exposed,uncovered,cost,held,futurePay,...aftrek}=g;
  assert(plan.ok);
  assert(Math.abs(Object.values(aftrek).reduce((a,b)=>a+b,0)-penalty)<1e-8);
  grades.set(w.day+'/'+p.id+'/'+(sport-penalty),{
   sport,aftrek,totaal:penalty,openTeken:euro(held),openZomerloon:euro(futurePay),
   ruimte:euro(free),blootgesteld:euro(exposed),loonBovenMiddelen:euro(uncovered),contract:euro(cost),
   salarisweken:plan.years*52,S4:euro(plan.rows[0].cash),S5:next(plan.rows),waarschuwing:plan.warning
  });
 };
 globalThis.besluit328=(w,desks)=>{
  for(const {buyer,choices} of desks)if(buyer===t){
   const lijst=choices.map(x=>{
    const meting=grades.get(w.day+'/'+x.p.id+'/'+x.fit);
    assert(meting,x.p.name);
    return {naam:x.p.name,id:x.p.id,van:x.seller?.name||'vrij',zomer:!!x.pre42,...pay(x.deal),score:x.fit,...meting};
   });
   assert(lijst.every((x,i)=>x.score>0&&(!i||x.score<=lijst[i-1].score)));
   if(mode==='tweede'&&w.day===154){
    assert.deepEqual(lijst.map(x=>x.id),[hart,silva,reo]);
    [choices[0],choices[1]]=[choices[1],choices[0]];
   }
   out.lijsten.push({dag:w.day,lijst,eerst:choices[0].p.id});
  }
 };
 function morning(){
  const o={dag:w.day,kas:euro(t.cash),vergoeding:euro(t.flows.fees),selectie:t.roster.length,
   nieuw:t.roster.filter(p=>[hart,silva,reo].includes(p.id)).map(p=>[p.id,euro(p.week17),p.contract]),
   getekend:w.summer42.filter(x=>x.to===c).map(x=>[x.id,x.day,euro(x.weekly),euro(x.signing),x.years]),
   open:[...w.preBids42.filter(x=>x.to===c).map(x=>[x.id,x.due,euro(x.weekly),euro(x.sign)]),
     ...w.tenders28.filter(x=>x.buyer===c).map(x=>[x.id,x.due,euro(x.deal.weekly),euro(x.deal.fee)])]};
  if(old||w.day<=154||w.day===157)o.stand=state(w);
  if(old)assert.equal(o.stand,history.herkomst[w.day-153]);
  out.ochtenden.push(o);
 }
 if(observer){
  const b=F.wagePlan10(w,t);
  out.vooraf={ramingS5:euro(b.next),aflopend:t.roster.filter(p=>!p.loan&&p.contract===1).map(p=>p.name),
    gehuurd:t.roster.filter(p=>p.loan).map(p=>p.name),hartmannVrij:w.free.some(p=>p.id===hart)};
  if(from===153){
   // Zelfde vroege aanbod als in de echte reeks. Een controle van ontvankelijkheid
   // wijzigt geen aanvraag en maakt de andere offerte niet bekend aan de koper.
   const q=history.dossier.find(x=>x.stap==='indiening'&&x.dag===153&&x.club===c&&x.id===reo);
   const seller=w.teams[q.van],p=seller.roster.find(a=>a.id===q.id);
   const check=M.preCheck42(w,t,seller,p,{sign:q.teken/1000,weekly:q.week/1000,years:q.jaren,role:q.rol});
   out.vooraf.vroeg=check.deal?pay(check.deal):check.reason;
   const d=w.preBids42.find(x=>x.id===reo&&x.to==='c98');
   out.vooraf.dresden=M.preCheck42(w,w.teams[d.to],seller,p,d).reason||'geldig';
  }
  assert.equal(state(w),out.bron);
 }
 morning();
 while(w.day<=(old?154:156)){
  const day=w.day;
  C.advance(w,{until:day,stop:false});
  assert.equal(w.day,day+1);
  morning();
 }
 assert(w.fixtures.every(f=>!f.sc||!f.quick13));
 if(!old&&observer&&from===153)assert.deepEqual(out.lijsten.find(r=>r.dag===154).lijst.map(x=>x.id),[hart,silva,reo]);
 console.log(JSON.stringify(out));
}
await inspect().catch(e=>{console.error(e.message,e.stack.split('\n').slice(0,6).map(x=>x.slice(0,95)));process.exit(1)});
}

// Controle van het dossier zonder lokale spelkopieën of nieuwe simulatiedagen.
function check(folder){
 const load=name=>JSON.parse(file(folder+'/'+name+'.json'));
 const [oud,nu,ander,later,kaal]=['121','153','tweede','154','kaal'].map(load);
 const signalen=file(folder+'/signalen.jsonl','utf8').trim().split('\n').map(s=>JSON.parse(s));
 const historie=JSON.parse(file('docs/meting-3.0/venlo40/dagen.jsonl','utf8').split('\n')[0]);
 assert.deepEqual(oud.ochtenden.map(o=>o.stand),historie.herkomst);
 assert.equal(oud.build,historie.build);
 assert.deepEqual(signalen.filter(x=>x.event==='pre-offer').map(x=>[x.day,x.player]),[[92,pedro],[153,reo],[154,silva]]);
 assert.deepEqual(signalen.filter(x=>x.event==='retention'&&!x.retain&&!x.shortage&&x.day===140).length,3);
 const prijs=signalen.find(x=>x.event==='fee-opening'&&x.player===pedro);
 assert.deepEqual([prijs.day,prijs.ask,prijs.limit,prijs.openingFee],[8,498,329,228]);
 assert.deepEqual(kaal.ochtenden,nu.ochtenden);
 assert.deepEqual(ander.ochtenden.slice(0,2),nu.ochtenden.slice(0,2));
 assert.deepEqual(ander.vooraf,nu.vooraf);
 assert.deepEqual(ander.markt.slice(0,2),nu.markt.slice(0,2));
 assert.deepEqual(ander.lijsten[0].lijst,nu.lijsten[0].lijst);
 assert.deepEqual(oud.markt[0].oproepen,[reo]);
 assert.deepEqual(nu.markt[0].oproepen,[]);
 assert.deepEqual(oud.vooraf.vroeg,nu.vooraf.vroeg);
 assert.equal(oud.vooraf.dresden,'geldig');
 assert.match(nu.vooraf.dresden,/reserve.*5/);
 assert.equal(later.bron,oud.ochtenden[1].stand);
 assert.deepEqual(later.ochtenden[0].open,oud.ochtenden[1].open);
 for(const x of [nu,ander,later,kaal]){
  assert.equal(x.build,'f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b');
  const [a,b,d]=x.ochtenden.slice(-3);
  assert.deepEqual([a.dag,b.dag,d.dag,a.kas-b.kas,a.vergoeding-b.vergoeding],[155,156,157,5372,0]);
  assert.equal(528139-d.kas,d.vergoeding-39000+5372);
  assert.deepEqual(d.open,[]);
 }
 const list=x=>x.lijsten.find(r=>r.dag===154);
 const ids=x=>list(x).lijst.map(q=>q.id);
 assert.deepEqual(ids(oud),[silva,'px4qkcp-5',hart,'p1vvi7ls-8']);
 assert.deepEqual(ids(nu),[hart,silva,reo]);
 assert.deepEqual(ids(later),[hart,silva]);
 assert.deepEqual([oud,nu,ander,later].map(x=>list(x).eerst),[silva,hart,silva,hart]);
 for(const x of [oud,nu,later]){
  for(const [i,p] of list(x).lijst.entries()){
   assert(Math.abs(p.sport-p.totaal-p.score)<1e-8);
   assert(Math.abs(Object.values(p.aftrek).reduce((a,b)=>a+b,0)-p.totaal)<1e-8);
   assert(p.score>0&&(!i||list(x).lijst[i-1].score>p.score));
   assert.deepEqual([p.openTeken,p.openZomerloon,p.ruimte],x===nu?[0,0,516072]:[20000,1655,496072]);
   const y=p.S5;
   assert.equal(y.omzet,x===oud?746624:592683);
   assert.equal(p.S4+y.omzet-y.loon-y.vast-y.termijnen,y.saldo);
  }
 }
 const [h,s]=list(nu).lijst;
 assert(s.sport>h.sport&&s.score<h.score);
 assert.equal(h.S5.saldo-s.S5.saldo,30833);
 assert.equal(s.S5.loon-h.S5.loon,52*(s.week-h.week));
 assert.equal(oud.ochtenden.at(-1).kas,486139);
 assert.deepEqual(oud.ochtenden.at(-1).getekend.slice(1),[[reo,154,1655,20000,4],[silva,154,1828,22000,3]]);
 assert.deepEqual(nu.ochtenden.at(-1).nieuw,[[hart,h.week,h.jaren]]);
 assert.deepEqual(ander.ochtenden.at(-1).getekend.slice(1),[[silva,154,s.week,s.teken,s.jaren]]);
 assert.deepEqual(later.ochtenden.at(-1).getekend.slice(1),[[reo,154,1655,20000,4]]);
 assert.deepEqual(later.ochtenden.at(-1).nieuw,[]);
 assert.deepEqual([nu,ander,later].map(x=>x.ochtenden.at(-1).kas),[508767,500767,502767]);
 assert.deepEqual(later.weigering.map(q=>q.dag),[155,156]);
 const refusal=later.weigering.at(-1);
 assert.match(refusal.reden,/reserve.*5/);
 assert.deepEqual([refusal.week,refusal.teken,refusal.S5.saldo],[h.week,h.teken,183447]);
 console.log('VVV S4 · historische lijst, drie beslisroutes, ontvangst, kas en controle zonder meetpunten akkoord');
}
