import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import {bankruptcy,summer} from './voorcontractpad.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/career.js',source=>{
 const marker='return {database,careerId,';
 assert.equal(source.split(marker).length,2);
 return source.replace(marker,'return {validBackupWorld,database,careerId,');
});
const {world_market:M,world_competitions:K,world_international:I,world_loans:L,world_abroad:B}=await engine();
const id='p1t52ekv-1', terms={role:7,weekly:.8,sign:3,years:1};
const past=(p,key)=>p.life20.events.filter(e=>e[2]===key);

async function restore(w){
 const file=await S.backupFile({format:'ssl-backup-1',w});
 const data=await S.readBackupFile(file);
 assert.ok(S.validBackupWorld(data,'ssl-michiels49'),[w.year,w.day]);
 return data.w;
}
function open(w){
 const buyer=w.teams.c32,old=w.teams.c230;
 const rows=[...w.free,...Object.values(w.teams).flatMap(t=>t.roster)].filter(p=>p.id===id);
 assert.equal(rows.length,1);
 const [p]=rows;
 assert.deepEqual([p.name,buyer.name,old.name],['Ilias Michiels','MVV Maastricht','Virton']);
 return {p,buyer,old};
}

async function audit(w){
 let {p,buyer,old}=open(w);
 assert.deepEqual([p.contract,buyer.division],[1,4]);
 buyer.cash=500;
 w.day=86;
 assert.match(M.preBid42(w,buyer,old,p,terms).reason,/sportieve/);
 assert.equal(buyer.cash,500);
 // De vergelijkingsgroep uit het dossier. Maak de competitie opnieuw
 // zodat bij import ook de indeling echt met de loting overeenkomt.
 w.teams[K.division(w,buyer.country,3).at(-1)].division=4;
 buyer.division=3;
 K.setupSeason(w);I.setupInternational(w,true);
 w.day=86;
 const places=L.availablePlaces(w,buyer),fees=buyer.flows.fees||0;
 const reply=M.preBid42(w,buyer,old,p,terms);
 assert.deepEqual([reply.reason,reply.due,buyer.cash],['',87,500]);
 w.day=reply.due;
 M.resolvePre42(w);
 const x=M.agreement14(w,p);
 assert.deepEqual([x.day,x.from,x.to,x.weekly,x.years,x.signing],[87,old.id,buyer.id,.8,1,3]);
 for(const day of [87,105]){
  w=await restore(w);
  ({p,buyer,old}=open(w));
  assert.equal(w.day,day);
  assert.deepEqual(M.agreement14(w,p),JSON.parse(JSON.stringify(x)));
  assert.equal(w.free.includes(p),day===105);
  assert.equal(old.roster.includes(p),day===87);
  assert.equal(buyer.cash,497);
  assert.equal(buyer.flows.fees-fees,3);
  assert.equal(L.availablePlaces(w,buyer),places-1);
  assert.equal(M.summers42(w,buyer).weekly,.8);
  assert.equal(past(p,'Voorcontract').length,1);
  if(day===87)bankruptcy(w,old);
 }
 assert.deepEqual(past(p,'Voorcontract blijft geldig'),[[1,105,'Voorcontract blijft geldig',buyer.id,0,'Faillissement oude werkgever']]);
 assert.equal(B.signFree42(w,B.employer42(w,'extESP'),p,{years:3,weekly:3,fee:10}),false);
 summer(w);
 const cash=buyer.cash;
 assert.ok(buyer.roster.includes(p)&&!w.free.includes(p)&&!old.roster.includes(p));
 const record=buyer.flows.fees||0;
 M.arrivePre42(w);
 assert.equal(buyer.cash,cash);
 assert.equal(buyer.flows.fees||0,record);
 assert.equal(buyer.roster.includes(p),true);
 assert.equal(M.agreement14(w,p),null);
 assert.equal(M.summers42(w,buyer).weekly,0);
 assert.equal(p.week17,.8);
 assert.equal(p.contract,1);
 assert.equal(past(p,'Voorcontract uitgevoerd').length,1);
 assert.equal(past(p,'Voorcontract vervallen').length,0);
 assert.equal(past(p,'Transfervrij').length,1);
 const transfers=w.globe20.transfers.filter(r=>r[2]===id);
 assert.deepEqual(transfers.map(r=>r.slice(0,8)),[[2,0,id,p.name,'free',buyer.id,0,'Transfervrij']]);
}

test('12-38 · Michiels blijft na twee back-ups en het wegvallen van Virton gebonden. MVV betaalt één keer.',async()=>{
 await audit(oudeBeginstand(23901));
});

// De normale proef gebruikt de bewaarde opening van 2.46.1. Indien de
// vroegere spelmotor aanwezig is kan ook MVV zelf de trainersclub zijn.
if(process.env.SSL243_SITE)test('12-38 · De opening 2.43 met de trainer bij MVV doorloopt dezelfde controle',async()=>{
 const saved=process.env.SSL_SITE;
 const source=process.env.SSL243_SITE;
 const hash=createHash('sha256').update(readFileSync(source+'/world/game-worker.js')).digest('hex');
 assert.equal(hash,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
 let old;
 try{
  process.env.SSL_SITE=source;
  old=await engine();
 }finally{
  if(saved==null)delete process.env.SSL_SITE;else process.env.SSL_SITE=saved;
 }
 const world=old.world_career.createWorld('c32',23901);
 assert.equal(world.club,'c32');
 await audit(world);
});
