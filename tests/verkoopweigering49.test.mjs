import assert from 'node:assert/strict';
import test from 'node:test';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const prefs=new Map();
globalThis.localStorage={getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)};
const {ui_career:page,ui_saves:S,world_career:C,world_deals:D,world_prices:P,ui_market_filters:F}=
 await engine('ui/game.js','ui/team-picker.js',src=>
  src.replace('return {careerAction,getW,','return {read49(world,query,filter){w=world;marketText=query;marketFilter=filter;return transfer()},careerAction,getW,'));
const sample=C.createWorld('c0',23901);

for(const [mode,skills] of [['compact',false],['kaart',true]]){
test('VID-12-02 · betaalbare speler, geen koopbod welkom, huur blijft bespreekbaar · '+mode,()=>{
 const w=structuredClone(sample),buyer=w.teams.c0,seller=w.teams.c5;
 assert.ok(S.change(w.id,{skills}));
 const p=seller.roster.find(a=>a.id==='pscroii-0');
 assert.equal(p.name,'Manuel Pérez');
 assert.equal(F.marketQuote(w,seller.id,p,false).safe,true);
 assert.equal(D.sellerOpen11(w,seller,p,buyer),false);
 const row=filter=>{
  const html=page.read49(w,p.name,filter),start=html.indexOf('data-act="bid:c5:'+p.id+'"');
  assert.notEqual(start,-1);
  return html.slice(start,html.indexOf('</button>',start));
 };
 const label=/Club wil nu geen koopbod/;
 for(const filter of ['all','buy','budget']){
  const card=row(filter);
  assert.match(card,label);
  // The compact list omits the repeated explanation when there is no
  // public asking price. Neither view may substitute a private amount.
  if(skills)assert.match(card,/Geen openbare vraagprijs/);
  else assert.match(card,/class="numbers346"/);
  assert.doesNotMatch(card,/€|Vraagprijs |Tegenbod |Weekloon/);
  assert.doesNotMatch(card,/Te koop/);
 }
 // The owner accepts enquiries. Only an advertised loan has public terms.
 assert.equal(D.loanSearch42(w).offers.some(x=>x.p.id===p.id),false);
 const quote=F.marketQuote(w,seller.id,p,true);
 assert.deepEqual([quote.fee,quote.cost,quote.weekly],[null,null,null]);
 const rental=row('loan');
 assert.match(rental,/Huur navragen/);
 assert.doesNotMatch(rental,/Huursom|Weekloon/);
 assert.doesNotMatch(rental,label);
 p.exit20=6000;
 assert.equal(D.sellerOpen11(w,seller,p,buyer),true);
 assert.doesNotMatch(row('buy'),label);
});

test('VID-12-02 · alleen zichtbare kaarten controleren, geen privéprijs opvragen · '+mode,()=>{
 const w=structuredClone(sample),seen=[];
 assert.ok(S.change(w.id,{skills}));
 const original=D.sellerOpen11,prices=['openingAsk49','terms28','acceptance28'];
 const old=prices.map(k=>P[k]);
 try{
  D.sellerOpen11=(world,t,p,club)=>{
   assert.equal(club,w.teams.c0);
   seen.push(p.id);
   return original(world,t,p,club);
  };
  for(const key of prices)P[key]=()=>assert.fail('Privéprijs via '+key);
  const html=page.read49(w,'','buy');
  const ids=[...html.matchAll(/data-act="bid:([^:"]+):([^"]+)"/g)].map(m=>m[2]);
  assert.equal(ids.length,6);
  assert.ok(seen.length>0&&seen.length<=6);
  assert.ok(seen.every(id=>ids.includes(id)));
  // The profile does not disclose the seller's position when the
  // buyer is already barred from entering talks.
  seen.length=0;
  w.teams.c0.watch11={...w.teams.c0.watch11,ban:true};
  const blocked=page.read49(w,'Manuel Pérez','buy');
  assert.match(blocked,/data-act="bid:c5:pscroii-0"/);
  assert.doesNotMatch(blocked,/Club wil nu geen koopbod/);
  assert.deepEqual(seen,[]);
 }finally{
  D.sellerOpen11=original;
  prices.forEach((k,i)=>P[k]=old[i]);
 }
});
}
