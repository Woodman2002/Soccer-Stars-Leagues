import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const prefs=new Map();
globalThis.localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)};
const {ui_news:N,ui_prestige:U,ui_saves:S,world_storage:Storage}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_prices:P,world_deals:D,world_incoming:I}=await engine();
const initial=C.createWorld('c0',24802009);
function start(){
 prefs.clear();
 return structuredClone(initial);
}
const follow=(w,p,id='c1')=>P.follow28(w,w.teams[id],p,{insight:1,pressure:0},4,'aim');
const fingerprint=w=>createHash('sha256').update(JSON.stringify(w)).digest('hex');

test('Het openingsnieuws heeft een programma voor alle 272 clubs en houdt een uitslag en een definitieve transfer uit elkaar',()=>{
 const w=start(),items=N.events(w);
 assert.equal(w.globe20.news.length,0);
 assert.deepEqual(new Set(items.flatMap(e=>e.teams)),new Set(Object.keys(w.teams)));
 const f=w.fixtures.find(f=>f.id&&f.h===w.club);
 assert.ok(f);
 for(const i of items){
  assert.match(i.source,/Gepland/);
  assert.ok(w.fixtures.some(f=>!f.sc&&f.h===i.teams[0]&&f.a===i.teams[1]&&f.day===i.date));
 }
 f.sc=[1,1];f.pens=[3,4];w.day=f.day;
 const p=w.teams.c0.roster[0];
 D.recordDeal(w,p,'c0','c1',14000,'Transfer');
 const feed=N.events(w),row=feed.find(e=>e.link==='report:'+f.id);
 assert.match(row.title,/1–1 .*strafschoppen 3–4/);
 const trade=feed.filter(e=>e.link==='story20:'+p.id&&e.kind==='Transfers');
 assert.equal(trade.length,1);
 assert.deepEqual(trade[0].teams.sort(),['c0','c1']);
 f.forfeit14=true;delete f.pens;f.sc=[0,3];
 assert.match(N.events(w).find(e=>e.link==='report:'+f.id).title,/0–3 .*reglementair/);
});

test('Geruchten gebruiken hooguit de drie publiek genoemde clubs en geen biedingen van andere clubs of afgeschermde vrije spelers',()=>{
 const w=start(),[a,b,c,d,e]=w.teams.c0.roster;
 const secret=w.teams.c4.roster[0];
 follow(w,secret);follow(w,w.free[0]);
 w.tenders28=[{id:secret.id,buyer:'c2'}];
 follow(w,a,'c2');follow(w,a,'c3');
 follow(w,b);b.loan={};
 follow(w,c);w.follow28[c.id].c1=-1;
 follow(w,d);w.summer42=[{id:d.id,from:'c0',to:'c2',weekly:1,fee:0,signing:0}];
 w.follow28[e.id]={ext1:1,ext2:1,ext3:1,c3:1};
 assert.deepEqual(N.reports(w).map(r=>[r.id,r.to,r.source]),[[a.id,'c2',1]]);
 assert.ok(D.agent28(w,w.teams.c0,a).interest.slice(0,3).includes('c2'));
 const fresh=start();follow(fresh,fresh.teams.c0.roster[0]);
 fresh.unemployed20={};
 assert.deepEqual(N.reports(fresh),[]);
 fresh.unemployed20=null;fresh.day=27;fresh.follow28[a.id].c1=41;
 assert.deepEqual(N.reports(fresh),[]);
});

