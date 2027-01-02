import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_deals:D,world_market:M,world_recruitment:R,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);

function handover(){
 const w=structuredClone(sample),{c0:a,c2:s,c95:t}=w.teams,p=s.roster.find(a=>a.id==='p1pqh8h3-0');
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price*3,'Loopbaan',a.id);
 D.tradeOwner21(w,t,51,price);
 const desk=D.office42(w,t);
 assert.ok(desk&&D.validOffice49(desk));
 w.year++;
 const cash=t.cash;
 assert.ok(T.start(desk,s.country,'power',null,0,{},p.id));
 const order=desk.scout;
 assert.deepEqual([order.due,order.price29,order.club29],[5,.43,t.id]);
 assert.equal(+((cash-t.cash)*1000).toFixed(2),430);
 assert.equal(T.orders42(desk)[0],order);
 assert.equal(T.orders42(w).length,0);
 D.tradeOwner21(w,t,-1,0);
 assert.ok(!D.validOffice49(desk));
 assert.equal(t.scouts42[0],order);
 w.day=order.due;
 return {w,a,t,s,p,desk,order};
}

test('H-A07 · bij 50% blijft de betaalde opdracht van de club buiten het oude kantoor',()=>{
 const {w,t,s,p,desk,order}=handover(),cash=t.cash;
 assert.deepEqual(T.orders42(desk),[]);
 assert.equal(T.cancel42(desk,0),false);
 assert.equal(T.start(desk,s.country,'power',null,0,{},s.roster[0].id),false);
 assert.deepEqual(T.filter(desk,t,{name:p.name}),[]);
 T.complete(desk);
 T.reviewAI(desk,t);
 assert.equal(!!order.done,false);
 assert.equal(t.scouts42[0],order);
 assert.equal(t.cash,cash);
 T.reviewAI(w,t);
 assert.equal(T.prior(w,t,p),52);
 assert.equal(T.prior(desk,t,p),0);
 assert.deepEqual(M.survey21(desk,p),{latest:null,gain:0,full:false});
 assert.equal(M.scouting20(desk,t.roster[0]),0);
 assert.equal(T.prior(w,w.teams.c0,p),0);
 assert.equal(t.scoutReports42.length,1);
 assert.equal(t.scoutReports42[0].rows[0].id,p.id);
 assert.equal(t.cash,cash);
});

for(const resume of [false,true])test('H-A07 · verlopen venster laat de betaalde opdracht intact tot de nieuwe trainer het rapport krijgt'+(resume?' na herladen':''),async()=>{
 const {w,t,p,desk,order}=handover();
 assert.doesNotThrow(()=>T.complete(desk));
 assert.equal(!!order.done,false);
 const v=resume?(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w:w;
 const club=v.teams[t.id],cash=club.cash;
 T.reviewAI(v,club);
 T.reviewAI(v,club);
 assert.equal(club.scouts42,undefined);
 assert.equal(club.scoutReports42.length,1);
 const [r]=club.scoutReports42;
 assert.deepEqual([r.club,r.day,r.price29,r.rows[0].id],[club.id,order.due,.43,p.id]);
 assert.equal(club.cash,cash);
 assert.ok(!v.reports15?.some(x=>x.club===club.id));
});

test('H-A07 · de zoeklijst gebruikt een bewaard oud rapport alleen zolang het iets over de speler zegt',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.year+=3;
 const [seller,p]=Object.values(w.teams).filter(s=>s!==t).flatMap(s=>s.roster.map(x=>[s,x]))
  .find(([s,x])=>!R.known42(w,t,x,s));
 const base=R.report9(w,t,p);
 const report={year:w.year-3,day:0,club:t.id,focused21:true,rows:[{id:p.id,owner:seller.id}]};
 w.reports15=[report];
 assert.equal(R.known42(w,t,p,seller),false);
 t.eyes29={[p.id]:[report.year,0,seller.id,52]};
 assert.equal(R.known42(w,t,p,seller),false);
 assert.deepEqual(R.report9(w,t,p),base);
 assert.deepEqual(M.survey21(w,p),{latest:null,gain:0,full:false});
 assert.equal(w.reports15[0],report);
 const computer=structuredClone(w);
 computer.unemployed20={};
 assert.equal(R.known42(computer,computer.teams[t.id],p,seller),false);
 t.eyes29[p.id][0]=report.year=w.year-2;
 assert.equal(R.known42(w,t,p,seller),true);
 assert.equal(M.survey21(w,p).gain,16);
 assert.equal(M.survey21(w,p).latest,report);
 assert.equal(M.survey21(w,p).full,false);
 t.eyes29[p.id][0]=report.year=w.year-3;
 w.watchlist=[{id:p.id}];
 assert.equal(R.known42(w,t,p,seller),true);
 assert.equal(M.survey21(w,p).full,false);
});
