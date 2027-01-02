import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync as zip} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [site,label,seed,folder,archive]=process.argv.slice(2);
assert.ok(site&&label&&seed&&folder);
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
process.env.SSL_SITE=site;
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/desk.js');
const {world_career:C,world_market:M,world_deals:D,world_recruitment:R}=await engine();
const data=archive&&deserialize(unpack(read(archive+'/before-'+seed+'.v8.gz')));
if(data)assert.equal(data.build,hash(read(archive+'/../site/world/game-worker.js')));
const w=data?data.w:C.createWorld('c0',+seed),initial=hash(JSON.stringify(w));
if(data)assert.equal(seed,w.year+'-'+w.day);
const money=n=>Math.round((n||0)*1000);
const proposal=q=>q&&({weekly:money(q.weekly),fee:money(q.fee),years:q.years,role:q.role,appearance:money(q.options20?.appearance),goal:money(q.options20?.goal28)});
const rows=[],signed=[],keys=new WeakMap();
let considered=0,comparisons=0;
const decide=R.strategy42,hold=M.hold28,sign=D.sign17;
R.strategy42=function(w,t,p,need,sport,offer){
 const grade=decide.apply(this,arguments);
 if(grade.score>0&&(offer.deal.options20?.appearance||offer.deal.options20?.goal28))considered++;
 if(grade.comparison49>0){comparisons++;keys.set(offer.deal,grade.comparison49)}
 return grade;
};
M.hold28=function(w,t,b){
 const held=hold.apply(this,arguments);
 const original=proposal(b.premium49);
 rows.push({day:w.day,club:t.id,name:t.name,id:b.p.id,player:b.p.name,fee:money(b.fee),held,submitted:proposal(b.deal),original,comparison:keys.get(b.premium49||b.deal)});
 return held;
};
D.sign17=function(p,t,w,deal){
 const result=sign.apply(this,arguments);
 signed.push({day:w.day,club:t.id,name:t.name,id:p.id,player:p.name,submitted:proposal(deal),paid:money(p.week17),appearance:money(p.terms20?.appearance),goal:money(p.terms20?.goal28)});
 return result;
};
const days=+(process.env.SSL_DAYS||1);
for(let i=0;i<days;i++){
 const today=w.day;
 C.advance(w,{until:today,stop:false});
 assert.equal(w.day,today+1);
}
assert.ok(S.validWorld(w)&&S.validWorld(JSON.parse(JSON.stringify(w))));
assert.ok(!JSON.stringify(w).includes('"premium49":'));
const final=hash(JSON.stringify(w));
console.log(label,seed,considered,comparisons,rows.length,signed.length,rows.filter(x=>x.original).length,final);
write(folder+'/'+label+'-'+seed+'.json.gz',zip(JSON.stringify({build,seed,initial,source:data?.build,final,days,considered,comparisons,rows,signed})));
