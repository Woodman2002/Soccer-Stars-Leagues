// Tegenproef op de bewaarde slotdagen. Geen spelbestand of opslag wijzigen.
// SSL_SITE=/.../dist/site node --expose-gc tools/landentv257.mjs MAP
import {engine,observeFinance} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const dir=process.argv[2],site=process.env.SSL_SITE||'dist/site';
const hash=createHash('sha256').update(file(join(site,'world/game-worker.js'))).digest('hex');
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
function trial(code){
 // De bestaande testlader maakt een tijdelijke kopie van de worker.
 // Activeer daarin een andere invoer voor uitsluitend deze twee aanroepen.
 code=observeFinance('rights41')(observeFinance('grossFixed44')(code));
 for(const k of ['bid','audience']){
  const find='const '+k+'=levelSalary(';
  assert.equal(code.split(find).length,2);
  code=code.replace(find,'const '+k+'=(w.trial257?.'+k+'||levelSalary)(');
 }
 return code.replace('return {rights41,grossFixed44,','return {rights41,grossFixed44,prize45,');
}
const {world_finance:F,world_career:C,core_players:Q}=await engine('world/game-worker.js',null,trial);
assert.ok(Q.scale11&&F.prize45);
const unpacked=name=>unpack(file(join(dir,name+'.gz')));
const e=n=>Math.round(n*1000);
const extract=y=>JSON.parse(unpacked('season-'+y+'-cash.json'));
function history(){
 const state=deserialize(file(join(dir,'after-10.v8')));
 assert.equal(state.build,build);
 return new Map(state.w.history.map(h=>[h.year,h.clubs]));
}
const positions=history();
const modes=[null,{bid:Q.scale11},{audience:Q.scale11},{bid:Q.scale11,audience:Q.scale11}];
const result={hash,build,threshold:[],rows:[]};
const fresh=C.createWorld(null,23901);
for(const value of [71.125,71.499,71.5,71.501,72.37286]){
 const strength={...fresh.strength,Nederland:[value,...fresh.strength.Nederland.slice(1)]};
 result.threshold.push([value,...modes.map(trial257=>e(F.tvTable44({...fresh,strength,trial257}).find(v=>v.country==='Nederland').amount))]);
}
function year(y){
 const raw=deserialize(unpacked('before-'+y+'-172.v8'));
 const w=raw.w,book=extract(y);
 assert.deepEqual([raw.build,w.year,w.day,book.build,book.year],[build,y,172,build,y]);
 const scenarios=modes.map(trial257=>({...w,trial257}));
 for(const t of Object.values(w.teams)){
  const r=positions.get(y)[t.id],b=book.clubs[t.id].ledger;
  const withheld=t.withdrawn22===y;
  const model=scenarios.map(world=>{
   const d=r?.division??t.division;
   const rate=F.rights41(world,t,d),gross=F.grossFixed44(world,t,d,rate),cut=F.mediaCut44(world,t,gross);
   return [e(gross),e(cut),e(F.prize45(rate,d,r?.place))];
  });
  const expected=[e(b.grossRights44),e(b.ceded44),e(b.merit)];
  if(withheld){
   assert.deepEqual(expected,[0,0,0]);
   assert.ok(model.every(([g,c,m])=>g===0&&c===0&&m===0));
  }
  assert.deepEqual(model[0],expected,JSON.stringify([y,t.id,t.name,model[0],expected]));
  assert.equal(expected[0]-expected[1],e(b.rights));
  result.rows.push([y,t.id,t.country,1+(r?.division??t.division),t.prestige,e(b.net),e(b.closing),...model]);
 }
}
for(let y=1;y<=10;y++){year(y);global.gc?.()}
console.log(JSON.stringify(result));
