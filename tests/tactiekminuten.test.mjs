import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_tactic_library:L,ui_friends_cup:F,core_formations:G,core_match:M,core_players:U,
 core_ai:A,core_replay:R,core_physics:P,data_clubs:{clubs}}=await engine('ui/game.js','ui/app.js');
const space=new Map();
globalThis.localStorage={getItem:k=>space.get(k)??null,setItem:(k,v)=>space.set(k,v),removeItem:k=>space.delete(k)};
const pair=clubs.slice(0,2).map((t,i)=>({...U.teamFrom(t,4711+i),formation:G.forms.Balans}));
function match(side,watch=false){
 const s={controls:watch?[]:[side],m:M.createMatch(...pair,{seed:23901,first:side})};
 if(watch)s.watchSide=side;
 L.begin(s);
 return s;
}
function elapsed(m,min,turn){
 m.clock.elapsed=m.clock.regular*min/90;m.count=turn;
}
function end(s){
 const m=s.m;m.clock.elapsed=m.clock.regular*m.half/2-1;
 M.advanceAim(m,1);
 L.observe(s);
}
for(const side of [0,1])test('04-11/15/16 · echte minuten en vijf, gelijke naam, andere vorm en doorgaan na herstel · '+side,()=>{
 space.clear();
 let s=match(side),m=s.m;
 const initial=m.on[side].map(i=>m.teams[side].roster[i].name);
 elapsed(m,18,4);
 m.score[side]=1;m.stats[side][2]=2;m.stats[side][3]=1;
 G.plan21(m,side,G.forms.Breed,'Mijn vijf');
 // Preview is still a plan. At the goal the first choice is immediately corrected.
 L.observe(s);M.resetBoard(m);L.observe(s);
 G.plan21(m,side,G.forms.Pressie,'Mijn vijf');M.resetBoard(m);L.observe(s);
 elapsed(m,36,8);m.score[1-side]=1;m.stats[1-side][2]=3;
 end(s);
 assert.equal(m.phase,'break');
 G.plan21(m,side,G.forms.Balans,'Mijn vijf');M.resumeHalf(m);L.begin(s);
 elapsed(m,48,9);m.turn=side;
 assert.ok(M.substitute(m,side,2,6));L.observe(s);
 elapsed(m,50,10);L.observe(s);
 s=structuredClone(s);m=s.m;L.begin(s);L.observe(s);
 elapsed(m,63,12);
 m.score[1-side]=2;m.stats[1-side][2]++;
 G.plan21(m,side,G.forms.Pressie,'Mijn vijf');M.resetBoard(m);L.observe(s);
 elapsed(m,81,16);
 m.score[side]++;m.stats[side][2]++;
 end(s);L.finish(s);L.finish(structuredClone(s));
 const rows=L.history();
 assert.equal(rows.length,2);
 const plain=L.usage(rows,G.forms.Balans);
 assert.equal(plain.games,1);assert.equal(plain.halves,2);
 assert.equal(plain.minutes,36);assert.equal(plain.turns,8);
 assert.equal(plain.scored,1);assert.equal(plain.conceded,1);
 assert.equal(plain.attempts,2);assert.equal(plain.against,1);
 assert.equal(plain.spells.length,3);
 assert.deepEqual(plain.spells[0].five,initial);
 assert.deepEqual(plain.spells[1].five,initial);
 assert.equal(plain.spells[2].five[2],m.teams[side].roster[6].name);
 assert.equal(plain.spells[0].opponent,pair[1-side].name);
 assert.equal(plain.spells[0].side,side);
 const press=L.usage(rows,G.forms.Pressie);
 assert.equal(press.minutes,54);assert.equal(press.attempts,1);
 assert.equal(press.turns,8);assert.equal(press.against,3);
 assert.deepEqual(press.spells[0].score,[1,0]);
 assert.deepEqual(press.spells[1].score,[1,2]);
 assert.equal(L.usage(rows,G.forms.Breed).games,0);
 assert.equal(L.usage(rows,G.forms.Pressie,'watch').games,0);
 assert.equal(L.usage(rows,G.forms.Pressie,'play').games,1);
});
test('04-16 · kijken blijft apart, geen tijd voor oude, beschadigde of privé gegevens',()=>{
 space.clear();
 const s=match(1,true);
 end(s);M.resumeHalf(s.m);L.begin(s);end(s);L.finish(s);
 const rows=L.history();
 assert.equal(rows.length,2);
 assert.equal(L.usage(rows,G.forms.Balans,'play').minutes,0);
 assert.equal(L.usage(rows,G.forms.Balans,'watch').minutes,90);
 const old=rows.map(({spells,...r})=>r);
 assert.equal(L.usage(old,G.forms.Balans).minutes,0);
 assert.equal(L.summary(old,G.forms.Balans).halves,2);
 rows[0].spells[0].five=23;
 rows[1].spells[0].code='ongeldig';
 assert.equal(L.usage(rows,G.forms.Balans).minutes,0);
 assert.deepEqual(L.halves({...s,controls:[0,1]}),[]);
 assert.deepEqual(L.halves({...s,lab:true}),[]);
});
test('04-04/14/17 · hernoemen, verwijderen en delen zonder club, speler of privénotitie',()=>{
 space.clear();
 const p=G.forms.Breed,q=G.forms.Compact;
 const memo={target:'Ajax',idea:'breed'};
 assert.equal(L.save('Links',p,'Geheim',false,memo),'');
 assert.equal(L.save('Anders',q,'Tweede'),'');
 assert.ok(L.save('anders',p,'',false,{source:'Links'}));
 const share=L.share(p,'breed');
 assert.ok(!share.includes('Geheim')&&!share.includes('Ajax')&&!share.includes('Links'));
 assert.deepEqual(L.readCode(share),{points:p,idea:'breed'});
 assert.equal(L.readCode(share.replace('breed','druk')),null);
 assert.equal(L.readCode(share+'!'),null);
 assert.equal(L.share(p,''),L.encode(p));
 assert.equal(L.save('Rechts',p,'Geheim',false,{...memo,source:'Links'}),'');
 assert.equal(L.note('Links',p),'');
 assert.deepEqual(L.memo('Rechts',p),{text:'Geheim',...memo});
 assert.equal(L.note('Anders',q),'Tweede');
 assert.equal(L.erase('Rechts',q),false);
 assert.equal(L.erase('Rechts',p),true);
 assert.equal(L.erase('Rechts',p),false);
 assert.equal(L.note('Rechts',p),'');
 assert.equal(L.note('Anders',q),'Tweede');
});
test('Opslagweigering bij hernoemen mag plan en privénotitie niet scheiden',()=>{
 space.clear();
 assert.equal(L.save('Oud',G.forms.Ruit,'Voor eigen gebruik'),'');
 const before=new Map(space),set=localStorage.setItem;
 try{
  localStorage.setItem=(k,v)=>{if(k==='ssl.shapes.v1')throw Error('quota');set(k,v)};
  assert.ok(L.save('Nieuw',G.forms.Pressie,'Andere naam',false,{source:'Oud'}));
  assert.deepEqual(before,space);
 }finally{localStorage.setItem=set}
});

