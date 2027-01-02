// ui/analysis.js
const modUiAnalysis=(()=>{
const {freeRange}=modCorePhysics;
const {cash}=modUiShared;
const {value,wage,angleIncrement,attributes,overall,powerLimit,aimRange,timeContribution,bodyMass}=modCorePlayers;
const {gamePlan}=modCoreStrategy;
const {W}=modCorePhysics;
const {esc,crest,modal,options,$}=modUiShared;
const fmt=(n,d=0)=>n.toLocaleString('nl-NL',{minimumFractionDigits:d,maximumFractionDigits:d});
function comparison(left,right,rows){
 return '<div class="scoutcompare"><table><thead><tr><th>Kenmerk</th><th>'+esc(left)+'</th><th>'+esc(right)+'</th></tr></thead><tbody>'+
 rows.map(([name,a,b])=>'<tr><th scope="row">'+esc(name)+'</th><td>'+esc(a)+'</td><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table></div>';
}
// One set of column headings also serves a narrow screen. Each attribute
// keeps its own row header, including with larger type or long amounts.
function playerGrid49(left,right,rows,actions='',title='Spelers vergelijken'){
 const section=name=>'<tr class="pairTitle49"><th colspan="3" scope="rowgroup">'+esc(name)+'</th></tr>';
 const render=([label,a,b,style])=>{
  if(a===undefined&&b===undefined)return '</tbody><tbody>'+section(label);
  const values=[a??'–',b??'–'].map(String),money=values.some(x=>x.includes('€'));
  const long=money||values.some(x=>x.length>7)||label.length>16;
  const single=money&&values.some(x=>x.length>12);
  const prose=!money&&values.some(x=>x.split(' ').some(word=>word.length>6));
  const type=(long?' pairWide49':'')+(money?' pairMoney49':'')+(single?' pairLong49':'')+(prose?' pairText49':'')+
    (style==='key'||label==='Rating'||label.startsWith('Totaal')?' pairKey49':'');
  const bar=value=>style==='bar'&&Number.isFinite(value)&&value>=0&&value<=99?
   '<span aria-hidden="true" class="pairBar49" style="--pct:'+100*value/99+'%"></span>':'';
  return '<tr class="pairRow49'+type+'"><th scope="row">'+esc(label)+'</th>'+
   values.map((x,i)=>'<td>'+(label==='Rating'&&x!=='–'?'<span class="pairRating346 '+modUiShared.rating346(x)+'">'+esc(x)+'</span>':esc(x))+bar(i?b:a)+'</td>').join('')+'</tr>'
 };
 return '<div class="pair49"><table aria-label="'+esc(title)+'"><thead><tr><th scope="col" aria-label="Kenmerk"></th>'+
  [left,right].map(n=>'<th scope="col">'+esc(n||'Kies speler')+'</th>').join('')+'</tr></thead>'+
  '<tbody>'+rows.map(render).join('')+'</tbody></table>'+actions+'</div>'
}
function comparisonHelp49(scout=false){
 return '<details class="fold29 pairHelp49"><summary>Hoe berekenen we het totaal?</summary>'+
  '<p>Transfersom en tekengeld betaal je één keer. Voor elk volledig seizoen tellen we 52 weeklonen mee. Premies en doorverkoop vallen erbuiten.</p>'+
  '<p>Een stafvoorstel kun je overnemen of aanpassen. De club verstuurt het pas als jij een bod doet. Een streepje betekent dat er geen bedrag voor een gewone koop is.</p>'+
  (scout?'<p>De plek in de ploeg gaat over je huidige selectie. De verwachte speeltijd is het aandeel in de resterende minuten of in die van volgend seizoen. Bij het cijfer staat het aantal beoordelingen. Blessures tellen mee vanaf het begin van de registratie.</p>':'')+'</details>'
}
function opponentReport(m){
 const [a,b]=m.teams;
 const playing=s=>m.on[s].map(i=>m.teams[s].roster[i]).filter(p=>!p.out21);
 const average=(s,fn)=>playing(s).reduce((sum,p)=>sum+fn(p),0)/Math.max(1,playing(s).length);
 const teams=m.teams.map((_,s)=>modUiPlayerProfile.field49(playing(s),m));
 const rows=[['Op het veld',...m.teams.map((_,s)=>playing(s).length)],['Rating bij volledige fitheid',...teams.map(v=>v.fixed)],
  ['Rating nu',...teams.map(v=>v.actual)],
  ...Object.entries(attributes).map(([field,name])=>[name+' nu',...m.teams.map((_,s)=>fmt(average(s,p=>modCorePlayers.effective12(p)[field]),1))]),
  ['Vrij bereik nu',...m.teams.map((_,s)=>fmt(average(s,p=>freeRange(powerLimit(p))),1)+'%')],
  ['Ploegklok',...teams.map(v=>v.clock)],['Fitheid',...teams.map(v=>v.fit+'%')],['Manager',a.manager,b.manager]];
 const plans=m.teams.map((t,s)=>{
  const plan=gamePlan(m,s,!m.count&&m.half===1&&m.kick),strong=playing(s).sort((x,y)=>powerLimit(y)-powerLimit(x))[0];
  const anchor=playing(s).sort((x,y)=>y.mass-x.mass)[0];
  const current=m.active21?.[s],absent=m.on[s].map(i=>!!t.roster[i].out21);
  const visible=current&&modCoreFormations.legal(current.points)?'<div class="reportShape17">'+modUiSubstitutions.miniature21(current.points,absent)+'<div><b>'+esc(current.name)+'</b><br>'+(absent.some(Boolean)?modUiShared.quantity(playing(s).length,'speler')+' op het veld.':modUiSubstitutions.describe17(current.points,current.name))+'</div></div>':'';
  return '<div class="reportclub"><b>'+crest(t)+' '+esc(t.name)+'</b>'+visible+'<p>'+esc(plan.style)+' clubprofiel</p><div class="read16"><strong>Inschatting · '+esc(plan.mode)+'</strong><br>'+esc([m.context?.[s]?.label,plan.reason!==m.context?.[s]?.label?plan.reason:''].filter(Boolean).join(' · ')||'Open duel')+'</div>'+
   '<small>Hardste schot · '+esc(strong?.name)+'<br>Zwaarste schijf · '+esc(anchor?.name)+'</small></div>';
 }).join('');
 const score=m.leg?'<p>Totaalstand in het tweeluik · '+(m.agg[0]+m.score[0])+'–'+(m.agg[1]+m.score[1])+'</p>':'';
 modal('Wedstrijdanalyse',score+comparison(a.name,b.name,rows)+'<small>Gemiddelden van de spelers op het veld. De ploegklok is hun gezamenlijke tijd per nieuwe beurt bij deze fitheid.'+(m.limit21?' De lopende beurt houdt zijn oorspronkelijke limiet.':'')+'</small>'+plans);
}
// Both comparison views use the same source. The negotiation form can
// present a personal demand. A scout must not infer that figure here.
function comparisonTerms49(w,t,p,known,school=false){
  const signed=modWorldMarket.agreement14(w,p);
  // A prepared offer can be copied into the transfer form. A private
  // bid from another employer can never displace our own terms.
  const offered=school?p.race29?.offers.find(x=>x.club===w.club):
   signed?.to===w.club?signed:w.offers?.find(x=>x.id===p.id&&x.state!=='done'&&x.owner===(t?.id||'free'))||
   [w.preBids42,w.crossBids42,w.expiring42].flatMap(xs=>xs||[]).find(x=>x.id===p.id&&x.to===w.club&&x.year===w.year&&x.from===t?.id);
  const playing=t===w.teams[w.club]&&!school;
  const terms=offered||(!playing&&!school&&modWorldDeals.contractQuote(known,3));
  const price=t&&!school?modWorldPrices.publicAsk42(w,t,p)??value(known):0;
  const locked=!playing&&(p.loan||offered?.loan||signed&&signed.to!==w.club||school&&!offered);
  const transfer=playing||locked?null:school?0:offered?offered.bid??offered.fee??0:price;
  const sign=playing||locked?null:school&&offered?offered.fee:terms.signing??terms.sign??terms.fee;
  const weekly=playing?wage(p)*(p.loan?.share??1):locked?null:offered?terms.week17??terms.weekly:terms.weekly;
  const years=playing?p.contract:locked?null:terms.years;
  const total=[transfer,sign,weekly,years].every(Number.isFinite)?transfer+sign+52*weekly*years:null;
  const status=playing?'Eigen loonlast':school&&!offered?'Nog geen bod':locked?'Geen gewone koop':signed?'Getekend':offered?'Eigen voorstel':'Voorstel van de staf';
  return {playing,signed:!!signed,offered,locked:!!locked,sign,transfer,weekly,years,total,status}
}
function comparisonUse49(w,t,p,known,school=false,terms=comparisonTerms49(w,t,p,known,school)){
 const own=w.teams[w.club],{playing,offered,signed,locked}=terms;
 // Only pass the public loan status with the scout's assessment. Dropping
 // it changes which calendar minutes42 uses after the transfer period.
 const candidate=known!==p&&p.loan?{...known,loan:true}:known;
 const proposed=offered?.role??offered?.role17;
 const forecast=modWorldRecruitment.minutes42(w,own,candidate,proposed);
 const period=forecast.next?'volgend seizoen':'dit seizoen';
 const minutes=(forecast.games?modUiShared.minuteShare49(forecast.share):'Geen duels')+' '+period;
 const role=playing?p.mood17?.role:proposed??forecast.role;
 const availability=p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':
  modWorldInternationalDuty.awayOnDuty(w,p)?'Op interlandreis':playing?
  modWorldEmergency.playable(w,own,p)?'Inzetbaar':'Niet inzetbaar':'Geen uitval gemeld';
 const interest=playing?(p.loan?'Gehuurd':'Eigen club'):signed?'Overstap vast':
  p.loan?'Verhuurd':offered?'In gesprek':school?'Eerste contract':locked?'Niet vrij':
  talent29.inspect(w,own,t,p)?.interest||'Onbekend';
 return {minutes,role,availability,interest}
}
function playerComparator(player,roster,w){
 const external=!roster.includes(player);
 const holder=$('#compareplayer');if(!holder)return;
 const own=roster.filter(p=>p.id!==player.id);
 const tracked=external?modUiMarketFilters.watchedPlayers(w).filter(({p})=>p.id!==player.id&&!roster.includes(p)):[];
 const candidates=own.concat(tracked.map(x=>x.p));if(!candidates.length)return;
 const shown=p=>roster.includes(p)?p:modWorldRecruitment.report9(w,w.teams[w.club],p);
 const profile=shown(player).profile;
 const pick=own.find(p=>p.profile===profile)||candidates[0];
 holder.innerHTML='<details><summary>Vergelijk met je selectie'+(tracked.length?' of verlanglijst':'')+'</summary><label>Vergelijk met<select id="comparewith">'+
  '<optgroup label="Eigen selectie">'+options(own.map(p=>[p.id,p.name+' · '+overall(p)]),pick.id)+'</optgroup>'+
  (tracked.length?'<optgroup label="Verlanglijst">'+options(tracked.map(({p})=>[p.id,p.name+' · '+modUiTransferTerms.grade20(w,p,'rating')]),pick.id)+'</optgroup>':'')+
  '</select></label><div id="comparestats"></div></details>';
 const select=$('#comparewith');
 function show(){
  const mate=candidates.find(p=>p.id===select.value)||pick;
  const pair29=[player,mate];
  const offers29=external?pair29.map(p=>comparisonTerms49(w,talent29.sourceOf(w,p.id).t,p,shown(p))):[];
  const stat29=(p,k)=>roster.includes(p)&&k!=='potential'?(k==='rating'?overall(p):p[k]):modUiTransferTerms.grade20(w,p,k);
  const knownCash=n=>Number.isFinite(n)?cash(n):'–';
  const earned29=(p,i)=>external?knownCash(offers29[i].weekly):cash(wage(p)*(p.loan?.share??1));
  const rows=[['Profiel',profile,shown(mate).profile],['Leeftijd',player.age,mate.age],['Kwaliteiten'],['Rating',...pair29.map(p=>stat29(p,'rating'))],
    ['Mogelijke piek',...pair29.map(p=>stat29(p,'potential'))],...Object.entries(attributes).map(([k,label])=>[label,...pair29.map(p=>stat29(p,k))]),
    ['Contract'],['Huidig contract',...pair29.map(p=>p.loan?'Huur':p.contract?modUiShared.quantity(p.contract,'seizoen','seizoenen'):'Vrij')],
    ...(external?[]:[['Waarde',...pair29.map(p=>cash(value(shown(p))))],['Eigen loonlast per week',...pair29.map(earned29)]])];
  if(external){
   const role=(x,i)=>x.playing?pair29[i].mood17?.role:x.offered?.role??x.offered?.role17??modWorldRecruitment.minutes42(w,w.teams[w.club],shown(pair29[i])).role;
   rows.push(['Beoogde rol',...offers29.map((x,i)=>modWorldDeals.roles17[role(x,i)]||'–')],
    ['Kosten'],['Voorstel',...offers29.map(x=>x.status)],['Looptijd',...offers29.map((x,i)=>x.playing&&pair29[i].loan?'Huur':x.years?modUiShared.quantity(x.years,'seizoen','seizoenen'):'–')],
    ['Transfersom',...offers29.map(x=>knownCash(x.transfer))],['Tekengeld',...offers29.map(x=>knownCash(x.sign))],
    ['Weekloon',...pair29.map(earned29)],['Totaal bij volle seizoenen',...offers29.map(x=>knownCash(x.total))]);
  }
  if(!external)rows.push(['Op het veld'],['Rating nu',...pair29.map(p=>overall(modCorePlayers.effective12(p)))],['Vrij bereik¹',...[player,mate].map(p=>freeRange(powerLimit(p,100))+'%')],
   ['Lengte van de richtlijn¹',...[player,mate].map(p=>fmt(100*aimRange(p,100)/W)+'%')],
   ['Gewicht t.o.v. bal',...[player,mate].map(p=>fmt(bodyMass(p)/.68,1)+' ×')],
   ['Bereik nu',...[player,mate].map(p=>freeRange(powerLimit(p))+'%')],
   ['Schotkracht nu',...[player,mate].map(p=>fmt(modCorePlayers.effective12(p).power,1))],
   ['Precisie nu',...[player,mate].map(p=>fmt(modCorePlayers.effective12(p).aim,1))],
   ['Richtingen nu',...[player,mate].map(p=>Math.round(2*Math.PI/angleIncrement(p)))],
   ['Bedenktijd nu',...[player,mate].map(p=>'+'+fmt(timeContribution(p),2)+' s')],
   ['Fitheid',...[player,mate].map(p=>modUiShared.fitness49(p.fit)+'%')]);
  if(!external&&!w.custom&&player.mood17&&mate.mood17){
   const t=w.teams[w.club], pair=[player,mate];
   const totals=pair.map(p=>modWorldCareer.usage14.summary(w,p,w.year,t.id));
   const roles=pair.map(p=>modWorldDeals.relations21.summary(w,t,p));
   const performance=pair.map(p=>squad14.perf(w,t,p));
   const evidence=pair.map(p=>modWorldDeals.evidence24(p));
   rows.push(['Ervaring en vorm'],['Ervaring · duels',...pair.map(p=>modWorldDeals.experience24(p))],
    ['Leiderschap',...pair.map(p=>Math.round(modWorldDeals.relations21.leadership(p)*100)+'/100')],
    ['Vertrouwen in jou',...pair.map(p=>Math.round(modWorldDeals.relations21.bond(t,p))+'/100')],
    ['Spreiding³',...evidence.map(e=>e.spread==null?'–':fmt(e.spread,1))],
    ['Knock-out³',...evidence.map(e=>e.cup>=3?fmt(e.knockout,1)+' ('+e.cup+')':'–')],
    ['Beschikbaar',...pair.map(p=>modWorldEmergency.playable(w,t,p)?'Ja':'Nee')],
    ['Blessures²',...pair.map(p=>p.med12?.injuries?.length??0)],
    ['Dit seizoen'],['Basisplaatsen',...totals.map(u=>u.starts)],['Ingevallen',...totals.map(u=>u.subIn)],
    ['Minuten',...totals.map(u=>modCoreMatchStats.minuteText21(u.minutes))],['Aandeel',...totals.map(u=>u.share==null?'–':fmt(100*u.share)+'%')],
    ['Doelpunten',...performance.map(u=>u.goals??'–')],
    ['Assists',...performance.map((u,i)=>u.games===totals[i].games?u.assists??'–':'–')],
    ['Gem. cijfer',...performance.map(u=>u.grade==null?'–':fmt(u.grade,2))],
    ['Ratinggroei',...pair.map(p=>modUiPlayerProfile.gain12(w,p)??'–')],['Rol in de ploeg'],['Contractrol',...roles.map(r=>r.contract)],
    ['Beoogd',...roles.map(r=>r.plan)],['Inzet',...roles.map(r=>r.actual)],['Tevreden',...roles.map(r=>r.score+'/100')]);
  }
  $('#comparestats').innerHTML=(external?'':'<p>'+esc(modUiPlayerProfile.specialties49(pair29))+'</p>')+playerGrid49(player.name,mate.name,rows)+(external?comparisonHelp49():'<small>¹ Bij volle kracht en volledige fitheid. Bereik en richtlijn als deel van het veld, zonder botsingen. ² Alle geregistreerde blessures. Prestaties en minuten gelden voor je eigen club dit seizoen. ³ Laatste 16 cijfers. Spreiding vanaf vijf cijfers, knock-outgemiddelde vanaf drie knock-outduels.</small>');
 }
 select.onchange=show;show();
}

return {opponentReport,playerComparator,comparisonTerms49,comparisonUse49,playerGrid49,comparisonHelp49};
})();
