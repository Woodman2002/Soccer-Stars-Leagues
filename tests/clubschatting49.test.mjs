import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S,world_recruitment:R,world_market:M,world_deals:D,core_players:U,ui_desk:B,ui_shared:H,ui_prestige:P,ui_club_dossier:C}
 =await engine('ui/game.js','ui/career.js',source=>source.replace('return {clubDossier,','return {hero345,clubDossier,'));
const sample=oudeBeginstand(23901);
const world=()=>structuredClone(sample);
const rows=html=>[...html.matchAll(/<button[^>]*data-act="(?:bid:|player:|story20:)[^"]*"[^>]*>(.*?)<\/button>/g)].map(g=>g[1].replace(/<[^>]+>/g,' '));
const range=([a,b])=>a===b?String(a):a+'–'+b;
const sorted=(w,t)=>['rating','worth','potential','salary','age','contract','games','goals'].map(k=>B.squadTable(w,t,k));
const report=(w,p)=>R.report9(w,w.teams[w.club],p);
const highToLow=key=>(a,b)=>b[key]-a[key]||a.name.localeCompare(b.name,'nl')||a.id.localeCompare(b.id);

test('Externe selectie gebruikt alleen het eigen scoutbeeld, ook na wisselen van volgorde, opslaan en laden',async()=>{
 const w=world(),t=w.teams.c32;
 for(const p of t.roster)p.week17=83.727;
 const html=sorted(w,t);
 assert.ok(!html.some(x=>x.includes(H.cash(83.727))));
 const all=t.roster.map(p=>{
  const g=report(w,p);
  return {p,id:p.id,name:p.name,worth:U.value(g),rating:U.overall(g),salary:g.week17,potential:g.potential};
 });
 assert.ok(all.some(({p,worth})=>U.value(p)!==worth));
 for(const [i,key] of ['rating','worth','potential','salary'].entries()){
  const data=rows(html[i]),ordered=all.slice().sort(['worth','salary'].includes(key)?
   (a,b)=>a.name.localeCompare(b.name,'nl')||a.id.localeCompare(b.id):highToLow(key));
  assert.equal(data.length,all.length);
  for(const [j,{p,worth,salary}] of ordered.entries()){
   assert.ok(data[j].includes(p.name),key+' '+data[j]);
   assert.ok(!data[j].includes('€'),'nooit een fictief bedrag');
   if(['worth','salary'].includes(key))assert.ok(data[j].includes(' – '));
   assert.ok(data[j].includes(range(M.guess20(w,p,'rating'))));
   assert.ok(!data[j].includes(H.cash(salary)));
   if(key==='potential')assert.ok(data[j].includes(range(M.guess20(w,p,'potential'))));
  }
 }
 const basis=U.quality({roster:t.roster.map(p=>report(w,p))});
 assert.equal(B.squadEstimate49(w,t),basis);
 assert.ok(C.hero345(w,t).includes('≈ '+basis.toFixed(1).replace('.',',')));
 for(const p of t.roster){p.week17=1.417;p.salaryFactor=4;p.market28=[1,1,1.3]}
 t.roster.reverse();
 assert.deepEqual(sorted(w,t),html);
 const revived=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
 assert.deepEqual(sorted(revived,revived.teams[t.id]),html);
});

test('Werkloos en zonder scoutdossier toont ook de verborgen simulatieclub alleen openbare schattingen en een loopbaanlink',()=>{
 const w=world(),t=w.teams[w.club],observer={seed:w.seed,club:'',observer14:'public'};
 w.unemployed20={year:w.year};
 const html=sorted(w,t);
 assert.ok(html.every(x=>!x.includes('data-act="player:')&&!x.includes('data-act="bid:')));
 for(const p of t.roster){
  const v=D.potential12(w,null,p);
  assert.ok(html[2].includes('data-act="story20:'+p.id+'"'));
  const r=rows(html[2]).find(s=>s.includes(p.name));
  assert.ok(r.includes(range(M.guess20(observer,p,'rating',0))));
  assert.ok(r.includes(range([v.low,v.high])));
  const estimate={...M.estimates38(observer,p,0),age:p.age,contract:p.contract,potential:v.estimate};
  assert.ok(!r.includes(H.cash(U.value(estimate)))&&!r.includes('€'));
 }
 t.facilities.scouting=10;
 w.club='c32';
 assert.deepEqual(sorted(w,t),html);
});

test('Eigen club houdt de contractlonen en spelersroutes, de andere werkplek houdt een afzonderlijk beeld',()=>{
 const w=world(),t=w.teams[w.club],other=w.teams.c32;
 t.roster[0].week17=89.999;
 const own=B.squadTable(w,t,'salary');
 assert.ok(own.includes('data-act="player:0"')&&own.includes(H.cash(89.999)));
 assert.ok(own.includes(H.cash(U.value(t.roster[0]))));
 assert.equal(B.squadEstimate49(w,t),U.quality(t));
 w.owner21={active:other.id,portfolio:{[other.id]:{share:80}}};
 other.roster[0].week17=83.727;
 const desk=D.office42(w,other);
 assert.ok(!B.squadTable(w,other,'salary').includes(H.cash(83.727)));
 assert.ok(B.squadTable(desk,other,'salary').includes(H.cash(83.727)));
 assert.ok(!B.squadTable(desk,t,'salary').includes(H.cash(89.999)));
});

test('Externe selectie gebruikt alleen gepubliceerde vraagprijzen en het eigen nog geldige loonbod',()=>{
 const w=world(),t=w.teams.c32,[p,b,c]=t.roster;
 w.saleListings={[p.id]:{owner:t.id,season:w.year,ask:0},[b.id]:{owner:t.id,season:w.year,ask:306}};
 w.offers=[{id:b.id,owner:t.id,week17:3.942,state:'sent',expires:w.day},{id:c.id,owner:t.id,week17:13.117,state:'sent',expires:w.day-1}];
 const price=rows(B.squadTable(w,t,'worth'));
 assert.ok(price[0].includes(b.name)&&price[0].includes(H.cash(306)));
 assert.ok(price[1].includes(p.name)&&price[1].includes(H.cash(0)));
 assert.ok(price.slice(2).every(row=>!row.includes('€')));
 const salary=rows(B.squadTable(w,t,'salary'));
 assert.ok(salary[0].includes(b.name)&&salary[0].includes(H.cash(3.942)));
 assert.ok(!salary.join('').includes(H.cash(13.117)));
});

test('Clubpagina scheidt eigen waarde, gepubliceerde prijs, huur en contracteinde',()=>{
 const w=world(),t=w.teams.c19,[p,b,c,d]=t.roster;
 const page=(t,key='rating')=>B.squadTable(w,t,key,'down',true);
 assert.equal(p.contract,1);
 assert.equal(b.contract,2);
 w.saleListings={[p.id]:{owner:t.id,season:w.year,ask:0},[b.id]:{owner:t.id,season:w.year,ask:306}};
 c.loan={owner:'c0',end42:42};
 d.loan={owner:'c1'};
 const snapshot=structuredClone(w);
 const selection=rows(page(t));
 assert.equal(selection.length,t.roster.length);
 const row=p=>selection.find(text=>text.includes(p.name));
 assert.ok(row(p).includes('Vraagprijs '+H.cash(0)));
 assert.ok(row(p).includes('Contract t/m 24 dec 2026'));
 assert.ok(row(b).includes('Vraagprijs '+H.cash(306)));
 assert.ok(row(b).includes('Contract t/m 24 dec 2027'));
 assert.ok(row(c).includes('Terug op 16 aug 2026'));
 assert.ok(row(d).includes('Gehuurd t/m 24 dec 2026'));
 assert.ok(!row(c).includes('€'));
 assert.ok(selection.every(text=>!text.includes('% fit')));
 assert.ok(page(w.teams.c0).includes('Waarde '+H.cash(U.value(w.teams.c0.roster[0]))));
 assert.deepEqual(w,snapshot);
 const before=['rating','worth','potential','salary'].map(k=>page(t,k));
 for(const x of t.roster)x.week17=83.727;
 t.roster.reverse();
 assert.deepEqual(['rating','worth','potential','salary'].map(k=>page(t,k)),before);
 w.unemployed20={year:w.year};
 const observer=page(w.teams.c0);
 assert.ok(observer.includes('data-act="story20:'));
 assert.doesNotMatch(observer,/data-act="(player|bid):|% fit|Weekloon/);
});

test('Clubaccenten zijn onafhankelijk van het logo en de kleuren van een eigen club blijven behouden',()=>{
 const w=world();
 for(const t of Object.values(w.teams)){
  assert.match(P.color(t),/^#[a-f0-9]{6}$/i);
  assert.match(P.trim49(t),/^#[a-f0-9]{6}$/i);
  assert.notEqual(P.color(t),P.trim49(t));
 }
 const t={id:'c19',founded21:{colour:'#123456',trim:'#abcdef'}};
 assert.equal(P.color(t),'#123456');
 assert.equal(P.trim49(t),'#abcdef');
 t.founded21.trim='red;position:fixed';
 assert.match(P.trim49(t),/^#[a-f0-9]{6}$/i);
});
