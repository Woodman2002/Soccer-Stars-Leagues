import {voorDuurEnClubs49} from './clubstart49.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {data_clubs:Clubs,world_career:C,world_finance:F,world_competitions:K,core_players:P,world_deals:D,world_licence:V,world_coach_finance:I}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const sample=C.createWorld(null,23901);
const nl=K.division(sample,'Nederland',0),en=K.division(sample,'Engeland',0);
const duel=(sc=[3,1],k=0,h=nl[0],a=en[0])=>({type:'euro',code:String(k),stage:0,h,a,sc});
const right=(w,id)=>F.settlement(w,w.teams[id]).grossRights44;
// Isolated awards meetings. No calendar, match processing or extra prize.
function close(w,games){
 for(const country in K.initialCo){
  w.pyramid[country]=Array.from({length:5},(_,i)=>K.division(w,country,i));
  w.winners[country]=w.pyramid[country][0][0];
 }
 w.euroGroups=[0,1,2].map(k=>[[...new Set(games.filter(g=>g.code===String(k)&&g.type==='euro').flatMap(g=>[g.h,g.a]))]]);
 w.fixtures=games.map((g,i)=>({id:'f'+i,day:35+i,...g}));
 w.history.unshift({year:w.year});
 K.updateEurope(w);
}
function series(games,from=sample){
 const w=structuredClone(from);
 close(w,games);w.year++;
 return w;
}

test('TV1 · een gespeelde Europese partij werkt pas door in het volgende nationale pakket, ook bij niet-deelnemers',()=>{
 const ids=[nl[0],nl[1],en[0],en[1]];
 const first=ids.map(id=>right(sample,id));
 assert.deepEqual(first,[3535,2728,21831,15403]);
 for(const score of [[3,1],[1,1],[0,2]]){
  const w=structuredClone(sample);
  close(w,[duel(score)]);
  assert.deepEqual(ids.map(id=>right(w,id)),first);
  w.year++;
  const second=ids.map(id=>right(w,id));
  console.log('PSV, Feyenoord, Arsenal, Manchester City in duizend euro',score,first,second);
  const a=Math.sign(score[0]-score[1]);
  assert.deepEqual(second.map((x,i)=>Math.sign(x-first[i])),[a,a,-a||0,-a||0]);
 }
});

