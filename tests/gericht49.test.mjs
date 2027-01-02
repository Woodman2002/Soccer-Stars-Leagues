import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_incoming:I,
 world_listings:L,world_abroad:B,core_random:X}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const base=C.createWorld('c0',23901);
function sample(){
 const w=structuredClone(base),{c0:s,c1:t,c2:u}=w.teams,p=s.roster.at(-1);
 return {w,s,t,u,p};
}
test('Eén ontvanger ziet de besloten vraagprijs, publicatie en intrekken blijven verschillende keuzes',()=>{
 const {w,s,t,u,p}=sample();
 assert.ok(L.putOnMarket(w,p.id,110,t.id));
 assert.equal(P.publicAsk42(w,s,p),undefined);
 assert.equal(P.publicAsk42(w,s,p,t),110);
 assert.equal(P.publicAsk42(w,s,p,u),undefined);
 assert.ok(!P.leads42(w,s).some(x=>x.p===p&&x.listed));
 assert.deepEqual(R.responses42(w).get(t.id),[p]);
 assert.ok(!R.responses42(w).has(u.id));
 assert.equal(L.saleListings(w)[0].listing.target49,t.id);
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 assert.equal(L.withdraw49(w,p.id),true);
 assert.equal(R.responses42(w).size,0);
 assert.equal(P.publicAsk42(w,s,p,t),undefined);
 assert.ok(L.putOnMarket(w,p.id,0,t.id));
 assert.equal(P.publicAsk42(w,s,p,t),0);
 assert.ok(L.putOnMarket(w,p.id,450));
 assert.equal(R.responses42(w).size,0);
 assert.equal(P.publicAsk42(w,s,p),450);
 assert.equal(P.publicAsk42(w,s,p,u),450);
});
test('Geen eigen, onbekende of onbevoegde bestemming. Gedane verzoeken blijven onveranderd bij een ongeldige invoer',()=>{
 const {w,s,t,u,p}=sample();
 for(const target of [s.id,'bestaatniet','__proto__',null,42,{}])assert.equal(L.putOnMarket(w,p.id,20,target),false);
 assert.ok(!L.putOnMarket(w,p.id,Number.MAX_SAFE_INTEGER));
 assert.ok(!L.putOnMarket(w,'onbekend',20,t.id));
 assert.ok(L.putOnMarket(w,p.id,20,u.id));
 const saved=structuredClone(w.saleListings);
 t.insolvent22=true;
 assert.ok(!L.putOnMarket(w,p.id,21,t.id));
 w.unemployed20=true;
 assert.ok(!L.putOnMarket(w,p.id,120,u.id));
 assert.ok(!L.withdraw49(w,p.id));
 assert.deepEqual(w.saleListings,saved);
 assert.equal(R.responses42(w).size,0);
});
test('Buitenlandse werkgevers en binnenlandse clubs ontvangen aparte aanvragen, ook na gesloten periode',()=>{
 const {w,s,t,p}=sample(),foreign=B.schools42(w)[0];
 w.day=27;
 assert.ok(L.putOnMarket(w,p.id,35,foreign.id));
 assert.equal(R.responses42(w,true).size,0);
 w.day=164;
 assert.ok(!R.responses42(w).has(t.id));
 assert.deepEqual(R.responses42(w,true).get(foreign.id),[p]);
 assert.equal(P.publicAsk42(w,s,p,foreign),35);
 assert.equal(P.publicAsk42(w,s,p,t),undefined);
 w.year++;
 assert.equal(R.responses42(w,true).size,0);
 assert.equal(P.publicAsk42(w,s,p,foreign),undefined);
});
test('Het benaderen van een club zonder middelen levert geen automatische verkoop of herhaalde oproepen op',()=>{
 const {w,s,t,p}=sample();
 t.cash=0;
 assert.ok(L.putOnMarket(w,p.id,100000000,t.id));
 const players=s.roster.map(x=>x.id);
 R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 assert.deepEqual(s.roster.map(x=>x.id),players);
 assert.ok(!I.both42(w).some(o=>o.id===p.id&&o.buyer===t.id));
 assert.equal(w.saleListings[p.id].answered49,w.day);
 assert.ok(!R.responses42(w).get(t.id)?.includes(p));
 assert.equal(P.publicAsk42(w,s,p),undefined);
});
test('PSV biedt Lars Brouwer alleen bij AZ aan. Onderbieden, vrijwillig goedkoop verkopen en weigeren bij geldnood',()=>{
 const {w,s}=sample(),p=s.roster.find(x=>x.id==='p11sdxwd-0'),az=w.teams.c3;
 assert.equal(az.name,'AZ');
 assert.ok(L.putOnMarket(w,p.id,80,az.id));
 const priceCheck=P.openingFee42,observed=[];
 try{
  P.openingFee42=(...a)=>{
   if(a[1]===az&&a[2]===p)observed.push({otherBid:a[8],ask:a[6]});
   return priceCheck(...a);
  };
  R.recruitBetweenSeasons(w,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
 }finally{P.openingFee42=priceCheck}
 assert.deepEqual(observed,[{otherBid:false,ask:80}],'Een aanbod door de verkoper is geen concurrerend bod');
 assert.ok(I.focus28(w,p.id,az.id));
 const price=w.incoming.price;
 assert.ok(price>0&&price<80);
 assert.equal(w.saleListings[p.id].answered49,w.day);
 assert.ok(S.validWorld(w));
 const decline=JSON.parse(JSON.stringify(w));
 const debtor=decline.teams.c0;
 debtor.cash=-price;
 assert.ok(I.decline42(decline));
 decline.incoming=null;
 I.reviewInterest(decline);
 assert.ok(debtor.roster.some(x=>x.id===p.id));
 assert.equal(debtor.cash,-price);
 assert.equal(decline.incoming?.id===p.id&&decline.incoming.buyer===az.id,false);
 const lost=structuredClone(w);
 lost.teams.c3.cash=-1;
 assert.ok(!I.acceptInterest(lost));
 assert.ok(lost.teams.c0.roster.some(x=>x.id===p.id));
 const cash=s.cash;
 assert.ok(I.acceptInterest(w));
 assert.ok(!s.roster.some(x=>x.id===p.id));
 assert.equal(az.roster.filter(x=>x.id===p.id).length,1);
 assert.equal(w.saleListings[p.id],undefined);
 assert.ok(s.cash>cash&&s.cash<=cash+price+.001);
 assert.ok(!I.acceptInterest(w));
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 console.log('PSV naar AZ',p.name,'gevraagd 80, bod',price,'netto',s.cash-cash);
});
test('Een toezegging over de openbare transferlijst is pas nagekomen als alle clubs kunnen bieden',()=>{
 const {w,s,t,p}=sample();
 p.mood17.request='Transfer';
 assert.ok(D.relations21.pact(w,s,p,'sale'));
 assert.ok(L.putOnMarket(w,p.id,110,t.id));
 assert.equal(p.mood17.promise20?.kind,'sale');
 assert.notEqual(p.rel21.review?.kept,true);
 assert.ok(L.putOnMarket(w,p.id,110));
 assert.ok(!p.mood17.promise20);
 assert.equal(p.rel21.review.kept,true);
});
test('Een import met een ongeldige ontvanger, prijs of ontvangstdatum maakt de vraagprijs nooit stilzwijgend openbaar',()=>{
 const {w,s,t,p}=sample();
 assert.ok(L.putOnMarket(w,p.id,100,t.id));
 for(const changed of [{target49:null},{target49:''},{target49:999},{target49:s.id},{target49:'onbekend'},
   {day:-1},{answered49:w.day+1},{ask:400.5},{ask:-1},{owner:t.id}]){
  const copy=JSON.parse(JSON.stringify(w));
  Object.assign(copy.saleListings[p.id],changed);
  assert.equal(S.validWorld(copy),false,JSON.stringify(changed));
 }
});
test('Een echt concurrerend bod en een eigen uitnodiging voor dezelfde speler tellen samen als één contact',()=>{
 const {w,s,t}=sample(),u=w.teams.c3,p=s.roster.find(x=>x.id==='p11sdxwd-0');
 const fee=80;
 p.terms20=D.options20(w,s,p,{buyout:true,releasePrice28:fee});
 const deal=D.aiDeal(w,u,p,s,fee);
 assert.ok(deal);
 assert.ok(L.putOnMarket(w,p.id,fee,t.id));
 P.follow28(w,t,p,R.plans14(w,t),2);
 assert.ok(M.hold28(w,u,{p,seller:s,fee,deal},true));
 const other=new Map();
 assert.deepEqual(R.responses42(w,false,other).get(t.id),[p]);
 assert.ok(other.get(t.id)?.has(p));
 u.cash=-100;
 const no=new Map();
 assert.deepEqual(R.responses42(w,false,no).get(t.id),[p]);
 assert.ok(!no.get(t.id)?.has(p));
});

test('Zonder vraagprijs, gratis vertrek en persoonlijk aanbod blijven drie aparte keuzes',()=>{
 const {w,s,t,u,p}=sample(),cash=s.cash;
 assert.ok(L.invite49(w,p.id));
 assert.ok(P.position(w,s,p).listed);
 assert.equal(P.publicAsk42(w,s,p),undefined);
 assert.equal(L.saleListings(w).find(x=>x.player.id===p.id).listing.ask,null);
 const copy=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(copy));
 const back=copy.teams[s.id].roster.find(x=>x.id===p.id);
 copy.day++;
 assert.ok(L.invite49(copy,back.id));
 assert.equal(D.listingAge43(copy,copy.teams[s.id],back),1);
 assert.ok(!L.putOnMarket(copy,back.id,-1));
 assert.equal(back.available20,copy.year);
 assert.ok(L.putOnMarket(copy,back.id,0));
 assert.equal(P.publicAsk42(copy,copy.teams[s.id],back),0);
 assert.equal(back.available20,undefined);
 assert.ok(L.invite49(copy,back.id));
 assert.equal(P.publicAsk42(copy,copy.teams[s.id],back),undefined);
 assert.ok(L.putOnMarket(copy,back.id,50,t.id));
 assert.equal(P.publicAsk42(copy,copy.teams[s.id],back,copy.teams[t.id]),50);
 assert.equal(P.publicAsk42(copy,copy.teams[s.id],back,copy.teams[u.id]),undefined);
 assert.equal(back.available20,undefined);
 assert.equal(back.recovery43,undefined);
 assert.equal(P.position(copy,copy.teams[s.id],back).listed,false);
 assert.equal(s.cash,cash);
 assert.equal(copy.teams[s.id].cash,cash);
});

