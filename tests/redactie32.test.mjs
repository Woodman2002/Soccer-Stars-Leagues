import {test} from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const prefs=new Map();
globalThis.localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v),removeItem:k=>prefs.delete(k)};
const {ui_news:N,ui_desk:B,world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_market:M,world_deals:D,world_prices:P,world_incoming:I,world_training:T,world_loans:L,core_players:Q}=await engine();
const newGame=C.createWorld('c34',23901);
const start=()=>structuredClone(newGame);

test('Spelverloop alleen uit volledige bron, geen voordeel uit een administratieve uitslag of vertrouwelijk plan',()=>{
 const f={sc:[2,1],goals:[{side:1,time:'14:25',own:true},{side:0,time:'76:32'},{side:0,time:'90+1′',player:'Ada'}]};
 assert.match(N.details32(f),/ommekeer.*winnende goal van Ada op 90\+1′.*eigen doelpunt/);
 assert.equal(N.details32({...f,goals:[]}), '');
 assert.equal(N.details32({...f,goals:f.goals.slice(1)}), '');
 assert.equal(N.details32({...f,sc:[1,2]}), '');
 assert.equal(N.details32({...f,forfeit14:true}), '');
 const equal={sc:[1,1],goals:[{side:0},{side:1,time:'88:59',own:true,player:'Jan'}]};
 assert.match(N.details32(equal),/gelijkmaker op 88:59/);
 assert.doesNotMatch(N.details32(equal),/Jan|winnende|ommekeer/);
 const w=start(),future=w.fixtures.find(o=>o.h===w.club&&o.type==='league');
 future.sc=[9,8];future.goals=f.goals;
 const player=w.teams.c40.roster[0];
 w.tenders28=[{buyer:w.club,id:player.id,secret:'niet delen'}];
 player.injuredUntil=w.day+8;w.follow28={[player.id]:{c0:24}};
 (w.globe20.transfers??=[]).unshift([w.year,w.day+1,player.id,player.name,'c40',w.club,123,'Aankoop']);
 const items=N.events(w);
 assert.ok(!items.some(x=>x.title.includes('9–8')||x.title.includes('niet delen')||x.title.includes(player.name)));
 assert.deepEqual(N.reports(w),[]);
});

