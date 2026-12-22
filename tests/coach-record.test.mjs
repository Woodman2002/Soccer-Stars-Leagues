import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_coach_record:R,hall32:H,world_coach_market:M,world_jobs:J,world_international:I,world_deals:D,
 data_nations:N,core_random:{random,hash},world_season_record:archive}=await engine();
const {ui_coach_record:U,world_coach_market:market}=await engine('ui/game.js','ui/career.js');
const world=()=>C.createWorld('c0',123);
const league='league/Nederland/0';
const draw=(day,c='c0')=>[day,c,league,1,1,0,65,0,65,'c2',0,0,0,0];
const helpers={stat:(...pairs)=>JSON.stringify(pairs),num:String,who:String,line15:(...x)=>JSON.stringify(x),label:String,prize:p=>p[1]};

test('alle namenlijsten leveren volledige namen, inclusief accenten en samengestelde namen',()=>{
 const r=random(461),sample=[];
 for(const n of N.nations){
  const names=Array.from({length:80},()=>N.nameFor(n.c,r,true));
  assert.ok(new Set(names).size>40,n.n);
  assert.ok(names.every(s=>s.trim()===s&&s.includes(' ')&&!s.includes('undefined')),n.n);
  sample.push(...names);
  if(n.c==='POR')assert.ok(names.some(s=>s.includes('João')||s.includes('André')));
  assert.equal(R.code(n.n),n.c);
 }
 assert.ok(sample.some(s=>s.split(' ').length>2));
 assert.throws(()=>N.nameFor('???',r,true),RangeError);
});

test('Nederlandse clubs werven in het buitenland en Nederlandse trainers solliciteren ook elders',t=>{
 const count=()=>({in:0,out:0,total:0}),initial=count(),next=count();
 function inspect(stats,team,b){
  assert.ok(R.code(b.origin22),b.id);
  stats.in+=Number(team.country==='Nederland'&&b.origin22!=='Nederland');
  stats.out+=Number(team.country!=='Nederland'&&b.origin22==='Nederland');
  stats.total++;
 }
 for(const seed of [123,555,91834]){
  const w=C.createWorld('c0',seed);
  for(const n of Object.values(w.globe20.nations))assert.ok(R.code(n.coach.origin22));
  const origins=new Set();
  for(const team of Object.values(w.teams)){
   if(team.id===w.club)continue;
   inspect(initial,team,team.boss20);
   origins.add(team.boss20.origin22);
   for(let year=2;year<=6;year++){
    const state={seed,year},b=M.local25(state,team,0);
    inspect(next,team,b);
    assert.deepEqual(b,market.local25(state,team,0));
    // The same identity's skill, age and tactical preference are independent of nationality.
    const {name,origin22,...person}=b;
    const {name:x,origin22:y,...other}=M.local25(state,{...team,country:'Portugal'},0);
    assert.deepEqual(person,other);
   }
  }
  assert.ok(origins.size>Object.keys(N.LEAGUE).length);
 }
 t.diagnostic(JSON.stringify({initial,next}));
 for(const stats of [initial,next])assert.ok(stats.in>0&&stats.out>0);
});

test('oude carrière herstelt alleen aantoonbare fouten en laat identiteit, relaties en contracten ongemoeid',()=>{
 const w=world(),h=w.hall32;
 delete h.origins34;
 const [first,other,third]=Object.values(w.teams).filter(t=>t.country==='Portugal');
 const b=first.boss20,job=structuredClone(b.deal21),foreign=other.boss20;
 const key=hash(w.seed+first.id+'trainer'),fallback=N.nameFor(undefined,random(key));
 Object.assign(b,{name:fallback,origin22:'Portugal'});
 Object.assign(foreign,{name:'Joost van der Graaf',origin22:'Nederland'});
 Object.assign(third.boss20,{name:'Mijn eigen trainer',origin22:'Portugal'});
 const national=w.globe20.nations.nESP.coach;
 delete national.origin22;delete h.people[national.id].o;
 const ex={id:'ex123',name:'Renato Rocha',origin22:'Nederland',rating:50,age:42};
 w.globe20.coaches.push(ex);w.globe20.retired=[['123',ex.name,'POR']];
 H.link(w,b.id,'c',first.id,7,'Eerder dienstverband');
 const links=structuredClone(h.links),spells=structuredClone(h.spells);
 w.day=22;
 w.deals=[{year:1,day:9,id:'old',name:'Voorbeeld',from:'c0',to:first.id,fee:90,type:'Koop'},
  {year:1,day:10,id:'other',name:'Gehuurd',from:'c0',to:first.id,fee:130,type:'Huur'}];
 H.sync(w);
 assert.equal(b.name,N.nameFor('POR',random(key),true));
 assert.equal(h.names[b.id],b.name);assert.notEqual(b.name,fallback);
 assert.equal(foreign.name,'Joost van der Graaf');assert.equal(foreign.origin22,'Nederland');
 assert.equal(third.boss20.name,'Mijn eigen trainer');
 assert.equal(ex.origin22,'Portugal');assert.equal(national.origin22,'Spanje');
 assert.equal(w.track32.fees34.me[0][3],90);
 assert.equal(w.track32.fees34[b.id][0][3],90);
 H.sync(w);
 assert.equal(w.track32.fees34.me.length,1);
 assert.deepEqual(h.spells,spells);assert.deepEqual(h.links,links);assert.deepEqual(b.deal21,job);
});

