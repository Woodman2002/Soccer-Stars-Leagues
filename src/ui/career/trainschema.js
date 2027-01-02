// Identification stays on the player. Positions can change while a
// substitute has a programme or while the club changes its match plan.
function blockDays49(team,p,plan,completed=false){
 const {slots49,steps49,health21}=modWorldTraining;
 const start=completed?plan.day-28:plan?.start21??w.day;
 const season=completed?{...w,year:plan.year}:w;
 const slots=slots49(w,plan);
 const rows=Array.from(slots,(key,i)=>{
  const day=start+4*(i+1),stamp=esc(dateLabel(season,day));
  if(completed||!'+-'.includes(key))
   return '<div><b>'+stamp+'</b><span>'+esc(steps49[key]||steps49['?'])+'</span></div>';
  const f=health21.conflict49(w,team,day);
  const note=f?'Wedstrijd '+(day===f.day?'die dag':'de dag erna'):
   p.loan?.end42&&day>=p.loan.end42?'Huur eindigt eerder':
   awayOnDuty(w,p)&&day<=w.nationalCamp.end?'Interlandreis gepland':'';
  return '<label'+(note?' class="clash49"':'')+'><input type="checkbox" data-dose49="'+i+'"'+(key==='+'?' checked':'')+(day<=w.day?' disabled':'')+
   (note?' data-clash="1"':'')+'><span>'+stamp+'</span>'+(note?'<small>'+esc(note)+'</small>':'')+'</label>';
 }).join('');
 return '<div class="slots49"'+(completed?'':' data-learner49="'+esc(p.id)+'"')+'>'+rows+'</div>';
}
function course49(team,p,v){
 const fee=trainingFee(p),plan=w.training,b=p.life20?.block24;
 const previous=b&&b.club===team.id?'<details class="fold12"><summary>Laatste rapport · '+
  esc(attributes[b.attr])+' '+b.before+' → '+b.after+'</summary>'+
  quiet('S'+b.year+' · '+dateLabel({...w,year:b.year},b.day)+' · '+quantity(b.sessions,'sessie','sessies')+
   (b.paid49!=null?' · betaald '+cash(b.paid49):''))+
  (b.slots49?blockDays49(team,p,b,true):quiet('Per dag niet bijgehouden.'))+'</details>':'';
 if(plan&&(plan.id!==p.id||!Number.isFinite(plan.start21))){
  const i=team.roster.findIndex(q=>q.id===plan.id);
  return previous+quiet(esc(plan.name)+' · '+esc(attributes[plan.attr])+' · rapport '+dateLabel(w,plan.due))+
   (i>=0&&plan.id!==p.id?btn('player:'+i+':Groei','Lopend blok openen','tiny'):'');
 }
 const trainable=Object.entries(attributes).filter(([attr])=>p[attr]<99);
 const reason=team.absent9?.includes('training')?'Bouw eerst een trainingsveld.':p.injuredUntil>w.day?'Tijdens revalidatie is geen extra training mogelijk.':team.course12?'De staf begeleidt al een trainingsblok.':w.finished||w.day>end16(w)-28?'Dit seizoen is er geen ruimte meer voor vier weken training.':p.trainingYear===w.year&&p.blocks>=2?'Beide trainingsblokken voor dit seizoen zijn besteed.':!trainable.length?'Alle eigenschappen zijn volledig ontwikkeld.':team.cash<fee?'Onvoldoende clubgeld voor deze training.':!modWorldLicence.permit11(w,team,'project',fee,0).ok?'De club mag dit trainingsblok financieel niet aangaan.':'';
 if(!plan&&reason)return previous+quiet(reason);
 const pressure=!plan&&modWorldFinance.payPressure44(w,team,null,{fee});
 const load=modCorePlayers.exert12({age:p.age,fit:100,stamina:p.stamina},2);
 const intro='<div class="blockPrice49"><b>'+(plan?esc(attributes[plan.attr]):'Vier weken')+'</b>'+
  (plan?(plan.paid49!=null?'<span>Betaald '+cash(plan.paid49)+'</span>':''):'<span>'+cash(fee)+'</span>')+'</div>'+
  (plan?quiet('Rapport op '+dateLabel(w,plan.due)+' · '+quantity(plan.trained21??0,'sessie')+' voltooid · '+(plan.rest21??0)+' overgeslagen'):
   label('Wat wil je trainen?','<select id="trainattr">'+options(trainable,'aim')+'</select>'));
 const explanation='<details class="fold12"><summary>Belasting en resultaat</summary>'+
  quiet('Bij volle fitheid kost een sessie ongeveer '+load.toLocaleString('nl-NL',{maximumFractionDigits:1})+
   ' fitheidspunten. De staf slaat de sessie over bij overbelasting, revalidatie, een oproep of een wedstrijd op die dag of de dag erna.')+
  quiet('De staf rekent met gemiddelde aanleg en inzet. Een voltooide sessie vervangt die dag de gewone oefening en telt direct mee. De jaarlijkse beoordeling houdt rekening met de vervangen oefentijd. Je ziet alleen hele punten terug. Een speler kan ook gelijk blijven.')+
  quiet('Zonder boeking traint hij gewoon mee. Je kunt vier weken lang één speler extra begeleiden. De prijs blijft gelijk bij uitval of vertrek.')+'</details>';
 return previous+intro+blockDays49(team,p,plan)+
  '<div class="blockOutlook49" role="status" aria-atomic="true"><p class="dose49"></p><p class="yield49"></p></div>'+
  (plan?quiet('Aanpassen is gratis. Je krijgt geen geld terug.'):quiet('Vaste prijs, ook als sessies uitvallen.'))+
  (pressure?'<p class="warning17">'+esc(modUiAccounts.payText44(pressure,w))+' Je kunt de training uitstellen.</p>':'')+
  (plan?btn('train:'+v+':dose','Schema aanpassen','blockBook49'):btn('train:'+v,'Training boeken · '+cash(fee),'blockBook49'))+explanation;
}
function bindCourse49(d){
 const schedule=d.querySelector('[data-learner49]');if(!schedule)return;
 const instruction=d.querySelector('.dose49'),goal=d.querySelector('#trainattr');
 const club=me(),p=club.roster.find(a=>a.id===schedule.dataset.learner49);
 if(!p)return;
 function read49(){
  const checks=Array.from(schedule.querySelectorAll('input:checked:not(:disabled)'));
  const busy=checks.filter(q=>q.dataset.clash).length,active=checks.length-busy;
  const key=goal?.value||w.training?.attr;
  const score=modWorldDeals.practiceForecast49(w,club,p,key,active);
  const target=d.querySelector('.yield49');
  const book=d.querySelector('.blockBook49');
  // During a paid block the coach may still opt for rest on every remaining day.
  book.disabled=goal?!checks.length:!schedule.querySelector('input:not(:disabled)');
  const gain=score>0&&score<.01?'minder dan 0,01':score?.toLocaleString('nl-NL',{maximumFractionDigits:2});
  target.textContent=active&&score!=null?quantity(active,'vrije sessie','vrije sessies')+' · De staf schat de groei in '+
   attributes[key].toLowerCase()+' op '+gain+' punt. De waarde kan gelijk blijven.':
   busy?'Op deze dagen kan hij waarschijnlijk niet trainen.':goal?'Kies minstens één dag om te boeken.':'';
  instruction.textContent=checks.length?quantity(checks.length,'sessie','sessies')+' gepland'+
   (busy?' · '+busy+(busy===1?' lijkt te vervallen':' lijken te vervallen'):''):
   book.disabled&&!goal?'Geen dagen meer om aan te passen.':'Geen extra sessies gepland.';
 }
 if(goal)goal.onchange=read49;
 schedule.onchange=read49;read49();
}
function requestCourse49(d,p){
 const schedule=d.querySelector('[data-learner49]');
 if(schedule?.dataset.learner49!==p?.id)return null;
 const slots=Array(7).fill('-');
 for(const el of schedule.querySelectorAll('input:checked'))slots[Number(el.dataset.dose49)]='+';
 return slots.join('');
}
