// Follow a signature by player, employer and date. Read only trusted local
// simulation checkpoints. Never invoke the engine or replay a missing event.
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const [source,...names]=process.argv.slice(2);
if(!source)throw Error('node tools/voorcontractsporen.mjs before-4-17.v8.gz [naam …]');
const data=readFileSync(source);
const {w,build}=deserialize(source.endsWith('.gz')?gunzipSync(data):data);
const pending=w.summer42||[],seen=new Set(),contracts=[],cases=[];
const who=name=>names.includes(name);
function visit(id,name,life,current,retired=false){
 assert.ok(!seen.has(id),'Dubbele inschrijving van '+id);
 seen.add(id);
 const events=life?.events||[];
 if(who(name))cases.push({id,name,current,events});
 for(const [year,day,kind,to,weekly] of events){
  if(kind!=='Voorcontract')continue;
  const linked=pending.some(x=>x.id===id&&x.to===to&&x.year===year);
  const own=events.filter(x=>x[3]===to&&((x[0]===year&&x[1]>=day)||(x[0]===year+1&&x[1]===0)));
  const registration=own.find(x=>x[2]==='Transfervrij'&&x[0]===year+1&&x[1]===0);
  const lost=own.find(x=>x[2]==='Voorcontract vervallen');
  const confirmed=own.some(x=>x[2]==='Voorcontract uitgevoerd');
  const released=own.some(x=>x[2]==='Voorcontract blijft geldig');
  const stopped=retired&&life.end26===year;
  assert.ok(!(lost&&registration)&&(!confirmed||registration)&&(!linked||!registration));
  const result=registration?'aangesloten':lost?lost[5]:linked?'openstaand':stopped?'pensioen bij laatste werkgever':'niet verklaard';
  contracts.push({id,name,year,day,to,weekly,result,confirmed,released,current});
 }
}
for(const t of Object.values(w.teams)){
 for(const p of t.roster)visit(p.id,p.name,p.life20,t.id);
 for(const p of t.intake14?.players||[])visit(p.id,p.name,p.life20,t.id+'-jeugd');
}
for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])visit(p.id,p.name,p.life20,n.employer42?.id||'onbekend');
for(const p of w.free)visit(p.id,p.name,p.life20,'vrij');
for(const [id,name,,,,,,,,life] of w.globe20.retired)visit(id,name,JSON.parse(life),'gestopt',true);
const summary={};
for(const x of contracts){
 const row=summary[x.year]??={};
 row[x.result]=(row[x.result]||0)+1;
}
const unknown=contracts.filter(x=>x.result==='niet verklaard');
const unsigned=pending.filter(x=>!contracts.some(c=>c.id===x.id&&c.to===x.to&&c.year===x.year));
console.log(JSON.stringify({build,seed:w.seed,year:w.year,day:w.day,count:seen.size,summary,unknown,unsigned,cases,contracts}));