test('persoonlijke naam en nationaliteit blijven bij een overstap en terugkeer bewaard',()=>{
 let w=world();
 assert.ok(!R.personalise(w,'<script>','POR'));
 assert.ok(!R.personalise(w,'Trainer','???'));
 assert.ok(R.personalise(w,' João   da Conceição ','POR'));
 w=structuredClone(w);
 for(const club of ['c1','c0']){
  w.day+=15;
  J.changeEmployer(w,club,null,true);H.sync(w);
  assert.equal(w.teams[club].boss20.id,'me');
  assert.equal(w.teams[club].boss20.name,'João da Conceição');
  assert.equal(w.hall32.people.me.o,'Portugal');
 }
 assert.deepEqual(w.hall32.spells.filter(s=>s.id==='me').map(s=>[s.c,s.why]),
  [['c0','Overstap'],['c1','Overstap'],['c0',undefined]]);
});

test('ranglijst verwerkt officiële uitslagen en verschuivingen, vacatures negeren reputatiecijfer en rang',()=>{
 const w=world(),t=w.teams.c1,b=H.me(w),initial=R.ranking(w);
 assert.equal(initial,R.ranking(w));assert.equal(R.track(w,'me'),50);
 R.checkpoint(w);
 H.match(w,{type:'league',code:'Nederland/0',day:2,sc:[5,0]},[w.teams.c0,t]);
 assert.ok(R.track(w,'me')>50);
 const latest=R.ranking(w),mine=latest.find(r=>r.id==='me');
 assert.notEqual(latest,initial);
 assert.equal(mine.delta,initial.find(r=>r.id==='me').rank-mine.rank);
 const first=J.suitability(w,t,b);
 Object.assign(b,{reputation:1,rating:1});w.hall32.rank34.me=987;w.teams.c0.manager=1;
 assert.equal(J.suitability(w,t,b),first);
 R.invalidate(w);
 assert.equal(J.suitability(w,t,b),first);
});

test('eigen beoordeling corrigeert voor tegenstand, kleine steekproef en kosten van aanwinsten',()=>{
 const w=world(),b=H.me(w),y=w.track32;
 const sample=(own,rival)=>({...y,form:{me:Array.from({length:10},(_,i)=>[i,'c0',league,2,0,80,rival,0,own])}});
 const easy=R.evidence(sample(80,40)),hard=R.evidence(sample(40,80));
 assert.ok(easy.defence[1]<hard.defence[1]);assert.ok(easy.attack[1]<hard.attack[1]);
 assert.equal(easy.adapt,undefined);assert.equal(hard.adapt[0],10);
 const purchase={id:'me',n:10,miss:0,m:610,marks:8,sum:480,q:64,level:60,wage:1,role:1};
 const value=fee=>R.evidence({...y,moves:[{...purchase,fee}]}).finance[1];
 assert.ok(value(1)>value(100000));
 y.form.me=[draw(0)];
 const before=structuredClone(b.craft32);
 H.development(w);assert.deepEqual(b.craft32,before);assert.ok(!R.samples(w).management.qualified);
 const v=world(),me=H.me(v);
 const start=me.craft32.defence;
 v.track32.form.me=sample(40,80).form.me;
 assert.equal(R.samples(v).defence,undefined);
 H.development(v);
 assert.ok(R.samples(v).defence.qualified);
 assert.ok(Math.abs(start-me.craft32.defence)<=5);
 assert.equal(R.samples(v).defence.n,10);
 const assessed=structuredClone(me.craft32);
 H.development(v);assert.deepEqual(me.craft32,assessed);
});

