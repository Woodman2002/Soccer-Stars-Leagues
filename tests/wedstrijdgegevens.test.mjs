import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {core_match_stats:S,core_ai:A,core_replay:R,world_career:C,world_opposition:O,
       world_season_record:archive,hall32}=await engine();

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_statistics:ui}=await engine('ui/game.js','ui/month.js');
delete globalThis.document; // No image loading when rendering the match sheet.
const world=C.createWorld('c0',23901);
const json=x=>JSON.parse(JSON.stringify(x));
const render=f=>ui.matchDetail(f,[f.h,f.a]).replace(/data-lab="\d+"/g,'data-lab="id"');

test('eerdere platte JSON en L1 van 2.46.1 blijven leesbaar naast nieuwe rapporten',()=>{
 const original={rows:[{s:0,i:0,name:'Díaz'}],actions:Array.from({length:12},(_,i)=>[i,0,0,1,1,500,40,0,0,-1])};
 // Fixed output from the old encoder. The new packer is not used as the reference.
 const old='L1:B7AiByBvB3BzAiA6BbEAEFA6AwAsAiBpEGEMAiBuBhBtBlEGAiBEDDCtBhB6AiB9BdENBhBjB0BpBvBuEKBbBbEMErAsAxEtAsA1AwEMA0EsEMAtAxEgBbEuEsEuEuExEzE1AsE3E5AyAsE8EvE/AsE0FGFMFDAsBbAzFMEME9EwEyFKFBFOBbA0FSEvE+FWFLEsFZA1FcFUFJFgFNE4FPA2FkFIFfFYFpBbA3FsFeFAFcFZA4FzFVF1FhFwA5F5FmFvE5AxFBFlFuF2FwAxE7FMGFF7FoBdBdB9';
 for(const text of [JSON.stringify(original),old,S.packReport23(original)]){
  assert(S.validReport(S.unpackReport23(text)));
  assert.deepEqual(S.unpackReport23(text),original);
 }
});

test('hele getallen, klokfracties, namen en veranderende schijfposities blijven exact',()=>{
 const grid=Array.from({length:10},(_,i)=>999999999999-i);
 const other=[0,...grid.slice(1,9),999999999999];
 const r={rows:[{s:0,i:1,name:'\uFEFFZoë 東京 ⚽🧤',v:{pushed22:1}}],
  actions:[[-1,0,222,223,4095,4096,-4096,Number.MAX_SAFE_INTEGER,Number.MIN_SAFE_INTEGER,
    90/4800,3.8,Math.PI,1e-20,1e26,true,false,null]],extra23:[grid,grid,other,grid]};
 const before=structuredClone(r),text=S.packReport23(r);
 assert.match(text,/^M1:[a-zA-Z0-9+/]+=*$/);
 assert.deepEqual(r,before);
 assert.deepEqual(S.unpackReport23(json(text)),before);
 for(const exceptional of [{...r,nieuwVeld:'extra'}, {...r,opening23:['\uD800']}, {...r,opening23:['x'.repeat(270000)]}]){
  const raw=S.packReport23(exceptional);
  assert.equal(raw,JSON.stringify(exceptional));
  assert.deepEqual(S.unpackReport23(raw),exceptional);
 }
});

test('ongeldige lengte, UTF-8, referentie, diepte, veldcode en rapportstructuur worden geweigerd',()=>{
 const binary=(...a)=>'M1:'+Buffer.from(a).toString('base64');
 const good=S.packReport23({rows:[],actions:[]});
 assert.match(good,/^M1:/);
 for(const invalid of ['M1:?',good.slice(0,-4),good+'AAAA','M1:'+'A'.repeat(360000),
  binary(244,1,255),binary(250,1),binary(247,127),binary(247,...Array(9).fill(255)),
  binary(...Array(18).fill([247,1]).flat(),243),binary(248,254,1,255),
  binary(248,0,247,0,0,247,0,255),binary(248,0,247,1,243,7,247,0,255)]){
  assert.throws(()=>S.unpackReport23(invalid),Error);
 }
 for(const r of [{},{rows:[null],actions:[]},{rows:[],actions:[null]},
  {version23:1,rows:[],actions:[],extra23:[null],shapes23:[],pauses23:[]}])assert.equal(S.validReport(r),false);
});

