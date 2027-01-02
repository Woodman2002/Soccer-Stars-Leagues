// Meet op de laatste avond vóór het tekenen van de jaarboeken.
// Alleen vertrouwde lokale opnamen inlezen met hun oorspronkelijke spelversie.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src,site,dir,start,end]=process.argv.slice(2);
assert.ok(src&&site&&dir&&+start>0&&+end>=+start,'ARCHIEF SITE UIT BEGIN EINDE');
process.env.SSL_SITE=site;
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const {world_finance:F}=await engine();
const euro=x=>Math.round((x||0)*1000);
for(let y=+start;y<=+end;y++){
 const file='before-'+y+'-172-close.v8.gz',raw=read(src+'/'+file),rec=deserialize(unpack(raw));
 const {w}=rec;
 assert.deepEqual([rec.build,rec.roundBuild,w.seed,w.exact,w.perHalf,w.year,w.day],[build,round,23901,true,20,y,172]);
 const checked=[];
 for(const t of Object.values(w.teams)){
  const s=t.commerce9||{},desk=t.sponsor42||{},m=t.media44||{};
  const active=s.year===y;
  const sponsor=active&&s.deal>0?euro(s.partner==='publiek'?s.deal*(.54+.62*(s.seats?s.total/s.seats:0)):s.deal+(s.earned42||0)):0;
  // Neem de bekende tv-markt en commerciële positie van vandaag.
  // Een andere klasse is een losse berekening bij dezelfde club.
  const rights=[0,1,2,3,4].map(division=>euro(F.settlement(w,t,{division}).grossRights44));
  const pct=m.status==='signed'&&m.year+1===y?m.pct:0;
  const gross=rights[t.division];
  const ceded=Math.round(gross*pct/100);
  checked.push({id:t.id,level:1+t.division,name:t.name,registered:!t.pending22,withdrawn:t.withdrawn22===y,
   goal:t.objective45,ambition:t.board20.ambition,chair:t.board20.name,outlook:t.outlook42,
   sponsorYear:s.year,company:desk.signed?.name,stamp:desk.year,day:desk.signed?.day,
   deal:euro(s.deal),partner:s.partner,earned:euro(s.earned42),total:s.total,seats:s.seats,sponsor,already:euro(t.flows?.sponsor20),
   advanceYear:m.year,contract:m.status,advance:euro(m.advance),quoted:m.pct,pct,ceded,gross,net:gross-ceded,rights});
 }
 save(dir+'/slot-'+y+'.json',JSON.stringify({year:y,seed:w.seed,build,round,file,sha:hash(raw),checked}));
 console.log(y,checked.length);
}
