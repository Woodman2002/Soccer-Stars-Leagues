// Expose internals only in temporary test modules. Use the actual bundle order
// for each worker. Stop before browser startup when checking the UI under Node.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {existsSync, readFileSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

// A comparison can load two different releases in one process. Read the
// source order from the corresponding checkout for each dist/site, including
// the older release. An unpacked test ZIP uses the active checkout.
function manifest(site,file){
  // The continuity test constructs fixtures inside the actual 2.43 worker.
  // Its two unused models still occupy module IDs. Identify that exact worker
  // before choosing its manifest from cf67acc. Keep the module-count assertion.
  if(process.env.SSL_SITE && file==='world/game-worker.js' &&
     createHash('sha256').update(readFileSync(resolve(site,file))).digest('hex')===
      'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d')
    return JSON.parse(readFileSync(new URL('./beginstanden/bundels-2.43.json',import.meta.url)));
  const root=resolve(site),source=resolve(root,'../../src/bundles.json');
  return JSON.parse(readFileSync(root.endsWith('/dist/site')&&existsSync(source)?source:'src/bundles.json'));
}
export async function engine(file='world/game-worker.js',stopAt) {
  globalThis.self??={};
  const site=process.env.SSL_SITE||'dist/site', sources=manifest(site,file);
  const count=stopAt?sources[file].indexOf(stopAt):sources[file].length;
  assert.ok(count>0,stopAt);
  const names=sources[file].slice(0,count).map((path,i)=>
    'module'+i+' as '+path.split('.')[0].replace(/[/-]/g,'_'));
  if(file==='world/game-worker.js')names.push('talent29','hall32');
  const dir=mkdtempSync('dist/tests-'), path=dir+'/bundle.mjs';
  try {
    let code=readFileSync(site+'/'+file,'utf8');
    assert.equal([...code.matchAll(/^const module\d+=/gm)].length,sources[file].length,
      'Bundle order mismatch: use the dist/site directory of the corresponding checkout');
    if(stopAt){
      const offset=code.indexOf('const module'+count+'=');
      assert.ok(offset>0,stopAt);
      code=code.slice(0,offset);
    }
    writeFileSync(path,code+'\nexport {'+names.join(',')+'};\n');
    return await import(pathToFileURL(path));
  } finally {if(existsSync(path))unlinkSync(path);rmdirSync(dir)}
}
