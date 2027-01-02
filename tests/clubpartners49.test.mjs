import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
const {world_market:M,world_deals:D,world_career:C,world_loans:L,world_recruitment:R,world_prices:P}=await engine();
const B=M.partners49;
const seed=C.createWorld('c0',23901),incoming=C.createWorld('c13',23901);
const world=()=>structuredClone(seed);
function next(w,day){
 w.day=day;
 const news=B.day(w);
 assert.ok(B.valid(w));
 return news;
}
function active(){
 const w=world();
 assert.ok(B.act(w,'c36','propose').ok);
 assert.deepEqual(next(w,0),[]);
 assert.deepEqual(B.view(w,'c36').actions,['withdraw']);
 assert.equal(next(w,1).filter(x=>x.msg.includes('Liverpool')).length,1);
 assert.ok(B.view(w,'c36').active);
 return w;
}
test('PSV en Liverpool kunnen vaker verlengen. Een opzegging verbreekt alleen de clubafspraak',()=>{
 const w=active();
 assert.equal(B.act(w,'c36','renew').ok,false);
 assert.equal(B.view(w,'c36').until,2);
 for(const year of [2,3]){
  w.day=0;w.year=year;
  assert.ok(B.act(w,'c36','renew').ok);
  const a=B.view(w,'c36');
  assert.ok(a.active&&a.renewal&&a.from==='c0');
  assert.equal(a.until,year);
  assert.equal(B.act(w,'c36','accept').ok,false);
  next(w,1);
  assert.equal(B.view(w,'c36').until,year+1);
  assert.equal(B.view(w,'c36').start,1);
 }
 const old=structuredClone(w.teams);
 assert.ok(B.act(w,'c36','end').ok);
 assert.equal(B.view(w,'c36').active,false);
 assert.equal(B.act(w,'c36','end').ok,false);
 assert.deepEqual(w.teams,old);
});
test('Een uitnodiging van de AI blijft een keuze, ook na herladen, intrekken en een gemiste termijn',()=>{
 const w=structuredClone(incoming);
 const mail=next(w,0);
 assert.ok(mail.some(n=>n.office32==='c13'&&n.msg.includes('De Graafschap')));
 const row=B.list(w).find(x=>x.id==='c24');
 assert.deepEqual(row.actions,['accept','decline']);
 assert.deepEqual(next(w,0),[]);
 const accepted=structuredClone(w),late=structuredClone(w);
 next(accepted,row.expires);
 assert.ok(B.act(accepted,'c24','accept').ok);
 assert.equal(B.act(accepted,'c24','accept').ok,false);
 assert.equal(B.view(accepted,'c24').until,2);
 next(late,row.expires+1);
 assert.equal(B.act(late,'c24','accept').ok,false);
 assert.equal(B.view(late,'c24').active,false);
 assert.ok(B.act(w,'c24','decline').ok);
 assert.equal(B.act(w,'c24','propose').ok,false);
 w.teams.c13.roster.reverse();w.year=2;w.day=0;
 assert.equal(B.act(w,'c24','propose').ok,false);
 w.teams.c24.board20={...w.teams.c24.board20,year:2};
 assert.ok(B.act(w,'c24','propose').ok);
 assert.ok(B.act(w,'c24','withdraw').ok);
 assert.equal(B.act(w,'c24','propose').ok,false);
 w.teams.c13.roster.pop();
 assert.ok(B.act(w,'c24','propose').ok);
});
test('Een verlopen of geweigerde verlenging raakt alleen de volgende looptijd',()=>{
 for(const expired of [true,false]){
  const w=active();
  w.year=2;w.day=14;
  assert.ok(B.act(w,'c36','renew').ok);
  if(!expired)w.teams.c36.loanLinks27={c0:[2,-8,8,8]};
  next(w,expired?22:15);
  const row=B.view(w,'c36');
  assert.ok(row.active&&!row.from&&row.until===2);
  assert.equal(B.act(w,'c36','renew').ok,false);
  w.year=3;next(w,0);
  assert.equal(B.view(w,'c36').active,false);
  assert.equal(B.act(w,'c36','propose').ok,false);
 }
});
test('Herhaald overleg vraagt een gewijzigde situatie. Ervaringen kunnen in beide richtingen bijdraaien',()=>{
 const w=world(),u=w.teams.c90;
 u.loanLinks27={c0:[1,-1,1,1]};
 assert.ok(B.act(w,u.id,'propose').ok);
 next(w,1);
 assert.equal(B.view(w,u.id).active,false);
 assert.equal(B.act(w,u.id,'propose').ok,false);
 u.loanLinks27.c0=[1,1,3,3];
 assert.ok(B.act(w,u.id,'propose').ok);
 next(w,2);
 assert.ok(B.view(w,u.id).active);
 u.loanLinks27.c0=[1,-4,8,8];
 for(let day=3;day<150&&B.view(w,u.id).active;day++)next(w,day);
 assert.equal(B.view(w,u.id).active,false);
});
test('Een partner noemt een jonge prof zonder loon, prijs, speelrecht, inzicht of toestemming te wijzigen',()=>{
 const w=world(),t=w.teams.c0,u=w.teams.c90,p=t.roster.at(-1);
 assert.equal(u.name,'Hannover 96');
 assert.equal(p.name,'Wout de Vries');
 u.loanLinks27={c0:[1,1,1,1]};
 assert.ok(B.act(w,u.id,'propose').ok);
 const without=structuredClone(w);
 delete without.partners49;without.day=1;
 next(w,1);
 const row=B.view(w,u.id),offer={p,t};
 assert.ok(row.active&&row.tip.id===p.id);
 const quote=g=>{
  const club=g.teams.c0,borrower=g.teams.c90,player=club.roster.at(-1);
  return [P.askingPrice(g,club,player,0,borrower),L.loanFee12(g,player,.5,false,club,borrower),
   L.availablePlaces(g,borrower),R.report9(g,borrower,player),L.pathway42(g,club,borrower,player).willing,
   R.known42(g,borrower,player,club),L.memory27(g,borrower,club),club.cash,borrower.cash];
 };
 const snapshot=structuredClone(w);
 assert.equal(B.tip(w,u,[offer]),offer);
 assert.equal(B.tip(w,u,[offer],new Set([p.id])),undefined);
 const known=structuredClone(w),other=known.teams.c90,seller=known.teams.c0,seen=seller.roster.at(-1);
 other.search28={[seen.id]:[seller.id,known.day+1]};
 assert.ok(R.known42(known,other,seen,seller));
 assert.equal(B.tip(known,other,[{t:seller,p:seen}]),undefined);
 assert.equal(B.tip(w,u,[]),undefined);
 assert.equal(B.tip(w,t,[offer]),undefined);
 assert.equal(B.tip(without,without.teams.c90,[offer]),undefined);
 assert.deepEqual(quote(w),quote(without));
 assert.deepEqual(w,snapshot);
 const strong=structuredClone(w),lender=strong.teams.c0,borrower=strong.teams.c90;
 for(const rival of borrower.roster)Object.assign(rival,{power:95,aim:95,mass:95,stamina:95});
 assert.equal(L.pathway42(strong,lender,borrower,lender.roster.at(-1)).willing,false);
 assert.equal(L.lend(strong,p.id,u.id,.5,false),false);
 assert.equal(B.view(strong,u.id).active,true);
 assert.ok(L.lend(without,p.id,u.id,.5,false));
 assert.ok(L.lend(w,p.id,u.id,.5,false));
 assert.deepEqual(p.loan,without.teams.c90.roster.find(q=>q.id===p.id).loan);
 assert.deepEqual([t.cash,u.cash],[without.teams.c0.cash,without.teams.c90.cash]);
 const pact=structuredClone(p.loan),balance=[t.cash,u.cash];
 assert.ok(B.act(w,u.id,'end').ok);
 assert.deepEqual(p.loan,pact);
 assert.deepEqual([t.cash,u.cash],balance);
 assert.equal(B.tip(w,u,[offer]),undefined);
});
test('Goede contacten zonder jonge kandidaten geven geen automatische instemming',()=>{
 const w=world(),t=w.teams.c0,u=w.teams.c3;
 for(const p of [...t.roster,...u.roster])p.age=27;
 t.loanLinks27={c3:[1,8,8,8]};
 u.loanLinks27={c0:[1,8,8,8]};
 assert.ok(P.bond28(w,t,u)>0);
 assert.ok(B.act(w,u.id,'propose').ok);
 const before=structuredClone([t.roster,u.roster,t.cash,u.cash]);
 next(w,1);
 assert.equal(B.view(w,u.id).active,false);
 assert.deepEqual([t.roster,u.roster,t.cash,u.cash],before);
});
test('Twee clubs die alleen willen huren hebben elkaar geen ontwikkelplek te bieden',()=>{
 const w=world();
 next(w,0);
 const row=w.partners49.pairs['c13/c24'];
 assert.equal(row.invite.from,'c24');
 // After the invitation both clubs have just six players. Nobody has
 // a signed season left after returning from a development loan.
 for(const t of [w.teams.c13,w.teams.c24]){
  t.roster=t.roster.slice(0,6);
  for(const p of t.roster)Object.assign(p,{age:19,contract:1,available20:w.year,
   aim:49,mass:49,power:49,stamina:49});
 }
 for(const [from,to] of [['c13','c24'],['c24','c13']]){
  const alone=structuredClone(w);
  alone.club=from;delete alone.partners49;
  assert.ok(B.act(alone,to,'propose').ok);
  next(alone,1);
  assert.ok(B.view(alone,to).active);
 }
 next(w,1);
 assert.ok(row.closed!=null&&!row.start&&!row.invite);
});
test('Geen extra huurplaats, geen vrijstelling van een verbod en geen kandidaat buiten de periode',()=>{
 const w=active(),t=w.teams.c0,u=w.teams.c36,p=t.roster.at(-1),offer={t,p};
 t.loanLinks27={c36:[1,8,8,8]};
 assert.equal(B.tip(w,u,[offer]),offer);
 const age=p.age;p.age=23;
 assert.equal(B.tip(w,u,[offer]),undefined);p.age=age;
 u.watch11={ban:true,level:6};
 assert.equal(B.tip(w,u,[offer]),undefined);
 assert.equal(L.lend(w,p.id,u.id,.5,false),false);
 delete u.watch11;
 w.day=27;
 assert.equal(B.tip(w,u,[offer]),undefined);
 w.day=1;
 while(u.roster.length<99)u.roster.push({...u.roster[0],id:'extra'+u.roster.length});
 assert.equal(L.availablePlaces(w,u),0);
 assert.equal(B.tip(w,u,[offer]),undefined);
 assert.equal(L.lend(w,p.id,u.id,.5,false),false);
 assert.equal(u.roster.length,99);
});
test('Alleen onafhankelijke bevoegde clubs. Geen dubbel eigendom, verlopen bureau of eigen antwoord na baanwissel',()=>{
 const w=world();
 w.owner21={portfolio:{c0:{pct:1},c36:{pct:1},c13:{pct:60}},active:'c13'};
 assert.equal(B.act(w,'c36','propose').ok,false);
 assert.equal(B.act(w,'c13','propose').ok,false);
 const desk=D.office42(w,w.teams.c13);
 assert.equal(B.act(desk,'c0','propose').ok,false);
 assert.ok(B.act(desk,'c5','propose').ok);
 assert.equal(B.view(desk,'c5').from,'c13');
 assert.equal(B.view(w,'c5').from,null);
 assert.equal(B.list(w).length,0);
 w.owner21.active=null;
 assert.equal(B.act(desk,'c5','withdraw').ok,false);
 w.club='c5';
 assert.equal(B.act(w,'c13','accept').ok,false);
 w.unemployed20={year:w.year};
 assert.equal(B.act(w,'c1','propose').ok,false);
 assert.deepEqual(B.list(w),[]);
 const a=active();
 a.owner21={portfolio:{c0:{pct:1},c36:{pct:1}},active:null};
 assert.equal(B.view(a,'c36').active,false);
 next(a,2);
 delete a.owner21;
 assert.equal(B.view(a,'c36').active,false);
});
test('Faillissement, doorstart, aangepaste toernooien en externe clubs scheppen geen rechten',()=>{
 const w=active(),u=w.teams.c36;
 u.insolvent22=true;
 assert.equal(B.view(w,'c36').active,false);
 assert.equal(B.act(w,'c36','propose').ok,false);
 B.remove(w,u.id);
 delete u.insolvent22;
 assert.equal(B.view(w,'c36').active,false);
 assert.ok(B.act(w,'c36','propose').ok);
 B.remove(w,u.id);
 assert.equal(B.view(w,'c36').from,null);
 u.outside42=true;
 assert.equal(B.act(w,'c36','propose').ok,false);
 assert.equal(B.act(w,'extPOR','propose').ok,false);
 assert.equal(B.act(w,'__proto__','propose').ok,false);
 w.custom=['c0','c1','c2','c3'];
 assert.deepEqual(B.day(w),[]);
 assert.equal(B.act(w,'c1','propose').ok,false);
 assert.equal(B.valid(w),false);
});
test('Oud en nieuw opslagformaat. Onbekende clubs, ongeldige termijnen of dubbele koppels worden geweigerd',()=>{
 const w=world();
 assert.ok(B.valid(w));
 const raw=JSON.stringify(w);
 assert.deepEqual(B.list(w),[]);
 B.view(w,'c1');
 assert.equal(JSON.stringify(w),raw);
 assert.ok(B.act(w,'c3','propose').ok);
 const row=structuredClone(w.partners49.pairs['c0/c3']);
 assert.ok(B.valid(w));
 const check=(key,x)=>{
  const changed={...w,partners49:{pairs:{[key]:x}}};
  assert.equal(B.valid(changed),false,key);
 };
 for(const key of ['c0/c0','c3/c0','c0/c3/extra','c0/extPOR','c3/c99999'])check(key,row);
 for(const x of [null,{},[],{start:1,until:3},{until:1},{start:1,until:1},{closed:-1}])check('c0/c3',x);
 for(const update of [{from:'c2'},{year:0},{day:-1},{day:2},{expires:14},{user:1}])
  check('c0/c3',{invite:{...row.invite,...update}});
 w.partners49=JSON.parse(JSON.stringify(w.partners49));
 assert.ok(B.valid(w));
 assert.equal(B.view(w,'c3').from,'c0');
});

