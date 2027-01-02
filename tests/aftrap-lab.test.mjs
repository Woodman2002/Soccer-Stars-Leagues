import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// Minimal controls for the real 'Nu opstellen' handler, including the case
// where the manager reaffirms a preset without moving any disc.
const nodes=new Map();
function element(){
 return {dataset:{},isConnected:true,classList:{add(){},toggle(){}},addEventListener(){},
  setAttribute(){},append(){},appendChild(el){nodes.set('#'+el.id,el)},after(){},insertAdjacentHTML(){},
  remove(){this.isConnected=false},querySelector:select,querySelectorAll(){return []}};
}
function select(key){
 if(!nodes.has(key))nodes.set(key,element());
 return nodes.get(key);
}
globalThis.document=Object.assign(element(),{body:element(),documentElement:element(),createElement:element});
globalThis.window=element();
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=element;
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const {ui_tactic_library:L,ui_substitutions:S,ui_shared:H,core_formations:G,core_match:M,
 core_players:U,data_clubs:{clubs}}=await engine('ui/game.js','ui/app.js');

function goal(side,second=false){
 const teams=clubs.slice(0,2).map((t,i)=>({...U.teamFrom(t,4711+i),formation:G.forms.Balans}));
 const state={controls:[side],m:M.createMatch(...teams,{seed:24830201,perHalf:6})},m=state.m;
 L.begin(state);
 if(second){
  m.periods=[{half:1,score:[0,0]}];m.count=9;m.phase='break';
  M.resumeHalf(m);L.begin(state);
 }
 G.plan21(m,side,G.forms.Pressie,'Pressie');
 G.plan21(m,1-side,G.forms.Compact,'Compact');
 m.count+=4;m.score[side]=1;
 M.resetBoard(m);
 return state;
}
function confirm(state,name){
 const side=state.controls[0],m=state.m;
 let saved=0;
 S.shapePanel21(state,side,()=>saved++,true);
 if(name)select('#plan21').onclick({target:{closest:()=>({dataset:{layout:name}})}});
 assert.equal(select('#commit21').textContent,'Nu opstellen');
 select('#commit21').onclick();clearTimeout(H.toast.timer);
 assert.equal(saved,1);
 return m.shapeEvents21.filter(e=>e.s===side);
}
function report(state){
 const m=state.m;
 m.periods.push({half:m.half,score:[...m.score]});
 m.phase='done';
 return L.halves(structuredClone(state));
}
test('Na een goal opnieuw bevestigen behoudt de werkelijk gespeelde vorm en het onderscheid per helft',()=>{
 const s=goal(1,true),before=structuredClone(s.m.shapeEvents21),field=structuredClone(s.m.board);
 assert.equal(confirm(s).length,1);
 assert.deepEqual(s.m.shapeEvents21,before);
 assert.deepEqual(s.m.board,field);
 const rows=report(s);
 assert.deepEqual(rows.map(h=>[h.half,h.mixed,h.for,h.against]),[[1,false,0,0],[2,true,1,0]]);
 assert.deepEqual(L.summary(rows,G.forms.Balans),{games:1,halves:1,scored:0,conceded:0});
});
test('Een ander plan op dezelfde aftrap vervangt de eerdere keuze precies één keer',()=>{
 const s=goal(0),away=structuredClone(s.m.shapeEvents21.filter(e=>e.s===1));
 assert.deepEqual(confirm(s,'Breed').map(e=>e.name),['Breed']);
 assert.deepEqual(confirm(s).map(e=>e.name),['Breed']);
 assert.deepEqual(s.m.shapeEvents21.filter(e=>e.s===1),away);
 assert.equal(report(s)[0].mixed,true);
});
test('Terug naar de laatst gespeelde vorm vóór de aftrap voegt geen schijnwissel toe',()=>{
 const s=goal(0);
 assert.deepEqual(confirm(s,'Balans'),[]);
 assert.equal(report(s)[0].mixed,false);
});
test('Een eerdere echte wisseling blijft staan bij een volgende aftrap in dezelfde helft',()=>{
 const s=goal(1),m=s.m;
 G.plan21(m,1,G.forms.Breed,'Breed');
 m.score[0]++;m.count+=5;M.resetBoard(m);
 assert.deepEqual(confirm(s,'Pressie').map(e=>[e.name,e.turn]),[['Pressie',4]]);
 assert.equal(report(s)[0].mixed,true);
});
test('Vriendenbeker wijst een keuze voor de andere ploeg ook achter de schermen af',()=>{
 const s=goal(0),m=s.m;
 s.controls=[0,1];s.friends={names:['Rood','Blauw']};
 const mine=m.turn,other=1-mine;
 nodes.clear();
 let saved=0;
 S.shapePanel21(s,other,()=>saved++);
 assert.equal(nodes.has('#plan21'),false);
 S.shapePanel21(s,mine,()=>saved++);
 const pane=select('#plan21');
 assert.equal(pane.innerHTML.includes('data-side21='),false);
 const pick=()=>pane.onclick({target:{closest:()=>({dataset:{layout:'Breed'}})}});
 pick();
 assert.equal(saved,1);
 assert.equal(m.pending21[mine].name,'Breed');
 const clear=select('#clear21').onclick,apply=select('#commit21').onclick;
 M.advanceAim(m,100000);
 assert.equal(m.turn,other);
 const unchanged=structuredClone(m);
 pick();apply();clear();
 assert.equal(saved,1);
 assert.deepEqual(m,unchanged);
 clearTimeout(H.toast.timer);
});
test('Pass & play en gezamenlijk voorbereiden bij rust of na een doelpunt behouden beide keuzes',()=>{
 const s=goal(0),m=s.m;
 s.controls=[0,1];
 function both(goal){
  for(const side of s.controls){
   nodes.clear();
   S.shapePanel21(s,side,()=>assert.fail('Er is nog niets gekozen'),goal);
   assert.ok(nodes.has('#plan21'));
   assert.ok(select('#plan21').innerHTML.includes('data-side21="0"'));
   assert.ok(select('#plan21').innerHTML.includes('data-side21="1"'));
  }
 }
 both(false);
 s.friends={names:['Rood','Blauw']};
 both(true);
 m.phase='break';both(false);
});
test('Twee wissels verbruikt · alleen de vijf posities veranderen, ook bij hervatting met een andere selectie',()=>{
 for(const side of [0,1]){
  nodes.clear();
  const teams=clubs.slice(0,2).map((t,i)=>({...U.teamFrom(t,4711+i),formation:G.forms.Balans}));
  const state={controls:[side],m:M.createMatch(...teams,{seed:51328,first:side,perHalf:6})},m=state.m;
  const title='Als wij achterstaan',roster=m.teams[side].roster;
  const points=[[.115,.49],[.23,.14],[.25,.84],[.45,.29],[.43,.68]];
  const book={formationBook:{[title]:points},formationPlayers22:{[title]:[4,2,7,0,3].map(i=>roster[i].id)}};
  assert.ok(M.substitute(m,side,0,5));
  assert.ok(M.substitute(m,side,1,6));
  assert.equal(M.remainingSubs(m,side),0);
  assert.deepEqual(m.on[side],[5,6,2,3,4]);
  S.attach22(m,book);
  let writes=0;
  S.shapePanel21(state,side,()=>writes++);
  const selectBook=select('#bookLive49');
  assert.match(selectBook.innerHTML,/Als wij achterstaan/);
  const old=structuredClone(m);
  selectBook.value=title;
  selectBook.onchange();
  assert.equal(writes,1);
  // No budget, minute, turn, position or player changes until the restart.
  assert.deepEqual(m,{...old,pending21:m.pending21});
  assert.equal(m.pending21[1-side],null);
  const expected=[2,3,1,4,0].map(i=>points[i]);
  assert.deepEqual(m.pending21[side].points,expected);
  select('#commit21').onclick();
  assert.equal(writes,1);
  assert.equal(M.substitute(m,side,0,7),false);
  m.count+=3;m.score[side]++;
  M.resetBoard(m);
  assert.deepEqual(m.active21[side].points,expected);
  for(const field of ['on','subs','used'])assert.deepEqual(m[field],old[field]);
  assert.equal(M.remainingSubs(m,side),0);
  assert.deepEqual(book.formationBook[title],points);
 }
});
