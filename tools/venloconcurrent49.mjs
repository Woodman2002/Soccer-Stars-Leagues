// Externe nacontrole. Niets uit de boekhouding van de concurrent gaat naar VVV.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
import {zonderNiveau49} from './venloniveau49.mjs';

const [saved,old,base,corrected]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const meta=JSON.parse(file(join(saved,'voorstel154.json')));
const w=deserialize(unpack(file(join(saved,'voorstel154.v8.gz'))));
assert.equal(digest(JSON.stringify(w)),meta.bron);
assert.deepEqual([w.seed,w.year,w.day,meta.speler],[23901,4,154,'p8o4raw-7']);
const offers=w.preBids42.filter(x=>x.id==='p8y4czv-6'&&x.to!=='c28');
assert.equal(offers.length,1);
const [bid]=offers,t=w.teams[bid.to],seller=w.teams[bid.from],p=seller.roster.find(x=>x.id===bid.id);
assert.deepEqual([bid.to,bid.day,bid.due,bid.weekly,bid.years,bid.role,bid.sign],['c98',152,154,1.496,3,4,16]);
const money=x=>Math.round(x*1000);
for(const [site,mode] of [[old,'121'],[base,'257'],[corrected,'correctie'],[corrected,'correctie-zonder-divisiewissel-c98']]){
 process.env.SSL_SITE=resolve(site);
 const build=digest(file(join(site,'world/game-worker.js')));
 const {world_market:M,world_finance:F,world_competitions:K}=await engine(undefined,undefined,
  mode.endsWith('c98')?source=>zonderNiveau49(source,t.id):undefined);
 const stand=K.standings(w,t.country,t.division).map(row=>[row.id,row.gp,row.pts]);
 const deal=M.preCheck42(w,t,seller,p,bid);
 const terms={fee:bid.sign,weekly:bid.weekly,years:bid.years,start:172,summer42:true};
 const permission=M.preFunds42(w,t,p,terms),plan=F.commitment42(w,t,p,terms);
 assert.equal(permission.reason,deal.reason);
 assert.equal(!permission.reason,plan.ok);
 const row=plan.rows.find(x=>x.year===w.year+1);
 console.log(JSON.stringify({bron:meta.bron,build,mode,club:t.id,naam:t.name,klasse:t.division+1,land:t.country,
  stand,gepubliceerd:!!w.pyramid[t.country],volgend:plan.outlook.field49?.division+1||null,kas:money(t.cash),
  toegelaten:plan.ok,reden:permission.reason,inkomen:money(row.income),loon:money(row.payroll),
  slot:money(row.cash),tegenvaller:money(row.downside)}));
}
assert.equal(digest(JSON.stringify(w)),meta.bron);
