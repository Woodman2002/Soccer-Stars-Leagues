import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:K,world_deals:D,world_season_record:H}=await engine();
const sample=C.createWorld('c0',23901);
const world=()=>structuredClone(sample);
const reload=w=>JSON.parse(JSON.stringify(w));
test('Aftrek in het geldige seizoen. Opening −3, na winst 0, gelijkspel 1, ook in de historie',()=>{
 let w=world(),t=w.teams.c0,c=t.country,d=t.division;
 t.licence={year:w.year,points:3,action:'points'};
 const read=()=>K.standings(w,c,d).find(r=>r.id===t.id);
 assert.deepEqual([read().pts,read().gp,read().earned42],[-3,0,0]);
 const f=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id));
 f[0].sc=f[0].h===t.id?[1,0]:[0,1];
 assert.equal(read().pts,0);
 f[1].sc=[2,2];
 w=reload(w);assert.deepEqual([read().pts,read().gp,read().earned42],[1,2,4]);
 w.pyramid[c]=Array.from({length:5},(_,i)=>K.standings(w,c,i).map(x=>x.id));
 assert.deepEqual(H.clubSeasonRecords(w)[t.id].points42,{earned:4,deducted:3,total:1});
 w.year++;assert.equal(read().pts,4);
});
function reassignment(reverse){
 const w=world(),country=w.teams.c0.country,positions={};
 if(reverse)w.teams=Object.fromEntries(Object.entries(w.teams).reverse());
 for(const c in K.initialCo){
  const tiers=Array.from({length:5},(_,i)=>K.division(w,c,i).sort());
  w.pyramid[c]=tiers;
  tiers.forEach((g,d)=>g.forEach((id,i)=>positions[id]={division:d,place:i+1,next:d+(d<4&&i===7?1:d&&i===0?-1:0)}));
 }
 const [a,b,c]=w.pyramid[country];
 w.teams[a[2]].licence={action:'drop'};w.teams[b[0]].licence={action:'refuse'};
 w.teams[c[6]].licence={action:'bankrupt'};w.teams[c[6]].pending22=true;
 const po=K.fixture(w,161,a[6],b[1],'playoff',country,0,true);po.sc=[0,1];po.winner=b[1];
 positions[b[1]].next=0;positions[a[6]].next=1;
 K.reseat11(w,positions);
 assert.equal(positions[b[0]].sport42,0);assert.equal(w.teams[b[0]].division,1);
 assert.equal(w.teams[b[1]].division,0);assert.equal(w.teams[a[2]].division,1);
 assert.equal(w.teams[c[6]].division,4);
 const count=w.placements11.length;
 K.reseat11(w,positions);assert.equal(w.placements11.length,count);
 w.entries=K.qualifying28(w);
 const ids=w.entries.flat();
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(!ids.includes(a[2])&&!ids.includes(b[0])&&!ids.includes(c[6]));
 w.year++;w.history=[{clubs:positions}];K.setupSeason(w);
 const tables=Array.from({length:5},(_,i)=>K.division(w,country,i).sort());
 for(const row of tables.slice(0,4)){
  assert.equal(row.length,8);
  for(const id of row)for(const opp of row)if(id!==opp)assert.equal(w.fixtures.filter(f=>f.type==='league'&&f.h===id&&f.a===opp).length,1);
 }
 assert.equal(new Set(tables.flat()).size,tables.flat().length);
 return {tables,ids};
}
test('Gecombineerde degradatie, geweigerde promotie, play-off, opheffing en Europese doorschuiving zijn volgorde-onafhankelijk',()=>{
 assert.deepEqual(reassignment(true),reassignment(false));
});
test('Onvoldoende inschrijvingen geeft een kortere competitie zonder toegevoegde club of spelers',()=>{
 const w=world(),country=w.teams.c0.country,all=Object.keys(w.teams);
 const ids=K.division(w,country,3);
 for(const id of [ids[0],...K.division(w,country,4)])w.teams[id].roster.length=4;
 const after=Object.values(w.teams).map(t=>[t.cash,...t.roster.map(p=>p.id)]);
 w.day=17;K.registration22(w);
 assert.deepEqual(Object.keys(w.teams),all);assert.equal(K.division(w,country,3).length,7);
 assert.deepEqual(Object.values(w.teams).map(t=>[t.cash,...t.roster.map(p=>p.id)]),after);
 const league=w.fixtures.filter(f=>f.code===country+'/3'&&f.type==='league');
 assert.equal(league.length,42);
 assert.equal(league.some(f=>f.h===ids[0]||f.a===ids[0]),false);
});
test('Private overname, winst en aanvullend eigen vermogen. Uitbetaling vergt een reële koopsom',()=>{
 let w=world();
 const t=w.teams.c231;t.owner20='Consortium';
 const price=D.shareQuote22(w,t,100).ask;
 D.payPrivate21(w,price+1000,'Loopbaan','c1');
 D.tradeOwner21(w,t,100,price);assert.equal(w.owner21.active,t.id);
 const euros=x=>Math.round(x*1000);
 const bank=euros(w.private21.cash),club=euros(t.cash);
 D.ownerFund21(w,t,'inject',101);
 assert.equal(euros(w.private21.cash),bank-101000);
 assert.equal(euros(t.cash),club+101000);
 assert.equal(D.ownerDividend21(w,t),0);
 w.year++;t.ledger={year:1,balance9:{profit:200}};t.cash=10000;
 assert.ok(D.ownerDividend21(w,t)>=100);
 D.ownerFund21(w,t,'dividend',201);assert.equal(t.cash,10000);
 D.ownerFund21(w,t,'dividend',100);assert.equal(t.cash,9900);
 assert.equal(euros(w.private21.cash),bank-1000);
 D.ownerFund21(w,t,'dividend',100);assert.equal(t.cash,9900);
 for(const x of Object.values(w.teams))if(x.country===t.country&&x!==t)x.ledger={year:1,income:5000};
 w=reload(w);const club2=w.teams[t.id],offer=D.takeover42(w,club2);
 assert.ok(offer?.sale>0&&offer.sale<=offer.capital);
 D.sellControl42(w,club2,offer.sale+1);assert.equal(w.owner21.active,t.id);
 D.sellControl42(w,club2,offer.sale);assert.equal(w.owner21.active,null);
 assert.equal(euros(w.private21.cash),bank-1000+euros(offer.sale));
 assert.equal(club2.cash,9900);assert.equal(D.validOwner21(w,Object.values(w.teams)),true);
});
test('Na promotie tellen alle uitslagen uit de gespeelde divisie mee voor het clubarchief',()=>{
 const w=world(),t=w.teams.c0,c=t.country,d=t.division;
 t.licence={year:w.year,points:3,action:'points'};
 for(const f of w.fixtures)if(f.type==='league'&&f.code===c+'/'+d)
  f.sc=f.h===t.id?[1,0]:f.a===t.id?[0,1]:[0,0];
 w.pyramid[c]=Array.from({length:5},(_,i)=>K.standings(w,c,i).map(r=>r.id));
 const before=H.clubSeasonRecords(w);
 assert.deepEqual(before[t.id].points42,{earned:42,deducted:3,total:39});
 const [first,second]=w.pyramid[c],down=first.at(-1),up=second[0];
 w.teams[down].division=1;w.teams[up].division=0;
 const archived=H.clubSeasonRecords(reload(w));
 for(const id of [...first,...second])assert.deepEqual(archived[id].points42,before[id].points42,id);
 assert.equal(archived[down].next,1);assert.equal(archived[up].next,0);
 assert.ok(H.archiveLines({clubs:archived},t.id).includes('42 behaald − 3 strafpunten = 39 punten'));
});
