// Run the built career engine, without changing the shipped JavaScript.
import {copyFileSync,readFileSync, writeFileSync, mkdtempSync, unlinkSync,
        rmdirSync, renameSync, mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {serialize, deserialize} from 'node:v8';
import {parseArgs} from 'node:util';
import assert from 'node:assert/strict';
import {observeContinuity} from './continuity-audit.mjs';
import {observeDecisions} from './decision-audit.mjs';
import {observeLineups} from './lineup-audit.mjs';
import {cashSnapshot,marketSnapshot,season} from './season-audit.mjs';
import {waitingReport} from './wachtkamer.mjs';
import {roundPool} from './round-pool.mjs';

const {values:arg} = parseArgs({options:{
  compact:{type:'boolean'}, passive:{type:'boolean'}, observer:{type:'boolean'}, seed:{type:'string', default:'123'}, seasons:{type:'string', default:'1'},
  half:{type:'string'}, workers:{type:'string'}, steps:{type:'string'}, resume:{type:'boolean'}, audit:{type:'boolean'}, decisions:{type:'boolean'}, initial:{type:'string'}
}});
function number(key) {
  const n = Number(arg[key]);
  assert(Number.isSafeInteger(n) && n > 0, 'Ongeldige --' + key);
  return n;
}
const seed = number('seed'), seasons = number('seasons');
const half = arg.half ? number('half') : undefined;
// Passive audit = same unassigned trainer and full motor as observer, but
// without writing a decision log and a full world at every licensing date.
const passive=!!arg.passive,neutral=passive||arg.observer;
// Full decision logs and weekly hearings, with selected recovery points
// and the same waiting-room checks as the passive career. Restrict only
// which complete binary copies are retained, never which days are played.
const compact=!!arg.compact,trackWaiting=compact||passive;
if(compact)assert(arg.observer&&arg.audit&&arg.decisions&&half===20&&!arg.initial&&arg.workers,
  'Gebruik --compact met --observer --audit --decisions --half 20 en wedstrijdworkers');
if(passive)assert(arg.audit&&!arg.initial&&!arg.observer&&!arg.decisions&&half===20,
  'Gebruik --passive met --half 20 --audit zonder andere observatiemodus');
let steps = arg.steps ? number('steps') : Infinity;
const dir = 'dist/sim-' + seed + '-' + (half ?? 'default');
if (process.env.SSL_SIM_LOCK !== dir) {
  if (!arg.resume) mkdirSync(dir);
  const result = spawnSync('flock', ['-n', '-E', '73', dir, process.execPath, ...process.argv.slice(1)],
    {stdio:'inherit', env:{...process.env, SSL_SIM_LOCK:dir}});
  if (result.error) throw result.error;
  if (result.status === 73) console.error('Simulatie loopt al in', dir);
  process.exit(result.status ?? 1);
}
const target = 'world/game-worker.js';
const code = readFileSync('dist/site/' + target, 'utf8');
const modules = JSON.parse(readFileSync('src/bundles.json'))[target];
const i = modules.indexOf('world/career.js');
assert(i >= 0, 'Carrièremodule ontbreekt');
const hash = data => createHash('sha256').update(data).digest('hex');
const build = hash(code);
globalThis.self = {};
// Expose the same validation module as the browser for the optional audit.
// Supply references to shared modules only, without booting the UI in Node.
function diagnostics(){
  const refs=['data/nations.js','world/international.js','world/international-duty.js','world/competitions.js','world/licence.js','world/abroad.js','world/market.js','world/prices.js','world/recruitment.js','world/loans.js','core/players.js','core/match-stats.js','core/formations.js','world/deals.js','world/finance.js','world/facilities.js','world/coach-talk.js','world/coach-finance.js','world/player-dialogue.js','world/tactics.js','world/jobs.js','world/training.js','world/opposition.js'];
  // Line-ups live only in the main bundle. Validate a saved plan and a
  // training report with their real dependencies, even on a headless run.
  const source=['lineups','storage'].map(name=>readFileSync('src/world/'+name+'.js','utf8')).join('\n');
  // Follow the dependencies of the actual save validator, including any
  // new career data that the observer does not itself need to inspect.
  const dependencies=new Set(source.match(/\bmod(?:Core|World|Data)\w+/g));
  const aliases=[];
  for(const path of refs)assert(modules.includes(path),path);
  for(const [index,path] of modules.entries()){
    const name='mod'+path.split('.')[0].split(/[/-]/).map(s=>s[0].toUpperCase()+s.slice(1)).join('');
    if(refs.includes(path)||dependencies.has(name))aliases.push('const '+name+'=module'+index+';');
  }
  const scope=aliases.join('\n')+'\n'+source;
  for(const name of dependencies)
    assert(scope.includes('const '+name+'='),'Ontbrekende controlemodule '+name);
  return '\n'+scope+
    '\nexport const audit={international:modWorldInternational,duty:modWorldInternationalDuty,competitions:modWorldCompetitions,licence:modWorldLicence,abroad:modWorldAbroad,market:modWorldMarket,youth:talent29,deals:modWorldDeals,loans:modWorldLoans,prices:modWorldPrices,recruitment:modWorldRecruitment,jobs:modWorldJobs,tactics:modWorldTactics,players:modCorePlayers,finance:modWorldFinance,facilities:modWorldFacilities,storage:modWorldStorage};';
}
const auditCode=arg.audit?diagnostics():'';
const temp = mkdtempSync('dist/world-'), entry = temp + '/engine.mjs';
writeFileSync(entry, code + '\nexport default module' + i + ';\n'+auditCode);
let career, audit;
try { ({default:career,audit} = await import(pathToFileURL(entry))); }
finally { unlinkSync(entry); rmdirSync(temp); }

const file = dir + '/world.v8';
const pool=arg.workers?roundPool(number('workers')):null;
let w,priorLineups,roundBuild=pool?.hash;
if (arg.resume) {
  const saved = deserialize(readFileSync(file));
  assert.equal(saved.build, build, 'Andere worker, hervatten geweigerd');
  assert.equal(saved.node, process.versions.node, 'Gebruik dezelfde Node-versie');
  assert.equal(saved.seed, seed);
  assert.equal(saved.half, half);
  assert.equal(!!saved.compact,compact,'Andere meetreeks, hervatten geweigerd');
  assert.equal(!!saved.passive,passive,'Andere waarnemingsmodus, hervatten geweigerd');
  if(saved.roundBuild&&pool)assert.equal(saved.roundBuild,pool.hash,'Andere wedstrijdworker, hervatten geweigerd');
  roundBuild??=saved.roundBuild;
  w = saved.w;priorLineups=saved.lineups;
} else {
  w = arg.initial?deserialize(readFileSync(arg.initial)).w:career.createWorld(neutral?null:'c0', seed);
  assert.equal(w.year,1);assert.equal(w.day,0);assert.equal(w.seed,seed);
  if (half) w.perHalf = half;
  if(neutral)w.exact=true;
}
const observer=arg.decisions&&observeDecisions(audit,w,dir);
const continuity=arg.decisions&&observeContinuity(audit,w,dir);
if(arg.observer){
 assert(arg.audit && arg.decisions && !arg.initial && w.exact && w.unemployed20 && !w.owner21?.active && !w.coach);
 assert(Object.values(w.teams).every(t=>!audit.deals.controls42(w,t.id)));
}
const observedPlayers=arg.decisions&&arg.observer&&(await import('./players44-audit.mjs')).observePlayers44(audit,w,dir);
const lineups=audit&&observeLineups(audit,priorLineups);
// The regular career has no user-founded teams. A regional applicant
// may join when there is no eligible successor. Verify each identity
// against the initial roster of clubs and the actual admissions ledger.
const base = new Set(Object.keys(w.teams).filter(id=>!w.teams[id].applicant11));
const count = base.size;
assert.equal(count,272,'Onvolledige reguliere voetbalwereld');
function checkClubs() {
  const applicants=w.applicants11||[];
  assert(Array.isArray(applicants));
  const all=new Set(base);
  for(const id of applicants){
    const t=w.teams[id];
    assert(t?.applicant11 && t.applicant11.year<=w.year && !all.has(id),'Ongeldige regionale inschrijving '+id);
    all.add(id);
  }
  assert.equal(Object.keys(w.teams).length,all.size);
  for(const id of all){
    const t=w.teams[id];
    assert(t?.id===id && Number.isFinite(t.cash) && Array.isArray(t.roster),'Ongeldige of verdwenen club '+id);
  }
  return all.size;
}
checkClubs();
if(audit)assert(audit.storage.validWorld(w),'Ongeldige beginwereld bij de seizoenscontrole');
assert(w.year <= seasons, 'Doel al bereikt. Verhoog --seasons voor een vervolg.');
console.log(JSON.stringify({build, seed, seasons, perHalf:w.perHalf, exact:w.exact,role:w.unemployed20?"vrij":w.club, clubs:count, node:process.versions.node,workers:pool?.size,roundBuild}));
try {
while (w.year <= seasons && steps-- > 0) {
  const start = performance.now(), day = w.day, year = w.year;
  const cpu=process.cpuUsage();
  let roundMs=0,batched=0;
  async function measureBatch(matches){
    const stamp=performance.now();
    if(neutral)assert(matches.every(m=>!m.quick13));
    if(trackWaiting)assert(matches.every(m=>m.clock.regular===120*240),'Afwijkende speelduur');
    const results=await pool.batch(matches);
    roundMs+=performance.now()-stamp;batched+=matches.length;
    return results;
  }
  if(audit&&day===0&&(year===1||arg.resume))marketSnapshot(w,audit,dir,build,'opening');
  function checkpoint44(){
    if(compact&&!w.finished&&![0,17,19,22,27,164,172].includes(w.day))return;
    // Read-only replay inputs. Include the whole context, not only the distressed club.
    const save=serialize({build,roundBuild,seed,half,node:process.versions.node,w});
    const out=dir+'/before-'+w.year+'-'+w.day+(w.finished?'-close':'')+'.v8.gz';
    if(trackWaiting){
      writeFileSync(out+'.'+process.pid,gzipSync(save,{level:1}));
      renameSync(out+'.'+process.pid,out);
    }else writeFileSync(out,gzipSync(save,{level:1}),{flag:'wx'});
  }
  if(neutral){
    assert(w.exact && w.unemployed20 && !w.owner21?.active && !w.coach && w.perHalf===half);
    assert(Object.values(w.teams).every(t=>!audit.deals.controls42(w,t.id)));
    if(arg.observer)checkpoint44();
  }
  const advance=async opt=>pool?career.advanceInBatches(w,opt,measureBatch):career.advance(w,opt);
  const options={until:day+13,stop:false};
  // First market daily. Thereafter capture the remaining weekly hearings
  // (multiples of 14 are already saved at the beginning of each step).
  const hearings=[...Array.from({length:26},(_,i)=>i+1),35,49,63,77,86,91,105,119,133,147,161,164,172];
  if(passive){
    waitingReport(w,audit,dir,build);
    for(const d of [16,17,18,22,23,26,27,164]){
      if(day<d&&options.until>=d){
        await advance({...options,until:d-1});
        if(!w.finished){
          assert.equal(w.day,d);
          waitingReport(w,audit,dir,build);
          if([17,22].includes(d))checkpoint44();
        }
      }
    }
  }
  if(compact)waitingReport(w,audit,dir,build);
  if(arg.observer)for(const d of hearings){
    if(day<d&&options.until>=d){
      await advance({...options,until:d-1});
      if(!w.finished){
        assert.equal(w.day,d);checkpoint44();
        if(compact&&[16,17,18,22,23,26,164].includes(d))waitingReport(w,audit,dir,build);
      }
    }
  }
  if(audit&&day<=26&&options.until>=26){
    await advance({...options,until:26});
    assert.equal(w.day,27);
    marketSnapshot(w,audit,dir,build,'deadline');
    if(compact){waitingReport(w,audit,dir,build);checkpoint44()}
  }
  if(w.day<=options.until)await advance(options);
  if(w.finished)continuity?.record('before-close');
  continuity?.flush();observedPlayers?.flush?.();
  if(observer)observer.close(w.finished?'last-match':'checkpoint');
  assert(w.finished || w.day > day, 'Kalender staat stil');
  if(audit&&day<=26&&w.day>26)marketSnapshot(w,audit,dir,build,'after-window');
  const advanced=performance.now();
  const played = w.fixtures.filter(f => f.sc);
  assert(played.every(f => f.sc.length === 2 && f.sc.every(n => Number.isInteger(n) && n >= 0)));
  const summary = {seed, year, day:w.day, games:played.length, finished:!!w.finished,
    scores:hash(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))),
    moves:w.moves, youth:w.youth, retired:w.retired};
  if (w.finished) {
    if(arg.observer)checkpoint44();
    if(trackWaiting)waitingReport(w,audit,dir,build);
    assert.equal(played.length, w.fixtures.length);
    if(neutral)assert(played.every(f=>!f.quick13));
    if(audit){
      const metrics=season(w,audit,dir,build);
      summary.lineups=lineups.finish(w,dir,build);
      summary.valid=metrics.technical.valid;
      summary.issues=metrics.technical.problems.length+metrics.technical.nonfinite.length;
    }
    if(audit)marketSnapshot(w,audit,dir,build,'last-match');
    assert(career.newSeason(w) && w.year === year+1 && w.history[0].year === year);
    if(observer)observer.close('annual');
    continuity?.record('opening');continuity?.flush();observedPlayers?.flush?.();
    if(audit){
      // The annual contract review and retirement decisions happen after the last match.
      summary.cash=cashSnapshot(w,dir,build);
      marketSnapshot(w,audit,dir,build,'opening');
      summary.market=w.globe20.yearly[0].market;
      summary.freeAfter=w.free.length;
      summary.retiredAfter=w.retired;
      summary.closures=w.estates22?.filter(e=>e.year===year).length||0;
      summary.afterValid=audit.storage.validWorld(w);
      if(trackWaiting)waitingReport(w,audit,dir,build);
      const h=w.history[0];
      const closing=Object.values(h.clubs).map(t=>t.money).filter(Boolean).concat(Object.values(h.unrankedMoney22||{}));
      summary.clubBooks=closing.length;
      summary.paidWages=closing.reduce((s,m)=>s+m[1],0);
      summary.transferDifference=Math.round(closing.reduce((s,m)=>s+m[3]-m[4],0)*1000)/1000;
      summary.externalNet42=Math.round((w.foreignFlows42||[]).reduce((s,x)=>x.year===year?s+x.fee:s,0)*1000)/1000;
      summary.unexplained42=Math.round((summary.transferDifference-summary.externalNet42)*1000)/1000;
    }
  }
  summary.clubs=checkClubs();
  summary.applicants=summary.clubs-count;
  const data = serialize({build, roundBuild, seed, half, passive, compact, node:process.versions.node, w, lineups:lineups?.rows});
  if(trackWaiting){
    // Persist the measured size separately from V8's restart format.
    // Atomic overwrite also makes a repeated segment idempotent.
    summary.rawBytes=Buffer.byteLength(JSON.stringify(w));
    if(summary.finished||w.day===112){
      const backup=await audit.storage.backupFile({format:'ssl-backup-1',w});
      summary.backupBytes=backup.size;
      summary.backupType=backup.type;
    }
    if(summary.finished){
      const h=w.history[0];
      summary.champions=h.champions;
      summary.standings=Object.fromEntries(Object.entries(h.clubs).map(
        ([id,{place,division,next,withdrawn11,uncontested22,money,sport42,admitted42,playoff42,vacancy,licence}])=>
          [id,{place,division,next,withdrawn11,uncontested22,money,sport42,admitted42,playoff42,vacancy,licence:licence?.action}]));
      summary.estates=(w.estates22||[]).filter(e=>e.year===year).map(
        ({id,day,closed,unpaid,debt})=>({id,day,closed,unpaid,debt}));
      summary.withdrawals=(w.withdrawals22||[]).filter(e=>e.year===year).map(
        ({club,day,division})=>({club,day,division}));
    }
    assert(!summary.finished||summary.valid&&summary.afterValid&&!summary.issues&&!summary.cash.issues.length&&summary.unexplained42===0,
      'Eindejaarscontrole mislukt in seizoen '+year);
    // Annual loan clauses settle after the last-match snapshot. The new
    // opening can already contain arrivals dated next year. Keep only the
    // closed year's register, in the step file rather than the console log.
    const annualTransfers=summary.finished?(w.globe20.transfers||[]).filter(row=>row[0]===year):undefined;
    const segment=dir+'/step-'+year+'-'+day+'.json';
    const tmp=segment+'.'+process.pid;
    writeFileSync(tmp,JSON.stringify({...summary,nextYear:w.year,bytes:data.length,annualTransfers}),{flag:'wx'});
    renameSync(tmp,segment);
  }
  const tmp = file + '.' + process.pid;
  writeFileSync(tmp, data, {flag:'wx'});
  renameSync(tmp, file);
  if(audit&&summary.finished&&(arg.decisions||[1,5,10,25,50,100].includes(year))){
    copyFileSync(file,dir+'/after-'+year+'.v8');
  }
  const usage=process.cpuUsage(cpu);
  const times={batched,roundMs:Math.round(roundMs),calendarMs:Math.round(advanced-start-roundMs),
    auditSaveMs:Math.round(performance.now()-advanced),cpuMs:Math.round((usage.user+usage.system)/1000)};
  console.log(JSON.stringify({...summary, nextYear:w.year, bytes:data.length,times,
    ms:Math.round(performance.now()-start), rss:process.memoryUsage().rss}));
}
} finally { await pool?.close(); }