test('De eigenaar en trainer beheren dezelfde beschikbaarheid, alleen met zeggenschap',()=>{
 const {w,s,t,p}=sample(),x=t.roster.at(-1);
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 const other=D.office42(w,t);
 assert.ok(!L.invite49(w,x.id));
 assert.ok(!L.invite49(other,p.id));
 assert.ok(L.invite49(other,x.id));
 assert.equal(L.saleListings(w).length,0);
 assert.equal(L.saleListings(other).length,1);
 x.review29=w.year;
 assert.ok(!L.withdraw49(w,x.id));
 assert.ok(L.withdraw49(other,x.id));
 for(const field of ['available20','recovery43','review29'])assert.equal(x[field],undefined);
 assert.ok(!L.withdraw49(other,x.id));
 w.day+=4;
 assert.ok(L.invite49(other,x.id));
 assert.equal(x.recovery43.day,4);
 w.owner21.active=null;
 assert.ok(!L.withdraw49(other,x.id));
 assert.ok(!L.putOnMarket(other,x.id,0));
 assert.ok(!L.invite49(other,t.roster[0].id));
 assert.equal(x.available20,w.year);
 assert.equal(w.club,s.id);
});

test('De uitnodiging vervalt bij ondertekening van het voorcontract, niet bij het eerste gesprek',async()=>{
 const {oudeBeginstand}=await import('./beginstand.mjs');
 const w=oudeBeginstand(23901,'c0'),s=w.teams.c0,t=w.teams.c35,p=s.roster.find(a=>a.id==='p11iec7e-1');
 w.day=86;
 assert.ok(L.invite49(w,p.id));
 const q=B.contract42(w,t,null,p,3);
 const bid=M.preBid42(w,t,s,p,{role:q.role,years:3,weekly:q.weekly,sign:q.fee});
 assert.equal(bid.reason,'');
 assert.equal(L.saleListings(w).length,1);
 w.day=bid.due;M.resolvePre42(w);
 assert.equal(M.agreement14(w,p)?.to,t.id);
 assert.equal(L.saleListings(w).length,0);
 assert.equal(p.available20,undefined);
 assert.equal(p.recovery43,undefined);
});
