import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},getElementById(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {ui_club_squad:Q,ui_player_profile:P,ui_shared:H,world_market:M,world_deals:D,core_players:U,ui_statistics:S}=await engine('ui/game.js','ui/team-picker.js');
const sample=oudeBeginstand(23901);
const world=()=>structuredClone(sample);
const range=([lo,hi])=>lo===hi?String(lo):lo+'–'+hi;
const rows=html=>[...html.matchAll(/<button type="button" data-person345="([^"]*)"([^>]*)>(.*?)<\/button>/g)].map(([,id,route,body])=>({
 id,route,body,...Object.fromEntries([...body.matchAll(/data-value345="([^"]*)"[^>]*><strong[^>]*>([^<]*)<\/strong>/g)].map(([,key,x])=>[key,x]))
}));
const table=(w,t,first,second='',more={})=>Q.html(w,t,{first,second,sort:first,asc:false,query:'',year:'',comp:'',...more});
const line=(w,t,p,a,b,more)=>rows(table(w,t,a,b,more)).find(r=>r.id===p.id);
function record(y,c,k,n,starts,m,g,grade,unmarked=0){
 const r=[y,c,k,n,starts,m*10,g,...Array(30).fill(0)];
 r[19]=grade;r[24]=unmarked;
 return r;
}
test('Selectie van een andere club gebruikt het eigen scoutbeeld en verbergt interne gegevens in alle kolommen',()=>{
 const w=world(),t=w.teams.c32;
 for(const p of t.roster)p.week17=83.727;
 const before=JSON.stringify(w);
 const views=()=>[['rating','potential'],['power','aim'],['mass','stamina'],['salary','worth'],['age','contract'],['games','goals']].map(([a,b])=>table(w,t,a,b));
 const html=views();
 assert.equal(JSON.stringify(w),before);
 for(const h of html){
  assert.doesNotMatch(h,/value="(fit|now|time|growth|share)"|83\.727|data-act="player:/);
  assert.equal(rows(h).length,t.roster.length);
 }
 for(const p of t.roster){
  const first=rows(html[0]).find(r=>r.id===p.id);
  assert.equal(first.rating,range(M.guess20(w,p,'rating')));
  assert.equal(first.potential,range(M.guess20(w,p,'potential')));
  assert.ok(first.route.includes('bid:'+t.id+':'+p.id));
  for(const key of ['power','aim','mass','stamina']){
   const shown=rows(html[['power','aim'].includes(key)?1:2]).find(r=>r.id===p.id);
   assert.equal(shown[key],range(M.guess20(w,p,key)));
  }
  const offer=rows(html[3]).find(r=>r.id===p.id);
  assert.equal(offer.worth,'–');assert.equal(offer.salary,'–');
  p.week17=.017;p.salaryFactor=4;p.market28=[1,1,1.3];p.fit=22;
 }
 t.roster.reverse();
 assert.deepEqual(views(),html);
});
test('Geen baan of tweede werkplek laat kolommen en spelersroutes van andere kantoren ongemoeid',()=>{
 const w=world(),t=w.teams[w.club],other=w.teams.c32,p=other.roster[0];
 w.owner21={active:other.id,portfolio:{[other.id]:{share:80}}};
 const desk=D.office42(w,other);
 assert.ok(desk);
 const foreign=table(w,other,'rating','potential',{query:'XZZ'});
 assert.match(foreign,/Geen spelers gevonden/);
 const local=table(desk,other,'salary','worth');
 assert.ok(local.includes(H.shortCash(U.wage(p))));
 assert.ok(local.includes(H.shortCash(U.value(p))));
 assert.equal(rows(local).length,other.roster.length);
 assert.equal(Q.state(w,other).query,'XZZ');
 assert.equal(Q.state(desk,other).first,'salary');
 w.unemployed20={year:w.year};
 const eye={seed:w.seed,club:'',observer14:'public'};
 const html=table(w,t,'rating','potential');
 assert.doesNotMatch(html,/value="(salary|growth|fit|time)"|data-act="(player|bid):/);
 for(const player of t.roster){
  const r=rows(html).find(r=>r.id===player.id);
  assert.ok(r.route.includes('story20:'+player.id));
  assert.equal(r.rating,range(M.guess20(eye,player,'rating',0)));
  const q=D.potential12(w,null,player);
  assert.equal(r.potential,range([q.low,q.high]));
 }
 t.facilities.scouting=10;w.club='c32';
 assert.equal(table(w,t,'rating','potential'),html);
});
test('Eigen club toont fitheid en actuele krachten uit het spelersmodel zonder een rugnummer of basisplaats te bewaren',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0];
 delete t.shirts14;
 p.fit=72.6;p.name='Šimon de Bruïne';
 const before=JSON.stringify(w);
 const r=line(w,t,p,'rating','fit',{query:'simon BRUINE #1'});
 assert.equal(r.rating,String(U.overall(p)));
 assert.equal(r.fit,H.fitness49(p.fit)+'%');
 assert.ok(r.route.includes('player:0'));
 const live=U.effective12(p),x=line(w,t,p,'now','time');
 assert.equal(x.now,String(U.overall(live)));assert.equal(x.time,live.time.toFixed(2).replace('.',',')+' s');
 assert.equal(JSON.stringify(w),before);
 assert.equal(rows(table(w,t,'rating','age',{query:'#42'})).length,0);
 t.roster=[];
 assert.match(table(w,t,'rating','age'),/Nog geen spelers/);
});
test('Bekercijfers, invalbeurten en beoordelingen volgen de club en het seizoen, zonder interlands of andere clubs',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],id=t.id,league='league/Nederland/0',cup='cup/Nederland';
 w.year=2;
 p.life20={detail21:[record(1,id,league,3,2,144.6,1,138,1),record(1,id,cup,1,1,75.4,2,89),
  record(1,'c3',league,7,7,550,8,601),record(1,id,'intl/qualifier',4,4,360,7,330),
  record(2,id,league,1,1,90,8,94)]};
 const old={year:'1'},r=line(w,t,p,'goals','grade',old);
 assert.equal(r.goals,'3');assert.equal(r.grade,'7,57');
 assert.match(r.body,/uit 3 beoordelingen/);
 const l=line(w,t,p,'starts','subs',{...old,comp:league});
 assert.equal(l.starts,'2');assert.equal(l.subs,'1');
 const c=line(w,t,p,'grade','goals',{...old,comp:cup});
 assert.equal(c.goals,'2');assert.equal(c.grade,'8,90');
 assert.equal(line(w,t,p,'games','goals').goals,'8');
 assert.equal(line(w,t,t.roster[1],'games','goals',old).games,'–');
 assert.doesNotMatch(table(w,t,'games','goals',old),/intl\/|qualifier/);
});
test('Oudere onvolledige registraties tonen de bekende cijfers en geven een streepje voor niet-gemeten waarden',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],id=t.id;
 p.life20={years:[[1,id,60,3,121.8]],detail21:[record(1,id,'league/Nederland/0',1,1,60,1,79)]};
 const r=line(w,t,p,'games','goals');
 assert.equal(r.games,'3');assert.equal(r.goals,'–');
 const a=line(w,t,p,'starts','subs');
 assert.equal(a.starts,'–');assert.equal(a.subs,'–');
 assert.equal(line(w,t,p,'xg','shots').xg,'–');
 assert.equal(line(w,t,p,'grade','post').grade,'7,90');
 p.life20={detail21:[record(1,id,'league/Nederland/0',1,0,20,0,0,1)]};
 p.life20.detail21[0][23]=1;
 assert.equal(line(w,t,p,'goals','grade').goals,'0');
 assert.equal(line(w,t,p,'grade','shots').grade,'–');
 assert.equal(line(w,t,p,'xg','post').xg,'–');
 assert.equal(line(w,t,p,'xg','post').post,'–');
 p.life20.detail21[0][36]=1;
 assert.equal(line(w,t,p,'xg','post').post,'0');
});
test('Grote kansen in selectie en loopbaan vereisen zowel xG als actiegegevens uit dezelfde duels',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],league='league/Nederland/0',cup='cup/Nederland';
 const report=(comp,n)=>record(1,t.id,comp,n,n,n*90,0,n*60);
 const quick=report(league,2),old=report(cup,1),now=report(cup,1);
 quick[36]=quick[23]=2; // Wel extra cijfers, geen kansmodel.
 quick[29]=3;
 old[8]=720;old.length=23; // xG zonder afzonderlijke registratie van grote kansen.
 now[36]=1;
 w.year=2;
 function check(records,big,miss){
  p.life20={detail21:records};
  const before=structuredClone(p.life20);
  const a=line(w,t,p,'big','miss',{year:'1'});
  assert.equal(a.big,big);assert.equal(a.miss,miss);
  const summary=S.careerRows21(p.life20).split('</div>')[0];
  assert.ok(summary.includes('Grote kansen<b>'+big+'</b>'));
  assert.ok(summary.includes('Grote kansen gemist<b>'+miss+'</b>'));
  assert.deepEqual(p.life20,before);
 }
 check([quick],'–','–');
 assert.equal(line(w,t,p,'xg','post',{year:'1'}).post,'3');
 check([quick,old],'–','–');
 assert.equal(line(w,t,p,'xg','xgGames',{year:'1'}).xg,'0,72');
 check([quick,now],'0','0');
 now[8]=1300;now[26]=2;now[27]=1;
 check([quick,now],'2','1');
 assert.equal(line(w,t,p,'big','miss',{year:'1',comp:league}).big,'–');
 assert.equal(line(w,t,p,'big','miss',{year:'1',comp:cup}).miss,'1');
 const mixed=report(league,2);
 mixed[36]=mixed[23]=1;
 check([mixed],'–','–'); // Het is niet bekend of de twee bronnen hetzelfde duel betreffen.
 mixed[36]=2;
 check([mixed],'0','0');
});
test('Speeltijd en vervangingen uit het wedstrijdlog tellen maar één keer en dekken ook een oudere beker zonder rapport',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],id=t.id,league='league/Nederland/0';
 const usage=(k,n,start,sub,out,full,min)=>[1,id,k,start,sub,out,full,min,n*90,n,n,0,0,0,0,0,0,0,0];
 p.usage14={rows:[usage('*',3,2,1,1,1,157),usage('Competitie',2,2,0,1,1,142),
  usage('Nationale beker',1,0,1,0,0,15),usage('Oefenwedstrijd',1,1,0,0,1,90)],recent:[]};
 p.life20={detail21:[record(1,id,league,2,2,142,1,138)]};
 const all=line(w,t,p,'games','goals');
 assert.equal(all.games,'3');assert.equal(all.goals,'–');
 const c={comp:league},cup={comp:'usage/Nationale beker'};
 const starts=line(w,t,p,'starts','subs',c),subs=line(w,t,p,'starts','subs',cup);
 assert.equal(starts.starts,'2');assert.equal(starts.subs,'0');
 assert.equal(subs.starts,'0');assert.equal(subs.subs,'1');
 const metrics=line(w,t,p,'full','out',c);
 assert.equal(metrics.full,'1');assert.equal(metrics.out,'1');
 const g=line(w,t,p,'minutes','goals',cup);
 assert.equal(g.minutes,'15');assert.equal(g.goals,'–');
 assert.doesNotMatch(table(w,t,'games','minutes'),/usage\/(Competitie|Oefenwedstrijd)/);
});
test('Vraagprijs van nul verschilt van onbekend en een verlopen loonbod of onzichtbare huurverdeling komt niet naar buiten',()=>{
 const w=world(),t=w.teams.c19,[p,b,c]=t.roster;
 w.saleListings={[p.id]:{owner:t.id,season:w.year,ask:0},[b.id]:{owner:t.id,season:w.year,ask:306}};
 w.offers=[{id:b.id,owner:t.id,week17:3.942,state:'sent',expires:w.day},{id:c.id,owner:t.id,week17:13.117,state:'sent',expires:w.day-1}];
 c.loan={owner:'c3',end42:42,share:.25};
 const html=table(w,t,'worth','salary'),ordered=rows(html);
 assert.equal(ordered[0].worth,H.cash(306));
 assert.equal(ordered[0].salary,H.cash(3.942));
 assert.equal(ordered[1].worth,H.cash(0));
 assert.ok(ordered.slice(2).every(r=>r.worth==='–'&&r.salary==='–'));
 assert.doesNotMatch(html,/13\.117|value="share"/);
 assert.match(line(w,t,c,'contract','end').body,/Terug op 16 aug 2026/);
 assert.equal(line(w,t,p,'contract','end').end,'24 dec 2026');
 assert.equal(line(w,t,b,'contract','end').end,'24 dec 2027');
 assert.deepEqual(rows(table(w,t,'worth','salary',{asc:true})).slice(0,2).map(r=>r.id),[p.id,b.id]);
});
test('Volledige gemeten jaarcijfers bewaren goals bij ontbrekende wedstrijddetails en na terugkeer bij dezelfde club',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],id=t.id,league='league/Nederland/0',old={year:'1'};
 w.year=2;
 p.life20={years:[[1,id,60,2,114,2,0,0,2],[1,'c3',61,4,270,5,0,0,4],[1,id,62,1,66,1,0,0,1],[2,id,62,1,10,7,0,0,1]],
  detail21:[record(1,id,league,1,1,55,1,78)]};
 const totals=line(w,t,p,'games','goals',old);
 assert.equal(totals.games,'3');assert.equal(totals.goals,'3');
 assert.equal(line(w,t,p,'games','per90',old).per90,'1,50');
 assert.equal(line(w,t,p,'goals','grade',{...old,comp:league}).goals,'1');
 assert.equal(line(w,t,p,'games','goals').goals,'7');
 assert.match(P.season344(w,t,p),/<b>7<\/b>Goals/);
 assert.equal(Q.goals345(p,null,1,7,{games:1,goals:1}),8);
 w.year=1;
 assert.match(P.season344(w,null,p),/<b>8<\/b>Goals/);
 assert.match(P.season344(w,t,p),/<b>3<\/b>Goals.*<b>1<\/b>Goals/);
 p.life20={years:[[1,id,61,3,121.8,0,0,0,3]]};
 assert.equal(line(w,t,p,'games','goals',old).goals,'0');
});
test('Een onvolledig seizoen of niet-gemeten duel geeft geen vals doelpuntentotaal',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],id=t.id;
 for(const year of [[1,id,60,3,121,0,0,0,2],[1,id,60,3,121,1,0,0,2],[1,id,60,3,121,0],[1,id,60,3,121,null,0,0,3]]){
  p.life20={years:[year]};
  assert.equal(line(w,t,p,'games','goals').goals,'–');
  assert.match(P.season344(w,t,p),/<b>–<\/b>Goals/);
 }
 p.life20={years:[[1,id,60,2,91,2,0,0,2]]};
 p.usage14={rows:[[1,id,'*',2,1,1,1,120,270,3,3,0,0,0,0,0,0,0,0]],recent:[]};
 const totals=line(w,t,p,'games','goals');
 assert.equal(totals.games,'3');assert.equal(totals.goals,'–');
});
test('Beslissingsduel telt binnen de juiste competitie één keer mee voor vervangingen en volledige duels',()=>{
 const w=world(),t=w.teams[w.club],p=t.roster[0],id=t.id,league='league/Nederland/0',cup='cup/Nederland';
 const usage=(k,n,start,sub,out,full,min)=>[1,id,k,start,sub,out,full,min,n*90,n,n,0,0,0,0,0,0,0,0];
 p.usage14={rows:[usage('*',4,3,1,1,2,265),usage('Competitie',2,2,0,1,1,151),
  usage('Beslissingsduel',1,1,0,0,1,90),usage('Nationale beker',1,0,1,0,0,24)],recent:[]};
 p.life20={detail21:[record(1,id,league,3,3,241,1,225),record(1,id,cup,1,0,24,1,74)]};
 const before=JSON.stringify(p),metrics=line(w,t,p,'full','out',{comp:league});
 assert.equal(metrics.full,'2');assert.equal(metrics.out,'1');
 assert.equal(line(w,t,p,'games','goals',{comp:league}).games,'3');
 assert.equal(line(w,t,p,'full','out',{comp:cup}).full,'0');
 assert.doesNotMatch(table(w,t,'games','minutes'),/usage\/Beslissingsduel/);
 assert.equal(JSON.stringify(p),before);
 // An older timing entry without matching detail cannot be assigned by guess.
 p.life20.detail21[0][5]=2000;
 assert.equal(line(w,t,p,'full','out',{comp:league}).full,'–');
 assert.equal(line(w,t,p,'full','out',{comp:'usage/Beslissingsduel'}).full,'1');
});
