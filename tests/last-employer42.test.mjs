import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,talent29:T}=await engine();

test('Vrije spelers zijn te scouten in het laatste werkland, met behoud van nationaliteit en vrije status',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,s=B.employer42(w,'extBRA');
 const [away,local,unknown]=w.free;
 // The three candidates have the same nationality but different work histories.
 w.free=[away,local,unknown];
 for(const p of w.free){p.nat='FRA';delete p.prior20}
 away.prior20={club:s.id,year:0,wage:3};
 local.prior20={club:t.id,year:0,wage:2};
 const list=filter=>T.filter(w,t,{status:'Vrij',...filter}).map(x=>x.p.id).sort();
 assert.deepEqual(list({nat:'FRA'}),w.free.map(p=>p.id).sort());
 assert.deepEqual(list({country:s.country,nat:'FRA'}),[away.id]);
 assert.deepEqual(list({country:s.country,nat:'BRA'}),[]);
 assert.deepEqual(list({region:'local'}),[local.id]);
 assert.deepEqual(list({region:'away'}),[away.id]);
 assert.deepEqual(list({country:t.country}),[local.id]);
 assert.deepEqual(list({country:s.country,div:String(s.division)}),[]);
 assert.equal(T.sourceOf(w,away.id).t,null);
 assert.equal(T.inspect(w,t,null,away,{country:s.country}).club,null);
 assert.equal(T.longWatch(w,t,away,null).owner,'free');
 // A genuine new employer takes precedence over any stale reference.
 const employed=s.roster.find(p=>!p.young42);
 employed.prior20={club:t.id,year:0,wage:4};
 assert.equal(T.inspect(w,t,s,employed,{country:s.country}).club,s);
 assert.equal(T.inspect(w,t,s,employed,{country:t.country}),undefined);
});
