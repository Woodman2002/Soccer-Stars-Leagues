import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_prestige:P,world_career:C,world_deals:D,data_pedigree:seed,core_ai:A,core_strategy:T}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {data_identity:I,ui_rivalry:R,ui_prestige:U,world_storage:S,ui_match_effects:E}=await engine('ui/game.js','ui/substitutions.js');
const world=()=>C.createWorld('c23',23618);

test('Alle clubs, wachtrij, rangschikking en uitsluitend onderbouwde koppelingen',()=>{
 const w=world(),all=Object.keys(w.teams);
 assert.equal(all.length,272);
 assert.deepEqual(Object.keys(seed),all);
 assert.deepEqual(Object.keys(I.clubs),all);
 assert.equal(P.table(w).filter(x=>x.team.division===4).length,16);
 for(const id of all){
  assert.ok(I.clubs[id][0]&&/^#[a-f0-9]{6}$/i.test(I.clubs[id][2]));
  assert.ok(seed[id].every(x=>x>=0&&x<=100));
 }
 const duels=new Set();
 for(const [a,b,name,kind,reason] of I.games){
  assert.ok(w.teams[a]&&w.teams[b]&&a!==b&&name&&kind&&reason);
  assert.equal(R.rivalry(b,a),name);
  duels.add([a,b].sort().join('/'));
 }
 assert.equal(duels.size,I.games.length);
 // Same identities in new careers and on the information page. No
 // prestige values, primary rankings or name matching in the simulation.
 assert.deepEqual(new Set(Object.keys(w.globe20.rivals)),duels);
 for(const [a,b] of I.games){
  assert.equal(D.rivalry20(w,a,b),D.rivalry20(w,b,a));
  assert.equal(D.rivalry20(w,a,b),7);
 }
 for(const [id,rivals] of Object.entries(I.primary)){
  assert.ok(rivals.length<=2&&new Set(rivals).size===rivals.length);
  assert.ok(rivals.every(r=>R.duel(id,r)));
 }
 assert.deepEqual(I.primary.c23,['c32','c11']);
 assert.ok(I.primary.c4.includes('c13'));
 w.teams.c32.name='Nieuw <MVV>';w.teams.c32.division=0;
 assert.match(R.links(w,w.teams.c23),/Nieuw &lt;MVV&gt;/);
 assert.match(R.banner(w,{a:'c4',h:'c13'}),/Twentse derby/);
 assert.equal(R.label({...w,custom:true},{h:'c4',a:'c13'}),'');
});

test('Geen terugkoppeling naar het spel, geen vermoeidheid of jeugd in de staart van het gemiddelde',()=>{
 const w=world(),t=w.teams.c23,before=structuredClone(w),q=P.quality(t);
 const list=P.table(w);
 U.screen(w);U.identity(w,t);U.explanation(w,t);U.honours(w,t);
 R.banner(w,{a:'c23',h:'c32',ko:true});assert.deepEqual(w,before);
 assert.ok(list.every((x,i)=>x.prior.rank===x.rank&&(!i||list[i-1].total>=x.total)));
 for(const p of t.roster){p.fit=1;p.injuredUntil=12}
 t.roster.push({contract:2,age:16,power:1,aim:1,mass:1,stamina:1});
 assert.equal(P.quality(t),q);
 assert.deepEqual(P.table(w).map(x=>x.total),list.map(x=>x.total));
});

test('Omgekeerde prestigelijst laat aftrap, acties en uitslag in beide simulaties gelijk',()=>{
 const a=world(),b=structuredClone(a);
 const play=(w,home)=>{
  const f=w.fixtures.find(x=>x.type==='league'&&x.h!==w.club&&x.a!==w.club);
  w.day=f.day;
  // Only swap the three historical components of the display archive.
  w.prestige36.initial[f.h].fill(home,0,3);
  w.prestige36.initial[f.a].fill(100-home,0,3);
  const table=P.table(w),total=id=>table.find(r=>r.id===id).total;
  assert.ok(home?total(f.h)>total(f.a)+80:total(f.a)>total(f.h)+80);
  const m=C.matchFor(w,f);
  assert.ok(m.open18[0]&&m.open18[1]);
  const plans=[0,1].map(s=>T.gamePlan(m,s,true));
  const full=A.simulate(m),quick=C.projectLoad12(w,f,C.matchTeams(w,f));
  assert.ok(quick.quick13&&full.actions20.length>0);
  const record=({public41,open18,actions20,score,stats})=>({public41,open18,actions20,score,stats});
  assert.deepEqual(record(quick),record(full));
  return {plans,match:record(full)};
 };
 assert.deepEqual(play(a,100),play(b,0));
});

test('Oprichting zonder fictieve rivalen of historisch startkapitaal',()=>{
 const w=world();w.private21.cash=10000;
 const msg=D.foundOwner21(w,{country:'Nederland',capital:1000,colour:'#107876',trim:'#f0f0f0',mark:'Ster',vision:'Jeugd',name:'FC Test',short:'FCT',place:'Kerkrade'});
 assert.match(msg,/Club opgericht/);
 const id=w.owner21.active,rows=P.table(w),t=w.teams[id];
 assert.equal(rows.length,273);assert.deepEqual(rows.find(r=>r.id===id).a.slice(0,3),[0,0,0]);
 assert.equal(R.links(w,t),'');assert.equal(R.label(w,{h:t.id,a:'c23'}),'');
 assert.match(U.identity(w,t),/Opgericht/);
});

test('Eén eindstand, een beker en hoogstens één Europese uitslag',()=>{
 const t={country:'Nederland',id:'c0'},r={division:0,place:1},national={Nederland:'c0'};
 const league=P.season(t,r,{}),cup=P.season(t,r,national,{cup:5});
 assert.deepEqual(league,P.season(t,{...r,next:0},{}));
 assert.ok(league[0]>P.season(t,{division:3,place:1,next:2},{})[0]);
 assert.ok(league[0]>P.season(t,{division:0,place:2},{})[0]);
 assert.equal(cup[0]-league[0],12);
 assert.deepEqual(cup,P.season(t,r,national,{}));
 assert.equal(P.season(t,{...r,uncontested22:true},{})[0],0);
 for(const [i,name] of ['Champions League','Europa League','Conference League'].entries()){
  const entry={...r,europe:i};
  const win=P.season(t,entry,{[name]:t.id},{stage:5,points:9});
  assert.equal(win[1],[100,72,49][i]);
  assert.ok(win[1]>P.season(t,entry,{},{stage:5})[1]);
  assert.equal(win[0],league[0]);
 }
 const f={h:'c0',a:'c1',sc:[1,0],type:'euro',code:'1',stage:0};
 assert.deepEqual(P.results({reports:[f]}),P.results({scores:[['c0','c1',1,0,33,'euro','1',0]]}));
 assert.equal(P.results({fixtures:[f,{...f,tie21:'extra'}]}).c0.points,3);
});

test('Tachtig meetjaren, verval, bestendigheid en gevoeligheid voor prestaties',()=>{
 const hi=[99,95,98,81],lo=[10,0,0,41];
 const series=(a,d,e)=>Array.from({length:80},()=>{
  a=P.advance(a,d,e,65);return P.score(a);
 });
 for(const [d,e] of [[15,0],[64,30],[95,98]]){
  const high=series(hi,d,e),low=series(lo,d,e);
  assert.ok(Math.abs(high.at(-1)-low.at(-1))<.11);
  assert.ok(high.concat(low).every(x=>x>=0&&x<=100));
  assert.equal(high.at(-1),high.at(-2));
 }
 assert.ok(series(hi,15,0).at(-1)<P.score(hi));
 assert.ok(series(lo,95,98)[0]<series(lo,95,98)[5]);
 assert.ok(series(lo,95,98).at(-1)>series(hi,15,0).at(-1));
});

test('Oude carrière, podiumstrijd, records en meetreeksen na herladen',()=>{
 const w=world(),t=w.teams.c23;delete w.prestige36;
 const clubs={c23:{division:2,place:1,next:1},c33:{division:2,place:2,next:2}};
 const h={clubs,year:1,winners:{Nederland:'c23'},scores:[['c23','c33',4,0,89,'league','Nederland',1]],reports:[]};
 w.history=[h];w.year=2;const old=JSON.stringify(h);
 assert.equal(R.contenders(w,'c23','c33'),false);
 P.start(w);assert.ok(w.prestige36.legacy);
 const {prestige36,...retained}=h;assert.equal(JSON.stringify(retained),old);
 const preciseCopy=x=>JSON.parse(JSON.stringify(x));
 assert.deepEqual(preciseCopy(w).history[0].prestige36,prestige36);
 assert.ok(preciseCopy(w).history[0].prestige36.c23[0]>prestige36.c33[0]);
 const html=U.honours(w,t);assert.match(html,/Divisie 3/);assert.match(html,/Beker Nederland/);assert.match(html,/4–0/);
 w.history.unshift({...h,year:2});assert.equal(R.contenders(w,'c23','c33'),true);
 assert.equal(R.duel('c23','c33'),undefined);
 const a=world();assert.ok(S.validWorld(a));
 const copy=preciseCopy(a);copy.prestige36.initial.c23[0]=-1;assert.equal(S.validWorld(copy),false);
 const first=structuredClone(a.prestige36);
 a.day=30;P.start(a);assert.deepEqual(a.prestige36,first);
});

test('Wedstrijdsfeer blijft buiten de wedstrijd en de boekhouding',()=>{
 const w=world(),f=w.fixtures.find(x=>x.type==='league'&&(x.a===w.club||x.h===w.club));
 const m=C.matchFor(w,f),before=structuredClone({w,m});
 E.describe23(m,f,'Limburgse derby');
 assert.equal(E.arenaOccasion(m),'Limburgse derby');
 assert.match(E.context23(m),/Limburgse derby/);
 assert.deepEqual({w,m},before);
});

test('Loopbaan bewaart haar eigen start en kan punten winnen maar plaatsen verliezen',()=>{
 const w=world(),id='c23',row=P.table(w).find(r=>r.id===id);
 const previous=structuredClone(w.prestige36.initial);
 const initial=seed[id];seed[id]=[100,100,100];
 try{assert.deepEqual(P.table(w).find(r=>r.id===id).a,row.a)}
 finally{seed[id]=initial}
 const stronger=structuredClone(previous);
 stronger[id][0]+=1;
 for(const other in stronger)if(other!==id)stronger[other]=[100,100,100,100];
 w.history=[{year:1,prestige36:stronger}];w.year++;
 const now=P.table(w).find(r=>r.id===id);
 assert.ok(now.rank>row.rank&&now.total>row.total);
 assert.equal(now.prior.total,row.total);
 assert.equal(now.reference,'carrièrestart');
 w.history.unshift({year:2,prestige36:stronger});w.year++;
 assert.equal(P.table(w)[0].reference,'einde S1');
});
