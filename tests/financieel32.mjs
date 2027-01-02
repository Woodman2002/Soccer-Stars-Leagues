import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
export const {world_career:C,world_market:M,world_deals:D,world_coach_finance:I,world_licence:V,world_finance:F}=await engine();

export function media(){
 // A real country fund and the original payroll and asset values of the
 // historical test career in media44.py give this particular proposal.
 const w=oudeBeginstand(23901,'c220'),t=w.teams[w.club],r=w.teams.c4;
 for(const [club,pct] of [[t,100],[r,10]]){
  const bid=D.shareQuote22(w,club,pct).ask;
  assert.ok(D.payPrivate21(w,bid,'Salaris','c1'));
  D.tradeOwner21(w,club,pct,bid);
  assert.equal(w.owner21.portfolio[club.id]?.pct,pct);
  if(club===r)assert.ok(I.allot42(w,r,bid));
 }
 w.day=2;
 F.mediaDay44(w);
 const a=t.media44,n=w.news.find(n=>n.msg.includes('Bod op mediarechten'));
 assert.ok(a?.status==='held'&&n?.office32===t.id);
 return {w,t,a,n};
}

export function recovery(){
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 w.day=21;t.watch11={level:6,ban:true,action:'ban',started:7,deadline:35};
 const msg=V.recheck44(w,t);
 assert.ok(msg);
 const item=w.decisions11.at(-1);
 assert.equal(item.action,'clear');
 return {w,t,msg,item};
}
