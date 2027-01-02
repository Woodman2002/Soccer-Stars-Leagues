// Test de richting en omvang van de twee voorcontracten zonder een wedstrijd over te spelen.
// Het eerste volledige controlepunt na de twee handtekeningen ligt op dag 164.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {zonderNiveau49} from './venloniveau49.mjs';

const [source,site]=process.argv.slice(2);
const old=source+'/../site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const eur=x=>x==null?null:Math.round(x*1000);
const build='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
const data=file(source+'/before-4-164.v8.gz');
const motors=[];
for(const m of [old,site]){
 process.env.SSL_SITE=m;
 motors.push([hash(file(m+'/world/game-worker.js')),await engine()]);
}
assert.equal(motors[0][0],build);
// Eén variabele wijzigen in de tijdelijke controlemodule. Alle overige
// spelregels, de kas, contracten en reeds gespeelde wedstrijden blijven gelijk.
motors.push([motors[1][0],await engine(undefined,undefined,s=>zonderNiveau49(s)),true]);
for(const [worker,modules,zonderNiveau=false] of motors){
 const {world_market:M,world_finance:F,world_recruitment:R}=modules;
 const {build:actual,w}=deserialize(unpack(data));
 assert.deepEqual([actual,w.seed,w.year,w.day,w.perHalf],[build,23901,4,164,20]);
 const t=w.teams.c28;
 const sig=w.summer42.filter(x=>x.to===t.id&&x.day===154);
 assert.deepEqual(sig.map(x=>[x.name,x.years,eur(x.weekly),eur(x.signing)]).sort(),[
  ['Diogo Silva',3,1828,22000],['Reo Ishikawa',4,1655,20000]]);
 const all=w.summer42,cash=t.cash,fees=t.flows.fees;
 assert.equal(eur(cash),470023);
 const checks=[];
 for(const gone of [[],[sig[0]],[sig[1]],sig]){
  const restore=gone.reduce((a,x)=>a+x.signing,0);
  w.summer42=all.filter(x=>!gone.includes(x));t.cash=F.round9(cash+restore);t.flows.fees=F.round9(fees-restore);
  R.invalidate14(t);
  const a=F.wagePlan10(w,t);
  const entry={zonder:gone.map(x=>x.name),kas:eur(t.cash),bespaard:eur(restore),volgend:a.outlook.field49?.division+1||null,
   latere_inkomsten:eur(a.next),contracten:M.summers42(w,t).incoming.map(x=>x.name),loonsom_nieuw:eur(52*a.summer42),offertes:[]};
  for(const x of gone){
   const s=w.teams[x.from],p=s.roster.find(y=>y.id===x.id);
   assert.ok(p&&p.contract===1&&!M.agreement14(w,p));
   const test={fee:x.signing,weekly:x.weekly,years:x.years,start:172,summer42:true};
   const c=F.commitment42(w,t,p,test);
   const full=M.preFunds42(w,t,p,test);
   assert.equal(!full.reason,c.ok);
   entry.offertes.push({naam:p.name,week:eur(x.weekly),jaren:x.years,teken:eur(x.signing),toegelaten:c.ok,reden:full.reason,
    raming:c.rows.map(row=>({jaar:row.year,inkomsten:eur(row.income),salaris:eur(row.payroll),kas:eur(row.cash),tegenvaller:eur(row.downside)}))});
  }
  assert.equal(eur(t.cash),eur(cash)+eur(restore));
  checks.push(entry);
 }
 w.summer42=all;t.cash=cash;t.flows.fees=fees;
 console.log(JSON.stringify({bron:hash(data),worker,bronmotor:actual,zonderNiveau,checks}));
}
