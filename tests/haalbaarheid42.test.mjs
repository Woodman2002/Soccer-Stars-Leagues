import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_training:T}=await engine();
const R=D.relations21,original=C.createWorld('c0',23901);

function setup(manual){
 const w=structuredClone(original),t=w.teams[manual?'c0':'c1'],p=t.roster[0];
 w.long16=false;
 t.cash=100000;
 Object.assign(p,{age:25,trainingYear:w.year,blocks:2,contract:3,aim:75,injuredUntil:0});
 delete R.ensure(w,t,p).mentor;
 assert.equal(R.mentor(t,p),null);
 const book=()=>manual?T.scheduleTraining(w,p.id,'aim'):T.bookTraining42(w,t,p,'aim');
 return {w,t,p,book};
}

for(const manual of [true,false]){
 const coach=manual?'gebruiker':'AI';
 test(coach+' kan zonder mentor geen derde blok beloven',()=>{
  const {w,t,p,book}=setup(manual);
  assert.equal(book(),false);
  assert.equal(R.can(w,t,p,'guide'),false);
  assert.equal(R.pact(w,t,p,'guide'),false);
  p.trainingYear--;
  assert.equal(R.can(w,t,p,'guide'),true);
  t.absent9=['training'];
  assert.equal(R.can(w,t,p,'guide'),false);
  t.absent9=[];
  assert.equal(book(),true);
 });

 test(coach+' kan een lopend blok ook na de laatste boekingsdag inlossen',()=>{
  const {w,t,p,book}=setup(manual);
  p.blocks=1;
  w.day=144;
  assert.equal(R.can(w,t,p,'guide'),true);
  assert.equal(book(),true);
  const plan=manual?w.training:t.course12,cash=t.cash;
  assert.equal(plan.due,172);
  w.day++;
  assert.equal(book(),false);
  assert.equal(R.can(w,t,p,'guide'),true);
  assert.equal(R.pact(w,t,p,'guide'),true);
  assert.equal(t.cash,cash);
  for(let i=0;i<3;i++)D.track17(w,t,p,1,90,true);
  assert.equal(p.mood17.promise20?.kind,'guide');
  // Eén eerder uitgevoerde en verrekende sessie volstaat voor afronding.
  plan.trained21=plan.credited42=1;
  w.day=plan.due;
  assert.equal(T.finishBlock12(w,t,plan).sessions,1);
  assert.equal(p.rel21.review?.kept,true);
  assert.equal(p.blocks,2);
  assert.equal(R.can(w,t,p,'guide'),false);
 });

 test(coach+' onderscheidt een bezet trainingsblok en een bestaande mentor',()=>{
  const {w,t,p}=setup(manual),a=t.roster[1];
  p.blocks=1;
  w.day=143;
  a.aim=70;
  assert.equal(T.bookTraining42(w,t,a,'aim'),true);
  assert.equal(R.can(w,t,p,'guide'),false);
  // Ook na zijn 25e verjaardag kan de speler begeleiding voortzetten.
  a.age=33;a.mood17.state=0;a.injuredUntil=0;
  p.rel21.mentor=a.id;
  assert.equal(R.pact(w,t,p,'guide'),true);
  for(let i=0;i<3;i++)D.track17(w,t,p,1,90,true);
  assert.equal(p.rel21.review?.kept,true);
 });

 test(coach+' controleert herstel en verrichte sessies in een lang seizoen',()=>{
  const {w,t,p,book}=setup(manual);
  w.long16=true;
  w.day=291;
  p.blocks=1;
  p.injuredUntil=293;
  assert.equal(R.can(w,t,p,'guide'),false);
  p.injuredUntil=292;
  assert.equal(R.can(w,t,p,'guide'),true);
  assert.equal(book(),false);
  w.day++;
  assert.equal(book(),true);
  const plan=manual?w.training:t.course12;
  w.day=319;
  p.injuredUntil=321;
  assert.equal(R.can(w,t,p,'guide'),false);
  plan.trained21=plan.credited42=1;
  assert.equal(R.can(w,t,p,'guide'),true);
 });
}

test('grenswaarden voor drie volledige duels en de hoogste contractrol',()=>{
 const {w,t,p}=setup(true);
 p.mood17.role=7;
 p.mood17.recent=Array(8).fill(.97);
 assert.equal(R.can(w,t,p,'role'),false);
 assert.equal(R.pact(w,t,p,'minutes'),true);
 assert.equal(p.mood17.promise20.goal,270);
 for(let i=0;i<3;i++)D.track17(w,t,p,1,90,true);
 assert.equal(p.rel21.review?.kept,true);
 p.mood17.recent=Array(8).fill(1);
 assert.equal(R.can(w,t,p,'minutes'),false);
});
for(const manual of [true,false]){
 const coach=manual?'gebruiker':'AI';
 test(coach+' belooft geen verhuur tussen vensters of na het laatste clubduel',()=>{
  const {w,t}=setup(manual);
  const p=t.roster.at(-1);
  p.contract=3;p.injuredUntil=0;p.mood17.request='Verhuur';
  const can=()=>R.can(w,t,p,'loan');
  const late={h:'c2',a:'c3',day:164,type:'league'};
  w.fixtures=[late];w.day=26;
  assert.ok(can());
  w.day=27;
  assert.equal(can(),false);
  assert.equal(R.pact(w,t,p,'loan'),false);
  assert.equal(p.mood17.promise20,undefined);
  w.day=63;assert.equal(can(),false);
  w.day=64;assert.ok(can());
  p.injuredUntil=165;assert.equal(can(),false);
  p.injuredUntil=164;assert.ok(can());
  late.type='intl';assert.equal(can(),false);
  late.type='league';late.sc=[2,2];assert.equal(can(),false);
  delete late.sc;w.day=164;assert.ok(can());
  w.day=165;assert.equal(can(),false);
 });
}
