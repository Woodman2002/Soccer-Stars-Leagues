// world/lineups.js
const modWorldLineups=(()=>{
// Store identities so a transfer or a reordered bench cannot change who was selected.
const {legal,teamForm}=modCoreFormations;

const lineupNames=['Eerste keuze','Rotatie','Bekerploeg'];
function saveLineup(team,slot,players=team.roster.slice(0,5)){
 if(!Number.isInteger(slot)||slot<0||slot>=lineupNames.length||team.roster.length<5||!Array.isArray(players)||players.length!==5||
  players.some(p=>!p?.id||!team.roster.includes(p))||new Set(players.map(p=>p.id)).size!==5)return false;
 team.lineups??={};
 team.lineups[slot]={players:players.map(p=>p.id),formation:structuredClone(teamForm(team)),name:team.shapeName22};
 return true;
}
function useLineup(team,slot,day,unavailable={}){
 const preset=team.lineups?.[slot];
 if(!preset||!Array.isArray(preset.players)||preset.players.length!==5||new Set(preset.players).size!==5||!legal(preset.formation))return null;
 const roster=team.roster;
 const available=roster.filter(p=>p.contract>0&&p.loan?.owner!==team.id&&!(p.injuredUntil>day||p.suspended20>day||unavailable?.[p.id]));
 if(available.length<5)return null;
 const five=preset.players.map(id=>available.find(p=>p.id===id));
 const ability=p=>modCorePlayers.overall(modCorePlayers.effective12(p));
 const reserves=available.filter(p=>!five.includes(p)).sort((a,b)=>ability(b)-ability(a)||b.fit-a.fit);
 let replaced=0;
 for(let i=0;i<five.length;i++)if(!five[i]){five[i]=reserves.shift();replaced++}
 team.roster=five.concat(roster.filter(p=>!five.includes(p)));
 team.formation=structuredClone(preset.formation);team.shapeName22=preset.name||modCoreFormations.label21(team.formation);
 return {replaced};
}

// Positional coordinates and player assignments are separate. A missing player may
// vacate a slot, but no other assignment may be used twice or drift to a teammate.
function ownShapes(w){
 return Object.fromEntries(Object.entries(w.formationBook||{}).filter(([n,p])=>goodName(n)&&legal(p)));
}
function goodName(n){
 return typeof n==='string'&&n.trim()===n&&n.length>0&&n.length<=28&&!/[\x00-\x1f]/.test(n)&&
 !Object.hasOwn(Object.prototype,n)&&!['prototype','club'].includes(n)&&
 !Object.keys(modCoreFormations.forms).some(s=>s.toLowerCase()===n.toLowerCase());
}
function stars17(w){
 const known={...modCoreFormations.forms,...ownShapes(w)};
 return [...new Set((Array.isArray(w.stars17)?w.stars17:[]).filter(k=>typeof k==='string'&&Object.hasOwn(known,k)))];
}
function toggle17(w,key){
 const stars=stars17(w);
 if(!Object.hasOwn(modCoreFormations.forms,key)&&!Object.hasOwn(ownShapes(w),key))return false;
 w.stars17=stars.includes(key)?stars.filter(n=>n!==key):[key,...stars];
 return true;
}
function saveShape(w,title,points,players,previous=null){
 if(!goodName(title))throw Error('Kies een eigen naam van maximaal 28 tekens.');
 if(!legal(points))throw Error('Controleer de vijf posities.');
 const existing=Object.keys(ownShapes(w));
 if(existing.some(n=>n!==previous&&n.toLowerCase()===title.toLowerCase()))throw Error('Die naam bestaat al. Kies een andere naam.');
 if(previous&&!existing.includes(previous))throw Error('Kies de opstelling opnieuw.');
 if(previous&&previous!==title){
  const stars=stars17(w);
  const t=w.teams?.[w.club],wasActive=t?.shapeName22===previous;
  deleteShape(w,previous);
  w.stars17=stars.map(n=>n===previous?title:n);
  if(wasActive&&JSON.stringify(t.formation)===JSON.stringify(points))t.shapeName22=title;
 }
 const current=w.teams?.[w.club];
 if(current?.shapeName22===title&&JSON.stringify(teamForm(current))!==JSON.stringify(points))current.shapeName22=modCoreFormations.label21(teamForm(current));
 w.formationBook={...w.formationBook,[title]:structuredClone(points)};
 const ids=players?.map(p=>p?.id);
 if(ids?.length===5&&ids.every(i=>typeof i==='string')&&new Set(ids).size===5)
  w.formationPlayers22={...w.formationPlayers22,[title]:ids};
 else if(w.formationPlayers22)delete w.formationPlayers22[title];
}
// A name change or an exact copy is independent of the match-day squad.
// Retain the five original IDs, even if somebody is away or has moved on.
function savedPlayers(w,title){
 const ids=w.formationPlayers22?.[title];
 if(!Array.isArray(ids)||ids.length!==5||new Set(ids).size!==5||ids.some(id=>typeof id!=='string'))return null;
 return ids.map(id=>({id}));
}
function copyShape(w,source,title,rename=false){
 const own=ownShapes(w);
 if(!Object.hasOwn(own,source))throw Error('Kies de opstelling opnieuw.');
 saveShape(w,title,own[source],savedPlayers(w,source),rename?source:null);
}
function deleteShape(w,title){
 if(!Object.hasOwn(ownShapes(w),title))return false;
 w.stars17=stars17(w).filter(k=>k!==title);
 delete w.formationBook[title];
 if(w.formationPlayers22)delete w.formationPlayers22[title];
 const current=w.teams?.[w.club];
 if(current?.shapeName22===title)current.shapeName22=modCoreFormations.label21(teamForm(current));
 // Deliberately keep both the current five and the on-field plan unchanged.
 return true;
}
function lineupFor(w,title,available){
 if(available.length<5)return null;
 const ids=w.formationPlayers22?.[title];
 if(!Array.isArray(ids)||ids.length!==5||new Set(ids).size!==5)return null;
 const kept=ids.map(id=>available.find(p=>p.id===id)),rest=available.filter(p=>!kept.includes(p));
 return {players:kept.map(p=>p||rest.shift()),missing:kept.filter(p=>!p).length};
}
function applyShape(team,points,players,name){
 if(!legal(points)||players.length!==5||new Set(players).size!==5||players.some(p=>!team.roster.includes(p)))return false;
 team.roster=players.concat(team.roster.filter(p=>!players.includes(p)));
 team.formation=structuredClone(points);team.shapeName22=name||modCoreFormations.label21(points);return true;
}
function positionsFor(w,title,points,on){
 // During play a shape never authorises a substitution. Permute coordinates
 // instead so slot identity, match stats, minutes and remaining subs stay intact.
 const placed=w&&lineupFor(w,title,on);
 if(!placed)return structuredClone(points);
 return on.map(p=>points[placed.players.indexOf(p)].slice());
}

return {stars17,toggle17,goodName,ownShapes,saveShape,copyShape,savedPlayers,deleteShape,lineupFor,applyShape,positionsFor,lineupNames,saveLineup,useLineup};
})();
