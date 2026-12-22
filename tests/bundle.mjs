// Expose internals only in temporary test modules. Use the actual bundle order
// for each worker. Stop before browser startup when checking the UI under Node.
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const sources=JSON.parse(readFileSync('src/bundles.json'));
export async function engine(file='world/game-worker.js',stopAt) {
  globalThis.self??={};
  const count=stopAt?sources[file].indexOf(stopAt):sources[file].length;
  assert.ok(count>0,stopAt);
  const names=sources[file].slice(0,count).map((path,i)=>
    'module'+i+' as '+path.split('.')[0].replace(/[/-]/g,'_'));
  if(file==='world/game-worker.js')names.push('talent29','hall32');
  const dir=mkdtempSync('dist/tests-'), path=dir+'/bundle.mjs';
  try {
    let code=readFileSync((process.env.SSL_SITE||'dist/site')+'/'+file,'utf8');
    if(stopAt){
      const offset=code.indexOf('const module'+count+'=');
      assert.ok(offset>0,stopAt);
      code=code.slice(0,offset);
    }
    writeFileSync(path,code+'\nexport {'+names.join(',')+'};\n');
    return await import(pathToFileURL(path));
  } finally {unlinkSync(path);rmdirSync(dir)}
}
