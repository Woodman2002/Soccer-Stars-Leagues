// Display archive only. Never read or update economic prestige, AI, fixtures or RNG.
const modWorldPrestige=(()=>{
 const {euros}=modWorldCompetitions;
 const clamp=x=>Math.max(0,Math.min(100,x));
 const round=x=>Math.round(x*10)/10;
 const scope=t=>t.roster.filter(p=>p.contract>0&&p.loan?.owner!==t.id&&p.coverSlot==null)
  .map(modCorePlayers.overall).sort((a,b)=>b-a).slice(0,5);
 function quality(t){
  const best=scope(t);
  return best.reduce((a,b)=>a+b,0)/5;
 }
 // Only the four component values are stored, in points. The first three
 // belong to the completed campaign and the last is a squad snapshot.
 const pack=(d,e,h,q)=>[d,e,h,q].map(x=>Math.round(1000*clamp(x))/1000);
 const score=a=>round(a[0]*.50+a[1]*.25+a[2]*.15+a[3]*.10);
 function base(t,legacy=false){
  const data=!t.founded21&&!legacy&&(modDataPedigree[t.id]||modDataClubs.formerPedigree[t.id]);
  const d=t.founded21?0:clamp(72-15*t.division);
  return pack(...(data||[d,0,d*.6]),quality(t));
 }
 function results(h){
  const stages={};
  function see(a,b,type,code,stage,x,y,forfeit14){
   if(type!=='cup'&&type!=='euro')return;
   for(const id of [a,b]){
    const z=stages[id]??={cup:-1,stage:-1,points:0};
    if(type==='cup')z.cup=Math.max(z.cup,stage);
    else{
     z.eu=+code;z.stage=Math.max(z.stage,stage);
     if(stage<3&&!forfeit14?.double)z.points+=x===y?1:(x>y)===(a===id)?3:0;
    }
   }
  }
  for(const f of h.fixtures||h.reports||[])if(f.sc&&!f.tie21)see(f.h,f.a,f.type,f.code,f.stage,...f.sc,f.forfeit14);
  for(const [a,b,x,y,,type,code,stage,,,forfeit14] of h.scores||[])see(a,b,type,code,stage,x,y,forfeit14);
  return stages;
 }
 function season(t,r,winners,z={},level=75){
  const plays=r&&!r.withdrawn11&&!r.uncontested22&&r.place>0;
  // A title is the top finish, not a second payment for promotion.
  const table=plays?clamp(93-17*r.division-2.55*(r.place-1)+.46*(level-77)):0;
  const cup=winners[t.country]===t.id?100:[0,8,19,37,59,78][z.cup]||0;
  const win=euros.findIndex(k=>winners[k]===t.id);
  const eu=win>=0?win:z.eu??r?.europe;
  const progress=win>=0?100:z.stage===5?84:z.stage>=3?66:23+3.5*Math.min(9,z.points||0);
  return [clamp(.88*table+.12*cup),eu==null?0:progress*([1,.72,.49][eu]||0)];
 }
 function advance(a,d,e,q){
  // The slow component takes only prior seasons. No current trophy enters twice.
  return pack(.68*a[0]+.32*d,.64*a[1]+.36*e,.86*a[2]+.14*(.72*a[0]+.28*a[1]),q);
 }
 function start(w){
  if(w.custom||w.prestige36)return;
  const initial={},legacy=w.year>1||w.day>0;
  for(const t of Object.values(w.teams)){
   if(legacy){
    const first=w.history.at(-1)?.clubs?.[t.id];
    initial[t.id]=base({...t,division:first?.division??t.division},true);
   }else initial[t.id]=base(t);
  }
  w.prestige36={initial,legacy,from:w.year};
  // Older saves lack past squad/league strength. Reconstruct only recorded
  // sporting results with a neutral league reference, never invented ratings.
  if(legacy){
   let prev=initial;
   for(const h of w.history.slice().reverse()){
    const stages=results(h),rows={};
    // A partial import may still have the original readings, including
    // clubs that closed later. Keep those data only for years they existed.
    for(const [id,saved] of Object.entries(h.prestige36||{})){
     const old=w.defunct22?.[id],club=w.teams[id]||old;
     if(!club||club.founded21?.year>h.year||old?.year<h.year)continue;
     if(Array.isArray(saved)&&saved.length===4&&saved.every(x=>Number.isFinite(x)&&x>=0&&x<=100))rows[id]=saved;
    }
    for(const t of Object.values(w.teams)){
     if(rows[t.id]||t.founded21?.year>h.year)continue;
     const r=h.clubs?.[t.id];
     // The normal closing applies the same carry-over even when the
     // club did not register. Do not lose that year on an old import.
     if(!r&&!modWorldSeasonRecord.unranked49(h,t.id))continue;
     rows[t.id]=advance(prev[t.id]||initial[t.id],...season(t,r,h.winners||{},stages[t.id]),0);
    }
    h.prestige36=rows;prev=rows;
   }
  }
 }
 function closing(w,clubs){
  const stages=results(w),rows={};
  for(const t of Object.values(w.teams)){
   const last=w.history[0]?.prestige36?.[t.id]||w.prestige36.initial[t.id]||base(t,true);
   const level=w.strength[t.country]?.[0];
   rows[t.id]=advance(last,...season(t,clubs[t.id],w.winners,stages[t.id],level),quality(t));
  }
  return rows;
 }
 function sorted(rows){
  const list=Object.entries(rows).map(([id,a])=>({id,a,total:score(a)}));
  list.sort((a,b)=>b.total-a.total||Number(a.id.slice(1))-Number(b.id.slice(1)));
  let rank=0;
  list.forEach((v,i)=>{if(!i||list[i-1].total!==v.total)rank=i+1;v.rank=rank});
  return list;
 }
 function table(w){
  start(w);
  const {initial,legacy,from}=w.prestige36;
  const completed=w.finished?closing(w,modWorldSeasonRecord.clubSeasonRecords(w)):w.history[0]?.prestige36;
  const last=w.finished?w.history[0]:w.history[1];
  const reference=last?.prestige36||initial;
  const known=!legacy||last?.year>=from;
  const prior=new Map(known?sorted(reference).map(x=>[x.id,x]):[]);
  const rows={};
  for(const t of Object.values(w.teams)){
   const a=completed?.[t.id]||initial[t.id]||base(t,true);
   rows[t.id]=[...a.slice(0,3),quality(t)];
  }
  return sorted(rows).map(v=>({...v,team:w.teams[v.id],prior:prior.get(v.id),reference:known?(last?'einde S'+last.year:'carrièrestart'):'nog geen vergelijkingsjaar'}));
 }
 return {start,closing,table,season,advance,quality,score,results};
})();