test('Post blijft bij de geadresseerde. Geen vervallen actie na baanwissel, ook zonder nieuwe herkomstvelden',()=>{
 const w=start(),p=w.teams[w.club].roster[0],name=w.teams[w.club].name;
 const report=M.note(w,'Scoutingrapport · '+p.name);
 const letter=M.note(w,'Gesprek met '+p.name);letter.player17=p.id;
 assert.match(B.letter(w,report),/Bekijk rapport/);
 assert.match(B.letter(w,letter),/talk20:/);
 const n=w.news.length;
 for(let i=0;i<121;i++)M.note(w,'Testbericht '+i);
 assert.equal(w.news.length,n+121);
 const page=B.mailbox(w);
 assert.equal(page.match(/data-act="letter:/g)?.length,12);
 assert.match(page,/Volgende/);
 assert.ok(B.mailbox(w,'Gesprekken').includes(p.name));
 const previous=w.club;
 w.day++;w.club='c2';
 w.jobHistory=[{year:w.year,day:w.day,from:previous,to:w.club}];
 for(const old of [false,true]){
  if(old){delete report.office32;delete letter.office32}
  assert.ok(B.letter(w,report).includes(name));
  assert.doesNotMatch(B.letter(w,report),/Bekijk rapport|openscout/);
  assert.doesNotMatch(B.letter(w,letter),/talk20:|go15:Selectie/);
 }
 w.unemployed20={};
 const job=M.note(w,'Je bent beschikbaar als hoofdtrainer.');
 assert.equal(job.office32,null);
 assert.doesNotMatch(B.letter(w,job),/hub14:Selectie|boardroom/);
});

test('Twee kantoren. Eén actuele deadline, verkoopbericht verliest de actie, feiten over belangstelling en voorspelling gescheiden',()=>{
 const w=start(),t=w.teams[w.club],o=w.teams.c0,b=w.teams.c2,p=t.roster[0];
 w.owner21={active:o.id,portfolio:{[o.id]:{pct:100}}};
 const desk=D.office42(w,o);
 const owner=M.note(desk,'Scoutingrapport · Bezoek');
 const work=M.note(w,'Scoutingrapport · Club');
 assert.match(B.letter(w,owner),/Eigenaar · PSV/);
 assert.doesNotMatch(B.letter(w,owner),/Bekijk rapport/);
 assert.match(B.letter(w,work),/Arsenal/);
 P.follow28(w,b,p,{insight:1,pressure:0},4,'aim');
 I.submit28(w,b,{seller:t,p,fee:1000,deal:{weekly:1}});
 assert.match(B.mailbox(w,'Actie nodig'),/decision21/);
 const origin=w.news[0],claim=N.reports(w)[0],once=B.mailbox(w,'Actie nodig');
 w.news.unshift(structuredClone(origin));
 assert.equal(B.mailbox(w,'Actie nodig').match(/class="[^"]*decision21/g)?.length,once.match(/class="[^"]*decision21/g)?.length);
 assert.equal(claim.source,0);
 assert.equal(claim.status,'Onbevestigd');
 w.incoming=null;w.day=8;
 assert.ok(!B.mailbox(w,'Actie nodig').includes(p.name));
 assert.doesNotMatch(B.letter(w,origin),/focus28:|Naar bod/);
 const end=N.reports(w).find(r=>r.id===p.id);
 assert.deepEqual({...end,status:'Onbevestigd'},claim);
 assert.equal(end.status,'Klopte niet');
 delete w.owner21.active;
 assert.doesNotMatch(B.letter(w,owner),/Bekijk rapport|go15:Eigendom/);
});

test('Echte Noord-Londense derby, één perskeuze en precies één nieuwsfeit per perspectief',()=>{
 const w=start(),t=w.teams.c34;
 const f=w.fixtures.find(f=>f.type==='league'&&[f.h,f.a].includes('c34')&&[f.h,f.a].includes('c40'));
 assert.ok(f);
 assert.equal(N.question32(w),null);
 w.day=f.day;
 assert.ok(C.simulateFixture(w,f,true));
 assert.ok(f.sc);
 assert.equal(N.events(w).filter(r=>r.link==='report:'+f.id).length,1);
 const prompt=N.question32(w);
 assert.ok(prompt,'Een werkelijk door deze trainer geleid duel');
 assert.match(prompt.duel.label,/Noord-Londense/);
 const g=w.globe20,offer=t.roster[1];
 P.follow28(w,w.teams.c0,offer,{insight:1,pressure:0},4,'aim');
 const report=M.note(w,'Scoutingrapport · echte test met twee kantoordagen');
 report.day-=1;
 for(let i=0;i<75;i++){
  const msg=M.note(w,'Post van de club · dossier '+i);
  msg.day=Math.max(0,w.day-1-(i%10));
 }
 const alternate=structuredClone(w),before=JSON.stringify(w);
 assert.equal(N.publish32(w,f.id,14),false);
 assert.equal(N.publish32(w,f.id+'-oud',0),false);
 assert.equal(JSON.stringify(w),before);
 if(process.env.SSL_PERS32)writeFileSync(process.env.SSL_PERS32,JSON.stringify({format:'ssl-backup-1',w}));
 assert.ok(N.publish32(w,f.id,1));
 assert.equal(N.question32(w),null);
 assert.equal(N.publish32(w,f.id,2),false);
 assert.equal(g.interviews32.length,1);
 assert.ok(S.validWorld(w));
 g.interviews32.push(g.interviews32[0]);
 assert.equal(S.validWorld(w),false,'een dubbele publicatie hoort niet in het archief');
 g.interviews32.pop();
 console.log('Opslag van de uitspraak',Buffer.byteLength(JSON.stringify(w))-Buffer.byteLength(before),'bytes');

 const article=N.events(w).find(x=>x.kind==='Interview');
 assert.ok(article.title.includes(prompt.choices[1]));
 assert.ok(article.title.includes(prompt.fans)&&prompt.fans.includes(Math.round(t.support20)+'/100'));
 const annual=structuredClone(w);
 annual.year++;annual.day=1;
 annual.history=[{year:1,scores:[[f.h,f.a,...f.sc,f.day,f.type,f.code,f.stage]]}];
 annual.teams[t.id].support20=0;
 const archived=N.events(annual).find(r=>r.kind==='Interview');
 assert.equal(archived.title,article.title);
 assert.equal(archived.link,'archscore:1:0');
 annual.history[0].reports=[f];
 assert.equal(N.events(annual).find(r=>r.kind==='Interview').link,'oldreport:1:0');
 assert.equal(article.link,'report:'+f.id);
 assert.ok(N.publish32(alternate,f.id,2));
 assert.notDeepEqual(g.interviews32,alternate.globe20.interviews32);
 delete alternate.globe20.interviews32;
 assert.equal(JSON.stringify(alternate),before);
 delete g.interviews32;
 assert.equal(JSON.stringify(w),before);
 w.unemployed20={};
 assert.equal(N.question32(w),null);
 console.log('Persmoment',f.day,prompt.subject,prompt.choices[1]);
});

