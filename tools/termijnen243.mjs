// Uitstaande termijnen en beide clubrekeningen bij de tweede betaling
// voor Ngamaleu. Alleen de eerder opgeslagen 2.43-herhaling gebruiken.
import {deserialize} from 'node:v8';
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [source,archive=source+'/hervat.v8.gz']=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const raw=file(archive);
const {build,w,node}=deserialize(unpack(raw));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.equal(node,process.versions.node);
assert.deepEqual([w.year,w.day,w.seed,w.perHalf],[2,126,23901,20]);
const parties=['c95','c245'];
const relevant=(a,b)=>parties.includes(a)||parties.includes(b);
const blocks={},moves=[],signature=new Map(),table=new Map();
let year=1,day=0;
while(year<w.year||year===w.year&&day<w.day){
 const path='periode-'+year+'-'+day+'.jsonl.gz';
 const batch=unpack(file(source+'/'+path));
 blocks[path]=digest(batch);
 let last=false;
 for(const row of batch.toString().trimEnd().split('\n')){
  const tag=row.split(',',3)[2];
  if(!['"sign"','"opening"','"transactions"'].includes(tag))continue;
  const [season,when,event,...arg]=JSON.parse(row);
  if(event==='transactions'){
   moves.push(...arg[0].filter(x=>relevant(x[4],x[5])&&x[6]&&x[7]==='Transfer'));
   year=season;day=when;last=true;
  }else if(event==='opening'){
   for(const [club,name,,tier] of arg[2])table.set(season+club,{name,tier});
  }else if(relevant(arg[0],arg[2][0])){
   signature.set([season,when,arg[1],arg[0]].join('/'),arg[8]||{});
  }
 }
 assert.ok(last);
}
assert.deepEqual([year,day],[2,126]);
const accounts=Object.fromEntries(parties.map(id=>[id,{club:w.teams[id].name,
 prior:w.teams[id].ledger.term20,current:w.teams[id].flows.term20,year1:0,year2:0}]));
const commitments=[];
for(const [season,when,pid,name,seller,buyer,price] of moves){
 const x=signature.get([season,when,pid,buyer].join('/'));
 assert.ok(x,name);
 const part=x.split?Math.floor(price/2):0,extra=x.extra||0;
 if(!part&&!extra)continue;
 const old=table.get(season+buyer).tier;
 const next=table.get((season+1)+buyer)?.tier;
 const due=next==null?null:part+(next<old?extra:0);
 commitments.push({season,when,pid,name,seller,buyer,price,part,extra,old,next,due});
 for(const id of parties){
  const dir=buyer===id?1:seller===id?-1:0;
  accounts[id]['year'+season]+=dir*part;
  if(season===1)accounts[id].year2-=dir*due;
 }
}
for(const row of Object.values(accounts)){
 assert.equal(row.prior,row.year1);assert.equal(row.current,row.year2);
}
const item=commitments.filter(x=>x.pid==='p1foy32j-0');
assert.equal(item.length,1);assert.equal(item[0].due,617);
assert.ok(!w.globe20.bills.some(b=>b.name===item[0].name));
console.log(JSON.stringify({build,snapshot:digest(raw),units:'1000 EUR',blocks,accounts,commitments},null,2));
