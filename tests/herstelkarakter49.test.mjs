import {test} from 'node:test';
import assert from 'node:assert/strict';
import {serialize,deserialize} from 'node:v8';
import {engine} from './bundle.mjs';
const {world_career:C,world_training:{health21:H},world_deals:D,talent29:T}=await engine();
const sample=serialize(C.createWorld('c0',23901));
function case49(days){
 const w=deserialize(sample),b=w.teams.c0;
 const t=Object.values(w.teams).find(x=>x.roster.some(p=>p.id==='p1pghms4-1'));
 const p=t.roster.find(a=>a.id==='p1pghms4-1');
 const before=D.character20(p,w.day);
 w.day=3;
 H.injury(w,p,{days,kind:'Knieblessure'},t);
 return {w,p,t,b,before};
}
function search({w,p,b}){
 const find=trait=>T.filter(w,b,{text:p.name,trait}).find(x=>x.p.id===p.id);
 const x=find('');
 assert.ok(x.n>=48);
 return {score:x.score,professional:!!find('Professioneel'),security:!!find('Zoekt zekerheid')};
}
test('H-A07 · dezelfde bij de scout bekende eigenschappen sturen de aanbeveling en de filters',()=>{
 const a=case49(19),b=case49(20);
 assert.deepEqual(H.interval14(a.b,a.p,a.w.day),H.interval14(b.b,b.p,b.w.day));
 const x=search(a),y=search(b);
 console.log('Karakter',a.p.name,a.t.name,a.before,x,y);
 assert.ok(x.professional&&!x.security);
 assert.deepEqual(x,y);
 a.w.day=b.w.day=23;
 const shorter=search(a);
 assert.ok(shorter.professional&&!shorter.security);
 const later=search(b);
 assert.ok(!later.professional&&later.security);
});
test('H-A07 · karakter en belangen volgen waargenomen uitval en eerder ernstig letsel',()=>{
 const a=case49(19),b=case49(20);
 const visible=({w,p})=>({description:D.character20(p,w.day),traits:D.persona20(p,w.day)});
 assert.deepEqual(visible(a),visible(b));
 assert.equal(visible(b).description,b.before);
 a.w.day=b.w.day=23;
 assert.notEqual(visible(a).description,visible(b).description);
 const previous=visible(b);
 H.injury(b.w,b.p,{days:27,kind:'Voetblessure'},b.t);
 assert.deepEqual(visible(b),previous);
 assert.equal(b.p.life20.inj,2);
});
