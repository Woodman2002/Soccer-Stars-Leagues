import test from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,world_training:T,world_facilities:B}=await engine();
const sample=C.createWorld('c0',23901);
const close=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<1e-8,a+' tegenover '+b);
function job(days){
 const w=structuredClone(sample),t=w.teams.c0;
 w.day=30;
 t.roster=t.roster.slice(0,6);
 for(const p of t.roster){
  Object.assign(p,{fit:100,age:24,power:70,aim:70,stamina:70,mass:70,profile:'Allrounder'});
  delete p.injuredUntil;delete p.suspended20;delete p.health21;delete p.med12;
 }
 const p=t.roster.at(-1);
 w.fixtures=days.map((n,i)=>({id:'m'+i,day:w.day+n,h:t.id,a:'c1',type:'league'}));
 return {w,t,p};
}
function estimate({w,t,p},player=p,until){
 const spells=[];
 const r=R.minutes42(w,t,player,undefined,'now',undefined,until,undefined,{spells});
 const shares=spells.flatMap(x=>Array(x.count).fill(x.share));
 return {...r,shares};
}
test('De last van vandaag loopt af. Geen wijziging van de echte fitheid, wel een nieuwe verdeling per speeldag',()=>{
 const x=job([0,1,7,14]),{t,p}=x;
 p.fit=86;
 const old=structuredClone(t),{shares}=estimate(x);
 assert.equal(shares.length,4);
 assert.ok(shares[0]<shares[1]&&shares[1]<shares[2]);
 close(shares[2],5/6);close(shares[3],5/6);
 const all=t.roster.map(player=>estimate(x,player).shares);
 for(let i=0;i<4;i++)close(all.reduce((s,a)=>s+a[i],0),5);
 assert.deepEqual(t,old);
});
test('Een schorsing kost een wedstrijd maar verhindert herstel niet. Bij een blessure gaat de medische raming voor',()=>{
 const x=job([0,2,7,14]),{w,t,p}=x;
 p.fit=85;p.suspended20=w.day+2;
 const a=estimate(x);
 assert.equal(a.shares.length,3);close(a.shares[1],5/6);
 const report={...p,confidence:41,injuredUntil:w.day+7};
 const b=estimate(x,report);
 assert.equal(b.shares.length,2);
 assert.ok(b.shares[0]<a.shares[1]);
 close(b.shares[1],5/6);
 assert.equal(estimate(x,report,w.day+7).minutes,0);
 assert.equal(estimate(x,report,w.day+8).shares.length,1);
});
test('Een scout gebruikt alleen het gemelde profiel. Het verborgen hersteltempo en medische dossier lekken niet in een raming',()=>{
 const x=job([0,1,7]),{p,w,t}=x;
 const report={...p,fit:84,confidence:35};
 const actual=estimate(x,report);
 const privateRecord={...report,id:'andere-identiteit',health21:[w.year,w.day,0,0,0,90],life20:{inj:2400}};
 // Keep the roster identical. A changed identity alone would add a seventh candidate.
 t.roster.pop();
 const visible=estimate(x,report),invisible=estimate(x,privateRecord);
 assert.deepEqual(invisible.shares,visible.shares);
 assert.deepEqual(actual.shares,visible.shares);
 assert.ok(visible.shares[1]>visible.shares[0]);
 close(visible.shares[2],5/6);
});
test('De staf gebruikt eigen waarnemingen bij hetzelfde vooruitzicht. Herstel is een schatting zonder prestatiebonus',()=>{
 const x=job([1,2,7]),{w,t,p}=x;
 p.fit=82;p.life20.inj=0;
 const pace=2.12+.043*70+.055*B.effective(t,'training')+.076*B.effective(t,'medical');
 const empty=T.health21.read(w,p);
 close(T.health21.recoveryView49(t,p,empty)(2),2*pace);
 const a=estimate(x);
 p.health21=[w.year,w.day,0,0,0,45];
 const b=estimate(x);
 assert.ok(b.shares[0]<a.shares[0]&&b.shares[1]<a.shares[1]);
 close(b.shares[2],5/6);close(a.shares[2],5/6);
 assert.equal(p.fit,82);
});
test('De volgende jaargang begint zonder de oude wedstrijdvermoeidheid. Directe rangorde blijft op actuele fitheid berusten',()=>{
 const x=job([0]),{w,t,p}=x;
 for(const player of t.roster)player.contract=3;
 const fit=R.minutes42(w,t,p,undefined,'next');
 close(fit.share,5/6);
 p.fit=60;
 const now=estimate(x);
 const sameDay=R.allocation42(t,t.roster,0,R.plans14(w,t).rotation);
 close(now.share,sameDay.find(row=>row.p===p).share);
 assert.ok(now.share<fit.share);
 const rested=R.minutes42(w,t,p,undefined,'next');
 assert.ok(rested.games>0);
 close(rested.share,fit.share);
 assert.equal(p.fit,60);
});
