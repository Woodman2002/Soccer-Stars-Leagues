// A loan can turn into a sale against the buyer's wishes. Assess the
// event, not the enthusiasm for exercising a voluntary option. The two
// offices share the published calendar, not each other's player reports.
function appearanceChance49(w,t,report,games){
 if(!Number.isSafeInteger(games)||games<1)return 0;
 const spells=[];
 modWorldRecruitment.minutes42(w,t,report,undefined,'now',undefined,undefined,0,{spells});
 if(games>spells.reduce((n,x)=>n+x.count,0))return 0;
 // The wage forecast values an appearance at 80% of a full match.
 // Reserves can come on as substitutes. As their minutes approach 90,
 // the remaining scope for additional appearances disappears.
 const exact=new Float64Array(games);
 exact[0]=1;
 let reached=0;
 for(const {count,share} of spells){
  const chance=clamp27(share/(.8+.2*share));
  for(let i=0;i<count;i++){
   reached+=exact[games-1]*chance;
   for(let j=games-1;j>0;j--)exact[j]+=chance*(exact[j-1]-exact[j]);
   exact[0]*=1-chance;
  }
 }
 return clamp27(reached);
}
// Estimate only the places that can activate the contract. Weight a
// place by public sporting reputation and points already on the board.
// The scale is the same eight-point difference used by promotionView42.
// A title is one place. For Europe the last place goes to the cup winner
// unless already qualified. A lower-division club can win the cup too.
function placingChance49(w,t,europe){
 const K=modWorldCompetitions,c=t.country,d=t.division;
 if(europe&&w.nextEntries41)return Number(w.nextEntries41.some(ids=>ids.includes(t.id)));
 if(t.pending22||t.insolvent22||t.withdrawn22===w.year||(!europe&&d>=4))return 0;
 const final=w.pyramid?.[c];
 if(final?.[d]&&!europe)return Number(final[d]?.[0]===t.id);
 const eligible=id=>K.europeanEligible44(w,id)&&w.teams[id].withdrawn22!==w.year;
 if(europe&&!eligible(t.id))return 0;
 const rank=europe?K.ranking(w).findIndex(x=>x.country===c):-1;
 const winner=w.winners?.[c];
 if(europe&&final?.[d]&&rank>=0&&winner){
  const a=K.europeanCandidates44(w,c,K.europeanOrder44(final),winner);
  return Number(K.tickets(a.order,rank,a.cup).some(ids=>ids.includes(t.id)));
 }
 const level=w.strength[c]||[];
 const weight=(x,points=0)=>Math.exp(((x.rep20?.sport??level[x.division]??0)-(level[0]??0)+points)/8);
 const cup=new Map();
 let places=1;
 if(europe){
  if(rank<0)return 0;
  places=K.slots[rank].reduce((a,b)=>a+b,0);
  if(winner){
   if(eligible(winner))cup.set(winner,1);
  }else{
   const out=new Set();
   for(const f of w.fixtures)if(f.code===c&&f.type==='cup'&&!f.withdrawn22&&f.sc){
    for(const id of [f.h,f.a])if(f.winner!==id)out.add(id);
   }
   for(const x of Object.values(w.teams))if(x.country===c&&!out.has(x.id)&&eligible(x.id))cup.set(x.id,weight(x));
   const total=Array.from(cup.values()).reduce((a,b)=>a+b,0);
   for(const [id,n] of cup)cup.set(id,n/total);
  }
 }
 const win=cup.get(t.id)||0;
 if(win===1)return 1;
 const rows=K.standings(w,c,d).filter(x=>europe?eligible(x.id):w.teams[x.id].withdrawn22!==w.year);
 if(!rows.some(r=>r.id===t.id))return win;
 let higher=0;
 if(europe)for(let k=0;k<d;k++){
  for(const x of K.standings(w,c,k))if(eligible(x.id)){
   places--;higher+=cup.get(x.id)||0;
  }
  if(places<=0)return win;
 }
 if(places>rows.length)return 1;
 const range=modWorldFinance.sportingRange49(w,t);
 if(!europe&&range&&(range.best>1||range.settled))return Number(range.best===1);
 // Draw without replacement. This sums probabilities only. There is
 // no random draw, no projected champion and no change to the table.
 const scores=rows.map(r=>weight(w.teams[r.id],r.pts));
 const index=rows.findIndex(r=>r.id===t.id),cache=new Map();
 function place(mask,left){
  if(cache.has(mask))return cache.get(mask);
  let total=0,inside=cup.size?win+higher:1;
  for(let i=0;i<rows.length;i++){
   if(mask&(1<<i))inside+=cup.get(rows[i].id)||0;
   else total+=scores[i];
  }
  let chance=scores[index]/total*(left===1?inside:1);
  if(left>1){
   for(let i=0;i<rows.length;i++)if(i!==index&&!(mask&(1<<i)))
    chance+=scores[i]/total*place(mask|(1<<i),left-1);
  }else chance+=win*(1-scores[index]/total);
  cache.set(mask,chance);
  return chance;
 }
 return clamp27(place(0,places));
}
function conditionChance49(w,t,report,trigger,games,promotion){
 if(trigger==='games')return appearanceChance49(w,t,report,games);
 if(trigger==='promotion')return promotion?promotion():modWorldPrices.promotionView42(w,t);
 if(trigger==='title'||trigger==='europe')return placingChance49(w,t,trigger==='europe');
 return 1;
}
