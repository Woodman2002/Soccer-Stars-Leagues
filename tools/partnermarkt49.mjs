// Meet een gewone zomer zonder ingrepen in de selectie, bedragen of besluiten.
// De controle laat alleen de namen van partnerclubs weg uit de bestaande zoekronde.
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_market:M,world_deals:D,world_emergency:E}=await engine();
const P=M.partners49,original=P.tip;
const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const seed=Number(process.argv[2]||23901),tips=process.argv[3]!=='zonder';
const [root,states,y]=process.argv.slice(4),year=Number(y||1);
const w=root?deserialize(gunzipSync(readFileSync(root+'/before-'+year+'-0.v8.gz'))).w:C.createWorld(null,seed);
if(root){
 assert.deepEqual([w.seed,w.year,w.day,w.prepared],[seed,year,0,-1]);
 w.partners49=JSON.parse(readFileSync(states+'/'+year+'.json','utf8'));
}
const initial=w.globe20.transfers?.length||0;
w.exact=true;w.perHalf=20;
assert(w.unemployed20&&!w.owner21?.active&&!w.coach);
const clubs=Object.values(w.teams);
assert.equal(clubs.length,272);
const partner=(t,u)=>w.partners49?.pairs?.[[t,u].sort().join('/')];
const names=new Set();
let count=0,calls=0;
P.tip=function(world,buyer,offers,seen){
 calls++;
 if(!tips)return;
 const x=original(world,buyer,offers,seen);
 if(x){
  assert(offers.includes(x)&&!seen.has(x.p.id));
  assert(partner(x.t.id,buyer.id)?.until>=w.year);
  names.add([buyer.id,x.p.id].join('/'));count++;
 }
 return x;
};
function record(){
 const tx=w.globe20.transfers||[];
 assert(tx.length>=initial);
 const clubMoves=tx.slice(0,tx.length-initial),loans=clubMoves.filter(m=>m[7]==='Huur');
 assert(clubMoves.every(m=>m[0]===w.year));
 const outside=loans.filter(m=>!w.teams[m[5]]).length;
 const active=Object.values(w.partners49?.pairs||{}).filter(x=>x.until>=w.year);
 const roster=new Set(),small=[],rented=[],loanCount=[],high=[];
 for(const t of clubs){
  assert(!D.controls42(w,t.id));
  const players=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
  const ready=players.filter(p=>E.playable(w,t,p)).length;
  if(ready<7)small.push([t.name,ready]);
  for(const p of players){
   assert(!roster.has(p.id));
   roster.add(p.id);
   if(p.loan)rented.push(p);
  }
  const borrowed=players.filter(p=>p.loan).length;
  loanCount.push(borrowed);
  if(borrowed>=4)high.push([t.name,borrowed,players.length,players.filter(p=>p.loan&&partner(p.loan.owner,t.id)?.until>=year).length]);
 }
 const signed=loans.filter(m=>names.has([m[5],m[2]].join('/')));
 console.log(JSON.stringify({build,seed,year,tips,day:w.day,active:active.length,calls,count,names:names.size,
  moves:clubMoves.length,loans:loans.length,partnerLoans:loans.filter(m=>partner(m[4],m[5])?.until>=w.year).length,
  signed:signed.length,rented:rented.length,outside,high,borrowers:loanCount.filter(n=>n>0).length,
  max:Math.max(...loanCount),small}));
}
record();
for(const until of [0,6,16,17,26]){
 C.advance(w,{until,stop:false});
 assert.equal(w.day,until+1);
 record();
}