function finished(pick){
 const w=structuredClone(world),f=w.fixtures.find(pick);
 w.day=f.day;
 const m=C.matchFor(w,f);
 A.simulate(m);
 const before=S.report21(m);
 assert(C.commitMatch(w,f,m.score,m.winner,m));
 assert.deepEqual(f.sc,m.score);
 assert.deepEqual(f.stats,m.stats);
 assert.deepEqual(f.expected,m.expected);
 return {w,f,m,before};
}

test('eigen duel bewaart de volledige film en het rapport, inclusief alle herberekende eindbeelden',()=>{
 const {f,m,before}=finished(f=>f.type==='league'&&f.h==='c0');
 assert(m.recordReplays&&m.shots20.length>0);
 assert.deepEqual(f.analysis21,before);
 assert.equal(f.packed23,undefined);
 assert.deepEqual(f.film21,R.pack21(m));
 for(const copy of [structuredClone(f),json(f)]){
  const {shots20}=R.load21(copy);
  assert.equal(shots20.length,m.shots20.length);
  for(const [i,shot]of shots20.entries()){
   const result=R.replayFrames(shot).frames.at(-1),expected=R.replayFrames(m.shots20[i]).frames.at(-1);
   // JSON normalises signed zero. The physics digest treats both zeros alike.
   assert.deepEqual(json(result),json(expected));
   assert.equal(R.digest23(result.board),R.digest23(expected.board));
  }
 }
});

for(const type of ['league','cup'])test('ander duel '+type+' behoudt detailweergave, loopbaan, archief en voorbereiding',()=>{
 const {w,f,m,before}=finished(f=>f.type===type&&f.h!=='c0'&&f.a!=='c0');
 assert.equal(!!f.ko,type==='cup');
 assert(!m.recordReplays&&before.actions.length>0);
 assert.equal(f.analysis21,undefined);
 assert.match(f.packed23,/^M1:/);
 assert(f.packed23.length<JSON.stringify(before).length);
 const copy=json(f),raw={...copy,analysis21:json(before)};
 delete raw.packed23;
 assert.deepEqual(S.unpackReport23(copy.packed23),raw.analysis21);
 assert.deepEqual(copy.injuries21,m.injuries21&&json(m.injuries21));
 const display=render(copy);
 assert.match(display,/data-lab=/);
 assert.equal(display,render(raw));
 assert.match(render({...copy,packed23:'M1:???'}),/beschadigd/);
 assert.equal(O.report(w,f.h).rows.length,0);
 const old=archive.compactResult(raw);
 assert.deepEqual(archive.compactResult(copy),old);
 const expected=O.report({year:w.year,day:w.day+1,fixtures:[raw]},f.h);
 assert.equal(expected.rows.length,1);
 assert.equal(expected.rows[0].shots,f.stats[0][2]);
 assert.equal(expected.rows[0].xg,f.expected[0][1]);
 assert.equal(expected.summary.starts.length,1);
 const archived={year:w.year+1,day:0,fixtures:[],history:[{year:w.year,scores:[json(old)]}]};
 assert.deepEqual(O.report(archived,f.h),expected);
 function result(row){
  const saved=structuredClone(w),match={};
  saved.fixtures=[row];
  saved.day++;
  delete saved.hall32;
  delete saved.track32;
  hall32.sync(saved);
  O.prepare(match,saved,{day:saved.day,h:f.h,a:f.a});
  assert.deepEqual(match.opposition[0],expected.summary);
  assert(Object.keys(saved.track32.table).length>0);
  return [saved.hall32.names,saved.track32,match];
 }
 assert.deepEqual(result(raw),result(copy));
});
