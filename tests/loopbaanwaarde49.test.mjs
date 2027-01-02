import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};

// Read the same fragments as the modal, just before it needs a browser.
const {ui_career:page,world_career:C,world_deals:D,core_match:M,core_players:Q,world_market:market,ui_shared:H}=await engine('ui/game.js','ui/team-picker.js',src=>
 src.replace('return {careerAction,getW,','return {read49(world,id){w=world;return recordView20(id,"clubs")},careerAction,getW,')
 .replace('const back=linkBack26();', 'return {intro,clubs:clubs(),season:figures(w.year),total:figures(0),growth:development26(p,l,known)};'));
const sample=C.createWorld('c0',23901);

function twoDesks(){
 const w=structuredClone(sample),{c0:psv,c2:ajax}=w.teams;
 ajax.owner20='Consortium';
 const price=D.shareQuote22(w,ajax,51).ask;
 D.payPrivate21(w,price+100,'Loopbaan',psv.id);
 D.tradeOwner21(w,ajax,51,price);
 const desk=D.office42(w,ajax);
 assert.equal(w.club,psv.id);
 assert.equal(desk.club,ajax.id);
 for(const team of [psv,ajax]){
  assert.ok(D.controls42(w,team)&&D.controls42(desk,team));
  const p=team.roster.find(p=>!p.loan);
  D.sign17(p,team,w,{years:3,weekly:team===ajax?19.825:20.775,role:3,options20:{}});
 }
 return {w,desk,psv,ajax};
}

for(const office of ['trainer','eigenaar'])test('UI-22-02 · loopbaan en contracten blijven bij het actieve kantoor van de '+office,()=>{
 const {w,desk,ajax,psv}=twoDesks(),view=office==='trainer'?w:desk;
 for(const team of [psv,ajax]){
  const own=view.club===team.id,p=team.roster.find(p=>!p.loan);
  const {intro,clubs,growth}=page.read49(view,p.id);
  const expected=key=>{
   const [a,b]=market.guess20(view,p,key);
   return a===b?String(a):a+'–'+b;
  };
  const rating=intro.match(/<strong>([\d–]+)<small>(Rating|Schatting)<\/small>/);
  assert.deepEqual(rating?.slice(1),[expected('rating'),own?'Rating':'Schatting'],team.name);
  const skills=[...intro.matchAll(/<span>[^<]+ <b>([\d–]+)<\/b><\/span>/g)].map(g=>g[1]);
  assert.deepEqual(skills,['power','aim','mass','stamina'].map(expected));
  assert.equal(growth.includes('Eerste meting '),own);
  assert.equal(growth.includes('Ratingverandering'),!own);
  assert.equal(intro.includes('Marktwaarde'),own);
  assert.equal(intro.includes('Contractrol'),own);
  assert.equal(clubs.includes(H.cash(p.week17)+'/wk'),own);
 }
});

test('UI-22-02 · werkloos of bevoegdheid verloren geeft het openbare beeld, ook bij eigen aandelen',()=>{
 const {w,desk,ajax}=twoDesks(),p=ajax.roster.find(p=>!p.loan);
 const publicEye={seed:w.seed,club:'',observer14:'public'};
 const [lo,hi]=market.guess20(publicEye,p,'rating',0);
 p.life20.pacts34=[
  {kind:'minutes',year:w.year,day:w.day,club:ajax.id,coach:ajax.boss20.id,binding49:true,reason:'Afspraken tijdens clubovername'},
  {kind:'minutes',year:w.year,day:w.day,club:w.club,coach:'me',reason:'Persoonlijke toezegging'}
 ];
 function publicView(view){
  const {intro,clubs}=page.read49(view,p.id);
  assert.ok(intro.includes('<strong>'+lo+'–'+hi+'<small>Schatting</small>'));
  assert.doesNotMatch(intro,/Marktwaarde|Contractrol|Afspraken tijdens clubovername/);
  assert.match(intro,/Persoonlijke toezegging/);
  assert.ok(!clubs.includes(H.cash(p.week17)+'/wk'));
 }
 w.unemployed20={year:w.year};
 publicView(w);
 const owner=page.read49(desk,p.id);
 assert.match(owner.intro,/Afspraken tijdens clubovername/);
 assert.ok(owner.clubs.includes(H.cash(p.week17)+'/wk'));
 w.owner21.active=null;
 assert.equal(D.validOffice49(desk),false);
 publicView(desk);
});

