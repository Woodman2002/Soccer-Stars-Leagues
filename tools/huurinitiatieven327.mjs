// Meet de gesprekken vóórdat de club de uitslag weet, zonder de keuzes te veranderen.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as file} from 'node:fs';
const {world_career:C}=await engine(undefined,undefined,s=>{
 const call='const bid=discuss(buyer,depth,need,dossier,options,promotion);';
 assert.equal(s.split(call).length,2);
 return s.replace(call,call+'if(options?.recall49)globalThis.call327(w,buyer,dossier,!!bid,index.get(dossier.p.id)?.listed);');
});
const seed=Number(process.argv[2]||23901),seen=new Set(),w=C.createWorld(null,seed);
w.exact=true;w.perHalf=20;
const build=createHash('sha256').update(file(process.env.SSL_SITE+'/world/game-worker.js')).digest('hex');
const rows=[];
globalThis.call327=(state,buyer,{p,t},ok,listed)=>{
 assert.equal(state,w);
 const key=buyer.id+'/'+t.id+'/'+p.id;
 rows.push([w.day,buyer.id,t.id,p.id,+listed,+ok,+seen.has(key)]);
 seen.add(key);
};
for(const until of [0,6,16,17,26]){
 C.advance(w,{until,stop:false});
 assert.equal(w.day,until+1);
}
const clubs=Object.values(w.teams);
const loans=clubs.flatMap(t=>t.roster.filter(p=>p.loan).map(p=>[p.loan.start,t.id,p.loan.owner,p.id]));
const sizes=clubs.map(t=>[t.id,t.roster.filter(p=>p.contract>0&&p.coverSlot==null).length,t.roster.filter(p=>p.loan).length]);
console.log(JSON.stringify({seed,build,rows,loans,sizes}));
