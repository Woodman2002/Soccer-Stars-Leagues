// Run the built career engine, without changing the shipped JavaScript.
import {readFileSync, writeFileSync, mkdtempSync, unlinkSync,
        rmdirSync, renameSync, mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {serialize, deserialize} from 'node:v8';
import {parseArgs} from 'node:util';
import assert from 'node:assert/strict';

const {values:arg} = parseArgs({options:{
  seed:{type:'string', default:'123'}, seasons:{type:'string', default:'1'},
  half:{type:'string'}, steps:{type:'string'}, resume:{type:'boolean'}
}});
function number(key) {
  const n = Number(arg[key]);
  assert(Number.isSafeInteger(n) && n > 0, 'Ongeldige --' + key);
  return n;
}
const seed = number('seed'), seasons = number('seasons');
const half = arg.half ? number('half') : undefined;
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
const i = JSON.parse(readFileSync('src/bundles.json'))[target].indexOf('world/career.js');
assert(i >= 0, 'Carrièremodule ontbreekt');
const hash = data => createHash('sha256').update(data).digest('hex');
const build = hash(code);
const temp = mkdtempSync('dist/world-'), entry = temp + '/engine.mjs';
globalThis.self = {};
writeFileSync(entry, code + '\nexport default module' + i + ';\n');
let career;
try { career = (await import(pathToFileURL(entry))).default; }
finally { unlinkSync(entry); rmdirSync(temp); }

const file = dir + '/world.v8';
let w;
if (arg.resume) {
  const saved = deserialize(readFileSync(file));
  assert.equal(saved.build, build, 'Andere worker, hervatten geweigerd');
  assert.equal(saved.node, process.versions.node, 'Gebruik dezelfde Node-versie');
  assert.equal(saved.seed, seed);
  assert.equal(saved.half, half);
  w = saved.w;
} else {
  w = career.createWorld('c0', seed);
  if (half) w.perHalf = half;
}
const count = Object.keys(w.teams).length;
assert(w.year <= seasons, 'Doel al bereikt. Verhoog --seasons voor een vervolg.');
console.log(JSON.stringify({build, seed, seasons, perHalf:w.perHalf, clubs:count, node:process.versions.node}));
while (w.year <= seasons && steps-- > 0) {
  const start = performance.now(), day = w.day, year = w.year;
  career.advance(w, {until:day+13, stop:false});
  assert(w.finished || w.day > day, 'Kalender staat stil');
  const played = w.fixtures.filter(f => f.sc);
  assert(played.every(f => f.sc.length === 2 && f.sc.every(n => Number.isInteger(n) && n >= 0)));
  const summary = {seed, year, day:w.day, games:played.length, finished:!!w.finished,
    scores:hash(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))),
    moves:w.moves, youth:w.youth, retired:w.retired};
  if (w.finished) {
    assert.equal(played.length, w.fixtures.length);
    assert(career.newSeason(w) && w.year === year+1 && w.history[0].year === year);
  }
  const teams = Object.values(w.teams);
  assert.equal(teams.length, count);
  assert(teams.every(t=>Number.isFinite(t.cash) && Array.isArray(t.roster)));
  const data = serialize({build, seed, half, node:process.versions.node, w});
  const tmp = file + '.' + process.pid;
  writeFileSync(tmp, data, {flag:'wx'});
  renameSync(tmp, file);
  console.log(JSON.stringify({...summary, nextYear:w.year, bytes:data.length,
    ms:Math.round(performance.now()-start), rss:process.memoryUsage().rss}));
}
