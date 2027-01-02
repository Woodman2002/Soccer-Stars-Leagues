import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,squad14}=await engine('ui/game.js','ui/team-picker.js',source=>source+'\nexport {squad14};');
const sample=C.createWorld('c0',23901);
const selection=w=>squad14.view(w,'Spelers');

// Read the registration disclosure itself, never the nearby match-day advice.
function banner(w,alert=false){
 const html=selection(w);
 const entries=[...html.matchAll(/<details\b([^>]*\bsqEntry49\b[^>]*)>([\s\S]*?)<\/details>/g)];
 if(!entries.length){
  assert.doesNotMatch(html,/sqEntry49|De bond controleert automatisch/);
  return undefined;
 }
 assert.equal(entries.length,1);
 const [,attrs,body]=entries[0];
 assert.match(body,/<summary\b[^>]*>Inschrijving<\/summary>/);
 assert.equal(/\bopen\b/.test(attrs),alert,'Een probleem staat direct open');
 assert.equal(/\bsqAlert\b/.test(body),alert,'Waarschuwing hoort alleen bij een probleem');
 const note=body.match(/<small\b[^>]*\bsqNote\b[^>]*>([^<]+)<\/small>/);
 assert.ok(note,'De inschrijving bevat een toelichting');
 return note[1];
}
const links=w=>selection(w).match(/data-act="go15:Selectie:Planning"/g)?.length||0;

test('VID-11-01 · De eerste selectiepagina scheidt inzetbaarheid vandaag en op de inschrijfdatum',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=16;t.roster.length=5;
 const [p]=t.roster;
 assert.match(banner(w),/22 jul · 5 inzetbaar verwacht, minimaal 5.*automatisch.*Geen actie nodig/);
 p.injuredUntil=17;
 assert.match(banner(w,true),/4–5 inzetbaar verwacht.*Controleer het blessureherstel/);
 assert.equal(links(w),1);
 delete p.injuredUntil;
 p.suspended20=18;
 t.absent9=['stand','medical'];
 t.construction={kind:'stand',due:17};
 t.parallel37={kind:'medical',due:18};
 assert.match(banner(w,true),/4 inzetbaar verwacht.*minstens 1 speler.*medische zorg/);
 assert.doesNotMatch(banner(w,true),/stadion|Geen actie nodig/);
 assert.equal(links(w),1);
 p.suspended20=17;
 assert.match(banner(w,true),/5 inzetbaar verwacht.*medische zorg/);
 t.parallel37.due=17;
 assert.match(selection(w),/4 in de basis · 0 op de bank · 1 afwezig/);
 assert.match(banner(w),/5 inzetbaar verwacht.*Geen actie nodig/);
 assert.equal(links(w),1);
 t.roster.length=3;
 assert.match(banner(w,true),/minstens 2 spelers/);
 assert.equal(links(w),1);
});

test('VID-11-01 · Oefendag, eigenaar, opbouwjaar en afgesloten controle krijgen de juiste context',()=>{
 const w=structuredClone(sample),t=w.teams.c0;
 assert.ok(C.answerFriendly(w,true));
 const friendly=w.fixtures.find(f=>f.type==='friendly'&&[f.h,f.a].includes(t.id));
 w.day=w.prepared=friendly.day;
 assert.equal(C.ownPending(w),friendly);
 assert.match(banner(w),/De bond controleert automatisch/);
 const owned=w.teams.c1;
 owned.owner20='Consortium';
 const price=D.shareQuote22(w,owned,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan',w.club);
 D.tradeOwner21(w,owned,51,price);
 assert.equal(w.owner21.active,owned.id);
 owned.roster.length=3;
 assert.match(banner(w),/Geen actie nodig/);
 assert.doesNotMatch(squad14.owner(w,owned),/sqEntry49/);
 w.day=17;
 assert.ok(banner(w));
 for(const changes of [{registered42:w.year},{day:18},{finished:true},{custom:true},{unemployed20:true}]){
  assert.equal(banner({...w,...changes}),undefined);
 }
 t.founded21={wait42:w.year};
 assert.equal(banner(w),undefined);
});