test('De verhuurder reageert op echte inzetbare minuten. Na antwoord valt de oproep weg',()=>{
 const w=start(),t=w.teams.c34,s=w.teams.c40,p=t.roster.at(-1);
 w.day=36;p.contract=3;
 Object.assign(s.board20,{patience:1,tradition:1,risk:.4,youth:.8});
 p.loan={owner:s.id,year:w.year,start:1,option:null,fee:8,share:1,pact27:{goal:90,rights:0,refund42:'half',penalty42:2,start:Q.overall(p),home:.8}};
 p.usage14={rows:[[w.year,t.id,'*',0,0,0,0,0,180,2,0,0,0,2,0,0,2,0,0]],recent:[]};
 const requests=L.review27(w);
 const item=requests.find(x=>x.loan27?.[0]===p.id);
 assert.ok(item,JSON.stringify(requests));
 assert.match(item.msg,/0% van de beschikbare minuten/);
 const n=M.note(w,item.msg,item.loan27[1]);n.loan27=item.loan27;
 assert.equal(L.review27(w).length,0);
 assert.match(B.letter(w,n),/Reageer op de verhuurder/);
 assert.equal(S.validWorld(w),true);
 if(process.env.SSL_HUUR32)writeFileSync(process.env.SSL_HUUR32,JSON.stringify({format:'ssl-backup-1',w}));
 assert.ok(L.talk27(w,t,p,2,'commit'));
 assert.ok(p.loan.pact27.pledge);
 assert.equal(L.talk27(w,t,p,2,'commit'),false);
 assert.match(B.letter(w,n),/Bekijk het huurgesprek/);
 assert.doesNotMatch(B.letter(w,n),/Reageer op de verhuurder/);
 assert.equal(p.loan.pact27.log.length,3);
 assert.equal(L.review27(w).length,0);
 console.log('Inzetbare minuten',L.progress27(w,t,p),'antwoord',p.loan.pact27.log.at(-1)[2]);
});

test('Jaargrens. Historische stand, supporters, doelen en regioberichten onveranderd bij een andere baan',()=>{
 const w=start(),club=w.club,t=w.teams[club],name='Oude naam met & in titel';
 const title=[1,164,'Trainers','Vertrek bij '+name,club,''];
 const row={place:3,division:0,staff20:['Vertrokken trainer',76,59]};
 const h={year:1,club,clubs:{[club]:row},track32:{clubs:{[club]:['Engeland',0,name]}},
  board:{trust:62,goals:[{label:'Plaats bij de eerste drie',met:true},{label:'Bereik de bekerfinale',final:true}]}};
 w.year=2;w.history=[h];w.globe20.yearly=[{year:1,news:[title]}];
 w.globe20.news=[title];
 const before=N.year32(w,club);
 t.support20=99;t.division=2;t.name='Na verhuizing';w.club='c1';
 const after=N.year32(w,club);
 assert.equal(after,before);
 assert.match(after,/Oude naam met &amp; in titel/);
 assert.match(after,/plaats 3.*Vertrokken trainer.*59\/100.*62\/100.*Plaats bij de eerste drie · behaald.*Bereik de bekerfinale · gemist/);
 assert.match(after,/old20:1:c34/);
 assert.equal(N.events(w).filter(r=>r.link==='old20:1:c34').length,1);
 w.globe20.news=[];
 assert.equal(N.events(w).filter(r=>r.link==='old20:1:c34').length,1);
});

