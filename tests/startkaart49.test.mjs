import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_landing:L,world_career:C,ui_shared:{byId}}=await engine('ui/game.js','ui/app.js');
const teams=Object.fromEntries(['c0','c1','c2','c3'].map((id,i)=>[id,{...byId[id],division:i}]));
const match=(day,h='c0',a='c1',type='league')=>({day,h,a,type});
const world=()=>({teams,club:'c0',year:3,day:42,fixtures:[match(50),match(41),{...match(43),sc:[1,1]}]});
test('Startscherm toont bij aanstelling de keuze die voor de eerste aftrap komt',()=>{
 const w=world();
 w.private21={first34:true};
 assert.match(L.summary31(w).next31,/eerste contract/i);
 delete w.private21;
 assert.equal(L.summary31(w).next31,C.dateLabel(w,50)+' · Thuis tegen '+teams.c1.name);
 w.youthReply42=[{club:w.club}];
 assert.match(L.summary31(w).next31,/jeugd/i);
});
test('Zonder club telt de achtergebleven navigatieclub nergens mee',()=>{
 const w={...world(),unemployed20:{year:3}};
 const free=L.summary31(w);
 assert.equal(free.division31,'Vrije trainer');
 assert.equal(free.team31,undefined);
 assert.ok(free.next31.includes(C.dateLabel(w,42))&&free.next31.includes('vacatures'));
 w.coach='nNED';
 w.fixtures.push(match(51,'nDEN','nNED','intl'));
 const coach=L.summary31(w);
 assert.equal(coach.team31.id,'nNED');
 assert.match(coach.division31,/Bondscoach · Nederland/);
 assert.equal(coach.next31,C.dateLabel(w,51)+' · Uit bij Denemarken');
 w.jobOffer={id:'c3',until:47};
 assert.equal(L.summary31(w).next31,'Trainersaanbod · '+teams.c3.name+' · t/m '+C.dateLabel(w,47));
 w.jobOffer.signed=true;
 assert.equal(L.summary31(w).next31,coach.next31);
 w.finished=true;
 assert.equal(L.summary31(w).next31,'Nieuw seizoen bij '+teams.c3.name);
});
test('Gelijktijdige rollen verwijzen naar de eerstvolgende echte wedstrijd',()=>{
 const w={...world(),owner21:{active:'c2'},coach:'nNED'};
 w.fixtures.push(match(47,'c2','c3'),match(49,'nNED','nDEN','intl'));
 const keys=JSON.stringify(w);
 assert.equal(L.summary31(w).next31,C.dateLabel(w,47)+' · '+teams.c2.name+' thuis tegen '+teams.c3.name);
 assert.equal(JSON.stringify(w),keys);
 w.fixtures.at(-2).sc=[0,1];
 assert.equal(L.summary31(w).next31,C.dateLabel(w,49)+' · Nederland thuis tegen Denemarken');
 w.fixtures.push(match(42,'c2','c0'));
 assert.equal(C.ownPending(w),w.fixtures.at(-1));
 assert.equal(L.summary31(w).next31,'Vandaag · '+teams.c2.name+' thuis tegen '+teams.c0.name);
 w.unemployed20={year:w.year};
 const owner=L.summary31(w);
 assert.equal(owner.team31.id,'c2');
 assert.equal(owner.next31,'Vandaag · Thuis tegen '+teams.c0.name);
});
test('Loting en seizoenafsluiting zijn geen oude wedstrijden',()=>{
 const w=world();
 w.fixtures.length=0;
 assert.ok(L.summary31(w).next31.includes(C.dateLabel(w,42)));
 w.finished=true;
 assert.equal(L.summary31(w).next31,'Seizoen afgerond');
});

