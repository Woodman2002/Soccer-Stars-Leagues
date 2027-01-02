import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import {checkClubYear49} from '../tools/clubjaar49.mjs';
const {world_prestige:P,world_season_record:Y}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_competition_guide:G,ui_tournament_panels:B,ui_prestige:U,ui_news:N}=await engine('ui/game.js','ui/career.js');
const id='c26';
const book=[17,8.577,0,110,0,0,0];
const year=()=>({year:5,clubs:{},winners:{},reports:[],scores:[],unrankedMoney22:{[id]:book.slice()},profit44:{[id]:16.84}});
const estate=()=>({id,year:5,day:172,closed:false,restarted43:6});

test('Geen inschrijving is zichtbaar in het jaarboek en het clubprestige, zonder plaats of titel',()=>{
 const w=oudeBeginstand(23901),t=w.teams[id],h=year();
 // Use real identities, with two clearly distinguishable administrative states.
 w.history=[h,{...year(),year:4,clubs:{[id]:{division:3,place:5,next:4,admitted42:false}}}];
 w.year=6;w.estates22=[estate()];
 h.prestige36={[id]:[19.342,.429,11.991,28]};
 P.start(w);
 const before=JSON.stringify([w.history,w.estates22]);
 assert.deepEqual(Y.archiveLines(h,id),[]);
 assert.equal(G.admission49(w,h,id),undefined);
 assert.ok(G.archiveLines49(w,w.history[1],id).includes('Geen inschrijving bij de controle'));
 assert.match(G.archiveLines49(w,h,id).join(' '),/Niet ingeschreven.*Failliet verklaard op 24 dec.*Doorstart in seizoen 6/);
 const html=B.archiveView(w,h.year,id);
 assert.match(html,/Vitesse · S5/);
 assert.match(html,/Niet ingeschreven.*Geen eindklassering/);
 assert.match(html,/Jaarcijfers · S5/);
 assert.doesNotMatch(html,/standing33|Kampioen Divisie|Plaats (0|null|undefined)/);
 assert.match(N.year32(w,id),/Terugblik · S5 · Vitesse.*Niet ingeschreven.*Failliet verklaard/);
 const explanation=U.explanation(w,t);
 assert.match(explanation,/Seizoen 5<\/h3>.*Failliet verklaard/);
 assert.doesNotMatch(explanation,/Seizoen 4<\/h3>|Plaats 5/);
 assert.equal(JSON.stringify([w.history,w.estates22]),before);
 // A mid-season withdrawal has no finish. The restart is not a sporting relegation.
 h.clubs.c23={division:2,place:null,next:4,withdrawn11:35,licence:{action:'bankrupt'}};
 const withdrawn=B.archiveView(w,h.year,'c23');
 assert.match(withdrawn,/Teruggetrokken/);
 assert.doesNotMatch(withdrawn,/Degradatie/);
 h.clubs.c33={division:4,next:4,place:1,uncontested22:true};
 assert.match(N.year32(w,'c33'),/Geen tegenstander/);
 assert.doesNotMatch(N.year32(w,'c33'),/plaats 1/);
 assert.doesNotMatch(N.year32(w,'c23'),/plaats|Degradatie/);
 assert.equal(N.year32(w,'c0'),'');
 // The season must remain selectable after a founder loses the club.
 w.defunct22={[id]:{...t,year:5}};delete w.teams[id];
 Object.assign(w.estates22[0],{closed:true,restarted43:undefined});
 const gone=B.archiveView(w,h.year,id);
 assert.match(gone,/De club is opgeheven/);
 assert.doesNotMatch(gone,/Doorstart/);
});

