// Uitpakken zonder de spelobjecten te laden. Node 24.22.3 op Linux.
import {createReadStream,readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {createHash} from 'node:crypto';
import {createZstdDecompress,constants,gzipSync} from 'node:zlib';
import {compose} from 'node:stream';
import assert from 'node:assert/strict';
const [source,output]=process.argv.slice(2);
if(!source||!output)throw new Error('Gebruik node herstelpunten45.mjs S1.json --check of geef als laatste argument de doelmap.');
const sha=data=>createHash('sha256').update(data).digest('hex');
const dir=dirname(resolve(source)),info=JSON.parse(readFileSync(source,'utf8'));
const {year,items}=info;
assert(Number.isInteger(year)&&year>0&&year<=10);
const expected=[...Array.from({length:27},(_,i)=>i),...Array.from({length:21},(_,i)=>28+i*7),86,164,172,'172-close'];
assert.equal(expected.length,52);
const all=expected.map(d=>'before-'+year+'-'+d+'.v8.gz');
const names=items.map(x=>x.file);
if(info.stopped===true){
 assert(names.length>0&&new Set(names).size===names.length&&names.every(s=>all.includes(s)));
}else assert.deepEqual(names.sort(),all.sort());
if(output!=='--check')mkdirSync(output,{recursive:true});
const zstd=createZstdDecompress({params:{[constants.ZSTD_d_windowLogMax]:28}});
const stream=compose(createReadStream(join(dir,'S'+year+'.v8.zst')),zstd);
let index=0,used=0,data;
for await(const chunk of stream){
 let i=0;
 while(i<chunk.length){
  const item=items[index];
  assert(item&&Number.isSafeInteger(item.size)&&item.size>0&&item.size<512*1024*1024);
  if(!data)data=Buffer.allocUnsafe(item.size);
  const bytes=chunk.copy(data,used,i);
  i+=bytes;used+=bytes;
  if(used===item.size){
   assert.equal(sha(data),item.raw,item.file);
   const archive=gzipSync(data,{level:1});
   assert.equal(sha(archive),item.gzip,'Gebruik voor exacte gzip-uitvoer de opgegeven Node-versie en het opgegeven platform.');
   if(output!=='--check'){
    const path=join(output,item.file);
    if(existsSync(path))assert.equal(sha(readFileSync(path)),item.gzip,'Afwijkend bestaand bestand blijft behouden. '+item.file);
    else writeFileSync(path,archive,{flag:'wx'});
   }
   index++;data=null;used=0;
  }
 }
}
assert.equal(index,items.length);
assert.equal(used,0);
console.log('Seizoen',year,'·',index,'herstelpunten gecontroleerd voor en na gzip ·',process.version,process.platform);
