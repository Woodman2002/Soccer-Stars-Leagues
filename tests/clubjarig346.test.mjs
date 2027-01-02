import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_birthdays:B,world_season_record:Archive,world_deals:D,world_coach_talk:Coach,world_competitions:K}=await engine();

function world(id='c95',pct=51){
 const w=C.createWorld('c0',23901),t=w.teams[id];
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,pct).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,pct,price);
 assert.equal(w.owner21.portfolio[id].pct,pct);
 assert.equal(w.owner21.active===id,pct>50);
 delete w.invitation;
 return w;
}
function birthday(p,key){
 p.birth={key,year:2026-p.age-Number(key>705)};
 return p.age;
}
const current=(w,p)=>w.news.filter(n=>n.birthday346&&n.year===w.year&&n.day===w.day&&n.msg.startsWith(p.name+' '));
function check(w,p,office,owner=false,summer=false){
 const msg=p.name+(summer?' werd '+p.age+' in de seizoenspauze.':' is vandaag '+p.age+' geworden.');
 const all=w.news.filter(n=>n.year===w.year&&n.day===w.day&&n.msg===msg);
 assert.deepEqual(all.map(n=>[n.office32,!!n.owner32,n.birthday346,n.career29]),office?[[office,owner,true,p.id]]:[],msg);
}
function advance(w,calendar=false,birthdays=true){
 // Sluit een al voorbereide dag af. Alleen bij de kalenderproef worden
 // ook de volgende ochtend en de tussenstop vóór de doeldatum verwerkt.
 w.prepared=w.day;
 C.advance(w,{interactive346:true,until:calendar?2:w.day,arrive:2,stops346:{birthdays}});
}
test('Verjaardagsstop · twee kantoren, ook na opnieuw laden maar één bericht per speler',()=>{
 const w=world(),p=w.teams.c95.roster[0],q=w.teams.c0.roster[0];
 const a=birthday(p,706),b=birthday(q,706);
 const plain=structuredClone(w);
 advance(plain,true,false);
 assert.equal(plain.day,2);
 advance(w,true);
 assert.equal(w.day,1);
 assert.equal(p.age,a+1);assert.equal(q.age,b+1);
 check(w,p,'c95',true);check(w,q,'c0');
 const r=JSON.parse(JSON.stringify(w));
 assert.deepEqual(B.birthdays(r),[]);
 advance(r);
 for(const player of [p,q])assert.equal(r.news.filter(n=>n.year===1&&n.day===1&&n.birthday346&&n.msg.startsWith(player.name+' ')).length,1);
});
test('Na ontslag alleen de eigenaarsclub, ook als het vroegere team op dezelfde dag jarig is',()=>{
 const w=world(),p=w.teams.c95.roster[0],q=w.teams.c0.roster[0];
 assert.ok(Coach.dismissNow(w,'Bestuursbesluit'));
 assert.ok(w.unemployed20);
 const a=birthday(p,706),b=birthday(q,706);
 advance(w);
 assert.equal(w.day,1);
 assert.equal(p.age,a+1);assert.equal(q.age,b+1);
 check(w,p,'c95',true);check(w,q,null);
});
test('Beide functies bij één club geven één melding, een minderheidsbelang geen enkele',()=>{
 const w=world('c0'),p=w.teams.c0.roster[0];
 birthday(p,706);advance(w);
 assert.equal(w.day,1);check(w,p,'c0',true);
 const minority=world('c95',10),q=minority.teams.c95.roster[0];
 const a=birthday(q,706);
 advance(minority);
 assert.equal(q.age,a+1);check(minority,q,null);
});

test('Seizoensgrens · 4 juli in de pauze, 5 juli op de openingsdag, 6 juli nog niet',()=>{
 const w=world(),owner=w.teams.c95;
 const first=t=>t.roster.filter(p=>p.contract>1&&!p.loan).sort((a,b)=>a.age-b.age);
 const [p,q,r]=first(owner),[trainer]=first(w.teams.c0);
 const a=birthday(p,704),b=birthday(q,705),c=birthday(r,706),d=birthday(trainer,705);
 B.birthdays(w,true);
 // Alleen de seizoensovergang met de oorspronkelijke divisievolgorde.
 w.finished=true;w.day=w.prepared=172;w.fixtures=[];
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(i=>K.division(w,country,i));
  w.winners[country]=w.pyramid[country][0][0];
 }
 B.birthdays(w,true);
 assert.ok(C.newSeason(w));
 assert.equal(w.day,0);assert.equal(w.year,2);
 assert.equal(w.owner21.active,owner.id);assert.ok(!w.unemployed20);
 assert.ok([p,q,r].every(x=>owner.roster.includes(x)));
 assert.equal(p.age,a+1);assert.equal(q.age,b+1);assert.equal(r.age,c+1);assert.equal(trainer.age,d+1);
 check(w,p,owner.id,true,true);check(w,q,owner.id,true);check(w,trainer,'c0');
 assert.deepEqual(current(w,r),[]);
 assert.deepEqual(B.birthdays(w),[]);
});

test('Trainers hebben een seizoensleeftijd, alleen spelers hebben verjaardagen op de speeldag',()=>{
 const w=world(),people=Object.values(w.teams).map(t=>t.boss20).filter(Boolean);
 const age=people.map(b=>b.age);
 assert.ok(people.length>200);
 assert.ok(people.every(b=>Number.isInteger(b.age)&&b.birth==null));
 w.day=1;
 B.birthdays(w);
 assert.deepEqual(people.map(b=>b.age),age);
 w.day=172;w.finished=true;
 for(const country of Object.keys(K.initialCo)){
  w.pyramid[country]=[0,1,2,3,4].map(i=>K.division(w,country,i));
 }
 const clubs=Archive.clubSeasonRecords(w);
 w.history=[{year:w.year,clubs,board:{trust:50},winners:{}}];
 D.season20(w,clubs);
 for(const [i,b] of people.entries()){
  assert.equal(b.age,age[i]+1,b.name);
  const known=w.hall32?.people?.[b.id];
  if(known)assert.equal(known.a,b.age);
 }
});
