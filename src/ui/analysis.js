// ui/analysis.js
const modUiAnalysis=(()=>{
const {freeRange}=modCorePhysics;
const {cash}=modWorldMarket;
const {value,wage,angleIncrement,attributes,overall,powerLimit,aimRange,timeContribution,bodyMass}=modCorePlayers;
const {gamePlan}=modCoreStrategy;
const {W}=modCorePhysics;
const {esc,crest,modal,options,$}=modUiShared;
const fmt=(n,d=0)=>n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
function comparison(left,right,rows){
 return '<div class="scoutcompare"><table><thead><tr><th>Kenmerk</th><th>'+esc(left)+'</th><th>'+esc(right)+'</th></tr></thead><tbody>'+
 rows.map(([name,a,b])=>'<tr><th scope="row">'+esc(name)+'</th><td>'+esc(a)+'</td><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table></div>';
}
function opponentReport(m){
 const [a,b]=m.teams;
 const playing=s=>m.on[s].map(i=>m.teams[s].roster[i]).filter(p=>!p.out21);
 const average=(s,fn)=>playing(s).reduce((sum,p)=>sum+fn(p),0)/Math.max(1,playing(s).length);
 const rows=[['Rating veldspelers',...m.teams.map((_,s)=>fmt(average(s,overall),1))],
  ...Object.entries(attributes).map(([field,name])=>[name,...m.teams.map((_,s)=>fmt(average(s,p=>p[field]),1))]),
  ['Vrij bereik nu',...m.teams.map((_,s)=>fmt(average(s,p=>freeRange(powerLimit(p))),1)+'%')],
  ['Bedenktijd',...m.teams.map((_,s)=>fmt(playing(s).length*average(s,timeContribution),2)+' s')],['Fitheid',...m.teams.map((_,s)=>fmt(average(s,p=>p.fit))+'%')],['Manager',a.manager,b.manager]];
 const plans=m.teams.map((t,s)=>{
  const plan=gamePlan(m,s,!m.count&&m.half===1&&m.kick),strong=playing(s).sort((x,y)=>powerLimit(y)-powerLimit(x))[0];
  const anchor=playing(s).sort((x,y)=>y.mass-x.mass)[0];
  const current=m.active21?.[s],absent=m.on[s].map(i=>!!t.roster[i].out21);
  const visible=current&&modCoreFormations.legal(current.points)?'<div class="reportShape17">'+modUiSubstitutions.miniature21(current.points,absent)+'<div><b>'+esc(current.name)+'</b><br>'+(absent.some(Boolean)?playing(s).length+' spelers op het veld.':modUiSubstitutions.describe17(current.points,current.name))+'</div></div>':'';
  return '<div class="reportclub"><b>'+crest(t)+' '+esc(t.name)+'</b>'+visible+'<p>'+esc(plan.style)+' clubprofiel</p><div class="read16"><strong>Inschatting · '+esc(plan.mode)+'</strong><br>'+esc([m.context?.[s]?.label,plan.reason!==m.context?.[s]?.label?plan.reason:''].filter(Boolean).join(' · ')||'Open duel')+'</div>'+
   '<small>Hardste schot · '+esc(strong?.name)+'<br>Zwaarste schijf · '+esc(anchor?.name)+'</small></div>';
 }).join('');
 const score=m.leg?'<p>Totaalstand in het tweeluik · '+(m.agg[0]+m.score[0])+'–'+(m.agg[1]+m.score[1])+'</p>':'';
 modal('Wedstrijdanalyse',score+comparison(a.name,b.name,rows)+plans);
}
function playerComparator(player,roster,w){
 const external=!roster.includes(player);
 const holder=$('#compareplayer');if(!holder)return;
 const own=roster.filter(p=>p.id!==player.id);
 const tracked=external?modUiMarketFilters.watchedPlayers(w).filter(({p})=>p.id!==player.id&&!roster.includes(p)):[];
 const candidates=own.concat(tracked.map(x=>x.p));if(!candidates.length)return;
 const pick=own.find(p=>p.profile===player.profile)||candidates[0];
 holder.innerHTML='<details><summary>Vergelijk met je selectie'+(tracked.length?' of volglijst':'')+'</summary><label>Vergelijk met<select id="comparewith">'+
  '<optgroup label="Eigen selectie">'+options(own.map(p=>[p.id,p.name+' · '+overall(p)]),pick.id)+'</optgroup>'+
  (tracked.length?'<optgroup label="Volglijst">'+options(tracked.map(({p})=>[p.id,p.name+' · '+modUiTransferTerms.grade20(w,p,'rating')]),pick.id)+'</optgroup>':'')+
  '</select></label><div id="comparestats"></div></details>';
 const select=$('#comparewith');
 function show(){
  const mate=candidates.find(p=>p.id===select.value)||pick;
  const pair29=[player,mate];
  const offers29=external?pair29.map(p=>{
   if(roster.includes(p)||p.loan||modWorldMarket.agreement14(w,p))return null;
   const source=Object.values(w.teams).find(t=>t.roster.includes(p));
   return modWorldDeals.proposal(w,w.teams[w.club],p,source,3);
  }):[];
  const stat29=(p,k)=>roster.includes(p)&&k!=='potential'?(k==='rating'?overall(p):p[k]):modUiTransferTerms.grade20(w,p,k);
  const earned29=(p,i)=>roster.includes(p)?cash(wage(p)):offers29[i]?.willing?cash(offers29[i].weekly):'–';
  const rows=[['Profiel',player.profile,mate.profile],['Leeftijd',player.age,mate.age],['Rating',...pair29.map(p=>stat29(p,'rating'))],
    ['Potentieel',...pair29.map(p=>stat29(p,'potential'))],...Object.entries(attributes).map(([k,label])=>[label,...pair29.map(p=>stat29(p,k))]),
    ['Waarde',cash(value(player)),cash(value(mate))],['Loon/week',...pair29.map(earned29)],['Contract (jr)',player.contract||'Vrij',mate.contract||'Vrij']];
  if(external)rows.push(['Tekengeld',...offers29.map(x=>x?.willing?cash(x.fee):'–')],['Beoogde rol',...offers29.map((x,i)=>modWorldDeals.roles17[x?.role??(roster.includes(pair29[i])?pair29[i].mood17?.role:null)]||'–')]);
  if(!external)rows.push(['Vrij bereik¹',...[player,mate].map(p=>freeRange(powerLimit(p,100))+'%')],
   ['Bereik richtlijn¹',...[player,mate].map(p=>fmt(100*aimRange(p,100)/W)+'%')],
   ['Gewicht t.o.v. bal',...[player,mate].map(p=>fmt(bodyMass(p)/.68,1)+' ×')],
   ['Bereik nu',...[player,mate].map(p=>freeRange(powerLimit(p))+'%')],
   ['Kracht nu',...[player,mate].map(p=>fmt(modCorePlayers.effective12(p).power,1))],
   ['Precisie nu',...[player,mate].map(p=>fmt(modCorePlayers.effective12(p).aim,1))],
   ['Richtingen nu',...[player,mate].map(p=>Math.round(2*Math.PI/angleIncrement(p)))],
   ['Bedenktijd nu',...[player,mate].map(p=>fmt(timeContribution(p),2)+' s')],
   ['Fitheid',...[player,mate].map(p=>fmt(p.fit)+'%')]);
  if(!external&&!w.custom&&player.mood17&&mate.mood17){
   const t=w.teams[w.club], pair=[player,mate];
   const totals=pair.map(p=>modWorldCareer.usage14.summary(w,p,w.year,t.id));
   const roles=pair.map(p=>modWorldDeals.relations21.summary(w,t,p));
   const performance=pair.map(p=>squad14.perf(w,t,p));
   const evidence=pair.map(p=>modWorldDeals.evidence24(p));
   rows.push(['Ervaring · duels',...pair.map(p=>modWorldDeals.experience24(p))],
    ['Leiderschap',...pair.map(p=>Math.round(modWorldDeals.relations21.leadership(p)*100)+'/100')],
    ['Vertrouwen in jou',...pair.map(p=>Math.round(modWorldDeals.relations21.bond(t,p))+'/100')],
    ['Spreiding³',...evidence.map(e=>e.spread==null?'–':fmt(e.spread,1))],
    ['Knock-out³',...evidence.map(e=>e.cup>=3?fmt(e.knockout,1)+' ('+e.cup+')':'–')],
    ['Beschikbaar',...pair.map(p=>modWorldEmergency.playable(w,t,p)?'Ja':'Nee')],
    ['Blessures²',...pair.map(p=>p.med12?.injuries?.length??0)],
    ['Basisplaatsen',...totals.map(u=>u.starts)],['Ingevallen',...totals.map(u=>u.subIn)],
    ['Minuten',...totals.map(u=>modCoreMatchStats.minuteText21(u.minutes))],['Aandeel',...totals.map(u=>u.share==null?'–':fmt(100*u.share)+'%')],
    ['Goals',...performance.map(u=>u.goals??'–')],['Assists',...performance.map(u=>u.assists??'–')],
    ['Gem. cijfer',...performance.map(u=>u.grade==null?'–':fmt(u.grade,2))],
    ['Ratinggroei',...pair.map(p=>modUiPlayerProfile.gain12(w,p)??'–')],['Contractrol',...roles.map(r=>r.contract)],
    ['Beoogd',...roles.map(r=>r.plan)],['Inzet',...roles.map(r=>r.actual)],['Tevreden',...roles.map(r=>r.score+'/100')]);
  }
  $('#comparestats').innerHTML=comparison(player.name,mate.name,rows)+(external?'<small>Voor kandidaten zie je scoutingsschattingen en de actuele eisen bij drie jaar. Voor eigen spelers zie je het contractloon. Een streepje betekent dat er geen voorstel beschikbaar is.</small>':'<small>¹ Bij volle kracht en volledige fitheid. Bereik en richtlijn als deel van het veld, zonder botsingen. ² Alle geregistreerde blessures. Prestaties en minuten gelden voor je eigen club dit seizoen. ³ Laatste 16 cijfers. Spreiding vanaf vijf cijfers, knock-outgemiddelde vanaf drie knock-outduels.</small>');
 }
 select.onchange=show;show();
}

return {opponentReport,playerComparator};
})();
