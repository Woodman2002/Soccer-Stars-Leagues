import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_recruitment:R,world_deals:D,talent29:Y}=await engine();

// Hetzelfde spelers- en clubnummer als bij de terugkeer in proef 257.
// Alleen de gegevens voor de herkenningsregel. Geen nieuwe loopbaan.
function stand(){
 const p={id:'pusmcls-0',name:'Nuno Barbosa',age:21,nat:'POR',contract:3,
  life20:{years:[],events:[],min:1350},power:56,aim:58,mass:56,stamina:55};
 const team=(id,country)=>({id,country,roster:[],facilities:{scouting:0}});
 const t=team('c19','Nederland'),s=team('c255','Portugal'),z=team('c0','Nederland');
 s.roster.push(p);
 const w={seed:23901,year:5,day:17,teams:{c19:t,c255:s,c0:z},club:z.id,unemployed20:true,
  owner21:{active:null},offers:[],watchlist:[]};
 return {w,t,s,p,z};
}
const known=({w,t,s,p})=>R.known42(w,t,p,s);
test('Eerdere huur telt voor de club na laden en na een trainerswissel. Geen extra waarneming',()=>{
 const x=stand(),{w,t,s,p}=x;
 const report=R.observation42(w,t,p,{market:43});
 assert.equal(known(x),false);
 p.life20.years=[[4,t.id,55,15,1350,0,0,0,15]];
 p.usage14={rows:[[4,t.id,'*',15,0,0,15,1350,1350,15,15]]};
 const old=JSON.stringify(w);
 assert.equal(known(x),true);
 assert.equal(Y.prior(w,t,p),0);
 assert.deepEqual(R.observation42(w,t,p,{market:43}),report);
 assert.equal(JSON.stringify(w),old);
 const loaded=JSON.parse(old),a=loaded.teams.c19,b=loaded.teams.c255;
 a.boss20={id:'andere-trainer'};
 assert.equal(R.known42(loaded,a,b.roster[0],b),true);
 assert.equal(R.known42(w,s,p,s),true);
});
test('Een bevestigde transfer, aanstelling, afrekening of huur zonder minuten laat de club herkenbaar',()=>{
 for(const kind of ['Huur','Verhuur','Terug na huur','Einde huur','Aankoop','Verkoop','Transfer','Koopoptie','Concurrerend bod']){
  for(const van of [true,false]){
   const x=stand(),{t,s,p}=x;
   p.life20.events.push([4,17,kind,van?s.id:t.id,0,van?t.id:s.id]);
   assert.equal(known(x),true,kind+' '+van);
  }
 }
 for(const kind of ['Doorstart','Contract','Jeugdcontract','Verlenging','Transfervrij','Voorcontract uitgevoerd','Einde contract','Contract afgelopen','Contract ontbonden']){
  const x=stand(),{t,s,p}=x;
  p.life20.events.push([4,0,kind,s.id,0,t.id]);
  assert.equal(known(x),false,kind+' via toelichting');
  p.life20.events.push([4,0,kind,t.id,0,s.id]);
  assert.equal(known(x),true,kind);
 }
});
test('Een benadering, roltekst, opleiding, losse verwijzing of toekomstig contract is geen arbeidsverleden',()=>{
 const x=stand(),{p,t}=x;
 for(const kind of ['Afgewezen','Vertrekwens','Voorcontract','Voorcontract blijft geldig','Voorcontract vervallen','Jeugdaanbod afgewezen','Afspraak nagekomen']){
  p.life20.events.push([4,1,kind,t.id,0,t.id]);
 }
 p.life20.events.push([6,0,'Transfer',t.id,0,'c1'],[5,18,'Contract',t.id,0,''],[4,-1,'Verkoop',t.id],null);
 p.life20.years.push([6,t.id],[4,'c190'],[4,'Volendam']);
 p.usage14={rows:[[4,t.id,'Interland · NL'],[4,t.id,'Oefenwedstrijd']]};
 p.school29=[t.id];p.life20.first=t.id;
 assert.equal(known(x),false);
 delete p.life20;
 assert.equal(known(x),false);
 p.usage14.rows.push([4,t.id,'*',0,0,0,0,0,90,1,0]);
 assert.equal(known(x),true);
 delete p.usage14;
 assert.equal(known(x),false);
});
test('Alleen een geldig kantoor gebruikt de eigen clubfeiten. Een ander kantoor erft geen kennis',()=>{
 const x=stand(),{w,t,p,s,z}=x;
 const before=R.known42(w,z,p,s);
 w.owner21.active=t.id;
 const desk=D.office42(w,t);
 assert.equal(R.known42(desk,t,p,s),false);
 p.life20.events.push([4,0,'Huur',t.id,0,s.id]);
 assert.equal(R.known42(desk,t,p,s),true);
 assert.equal(R.known42(w,z,p,s),before);
 w.owner21.active=null;
 assert.equal(R.known42(desk,t,p,s),false);
 assert.equal(known(x),true);
 w.unemployed20=false;w.club=t.id;
 assert.equal(known(x),true);
});
test('Eén marktronde leest een kandidaathistorie één keer en verwerkt een nieuwe handtekening direct',()=>{
 const x=stand(),{w,t,p,s}=x;
 let scans=0;
 const line=[4,172,'Transfer',s.id,0,'c1'];
 Object.defineProperty(line,4,{get(){throw Error('Privébedrag gelezen')}});
 p.life20.events=new Proxy([line],{get(rows,k){
  if(k===Symbol.iterator)scans++;
  return rows[k];
 }});
 R.withViews14(w,()=>{
  for(let i=0;i<60;i++)assert.equal(known(x),false);
  assert.equal(scans,1);
  p.life20.events.push([5,17,'Terug na huur',s.id,0,t.id]);
  assert.equal(known(x),true);
  assert.equal(scans,2);
 });
 R.withViews14(w,()=>assert.equal(known(x),true));
 assert.equal(scans,3);
});
test('Een nog niet ingegaan feit wordt pas zichtbaar op de eigen datum',()=>{
 const x=stand();
 x.p.life20.events.push([5,18,'Contract',x.t.id,0,'']);
 R.withViews14(x.w,()=>{
  assert.equal(known(x),false);
  x.w.day=18;
  assert.equal(known(x),true);
 });
});