test('UI-22-02 · bondscoach houdt spelerskennis, een gestopte speler houdt zijn laatste meting',()=>{
 const {w,ajax}=twoDesks(),p=ajax.roster.find(p=>!p.loan);
 w.coach=p.nat;
 w.nationalCamp={squads:{[p.nat]:[p.id]}};
 const camp=page.read49(w,p.id);
 assert.ok(camp.intro.includes('<strong>'+Q.overall(p)+'<small>Rating</small>'));
 assert.doesNotMatch(camp.intro,/Marktwaarde|Contractrol/);
 assert.ok(!camp.clubs.includes(H.cash(p.week17)+'/wk'));
 delete w.nationalCamp;
 D.retire20(w,p,ajax);
 ajax.roster.splice(ajax.roster.indexOf(p),1);
 const retired=page.read49(w,p.id);
 assert.ok(retired.intro.includes('<strong>'+Q.overall(p)+'<small>Laatste</small>'));
 assert.ok(!retired.clubs.includes(H.cash(p.week17)+'/wk'));
});
function transfer(){
 const w=structuredClone(sample),{c0:t,c1:opp,c2:s}=w.teams,p=s.roster[0];
 function match(team,bench){
  const side={...team,roster:bench?[...team.roster.filter(x=>x!==p).slice(0,5),p]:team.roster};
  const m=M.createMatch(side,opp,{perHalf:6,first:0});
  m.clock.elapsed=m.clock.regular;
  const f=w.fixtures.find(x=>x.type==='league'&&x.h===team.id&&!x.sc);
  f.a=opp.id;
  assert.ok(C.commitMatch(w,f,[0,0],null,m,null,[side,opp]));
 }
 w.day=4;match(s,false);
 w.day=8;
 assert.equal(s.roster.shift(),p);t.roster.push(p);
 D.recordDeal(w,p,s.id,t.id,45,'Transfer');
 D.sign17(p,t,w,{years:2,weekly:3,role:4,options20:{}});
 w.day=12;match(t,true);
 const u=C.usage14.report49(w,p,w.year,t.id);
 assert.deepEqual([u.games,u.minutes,u.available],[0,0,90]);
 assert.equal(p.life20.years.length,1);
 return {w,t,s,p};
}

test('VID-33-01 · eigen en andere speler, overstap en vervolgens 90 minuten op de bank',()=>{
 const {w,t,s,p}=transfer();
 const before=structuredClone(p);
 const mark=(p.life20.detail21[0][19]/10).toFixed(2).replace('.',',');
 for(const club of [t.id,'c1']){
  w.club=club;
  const {intro,season,total,clubs}=page.read49(w,p.id);
  for(const figures of [season,total]){
   assert.ok(figures.includes(s.name+'<small>90 min · Gem. '+mark+' (1)</small></span><strong>1 / 0</strong>'));
   assert.ok(figures.includes(t.name+'<small>0 min</small></span><strong>0 / 0</strong>'));
   assert.equal(figures.split('0 / 0</strong>').length,2);
   assert.match(figures,/Duels<\/small><b>1<\/b>.*Minuten<\/small><b>90<\/b>/);
  }
  assert.ok(clubs.replaceAll('\u00a0',' ').includes('S1 · '+C.dateLabel(w,8)+' · Transfer</small><div>'+s.name+' → '+t.name+'</div><b>€ 45.000</b>'));
  const own=clubs.split('<div class="team26">').find(x=>x.includes('<span>'+t.name+'<small>'));
  assert.match(own,/S1 zonder optreden.*0 min · 1 seizoen.*Duels<\/small><b>0<\/b>.*Goals<\/small><b>0<\/b>/);
  assert.equal(intro.includes('Marktwaarde'),club===t.id);
 }
 assert.deepEqual(p,before);
});

test('VID-33-01 · kalender zonder bewijs, oudere onvolledige gegevens en bestaande nulregels',()=>{
 const {w,t,p}=transfer(),rows=p.usage14.rows;
 const line=rows.find(r=>r[1]===t.id&&r[2]==='*');
 const count=()=>page.read49(w,p.id).season.split('0 / 0</strong>').length-1;
 line[2]='Oefenwedstrijd';assert.equal(count(),0);
 line[2]='*';p.life20.gp++;
 assert.equal(count(),0);
 p.life20.gp--;
 const other={...w,year:2};
 assert.ok(!page.read49(other,p.id).season.includes(t.name+'<small>0 min'));
 assert.ok(page.read49(other,p.id).total.includes('S1 · '+t.name+'<small>0 min'));
 p.life20.years.push([1,t.id,70,0,0,0,0,0,0]);
 assert.equal(count(),1);
 assert.doesNotMatch(page.read49(w,p.id).clubs,/S1 zonder optreden/);
});

test('VID-33-01 · een identieke rating en ontwikkeling kunnen verschillende marktwaarden opleveren',t=>{
 const p=sample.teams.c0.roster[0],one={...p,contract:1},three={...p,contract:3};
 assert.equal(Q.overall(one),Q.overall(three));
 const a=Q.value(one),b=Q.value(three);
 assert.ok(b>a);
 assert.ok(Math.abs(a*2**.17-b)<1.07);
 t.diagnostic(JSON.stringify({rating:Q.overall(p),one:a,three:b}));
});
