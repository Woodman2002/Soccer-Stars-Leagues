// world/international-duty.js
const modWorldInternationalDuty=(()=>{
const {callups,eligibleNationals}=modWorldInternational;
const windows=modWorldInternational.windows49;
function awayOnDuty(w,p){
 return !!w.nationalCamp&&w.day<=w.nationalCamp.end&&w.nationalCamp.members[p.id]===true;
}
// Count actual starts for this employer in this season, before removing
// the internationals. Never use a movable team sheet or arrival order.
function usualFive49(w,t){
 const R=modWorldRecruitment;
 const order=(p,q)=>p.id<q.id?-1:p.id>q.id?1:0;
 const group=t.roster.filter(p=>modWorldEmergency.registered(t,p)).sort(order);
 // One match of existing selection estimates keeps a new signing in
 // contention and matters progressively less with each eligible game.
 const rows=R.allocation42(t,group,0,R.plans14(w,t).rotation);
 for(const row of rows){
  const m=row.p.mood17;
  let total=row.share,count=1;
  if(m?.club===t.id&&m.year===w.year){
   const games=m.starts14==null?0:m.chances14||0;
   if(games){total+=m.starts14;count+=games}
   // Older careers may record recent minutes without starts. Use only
   // this season's entries that predate the available start counts.
   const past=m.recent||[];
   for(let i=games;i<Math.min(past.length,m.eligible||0);i++){
    total+=past[past.length-1-i];count++;
   }
  }
  row.rate=total/count;
 }
 return rows.sort((a,b)=>b.rate-a.rate||b.share-a.share||order(a.p,b.p)).slice(0,5).map(x=>x.p);
}
function needsPostponement(w,team){
 const absent=team.roster.filter(p=>awayOnDuty(w,p));
 const left=team.roster.filter(p=>modWorldEmergency.playable(w,team,p)).length;
 return absent.length>0&&(left<5||absent.length>=3&&usualFive49(w,team).filter(p=>awayOnDuty(w,p)).length>=2);
}
// A jobless manager's navigation anchor is not an employer. Read only
// the recipients' squads here. National selection always uses the full pool.
function localPlayers45(w){
 const clubs=new Set([w.club,w.employer22,w.owner21?.active]);
 return [...clubs].filter(id=>modWorldDeals.controls42(w,id)&&w.teams[id]).flatMap(id=>{
  const t=w.teams[id];return [...t.roster,...(t.intake14?.players||[])];
 });
}
function prepareDuty(w){
 const messages=[];
 if(w.nationalCamp&&(w.nationalCamp.year!==w.year||w.day>w.nationalCamp.end)){
  const back=localPlayers45(w).filter(p=>w.nationalCamp.members[p.id]);
  if(back.length)messages.push('Terug van interland · '+back.map(p=>p.name).join(', '));
  delete w.nationalCamp;
 }
 const extra=w.fixtures.some(f=>f.tie21&&f.type==='intl'&&f.day===w.day)?[[w.day,w.day]]:[];
 const window=windows.concat(extra,[w.long16?[299,316]:[162,170]]).find(([a,b])=>w.day>=a&&w.day<=b);
 if(!window)return messages;
 const upcoming=(f,end)=>f.type==='intl'&&!f.sc&&f.day>=w.day&&f.day<=end;
 modWorldInternational.return21(w);
 for(const t of Object.values(w.teams))modWorldCareer.recover(w,t);
 if(w.nationalCamp){
  const camp=w.nationalCamp;
  const delta=w.day-(camp.lastRecovery16??w.day);
  if(delta>0)for(const p of Object.values(camp.reserves16||{}).flat())if(p.fit<100)p.fit=Math.min(100,p.fit+modWorldTraining.health21.recovery(null,p,w.day-delta,w.day,w));
  camp.lastRecovery16=w.day;
  // Keep the original order of available call-ups. Only actual registered
  // players may replace an absence or complete an initially short bench.
  const I=modWorldInternational,people=I.registered42(w);
  const own=new Set(localPlayers45(w)),members={};
  let pool;
  for(const [id,ids] of Object.entries(camp.squads)){
   const code=id.slice(1),selected=new Set();
   const keep=ids.map(key=>{
    const p=people.get(key);
    if(!I.available42(w,p)||I.nation49(p)!==code||selected.has(key))return false;
    selected.add(key);members[key]=true;return true;
   });
   if(selected.size===9&&ids.length===9)continue;
   // The rest of the squad still has to travel home. An injury must
   // not pull a new player away from his club solely for the return trip.
   const pending=w.fixtures.some(f=>upcoming(f,camp.end)&&(f.h===id||f.a===id));
   if(pending)pool??=I.pool42(w,people);
   const options=pending?eligibleNationals(w,id,pool[code]||[]).filter(p=>!selected.has(p.id)):[];
   const squad=[];
   for(let i=0;i<9;i++){
    if(keep[i]){squad.push(ids[i]);continue}
    const previous=people.get(ids[i]),sub=options.shift();
    const call=w.calls15?.[0],local=p=>own.has(p);
    if(call?.start===camp.start&&call.year===w.year){
     if(local(sub))call.players.push({id:sub.id,name:sub.name,nat:I.nation49(sub),sub16:true});
     const old=previous&&call.players.find(q=>q.id?q.id===previous.id:q.name===previous.name&&q.nat===I.nation49(previous));
     if(old)old.hurt16=true;
    }
    if(sub){squad.push(sub.id);members[sub.id]=true}
    if(!previous&&!sub){if(i>=ids.length)break;continue}
    if(w.coach===id||local(previous)||local(sub)){
     const reason=previous?.suspended20>w.day?' is geschorst.':' valt uit.';
     messages.push((previous?previous.name+reason+' ':'')+(sub?sub.name+' sluit aan bij de nationale ploeg.':pending?'Geen speelgerechtigde vervanger beschikbaar.':'Deze interlandreis heeft geen wedstrijden meer.'));
    }
   }
   camp.squads[id]=squad;
  }
  camp.members=members;
  postpone44(w,camp.end,messages);
  return messages
 }
 const [start,end]=window;
 const nations=new Set(w.fixtures.filter(f=>upcoming(f,end)).flatMap(f=>[f.h,f.a]));
 if(!nations.size)return messages;
 const squads={},members={},pool=callups(w);
 for(const id of nations){
  squads[id]=pool[id].roster.map(p=>p.id);
  for(const key of squads[id])members[key]=true;
 }
 const reserves16={};
 w.nationalCamp={year:w.year,start,end,squads,members,reserves16,lastRecovery16:w.day};
 const ours=localPlayers45(w).filter(p=>awayOnDuty(w,p));
 if(!w.unemployed20||w.owner21?.active){
  (w.calls15??=[]).unshift({year:w.year,aug16:!!w.aug16,start,end,players:ours.map(p=>({id:p.id,name:p.name,nat:modWorldInternational.nation49(p)}))});
  w.calls15=w.calls15.slice(0,12);
 }
 if(ours.length)messages.push('Op interlandreis · '+ours.map(p=>p.name).join(', '));
 postpone44(w,end,messages);
 return messages;
}
// A late replacement or a change of employer can leave a different club
// short. A postponed match is outside this window on subsequent checks.
function postpone44(w,end,messages){
 for(const f of w.fixtures){
  if(f.sc||f.withdrawn22||f.type!=='league'||f.day<w.day||f.day>end)continue;
  const affected=[w.teams[f.h],w.teams[f.a]].find(t=>needsPostponement(w,t));
  if(!affected)continue;
  const ids=[f.h,f.a];
  modWorldCompetitions.moveLeague(w,f,end+2);f.postponedFor=affected.id;
  if(ids.some(id=>modWorldDeals.controls42(w,id)))messages.push('Competitieduel uitgesteld · '+affected.name+' mist internationals. Zie de nieuwe datum in je kalender.');
 }
}

return {awayOnDuty,localPlayers45,needsPostponement,prepareDuty};
})();
