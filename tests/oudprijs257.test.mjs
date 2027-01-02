import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_recruitment:R,world_prices:P}=await engine();

test('Eerdere huur geeft geen toegang tot de verkoopprijs voor een andere gegadigde',()=>{
 const p={id:'pusmcls-0',name:'Nuno Barbosa',age:21,nat:'POR',contract:3,life20:{years:[],events:[],min:1350}};
 const team=(id,country)=>({id,country,roster:[],facilities:{scouting:0}});
 const t=team('c19','Nederland'),s=team('c255','Portugal'),z=team('c0','Nederland');
 s.roster.push(p);
 const w={seed:23901,year:5,day:17,teams:{c19:t,c255:s,c0:z},club:z.id,unemployed20:true,
  owner21:{active:s.id},offers:[],watchlist:[],saleListings:{[p.id]:{owner:s.id,season:5,ask:44,target49:z.id}}};
 assert.equal(P.publicAsk42(w,s,p,t),undefined);
 assert.equal(R.known42(w,t,p,s),false);
 p.life20.events.push([4,0,'Huur',t.id,0,s.id]);
 assert.equal(R.known42(w,t,p,s),true);
 assert.equal(P.publicAsk42(w,s,p,t),undefined);
 assert.equal(P.publicAsk42(w,s,p,z),44);
});
