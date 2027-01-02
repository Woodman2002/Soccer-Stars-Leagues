// One ordinary summer. Passive observations in the temporary test module.
// Replay only a single discussion at a time in disconnected, short-lived
// copies. Never add a candidate to a live desk, force a bid or change a price.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

function observe(code){
 function after(line,body){
  assert.equal(code.split(line).length,2,line);
  code=code.replace(line,line+'\n'+body);
 }
 after(code.match(/const row=module\d+\.partners49\.tip\(w,buyer,pool,seen\);/)[0],
  'if(row)globalThis.trace332.tip(w,buyer,row,seen,offers);');
 after('if(loans.offers.length)tip49=loans.recommend49(buyer,seen);',
  'if(tip49)globalThis.trace332.before(w,buyer,tip49,seen,extra,borrowing);');
 after('if(tip49)consider(tip49.t,tip49.p);',
  'if(tip49)globalThis.trace332.known(w,buyer,tip49);');
 after('function inspect29(group,aim,n,consider,buyer,seen,focus,profile,staff,network){',
  'globalThis.trace332.inspect(buyer,n);');
 after('inspect29(options,Math.max(reference,ambition),borrowing-Number(!!tip49),consider,buyer,seen,focus,profile,staff,network);',
  'if(tip49)globalThis.trace332.after(w,buyer,tip49,seen);');
 after('const bid=discuss(buyer,depth,need,dossier,options,promotion);',
  'if(options?.tip49?.p===dossier.p)globalThis.trace332.call(w,buyer,depth,need,dossier,options,bid,reach);');
 after("const answer=proposal(w,buyer,p,t,2,undefined,'loan');",
  'if(options?.tip49?.p===p)globalThis.trace332.answer(w,buyer,p,answer);');
 after('const first=L.offer27(w,t,buyer,p,share,option,custom,side,review);',
  'if(options?.tip49?.p===p)globalThis.trace332.terms(w,buyer,p,share,option,first);');
 after("buyer.cash-=fee;t.cash+=fee;recordDeal(w,p,t.id,buyer.id,fee,'Huur');",
  'globalThis.trace332.signed(w,buyer,t,p,best);');
 const api='return {offers,recommend49,shortlist,settle};';
 assert.equal(code.split(api).length,2);
 return code.replace(api,'return {offers,recommend49,shortlist,settle,discuss};');
}
const {world_career:C,world_market:M,world_deals:D,world_recruitment:R,world_loans:L}=await engine('world/game-worker.js',null,observe);
const seed=Number(process.argv[2]||717),last=Number(process.argv[3]||26);
assert.ok(Number.isInteger(last)&&last>=0&&last<=26);
const file=(process.env.SSL_SITE||'dist/site')+'/world/game-worker.js';
const [opening,agreementFile]=process.argv.slice(4);
assert.equal(!!opening,!!agreementFile);
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
const build=hash(file);
const w=opening?deserialize(gunzipSync(readFileSync(opening))).w:C.createWorld(null,seed);
if(opening){
 assert.deepEqual([w.seed,w.year,w.day,w.prepared],[seed,2,0,-1]);
 w.partners49=JSON.parse(readFileSync(agreementFile,'utf8'));
 assert.ok(M.partners49.valid(w));
}
const old=w.globe20.transfers?.length||0;
w.exact=true;w.perHalf=20;
assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
assert.equal(Object.keys(w.teams).length,272);
const events=new Map(),key=(g,b,p)=>[g.year,g.day,b.id,p.id].join('/');
const slim=bid=>bid?{share:bid.share,fee:bid.fee,option:bid.option??null,must:!!bid.must28,
 goal:bid.pact.goal,rights:bid.pact.rights,agreed:bid.pact.ok,player:bid.player,
 owner:bid.ownerScore,score:bid.score}:null;
