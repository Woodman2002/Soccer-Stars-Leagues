import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_deals:D,world_market:M,world_storage:S,world_recruitment:R,ui_player_profile:P,
 ui_transfer_terms:T,ui_market_filters:F,ui_desk:B}=await engine('ui/game.js','ui/career.js');

test('Basiskennis per speler, gebouwstaat, rapport en bovengrens blijven aparte grootheden',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,[p,q]=w.teams.c1.roster;
 t.facilities.scouting=0;
 t.site37.scouting.state=84;
 t.boss20.craft32.market=58;
 assert.deepEqual(M.scoutingBase49(t),{network:33,staff:7,total:40});
 assert.equal(M.scouting20(w,p),40);
 assert.equal(M.scouting20(w,q),40);
 assert.match(T.knowledgeBasis49(t),/40%.*33.*7/);
 w.reports15=[{club:t.id,year:w.year,focused21:true,rows:[{id:p.id}]}];
 assert.equal(M.scouting20(w,p),92);
 assert.match(T.knowledgeBasis49(t,M.scouting20(w,p)),/52 punten/);
 assert.equal(M.scouting20(w,q),40);
 t.facilities.scouting=2;
 assert.equal(M.scouting20(w,p),97);
 assert.equal(M.scouting20(w,q),50);
 assert.equal(M.scouting20(w,t.roster[0]),100);
 t.site37.scouting.state=46;
 const worn=M.scouting20(w,q);
 assert.ok(worn<50&&worn>40);
 assert.equal(R.observation42(w,t,q).confidence,worn);
 t.absent9=['scouting'];
 assert.equal(M.scouting20(w,q),25);
});

test('Eén raming voor de eigen selectie, marges voor andere clubs, ook na herladen',async()=>{
 for(const seed of [23901,123]){
  const w=oudeBeginstand(seed),t=w.teams.c0,p=t.roster[0],x=w.teams.c1.roster[0];
  const own=D.potential12(w,t,p),other=D.potential12(w,t,x);
  const range=other.low+'–'+other.high;
  assert.equal(T.grade20(w,p,'potential'),own.estimate);
  assert.ok(P.season12(w,p).includes('Potentie volgens je staf</span><b>'+own.estimate+'</b>'));
  assert.ok(B.squadTable(w,t,'potential').includes('<strong>'+own.estimate+'</strong>'));
  assert.equal(T.grade20(w,x,'potential'),range);
  const profile=P.playerDetails(x,w);
  assert.ok(profile.includes('Geschat potentieel</span><b>'+range+'</b>'));
  assert.ok(!profile.includes('piek rond'));
  assert.ok(own.low<own.high);
  const loaded=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
  assert.equal(T.grade20(loaded,loaded.teams.c0.roster[0],'potential'),own.estimate);
  assert.equal(T.grade20(loaded,loaded.teams.c1.roster[0],'potential'),range);
  loaded.unemployed20={year:w.year};
  assert.match(T.grade20(loaded,loaded.teams.c0.roster[0],'potential'),/^\d+–\d+$/);
 }
});

test('De markt onderscheidt te weinig kasgeld van een bestuurslimiet',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0,x=w.teams.c1.roster[0];
 t.cash=-6.644;
 const red=F.marketQuote(w,'c1',x,false);
 assert.equal(red.safe,false);
 assert.match(red.tag,/Te weinig geld/);
 t.cash=999999;
 t.policy21={transfer:0,cap:null};
 const blocked=F.marketQuote(w,'c1',x,false);
 assert.equal(blocked.safe,false);
 assert.match(blocked.tag,/bestuursbudget/);
 assert.equal(blocked.cost,red.cost);
 t.policy21.transfer=null;
 assert.equal(F.marketQuote(w,'c1',x,false).safe,true);
});
