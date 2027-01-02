import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {media,recovery,C,D,F,M} from './financieel32.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_news:N,ui_desk:B,world_storage:S}=await engine('ui/game.js','ui/career.js');
const restore=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
test('Nieuws van vandaag is niet hetzelfde als dezelfde formulering gisteren of over een andere speler',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,p=t.roster[0],q=t.roster[1];
 const text='Een nieuw contract bij '+t.name+'.';
 const add=(id=p.id)=>D.news20(w,'Contract',text,t.id,id);
 add();add();add(q.id);
 for(let i=0;i<24;i++)D.news20(w,'Bestuur','Overleg '+i,t.id);
 add();w.day++;add();
 const matches=()=>w.globe20.news.filter(r=>r[3]===text).map(r=>[r[1],r[5]]);
 assert.deepEqual(matches(),[[1,p.id],[0,q.id],[0,p.id]]);
 assert.equal(N.events(w).filter(x=>x.title===text).length,3);
});
test('Een openbare herbeoordeling verschijnt eenmaal in de krant en blijft na het wegvallen van de korte koppenlijst beschikbaar',async()=>{
 const {w,t,msg,item}=recovery();
 const articles=w=>N.events(w).filter(x=>x.kind==='Toezicht'&&x.teams.includes(t.id));
 const [publication]=articles(w);
 assert.equal(publication.title,msg);
 assert.equal(publication.date,item.day);
 assert.match(publication.source,/Licentiecommissie/);
 assert.equal(publication.link,'toezicht11:club:'+t.id);
 assert.ok(publication.financial);
 const original=structuredClone(w.globe20.news);
 w.globe20.yearly=[{year:w.year,news:original}];
 assert.equal(articles(w).length,1);
 for(let i=0;i<185;i++)D.news20(w,'Bestuur','Overleg '+i,t.id);
 assert.equal(w.globe20.news.length,180);
 w.globe20.yearly=[];
 assert.equal(articles(w).length,1);
 const resumed=await restore(w);
 assert.deepEqual(articles(resumed),articles(w));
 resumed.day--;
 assert.equal(articles(resumed).length,0);
});
test('Een privébod wordt pas openbaar na een echte financiële handtekening. De brief houdt slechts één actieve termijn.',async()=>{
 const {w,t,a,n}=media();
 const news=w=>N.events(w).filter(x=>x.teams.includes(t.id)&&x.title.includes('mediarechten'));
 const agenda=w=>B.mailbox(w,'Actie nodig').includes('Bod op mediarechten');
 const control=structuredClone(w);
 assert.equal(news(w).length,0);
 assert.ok(B.mailbox(w,'Financiën').includes(n.msg)&&!B.mailbox(w,'Transfers').includes(n.msg));
 assert.ok(agenda(w));assert.match(B.letter(w,n),/Geld:Overzicht:media44/);
 assert.deepEqual(w,control);
 const before=t.cash;
 assert.ok(F.decideMedia44(w,t,true,F.mediaKey44(a)));
 assert.ok(F.decideMedia44(control,control.teams[t.id],true,F.mediaKey44(a)));
 assert.deepEqual(w,control);
 assert.equal(t.cash,F.round9(before+a.advance));
 const resumed=await restore(w);
 for(const state of [w,resumed]){
  const rows=news(state),item=state.news.find(x=>x.msg===n.msg);
  assert.equal(rows.length,1);assert.equal(rows[0].date,2);assert.ok(rows[0].financial);
  assert.match(rows[0].source,/Bestuur/);
  assert.ok(!agenda(state));
  const html=B.letter(state,item);
  assert.match(html,/Aanvaard/);assert.doesNotMatch(html,/Beslis bij Geld|Reageer uiterlijk|Biedingen/);
  assert.equal(state.teams[t.id].cash,t.cash);
 }
});
test('Een vervallen bod blijft terugleesbaar zonder nog een opdracht aan de oud-eigenaar',()=>{
 const {w,t,a,n}=media();
 assert.ok(F.decideMedia44(w,t,false,F.mediaKey44(a)));
 assert.match(B.letter(w,n),/Afgewezen/);
 assert.doesNotMatch(B.letter(w,n),/Beslis bij Geld|Reageer uiterlijk|Biedingen/);
 assert.ok(!N.events(w).some(x=>x.teams.includes(t.id)&&x.title.includes('mediarechten')));
 const prior=structuredClone(n);
 delete prior.owner32;delete prior.office32;
 w.year++;
 assert.doesNotMatch(B.letter(w,prior),/Geld:|Reageer uiterlijk|Biedingen/);
});
test('Een installatie herstellen, een periode zonder sponsor en een noodverkoop leveren geen medisch of transferbericht op',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 for(const text of ['Stadion · defecte installatie hersteld voor € 7.000','nog geen hoofdsponsor. Kies vóór dag 18 bij Geld een voorstel om dit seizoen sponsoring te ontvangen.',
  'noodverkoop Stadion voor € 85.000','Jaarafrekening na jouw toestemming. De rekening is betaald.']){
  const n=M.note(w,t.name+' · '+text,t.id);
  assert.equal(B.category(n.msg),'Financiën');
  assert.match(B.letter(w,n),/Geld:/);
  assert.doesNotMatch(B.letter(w,n),/Fitheid|Biedingen/);
 }
 assert.equal(B.category('Marc Janssen is hersteld na zijn blessure.'),'Medisch');
});
test('Een sponsorherinnering volgt de overdracht aan het bestuur, herroeping en daadwerkelijke ondertekening',()=>{
 const {w,t}=media();
 w.day=14;
 F.saleDay9(w);
 const reminder=w.news.find(x=>x.msg.includes('nog geen hoofdsponsor'));
 assert.ok(reminder);
 const letter=()=>B.letter(w,reminder);
 const count=()=>B.mailCount49(w,true);
 assert.match(letter(),/office42:Geld:Overzicht:sponsors42/);
 assert.equal(count(),1);
 F.sponsorAction42(w,t,'delegate',t.id);
 assert.equal(count(),0);assert.match(letter(),/Het bestuur beslist/);
 F.sponsorAction42(w,t,'revoke',t.id);
 assert.equal(count(),1);
 F.sponsorAction42(w,t,'search');
 F.sponsorAction42(w,t,'sign',0);
 assert.ok(t.sponsor42.signed);
 assert.equal(count(),0);
 assert.ok(letter().includes(t.sponsor42.signed.name));
 assert.doesNotMatch(letter(),/nog geen hoofdsponsor|Kies vóór|Reageer uiterlijk/);
});
test('Een wettelijke tweede uitspraak met dezelfde bewoording krijgt een eigen datum. De oorzaak wordt niet afgeleid uit de huidige clubkas.',()=>{
 const {w,t,msg,item}=recovery();
 w.day+=7;
 const next={...item,day:w.day};
 w.decisions11.push(next);
 w.globe20.news=[];
 const rows=()=>N.events(w).filter(x=>x.teams.includes(t.id)&&x.title===msg);
 assert.deepEqual(rows().map(x=>x.date),[28,21]);
 assert.ok(rows().every(x=>x.source==='Register · Licentiecommissie'));
 const history=rows();
 t.cash=-1e6;
 assert.deepEqual(rows(),history);
});
