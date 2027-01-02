 function preview(){
  if(!next)return 'Geen volgend duel gepland.';
  const i=Number(t.id===next.a),opp=w.teams[i?next.h:next.a];
  if(!opp)return 'De tegenstander is nog niet bekend.';
  const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
  if(fit.length<5)return 'Tegen '+opp.name+' heb ik op dit moment maar '+fit.length+' beschikbare spelers. Eerst de bezetting op orde brengen.';
  const recent=modWorldOpposition.report(w,opp.id,modWorldOpposition.cutoff(w,next)).summary;
  // The same public five as on the club pages. No private selection,
  // opponent fitness or trainer intentions are needed for this comparison.
  const difference=opp.roster.length>=5?quality(t)-quality(opp):0;
  const stakes=modWorldStakes.fixtureStakes(w,next)?.[i],context=modWorldStakes.matchContext(w,next)?.[i];
  const urgency=stakes?.draw==='needWin',guard=stakes?.draw==='enough';
  const style=traits22(t.boss20,t.style);
  const thin=fit.slice(0,5).sort((a,b)=>a.fit-b.fit)[0];
  const tactic=urgency?'We moeten naar voren, ook als dat ruimte kost.':guard?'Ik wil rugdekking houden en hoef geen late risico’s te nemen.':difference>6?'Ons sterkste vijftal heeft op papier meer kwaliteit. Ik wil het initiatief nemen.':difference< -6?'Hun sterkste vijftal heeft op papier meer kwaliteit. Ik wil vanuit een compact blok uitbreken.':style.risk>55?'Ik wil druk zetten met één speler achter de bal.':'Ik kies voor een gesloten as en een geduldige opbouw.';
  const task=recent?'In '+(recent.games===1?'één duel':recent.games+' duels')+' kwamen ze '+recent.on+' keer op doel. De bal raakte bij '+recent.banks+' van hun '+recent.turns+' zetten de lange band.':'Er zijn nog geen gemeten duels van deze tegenstander.';
  return [opp.name+' · '+(stakes?.label||context?.label||'Volgend duel')+'.',tactic,task,'Basisvorm · '+modCoreFormations.label21(modCoreFormations.teamForm(t))+'.',thin.fit<80?thin.name+' is '+Math.round(thin.fit)+'% fit. '+(fit.length>5?'Ik overweeg een wissel.':'Ik mis een fitte reserve.'):fit.length+' spelers zijn nu beschikbaar.'].join(' ');
 }
