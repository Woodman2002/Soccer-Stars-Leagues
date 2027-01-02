// Lees uitsluitend de werkelijke boekingen op drie bewaarde ochtenden.
import assert from 'node:assert/strict';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {readFileSync as file,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
const [src,out]=process.argv.slice(2);
assert.ok(src&&out,'BRON UIT');
const hash=x=>createHash('sha256').update(x).digest('hex');
const worker='99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510';
const lender='c19',renter='c269',buyer='c26',loan='p1v6380s-4',sale='p7h1ksx-6';
const days=[];
for(const day of [17,27,164]){
 const path=src+'/before-6-'+day+'.v8.gz',raw=file(path),{w,build}=deserialize(gunzipSync(raw));
 assert.deepEqual([build,w.seed,w.year,w.day],[worker,23901,6,day]);
 const clubs=[lender,renter,buyer].map(id=>{
  const t=w.teams[id];
  const players=t.roster.filter(p=>[loan,sale].includes(p.id)).map(p=>{
   const contract={id:p.id,name:p.name,weekly:p.week17,years:p.contract};
   if(p.loan){
    const l=p.loan;
    contract.loan={owner:l.owner,start:l.start,end:l.end42,share:l.share,fee:l.fee,option:l.option,
     rights:l.pact27.rights,refund:l.pact27.refund42,penalty:l.pact27.penalty42??0};
   }
   if(p.id===loan&&day===164)contract.return=p.life20.events.findLast(e=>e.includes('Terug na huur'));
   return contract;
  });
  return {id,name:t.name,cash:t.cash,sales:t.flows.sales||0,signings:t.flows.signings||0,
   terms:t.flows.term20||0,players};
 });
 const history=w.deals.filter(x=>[loan,sale].includes(x.id));
 days.push({day,clubs,history,hash:hash(raw)});
 assert.equal(hash(file(path)),hash(raw));
 const [a,b,c]=clubs;
 assert.deepEqual([a.sales,b.signings,c.signings],[day<26?81:84,81,day<26?0:3]);
 assert.ok(a.sales===b.signings+c.signings);
 assert.deepEqual([a.terms,b.terms,c.terms],[0,0,0]);
 assert.equal((day===164?a:b).players[0].id,loan);
 assert.equal((day<26?a:c).players[0].id,sale);
 console.log(day,a.sales,b.signings,c.signings,JSON.stringify(a.players[0]?.return));
}
mkdirSync(out,{recursive:true});
writeFileSync(out+'/verkoophuur.json.gz',gzipSync(JSON.stringify({worker,days})));
