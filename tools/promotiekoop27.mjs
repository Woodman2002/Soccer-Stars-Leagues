// Two independent decisions on the original morning's contracts. No
// simulated result or artificially improved credit. Local V8 files only.
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src,mode='basis',only]=process.argv.slice(2);
const digest=data=>createHash('sha256').update(data).digest('hex');
const build=digest(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const euro=x=>x==null?null:Math.round(x*1000);
const {world_career:C,world_loans:L,world_finance:F,world_prices:P}=await engine();
const id='c73',original=L.tenant42;
for(const [start,day,target] of [[0,1,'p1xwvdro-7'],[22,22,'p18un9so-3']]){
 if(only&&day!==Number(only))continue;
 const path=src+'/before-3-'+start+'.v8.gz',raw=file(path),data=deserialize(unpack(raw));
 const {w}=data,t=w.teams[id];
 assert.equal(build===data.build,mode==='basis');
 assert.ok(w.day===start&&w.year===3&&w.seed===23901&&w.unemployed20);
 const describe=l=>({owner:l.owner,fee:euro(l.fee),option:euro(l.option),trigger:l.purchase42?.trigger,
  advance:euro(l.purchase42?.advance),deposit:euro(l.purchase42?.deposit),later:euro(l.purchase42?.later),share:l.share,due:euro(L.due42(l))});
 const initial=t.roster.filter(p=>p.loan).map(p=>({id:p.id,name:p.name,...describe(p.loan)}));
 const offers=[];
 L.tenant42=function(u,b,p,pact,terms,review){
  const result=original.apply(this,arguments);
  if(u!==w||b!==t||p.id!==target||u.day!==day)return result;
  const funding=F.commitment42(w,b,p,L.budget42(terms)),[end,next]=funding.rows;
  const risk=result.purchase49;
  if(risk){
   assert.equal(risk.chance,P.promotionView42(w,b));
   assert.equal(risk.due,L.due42(terms));
  }
  offers.push({name:p.name,...describe(terms),cash:euro(t.cash),score:result.score,approved:funding.ok,
   closing:euro(end.cash),opening:euro(next.dayOne44),conditional:euro(end.conditional),firstPayment:euro(next.instalments),
   risk,chance:P.promotionView42(w,b)});
  return result;
 };
 C.advance(w,{until:day,stop:false});
 assert.ok(w.day===day+1);
 const selected=t.roster.filter(p=>p.loan&&p.loan.start===day).map(p=>({name:p.name,id:p.id,...describe(p.loan)}));
 if(mode==='basis'){
  assert.equal(selected.length,1);
  assert.equal(selected[0].id,target);
  assert.equal(selected[0].trigger,'promotion');
  assert.ok(offers.length&&offers.some(x=>x.fee===selected[0].fee&&x.option===selected[0].option&&x.trigger===selected[0].trigger));
 }
 assert.ok(raw.equals(file(path)));
 console.log(JSON.stringify({source:data.build,build,day,club:t.name,initial,target,offers,selected,cash:euro(t.cash)}));
}