let scan=null,copy;
function compare(w,buyer,depth,need,dossier,options,bid,decision){
 // Only the detached discussion is repeated. The day-specific lead
 // admitted the player already. Neither new contacts nor a second award.
 // The marginal squad score cache is a WeakMap. Recompute entries on
 // demand from the original observations. The choice of calls is fixed.
 const {held,heldPay,choices,delayedPay,school,weeks,heldBids,tip49}=options;
 const input={w,buyer,depth,need:{...need,changes:undefined},dossier,
  options:{held,heldPay,choices,delayedPay,school,weeks,heldBids,tip49}};
 const rerun=partner=>{
  const x=structuredClone(input);
  x.need.changes=new WeakMap();
  if(!partner){
   delete x.w.partners49.pairs[[x.buyer.id,x.dossier.t.id].sort().join('/')];
  }
  assert.equal(M.partners49.mutual49(x.w,x.buyer,x.dossier.t),partner);
  copy={};
  const result=R.withViews14(x.w,()=>slim(D.loanSearch42(x.w).discuss(x.buyer,x.depth,x.need,x.dossier,x.options)));
  return {result,decision:copy};
 };
 const yes=rerun(true),no=rerun(false);
 assert.deepEqual(yes,no);
 assert.deepEqual(yes,{result:slim(bid),decision});
}
globalThis.trace332={
 tip(g,b,{t,p,listed},seen,offers){
  assert.equal(g,w);
  assert.ok(M.partners49.mutual49(g,b,t)&&!seen.has(p.id));
  assert.equal(offers.some(x=>x.p===p),listed);
  assert.ok(!R.known42(g,b,p,t));
  const k=key(g,b,p);
  assert.ok(!events.has(k),k);
  events.set(k,{day:g.day,buyer:b.name,parent:t.name,name:p.name,id:p.id,listed,calls:[]});
 },
 before(g,b,tip,seen,extra,n){
  const row=events.get(key(g,b,tip.p));
  assert.ok(!scan&&row&&n>0&&n<=extra&&!seen.has(tip.p.id));
  Object.assign(row,{extra,n});
  scan={b,row,start:seen.size};
 },
 known(g,b,tip){
  scan.row.knownAfterReview=R.known42(g,b,tip.p,tip.t);
 },
 inspect(b,n){
  if(!scan)return;
  assert.equal(scan.b,b);
  assert.equal(scan.row.n,n+1);
  scan.row.normal=n;
 },
 after(g,b,tip,seen){
  const {row,start}=scan;
  assert.ok(seen.has(tip.p.id)&&row.normal===row.n-1);
  row.actual=seen.size-start;
  assert.ok(row.actual>=1&&row.actual<=row.n);
  scan=null;
 },
 answer(g,b,p,a){
  const decision=g===w?(events.get(key(g,b,p)).decision={}):copy;
  decision.willing=!!a?.willing;
  decision.terms=[];
 },
 terms(g,b,p,share,option,q){
  const decision=g===w?events.get(key(g,b,p)).decision:copy;
  decision.terms.push([share,option,q.ok,q.goal,q.preference,q.ownerValue,q.tenantValue]);
 },
 call(g,b,depth,need,d,options,bid,reach){
  const row=events.get(key(g,b,d.p));
  assert.ok(row&&options.tip49.t===d.t&&options.tip49.buyer===b);
  assert.ok(options.seen.has(d.p.id)&&!options.pledged.has(d.p.id));
  const known=R.known42(g,b,d.p,d.t),result=slim(bid);
  const x={phase:options.discussed?'hercontrole':'gesprek',reach,known,result,willing:row.decision.willing,terms:row.decision.terms.length};
  const decision=row.decision;delete row.decision;
  row.calls.push(x);
  if(!row.listed){
   try{
    compare(g,b,depth,need,d,options,bid,decision);
    x.same=true;
   }catch(e){x.failed=e.message.slice(0,250)}
   console.log(JSON.stringify({kind:'call',row}));
  }
 },
 signed(g,b,t,p,bid){
  const row=events.get(key(g,b,p));
  if(!row)return;
  assert.ok(t.name===row.parent&&b.roster.includes(p)&&p.loan?.owner===t.id);
  row.signed=slim(bid);
  console.log(JSON.stringify({kind:'signed',row}));
 }
};
console.log(JSON.stringify({build,seed,last,year:w.year,opening:opening&&hash(opening),pairs:agreementFile&&hash(agreementFile)}));
function priceCheck(){
 // Read only the same S2 opening. No calendar, search orders or bids.
 // Compare every available unadvertised recommendation on equal terms.
 assert.ok(opening);
 const desk=D.loanSearch42(w),other=structuredClone(w);
 delete other.partners49;
 let pairs=0,quotes=0;
 for(const b of Object.values(w.teams)){
  const tip=desk.recommend49(b,new Set());
  if(!tip||desk.offers.some(x=>x.p===tip.p))continue;
  const {p,t}=tip;
  pairs++;
  const quote=(g,share)=>{
   const club=g.teams[b.id],parent=g.teams[t.id],player=parent.roster.find(a=>a.id===p.id);
   const review=L.review42(g,parent,club,player);
   return {fee:L.loanFee12(g,player,share,false,parent,club,review),
    willing:!!D.proposal(g,club,player,parent,2,undefined,'loan')?.willing,
    pact:L.offer27(g,parent,club,player,share,false,null,0,review)};
  };
  const values=[];
  for(const share of [1,.75,.5,0]){
   const a=quote(w,share);
   assert.deepEqual(a,quote(other,share));
   values.push([share,a.fee,a.willing,a.pact.ok]);
   quotes++;
  }
  console.log(JSON.stringify({name:p.name,buyer:b.name,parent:t.name,values}));
 }
 assert.ok(pairs>0&&quotes===4*pairs);
 assert.ok(w.day===0&&other.day===0&&w.moves===other.moves);
 console.log(JSON.stringify({pairs,quotes}));
}
if(process.argv[6]==='prijs')priceCheck();
else{
 for(const until of [0,6,16,17,26].filter(d=>d<last).concat(last)){
  C.advance(w,{until,stop:false});
  assert.equal(w.day,until+1);
  const rows=[...events.values()],unlisted=rows.filter(x=>!x.listed),contact=unlisted.filter(x=>x.calls.length);
  const deals=unlisted.filter(x=>x.signed),calls=contact.flatMap(x=>x.calls);
  console.log(JSON.stringify({kind:'total',day:w.day,tips:rows.length,unlisted:unlisted.length,
   budgetChecked:rows.filter(x=>x.actual).length,distinct:new Set(unlisted.map(x=>[x.buyer,x.id].join('/'))).size,
   contact:contact.length,stillUnknown:contact.filter(x=>!x.calls[0].known).length,
   bids:contact.filter(x=>x.calls[0].result).length,checks:calls.filter(x=>x.phase==='hercontrole').length,
   same:calls.filter(x=>x.same).length,failed:calls.filter(x=>x.failed).length,
   signed:deals.length,loans:w.globe20.transfers.slice(0,w.globe20.transfers.length-old).filter(m=>m[7]==='Huur').length}));
 }
 assert.ok([...events.values()].every(row=>row.actual&&row.calls.every(x=>!x.failed)),'Controleer zoekbudget en afwijkende kopieën.');
}
