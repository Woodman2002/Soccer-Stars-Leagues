import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_career:C,ui_club_dossier:club,ui_competition_guide:G,ui_accounts:B,ui_shared:H}=await engine(
 'ui/game.js','ui/career.js',source=>source.replace('return {clubDossier,','return {transfers345,oldGames345,scoreLine,played345,ribbon345,clubDossier,'));
const w=C.createWorld('c23',23618);
test('Een volledige transferlijst, ook voorbij het nieuwsvenster, met huur en vrijgekomen spelers',()=>{
 const t=w.teams.c16,[p,q,r]=t.roster;
 const external=Object.values(w.globe20.nations).find(n=>n.employer42).employer42;
 const row=[1,6,p.id,p.name,'c23',t.id,103,'Huur'];
 const old=[1,3,q.id,q.name,t.id,external.id,350,'Verkoop'];
 const feed={year:1,day:6,id:p.id,name:p.name,from:'c23',to:t.id,fee:103,type:'Huur'};
 const free={year:1,day:7,id:r.id,name:r.name,from:'free',to:t.id,fee:0,type:'Transfervrij'};
 const copy={...w,globe20:{...w.globe20,transfers:[row,old]},deals:[free,feed]};
 const html=club.transfers345(copy,t);
 assert.equal((html.match(/class="trade345"/g)||[]).length,3);
 assert.ok(html.includes('Gehuurd')&&html.includes('Transfervrij')&&html.includes(H.esc(external.name)));
 assert.ok(html.indexOf(r.name)<html.indexOf(p.name)&&html.indexOf(p.name)<html.indexOf(q.name));
 assert.match(html,/€\s0</);
 assert.ok(html.includes('clubview:c23')&&html.includes('clubplayer345:'+q.id));
 assert.equal(club.transfers345({...copy,deals:[]},w.teams.c23).includes('Verhuurd'),true);
 assert.equal(club.transfers345({...copy,globe20:{}},t).includes(p.name),true);
});
test('Alleen de bevoegde clubleiding ziet de interne loonruimte, ook na een baanwissel',()=>{
 const id=w.club,t=w.teams[id];
 const policy11={room:.55,before:310,after:250,available:163,capacity:151,risk:.4};
 const h={year:1,clubs:{[id]:{place:8,division:2,next:3,policy11,money:[221,250,0,50,40,0,0]}},profit44:{[id]:-15}};
 const freeze=structuredClone(h);
 const text=view=>G.archiveLines49(view,h,id).join(' ');
 assert.match(text(w),/Begrote ruimte/);
 for(const other of [{...w,club:'c16'},{...w,unemployed20:true}]){
  assert.match(text(other),/Degradatie/);
  assert.doesNotMatch(text(other),/spelerslonen|Begrote ruimte/);
  const html=B.financesOf({...other,history:[h]},t);
  assert.match(html,/Jaarresultaat S1/);
  assert.doesNotMatch(html,/Begroting bij huidige selectie|Begrote ruimte/);
 }
 assert.deepEqual(h,freeze);
});
test('Competitie, officiële wedstrijden en archief onderscheiden gespeelde duels van reglementaire uitslagen',()=>{
 const id=w.club,t=w.teams[id],league=w.fixtures.find(f=>f.type==='league'&&f.h===id);
 const first={...league,day:4,sc:[3,2]},cup={...league,type:'cup',h:league.a,a:id,day:7,sc:[1,2]};
 const list=[first,cup,{...first,day:5,type:'friendly'}, {...first,day:9,forfeit14:{reason:'te weinig spelers'}}];
 const games=club.played345({...w,fixtures:list},id);
 assert.deepEqual(games,[first,cup]);
 assert.deepEqual(club.scoreLine(games,id),{gp:2,w:2,d:0,l:0,gf:5,ga:3});
 assert.match(club.ribbon345({...w,fixtures:[first,cup]},t),/<b>3<\/b>Punten/);
 const score=f=>[f.h,f.a,...f.sc,f.day,f.type,f.code,f.stage];
 const older=club.oldGames345({year:1,reports:[first],scores:[score(first),score(cup)]},id);
 assert.deepEqual(older.map(f=>f.route),['oldreport:1:0','archscore:1:1']);
});