test('Eén bericht per speler. Open bod gaat voor. Alleen inschrijving bij de voorspelde club na publicatie telt',()=>{
 const w=start(),t=w.teams.c0,[p,q]=t.roster;
 follow(w,p);follow(w,q);
 I.submit28(w,w.teams.c2,{p,seller:t,fee:1000,deal:{weekly:1}});
 assert.equal(w.incoming.id,p.id);
 const deal=[w.year,w.day,p.id,p.name,'c0','c2',1000,'Verkoop',77];
 const history=w.globe20.transfers=[deal];
 const first=N.reports(w);
 assert.deepEqual(first.map(r=>[r.id,r.source,r.to,r.status]),[[p.id,0,'c2','Onbevestigd'],[q.id,1,'c1','Onbevestigd']]);
 assert.equal(N.score(first,0),'Nog geen uitslag');
 assert.deepEqual(N.reports(w),first);
 const rental=deal.slice();rental[7]='Verhuur';history.unshift(rental);
 history.unshift([1,0,'ander',p.name,'c0','c2',1000,'Verkoop'],[1,0,p.id,p.name,'c0','c3',1000,'Verkoop']);
 assert.deepEqual(N.reports(w),first);
 history.unshift(deal);
 assert.equal(N.reports(w)[0].signed,0);
 w.day=7;
 assert.equal(N.reports(w).find(r=>r.id===q.id).status,'Onbevestigd');
 w.day=8;
 delete w.incoming;delete w.follow28[p.id];
 history.unshift([1,8,q.id,q.name,'c0','c1',1000,'Transfer']);
 const final=N.reports(w);
 assert.deepEqual(final.map(r=>r.status),['Klopte','Klopte niet']);
 assert.equal(N.score(final,0),'1 van 1 juist · 100%');
 assert.equal(N.score(final,1),'0 van 1 juist · 0%');
 w.year++;w.day=0;delete w.follow28;
 assert.deepEqual(N.reports(w),final);
});

test('Lopende biedingen aan vrije spelers, sluitingsdag, verschillende carrières en een oudere tab',()=>{
 const w=start(),[a,b]=w.teams.c0.roster;
 w.day=26;follow(w,a);follow(w,b);
 const p=w.free[0];
 w.offers=[{id:p.id,owner:'free',state:'counter',expires:27}];
 const previous=structuredClone(w);previous.day--;
 const initial=N.reports(w);
 assert.deepEqual(initial.map(r=>r.due),[33,26,26]);
 assert.equal(initial[0].to,w.club);
 assert.deepEqual(N.reports(previous),[]);
 assert.deepEqual(N.reports(w),initial);
 w.globe20.transfers=[[1,26,a.id,a.name,'c0','c1',1000,'Transfer']];
 w.day++;w.offers=[];
 assert.equal(N.score(N.reports(w),1),'1 van 2 juist · 50%');
 const saved=S.preferences(w.id);
 N.toggle(w,'c1');assert.deepEqual(S.preferences(w.id).rumours,saved.rumours);
 assert.match(N.followButton(w,'c1'),/aria-pressed="true"/);
 assert.match(N.followButton({...w,id:w.id+'-andere'},'c1'),/aria-pressed="false"/);
 N.toggle(w,'c1');assert.deepEqual(S.preferences(w.id).following,[]);
 w.day=170;follow(w,b,'c2');
 assert.equal(N.reports(w)[0].due,172);
});

test('Supporterstand en echte trainerperiodes op de clubpagina. Oude gegevens blijven herkenbaar',()=>{
 const w=start(),t=w.teams.c32;
 const active=w.hall32.spells.find(s=>!s.end&&s.c===t.id);
 assert.ok(active);
 const dossier=()=>U.supporters(w,t)+U.coaches(w,t,true)+U.identity(w,t);
 const initial=dossier();
 assert.ok(initial.includes(t.boss20.name));
 assert.match(initial,/Trainersgeschiedenis/);assert.match(initial,/5 jul 2026 – nu/);
 assert.ok(initial.includes(Math.round(t.support20)+'/100'));
 w.year++;w.history.push({year:1,clubs:{[t.id]:{staff20:['',0,45]}}});
 w.hall32.names.prior='Oude <trainer>';
 w.hall32.spells.unshift({id:'prior',c:t.id,start:active.start-60,end:active.start,partial:true,why:'Ontslag'});
 const after=dossier();
 assert.match(after,/Oude &lt;trainer&gt;/);assert.match(after,/Bekend vanaf .* · Ontslag/);
 assert.match(after,/Eind seizoen 1 · 45\/100/);
 w.hall32.spells=[];t.coachingHistory=[{year:1,name:'Interim',reason:'Inval'}];
 assert.match(dossier(),/Interim.*Aangesteld in seizoen 1 · Inval/);
});