test('Afwezige gegevens, een actueel faillissement en oudere ranglijsten blijven van elkaar gescheiden',()=>{
 const h=year(),w={year:6,estates22:[{...estate(),year:4}],history:[h]};
 assert.deepEqual(G.archiveLines49(w,h,id),['Niet ingeschreven voor de competitie. Geen eindklassering.']);
 delete h.unrankedMoney22;
 assert.deepEqual(G.archiveLines49(w,h,id),[]);
 w.estates22=[{id,year:5}];
 assert.deepEqual(G.archiveLines49(w,h,id),['Failliet verklaard.']);
 w.estates22=[];
 Object.assign(h,{club:id,rank:3,division:1,nextDivision:1});
 assert.deepEqual(G.archiveLines49(w,h,id),['Plaats 3 · Divisie 2']);
 h.unrankedMoney22={[id]:[0,0,0,0,0,0,0]};
 assert.equal(Y.unranked49(h,id),false);
 const active={year:5,finished:true,teams:{[id]:{pending22:true}}};
 assert.match(G.archiveLines49(active,{year:5},id).join(' '),/Geen eindklassering/);
 active.withdrawals22=[{club:id,year:5,division:2,day:35}];
 assert.deepEqual(G.archiveLines49(active,{year:5},id),['Teruggetrokken uit Divisie 3 op dag 35.']);
});

test('Oudere carrière houdt de eerdere meting en verwerkt het jaar zonder inschrijving precies eenmaal',()=>{
 const h=year(),start=[28.444,.671,10.579,55.4],t={id,country:'Nederland',division:4,roster:[]};
 const w={year:6,day:0,teams:{[id]:t},history:[h,{year:4,clubs:{[id]:{division:3,place:5}},prestige36:{[id]:[...start]}}]};
 P.start(w);
 assert.deepEqual(w.history[1].prestige36[id],start);
 assert.deepEqual(h.prestige36[id],P.advance(start,0,0,0));
 assert.deepEqual(h.prestige36[id].slice(0,3),[19.342,.429,11.991]);
 assert.equal(h.clubs[id],undefined);
 const copy=JSON.stringify(w);P.start(w);assert.equal(JSON.stringify(w),copy);
 const empty=JSON.parse(copy);delete empty.prestige36;
 delete empty.history[0].prestige36;delete empty.history[0].unrankedMoney22;
 P.start(empty);
 assert.equal(empty.history[0].prestige36[id],undefined);
});

test('Een bestaande meting van een opgeheven club blijft behouden bij een onvolledige import',()=>{
 const data={c272:[37.8,2,14.2,46],c273:[1,0,2,0],c274:[1,257,2,0],c275:[2,0,1,0]};
 const h={year:4,clubs:{},prestige36:structuredClone(data)};
 const w={year:6,teams:{},history:[h],defunct22:{
  c272:{id:'c272',year:4,founded21:{year:3}},
  c273:{id:'c273',year:3,founded21:{year:1}},
  c274:{id:'c274',year:4,founded21:{year:2}},
  c275:{id:'c275',year:5,founded21:{year:5}}
 }};
 P.start(w);
 assert.deepEqual(h.prestige36,{c272:data.c272});
 assert.deepEqual(w.prestige36.initial,{});
});

