// world/season-record.js
const modWorldSeasonRecord=(()=>{
const {licenceText}=modWorldLicence;
const {euros,divName}=modWorldCompetitions;

// One short record per club. European participation concerns the season just
// played, even if next year's qualification has already been calculated.
function clubSeasonRecords(w){
 const records={},points=new Map();
 for(const [country,tiers] of Object.entries(w.pyramid))for(let d=0;d<4;d++){
  if(!tiers[d]?.length)continue;
  // The teams may already have moved. The completed pyramid still
  // identifies exactly whose results and deductions belong to this tier.
  const played=w.fixtures.filter(f=>f.type==='league'&&f.code===country+'/'+d);
  for(const r of modWorldCompetitions.table(tiers[d],played,w.teams,true,w.year))
   points.set(r.id,{earned:r.earned42,deducted:r.deduction||0,total:r.pts});
 }
 for(const tiers of Object.values(w.pyramid)){
  tiers.forEach((clubs,division)=>clubs.forEach((id,place)=>{
   records[id]={division,place:place+1,next:w.teams[id].division};
   if(points.has(id))records[id].points42=points.get(id);
   const po=w.fixtures.find(f=>f.type==='playoff'&&(f.h===id||f.a===id));
   if(po)records[id].playoff42={other:po.h===id?po.a:po.h,won:po.winner===id};
   if(division===4&&clubs.length<2)records[id].uncontested22=true;
  }));
 }
 w.euroGroups.forEach((groups,cup)=>groups.flat().forEach(id=>{
  if(records[id])records[id].europe=cup;
 }));
 return records;
}
function archiveLines(h,id){
 const record=h.clubs?.[id]||(h.club===id&&h.rank>0?{division:h.division,place:h.rank,next:h.nextDivision}:null);
 if(!record)return [];
 const lines=[record.withdrawn11?divName(record.division)+' · teruggetrokken op dag '+record.withdrawn11:record.uncontested22?'Geen tegenstander in de wachtcompetitie':'Plaats '+record.place+' · '+divName(record.division)];
 if(!record.withdrawn11&&record.division!==record.next)lines.push((record.division>record.next?'Promotie naar ':'Degradatie naar ')+divName(record.next));
 if(record.points42){
  const q=record.points42;
  lines.push(q.earned+' behaald − '+q.deducted+' strafpunten = '+q.total+' punten');
 }
 if(record.playoff42)lines.push('Play-off '+(record.playoff42.won?'gewonnen':'verloren'));
 if(record.sport42!=null&&record.sport42!==record.next)lines.push('Sportief recht vóór toetsing · '+divName(record.sport42));
 if(record.admitted42===false)lines.push('Geen inschrijving bij de controle');
 if(record.licence)lines.push(licenceText(record.licence));
 if(record.policy11){
  const q=record.policy11;
  lines.push('Na degradatie · spelerslonen '+modWorldMarket.cash(q.before)+' → '+modWorldMarket.cash(q.after)+' per seizoen');
  lines.push('Begrote ruimte · '+Math.round(q.room*100)+'% van de vrije kas voor extra loonlasten · '+modWorldMarket.cash(q.available));
 }
 if(record.vacancy)lines.push('Plaats vrijgekomen na een licentiebeslissing');
 if(record.europe!=null)lines.push('Deelname '+euros[record.europe]);
 return lines;
}
const isPair=(f,a,b)=>f.h===a&&f.a===b||f.a===a&&f.h===b;
const decisive=f=>f.type==='playoff'||f.type==='wait'&&!f.pool21&&f.stage===1||f.type==='cup'&&f.stage===5||f.type==='euro'&&f.stage===5;
function fixtureStories(w,f){
 if(!f||!w.teams[f.h]||!w.teams[f.a])return [];
 const stories=[];
 const recent=w.history.slice(0,5).flatMap(h=>(h.reports||[]).filter(g=>isPair(g,f.h,f.a)&&decisive(g)&&g.winner).map(g=>({g,year:h.year})));
 if(recent.length){
  const {g,year}=recent[0],name=w.teams[g.winner]?.name;
  if(name)stories.push({label:recent.length>1?'Rivaliteit':'Vorige ontmoeting met inzet',text:'In seizoen '+year+' won '+name+' '+(g.type==='playoff'?'de promotieplay-off':g.type==='wait'?'het wachtkamertweeluik':'de finale')+' tegen deze tegenstander'+(g.pens?' na strafschoppen':'')+'.'});
 }
 const deal=(w.deals||[]).find(d=>{
  if(!isPair({h:d.from,a:d.to},f.h,f.a)||!w.teams[d.to].roster.some(p=>p.id===d.id))return false;
  if(d.year>w.year||d.year===w.year&&d.day>f.day)return false;
  const alreadyMet=w.fixtures.some(other=>other.sc&&isPair(other,f.h,f.a)&&(d.year<w.year||other.day>=d.day));
  if(alreadyMet)return false;
  for(let year=d.year;year<w.year;year++){
   const h=w.history.find(h=>h.year===year);
   // A historical save without the compact results cannot prove a first reunion.
   if(!Array.isArray(h?.scores)||!Array.isArray(h.reports))return false;
   const after=day=>year>d.year||day>=d.day;
   if(h.reports.some(g=>isPair(g,f.h,f.a)&&after(g.day))||
      h.scores.some(([home,away,,,day])=>isPair({h:home,a:away},f.h,f.a)&&after(day)))return false;
  }
  return true;
 });
 if(deal)stories.push({label:'Weerzien',text:deal.name+' treft voor het eerst sinds zijn overstap '+w.teams[deal.from].name+'.'});
 return stories;
}

// Old eight-field rows remain readable. Optional cash amounts are actual
// postings, never recalculated from today's prize table.
function compactResult(f){
 const line=[f.h,f.a,...f.sc,f.day,f.type,f.code,f.stage];
 // The compact archive must still connect both legs. A return-leg
 // forfeit can determine advancement regardless of the aggregate score.
 const pair=f.leg||f.type==='euro'&&f.stage===3||f.type==='wait'&&!f.pool21&&f.stage===0;
 if(f.prizes||f.gate||f.forfeit14||pair)line.push(f.prizes||null,f.gate||0);
 if(f.forfeit14||pair)line.push(f.forfeit14||null);
 if(pair)line.push([f.id,f.leg||null,f.aggregate||null,f.winner||null]);
 if(f.summary23){while(line.length<12)line.push(null);line.push([f.expected,f.stats,f.summary23,f.pens||null,f.source21||null])}
 return line;
}
function scoreRecord([h,a,home,away,day,type,code,stage,prizes,gate,forfeit14,pair,extra]){
 const f={h,a,sc:[home,away],day,type,code,stage};
 if(extra)[f.expected,f.stats,f.summary23,f.pens,f.source21]=extra;
 if(prizes)f.prizes=prizes;
 if(gate)f.gate=gate;
 if(pair){f.id=pair[0];if(pair[1]){f.leg=pair[1];f.aggregate=pair[2];f.winner=pair[3]}}
 if(forfeit14)Object.assign(f,{forfeit14,outcome:forfeit14.reason,resolution:'Reglementaire uitslag',winner:forfeit14.winner==null?null:[h,a][forfeit14.winner]});
 return f;
}

// An owner may sell a stake, work elsewhere or lose the club altogether.
// Keep its founding position with the identity, later measurements in the
// existing compressed season archive. Neither is used in sporting decisions.
function heritage42(w,t){
 const F=modWorldFacilities,v=t.licence?.action==='bankrupt'?0:modWorldDeals.ownerValue21(w,t).value;
 return {value:v,reputation:t.prestige,sport:t.rep20?.sport,faith:t.support20,
  fans:modWorldFinance.fans9(t),seats:F.seats(t),cash:t.cash,
  stake:w.owner21?.portfolio?.[t.id]?.pct||0,
  site:Object.fromEntries(Object.keys(F.buildings).map(k=>[k,[F.level(t,k),Math.round(F.state(t,k))]]))};
}
function preserve42(w,h){
 for(const id of w.owner21?.foundings||[]){
  const t=w.teams[id];
  if(!t?.founded21||h.year!==w.year||h.heritage42?.[id])continue;
  const row=heritage42(w,t);
  // A pre-entry season can have no ranking. Its actual closing accounts
  // are still relevant. The manager's own books are already in h.finance.
  if(t.ledger?.year===h.year&&!(h.club===id&&h.finance?.year===h.year)){
   row.ledger=Object.fromEntries(Object.entries(t.ledger).filter(([,n])=>Number.isFinite(n)));
   if(t.ledger.balance9)row.ledger.balance9={...t.ledger.balance9};
  }
  row.squad=t.roster.map(p=>p.id);
  (h.heritage42??={})[id]=row;
 }
}
return {heritage42,preserve42,archiveLines,clubSeasonRecords,compactResult,fixtureStories,scoreRecord};
})();
