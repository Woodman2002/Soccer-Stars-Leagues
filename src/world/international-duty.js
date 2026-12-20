// world/international-duty.js
const modWorldInternationalDuty=(()=>{
const {callups,eligibleNationals}=modWorldInternational;
const windows=[[39,44],[68,73],[96,98]];
function awayOnDuty(w,p){
 return !!w.nationalCamp&&w.day<=w.nationalCamp.end&&w.nationalCamp.members[p.id]===true;
}
function needsPostponement(w,team){
 const absent=team.roster.filter(p=>awayOnDuty(w,p));
 const left=team.roster.filter(p=>modWorldEmergency.playable(w,team,p)).length;
 return absent.length>0&&(left<5||absent.length>=3&&team.roster.slice(0,5).filter(p=>awayOnDuty(w,p)).length>=2);
}
function prepareDuty(w){
 const messages=[];
 if(w.nationalCamp&&(w.nationalCamp.year!==w.year||w.day>w.nationalCamp.end)){
  const back=w.teams[w.club].roster.filter(p=>w.nationalCamp.members[p.id]);
  if(back.length)messages.push('Terug van interland · '+back.map(p=>p.name).join(', '));
  delete w.nationalCamp;
 }
 const extra=w.fixtures.some(f=>f.tie21&&f.type==='intl'&&f.day===w.day)?[[w.day,w.day]]:[];
 const window=windows.concat(extra,[w.long16?[299,316]:[162,170]]).find(([a,b])=>w.day>=a&&w.day<=b);
 if(!window)return messages;
 modWorldInternational.return21(w);
 for(const t of Object.values(w.teams))modWorldCareer.recover(w,t);
 if(w.nationalCamp){
  const camp=w.nationalCamp;
  const delta=w.day-(camp.lastRecovery16??w.day);
  if(delta>0)for(const p of Object.values(camp.reserves16||{}).flat())if(p.fit<100)p.fit=Math.min(100,p.fit+modWorldTraining.health21.recovery(null,p,w.day-delta,w.day,w));
  camp.lastRecovery16=w.day;
  const all=[...Object.values(w.teams),{roster:Object.values(camp.reserves16||{}).flat().concat(Object.values(w.globe20?.nations||{}).flatMap(n=>n.depth21||[]))}];
  for(const t of all)for(const p of t.roster){
   if(!camp.members[p.id]||!(p.injuredUntil>w.day))continue;
   const id='n'+p.nat,ids=camp.squads[id],i=ids?.indexOf(p.id);
   if(!(i>=0))continue;
   const sub=eligibleNationals(w,id).find(q=>!ids.includes(q.id));
   if(!sub)continue;
   delete camp.members[p.id];ids[i]=sub.id;camp.members[sub.id]=true;
   const call=w.calls15?.[0];
   if(call?.start===camp.start&&call.year===w.year){
    if(w.teams[w.club].roster.includes(sub))call.players.push({name:sub.name,nat:sub.nat,sub16:true});
    const old=call.players.find(q=>q.name===p.name&&q.nat===p.nat);if(old)old.hurt16=true;
   }
   if(t.id===w.club||w.teams[w.club].roster.includes(sub))messages.push('Selectiewijziging · '+sub.name+' vervangt de geblesseerde '+p.name);
  }
  return messages
 }
 const [start,end]=window;
 const nations=new Set(w.fixtures.filter(f=>f.type==='intl'&&f.day>=start&&f.day<=end).flatMap(f=>[f.h,f.a]));
 if(!nations.size)return messages;
 const squads={},members={},pool=callups(w);
 for(const id of nations){
  squads[id]=pool[id].roster.map(p=>p.id);
  for(const key of squads[id])members[key]=true;
 }
 const membersByClub16=Object.fromEntries(Object.values(w.teams).flatMap(t=>t.roster.map(p=>[p.id,true])));
 const reserves16={};
 for(const id of nations)if(!w.globe20?.nations[id]?.depth21)reserves16[id]=eligibleNationals(w,id).filter(p=>p.id.startsWith('p')&&!Object.hasOwn(membersByClub16,p.id));
 w.nationalCamp={year:w.year,start,end,squads,members,reserves16,lastRecovery16:w.day};
 (w.calls15??=[]).unshift({year:w.year,aug16:!!w.aug16,start,end,players:Object.values(w.teams[w.club].roster).filter(p=>members[p.id]).map(p=>({name:p.name,nat:p.nat}))});w.calls15=w.calls15.slice(0,12);
 const club=w.teams[w.club],ours=club.roster.filter(p=>awayOnDuty(w,p));
 if(ours.length)messages.push('Op interlandreis · '+ours.map(p=>p.name).join(', '));
 for(const f of w.fixtures){
  if(f.sc||f.type!=='league'||f.day<w.day||f.day>end)continue;
  const affected=[w.teams[f.h],w.teams[f.a]].find(t=>needsPostponement(w,t));
  if(!affected)continue;
  const ids=[f.h,f.a];
  let day=end+2;
  while(w.fixtures.some(other=>other!==f&&Math.abs(other.day-day)<2&&[other.h,other.a].some(id=>ids.includes(id))))day++;
  f.originalDay=f.day;f.day=day;f.postponedFor=affected.id;
  if(ids.includes(w.club))messages.push('Competitieduel uitgesteld · '+affected.name+' mist internationals. Zie de nieuwe datum in je kalender.');
 }
 return messages;
}

return {awayOnDuty,needsPostponement,prepareDuty};
})();
