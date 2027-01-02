import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {opening49,legacy49} from './jeugdlichting49.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S,world_deals:D,ui_desk:UI}=await engine('ui/game.js','ui/month.js');
const world=await opening49();
const mail=w=>w.news.filter(n=>n.msg.includes('lichting is bekend'));
const check=(w,n,route='')=>{
 const links=Array.from(UI.letter(w,n).matchAll(/data-act="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(links,route?[route,'close']:['close']);
};
const coach='go15:Scout:Jeugd',owner='office42:Scout:Jeugd';
for(const [version,source] of [['nieuw',world],['eerder kantoor',legacy49(world,true)],['2.48',legacy49(world)]]){
 test('Jeugdlichting · '+version+' · eigen opleiding, ook na opnieuw laden',async()=>{
  const w=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w:source}))).w;
  assert.ok(S.validWorld(w));
  assert.deepEqual(mail(w),mail(source));
  const [a,b]=mail(w);
  assert.equal(mail(w).length,2);
  assert.match(a.msg,/Magdeburg/);
  assert.equal(UI.category(a.msg,a),'Jeugd');
  assert.equal(UI.category(b.msg,b),'Jeugd');
  assert.equal((UI.mailbox(w,'Jeugd').match(/data-act="letter:/g)||[]).length,2);
  assert.doesNotMatch(UI.mailbox(w,'Transfers'),/lichting is bekend/);
  assert.match(UI.mailbox(w,'Jeugd'),/Magdeburg/);
  check(w,a,owner);check(w,b,coach);
  w.unemployed20=true;
  check(w,a,owner);check(w,b);
  delete w.unemployed20;
  w.jobHistory=[{year:w.year,day:w.day,from:w.club}];
  w.club='c1';
  check(w,a,owner);check(w,b);
  w.owner21.portfolio.c95.pct=50;
  check(w,a);
  w.owner21.active='c1';w.owner21.portfolio.c1={pct:51};
  check(w,a);
 });
 test('Jeugdlichting · '+version+' · ander seizoen, oude machtiging en faillissement',()=>{
  const w=structuredClone(source),[a,b]=mail(w);
  w.year++;
  check(w,a);check(w,b);
  w.year--;w.day--;
  check(w,a);check(w,b);
  w.day++;
  const office=D.office42(w,w.teams.c95);
  check(office,a);check(office,b);
  delete w.teams.c95.desk42;
  check(office,a);check(office,b);
  w.teams.c95.insolvent22=w.teams.c16.insolvent22=true;
  check(w,a);check(w,b);
 });
}
test('Jeugdlichting · geen club bij een onbewezen oude brief, verwisseld kantoor of ontbrekende rol',()=>{
 const w=structuredClone(world),[a,b]=mail(w);
 assert.deepEqual([a.intake49,a.office32,b.intake49,b.office32],['owner','c95','trainer','c16']);
 check(w,{...a,office32:'c16'});check(w,{...b,office32:'c95'});
 check(w,{...a,owner32:undefined});check(w,{...b,office32:undefined});
 const old=legacy49(w),[letter]=mail(old);
 old.teams.c1.name=old.teams.c95.name;
 check(old,letter);
 delete a.owner32;assert.equal(S.validWorld(w),false);
 a.owner32=true;b.intake49='onbekend';assert.equal(S.validWorld(w),false);
 b.intake49='trainer';delete b.office32;assert.equal(S.validWorld(w),false);
});
test('Jeugdlichting · gewone scoutingrapporten en vorige onderwerpsfilters blijven beschikbaar',()=>{
 const w=structuredClone(world);
 const report={day:1,year:1,msg:'Scoutingrapport over een nieuwe speler.',office32:'c16'};
 check(w,report,'go15:Scout:Rapporten');
 const p=w.teams.c16.intake14.players[0];
 w.news=[report,{...report,msg:p.name+' · Voorstel bij Scouting › Jeugd.',youth29:p.id}];
 assert.match(UI.mailbox(w,'Jeugd'),new RegExp(p.name));
 assert.match(UI.mailbox(w,'Transfers'),new RegExp(p.name));
 assert.match(UI.mailbox(w,'Transfers'),/Scoutingrapport/);
 assert.doesNotMatch(UI.mailbox(w,'Jeugd'),/Scoutingrapport/);
});
