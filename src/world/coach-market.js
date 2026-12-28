// The last report uses the historical worker wording for saves. Preserve it in career correspondence.
// world/coach-market.js
const modWorldCoachMarket=(()=>{
// include coach-market/aanstellingen.js
// include coach-market/beoordeling.js
function coachForecast22(w,t){
 const latest=w.fixtures.filter(f=>f.type!=='intl'&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 const next=latest.find(f=>!f.sc),prev=latest.filter(f=>f.sc).at(-1);
 function preview(){
  if(!next)return 'Geen volgend duel gepland.';
  const i=Number(t.id===next.a),opp=w.teams[i?next.h:next.a];
  if(!opp)return 'De tegenstander is nog niet bekend.';
  const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
  if(fit.length<5)return 'Tegen '+opp.name+' heb ik op dit moment maar '+fit.length+' beschikbare spelers. Eerst de bezetting op orde brengen.';
  const recent=modWorldOpposition.report(w,opp.id,modWorldOpposition.cutoff(w,next)).summary;
  const difference=(t.prestige??50)-(opp.prestige??50);
  const stakes=modWorldStakes.fixtureStakes(w,next)?.[i],context=modWorldStakes.matchContext(w,next)?.[i];
  const urgency=stakes?.draw==='needWin',guard=stakes?.draw==='enough';
  const style=traits22(t.boss20,t.style);
  const thin=fit.slice(0,5).sort((a,b)=>a.fit-b.fit)[0];
  const tactic=urgency?'We moeten naar voren, ook als dat ruimte kost.':guard?'Ik wil rugdekking houden en hoef geen late risico’s te nemen.':difference>6?'We hebben meer kwaliteit. Ik wil het initiatief nemen.':difference< -6?'Zij zijn op papier sterker. Ik wil vanuit een compact blok uitbreken.':style.risk>55?'Ik wil druk zetten met één speler achter de bal.':'Ik kies voor een gesloten as en een geduldige opbouw.';
  const task=recent?'In '+(recent.games===1?'één duel':recent.games+' duels')+' kwamen ze '+recent.on+' keer op doel. De bal raakte bij '+recent.banks+' van hun '+recent.turns+' zetten de lange band.':'Er zijn nog geen gemeten duels van deze tegenstander.';
  return [opp.name+' · '+(stakes?.label||context?.label||'Volgend duel')+'.',tactic,task,'Basisvorm · '+modCoreFormations.label21(modCoreFormations.teamForm(t))+'.',thin.fit<80?thin.name+' is '+Math.round(thin.fit)+'% fit. '+(fit.length>5?'Ik overweeg een wissel.':'Ik mis een fitte reserve.'):fit.length+' spelers zijn nu beschikbaar.'].join(' ');
 }
 function report(){
  if(!prev)return 'Nog geen wedstrijd gespeeld.';
  if(prev.forfeit14)return 'Reglementaire uitslag · '+prev.sc.join('–')+'. '+prev.forfeit14.reason;
  const i=Number(prev.a===t.id),own=prev.sc[i],opp=prev.sc[1-i],a=prev.stats?.[i],b=prev.stats?.[1-i],x=prev.expected;
  const facts=['Tegen '+(w.teams[i?prev.h:prev.a]?.name||'de tegenstander')+' werd het '+own+'–'+opp+'.'];
  if(prev.human22===t.id)facts.push('Je bestuurde de schijven zelf. Dit duel telt apart.');
  else if(prev.trainers22?.[t.id]!==t.boss20.id)facts.push('Ik kan de keuzes van de trainer van toen niet beoordelen.');
  if(a&&b){
   facts.push('Pogingen op doel · '+a[3]+' van '+a[2]+' voor, '+b[3]+' van '+b[2]+' tegen.');
   if(x)facts.push('Geschatte xG '+(x[i][1]/1000).toFixed(2).replace('.',',')+' tegen '+(x[1-i][1]/1000).toFixed(2).replace('.',',')+'.');
   facts.push(b[3]>a[3]?'Ik zou onze dekking bij balverlies eerst bekijken.':a[2]>2*a[3]?'We krijgen de bal te weinig op doel. Ik wil meer tijd voor een vrije schotlijn.':a[2]===0?'Ik wil een extra aanspeelpunt voorin.':'Ik wil onze beste schotposities terugkijken.');
   const v=prev.performance?.[i]?.slice().sort((x,y)=>(y.goals||0)-(x.goals||0)||(y.saves21||0)-(x.saves21||0)).find(p=>p.goals||p.saves21);
   if(v)facts.push(v.name+' · '+(v.goals||0)+(v.goals===1?' goal':' goals')+' en '+(v.saves21||0)+(v.saves21===1?' doelreddend blok.':' doelreddende blokken.'));
  }else facts.push('Er zijn geen schotgegevens voor dit duel.');
  return facts.join(' ');
 }
 return {next,prev,preview:preview(),report:report()};
}

return {canApproach,recentlyLeft,interimBudget,acceptsMove,takeCoach,interimSearch,entrant25,local25,practice25,learn25,retiring25,traits22,summary22,match22,year22,coachForecast22,coachReview,reviewCoaches,styleName};
})();