test('De seizoensterugblik houdt een lopende afspraak leesbaar en laat geen nieuw overleg toe',()=>{
 const w=active(),old=structuredClone(w.partners49);
 w.finished=true;
 const x=B.list(w).find(row=>row.id==='c36');
 assert.ok(x?.active);
 assert.equal(x.until,2);
 assert.deepEqual(x.actions,[]);
 assert.equal(x.tip,null);
 assert.equal(B.act(w,'c36','end').ok,false);
 assert.equal(B.act(w,'c4','propose').ok,false);
 assert.deepEqual(w.partners49,old);
 w.unemployed20={year:w.year};
 assert.deepEqual(B.list(w),[]);
});
test('Agenda en doorspoelen houden een ontvangen voorstel tot op de laatste antwoorddag open',()=>{
 const w=structuredClone(incoming);
 next(w,0);
 const due=(w,all=false)=>C.calendarReplies(w,all).filter(x=>x.kind==='partner'&&x.sender==='c24');
 const request={kind:'partner',club:'c13',sender:'c24',name:'De Graafschap',day:7,renewal:false};
 assert.deepEqual(due(w,true),[request]);
 assert.deepEqual(due(w),[]);
 const late=structuredClone(w);
 next(late,8);
 assert.deepEqual(due(late,true),[]);
 const advance=structuredClone(w);
 advance.day=advance.prepared=6;
 C.advance(advance,{stop:true,until:10});
 assert.equal(advance.day,7);
 assert.deepEqual(due(advance),[request]);
 next(w,7);
 assert.deepEqual(due(w),[request]);
 assert.ok(B.act(w,'c24','accept').ok);
 assert.deepEqual(due(w,true),[]);
 const world2=structuredClone(w);
 const x=world2.partners49.pairs['c13/c24'];
 world2.year=x.until;
 x.invite={from:'c24',year:world2.year,day:0,expires:7,user:false};
 assert.deepEqual(due(world2),[{...request,renewal:true}]);
 assert.ok(B.act(world2,'c24','decline').ok);
 assert.deepEqual(due(world2,true),[]);
});
test('Alleen een bevoegd kantoor ziet een uitnodiging, ook na wisselen van rol',()=>{
 const w=structuredClone(incoming);
 next(w,0);
 const visible=()=>C.calendarReplies(w,true).some(x=>x.kind==='partner'&&x.sender==='c24');
 w.club='c0';
 assert.equal(visible(),false);
 w.owner21={portfolio:{c13:{pct:60}},active:'c13'};
 assert.equal(visible(),true);
 w.unemployed20={year:w.year};
 assert.equal(visible(),true);
 w.owner21.portfolio.c24={pct:1};
 assert.equal(visible(),false);
 delete w.owner21.portfolio.c24;
 w.owner21.active=null;
 assert.equal(visible(),false);
 const a=world();
 assert.ok(B.act(a,'c36','propose').ok);
 assert.equal(C.calendarReplies(a,true).some(x=>x.kind==='partner'),false);
});