test('TV2 · geen geld voor gemaakte doelpunten, strafschoppen, een vrijloting, Europese startpunten of een plaats op de ranglijst',()=>{
 const same=series([duel([1,1])]);
 const useless=series([{...duel(),type:'league'},{...duel(),type:'cup'},{...duel(),type:'intl'},
  {...duel(),forfeit14:{single:true}},{...duel(),forfeit14:{double:true}},
  {...duel(),withdrawn22:true,sc:null},duel([1,0],0,nl[0],nl[1]),{...duel([2,2]),winner:nl[0],stage:5},
  {...duel(),sc:undefined}]);
 for(const id of Object.keys(sample.teams))assert.equal(right(useless,id),right(sample,id));
 same.co=same.co.map(x=>({...x,Nederland:9999,Engeland:0}));
 for(const id of Object.keys(sample.teams))assert.equal(right(same,id),right(sample,id));
 const a=series([duel([1,0])]),b=series([duel([30,0])]);
 assert.equal(right(a,nl[0]),right(b,nl[0]));
 assert.ok(right(a,nl[0])>right(same,nl[0]));
});
test('TV3 · identieke club, score en tegenstand geven dezelfde prijsreactie onder iedere vlag en iedere bestuursrol',()=>{
 const a=series([duel([2,0])]),b=series([duel([0,2])]),neutral=series([]);
 for(const w of [a,b,neutral])w.strength.Engeland=[...w.strength.Nederland];
 for(let d=0;d<=4;d++){
  const t={...a.teams[nl[0]],division:d},u={...t,id:en[1],country:'Engeland'};
  const r=(w,t)=>F.settlement(w,t).grossRights44;
  assert.equal(r(a,t),r(b,u));
  assert.equal(r(a,u),r(b,t));
  assert.ok(r(a,t)>r(neutral,t)&&r(b,t)<r(neutral,t));
  assert.equal(r({...a,owner21:{active:t.id,portfolio:{[t.id]:{pct:51}}}},t),r(a,t));
  assert.equal(r(a,{...t,id:'c999',name:'Een andere naam'}),r(a,t));
  assert.equal(r(a,{...t,pending22:true}),0);
 }
});
test('TV4 · alleen het vaste tv-deel beweegt, alle overige prijzen, kosten en contracten blijven gelijk',()=>{
 const high=series([duel()]),low=series([duel([1,3])]);
 assert.deepEqual(high.teams,low.teams);
 assert.deepEqual(high.strength,low.strength);
 for(const id of Object.keys(high.teams)){
  const a=high.teams[id],b=low.teams[id];
  const x=F.settlement(high,a,{place:1}),y=F.settlement(low,b,{place:1});
  assert.equal(P.quality(a),P.quality(b));
  assert.equal(F.marketIncome(high,a),F.marketIncome(low,b));
  assert.equal(F.middlePrize41(high,a),F.middlePrize41(low,b));
  assert.deepEqual(F.playerCost11(high,a),F.playerCost11(low,b));
  assert.deepEqual(a.roster.map(P.value),b.roster.map(P.value));
  for(const field of ['merit','venue42','relief42','wageAid42','maintenance','operating','transition','interest'])
   assert.equal(x[field],y[field],id+' '+field);
  assert.equal(F.round9(x.rights-y.rights),F.round9(x.income-y.income));
  if(a.country!=='Nederland'&&a.country!=='Engeland')assert.equal(x.rights,y.rights);
  else if(!a.pending22)assert.notEqual(x.rights,y.rights);
 }
});
test('TV5 · bekergewicht, volgorde en beperkte invloed van een onvolledige groep',()=>{
 const gain=games=>right(series(games),nl[0])-right(sample,nl[0]);
 const amounts=[0,1,2].map(k=>gain([duel([3,1],k)]));
 assert.ok(amounts[0]>amounts[1]&&amounts[1]>amounts[2]&&amounts[2]>0);
 const games=[duel(),duel([0,1],1),duel([2,2],2)];
 assert.equal(gain(games),gain(games.toReversed()));
 assert.ok(gain(games)<gain(games.concat(games)));
 const full=games.concat(games,games);
 assert.equal(gain(full),gain(full.concat(full)));
 assert.equal(gain([duel(),duel([1,3])]),0);
 assert.ok(gain([duel(),duel([1,3],2)])>0);
});
test('TV6 · stille jaren veranderen de marktpositie niet, bij slechtere prestaties kan zij dalen',()=>{
 const positive=series([duel()]);
 const inactive=series([],positive);
 const even=series([duel([0,0])],inactive);
 const loss=series([duel([0,2])],even);
 const more=series([duel()],positive);
 assert.equal(right(positive,nl[0]),right(inactive,nl[0]));
 assert.equal(right(positive,nl[0]),right(even,nl[0]));
 assert.ok(right(positive,nl[0])>right(loss,nl[0]));
 assert.ok(right(positive,nl[0])<right(more,nl[0]));
 assert.equal(right(loss,nl[0]),right(sample,nl[0]));
});
test('TV7 · de lopende overeenkomst behoudt voorschot en percentage, de werkelijke nieuwe rechten bepalen de afdracht',()=>{
 const w=structuredClone(sample),t=w.teams[nl[1]];
 const a=t.media44={year:1,status:'signed',day:2,club:t.id,pct:15,advance:100,country:'België'};
 const contract=structuredClone(a);
 const y=F.settlement(w,t);
 close(w,[duel()]);
 assert.equal(F.settlement(w,t).grossRights44,y.grossRights44);
 assert.equal(F.settlement(w,t).ceded44,0);
 w.year++;
 const b=F.settlement(w,t);
 assert.ok(b.grossRights44>y.grossRights44);
 assert.equal(b.ceded44,Math.floor((Math.round(b.grossRights44*1000)*15+50)/100)/1000);
 assert.equal(F.round9(b.rights+b.ceded44),b.grossRights44);
 for(const part of [0,1/52,13/52,39/52,1]){
  const bare={...t,site37:{...t.site37,field44:null,letting42:null}};
  assert.equal(F.accruedIncome42(w,bare,part),F.round9(b.rights*part));
 }
 assert.deepEqual(a,contract);
 assert.equal(F.settlement(w,t,null,1,true).ceded44,0);
});
function row(w,c='Nederland'){
 return F.tvTable44(w).find(x=>x.country===c);
}
test('TV8 · controleerbare startwaarde per land, ontbreken van een club en laden zonder terugwerkende kracht',()=>{
 const w=structuredClone(sample);
 const table=F.tvTable44(w);
 const mean=table.reduce((n,r)=>n+r.amount,0)/8;
 assert.equal(table.length,8);
 for(const r of table){
  const money=K.division(w,r.country,0).map(id=>right(w,id));
  assert.equal(r.amount,money.reduce((a,b)=>a+b)/8);
  assert.equal(r.clubs,8);
  assert.equal(r.index,r.amount/mean);
  assert.equal(r.start,r.index);
  assert.equal(r.adjustment,0);
 }
 console.log('S1 gemiddeld D1 en startindex',table.map(r=>[r.country,r.amount,r.index]));
 const sw=series([duel()]);
 assert.ok(row(sw).index>row(sw).start);
 assert.ok(row(sw,'Engeland').index<row(sw,'Engeland').start);
 assert.equal(row(sw).start,row(w).start);
 sw.teams[nl[0]].pending22=true;
 const started=row(sw);
 assert.equal(started.clubs,7);
 const sum=nl.slice(1).reduce((n,id)=>n+Math.round(1000*right(sw,id)),0);
 assert.equal(started.amount,sum/1000/7);
 for(const id of nl)sw.teams[id].pending22=true;
 assert.equal(row(sw).clubs,0);assert.equal(row(sw).amount,0);
 assert.equal(row(sw).start,row(w).start);
 delete w.tvStart44;
 w.year=8;w.co=w.co.map(x=>({...x,Nederland:9999}));
 assert.equal(row(w).start,null);
 assert.equal(row(w).amount,row(sample).amount);
 assert.equal(row(series([duel()],w)).start,null);
 assert.deepEqual(F.tvTable44({...w,custom:true}),[]);
});
test('TV9 · één resultaat telt maximaal vijf jaar, een uiterste reeks blijft begrensd en omkeerbaar',()=>{
 const games=Array.from({length:9},()=>duel());
 const one=series([duel()]);
 assert.equal(row(one).adjustment,.065*(1/9/5));
 const many=series(games);
 assert.equal(row(many).adjustment,.065*(1/5));
 let tail=one,w=many;
 for(let i=0;i<5;i++){
  tail=series([],tail);w=series(games,w);
  assert.equal(row(tail).games,i<4?1:0);
  assert.equal(row(tail).adjustment,i<4?row(one).adjustment:0);
  assert.equal(row(w).adjustment,.065*(Math.min(5,2+i)/5));
  assert.equal(row(w,'Engeland').adjustment,-row(w).adjustment);
 }
 assert.equal(row(w).games,45);
 assert.equal(row(w).wins,45);
 assert.equal(row(w,'Engeland').losses,45);
 const reversed=series(games.map(()=>duel([0,2])),w);
 assert.equal(row(reversed).adjustment,.065*(3/5));
 assert.equal(row(reversed).losses,9);
 assert.equal(row(reversed).wins,36);
 assert.ok(row(w).amount>row(reversed).amount);
 console.log('Nederland één CL-zege, negen, vijf jaar negen, daarna negen nederlagen', [one,many,w,reversed].map(x=>[row(x).amount,row(x).adjustment]));
});
test('TV10 · een herhaald rekenmoment telt niet dubbel, ongeldige import wijzigt de markt niet',()=>{
 const w=structuredClone(sample);
 assert.ok(S.validWorld(w));
 delete w.tvStart44;
 assert.ok(S.validWorld(w));
 w.tvStart44=structuredClone(sample.tvStart44);
 close(w,[duel()]);
 const old=structuredClone(w.tv44);
 K.updateEurope(w);
 assert.deepEqual(w.tv44,old);
 const save=structuredClone(sample);
 save.year=2;save.tv44=w.tv44;
 const data=JSON.parse(JSON.stringify(save));
 assert.ok(S.validWorld(data));
 assert.deepEqual(F.tvTable44(data),F.tvTable44(save));
 for(const alter of [
  a=>a.tv44.markets.Nederland.position=.9,
  a=>a.tv44.markets.Nederland.recent[0].units=200,
  a=>a.tv44.markets.Engeland.recent.pop(),
  a=>a.tvStart44.Nederland=99,
  a=>a.tv44.year=3,
  a=>a.tv44.markets.Nederland.recent[0].year=2
 ]){
  const malformed=structuredClone(save);alter(malformed);
  assert.equal(S.validWorld(malformed),false);
 }
});
test('TV11 · Europese winst vervalt in de raming na de vijfde uitkering',()=>{
 const w=series(Array.from({length:9},()=>duel()));
 const t=w.teams[nl[0]];
 for(const c of Object.values(w.tv44.markets)){
  for(let year=2;year<=5;year++)c.recent.push({year,games:0,wins:0,losses:0,units:0});
 }
 w.year=6;w.tv44.year=6;
 assert.ok(F.tvValue44(w,t)>0);
 assert.equal(F.tvValue44(w,t,undefined,true),0);
 const compare={...w};delete compare.tv44;
 assert.equal(F.settlement(w,t,null,1,true).grossRights44,F.settlement(compare,t,null,1,true).grossRights44);
 assert.ok(F.settlement(w,t).grossRights44>F.settlement(compare,t).grossRights44);
});
test('TV12 · halve euro bij een percentage en controleerbare weging',()=>{
 assert.equal(F.tvShare44(3535.210,15),530.282);
 assert.equal(F.tvShare44(15403.070,15),2310.461);
 const w=series(Array.from({length:9},()=>duel()));
 const save=structuredClone(sample);
 save.year=2;save.tv44=w.tv44;
 assert.ok(S.validWorld(save));
 for(const [country,units] of [['Nederland',179],['Engeland',-179]]){
  const m=save.tv44.markets[country];
  m.recent[0].units=units;
  m.position=units/180/5;
 }
 assert.equal(S.validWorld(save),false);
});
test('TV13 · getekende aandelen rekenen af in hele euro’s, ook op halve eurogrenzen',()=>{
 const w={year:2},a={year:1,status:'signed'},t={media44:a};
 for(const pct of [5,10,15,20,25,30,35]){
  a.pct=pct;
  for(let gross=3535000;gross<3545000;gross++){
   const payment=Math.floor((gross*pct+50)/100);
   assert.equal(F.mediaCut44(w,t,gross/1000),payment/1000);
  }
  for(const year of [1,3])assert.equal(F.mediaCut44(w,t,3535.37,year),0);
 }
});
// Move only the known TV history between two otherwise identical budgets.
// The real calendar, wages and club revenue estimates are untouched.
function agedTV(year,win=true){
 const w=structuredClone(sample),source=structuredClone(sample);
 for(let i=1;i<year;i++){
  close(source,i===1?Array.from({length:9},()=>duel(win?[3,1]:[1,3])):[]);
  source.year++;
 }
 w.year=year;w.tv44=source.tv44;
 const neutral={...w};delete neutral.tv44;
 return {w,neutral,t:w.teams[nl[0]]};
}
test('TV14 · de laatste uitkering blijft in de eigen begroting staan, ook na een verkochte tranche',()=>{
 for(const win of [true,false]){
  const {w,t,neutral}=agedTV(6,win);
  for(const pct of [0,15]){
   if(pct)t.media44={year:5,status:'signed',day:2,club:t.id,pct,advance:100,country:'België'};
   const b=F.settlement(w,t),old=F.settlement(neutral,t);
   const net=F.round9(b.rights-old.rights);
   assert.equal(Math.sign(net),win?1:-1);
   const plan=F.wagePlan10(w,t),before=F.wagePlan10(neutral,t);
   assert.equal(F.round9(plan.outlook.current-before.outlook.current),net);
   assert.equal(plan.next,before.next);
   assert.equal(F.round9(F.budgetForecast(w,t).closing-F.budgetForecast(neutral,t).closing),net);
  }
 }
});
test('TV15 · elk contractjaar en iedere loonweek in de kasraming laten vervallen winst of verlies los',()=>{
 for(const win of [true,false]){
  const {w,t,neutral}=agedTV(5,win);
  const bonus=F.tvValue44(w,t);
  const plans=[neutral,w].map(x=>F.commitment42(x,t,null,{},undefined,5));
  const cash=[neutral,w].map((x,i)=>F.paymentCalendar43(x,t,null,{},plans[i]));
  const delta=(i,k)=>F.round9(plans[1].rows[i][k]-plans[0].rows[i][k]);
  for(let i=0;i<6;i++){
   assert.equal(delta(i,'income'),i<2?bonus:0);
   for(const k of ['cash','downside','upside'])assert.equal(delta(i,k),F.round9(Math.min(i+1,2)*bonus));
   if(i>=2)for(const [j,event] of cash[1][i].events.entries()){
    const diff=F.round9(event.cash-cash[0][i].events[j].cash);
    assert.equal(diff,F.round9(2*bonus));
   }
  }
  console.log('S5–S10, mutatie vaste tv-opbrengst per jaar',plans[1].rows.map((r,i)=>delta(i,'income')));
 }
});
test('TV16 · na de Europese afrekening gebruikt de volgende loonbegroting de al bekende uitslag',()=>{
 const w=series([]),t=w.teams[nl[0]],base=F.settlement(w,t,null,1,true);
 close(w,[duel()]);
 const forecast=F.settlement(w,t,null,1,true);
 assert.equal(F.round9(forecast.grossRights44-base.grossRights44),1.126);
 assert.equal(F.tvValue44(w,t),0);
 w.year++;
 assert.equal(F.settlement(w,t).grossRights44,forecast.grossRights44);
});
test('TV17 · per land moeten gewonnen, verloren en onbesliste duels een buitenlandse tegenpartij hebben',()=>{
 const {w}=agedTV(2);
 assert.ok(S.validWorld(w));
 const changed=structuredClone(w);
 const r=changed.tv44.markets.België.recent[0];
 r.games+=2;
 assert.equal(S.validWorld(changed),false);
});
test('TV18 · een bank telt de twee resterende uitkeringen mee, ook bij elf aflossingsjaren',()=>{
 // In de vastgelegde selectie ligt de laagste stand ná de tweede uitkering.
 const w=oudeBeginstand(23901,null),source=structuredClone(w),t=w.teams.c202;
 for(let i=1;i<=4;i++){
  close(source,i===1?Array.from({length:9},()=>duel([3,1],0,t.id,en[0])):[]);
  source.year++;
 }
 w.year=5;w.tv44=source.tv44;
 w.day=1;F.saleDay9(w);w.day=3;
 const neutral={...w};delete neutral.tv44;
 // Keep the booked difference in the two years of actual entitlement.
 // Both applications have the same income, wages and cash otherwise.
 const premium=F.tvValue44(w,t),loan=()=>F.loanQuote44(w,t,70);
 assert.equal(premium,1.828);
 assert.equal(loan().term,11);
 assert.equal(F.round9(loan().bankLow-F.loanQuote44(neutral,t,70).bankLow),2*premium);
 t.cash=F.round9(t.cash+170);
 assert.equal(loan().bankLow,-.819);
 assert.ok(!loan().serviceable);
 const before=t.cash;
 assert.equal(F.takeLoan44(w,t,70,true),false);
 assert.equal(t.cash,before);
 t.cash=F.round9(t.cash+.819);
 assert.equal(loan().bankLow,0);
 assert.ok(loan().serviceable);
 assert.ok(F.takeLoan44(w,t,70,true));
 assert.equal(t.debt20,70);
});
test('TV18b · de eerste uitkering maakt de lening voor Bastia vóór de loonstappen betaalbaar',()=>{
 bankTV(voorLoonstap49(),2.221,false);
});
const earlier49=voorDuurEnClubs49(C,F,Clubs);
test('TV18c · in beide situaties bij Bastia telt op het dieptepunt alleen de eerste uitkering',()=>{
 bankTV(structuredClone(earlier49),44.709,true);
 bankTV(structuredClone(sample),2.323,false);
});
function bankTV(w,low,withoutPremium){
 const source=structuredClone(w),t=w.teams.c202;
 for(let i=1;i<=4;i++){
  close(source,i===1?Array.from({length:9},()=>duel([3,1],0,t.id,en[0])):[]);
  source.year++;
 }
 w.year=5;w.tv44=source.tv44;
 w.day=1;F.saleDay9(w);w.day=3;
 const neutral={...w};delete neutral.tv44;
 const a=F.loanQuote44(w,t,70),b=F.loanQuote44(neutral,t,70);
 const premium=F.tvValue44(w,t);
 assert.equal(premium,1.828);
 assert.equal(a.term,11);
 assert.equal(a.bankLow,low);
 assert.equal(b.serviceable,withoutPremium);
 if(low===2.323){
  // Positive closing cash alone does not cover the next opening day.
  assert.equal(b.bankLow,.495);
  assert.match(b.reason,/6 jul 2031.*1\.505/);
  assert.equal(a.next,87.028);
  assert.equal(b.next,83.372);
 }
 assert.equal(a.bankLow,a.closing);
 assert.equal(F.round9(a.bankLow-b.bankLow),premium);
 assert.equal(F.round9(a.next-b.next),2*premium);
 assert.ok(a.serviceable);
}
test('TV19 · een verkocht percentage van Elche volgt de nieuwe uitslagen en komt eenmaal bij het fonds',()=>{
 // De biedingen gaan bij de nieuwe kas en lonen naar andere clubs.
 verifyTVShare(oudeBeginstand(23901,null),'c119',104.785);
});
test('TV19b · de oorspronkelijke afdracht van VVV-Venlo volgt de uitslag',()=>{
 verifyTVShare(voorLoonstap49(),'c28',14.292,'c0',10);
});
test('TV19c · bij de nieuwe verdeling krijgt VVV-Venlo een kleiner bod. Ook dat wordt eenmaal afgerekend',()=>{
 verifyTVShare(structuredClone(earlier49),'c28',5.714,'c0',4);
});
test('TV19d · meer ruimte bij de fondsen geeft beide selecties een groter bod op dezelfde rechten',()=>{
 for(const w of [voorLoonstap49(),structuredClone(earlier49)]){
  const {a}=prepareTVShare(w,'c28','c0',1000);
  assert.equal(a.country,'België');
  assert.equal(a.pct,11);
  assert.ok(a.advance>14.292);
 }
});
test('TV19e · in de huidige opening krijgt VVV bij beide fondsgroottes geen voorschot',()=>{
 for(const capital of [500,1000]){
  const w=structuredClone(sample),t=w.teams.c28;
  assert.equal(t.cash,57.423);
  mediaRound(w,'c0',capital);
  assert.equal(t.media44,undefined);
  assert.equal(t.cash,57.423);
  assert.equal(F.settlement(w,t,null,1,true).ceded44,0);
 }
});
function mediaRound(w,participant,capital){
 const games=score=>Array.from({length:9},()=>duel(score,0,participant,en[0]));
 w.tv44=series(games([3,1]),w).tv44;w.year=2;w.day=2;
 for(const country of ['België','Frankrijk'])assert(I.direct44(w,country,capital));
 F.mediaDay44(w);
 return games;
}
function prepareTVShare(w,id,participant,capital=500){
 const t=w.teams[id],games=mediaRound(w,participant,capital);
 const a=t.media44;
 assert.equal(a.status,'held');
 assert.equal(a.base,F.tvShare44(F.settlement(w,t,null,1,true).grossRights44,a.pct));
 return {a,t,games};
}
function verifyTVShare(w,id,offer,participant='c131',pct){
 const {a,t,games}=prepareTVShare(w,id,participant);
 assert.equal(a.advance,offer);
 if(pct!=null)assert.equal(a.pct,pct);
 const expected=a.base,advance=a.advance,first=F.settlement(w,t),key=F.mediaKey44(a),cash=t.cash;
 assert(F.decideMedia44(w,t,true,key,true));
 assert.equal(F.round9(t.cash-cash),advance);
 assert.equal(F.settlement(w,t).ceded44,0);
 assert.equal(F.settlement(w,t,null,1,true).ceded44,expected);
 const fund=I.funds44(w)[a.country]||0;
 close(w,games([1,3]));
 assert.equal(F.settlement(w,t).rights,first.rights);
 const forecast=F.settlement(w,t,null,1,true);
 assert.ok(forecast.ceded44<expected);
 w.year++;w.day=0;
 const actual=F.settlement(w,t);
 assert.equal(actual.ceded44,forecast.ceded44);
 assert.equal(actual.ceded44,F.tvShare44(actual.grossRights44,a.pct));
 assert.equal(F.round9(actual.rights+actual.ceded44),actual.grossRights44);
 assert.equal(a.advance,advance);
 assert.equal(a.base,expected);
 t.ledger={...actual,gate:0,prizes:0};w.day=172;
 F.closeBooks(t,w.year,w);F.closeBooks(t,w.year,w);
 assert.equal(F.round9((I.funds44(w)[a.country]||0)-fund),actual.ceded44);
 console.log(t.name,'percentage',a.pct,'voorschot',advance,'verwacht',expected,'werkelijk',actual.ceded44);
}
test('TV20 · afgesloten uitslag beïnvloedt het nieuwe pakket bij de echte jaarovergang en blijft laadbaar',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.finished=true;w.day=172;
 w.pyramid=Object.fromEntries(Object.keys(w.strength).map(c=>[
  c,w.strength[c].map((_,d)=>K.division(w,c,d))]));
 w.euroGroups=[[[t.id,en[0]]],[],[]];
 w.fixtures.push({...duel(),day:37,id:'euro-tv',winner:t.id});
 const rights=F.settlement(w,t).grossRights44;
 assert.ok(C.newSeason(w));
 assert.equal(t.ledger.grossRights44,rights);
 assert.equal(w.year,2);
 assert.equal(row(w).wins,1);assert.equal(row(w).games,1);
 assert.ok(F.tvValue44(w,t)>0);
 const save=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(save));
 assert.deepEqual(F.tvTable44(save),F.tvTable44(w));
});
function withdrawalTV44(){
 const w=structuredClone(sample),t=w.teams.c72;
 w.year=2;w.day=0;
 w.entries=[[t.id,nl[0]],[],[]];w.euroGroups=[[[t.id,nl[0]]],[],[]];
 const first={...duel([2,0],0,t.id,nl[0]),id:'gespeeld',day:37};
 w.fixtures.push(first,{...first,id:'later',day:65,sc:null});
 t.media44={year:1,status:'signed',day:2,club:t.id,pct:3,advance:100,country:'België'};
 F.openBooks(t);F.groundYear42(w);
 w.day=1;for(const team of Object.values(w.teams))F.licence9(w,team);
 w.day=17;F.groundYear42(w,true);
 const own=F.settlement(w,t);
 w.day=49;
 t.cash=-1e9;t.deadline22={year:2,day:49};
 V.distress22(w);
 assert.equal(t.withdrawn22,2);
 assert.ok(w.fixtures.some(f=>f.id==='gespeeld'&&f.withdrawn22));
 assert.ok(!w.fixtures.some(f=>f.id==='later'));
 assert.ok(w.withdrawals22.some(x=>x.club===t.id&&x.played11.includes('gespeeld')&&x.cancelled11.includes('later')));
 return {w,t,own};
}
test('TV21 · de uitval van een club wist een uitgezonden duel niet en vult geen geschrapt duel in',()=>{
 const {w,t}=withdrawalTV44();
 const market=K.television44(w).markets;
 assert.equal(market[t.country].recent[0].wins,1);
 assert.equal(market.Nederland.recent[0].losses,1);
 assert.equal(market[t.country].recent[0].games,1);
});
test('TV22 · tussentijdse afdracht op de halve euro bij opheffing loopt tot de werkelijke dag',()=>{
 const {w,t,own}=withdrawalTV44();
 // Day 49 lies three days into the four-day fifteenth wage week.
 assert.equal(D.portion11(w),(14+3/4)/52);
 assert.equal(own.ceded44,170.04);
 assert.equal(t.ledger.ceded44,48.233);
 const old=I.funds44(w)['België']||0;
 w.day=172;w.finished=true;
 V.restart22(w,t);F.closeBooks(t,2,w);
 assert.equal(F.round9((I.funds44(w)['België']||0)-old),48.233);
 assert.equal(t.ledger.media44.proceeds,48.233);
});
test('TV23 · alle wachtclubs behouden hun diensten los van het landresultaat, zonder inschrijving geen tv-geld',()=>{
 const w=structuredClone(sample),waiting=Object.values(w.teams).filter(t=>t.division===4);
 w.year=2;F.groundYear42(w);w.day=1;
 for(const t of Object.values(w.teams))F.licence9(w,t);
 w.day=17;F.groundYear42(w,true);
 const scenarios=Object.keys(w.strength).map(country=>K.division(w,country,0)[0]);
 const matches=[];
 for(let i=0;i<scenarios.length;i+=2)matches.push(duel([1,0],0,scenarios[i],scenarios[i+1]));
 const changed={...w,tv44:series(matches).tv44};
 assert.equal(waiting.length,16);
 for(const t of waiting){
  const before=F.settlement(w,t),after=F.settlement(changed,t);
  assert.notEqual(after.rights,before.rights);
  for(const key of ['merit','venue42','relief42','wageAid42','maintenance','operating'])
   assert.equal(after[key],before[key]);
  const missing={...t,pending22:true};
  const absent=F.settlement(changed,missing);
  assert.equal(absent.rights,0);
  assert.equal(absent.ceded44,0);
  assert.equal(absent.income,absent.venue42);
  assert.equal(absent.income,F.settlement(w,missing).income);
 }
});
