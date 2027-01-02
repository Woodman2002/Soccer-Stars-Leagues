import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

const {core_match:M,core_match_stats:S,core_clock:K,core_physics:P,world_career:C,hall32}=await engine();
const round=await engine('world/game-round.js');
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const ui=await engine('ui/game.js','ui/month.js');
const {world_storage:storage}=ui;
delete globalThis.document; // Een wedstrijdverslag hier heeft geen beeldlader.
const clean=data=>JSON.parse(JSON.stringify(data));

// Vaste teams en massa's uit een bestaande carrière. Alleen de uitgangsposities
// en de handmatige zet zijn gekozen. Alle contacten, xG en goals ontstaan in tick.
// De gastploeg speelt naar links. Schijf 7 is speler 2, schijf 9 is invaller 5.
const opening=oudeBeginstand(23903);
const awayGame=w=>w.fixtures.find(f=>f.type==='league'&&f.a===w.club);
function launch(teams,{mate,rival,other,own=false,kick=false},film=false){
 const m=M.createMatch(...teams,{seed:988,perHalf:6,first:1});
 m.recordReplays=film;
 m.kick=kick;
 assert(M.substitute(m,1,4,5));
 for(const [i,d] of m.board.entries())Object.assign(d,{x:85+65*i,y:i%2?70:407});
 const place=(i,[x,y])=>Object.assign(m.board[i],{x:own?x:P.W-x,y});
 place(7,[520,235]);place(10,[620,235]);
 if(mate)place(9,mate);
 if(other)place(5,other);
 if(rival)place(1,rival);
 for(const [i,d] of m.board.entries())for(const other of m.board.slice(i+1)){
  assert(Math.hypot(d.x-other.x,d.y-other.y)>d.r+other.r);
 }
 assert(M.shoot(m,{slot:7,power:.91,angle:own?0:Math.PI}));
 return m;
}
function roll(m,engine){
 const contacts=[];
 while(m.phase==='rolling'){
  assert(m.shotSteps<1200,'Geen stilstand');
  engine.tick(m,(kind,a,b)=>{
   if(kind!=='disc'||a.side!==-1&&b.side!==-1)return;
   const d=a.side<0?b:a,id=d.side*5+d.slot;
   if(contacts.at(-1)!==id)contacts.push(id);
  });
 }
 return contacts;
}
const oneTwo={mate:[733,236]},viaMate={mate:[760,270]};
const three={mate:[717,269],other:[692,198]};
const scenarios=[
 ['drie spelers, laatste twee krijgen krediet, afmaker met index nul',three,[7,9,5],{finish:0,giver:5}],
 ['rechtstreeks',{},[7]],
 ['ploeggenoot kaatst als laatste',viaMate,[7,9],{finish:5,giver:2}],
 ['ploeggenoot raakt als enige de bal',{mate:[579,235]},[9],{finish:5}],
 ['verdediger buigt af',{rival:[760,270]},[7,1]],
 ['weggeduwde verdediger raakt als enige de bal',{rival:[579,235]},[1]],
 ['invaller kaatst terug naar de schutter',oneTwo,[7,9,7],{giver:5}],
 ['verdediger buigt af na de terugkaats',{mate:[659,248]},[7,9,7,1],{giver:5}],
 ['verdediger buigt af na de afwerking door de invaller',{mate:[665,261]},[7,9,1],{finish:5,giver:2}],
 ['verdediger onderbreekt vóór de schutter',{mate:[659,261]},[7,9,1,7]],
 ['verdediger onderbreekt vóór de invaller',{mate:[713,244]},[7,9,7,1,9],{finish:5}],
 ['invaller raakt de bal opnieuw na de schutter',{mate:[659,236]},[7,9,7,9],{finish:5,giver:2}],
 ['gemiste kans na een terugkaats',{mate:[659,252]},[7,9,7],{miss:true,giver:5}],
 ['gemiste kans via de invaller',{mate:[665,254]},[7,9],{miss:true,giver:2}],
 ['bal via de tegenstander in het eigen doel',{own:true,rival:[760,270]},[7,1]],
 ['bal via de invaller in het eigen doel',{...viaMate,own:true},[7,9]],
 ['terugkaats in het eigen doel',{...oneTwo,own:true},[7,9,7]],
 ['geen geldig doelpunt uit de aftrap',{...oneTwo,kick:true},[7,9,7]]
];

