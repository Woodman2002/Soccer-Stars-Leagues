import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_season_record:Y,world_finance:F,world_prestige:P,world_competitions:K,world_board:B}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {data_identity:I,ui_rivalry:R,ui_prestige:U,ui_news:N,ui_shared:Shared}=await engine('ui/game.js','ui/career.js');
const sample=C.createWorld('c23',23618);
function market(){
 const w=structuredClone(sample),t=w.teams.c23,v=w.teams.c32;
 w.owner21={active:t.id,portfolio:{c23:{pct:100}}};
 t.fans9=5000;
 F.prices9(w,t,{ticket:11,pass:51,premium:0,shirt:47,scarf:15,partner:'vast',ask:0});
 w.day=18;F.saleDay9(w);
 const f={id:'derby49',day:24,type:'cup',h:t.id,a:v.id,code:'Nederland',stage:1};
 w.day=f.day;
 return {w,t,v,f};
}
function match(w,f,sc){
 f.sc=sc;w.fixtures.push(f);w.day=f.day;
 D.match20(w,f,[w.teams[f.h],w.teams[f.a]]);
}
test('19-09 · een uitvak levert geen eigen aanhang op, de kassabon blijft wel voor alle entrees',()=>{
 const rows=[];
 for(const fans of [0,500000]){
  const {w,t,v,f}=market();v.fans9=fans;
  const before=F.fans9(t),q=F.matchCrowd(w,f,t,v);
  assert.equal(F.fans9(t),before);
  F.gameSales9(w,f,t,v);
  const local=q.single-q.away;
  assert.equal(t.fans9,Math.round(before*.965+local*(.04+.012*(q.appeal-1))));
  assert.equal(f.sales9.net,q.single*q.price/1000);
  rows.push([q.attendance,q.away,local,t.fans9]);
 }
 console.log('Bereik',rows);
 assert.equal(rows[0][0],rows[1][0]);assert.equal(rows[0][1],0);
 assert.ok(rows[1][1]>0&&rows[1][3]<rows[0][3]);
});
test('19-08/12 · een derby heeft vraag, publiek, uitslag en één reactie. Nieuws en kijken boeken niets',()=>{
 const rows=[];
 for(const live of [false,true]){
  const {w,t,v,f}=market();
  if(!live)delete w.globe20.rivals[[t.id,v.id].sort().join('/')];
  const q=F.matchCrowd(w,f,t,v);
  F.gameSales9(w,f,t,v);match(w,f,[3,1]);
  const before=JSON.stringify(t),body=U.supporters(w,t,true);
  assert.match(body,/MVV Maastricht/);assert.match(body,/3–1/);
  assert.equal(t.pulse49.filter(x=>x[2]==='match').length,1);
  assert.equal(v.pulse49.filter(x=>x[2]==='match').length,1);
  if(live){
   assert.ok(w.globe20.news.some(x=>/rivalenduel/.test(JSON.stringify(x))));
   assert.ok(q.attendance<q.capacity);
  }
  D.news20(w,'Competitie','Nog een vermelding van dezelfde wedstrijd',t.id);
  assert.equal(U.supporters(w,t,true),body);assert.equal(JSON.stringify(t),before);
  rows.push([q.attendance,q.away,t.support20,v.support20]);
 }
 console.log('Rivaliteit',rows);
 for(const i of [0,1,2])assert.ok(rows[1][i]>rows[0][i],String(i));
 assert.ok(rows[1][3]<rows[0][3]);
});
test('19-09/12 · geen reactie op prijsraming, eenmaal bij verkoop, minder gewicht na andere duels',()=>{
 const {w,t,v,f}=market();
 t.commerce9.ticket=3*F.matchCrowd(w,f,t,v).price;
 const start=t.support20;
 F.matchCrowd(w,f,t,v);assert.equal(t.pulse49,undefined);
 F.gameSales9(w,f,t,v);
 assert.ok(t.support20<start);
 const first=structuredClone(t.pulse49);
 F.gameSales9(w,f,t,v);assert.deepEqual(t.pulse49,first);
 assert.equal(first.length,1);assert.match(U.supporters(w,t,true),/kaartje/i);
 for(let i=0;i<20;i++)match(w,{...f,id:'pulse'+i,day:25+i},i%2?[2,1]:[0,1]);
 assert.ok(t.pulse49.length<=10);
 assert.ok(t.pulse49.every(x=>x[2]==='match'));
 assert.doesNotMatch(U.supporters(w,t,true),/los kaartje/);
});
test('19-09/10 · promotie, vertrek van een eigen debutant en clubicoon. Geen dubbele afslag, geen straf voor verhuur',()=>{
 for(const kind of ['eerste','debuut','icoon','huur']){
  const {w,t,v}=market(),p=t.roster.at(-1),start=t.support20;
  D.movement11(w,t,{division:t.division+1});
  assert.equal(t.support20,start+8);
  p.school29=[t.id,1,53,1,t.id,kind!=='eerste'];
  if(kind==='icoon')p.icon20=t.id;
  const before=t.support20;
  D.recordDeal(w,p,t.id,v.id,200,kind==='huur'?'Verhuur':'Verkoop');
  if(kind==='icoon')assert.equal(t.support20,before-7);
  else if(kind==='debuut')assert.ok(t.support20<before&&t.support20>before-7);
  else assert.equal(t.support20,before);
  const report=U.supporters(w,t,true);
  assert.match(report,/Promotie/);
  if(t.support20<before)assert.ok(report.includes(p.name));
 }
});
test('19-06/13 · twee richtingen en beide archiefformaten. Forfait en oefenduel tellen niet mee',()=>{
 const {w,t,v,f}=market();
 const reverse={...f,h:v.id,a:t.id,sc:[1,3]};
 const other={...f,sc:[0,1]};
 w.year=2;w.history=[{year:1,reports:[reverse],scores:[Y.compactResult(other)]}];
 w.fixtures=[{...f,sc:[2,2]},{...f,sc:[1,0],forfeit14:{}},{...f,sc:[1,0],type:'friendly'}];
 assert.deepEqual(R.balance49(w,t.id,v.id),[1,1,1]);
 w.fixtures.push({...f,day:29,sc:[4,0]});
 assert.deepEqual(R.balance49(w,v.id,t.id),[1,1,2]);
 assert.match(R.banner(w,f),/2 gewonnen/);
 for(const [a,b] of [['c23','c32'],['c23','c11'],['c4','c13']]){
  for(const [id,opp] of [[a,b],[b,a]])assert.ok(I.primary[id].includes(opp));
 }
 assert.equal(R.banner(w,{...f,a:'c3'}),'');
});
test('19-09 · geen stijging bij degradatie of iconenverlies vanaf nul, geen daling bij promotie vanaf honderd',()=>{
 const {w,t,v}=market(),p=t.roster.at(-1);
 t.support20=0;
 D.movement11(w,t,{division:t.division-1});
 assert.equal(t.support20,0);
 p.icon20=t.id;
 D.recordDeal(w,p,t.id,v.id,200,'Verkoop');
 assert.equal(t.support20,0);
 t.support20=100;
 D.movement11(w,t,{division:t.division+1});
 assert.equal(t.support20,100);
});
test('19-07 · recente titelstrijd en gespeelde finales veranderen de spanning, een gewoon duel en een forfait doen dat niet',()=>{
 const {w,t,f}=market(),other=w.teams.c3;
 const duel={...f,a:other.id};
 assert.equal(D.rivalry20(w,t.id,other.id),0);
 match(w,duel,[1,1]);
 assert.equal(D.rivalry20(w,t.id,other.id),0);
 const last={...duel,ko:true,stage:5,day:88};
 const regulatory=structuredClone(w);
 match(regulatory,{...last,forfeit14:{winner:0}},[3,0]);
 assert.equal(D.rivalry20(regulatory,t.id,other.id),0);
 assert.deepEqual(regulatory.teams[t.id].pulse49,t.pulse49);
 match(w,last,[2,0]);
 const final=D.rivalry20(w,t.id,other.id);
 assert.ok(final>0&&final<5);
 w.history=[1,2].map(year=>({year,clubs:{[t.id]:{division:1,place:1},[other.id]:{division:1,place:2}}}));
 assert.equal(R.label(w,duel),'Sportieve concurrenten');
 assert.doesNotMatch(R.banner(w,duel).replace(/<[^>]+>/g,""),/derby/i);
});
test('KV-11 · één derbybericht bij de uitslag, dezelfde clubs en datum in beide jaarboekvormen',()=>{
 const {w,t,v,f}=market();
 match(w,f,[1,2]);
 const news=N.events(w).filter(e=>e.link==='report:'+f.id);
 assert.equal(news.length,1);assert.match(news[0].source,/Limburgse derby/);
 const stored=structuredClone(t.pulse49),score=news[0].title;
 for(const compact of [false,true]){
  const h={year:1,clubs:{[t.id]:{},[v.id]:{}},reports:compact?[]:[f],scores:compact?[Y.compactResult(f)]:[]};
  const old=structuredClone(w);
  old.year++;old.day=0;old.fixtures=[];old.history=[h];
  old.globe20.yearly=[{year:1,news:structuredClone(old.globe20.news)}];
  const rows=N.events(old).filter(e=>e.kind==='Competitie'&&e.date===f.day);
  assert.equal(rows.length,1);assert.equal(rows[0].year,1);
  assert.deepEqual(rows[0].teams,[f.h,f.a]);
  assert.match(rows[0].source,/Limburgse derby/);
  assert.equal(rows[0].title,score);
  assert.equal(rows[0].link,compact?'archscore:1:0':'oldreport:1:0');
  assert.deepEqual(old.teams[t.id].pulse49,stored);
  assert.match(U.supporters(old,old.teams[t.id],true),/1–2 tegen MVV/);
 }
});
test('19-01/06 · alle beginclubs met afkorting. Dezelfde historische aanleiding is van twee kanten bereikbaar',()=>{
 const w=structuredClone(sample);
 for(const t of Object.values(w.teams)){
  assert.match(Shared.short49(t),/^[\p{Lu}0-9]{2,5}$/u,t.name);
  assert.ok(I.clubs[t.id][0]&&I.clubs[t.id][2]&&I.clubs[t.id][3]);
 }
 for(const [a,b,name] of I.games){
  assert.ok(R.links(w,w.teams[a]).includes('clubpage:'+b+':identity'),name);
  assert.ok(R.links(w,w.teams[b]).includes('clubpage:'+a+':identity'),name);
 }
});
test('19-10 · een eigen oprichting zonder historie, daarna een clubicoon en eigen reputatie',()=>{
 const w=structuredClone(sample);
 assert.ok(D.payPrivate21(w,4000,'Proeftegoed',w.club));
 const cfg={name:'Schacht Zuid',place:'Kerkrade',short:'SZ',country:'Nederland',stadium:'Mijnveld',capital:2700,
  colour:'#454549',trim:'#f9ed15',away:'#efefe3',mark:'Kroon',vision:'Jeugd'};
 assert.match(D.foundOwner21(w,cfg),/opgericht/);
 const t=w.teams[w.owner21.active],before=t.rep20.sport;
 assert.equal(F.fans9(t),0);assert.equal(t.support20,0);
 assert.match(U.honours(w,t),/Nog geen prijzen/);
 assert.equal(P.table(w).length,273);
 assert.deepEqual(P.table(w).find(x=>x.id===t.id).a.slice(0,3),[0,0,0]);
 // Controlled records at the distinction threshold. No invented trophies
 // or aliases in the opening data. The true hiring route is in oprichting30.
 t.roster=w.teams.c99.roster.splice(0,5);
 assert.ok(K.enrol22(w,t));
 w.year=6;w.finished=true;w.day=172;
 const tiers=w.pyramid[t.country]=Array.from({length:5},(_,i)=>K.division(w,t.country,i));
 const order=tiers[4];order.splice(order.indexOf(t.id),1);order.unshift(t.id);
 const clubs=Y.clubSeasonRecords(w);
 w.history=[{year:w.year,clubs,board:{trust:50},winners:{}}];
 const [p,q]=t.roster;
 for(const [x,n] of [[p,88],[q,87]]){
  const y=D.year20(w,t,x);y[3]=n-75;y[4]=(n-75)*50;
  x.life20.years.unshift(...Array.from({length:5},(_,i)=>[i+1,t.id,51,15,750,0,0]));
  Object.assign(x.life20,{gp:n,min:n*50});
 }
 w.globe20.clubs[t.id]={minutes42:90,quality42:65*90};
 D.season20(w,Object.fromEntries(order.map(id=>[id,clubs[id]])));
 assert.deepEqual(w.globe20.icons[p.id],[p.name,t.id,w.year]);assert.equal(w.globe20.icons[q.id],undefined);
 assert.ok(t.rep20.sport>before);assert.ok(U.honours(w,t).includes('story20:'+p.id));
});
test('19-03/13 · nationale en Europese Supercup in prijzenkast, seizoen en onderlinge balans',()=>{
 const {w,t,v,f}=market();
 w.year=2;w.history=[{year:1,clubs:{[t.id]:{place:1,division:0,next:0}},
  winners:{'Supercup Nederland':t.id,'Europese Supercup':t.id},
  reports:[{...f,sc:[1,0],type:'supercup'}],scores:[]}];
 const body=U.honours(w,t).split('<h3>Records</h3>')[0];
 for(const trophy of ['Landskampioen','Supercup Nederland','Europese Supercup'])assert.equal(body.split(trophy).length,2);
 assert.deepEqual(R.balance49(w,t.id,v.id),[1,0,0]);
});
test('KV-11 · tegenvoorstel, kasbelofte, bestuursdoel en de echte derby na een jaarwisseling',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 t.board20.risk=.5;
 const reply=D.askChair21(w,'wages');assert.equal(reply.answer,'Tegenvoorstel');
 assert.equal(D.askChair21(w,'wages','',true).answer,'Akkoord');
 const signed=structuredClone(w.private21.talks),goal=B.boardReport(w).goals[0].label;
 const f=w.fixtures.find(x=>x.type==='league'&&x.h===t.id&&R.rivalry(x.h,x.a));
 assert.ok(f);
 w.day=18;F.saleDay9(w);w.day=f.day;
 assert.ok(C.simulateFixture(w,f,true));
 assert.ok(N.question32(w));
 assert.ok(N.publish32(w,f.id,0));
 const article=N.events(w).find(x=>x.kind==='Interview'),before=structuredClone(t.pulse49.at(-1));
 assert.equal(before[1],article.date);assert.equal(before[5],f.a);
 assert.deepEqual(before.slice(6,8),f.sc);
 w.day=172;w.finished=true;w.fixtures=[f];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(d=>K.division(w,country,d));
  w.winners[country]=w.pyramid[country][0][0];
 }
 assert.ok(C.newSeason(w));
 assert.ok(t.pulse49.some(x=>x.join('|')===before.join('|')));
 assert.equal(w.history[0].board.goals[0].label,goal);
 assert.equal(w.private21.promises.filter(p=>p.key==='solvency').length,1);
 const promise=w.private21.promises.find(p=>p.key==='solvency');
 assert.ok(['Nagekomen','Gemist'].includes(promise.result));
 for(const old of signed)assert.ok(w.private21.talks.some(x=>x.text===old.text&&x.day===old.day&&x.year===old.year&&x.answer===old.answer));
 const items=N.events(w).filter(x=>x.kind==='Interview');
 assert.equal(items.length,1);assert.equal(items[0].date,article.date);
 assert.equal(items[0].title,article.title);
 console.log('KV-11',goal,promise.result,article.date,article.title,items[0].link);
});
