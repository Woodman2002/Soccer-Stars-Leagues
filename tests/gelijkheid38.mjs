// Compare the full result of the UI job logged by wachttijd38.py to
// a separate execution with detailed decision logging in Node.
import {engine} from './bundle.mjs';
import {observeDecisions} from '../tools/decision-audit.mjs';
import {deserialize} from 'node:v8';
import {readFileSync as read,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const [log,base,before,after,snapshots,...scenarios]=process.argv.slice(2);
assert(scenarios.length,'node tests/gelijkheid38.mjs meting.jsonl map site-voor dist/site uitkomsten 3 17 18 172-close');
const rows=read(log,'utf8').trim().split('\n').map(s=>JSON.parse(s)).slice(1);
const sha=data=>createHash('sha256').update(data).digest('hex');
const hash=w=>sha(JSON.stringify(w));
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
function observe(e,w,dir){
 const {world_career:C,world_facilities:facilities,world_competitions:competitions,world_licence:licence,world_abroad:abroad,world_market:market,
  world_prices:prices,world_recruitment:recruitment,world_loans:loans,core_players:players,world_deals:deals,world_finance:finance,
  world_tactics:tactics,world_jobs:jobs,talent29:youth,world_international:international,world_international_duty:duty}=e;
 return observeDecisions({C,facilities,competitions,licence,abroad,market,prices,recruitment,loans,players,deals,finance,tactics,jobs,youth,international,duty},w,dir)
}
function compare(browser,node){
 // Exact across releases. Between Chromium and Node, inspect every
 // field and report each tiny floating-point discrepancy explicitly.
 // In particular keys, order, ids, integer money and scores must agree.
 let count=0,maxDelta=0,example=null;
 const fields=new Set();
 function visit(a,b,path){
  if(a===b)return;
  if(a&&b&&typeof a==='object'&&typeof b==='object'){
   assert.equal(Array.isArray(a),Array.isArray(b),path);
   const keys=Object.keys(a);
   assert.deepEqual(keys,Object.keys(b),path);
   for(const k of keys)visit(a[k],b[k],path+'.'+k);
   return;
  }
  const delta=Math.abs(a-b);
  if(!Number.isFinite(a)||!Number.isFinite(b)||Number.isInteger(a)||Number.isInteger(b)||
   delta>32*Number.EPSILON*Math.max(1,Math.abs(a),Math.abs(b)))assert.equal(a,b,path);
  count++;
  fields.add(path.split('.').slice(-2).join('.'));
  if(delta>maxDelta){example={path,chromium:a,node:b};maxDelta=delta}
 }
 visit(browser,node,'w');
 return {count,fields:[...fields],maxDelta,example};
}
async function replay(scenario,build,site){
 const row=rows.find(x=>x.scenario===scenario&&x.build===build);
 assert(row,'Geen browserproef '+scenario+' '+build);
 const [day,count]=scenario.split('+');
 const slot=/^\d+-\d+/.test(day)?day:'1-'+day;
 const input=read(resolve(base,'before-'+slot+'.v8.gz'));
 const w=JSON.parse(JSON.stringify(deserialize(gunzipSync(input)).w));
 assert.equal(hash(w),row.initial,'bronbestand');
 process.env.SSL_SITE=resolve(site);
 const ui=await engine('ui/game.js','ui/month.js'),e=await engine();
 // Execute the actual initialisers of openCareer. Require the exact hash
 // of the UI's prepared state before allowing the independent replay.
 assert.ok(w.calendar16&&!w.custom);
 ui.world_facilities.migrate(w);ui.world_prestige.start(w);
 ui.world_deals.init17(w,true);ui.world_deals.init20(w);
 ui.world_abroad.migrate42(w);e.hall32.sync(w);ui.world_coach_talk.migrate(w);
 ui.world_board.clubObjective(w);
 assert.equal(hash(w),row.before,'alle velden vóór verwerking');
 const dir=mkdtempSync('dist/uitkomsten-');
 try{
  const log=observe(e,w,dir);
  const job=day.endsWith('-close')?'season':'advance',options=job==='season'?undefined:{until:w.day+(Number(count)||1)-1,stop:false};
  await e.world_simulation_jobs.executeJob({job,w,options});
  log.close(job);
  const actual=read(resolve(snapshots,scenario+'-'+build+'.json'));
  assert.equal(sha(actual),row.after,'volledige wereld na verwerking');
  assert.equal(sha(actual),row.digest,'volledige wereld uit IndexedDB');
  const floating=compare(JSON.parse(actual),JSON.parse(JSON.stringify(w)));
  const bytes=Buffer.concat(readdirSync(dir).filter(x=>x.endsWith('.gz')).sort().map(x=>gunzipSync(read(dir+'/'+x))));
  assert.ok(bytes.length,'Geen geregistreerde beslissingen');
  return {scenario,build,regels:bytes.toString().split('\n').length-1,events:sha(bytes),before:row.before,after:row.after,node:hash(w),floating,peakKiB:process.resourceUsage().maxRSS};
 }finally{rmSync(dir,{recursive:true})}
}
for(const scenario of scenarios){
 const a=await replay(scenario,'voor',before);
 console.log(JSON.stringify(a));
 const b=await replay(scenario,'na',after);
 console.log(JSON.stringify(b));
 for(const k of ['regels','events','before','after','node'])assert.equal(a[k],b[k],k+' '+scenario);
}