for(const [title,options,path,{finish=2,giver,miss=false}={}] of scenarios)test('Balcontacten · '+title,()=>{
 const f=awayGame(opening),teams=[opening.teams[f.h],opening.teams[f.a]];
 const m=launch(teams,options,true);
 const goal=!options.kick&&!miss,own=!!options.own,assist=goal&&giver!=null;
 // Een JSON-hervatting in de parallelle wedstrijdmotor moet dezelfde uitslag geven.
 const resumed=clean(m);
 assert.deepEqual(roll(m,M),path);
 assert.deepEqual(roll(resumed,round.core_match),path);
 assert.deepEqual(resumed.goals,clean(m.goals));
 assert.deepEqual(resumed.playerEvents,clean(m.playerEvents));
 assert.deepEqual(m.score,[+own,+(goal&&!own)]);
 assert.equal(m.goals.length,+goal);
 assert.equal(m.lastShot.player,teams[1].roster[2].name);
 if(goal){
  assert.equal(m.goals[0].player,teams[1].roster[finish].name);
  assert.equal(m.goals[0].own,own);
  assert.equal(m.goals[0].assist346,assist?teams[1].roster[giver].name:undefined);
 }
 const [action]=m.actions20;
 assert.equal(action.actor,2);
 assert.equal(!!action.assist,assist);
 assert.equal(action.creator,giver);
 assert.equal(action.scorer346,finish===2?undefined:finish);
 const report=S.report21(m);
 assert.equal(report.actions.length,1);
 const [,side,actor,,,,,xg,flags,scoring,,,creator,finisher]=report.actions[0];
 assert.equal(side,1);assert.equal(actor,2);
 assert.equal(!!(flags&256),own);
 assert.equal(scoring,goal?+!own:-1);
 assert.equal(creator,giver??-1);
 assert.equal(finisher,finish===2?undefined:finish);
 assert.equal(report.actions[0].length,finish===2?13:14);
 if(giver!=null)assert(xg>0);
 for(const {s,i,v} of report.rows){
  const partner=s===1&&i===giver,starter=s===1&&i===2;
  assert.equal(v.goals||0,+(s===1&&i===finish&&goal&&!own));
  assert.equal(v.ownGoals||0,+(starter&&own));
  assert.equal(v.assists21||0,+(partner&&assist));
  assert.equal(v.created21||0,+partner);
  assert.equal(v.xa21||0,partner?xg:0);
  assert.equal(v.xg21||0,starter?xg:0);
  assert.equal(v.fires||0,+(starter&&action.attack));
  assert.equal(v.target21||0,+(starter&&action.on));
 }
 assert.equal(report.rows.reduce((n,r)=>n+(r.v.assists21||0),0),+assist);
});

test('Onderbroken schot van voor de wijziging behoudt de oorspronkelijke toekenning',()=>{
 const f=awayGame(opening),teams=[opening.teams[f.h],opening.teams[f.a]];
 const m=launch(teams,viaMate,true);
 while(m.phase==='rolling'&&!m.tracking.touches21.length)M.tick(m);
 assert.deepEqual(m.tracking.touches21,[34]);
 assert.equal(m.tracking.credit346,true);
 const older=clean(m);
 delete older.tracking.credit346;
 delete older.tracking.finish346;
 assert.deepEqual(roll(m,M),[9]);
 assert.deepEqual(roll(older,round.core_match),[9]);
 assert.equal(m.lastShot.digest23,older.lastShot.digest23);
 assert.equal(m.goals[0].player,teams[1].roster[5].name);
 assert.equal(older.goals[0].player,teams[1].roster[2].name);
 assert.equal(older.goals[0].assist346,undefined);
 assert.equal(older.playerEvents[1][2].goals,1);
 assert.equal(older.playerEvents[1][5].goals,0);
 assert.equal(older.playerEvents[1][2].assists21||0,0);
 assert.equal(older.playerEvents[1][2].xa21||0,0);
 assert.deepEqual(S.report21(older).actions[0].slice(12),[-1]);
 assert.deepEqual(S.report21(m).actions[0].slice(12),[2,5]);
});