test('dienstverbanden, titel bij terugkeer, oefenduels, strafschoppen en transfers per periode',()=>{
 const w=world(),y=w.track32,me=w.teams.c0;
 w.day=1;
 H.match(w,{type:'friendly',day:1,sc:[6,0]},[me,w.teams.c1]);
 assert.equal(y.form.me,undefined);
 const fee=(amount,p=w.teams.c1.roster[0])=>H.transaction(w,p,'c1','c0',amount,'Koop');
 fee(100);fee(20,w.teams.c1.roster[1]);
 y.form.me=[draw(2),[3,'c0',league,2,0,60,55,0,70,'c3',0,0,0,1]];
 w.day=5;J.changeEmployer(w,'c1',null,true);H.sync(w);
 y.form.me.push(draw(6,'c1'));
 w.day=10;J.changeEmployer(w,'c0',null,true);H.sync(w);
 fee(550,w.teams.c1.roster[2]);
 y.form.me.push(draw(11),[12,'c0','cup/Nederland',2,2,30,65,0,65,'c2',0,1,0,0]);
 y.prizes.push([league,'C','me','c0',0,0]);
 w.day=17;
 const book=U.dossier(w,'me');
 assert.equal(book.spells.length,3);
 assert.deepEqual(book.entries.map(v=>v.spell),[0,0,0,1,2,2]);
 assert.deepEqual(book.fees.map(f=>[f.fee,f.spell]),[[550,2],[100,0]]);
 const all=U.statistics(w,'me',{c:'c0'},helpers);
 assert.ok(all.includes('["Officieel",4]')&&all.includes('["W / G / V","1 – 3 – 0"]'));
 assert.ok(all.includes('["Competitiepunten",5]')&&all.includes('["Series gewonnen","1 / 1"]'));
 assert.ok(all.includes('["Duels",1]'));
 assert.ok(all.includes('["Thuis","0 – 3 – 0"')&&all.includes('["Uit","1 – 0 – 0"'));
 for(const [spell,n] of [['0',0],['2',1]]){
  assert.ok(U.timeline(w,'me',{spell},helpers).includes('["Teamprijzen",'+n+']'));
  assert.ok(U.statistics(w,'me',{spell},helpers).includes('["Titels / bekers","'+n+' / 0"]'));
 }
});

test('oude uitslagen met betrouwbare thuiszijde en oefenduel uit het compacte archief, geen verzonnen wedstrijden',()=>{
 const w=world(),y=w.track32;
 w.hall32.recordFrom34=1;
 y.form.me=[draw(4).slice(0,13),draw(8).slice(0,13)];
 const match={h:'c2',a:'c0',day:4,sc:[1,1],type:'league',code:'Nederland/0'};
 const friendly={...match,day:1,type:'friendly',summary23:[[['x','X'],['me','Jij']]]};
 w.history=[{year:1,track32:y,scores:[match,friendly,{...friendly,summary23:null,day:2}].map(archive.compactResult)}];
 w.year=2;delete w.track32;H.current(w);
 const before=structuredClone(y),book=U.dossier(w,'me');
 assert.deepEqual(book.entries.map(v=>[v.row[0],v.row[13]]),[[1,1],[4,1],[8,undefined]]);
 assert.deepEqual(y,before);
 assert.ok(U.statistics(w,'me',{s:'1'},helpers).includes('["Duels",1]'));
 assert.ok(U.statistics(w,'me',{s:'2'},helpers).includes('Nog geen officiële duels'));
});

test('de beslissende play-off telt voor de trainer van die wedstrijd bij een tussentijdse wissel',()=>{
 const w=world(),y=w.track32,c='c0',prev=w.teams.c1.boss20.id;
 y.form[prev]=[[100,c,'league/Nederland/1',1,0,40,60,0,61,'c1']];
 y.form.me=[[161,c,'playoff/Nederland',3,2,30,60,0,61,'c2']];
 H.finish(w,{[c]:{place:2,division:1,next:0}});
 assert.equal(y.prizes.find(p=>p[1]==='U')?.[2],'me');
 const count=y.prizes.length;
 H.finish(w,{});assert.equal(y.prizes.length,count);
 assert.ok(!y.prizes.some(p=>p[1]==='T'));
});

test('de actieve bondscoach krijgt de interland, zonder tweede aanstelling of selectie op profielcijfer',()=>{
 const w=world(),side='nPOR',other='nESP';
 R.personalise(w,'João da Conceição','POR');
 w.coach=side;H.sync(w);
 const reserve=w.globe20.nations[side].coach.id;
 assert.equal(R.ranking(w).filter(r=>!!r.national).length,N.nations.length);
 assert.ok(!R.ranking(w).some(r=>r.id===reserve));
 const a=I.generateNational(w,side,[]),b=I.generateNational(w,other,[]);
 assert.equal(a.boss20.name,'João da Conceição');
 H.match(w,{type:'intl',code:'Vriendschap',day:2,sc:[2,1]},[a,b]);
 assert.equal(w.track32.form.me[0][1],side);
 assert.equal(w.track32.form[reserve],undefined);
 const entry=U.dossier(w,'me');
 assert.equal(entry.spells[entry.entries[0].spell].national,true);
 const results=rating=>{
  const v=structuredClone(w),nations=v.globe20.nations;
  v.history=[{year:1,clubs:{},board:{trust:50}}];
  for(const n of Object.values(nations)){n.until=1;n.coach.rating=rating}
  D.season20(v,{});
  assert.equal(nations[side].history[0][1],'João da Conceição');
  assert.equal(nations[side].until,1);
  assert.equal(nations[other].until,5);
  return Object.values(nations).map(n=>n.coach.id);
 };
 assert.deepEqual(results(1),results(99));
});
