import {voorLoonstap49} from './startloon49.mjs';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_abroad:B}=await engine();
const sample=voorLoonstap49();
const id='p102v9jj-0',club='c131',other='c170';
function desks(own='AI',rival='AI',country=other){
 const w=structuredClone(sample),t=w.teams[club],r=w.teams[country]||B.employer42(w,country),p=w.free.find(x=>x.id===id);
 assert.equal(p.name,'Adrián Álvarez');
 w.day=2;t.cash=22000;
 for(const [desk,team] of [[own,t],[rival,r]])if(desk==='TR'){w.club=team.id;delete w.unemployed20}
 for(const [desk,team] of [[own,t],[rival,r]])if(desk==='OW'){
  team.owner20='Consortium';
  const ask=D.shareQuote22(w,team,51).ask;
  D.payPrivate21(w,ask+6500,'Loopbaan','c1');
  D.tradeOwner21(w,team,51,ask);
  assert.equal(w.owner21.active,team.id);
 }
 return {w,t,r,p};
}
function duel({own='AI',rival='AI',a=50,b=55,reverse=false,swap=false,respond=true,country=other,today=false,reload=false}={}){
 let {w,t,r,p}=desks(own,rival,country);
 const both=[club,country],first=B.contract42(w,t,null,p),second=B.contract42(w,r,null,p);
 if(!first?.willing||!second?.willing)throw Error('not willing');
 const who=kind=>kind==='TR'?w:kind==='OW'?D.office42(w,w.teams[w.owner21.active]):null;
 const add=(side,team,quote,weekly)=>{
  const desk=who(side),deal={...quote,weekly};
  const ok=desk?M.offer(desk,'free',id,0,3,0,deal.role,weekly,{...deal.options20,sign28:deal.fee,today14:today},both):M.hold28(w,team,{seller:null,p,fee:0,deal},true,both);
  if(!ok)throw Error('rejected '+side+' '+team.id);
 };
 const rows=[[own,t,first,a],[rival,r,second,b]];
 for(const row of reverse?rows.slice().reverse():rows)add(...row);
 const due=M.decision42(w,'free',id);
 if(due>w.day)w.day=due;
 const settle=()=>{if(swap){D.ownerDay22(w);M.settleOffers(w)}else{M.settleOffers(w);D.ownerDay22(w)}M.resolve28(w)};
 settle();

 if(reload){w=JSON.parse(JSON.stringify(w));t=w.teams[t.id];r=w.teams[r.id]||B.employer42(w,r.id);p=w.free.find(x=>x.id===id)||[t,r].flatMap(c=>c.roster).find(x=>x.id===id);settle()}
 const actions=[];
 if(respond){
  for(const [side] of rows){
   const desk=who(side);
   const c=desk?.offers.find(o=>o.id===id&&o.state==='counter')?.personal17;
   if(c)actions.push([side,c,M.improve29(desk,id,Math.round(c*1000))]);
  }
 }

 M.resolve28(w,true);M.resolve28(w,true);
 const price=x=>Math.round(x*1000);
 const total=Object.values(w.teams).flatMap(x=>x.roster).concat(w.free,r.outside42?r.roster:[]).filter(x=>x.id===id);
 assert.equal(total.length,1);
 return {club:p.mood17?.club,price:price(p.week17),moves:w.moves,
   answers:actions.map(x=>Math.round(x[1]*1000)),cash:[price(t.cash),price(r.cash)]};
}
for(const a of [50,65])test('Eén laatste reactie in beide kantoren, onafhankelijk van volgorde en opnieuw openen bij '+a+' duizend',()=>{
 const base=duel({a});
 assert.equal(base.moves,1);assert.equal(base.club,club);
 for(const [own,rival]of [['TR','OW'],['OW','TR'],['TR','AI'],['OW','AI'],['AI','TR'],['AI','OW']]){
  for(const order of [false,true]){
   const actual=duel({a,own,rival,reverse:order,swap:order,reload:order});
   const expected=own==='AI'?[]:[base.price];
   assert.deepEqual(actual,{...base,answers:expected},own+'/'+rival+' volgorde '+order+' '+JSON.stringify(actual));
  }
 }
});
test('Een binnenlandse club krijgt geen extra ronde nadat de buitenlandse club de eigen loonvraag heeft geaccepteerd',()=>{
 for(const b of [50,55]){
  const input={country:'extESP',a:65,b},base=duel(input);
  assert.equal(base.moves,1);
  assert.equal(base.club,b===50?'extESP':club);
  for(const own of ['TR','OW'])for(const order of [false,true]){
   const actual=duel({...input,own,reverse:order,swap:order,reload:order});
   assert.deepEqual(actual,{...base,answers:base.club===club?[base.price]:[]});
  }
 }
});
test('Bij afzien van een tegenbod houdt het beste eerdere aanbod zijn kans, ook zonder AI-bieder',()=>{
 const base=duel({own:'TR',rival:'AI',respond:false});
 assert.equal(base.moves,1);assert.equal(base.club,other);
 for(const [own,rival]of [['OW','TR'],['TR','OW']]){
  const out=duel({own,rival,respond:false,reload:true,swap:true});
  assert.deepEqual(out,base);
 }
});
test('Na een wijziging kunnen beide bedragen te laag zijn. Ieder krijgt de eigen loonvraag vóór de andere verbeteringen',()=>{
 for(const country of [other,'extESP']){
  const input={country,a:50,b:40},base=duel(input);
  assert.equal(base.moves,1);assert.equal(base.club,club);
  for(const [own,rival]of [['TR','AI'],['OW','AI'],...(country===other?[['TR','OW'],['OW','TR']]:[])]){
   for(const redo of [true,false]){
    const actual=duel({...input,own,rival,reload:redo,swap:redo,reverse:redo,today:true});
    assert.equal(actual.answers.length,rival==='AI'?1:2);
    assert.deepEqual({...actual,answers:[]},base);
    assert.equal(actual.answers[0],base.price);
   }
  }
 }
});
