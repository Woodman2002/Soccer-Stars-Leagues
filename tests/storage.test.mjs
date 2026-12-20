import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync,gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const name='⚽ Héctor Łukasz\nZoë "U21" \t'+'⭐'.repeat(40);
const history=Array.from({length:8},(_,i)=>({year:8-i,name}));
const retired=Array.from({length:2001},(_,i)=>[i,name,JSON.stringify({name,year:i})]);
const archive={history,retired,awards:[name],yearly:[],archivedDeals:[[1,'a','b']]};
const w={history,retired:2001,free:[],fixtures:[{h:'a',a:'b'}],
  globe20:{retired,awards:archive.awards,yearly:[],transfers:archive.archivedDeals}};
const backup={format:'ssl-backup-1',w,match:{name}};

test('oud JSON en gzip, ook handmatig ingesprongen met witregels en tabs',async()=>{
  for(const json of [JSON.stringify(backup),'\t  \t \t\n'+JSON.stringify(backup,null,2)]){
    for(const input of [json,gzipSync(json)])assert.deepEqual(await S.readBackupFile(new Blob([input])),backup);
  }
});

test('lang seizoenarchief en back-up blijven leesbaar als JSON en behouden alle groepen',async()=>{
  for(const source of [archive,backup]){
    const file=await S.backupFile(source);
    assert.equal(file.type,'application/gzip');
    const decoded=JSON.parse(gunzipSync(new Uint8Array(await file.arrayBuffer())).toString('utf8'));
    for(const k of Object.keys(source))assert.deepEqual(decoded[k],source[k]);
    assert.deepEqual(await S.readBackupFile(file),source);
    await assert.rejects(S.readBackupFile(file.slice(0,-4)));
  }
});

test('zonder gzip, met gebroken UTF-8-pakketgrenzen en afgekapt bestand',async()=>{
  const compression=globalThis.CompressionStream,decompression=globalThis.DecompressionStream;
  try{
    globalThis.CompressionStream=globalThis.DecompressionStream=undefined;
    const source={...archive,retired:[[1,name]]};
    const file=await S.backupFile(source);
    assert.equal(file.type,'application/json');
    const bytes=new Uint8Array(await file.arrayBuffer());
    const pieces={size:bytes.length,slice:(i,j)=>file.slice(i,j),stream:()=>new ReadableStream({
      start(c){for(const b of bytes)c.enqueue(Uint8Array.of(b));c.close()}
    })};
    assert.deepEqual(await S.readBackupFile(pieces),source);
    await assert.rejects(S.readBackupFile(file.slice(0,-1)));
    await assert.rejects(S.readBackupFile(new Blob([gzipSync(JSON.stringify(backup))])),/Pak het/);
  }finally{
    globalThis.CompressionStream=compression;
    globalThis.DecompressionStream=decompression;
  }
});
