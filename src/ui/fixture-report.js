// ui/fixture-report.js
const modUiFixtureReport=(()=>{
const {btn,modal,crest,byId,esc}=modUiShared;
const {matchDetail}=modUiStatistics;
const {dateLabel,fixtureName}=modWorldCareer;
const {cash}=modUiShared;
// Public scoreline for the analysis centre and the full result.
function expandable346(f){
 return !f.forfeit14&&f.goals?.length>2&&f.sc.every((v,s)=>f.goals.filter(g=>g.side===s).length===v);
}
function score49(f,names,teams,club){
 const badges=teams.map((t,s)=>{
  const id=s?f.a:f.h,team=club?.(id);
  const label=crest(team||t,'ticket-crest')+'<b>'+esc(names[s])+'</b>';
  const kit=team||t;
  const edge=kit&&!kit.nat?modUiPrestige.color(kit):s?'#ffa36e':'#8de6bd';
  return '<div style="--kit346:'+edge+'">'+(team?btn('clubview:'+esc(id),label,'inlineClub345'):label)+'</div>';
 });
 const result=f.sc.join(' – ');
 const tally=expandable346(f)?'<button class="score346" aria-label="'+result+' · alle doelpunten">'+result+'</button>':result;
 const score='<div class="fixture-pair">'+badges[0]+'<strong>'+tally+'</strong>'+badges[1]+'</div>';
 const tie=[f.aggregate?'Tweeluik '+f.aggregate.join('–'):'',f.pens?f.pens.join('–')+' na strafschoppen':f.forfeit14?null:f.resolution].filter(Boolean).join(' · ');
 const outcome=modWorldCareer.waitOutcome49(f,names[[f.h,f.a].indexOf(f.winner)])||f.outcome;
 return score+(tie?'<p>'+esc(tie)+'</p>':'')+(outcome&&!f.forfeit14?'<h3>'+esc(outcome)+'</h3>':'');
}
function attendance49(f,home){
 const s=f.sales9;
 const attendance=Number.isFinite(f.attendance)&&Number.isFinite(f.capacity)?
  '<p>'+f.attendance.toLocaleString('nl-NL')+' van '+f.capacity.toLocaleString('nl-NL')+' plaatsen bezet.</p>':'';
 const figures=s&&Number.isFinite(s.revenue)&&Number.isFinite(s.organisation)?
  '<div class="moneyrow"><span>Organisatiekosten</span><b>'+cash(s.organisation)+'</b></div>'+
  '<div class="moneyrow"><span>Shirts en sjaals vóór inkoop</span><b>'+cash(s.revenue)+'</b></div>'+
  '<small>De verkoop telt mee voor de clubkas. Thuis spelen geeft geen vaste schotbonus. De reisduur is onbekend en telt niet mee voor de fitheid.</small>':'';
 const gate=f.gate?'<p>'+esc(home)+' ontvangt '+cash(f.gate)+' extra aan de poort.</p>':'';
 const content=attendance+modUiShared.crowdReport(f)+gate+figures;
 return content?'<details class="matchGate49"><summary>Bezoek en opbrengst</summary>'+content+'</details>':'';
}
function halfTime49(f){
 const goals=f.periods?.find(p=>p.half===1)?.score;
 return !f.forfeit14&&Array.isArray(goals)&&goals.length===2&&goals.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=f.sc[i])?
  '<p class="halfTime49">Ruststand '+goals.join('–')+'</p>':'';
}
function fixtureReport(f,year,identity,playerLink,club){
 if(!f?.sc)return;
 const teams=[f.h,f.a].map(id=>byId[id]),names=teams.map((t,s)=>identity?.([f.h,f.a][s])||club?.([f.h,f.a][s])?.name||t?.name||[f.h,f.a][s]);
 const score=score49(f,names,teams,club),links={};
 const available=names.flatMap((name,i)=>{
  const n=f.forfeit14?.available?.[i];
  return Number.isInteger(n)&&n>=0?[esc(name)+' · '+modUiShared.quantity(n,'speler')]:[];
 });
 const prize=(Array.isArray(f.prizes)?f.prizes:[]).flatMap((fee,i)=>fee?['<p>'+esc(names[i])+' ontvangt '+cash(fee)+' prijzengeld.</p>']:[]).join('');
 const banner='<section class="result346"><p class="matchStamp49">'+modUiNavigation.icon('Kalender')+esc(fixtureName(f))+' · '+esc(dateLabel({year,aug16:f.aug16},f.day))+'</p>'+score+halfTime49(f)+'</section>';
 modal('Wedstrijduitslag',banner+
 (f.type==='league'&&f.withdrawn22?'<p>Een van de clubs is uit de competitie genomen. Deze uitslag telt niet mee voor de stand.</p>':'')+
 (f.forfeit14?'<h3>Reglementaire uitslag</h3><p>De wedstrijd is niet gespeeld. '+esc(f.forfeit14.reason||'')+'</p>'+(available.length?'<h4>Beschikbare spelers</h4><p>'+available.join('<br>')+'</p>':''):'')+
 (f.forfeit14?'':matchDetail(f,names,playerLink,links))+prize+attendance49(f,names[0])+btn('close','Verder','primary'));
 bindReport346(f,names,links);
 if(!identity&&f.film21)document.querySelector('#sheet .a21-film')?.insertAdjacentHTML('afterend','<small class="note20">Na dit seizoen blijft één wedstrijdopname bewaard.</small>');
}

function bindReport346(f,names,links){
 if(expandable346(f)){
  const button=document.querySelector('#sheet .fixture-pair .score346'),log=document.querySelector('#sheet .allGoals49');
  if(button&&log)button.onclick=()=>{
   log.open=true;
   log.querySelector('summary').focus({preventScroll:true});
   log.scrollIntoView({block:'start'});
  };
 }
 modUiTeamPicker.titleBreak49('Wedstrijd');
 modUiReview.bindFilm21(f,names,links);
}
return {fixtureReport,score49,bindReport346};
})();