test('Nieuws lezen en volgen laat de hervatte wereld en dezelfde daaropvolgende marktdag bytegelijk',()=>{
 const w=start();follow(w,w.teams.c0.roster[1]);
 const before=fingerprint(w),untouched=structuredClone(w);
 N.events(w);N.toggle(w,'c1');const reports=N.reports(w);
 assert.ok(reports.length);assert.equal(fingerprint(w),before);
 const resumed=structuredClone(w);
 assert.deepEqual(N.reports(resumed),reports);
 assert.equal(fingerprint(resumed),before);
 C.advance(untouched,{until:0,stop:false});
 C.advance(resumed,{until:0,stop:false});
 assert.equal(resumed.day,1);
 assert.equal(fingerprint(resumed),fingerprint(untouched));
 N.events(resumed);N.reports(resumed);N.toggle(resumed,'c1');
 assert.equal(fingerprint(resumed),fingerprint(untouched));
});

test('Herladen van oud nieuws houdt de verkoper, huur en eerdere uitkomst zichtbaar bij een afgeslankt jaararchief',async()=>{
 const w=start(),p=w.teams.c0.roster[0];
 follow(w,p);
 const claim=N.reports(w)[0];
 assert.equal(claim.status,'Onbevestigd');
 D.recordDeal(w,p,'c0','c1',14000,'Huur');
 assert.equal(N.reports(w)[0].status,'Onbevestigd');
 delete w.follow28;
 w.year=6;w.history=[5,4,3,2,1].map(year=>({year}));
 const renewed=await Storage.withRecentArchive(w,'day',light=>{
  assert.equal(light.globe20.transfers.length,0);
  return structuredClone(light);
 });
 const title=N.events(renewed).find(e=>e.link==='story20:'+p.id&&e.kind==='Transfers');
 assert.equal(title.year,1);assert.deepEqual(title.teams,['c1','c0']);assert.match(title.source,/Huur/);
 assert.equal(N.reports(renewed)[0].status,'Klopte niet');
 const reports=Array.from({length:104},(_,i)=>({...claim,id:'old'+i}));
 S.change(w.id,{rumours:reports});
 assert.equal(N.reports(renewed).length,100);
 assert.equal(S.preferences(w.id).rumours.length,100);
 assert.deepEqual(N.reports({...renewed,id:'nieuwe-import'}),[]);
});

test('Een trainerslink vraagt om de juiste club, periode en ondubbelzinnige naam',()=>{
 const w=start(),team=w.teams.c32,coach=team.boss20;
 const row={kind:'Trainers',title:team.name+' stelt '+coach.name+' aan.',year:w.year,date:w.day,teams:[team.id]};
 const h=w.hall32,spell=h.spells.find(s=>s.id===coach.id&&s.c===team.id&&!s.end);
 assert.ok(spell);
 assert.deepEqual(N.coaches346(w,row),[{name:coach.name,id:coach.id}]);
 assert.deepEqual(N.coaches346(w,{...row,teams:['c3']}),[]);
 assert.deepEqual(N.coaches346(w,{...row,title:coach.name+'sen'}),[]);
 h.spells.push({...spell,id:'oud',end:spell.start-1});
 h.people.oud={...h.people[coach.id]};h.names.oud=coach.name;
 assert.equal(N.coaches346(w,row).length,1);
 h.spells.at(-1).end=spell.start;
 assert.deepEqual(N.coaches346(w,row),[]);
});

test('Bekerwinst en dubbel blijven leesbaar als de kop verdwijnt uit de korte nieuwsfeed',()=>{
 const w=start(),t=w.teams.c0,r=w.teams.c1;
 const country=t.country, name=t.name, rival=r.name;
 const f={id:'final',type:'cup',ko:true,stage:5,day:150,h:t.id,a:r.id,code:country,sc:[1,1],pens:[3,4],winner:r.id};
 w.day=f.day;
 w.fixtures=[f];
 w.winners={[country]:r.id};
 const today=N.events(w).filter(e=>e.link==='report:final');
 assert.equal(today.length,1);
 assert.ok(today[0].title.includes('Bekerwinnaar · '+rival));
 assert.match(today[0].title,/strafschoppen 3–4/);
 const h={year:1,clubs:{[t.id]:{},[r.id]:{}},champions:{[country]:t.id},winners:w.winners,reports:[f],
  track32:{clubs:{[t.id]:[country,0,name],[r.id]:[country,0,rival]}}};
 w.year=2;w.day=0;w.fixtures=[];w.winners={};w.history=[h];
 r.name='Nieuwe clubnaam';
 const before=fingerprint(w),items=N.events(w);
 const row=items.find(x=>x.link==='oldreport:1:0');
 assert.equal(row.date,150);
 assert.equal(row.kind,'Competitie');
 assert.deepEqual(row.teams,[t.id,r.id]);
 assert.ok(row.title.includes('Bekerwinnaar · '+rival));
 assert.equal(fingerprint(w),before);
 h.champions[country]=r.id;
 w.globe20.news=[[1,172,'Competitie',rival+' · '+country+' en Landskampioen',r.id,'']];
 const refreshed=N.events(w);
 const crown=refreshed.find(x=>x.link==='old20:1:'+r.id);
 assert.equal(crown.title,rival+' · Beker van '+country+' en Landskampioen');
 assert.equal(refreshed.filter(x=>x.link==='oldreport:1:0').length,1);
 h.reports=[];
 assert.equal(N.events(w).filter(x=>x.link==='oldreport:1:0').length,0);
});