test('Gecontroleerde week met twee kantoren, blessure, ultimatum, gerucht, bod en bekerfinale',()=>{
 const w=start(),t=w.teams.c34,o=w.teams.c0,b=w.teams.c2,p=t.roster[0],injured=o.roster[1];
 w.id+='-week';
 w.owner21={active:o.id,portfolio:{[o.id]:{pct:100}}};
 const desk=D.office42(w,o);
 T.health21.injury(w,injured,{days:7,kind:'Enkelbandletsel'},o);
 const personal=w.news[0];
 assert.ok(personal.msg.includes(injured.name));
 assert.equal(personal.office32,o.id);
 const final={id:'final',type:'cup',h:t.id,a:'c40',ko:true,stage:5,day:w.day+1,code:t.country};
 w.fixtures.unshift(final);
 I.submit28(w,b,{seller:t,p,fee:1000,deal:{weekly:1}});
 const original=w.news[0],due=w.incoming.until;
 assert.ok(due<=w.day+7&&due>final.day);
 assert.match(B.letter(w,personal),/Eigenaar · PSV/);
 assert.ok(B.mailbox(w,'Medisch').includes(injured.name));
 assert.match(B.mailbox(w,'Actie nodig'),/decision21/);
 const claim=N.reports(w).find(x=>x.id===p.id);
 assert.equal(claim.status,'Onbevestigd');
 const planned=N.events(w).find(x=>x.source.includes('Finale'));
 assert.equal(planned.title,'Arsenal – Tottenham');
 assert.equal(planned.date,final.day);
 assert.ok(!N.events(w).some(x=>x.title.includes(injured.name)||x.title.includes(p.name)));
 w.day=final.day;
 assert.ok(C.simulateFixture(w,final,true));
 const result=N.events(w).find(x=>x.link==='report:'+final.id);
 assert.ok(result.title.includes(final.sc.join('–')));
 assert.match(result.source,/Finale · Nationale beker/);
 w.day=due;
 const open=B.mailbox(w,'Actie nodig');
 assert.ok(open.includes(p.name)&&open.includes('Reageer vandaag'));
 assert.match(open,/nodigt je uit voor een oefenduel/);
 w.day++;
 const next=B.mailbox(w,'Actie nodig');
 assert.ok(!next.includes(p.name));
 assert.match(next,/nodigt je uit voor een oefenduel/);
 assert.equal(next.match(/class="[^"]*decision21/g)?.length,1);
 assert.doesNotMatch(B.letter(w,original),/focus28:|Naar bod/);
 assert.ok(!N.events(w).some(x=>x.title.includes(injured.name)||x.kind==='Transfers'&&x.title.includes(p.name)));
 console.log('Proefweek',planned.title,final.sc,original.day,due,injured.name);
});