test('Jaarcontrole weigert ontbrekende echte uitslagen en vermenging van boeken met eindstanden',()=>{
 const t={id,name:'Vitesse',country:'Nederland',division:4,pending22:true};
 const w={year:5,pyramid:{Nederland:[[],[],[],[],[]]},fixtures:[]};
 const h=year();h.prestige36={[id]:[19.342,.429,11.991,28]};
 const s={division:4,ledger:{year:5,closing:17,payroll:8.577,europe:0,sales:110,balance9:{profit:16.84}}};
 const next={teams:{[id]:s},history:[h],estates22:[estate()]};
 const check=()=>checkClubYear49(w,next,t);
 assert.equal(check().status,'niet ingeschreven');
 assert.equal(check().restart,6);
 assert.deepEqual(check().prestige,h.prestige36[id]);
 assert.equal(check().profit,16.84);
 t.pending22=false;assert.throws(check,/onverklaard/);t.pending22=true;
 const [saved]=h.unrankedMoney22[id].splice(0,1,18);assert.throws(check,/jaarcijfers/);
 h.unrankedMoney22[id][0]=saved;
 w.fixtures=[{h:id,a:'c33',type:'wait',sc:[1,0]}];assert.throws(check,/uitslag zonder inschrijving/);
 w.fixtures=[];
 delete h.unrankedMoney22;assert.throws(check,/financieel jaar/);
 w.pyramid.Nederland[4]=[id];delete t.pending22;
 assert.throws(check,/eindstand ontbreekt/);
 h.clubs[id]={division:4,next:4,place:1,uncontested22:true,money:book};
 assert.equal(check().status,'geen tegenstander');
 w.pyramid.Nederland[4].push('c33');assert.throws(check,/tegenstanders/);
 w.pyramid.Nederland[4].pop();
 h.clubs[id].withdrawn11=35;assert.throws(check,/terugtrekking zonder/);
 delete h.clubs[id].withdrawn11;
 h.unrankedMoney22={[id]:book};assert.throws(check,/twee financiële/);delete h.unrankedMoney22;
 w.pyramid.Nederland[4]=[];t.pending22=true;t.withdrawn22=5;
 w.withdrawals22=[{year:5,day:35,club:id,division:2}];
 h.clubs[id]={division:2,next:4,place:null,withdrawn11:35,money:book};
 assert.throws(check,/dag van faillissement/);
 next.estates22[0].day=35;
 assert.equal(check().status,'teruggetrokken');
 w.withdrawals22[0].unregistered49=true;
 assert.throws(check,/inschrijving/);
 h.clubs[id].unregistered49=true;
 assert.equal(check().status,'niet ingeschreven');
 w.fixtures=[{h:id,a:'c33',type:'wait',withdrawn22:true,sc:[1,0]}];
 assert.throws(check,/uitslag zonder inschrijving/);
 w.fixtures=[];
 assert.equal(check().division,2);
});

test('Een gemiste inschrijving gevolgd door faillissement wordt geen deelname of terugtrekking',()=>{
 const w=oudeBeginstand(23901),t=w.teams[id],h=year();
 const past={...year(),year:4,clubs:{[id]:{division:3,place:5,next:4,admitted42:false}}};
 w.year=5;w.registered42=5;w.day=35;w.history=[past];
 t.division=4;t.pending22=true;t.withdrawn22=5;
 w.withdrawals22=[{year:5,day:35,club:id,division:4,unregistered49:true}];
 assert.match(G.emptyProgramme49(w,t),/Niet ingeschreven.*Failliet verklaard op dag 35/);
 delete h.unrankedMoney22;
 w.estates22=[{...estate(),day:35}];
 assert.match(G.archiveLines49(w,h,id).join(' '),/Niet ingeschreven.*Failliet verklaard/);
 h.clubs[id]={division:4,next:4,place:null,withdrawn11:35,licence:{action:'bankrupt'},unregistered49:true,money:book};
 w.history=[h,past];w.year=6;
 assert.equal(G.admission49(w,past,id).admitted42,false);
 assert.doesNotMatch(B.archiveView(w,h.year,id),/standing33/);
 assert.equal(G.archiveLines49(w,h,id).join(' ').match(/Failliet/g).length,1);
 for(const text of [Y.archiveLines(h,id).join(' '),B.archiveView(w,h.year,id),N.year32(w,id)]){
  assert.match(text,/Niet ingeschreven/);
  assert.doesNotMatch(text,/Teruggetrokken|teruggetrokken|Alsnog ingeschreven|Degradatie|Plaats null/);
 }
});

test('Vrijwillige opbouw geldt alleen in het gekozen jaar en overleeft het verdwijnen van de club',()=>{
 const h=year(),w={year:8,teams:{[id]:{founded21:{wait42:5}}}};
 const building=['Vrijwillig opbouwjaar. Geen eindklassering.'];
 assert.deepEqual(G.archiveLines49(w,h,id),building);
 assert.deepEqual(G.archiveLines49(w,{...h,year:6},id),['Niet ingeschreven voor de competitie. Geen eindklassering.']);
 h.heritage42={[id]:{preparing49:true}};
 w.teams={};
 assert.deepEqual(G.archiveLines49(w,h,id),building);
 const expired={...h,year:4,heritage42:{[id]:{}}};
 assert.deepEqual(G.archiveLines49(w,expired,id),['Niet ingeschreven voor de competitie. Geen eindklassering.']);
});