test('Faillissement, herstart en opgeheven toezicht behouden hun eigen betekenis',()=>{
 const w=start(),club=w.teams.c0;
 w.globe20.news=['Failliet. De club is opgeheven.','Failliet. De eigen spelers komen vrij. Herstart vanuit de wachtkamer.',
  'Faillissement · Opeisbare schulden blijven onbetaalbaar.','Financieel herstel. Het toezicht is opgeheven.',
  'Bij verlies dreigt faillissement.'].map((text,i)=>[1,0,i===2?'Toezicht':'Bestuur',club.name+' · '+text,club.id,'']);
 const rows=N.events(w).filter(x=>x.kind==='Bestuur'||x.kind==='Toezicht');
 assert.deepEqual(rows.filter(x=>x.highlight==='Faillissement').map(x=>x.title),w.globe20.news.slice(0,3).map(x=>x[3]));
});

test('Transferregister behoudt een grote overname zonder private ratings of verzonnen bedragen',()=>{
 const w=start(),p=w.teams.c0.roster[0];
 w.globe20.transfers=[[1,0,p.id,p.name,'c0','c1',10076,'Transfer',78]];
 const transfer=()=>N.events(w).find(e=>e.kind==='Transfers'&&e.link==='story20:'+p.id);
 const deal=transfer();
 assert.equal(deal.highlight,'Uitgelicht');
 assert.match(deal.title,/€\s*10\.076\.000/);
 assert.equal(deal.source,'Transferregister');
 assert.ok(deal.title.includes(w.teams.c0.name));
 w.globe20.transfers[0].splice(6,3,9000,'Transfer',84);
 assert.equal(transfer().highlight,undefined);
 w.globe20.transfers[0].splice(6,3,null,'Huur',85);
 assert.equal(transfer().highlight,'Uitgelicht');
 assert.doesNotMatch(transfer().title,/€|85|gratis|zonder huursom/);
});

test('Een later bericht staat boven het uitgelichte nieuws van twaalf uur en houdt zijn tijd in het register',()=>{
 const w=start(),[a,b,c]=w.teams.c0.roster;
 // Een nieuwe overdracht krijgt een andere tijd. Twee gelijktijdige
 // berichten behouden hun volgorde zonder een tijd aan oud nieuws toe te voegen.
 w.minute346=720;
 D.recordDeal(w,a,'c0','c1',14000,'Transfer');
 w.minute346=960;
 D.recordDeal(w,b,'c0','c2',10,'Transfer');
 D.recordDeal(w,c,'c0','c3',12,'Transfer');
 const before=fingerprint(w);
 const items=N.events(w).filter(r=>r.kind==='Transfers');
 assert.equal(items.length,3);
 assert.deepEqual(items.map(i=>i.minute346),[960,960,720]);
 assert.equal(items[2].highlight,'Uitgelicht');
 assert.deepEqual(items.map(i=>i.link),[c,b,a].map(p=>'story20:'+p.id));
 assert.equal(fingerprint(w),before);
});

test('Na terugtrekking blijft een gespeeld competitieduel opvraagbaar, herkenbaar buiten de stand',()=>{
 const w=start(),f=w.fixtures.find(r=>r.type==='league'&&r.h===w.club);
 w.day=f.day;
 f.sc=[2,1];f.withdrawn22=true;
 const played=N.events(w).find(e=>e.link==='report:'+f.id);
 assert.match(played.title,/2–1 .*telt niet mee voor de stand/);
});
