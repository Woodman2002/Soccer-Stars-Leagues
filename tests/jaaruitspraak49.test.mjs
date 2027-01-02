import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {serialize} from 'node:v8';
import {gzipSync} from 'node:zlib';

// Run the real reporting tool against small independent year books. No
// standings, simulated transactions or personal career data are needed.
const tool=fileURLToPath(new URL('../tools/jaaruitspraken27.mjs',import.meta.url));
function fixture(t){
 const dir=mkdtempSync(join(tmpdir(),'ssl-hearing-')),out=join(dir,'table');
 t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const file=(name,body)=>writeFileSync(join(dir,name),body);
 const build='voorbeeld',seed=337;
 for(const year of [1,2]){
  const json=(name,data)=>file(name+'.json.gz',gzipSync(JSON.stringify({year,build,seed,...data})));
  file('season-'+year+'.json',JSON.stringify({year,build,seed,finished:true}));
  file('step-'+year+'-168.json',JSON.stringify({year,seed,day:172,finished:true,nextYear:year+1,
   valid:true,afterValid:true,cash:{issues:[]},unexplained42:0,clubBooks:1,estates:[]}));
  json('season-'+year+'-opening',{clubs:{c:{division:3,roster:[],arrears:0}}});
  json('season-'+year+'-cash',{issues:[],clubs:{c:{name:'Voorbeeld',ledger:{closing:-13},status:'refuse'}}});
  json('duels-'+year,{results:[]});
 }
 function archive(year,shortfall,mode='after',extra={}){
  const review43={annual:true,shortfall,eligible44:209,finalCoverage44:198,finalShortfall:shortfall-10};
  const teams={c:{cash:year===2?-13:500,roster:year===2?[]:[{week17:7,contract:3}],licence:{year,action:'refuse',review43,...extra}}};
  const history=Array.from({length:year-1},(_,i)=>({year:i+1,clubs:{},unrankedMoney22:{c:[-13]}}));
  const data=serialize({seed,build,w:{seed,year,day:mode==='late'?17:0,teams,history}});
  if(mode==='after')file('after-'+(year-1)+'.v8',data);
  else file('before-'+year+'-'+(mode==='late'?17:0)+'.v8.gz',gzipSync(data));
 }
 function run(years){
  const check=spawnSync(process.execPath,[tool,dir,out,String(years)],{encoding:'utf8'});
  assert.equal(check.status,0,check.stderr);
  const [header,...rows]=readFileSync(join(out,'clubjaren.csv'),'utf8').trimEnd().split('\n');
  return rows.map(line=>Object.fromEntries(header.split(';').map((field,i)=>[field,line.split(';')[i].replaceAll('"','')])));
 }
 return {archive,run};
}
test('Zonder klassering telt het eigen jaar. Latere afspraken en een nieuwe zitting veranderen de eerdere bedragen niet',t=>{
 const {archive,run}=fixture(t);
 archive(2,63);
 const [first]=run(1);
 assert.deepEqual([first.duels,first.uitspraakbedrag,first.na_verkoop,first.erkende_dekking,first.ruimte,first.boedel],
  ['0','63000','53000','198000','145000','']);
 archive(3,152);
 const [same,later]=run(2);
 assert.deepEqual(first,same);
 assert.equal(later.na_verkoop,'142000');
});
test('Een gecontroleerde openingsopname op dag nul mag een ontbrekend jaararchief aanvullen',t=>{
 const {archive,run}=fixture(t);
 archive(2,63,'opening');
 archive(3,152);
 assert.equal(run(2)[0].na_verkoop,'53000');
});
test('Een latere momentopname of ander oordeel levert geen terugwerkende dekking',t=>{
 const {archive,run}=fixture(t);
 archive(2,63,'late');
 assert.equal(run(1)[0].na_verkoop,'');
 archive(2,63,'after',{year:3});
 assert.equal(run(1)[0].na_verkoop,'');
 archive(2,63,'after',{action:'ok'});
 assert.equal(run(1)[0].na_verkoop,'');
});