function record(w,f,options,film){
 const teams=[w.teams[f.h],w.teams[f.a]];
 const m=launch(teams,options,film);
 roll(m,M);
 // Laat de resterende beurten verstrijken zonder extra schoten.
 for(let turns=0;m.phase!=='done';turns++){
  assert(turns<100);
  if(m.phase==='break')M.resumeHalf(m);
  M.advanceAim(m,K.turnLimit(m));
 }
 w.day=w.prepared=f.day;
 assert(C.commitMatch(w,f,m.score,m.winner,m,null,teams));
 assert.equal(C.commitMatch(w,{...f,sc:null},m.score,m.winner,m,null,teams),false);
 const report=S.report21(m);
 const stored=film?f.analysis21:ui.core_match_stats.unpackReport23(f.packed23);
 assert.deepEqual(clean(stored),clean(report));
 assert.deepEqual(ui.core_match_stats.unpackReport23(JSON.stringify(report)),clean(report));
 assert.deepEqual(f.goals,m.goals);
 return stored;
}
for(const [label,shot,passer,finish] of [['terugkaats',oneTwo,5,2],['via maat',viaMate,2,5],['drie spelers',three,5,0]])
for(const film of [true,false])test('Verslag, competitie, loopbaan en back-up · '+label+' · '+(film?'met film':'compact'),async()=>{
 const w=structuredClone(opening),f=awayGame(w),report=record(w,f,shot,film);
 const [action]=report.actions;
 assert.equal(action[12],passer);
 assert.equal(action[13]??action[2],finish);
 const category=hall32.key(f),team=w.teams[f.a],giver=team.roster[passer],scorer=team.roster[finish];
 const row=report.rows.find(x=>x.id===giver.id);
 assert.equal(row.start,passer<5);assert.equal(row.v.assists21,1);
 assert.equal(f.goals[0].player,scorer.name);
 assert.deepEqual(w.globe20.leaders[category],{[scorer.id]:[scorer.name,1,team.id]});
 assert.equal(f.performance[1].find(x=>x.name===giver.name).assists21,1);
 assert.deepEqual(f.summary23[3].map(x=>x[3]),[0,1]);
 assert.equal(w.globe20.measure21[category][giver.id][13],1);
 assert.equal(w.globe20.measure21[category][scorer.id][13],0);
 assert.equal(scorer.seasonStats.goals,1);
 assert.equal(giver.seasonStats.goals,0);
 const file=await storage.backupFile({format:'ssl-backup-1',w});
 const {w:loaded}=await storage.readBackupFile(file);
 assert(storage.validWorld(loaded));
 const saved=loaded.fixtures.find(x=>x.id===f.id);
 assert.equal((saved.analysis21||S.unpackReport23(saved.packed23)).rows.find(x=>x.id===giver.id).v.assists21,1);
 const links={},names=[f.h,f.a].map(id=>w.teams[id].name);
 const html=ui.ui_statistics.matchDetail(saved,names,(p,label)=>label&&p.id?'['+p.id+']':'',links);
 assert.equal(links.assists[0].id,giver.id);
 assert(html.includes('['+scorer.id+']<small class="goalAssist346">Assist · ['+giver.id+']'));
 assert.equal(saved.goals[0].assist346,giver.name);
 // Use this exact physical deflection in the offline browser check.
 if(label==='via maat'&&film&&process.env.SSL_ASSIST_FIXTURE){
  const {writeFile}=await import('node:fs/promises');
  await writeFile(process.env.SSL_ASSIST_FIXTURE,new Uint8Array(await file.arrayBuffer()),{flag:'wx'});
 }
 for(const t of [f.h,f.a])for(const p of loaded.teams[t].roster){
  const assists=+(p.id===giver.id),goals=+(p.id===scorer.id);
  assert.equal(p.life20.assists21||0,assists);
  assert.equal(p.life20.goals||0,goals);
  assert.equal(p.measured?.club?.goals||0,goals);
  const detail=p.life20.detail21?.find(x=>x[0]===w.year&&x[1]===t&&x[2]===category);
  assert.equal(detail?.[6]||0,goals);
  assert.equal(detail?.[7]||0,assists);
  if(assists)assert.equal(detail[9],action[7]);
 }
});

test('Oefenduel heeft een assist in het verslag en telt niet voor officiële clubcijfers',()=>{
 const w=structuredClone(opening);
 assert(C.answerFriendly(w,true));
 const f=w.fixtures.find(x=>x.type==='friendly'&&x.h===w.club);
 const report=record(w,f,oneTwo,true);
 const p=w.teams[f.a].roster[5];
 assert.equal(report.rows.find(x=>x.id===p.id).v.assists21,1);
 assert.equal(f.summary23[3][1][3],1);
 assert.equal(p.life20.assists21||0,0);
 assert.equal(p.life20.detail21?.length||0,0);
});


test('Alleen de doelpuntenmaker verdient de doelpuntenpremie, ook na een kaats',()=>{
 for(const [shot,expected] of [[viaMate,7],[oneTwo,3],[{rival:[760,270]},3],[{...viaMate,own:true},0],[{mate:[665,254]},0]]){
  const balances=[false,true].map(pay=>{
   const w=structuredClone(opening),f=awayGame(w),t=w.teams[f.a];
   if(pay){
    t.roster[2].terms20={goal28:3};
    t.roster[5].terms20={goal28:7};
   }
   record(w,f,shot,false);
   return [t.cash,t.flows?.bonus||0];
  });
  const cents=n=>Math.round(n*100000);
  for(const [i,name] of ['kas','geboekte premies'].entries())
   assert.equal(cents(balances[0][i])-cents(balances[1][i]),cents(expected),name);
 }
});