test('Twee biedingen op dezelfde dag blijven afzonderlijk bereikbaar, zonder tweede alarm of dubbel besluit',()=>{
 const w=start(),t=w.teams[w.club],p=t.roster[0];
 w.invitation=null;
 const make=b=>I.submit28(w,b,{seller:t,p,fee:1000,deal:{weekly:1}});
 make(w.teams.c2);
 assert.ok(w.alert16);
 w.alert16=false;
 make(w.teams.c0);make(w.teams.c0);
 assert.equal(w.alert16,false);
 assert.equal(I.all28(w).length,2);
 const letters=w.news.filter(x=>x.bid49?.[2]===p.id);
 assert.equal(letters.length,2);
 const actions=()=>B.mailbox(w,'Actie nodig').match(/class="[^"]*decision21/g)?.length;
 assert.equal(actions(),2);
 for(const l of letters)assert.ok(B.letter(w,l).includes('focus28:'+p.id+':'+l.bid49[1]));
 w.incoming=null;
 assert.equal(actions(),1);
 assert.ok(B.letter(w,letters[0]).includes('focus28:'+p.id+':c0'));
 assert.doesNotMatch(B.letter(w,letters[1]),/focus28/);
});

test('Gebroken belofte na een eerste klacht tegenover nakomen. Het oude gesprek wordt niet steeds nieuw',()=>{
 const w=start(),t=w.teams[w.club],p=t.roster[0];
 p.mood17.role=5;
 for(let i=0;i<4;i++){w.day++;D.track17(w,t,p,0,90)}
 const first=structuredClone(w.news.filter(x=>x.player17===p.id));
 assert.ok(first.length>0);
 const compare=[];
 for(const minutes of [0,90]){
  const trial=structuredClone(w),team=trial.teams[t.id],player=team.roster[0];
  const promise=()=>player.mood17.promise20={kind:'minutes',goal:180,total:0,left:3,hard:true,coach:team.boss20.id,start:trial.day,season:trial.year};
  const run=()=>{
   promise();
   for(let i=0;i<3;i++){trial.day++;D.track17(trial,team,player,minutes/90,90,!!minutes)}
   assert.equal(player.rel21.review.kept,!!minutes);
   return trial.news.filter(x=>x.player17===player.id);
  }
  const once=run();
  const review=player.rel21.review;
  const count=once.length,trust=player.life20.trust;
  if(!minutes){
   const again=run();
   assert.ok(again.length>count);
   assert.ok(player.life20.trust<=trust);
  }else{
   for(let i=0;i<7;i++){trial.day++;D.track17(trial,team,player,1,90,true)}
   const later=trial.news.filter(x=>x.player17===player.id);
   assert.equal(later.length-count,1);
   assert.match(later[0].msg,/weer tevreden/);
  }
  compare.push({minutes,count,trust,text:once[0].msg});
 }
 console.log('Eerste reactie',first[0].msg,'nakoming en teleurstelling',compare);
 assert.ok(compare[0].trust<compare[1].trust);
 assert.notEqual(compare[0].text,compare[1].text);
});

test('Een oude save zonder ontvanger blijft bruikbaar. Onleesbare koppelingen worden niet geopend',()=>{
 const w=start(),n=w.news[0];
 delete n.office32;
 assert.ok(S.validWorld(w));
 for(const [key,value] of [['office32',[]],['match32',{}],['owner32',true],['medical32','nee'],['bid49',[null]]]){
  n[key]=value;
  assert.equal(S.validWorld(w),false,key);
  delete n[key];
 }
});

test('650 · Een gelezen bod telt mee tot het is afgehandeld. Kopieën en oud nieuws geven geen tweede actie',()=>{
 const w=start(),t=w.teams[w.club],b=w.teams.c2,p=t.roster[0];
 w.news=[];
 M.note(w,'Ook nieuws zonder actie blijft in de inbox.');
 I.submit28(w,b,{seller:t,p,fee:1000,deal:{weekly:1}});
 const offer=w.news[0];
 w.news.unshift({...offer,year:w.year-1},structuredClone(offer));
 assert.equal(B.mailCount49(w,false),3);
 assert.equal(B.mailCount49(w,true),1);
 w.news.forEach(n=>n.read=true);
 assert.equal(B.mailCount49(w,false),0);
 assert.equal(B.mailCount49(w,true),1);
 assert.equal(B.mailbox(w,'Actie nodig').match(/class="[^"]*decision21/g).length,1);
 w.day=8;
 assert.equal(B.mailCount49(w,true),0);
 assert.equal(w.news.length,4);
});