const {ui_competition_guide:guide,world_competitions:K}=await engine('ui/game.js','ui/app.js');
function closing(){
 const teams={},pyramid={};
 for(const c of Object.keys(K.initialCo)){
  pyramid[c]=Array.from({length:5},(_,division)=>Array.from({length:division===4?2:8},(_,n)=>{
   const id=c+'-'+division+'-'+n;
   teams[id]={id,division,country:c};return id;
  }));
 }
 return {year:5,finished:true,co:[K.initialCo],seed:23901,teams,pyramid,winners:{}};
}
test('De dubbel telt als twee prijzen en geeft precies één Europees ticket',()=>{
 const w=closing(),t=w.teams['Nederland-0-0'];
 w.winners={Nederland:t.id,'Supercup Nederland':t.id,'Europa League':'Nederland-0-4'};
 const before=JSON.stringify(w);
 const moment=guide.closing49(w,t,{});
 assert.deepEqual(moment.highlights,['Landskampioen','Beker Nederland','Supercup Nederland','Champions League · groepsfase']);
 assert.equal(moment.ticket,'Champions League');
 assert.match(moment.detail,/inschrijvingscontrole.*22 jul 2031/);
 assert.equal(JSON.stringify(w),before);
 w.finished=false;
 assert.equal(guide.closing49(w,t,{}),null);
});
test('Promotie, degradatie en uitsluiting laten de beker intact',()=>{
 const w=closing(),t=w.teams['Nederland-2-0'];
 w.winners.Nederland=t.id;
 const moment=guide.closing49(w,t,{up:true});
 assert.deepEqual(moment.highlights,['Kampioen Divisie 3','Sportieve promotie naar Divisie 2','Beker Nederland','Europa League · groepsfase']);
 t.licence={action:'refuse',year:6};
 const refused=guide.closing49(w,t,{up:true,europe:true});
 assert.equal(refused.ticket,null);
 assert.match(refused.detail,/geen Europees ticket/i);
 assert.ok(refused.highlights.includes('Beker Nederland'));
 t.licence.year=5;
 assert.equal(guide.closing49(w,t,{up:true}).ticket,'Europa League');
 const lower=w.teams['Nederland-3-7'];
 assert.deepEqual(guide.closing49(w,lower,{down:true}).highlights,['Sportieve degradatie naar de wachtkamer']);
 const single=w.teams['Nederland-4-0'];
 w.pyramid.Nederland[4].pop();
 assert.deepEqual(guide.closing49(w,single,{}).highlights,[]);
});
test('Vervanging uit een ander land volgt de echte toewijzing zonder club bij te maken',()=>{
 const w=closing();
 for(const t of Object.values(w.teams))if(t.country==='België')t.licence={action:'refuse',year:6};
 const field=K.qualifying28(w);
 for(const t of Object.values(w.teams)){
  const place=field.findIndex(ids=>ids.includes(t.id));
  const result=guide.closing49(w,t,{});
  assert.equal(result.ticket,K.euros[place]??null,t.id);
 }
 assert.equal(guide.closing49(w,w.teams['Engeland-0-5'],{}).ticket,'Champions League');
});
test('Een uitnodiging of bod met een eerdere termijn gaat voor de volgende wedstrijd',()=>{
 const w=world();
 w.invitation={club:'c2',day:47,until:46};
 assert.equal(L.summary31(w).next31,'Uitnodiging '+teams.c2.name+' · t/m '+C.dateLabel(w,46));
 w.owner21={active:'c3'};w.teams={...teams,c3:{...teams.c3,desk42:{incoming:{name:'M. Bakker',owner:'c3',until:42}}}};
 assert.equal(L.summary31(w).next31,'Bod op M. Bakker · '+teams.c3.name+' · vandaag');
 w.day=47;
 assert.equal(L.summary31(w).next31,C.dateLabel(w,50)+' · Thuis tegen '+teams.c1.name);
});
test('KV-05 · de speeldag blijft zichtbaar naast reacties met dezelfde einddatum',()=>{
 const w=world(),game=C.dateLabel(w,50)+' · Thuis tegen '+teams.c1.name;
 w.invitation={club:'c2',day:55,until:50};
 assert.equal(L.summary31(w).next31,game+' · Ook reageren op de uitnodiging van '+teams.c2.name);
 w.day=50;
 const before=JSON.stringify(w);
 assert.equal(L.summary31(w).next31,'Vandaag · Thuis tegen '+teams.c1.name+' · Ook reageren op de uitnodiging van '+teams.c2.name);
 assert.equal(JSON.stringify(w),before);
 w.invitation.until=49;
 assert.equal(L.summary31(w).next31,'Vandaag · Thuis tegen '+teams.c1.name);
});
test('KV-05 · tegenvoorstel voor een oefenduel, geen aanvraag waarop de club nog antwoordt',()=>{
 const w=world();
 w.friendlyRequests=[{club:'c2',day:48,due:43},{club:'c3',day:45,until:44}];
 const expected='Oefenduel · tegenvoorstel van '+teams.c3.name+' · t/m '+C.dateLabel(w,44);
 assert.equal(L.summary31(w).next31,expected);
 w.day=44;
 assert.equal(L.summary31(w).next31,'Oefenduel · tegenvoorstel van '+teams.c3.name+' · vandaag');
 w.day=45;
 assert.equal(L.summary31(w).next31,C.dateLabel(w,50)+' · Thuis tegen '+teams.c1.name);
});
test('KV-05 · eigen tegenbod, aanbod van de eigenaarsclub, wachten en verlopen',()=>{
 const w=world(),owner={...teams.c2,offers22:[{state:'counter',name:'P. Vink',expires:43}]};
 w.teams={...teams,c2:owner};
 w.owner21={active:'c2'};
 w.offers=[{state:'counter',name:'J. Smit',expires:42},{state:'waiting',name:'A. Vis',expires:43}];
 assert.equal(L.summary31(w).next31,'Tegenbod voor J. Smit · '+teams.c0.name+' · vandaag');
 w.day=43;
 assert.equal(L.summary31(w).next31,'Tegenbod voor P. Vink · '+teams.c2.name+' · vandaag');
 w.unemployed20={year:w.year};w.day=42;
 assert.equal(L.summary31(w).next31,'Tegenbod voor P. Vink · '+teams.c2.name+' · t/m '+C.dateLabel(w,43));
 w.owner21=null;
 assert.match(L.summary31(w).next31,/vacatures/);
});
test('KV-05 · niet tweemaal tellen bij trainer en eigenaar en geen latere opdracht naar voren halen',()=>{
 const w=world();
 w.owner21={active:'c0'};
 w.offers=[{state:'counter',name:'J. Smit',expires:44}];
 w.teams={...teams,c0:{...teams.c0,offers22:w.offers}};
 w.invitation={club:'c2',day:47,until:45};
 assert.equal(L.summary31(w).next31,'Tegenbod voor J. Smit · '+teams.c0.name+' · t/m '+C.dateLabel(w,44));
 w.invitation.until=44;
 assert.equal(L.summary31(w).next31,'Uitnodiging '+teams.c2.name+' · t/m '+C.dateLabel(w,44)+' · nog 1 reactie');
});
test('KV-05 · afkoopsom in dossier met trainerswisseling blijft ook op het beginscherm actueel',()=>{
 const w=world();
 w.teams=Object.fromEntries(Object.entries(teams).map(([id,t])=>[id,{...t,roster:[]}]));
 w.private21={settlementDue34:true};
 w.teams.c1.unpaid22=[{user:true,settlement34:{dueYear:w.year,dueDay:w.day}}];
 assert.equal(L.summary31(w).next31,'Afkoopsom · '+teams.c1.name+' · vandaag');
 w.day++;
 assert.equal(L.summary31(w).next31,C.dateLabel(w,50)+' · Thuis tegen '+teams.c1.name);
});
