import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_coach_talk:T,world_jobs:J,world_deals:D,world_market:M,hall32:H,world_competitions:L,world_coach_finance:F}=await engine();
const {world_storage:S,ui_coach_talk:U,ui_desk:V,ui_club_start:B}=await engine('ui/game.js','ui/career.js');
const free=C.createWorld(null,13),club=C.createWorld('c0',13);
function setup(w,id){
 const t=w.teams[id];
 J.cover(w,t);
 Object.assign(t.board20,{youth:.85,finance:.2,immediate:.7,risk:.2});
 t.clubStyle=.8;
 return t
}
const opinion={freedom:2,plan:'jeugd',policy:'kas bewaken',style:'aanvallen',target:'volgens plan',horizon:'direct resultaat'};
function respond(w){
 const duty=[];
 J.coachInterest(w,duty);
 return duty
}
test('17-15 · tegelijk antwoord krijgen, onderdelen van het plan, afwijzing los van een volgende aanvraag',()=>{
 let w=structuredClone(free);w.day=40;
 for(const id of ['c3','c4']){
  setup(w,id);
  assert.ok(T.apply(w,id,opinion));
 }
 H.sync(w);
 w.teams.c4.cash=-500;
 w.day=44;
 const duty=respond(w);
 assert.equal(duty.length,2);
 for(const d of duty)M.note(w,d.msg,null).application49=d.application49;
 const open=T.current(w,'c3'),denied=w.applications.find(x=>x.id==='c4');
 assert.equal(denied.state,'Afgewezen');
 assert.equal(open.state,'Uitnodiging');
 assert.equal(open.review49.plan,1);assert.equal(open.review49.policy,-1);assert.equal(open.review49.style,1);
 assert.equal(open.review49.horizon,1);assert.equal(open.review49.target,0);assert.equal(open.review49.freedom,-1);
 const first=U.conversation(w,open);
 assert.match(first,/Overtuigt/);assert.match(first,/Botst/);assert.match(first,/Neutraal/);
 const n=w.news.find(x=>x.application49==='c4');
 assert.match(V.letter(w,n),/ct34:review:c4/);
 assert.match(V.mailbox(w,'Gesprekken'),/Sollicitatie/);
 assert.match(V.mailbox(w,'Actie nodig'),/Sollicitatie/);
 assert.ok(!V.mailbox(w,'Actie nodig').includes(n.msg));
 const save=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(save));
 save.teams.c3.board20.youth=.05;
 assert.equal(U.conversation(save,T.current(save,'c3')),first);
 const changed=structuredClone(save);
 changed.applications[0].review49.plan=99;
 assert.ok(!S.validWorld(changed));
 w=save;w.day=58;w.teams.c4.cash=950;
 assert.ok(T.apply(w,'c4',{...opinion,plan:'balans'}));
 assert.match(V.letter(w,n),/ct34:review:c4/);
 assert.ok(!V.letter(w,n).includes('ct34:open:c4'));
 const list=U.list(w,'Vacatures');
 assert.ok(list.indexOf('ct34:open:c3')<list.indexOf('ct34:open:c4'));
 const details=V.letter(w,n);
 console.log('17-15',open.review49,denied.state,denied.message,details.slice(0,112));
});
test('17-03 · de eerste kandidaat kan zonder solliciteren een echt aanbod ontvangen, een volgende alleen een uitnodiging',()=>{
 const w=structuredClone(free);
 w.day=35;
 const a=setup(w,'c3'),b=setup(w,'c4');H.sync(w);
 const old=[a,b].map(t=>({id:'me',c:t.id,stage:2,day:28,score:10,pay:15}));
 const watch=[{...old[0],stage:3,day:35,why:'Interim'}, {id:'andere',c:'c4',stage:4,day:35,score:12,pay:14},
  {...old[1],stage:3,day:35,why:'Interim'}];
 const before=a.cash;
 w.hall32.watch=watch;
 const msg=T.contacts(w,watch,old),r=T.current(w,'c3'),s=T.current(w,'c4');
 assert.equal(r.state,'Aanbod');
 assert.ok(r.terms.pay>0&&r.terms.start===w.year);assert.equal(a.cash,before);
 assert.equal(T.offers(w)[0],r);assert.equal(w.jobOffer.id,'c3');assert.equal(s.state,'Uitnodiging');
 assert.equal(w.private21.cash,0);
 const letter=M.note(w,msg);
 assert.match(V.letter(w,letter),/ct34:open:c3/);
 assert.ok(T.respond(w,r,'accept'));
 assert.equal(T.sign(w,r),'');assert.equal(w.club,'c3');
 assert.equal(s.state,'Teruggetrokken');assert.equal(w.private21.contract.pay,r.terms.pay);
 console.log('17-03',msg,r.terms.pay,r.terms.until);
});
test('17-07 · de afkoop van een laatste contractjaar geldt nog bij direct beginnen',()=>{
 const w=structuredClone(club);
 w.day=40;
 const t=setup(w,'c3');
 Object.assign(w.private21.contract,{until:w.year,buy:t.cash+10000});
 assert.ok(T.apply(w,t.id,opinion));w.day=44;respond(w);
 const r=T.current(w,t.id);
 assert.ok(r&&r.state==='Uitnodiging');assert.equal(r.now,false);
 assert.ok(T.bargain(w,r));assert.equal(r.terms.start,w.year+1);
 assert.ok(!w.private21.next);
});
test('17-03 · een buitenlander contracteert me via de echte wekelijkse zoekopdracht, zonder sollicitatie',()=>{
 const w=structuredClone(free),p=H.me(w);
 w.private21.available34=true;
 // An especially experienced manager in a fixed group of clubs below target.
 // The weekly method itself builds and ranks each pool at every step.
 for(const k of Object.keys(p.craft32))p.craft32[k]=90;
 p.record22=[{year:1,club:'c0',w:18,d:2,l:1,base:1100,opposition:1375}];
 for(const d of [63,70]){
  w.day=d;J.coachInterest(w);
  assert.equal(T.active(w).length,0);
 }
 w.day=77;
 const msg=J.coachInterest(w);
 const offers=T.offers(w);
 assert.ok(offers.length&&msg);
 const r=offers.find(x=>w.teams[x.id].country!=='Nederland');
 assert.ok(r);
 assert.equal(w.hall32.watch.find(x=>x.c===r.id).id,'me');
 assert.equal(r.terms.start,w.year+1);
 assert.ok(T.respond(w,r,'accept'));
 assert.equal(T.sign(w,r),'');
 assert.equal(w.private21.next.club,r.id);assert.ok(w.unemployed20);
 assert.ok(w.applications.every(x=>x===r||x.state==='Teruggetrokken'));
 console.log('17-03',msg,w.teams[r.id].name,w.teams[r.id].country,r.terms.pay);
});
test('17-14 · de titelopdracht met een krappe kas en een middenmoter met reserves blijven een toelichting',()=>{
 const w=structuredClone(club),teams=Object.values(w.teams);
 const high=teams.find(t=>B.challengeData(w,t).goal.label==='Word kampioen');
 const normal=teams.find(t=>{
  const c=B.challengeData(w,t);
  return c.place===Math.ceil(c.size/2)&&!c.finances&&!c.ambitious&&c.b.closing>0&&c.size>=6
 });
 assert.ok(high&&normal);
 high.cash=0;
 const before=JSON.stringify(w);
 for(const t of [high,normal]){
  const c=B.challengeData(w,t),html=B.challenge(w,t);
  assert.equal(c.finances,t===high);
  assert.equal(html.includes('Kas bewaken'),t===high);
  assert.ok(html.includes('<h3>'+c.goal.label+'</h3>'));
  const top=t.roster.map(p=>Math.round((p.power+p.aim+p.mass+p.stamina)/4)).sort((a,b)=>b-a).slice(0,5);
  const mean=top.reduce((a,b)=>a+b)/5;
  assert.equal(c.strength,mean);
  assert.ok(html.includes('<span>Gemiddelde van je beste vijf</span><b>'+mean.toFixed(1).replace('.',',')+'</b>'));
  console.log(t.name,'basissterkte',t.rating,'beste vijf',top,'gemiddeld',mean);
  assert.ok(html.includes('<span>Rang op sterkte</span><b>'+c.place+'e van '+c.size+'</b>'));
  assert.ok(html.includes('<span>Inzetbaar</span><b>'+c.fit+' van '+t.roster.length+'</b>'));
  console.log('17-14',t.name,c.goal.label,c.place,c.size,c.fit,c.b.closing,c.warnings);
 }
 assert.equal(JSON.stringify(w)===before,true);
});
test('S-093, S-094 · verlengen bij PSV naast Oranje, tekengeld pas bij de start en eenmaal',()=>{
 const w=structuredClone(club),a=w.private21;
 w.coach='nNED';H.sync(w);a.contract.until=1;
 w.day=101;
 const r=T.invite(w,w.teams.c0),before=a.cash;
 assert.ok(T.bargain(w,r));
 assert.equal(T.propose(w,r,{...r.terms,start:2,pay:Math.ceil(.78*r.terms.pay),sign:1}),'');
 assert.match(U.conversation(w,r),/PSV/);
 assert.match(U.conversation(w,r),/Vergelijk met mijn contract/);
 assert.ok(!U.conversation(w,r).includes('nNED'));
 assert.equal(T.sign(w,r),'');
 assert.equal(a.cash,before);
 const fees=()=>w.private21.entries.filter(e=>e[2].includes('Tekengeld'));
 assert.equal(fees().length,0);
 w.finished=true;w.day=172;
 for(const f of w.fixtures.filter(f=>f.type==='league'))f.sc=[1,1];
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[c,Array.from({length:5},(_,d)=>L.standings(w,c,d).map(t=>t.id))]));
 assert.ok(C.newSeason(w));
 assert.equal(w.private21.contract.club,'c0');
 assert.equal(F.start(w,w.teams.c0,w.private21.contract),false);
 console.log('S-093',fees());
 assert.equal(fees().length,1);const [year,day,,amount,,employer]=fees()[0];
 assert.deepEqual([year,day,amount,employer],[2,0,1,'c0']);
});
test('Fase 4 · vrije start, onderhandelen, invallen, benaderd worden en twee opvolgers in dezelfde wereld',()=>{
 let w=structuredClone(free);w.day=40;w.coach='nNED';
 const a=setup(w,'c3');H.sync(w);
 assert.ok(T.apply(w,a.id,opinion));
 w.day=44;
 const [delivery]=respond(w);assert.equal(delivery.application49,a.id);
 const r=T.current(w,a.id);
 assert.ok(T.bargain(w,r));
 assert.equal(T.propose(w,r,{...r.terms,start:1,pay:Math.ceil(.78*r.terms.pay),buy:0,sign:0}),'');
 assert.equal(T.sign(w,r),'');assert.equal(w.club,a.id);
 w.day=63;D.payroll21(w,D.portion11(w),a);
 assert.ok(w.private21.cash>0);
 const b=setup(w,'c4');H.sync(w);
 const first={id:'me',c:b.id,score:12,pay:14,stage:2,day:56};
 const offer={...first,stage:3,day:63,why:'Interim'};
 w.hall32.watch=[offer];
 const text=T.contacts(w,w.hall32.watch,[first]);
 M.note(w,text,null);
 assert.equal(T.current(w,b.id).state,'Aanbod');
 w.day=65;assert.ok(T.dismissNow(w,'Sportieve aanleiding in proef'));
 assert.ok(a.boss20.caretaker21);assert.ok(w.unemployed20);
 assert.ok(!T.dismissNow(w,'Tweede ontslag'));
 w=JSON.parse(JSON.stringify(w));
 D.init20(w);H.sync(w);T.migrate(w);
 assert.ok(S.validWorld(w));assert.equal(w.coach,'nNED');
 const other=T.current(w,'c4');
 assert.ok(T.respond(w,other,'accept'));
 assert.equal(T.sign(w,other),'');
 assert.equal(w.teams.c4.boss20.id,'me');
 assert.equal(w.teams.c3.boss20.caretaker21,true);
 assert.equal(w.coach,'nNED');
 assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
 console.log('Fase 4',w.jobHistory.map(x=>[x.day,x.from,x.to,x.reason]),w.private21.cash);
});
