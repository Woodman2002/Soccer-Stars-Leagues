import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {engine} from './bundle.mjs';
import {marketTrends} from '../tools/market-trends.mjs';

const {world_career:C,world_jobs:jobs,core_players:players}=await engine();
const api={players,jobs};
function folder(t){
  const dir=mkdtempSync('dist/market-');
  t.after(()=>rmSync(dir,{recursive:true}));
  return dir;
}
const read=(dir,year,stage)=>JSON.parse(gunzipSync(readFileSync(dir+'/season-'+year+'-market-'+stage+'.json.gz')));

test('Marktmeting gebruikt jaarlonen en echte referenties zonder de wereld te wijzigen',t=>{
  const dir=folder(t),w=C.createWorld('c0',24156),b=w.globe20.coaches[0],p=w.free[0];
  const player=w.teams.c0.roster[0];
  b.lastPay41=325;
  w.labour11=[];w.labour11[players.overall(p)]=2;
  const pristine=structuredClone(w);
  const result=marketTrends(w,api,dir,'study','opening');
  const report=read(dir,1,'opening');
  assert.deepEqual(result,report.summary);
  assert.equal(result.players.free.n,w.free.length);
  assert.equal(result.players.free.pay.n,0);
  assert.equal(result.players.working.n,Object.values(w.teams).reduce((s,c)=>s+c.roster.length,0));
  assert.equal(result.coaches.club.n,Object.keys(w.teams).length-1);
  assert.equal(result.coaches.working.n,result.coaches.club.n+result.coaches.national.n);
  assert.equal(result.coaches.free.n,w.globe20.coaches.length);
  assert.equal(result.coaches.changes,null);
  assert.equal(report.rows.players.find(r=>r.id===p.id).reference,104);
  assert.equal(report.rows.players.find(r=>r.id===player.id).pay,Math.round(52000*players.wage(player))/1000);
  const coach=report.rows.coaches.find(r=>r.id===b.id);
  assert.equal(coach.lastPay,325);
  assert.equal(coach.reference,Math.round(1000*jobs.expectations(pristine,null,pristine.globe20.coaches[0]).pay)/1000);
  assert.deepEqual(w,pristine);
});

test('Venster, herstart en jaarwisseling scheiden doorlopend vrije mensen van terugkeerders en uitstromers',t=>{
  const dir=folder(t),w=C.createWorld('c0',24182);
  marketTrends(w,api,dir,'study','opening');
  const club=w.teams.c1,old=club.roster.pop(),hired=w.free.pop();
  club.roster.push(hired);
  old.prior20={club:club.id,year:1,wage:5};old.free20=1;
  old.life20={events:[[1,17,'Faillissement',club.id]]};w.free.push(old);
  w.day=28;
  const window=marketTrends(w,api,dir,'study','after-window');
  assert.equal(window.players.changes.counts.freeToWorking,1);
  assert.equal(window.players.changes.counts.workingToFree,1);
  const released=read(dir,1,'after-window').rows.players.find(r=>r.id===old.id);
  assert.equal(released.waiting,Math.round(11000/172)/1000);
  assert.equal(released.lastPay,260);
  w.year=2;w.day=0;
  const [a,b]=w.globe20.coaches;
  a.rating++;a.craft32.finance++;
  b.rating++;w.hall32.spells.push({id:b.id,start:20,end:21});
  w.globe20.coaches.pop();
  const pristine=structuredClone(w);
  const next=marketTrends(w,api,dir,'study','opening');
  assert.equal(next.players.changes.counts.freeToWorking,1);
  assert.equal(next.coaches.changes.counts.leftFree,1);
  assert.equal(next.coaches.changes.counts.freeAgain,1);
  assert.deepEqual(next.coaches.changes.continuousFree.skillsChanged,{finance:1});
  assert.equal(next.coaches.changes.continuousFree.up,1);
  assert.deepEqual(marketTrends(w,api,dir,'study','opening'),next);
  assert.deepEqual(w,pristine);
  assert.equal(marketTrends(w,api,dir,'other','opening').players.changes,null);
});
