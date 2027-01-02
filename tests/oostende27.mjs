// Fixed decision points for the waiting-club study. Run the payroll and
// the two real waiting games. Other countries use their existing order.
import {engine} from './bundle.mjs';
import assert from 'node:assert/strict';
export const {data_clubs:Clubs,world_career:C,world_deals:D,world_market:M,world_licence:V,
 world_competitions:K,world_recruitment:R,world_finance:F,world_facilities:G,core_random:B}=await engine();
export const id='c236';
export const eur=x=>Math.round((x||0)*1000);
export const games=(w,t)=>w.fixtures.filter(f=>f.h===t.id||f.a===t.id);
export function market(w){
 R.recruitBetweenSeasons(w,B.random(B.hash(w.seed+'/'+w.year+'/'+w.day+'/transfers')),true);
}
export function regular(w,day){
 w.day=day;D.day20(w);
 for(let i=1;i<=52;i++)if(D.payDay11(w,i)===day){
  F.month11(w,i/52);D.payroll21(w,i/52);break;
 }
}
export function register(w){
 assert.equal(w.day,17);
 K.registration22(w);w.registered42=w.year;
}
export function renewOthers(w){
 for(const t of Object.values(w.teams))if(t.country===w.teams[id].country&&t.id!==id)M.finalReview42(w,t);
}
export function champion(w=C.createWorld(id,23901)){
 const t=w.teams[id];
 for(let d=1;d<=172;d++){
  regular(w,d);
  if(d===1)C.academy14.open(w);
  if(d===17)register(w);
  for(const f of w.fixtures.filter(f=>f.day===d&&f.type==='wait'&&f.code===t.country))C.simulateFixture(w,f);
 }
 const series=games(w,t).filter(f=>f.type==='wait');
 assert.equal(series.length,2);
 assert.ok(series.every(f=>f.sc&&!f.forfeit14));
 assert.equal(K.waitOrder21(w,t.country)[0],id);
 renewOthers(w);
 return w;
}
export function close(w){
 w.day=172;w.finished=true;w.fixtures=w.fixtures.filter(f=>f.sc);
 for(const c of Object.keys(K.initialCo)){
  w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
  if(c===w.teams[id].country)w.pyramid[c][4]=K.waitOrder21(w,c);
  w.winners[c]=w.pyramid[c][0][0];
 }
 assert.ok(C.newSeason(w));
}
export function handover(w){
 const a=w.teams[id];
 const balance=F.budgetForecast(w,a).closing;
 const first=R.registration43(w,a);
 // Only the decision maker changes. Keep the manager's pay and terms
 // on the club's own contract before passing the desk to the AI.
 a.boss20.deal21=structuredClone(w.private21.contract);
 w.unemployed20={year:w.year};
 assert.equal(D.controls42(w,a),false);
 assert.equal(F.budgetForecast(w,a).closing,balance);
 const second=R.registration43(w,a);
 assert.deepEqual([second.year,second.missing,second.available],[first.year,first.missing,first.available]);
}
export function extend(w){
 const t=w.teams[id],p=t.roster.find(p=>p.name==='Junior Bamba');
 assert.equal(p?.contract,1);
 const q=M.renewalTerms(w,p.id,3);
 assert.ok(q.accept&&q.affordable);
 const opening=t.cash;
 assert.equal(M.renew(w,p.id,3,undefined,.001),false);
 assert.equal(p.contract,1);assert.equal(t.cash,opening);
 assert.ok(M.renew(w,p.id,3));
 assert.equal(p.contract,3);assert.equal(p.week17,q.offer);
 assert.equal(eur(opening-t.cash),eur(q.fee));
 return {speler:p.name,weekloon:eur(q.offer),tekengeld:eur(q.fee)};
}