test('04-15 · film kent alleen het uitgevoerde plan, met een nieuwe meting na rust',async()=>{
 const {ui_review:V,core_clock:K}=await engine('ui/game.js','ui/app.js');
 const m=M.createMatch(...pair,{seed:23901,perHalf:20,first:0});
 m.recordReplays=true;
 function move(){
  assert.ok(M.shoot(m,{slot:m.turn*5,angle:0,power:.09}));
  while(m.phase==='rolling')M.tick(m);
 }
 move();
 G.plan21(m,1,G.forms.Breed,'Breed na rust');
 move();
 assert.equal(m.shots20[1].plans49,undefined);
 assert.ok(!JSON.stringify(R.pack21(m)).includes('Breed na rust'));
 m.clock.elapsed=K.boundary(m)-1;M.advanceAim(m,1);M.resumeHalf(m);
 move();move();
 const copy=R.load21({film21:JSON.parse(JSON.stringify(R.pack21(m)))}).shots20;
 for(const rows of [copy,m.shots20]){
  const old=V.recordedPlan(rows,1),now=V.recordedPlan(rows,3);
  assert.equal(old.index,0);assert.equal(now.index,2);
  assert.deepEqual(old.plans[1].points,G.forms.Balans);
  assert.equal(now.plans[1].name,'Breed na rust');
  assert.deepEqual(now.plans[1].points,G.forms.Breed);
 }
 assert.equal(V.recordedPlan([copy[0],copy[3]],1),null);
 assert.equal(V.recordedPlan([copy[0],{...copy[1],number:9}],1),null);
 delete copy[2].plans49;
 assert.equal(V.recordedPlan(copy,3),null);
 assert.equal(V.recordedPlan([{...copy[0],plans49:[{},{}]}],0),null);
});

test('07-12 · bij elk contact de juiste speler na een wissel, ook vanuit een ingepakte film',async()=>{
 const {ui_review:V,core_match_stats:S}=await engine('ui/game.js','ui/app.js');
 const m=M.createMatch(...pair,{seed:23901,perHalf:20,first:0});
 m.recordReplays=true;m.kick=false;
 const old=M.active(m,4).name;
 assert.ok(M.substitute(m,0,4,5));
 const who=M.active(m,4).name;
 assert.notEqual(who,old);
 assert.ok(M.shoot(m,{slot:0,angle:0,power:.09}));
 while(m.phase==='rolling')M.tick(m);
 assert.equal(V.contactName(m,m.lastShot,4),who);
 const shot=R.load21({film21:JSON.parse(JSON.stringify(R.pack21(m)))}).shots20[0];
 const film={teams:pair.map(t=>({name:t.name})),analysis21:S.report21(m)};
 // No correspondence is inferred from a current roster or an old index.
 assert.equal(V.contactName(film,shot,4),who);
 assert.equal(V.contactName(film,shot,0),m.lastShot.player);
 assert.equal(V.contactName(film,shot,10),'Bal');
 const broken=structuredClone(shot);
 broken.board[4].x+=8;
 assert.equal(V.contactName(film,broken,4),pair[0].name+' · schijf 5');
 film.analysis21.rows.push({...film.analysis21.rows.find(p=>p.s===0&&p.i===5),name:old});
 assert.equal(V.contactName(film,shot,4),pair[0].name+' · schijf 5');
});
test('07-13 · het balspoor eindigt bij de gekozen stap en vervaagt alleen in de korte weergave',async()=>{
 const {ui_pitch:V}=await engine('ui/game.js','ui/app.js');
 const frames=Array.from({length:101},(_,i)=>({step:i*4,board:Array(10).fill(null).concat({x:i*3,y:i})}));
 for(const all of [true,false]){
  const lines=[],alpha=[];
  const ctx={save(){},restore(){},beginPath(){},moveTo(x,y){lines.push(y)},lineTo(x,y){lines.push(y)},stroke(){alpha.push(this.globalAlpha)}};
  V.replayTrail(ctx,{frames,step:336,all});
  assert.equal(lines.at(-1),84);
  assert.ok(all?lines[0]===0:lines[0]>35);
  assert.ok(all?alpha.length===2:alpha.length===16&&alpha[0]<alpha.at(-1));
  assert.ok(alpha.every((v,i)=>v>0&&v<=1&&(!i||v>=alpha[i-1])));
 }
});
