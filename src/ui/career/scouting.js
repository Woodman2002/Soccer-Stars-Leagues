let compare29=[],opponent29='',draft29=null;
function statRow29(k,v){return '<div class="stat29"><span>'+esc(k)+'</span> <b>'+esc(v)+'</b></div>'}
function baseline29(t,p){
 const home=t===me(),read=modWorldDeals.potential12(w,me(),p),start=p.school29;
 const now=home?overall(p):range20(p,'rating');
 const delta=home&&Number.isFinite(start?.[1])&&Number.isFinite(start?.[2])?overall(p)-start[2]:null;
 const change=delta==null?'':(delta===0?'ongewijzigd':(delta>0?'+':'')+delta)+' sinds S'+start[1];
 return {now,change,home,read,range:read.low+'–'+read.high}
}
function notice29(t,p){
 const {own,seen,invited,known,due}=talent29.disclosed49(p.race29,w.club,t===me());
 const interest=p.interest29;
 const rumor=t===me()&&interest&&w.day-interest[1]<9&&windowOpen(w)&&!known?name(interest[0])+' volgt hem':'';
 const now=(invited||!!own)&&due===w.day;
 const by=due?dateLabel(w,now?due:Math.max(0,due-1)):'';
 const talk=seen.find(o=>o.notice===2);
 const status=known?(own?(talent29.approval42(w,t,own)?'Jouw goedkeuring nodig':own.coach42?'Voorstel via trainer':'Voorstel gedaan'):talk?'Wil met je praten':invited?'Vraag van zaakwaarnemer':'Ander aanbod')+' · '+(now?own&&!invited?'besluit bij doorgaan':'reageer vóór doorgaan':own?'besluit '+dateLabel(w,due):'reageer t/m '+by):rumor;
 const callback=!known&&talent29.returning45(w,p,me());
 return {own,seen,known,rumor,due,by,talk,status:callback?'Champions League · Nieuw contact':status,callback,now}
}
function details29(t,p){
 const u=notice29(t,p);
 if(!u.known)return u.rumor?quiet(u.rumor+'. Je staf weet nog niets over een concreet voorstel.'):'';
 return '<div class="signal29">'+u.seen.map(o=>o.notice===2?'<p>“'+esc(name(o.club))+' biedt me '+cash(o.weekly)+' per week voor '+o.years+' jaar. Ik wil ook graag hier verder. Wat bieden jullie me?”</p>':'<p>'+esc(name(o.club))+' heeft een aanbod gedaan. De voorwaarden zijn niet bekend.</p>').join('')+
 (u.own?statRow29('Jouw voorstel',cash(u.own.weekly)+'/wk · '+u.own.years+' jr'):'')+
 '<b>'+esc('Besluit op '+dateLabel(w,u.due))+'</b><small>'+esc(u.now?'Bij doorgaan beslist hij meteen. Je kunt je voorstel nog aanpassen of indienen.':'Je kunt t/m '+u.by+' een voorstel doen of aanpassen.')+'</small></div>'
}
// Show the measured change and the staff's projection separately.
// Neither a scout nor the club's own coach knows the player's hidden aptitude.
function meter346(title,value,icon,level,maximum){
 const progress=Number.isFinite(level)&&maximum>0?
  '<span class="meterBar346" aria-hidden="true"><i style="width:'+Math.min(100,Math.max(0,100*level/maximum))+'%"></i></span>':'';
 return '<div class="meter346">'+(icon===5?picture346(5):ico(icon))+
  '<span>'+esc(title)+'</span><b>'+esc(value)+'</b>'+progress+'</div>';
}
function savedStar346(){
 return '<span aria-label="Op verlanglijst" class="saved346">'+ico('star')+'</span>';
}
function refreshReportStars346(owner,id){
 const panel=$('.reports346');
 if(!panel||panel.dataset.club346!==w.club)return false;
 // Only these stars depend on the watchlist. Keep the actual button on
 // which the dialog opened so closing the profile can return focus to it.
 const saved=w.watchlist?.some(x=>x.id===id);
 for(const row of panel.querySelectorAll('.discover346')){
  if(row.dataset.act!=='bid:'+owner+':'+id)continue;
  const label=row.querySelector('.profile346>b'),star=label.querySelector('.saved346');
  if(!saved)star?.remove();
  else if(!star)label.insertAdjacentHTML('afterbegin',savedStar346());
 }
 return true;
}
function notes346(more){
 return more?'<span class="notes346">'+more+'</span>':'';
}
function discover346(p,t,action,{now,peak,bio,more='',youth=false}){
 const star=w.watchlist?.some(x=>x.id===p.id)?savedStar346():'';
 return btn(action,portrait346(p,t,youth)+
  '<span class="profile346"><b>'+star+esc(p.name)+'</b><span>'+flag(p.nat)+p.age+' jr · '+esc(bio)+'</span></span>'+
  '<span class="marks346"><span>Rating'+ratingChip346(now)+'</span><span>Mogelijke piek<b>'+esc(peak)+'</b></span></span>'+
  notes346(more),'item15 discover346');
}
function schoolNotes346(t,p,z){
 const u=notice29(t,p),plan=z.home&&talent29.schoolChoice49(w,t,p);
 return [z.change?'Rating '+esc(z.change):'',p.injuredUntil>w.day?'Geblesseerd':'',plan?schoolPlan49[plan]:''].filter(Boolean).join(' · ')+
  (u.status?'<em class="attention29">'+esc(u.status)+'</em>':'');
}
function schoolRow29(t,p){
 const z=baseline29(t,p),more=schoolNotes346(t,p,z);
 const bio=z.home?p.profile:t.name+' · '+modWorldRecruitment.report9(w,me(),p).profile;
 return discover346(p,t,'academy14:inspect:'+p.id,{now:z.now,peak:z.range,bio,more,youth:true});
}
const schoolPlan49={invite:'Uitnodiging voor volgend seizoen',release:'Geen nieuwe opleidingsplek',reset:'Aan de staf overlaten'};
function schoolPolicy49(t,p){
 const choice=talent29.schoolChoice49(w,t,p),reason=talent29.schoolDecision49(w,t,p);
 const title=schoolPlan49[choice]||'Laat de staf beoordelen';
 const button=k=>choice===k||!choice&&k==='reset'?'':btn('academy14:'+k+':'+p.id,schoolPlan49[k],'tiny');
 return '<b>Na dit seizoen · '+esc(title)+'</b>'+
  (reason?quiet(reason):quiet('Een uitnodiging houdt een plek open als de opleiding doorgaat en hij bij de wissel jonger dan 21 is. Hij kan weigeren. Zonder plek kan hij elders verder, een club zoeken of stoppen.')+
   '<div class="actions">'+button('invite')+button('release')+button('reset')+'</div>'+
   (choice?quiet('Je kunt dit nog aanpassen. Andere clubs mogen bieden. Je trainer biedt hem geen profcontract aan zolang jij deze keuze laat staan.'):''));
}
function schoolPlaces49(t,x,n){
 const F=modWorldFacilities,j=F.job(t,'academy'),count=modWorldLoans.availablePlaces(w,t);
 const work=j?statRow29('Werk aan de opleiding',Math.floor(F.progress(w,j).pct*100)+'% gereed')+
  statRow29('Oplevering',new Date(j.finish*86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}))+
  quiet((x.a?'De opleiding blijft in gebruik. ':'Het complex is nog dicht. ')+(j.type==='upgrade'?'Niveau '+j.level+' gaat pas bij oplevering in.':'De staat verbetert bij oplevering.')):'';
 const pupils=x.a?statRow29('Zonder profcontract',n)+statRow29('Staat opleiding',F.state(t,'academy').toLocaleString('nl-NL',{maximumFractionDigits:1})+'/100')+
  statRow29('Bruikbaar niveau',x.a.toLocaleString('nl-NL',{maximumFractionDigits:1})+' van '+F.level(t,'academy'))+
  statRow29('Netwerk en bereik',Math.round(100*x.reach)+'/100')+
  statRow29('Verwachte nieuwe spelers',talent29.expected49(t,x).toLocaleString('nl-NL',{maximumFractionDigits:1})+' per lichting')+
  quiet('Gemiddelde bij de huidige staf, voorzieningen en reputatie. De instroom varieert en kan nul zijn. Er is geen vast aantal jeugdplaatsen. Je staf beoordeelt de volgende lichting '+(w.academy14?'op '+dateLabel(w,1)+'.':'bij de seizoenswissel als de opleiding open blijft.')):'';
 return '<details class="fold29" id="schoolPlaces49"><summary>Bezetting en instroom'+(j?' · in aanbouw':'')+'</summary>'+pupils+work+
  statRow29('Vrije rugnummers',Math.max(0,count)+' van 99')+
  quiet((count<=0?'Alle rugnummers zijn bezet. ':'')+'Alleen profs hebben een rugnummer nodig. Uitgeleende spelers en getekende latere aanwinsten houden een nummer vrij.')+'</details>';
}
function cost29(t){
 const b=talent29.overhead(t),a=t.alumni29||{},f=t.flows||{},l=t.ledger||{};
 const season=modWorldFinance.settlement(w,t),F=modWorldFacilities;
 const projects=(t.projects9||[]).filter(x=>x[0]===w.year&&['scouting','academy'].includes(x[2]));
 const pros=t.roster.filter(p=>p.school29?.[4]===t.id&&!p.loan);
 return '<details class="fold29"><summary>Kosten en opbrengsten</summary>'+
 '<h4>Dit seizoen</h4>'+statRow29('Bouw in beide afdelingen',cash(sum15(projects.map(x=>+x[4]||0))))+
 statRow29('Betaalde scoutopdrachten',cash(f.missions29||0))+statRow29('Tekengeld jeugdcontracten',cash(f.academyFee29||0))+
 statRow29('Hier getekende talenten in je ploeg',cash(sum15(pros.map(wage)))+'/wk')+
 statRow29('Opleiding dit seizoen',cash(season.school29))+statRow29('Scoutingsnetwerk dit seizoen',cash(season.network29))+
 quiet('Raming met de al verstreken tijd tegen de oude tarieven. Lopend werk telt mee na oplevering.')+
 '<h4>Bij een vol jaar op de huidige tarieven</h4>'+statRow29('Opleiding en begeleiding',cash(b.teaching))+statRow29('Scoutingsnetwerk',cash(b.network))+
 statRow29('Vorig boekjaar samen',l.school29!=null&&l.network29!=null?cash(l.school29+l.network29):'–')+
 statRow29('Onderhoud opleiding',cash(F.expense(t,'academy')))+statRow29('Onderhoud scouting',cash(F.expense(t,'scouting')))+
 (season.groundCare46?quiet('Onderhoud vóór de gezamenlijke korting voor de club.'):'')+
 quiet('Exploitatie valt onder bedrijfskosten. Onderhoud staat apart. Opdrachten vallen onder projecten en tekengeld onder contractkosten. De lonen tellen al mee in de loonsom.')+
 '<h4>Sinds de start van de registratie</h4>'+statRow29('Eigen jeugd gecontracteerd',a.promoted||0)+statRow29('Daarvan gedebuteerd',a.played||0)+statRow29('Uit andere opleidingen',a.other||0)+statRow29('Elders getekend',a.lost||0)+statRow29('Gestopt na de opleiding',a.stopped42||0)+statRow29('Na opleiding op vrije markt',a.released||0)+statRow29('Daarvan een profcontract',a.trialContracts||0)+statRow29('Eigen jeugd verkocht',a.sold||0)+statRow29('Verkoopsommen',cash(a.sales||0))+
 quiet('Verkoopsommen na doorverkoopdelen, inclusief nog te ontvangen termijnen. Dit is geen nettowinst.')+
 '<div class="actions">'+jump('Bestuur','Accommodatie','Investeren')+jump('Geld','','Clubkas')+'</div></details>'
}
function intakeStatus49(t,x,n){
 if(!x.a)return modWorldFacilities.job(t,'academy')?'De opleiding is in aanbouw. De staf bekijkt de eerste lichting na oplevering.':'Bouw eerst een jeugdopleiding. Nieuwe kandidaten komen pas bij een volgende lichting.';
 if(w.academy14){
  const date=new Date(epoch16(w)+86400000).toLocaleDateString('nl-NL',{day:'numeric',month:'long',timeZone:'UTC'});
  return (w.day===0?'Morgen, '+date+',':'Op '+date)+' zie je hier of er spelers in de eerste lichting zitten.';
 }
 const a=t.intake14;
 if(a?.year!==w.year||a.new29==null)return n?'Je staf beoordeelt de spelers ieder seizoen.':'Er zijn nu geen spelers zonder profcontract. De staf bekijkt de volgende lichting bij de seizoenswissel.';
 if(w.year===1&&!a.new29)return 'Geen nieuwe spelers in de eerste lichting. Bij de seizoenswissel volgt een nieuwe beoordeling.';
 const report=w.year===1?quantity(a.new29,'speler')+' in de eerste lichting.':a.new29+' nieuw · '+a.kept29+' gebleven · '+a.exited29+' vertrokken bij de seizoenswissel.';
 return report+(!n&&(a.new29||a.kept29)?' Er zijn nu geen spelers zonder profcontract.':'');
}
function campus29(){
 const t=me(),x=talent29.staff(t),own=talent29.list(w,t).slice(),all=talent29.prospects(w,t);
 for(const other of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))if(other!==t)for(const p of talent29.list(w,other))
  if(p.race29?.offers.some(o=>o.club===t.id)&&!all.some(z=>z.p===p))all.push({t:other,p});
 const hot=(s,p)=>Number(!!notice29(s,p).status);
 own.sort((u,v)=>hot(t,v)-hot(t,u)||overall(v)-overall(u));
 all.sort((u,v)=>hot(v.t,v.p)-hot(u.t,u.p)||modWorldDeals.potential12(w,t,v.p).estimate-modWorldDeals.potential12(w,t,u.p).estimate);
 const F=modWorldFacilities,academy=F.level(t,'academy'),network=F.level(t,'scouting');
 const badges='<div class="meters346">'+meter346('Opleiding',x.a?'Niv. '+academy:'Geen','school',academy,10)+
  meter346('Jeugdtrainer',x.a?x.coach.youth+'/99':'–','coach',x.a?x.coach.youth:null,99)+
  meter346('Scouting',x.sc?'Niv. '+network:'Extern','scout',network,10)+'</div>';
 const explain='Je mag je eigen jeugd het hele seizoen een profcontract aanbieden. Zonder contract kan een speler in de transferperiode ook direct bij een andere club tekenen. Zijn zaakwaarnemer kan na een afwijzing of in de laatste transferperiode zelf bij bekende clubs informeren. Je krijgt niet altijd een waarschuwing.';
 const signed=t.roster.filter(p=>p.school29?.[4]===t.id);
 const next=x.a&&!w.academy14&&t.intake14?.year===w.year&&t.intake14.new29!=null?
  '<span>Volgende lichting bij de seizoenswissel</span>':'';
 const header='<header class="academyHero346"><h2>'+ico('school')+'Eigen jeugd · '+own.length+'</h2>'+
  quiet(intakeStatus49(t,x,own.length))+next+'</header>';
 const staff='<div class="school346">'+modUiGround.supportCard(w,t,'academy')+
  schoolPlaces49(t,x,own.length)+cost29(t)+'</div>';
 return '<section class="hub29 academy346">'+header+badges+staff+
  '<div class="talents346">'+(own.length?'<h3>Talentontwikkeling</h3>':'')+own.map(p=>schoolRow29(t,p)).join('')+
  (!x.a&&!F.job(t,'academy')?jump('Bestuur','Accommodatie','Jeugdopleiding bouwen','primary'):'')+
  (own.length?'<details class="fold29"><summary>Wanneer kan ik een profcontract aanbieden?</summary>'+quiet(explain)+'</details>':'')+
  firstSteps29(t)+(signed.length?'<details class="fold29"><summary>In je selectie · '+signed.length+'</summary>'+signed.map(p=>line15(esc(p.name),overall(p),esc(name(p.school29[0]))+' · eerste contract S'+p.school29[3],'player:'+t.roster.indexOf(p))).join('')+'</details>':'')+'</div></section>'+
  panel('Ontdekt bij andere clubs · '+all.length,(all.length?
    quiet((windowOpen(w)?'Je kunt nu een eerste profcontract aanbieden.':'Je kunt weer bieden zodra de transfermarkt opent.')+' Je netwerk geeft een eerste, onzekere indruk. Open een naam om de speler te volgen of een scout te sturen.')+
    slice20(all,z=>schoolRow29(z.t,z.p)):quiet('Je netwerk heeft op dit moment geen andere kandidaten gevonden.')),'hub29 prospects346')+
  links346([['Scout','Rapporten','file','Rapporten'],['Transfers','Shortlist','star','Verlanglijst'],['Selectie','Planning','calendar','Planning'],['Bestuur','Accommodatie','school','Accommodatie']]);
}
function observeHealth29(p){
 const list=p.med12?.injuries||[],h=list[0],e=modWorldDeals.evidence24(p);
 const latest=(p.life20?.marks24||[]).slice(-5);
 const status=p.injuredUntil>w.day?'Lopend · '+modWorldTraining.health21.interval14(me(),p,w.day).text:'';
 return (e.n&&latest.length?statRow29(latest.length===1?'Laatste beoordeling':'Laatste '+latest.length+' beoordelingen',(latest.reduce((s,n)=>s+Math.abs(n),0)/10/latest.length).toFixed(1).replace('.',',')+'/10'):'')+
 (h?'<details class="fold29"><summary>'+esc('Blessures · '+list.length+' geregistreerd')+'</summary>'+list.slice(0,5).map(x=>statRow29('S'+x.year+' · '+x.kind,x===h&&status?status:Number.isFinite(x.days)?quantity(x.days,'dag','dagen'):'Duur onbekend')).join('')+'</details>':quiet(status||'Geen blessures geregistreerd.'))
}
function proposal29(t,p){
 const mine=me(),u=notice29(t,p),z=baseline29(t,p),old=u.own;
 const role=z.home?p.profile:modWorldRecruitment.report9(w,mine,p).profile;
 const metrics=modUiPlayerProfile.identity49(w,p,t,{role,own:z.home})+
  statRow29('Mogelijke piek',z.range)+(z.change?statRow29('Rating',z.change):'');
 const props=Object.keys(attributes).map(k=>statRow29(attributes[k],z.home?p[k]:range20(p,k))).join('');
 const info=(z.home||modWorldMarket.scouting20(w,p)>=48?modWorldDeals.character20(p,w.day):'Persoonlijkheid nog onbekend');
 const offer=talent29.ask(w,mine,t,p);
 const pref=modWorldDeals.persona20(p,w.day);
 const priorities=[['speeltijd',pref.minutes],['zekerheid',pref.security],['loon',pref.money],['sportieve groei',pref.ambition],['trouw aan de club',pref.loyal]].sort((a,b)=>b[1]-a[1]);
 const strength=Object.keys(attributes).sort((a,b)=>(z.home?p[b]-p[a]:modWorldMarket.guess20(w,p,b)[2]-modWorldMarket.guess20(w,p,a)[2]));
 const exp=z.home&&p.development?.length?p.development.at(-1):null;
 modal(p.name,'<div class="hub29 juniorProfile346">'+metrics+details29(t,p)+quiet(info)+
  '<details class="fold29"><summary>Kwaliteiten en ontwikkeling</summary>'+props+
  quiet('Sterkste punt is '+attributes[strength[0]].toLowerCase()+'. Aandachtspunt is '+attributes[strength.at(-1)].toLowerCase()+'.')+
  (exp?statRow29('Ontwikkeling in S'+exp.year,exp.before+' → '+exp.after):'')+
  quiet('Perspectief is een mogelijke piek. Het vertrouwen in deze schatting is '+z.read.confidence+'%. De speler kan hoger of lager uitkomen.')+modUiPlayerProfile.outlook44(w,p)+
  (p.injuredUntil>w.day?quiet('Hij is nu geblesseerd.'):'')+observeHealth29(p)+'</details>'+
  (z.home?'':observation49(p))+'<div class="actions compareBtns29">'+(z.home?'':scoutLine49(p))+btn('story20:'+p.id,'Loopbaan','tiny')+btn('watchYouth29:'+p.id,w.watchlist?.some(x=>x.id===p.id)?'Ontvolgen':'Volg speler','tiny')+compareToggle49(p)+'</div>'+
  (z.home?'<details class="fold29"><summary>Verder in opleiding of afscheid</summary><div id="nextSchool49" aria-live="polite">'+schoolPolicy49(t,p)+'</div></details>':'')+
  '<h3>Eerste profcontract</h3><div id="youthAsk49" aria-live="polite"></div>'+
  (z.home||modWorldMarket.scouting20(w,p)>=48?quiet('Hij hecht vooral aan '+priorities[0][0]+' en '+priorities[1][0]+'.'):'')+
  '<div class="terms29">'+label('Weekloon (€)','<input id="wage29" type="text" required data-euros="1" data-min="1" inputmode="numeric" value="'+Math.round((old?.weekly||offer.weekly)*1000)+'">')+
  label('Looptijd','<select id="length29">'+options([1,2,3,4].map(y=>[String(y),y+' jaar']),String(old?.years||offer.years))+'</select>')+'</div><div id="preview29"></div></div>');
 const wageField=$('#wage29'),termField=$('#length29');
 let ownBid=!!old;
 function refresh(){
  const years=+termField.value;
  const valid=wageField.validity.valid&&readEuros49(wageField)>=1&&readEuros49(wageField)<=100000000;
  const q=talent29.ask(w,mine,t,p,valid&&ownBid?readEuros49(wageField)/1000:undefined,years);
  if(!ownBid&&Number.isFinite(q.indication)){
   wageField.value=Math.round(q.indication*1000);
   modUiShared.showEuros42($('#sheet'));
  }
  const weekly=q.weekly,ready=(!ownBid||valid)&&Number.isFinite(weekly)&&weekly>0&&weekly<=100000;
  const reason=!ready?'Vul een geldig weekloon in hele euro’s in.':talent29.blocked(w,mine,t,p,q);
  const ask=$('#youthAsk49');
  ask.innerHTML=statRow29('Rol',modWorldDeals.roles17[q.role])+
    statRow29('Einddatum bij akkoord',contract16(w,years+Number(w.day>=164)))+
    (Number.isFinite(q.indication)?statRow29('Looneis per week',cash(q.indication)):'')+
    (ownBid&&q.indication>0&&(!ready||weekly!==q.indication)?'<button type="button" class="tiny" id="useAsk49">Looneis overnemen</button>':'');
  if($('#useAsk49'))$('#useAsk49').onclick=()=>{ownBid=false;refresh();wageField.focus()};
  const frozen=old&&old.weekly===weekly&&old.years===years&&old.owner42;
  const estimate=Number.isFinite(q.route)?statRow29('Verwachte speeltijd',modUiShared.minuteEstimate49(q.minutes)+' min · '+modUiShared.minuteShare49(q.route))+
   quiet('De staf schat de speelruimte bij de huidige bezetting. '+(q.credibility<.65?'Andere rolafspraken of directe concurrenten maken deze rol minder geloofwaardig.':'De speler beoordeelt zijn kansen zelf.')):'';
  const pending=!old&&!p.contact45?.after&&p.contact45?.year===w.year&&p.contact45.clubs.includes(mine.id);
  const invite=reason&&talent29.canContact45(w,mine,t,p);
  const waiting=(pending||invite)&&ready&&reason&&reason===modWorldDeals.europe41(w,mine,p,t).reason;
  // A new season always starts on the ordinary calendar, even after
  // an old August save. A real bid has its own reply deadline above.
  const start=()=>new Date(epoch16({year:w.year+1})).toLocaleDateString('nl-NL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const call=u.callback?quiet('Je club heeft de Champions League gehaald. De zaakwaarnemer heeft weer contact opgenomen.'):
   pending||invite?(pending?quiet('Je belangstelling is doorgegeven.'):btn('academy14:call:'+p.id,'Belangstelling doorgeven','primary send29'))+
    quiet((invite&&waiting?'Bij plaatsing':'Als je club de Champions League haalt,')+' kan zijn zaakwaarnemer op '+start()+' terugkomen. De opleiding moet open blijven en de speler moet dan jonger zijn dan 21 jaar. Je doet geen bod en krijgt geen voorrang.'):'';
  const previous=talent29.previous44(p,mine.id,q);
  const reminder=previous?quiet('Hij wees bij jouw club voor deze rol en looptijd '+cash(previous[0])+' per week af'+
   (previous[4]!=null?' met '+cash(previous[4])+' tekengeld':'')+'. '+
   (talent29.reconsider44(previous,q)?'Je kunt opnieuw bieden.':'Je voorstel lijkt erop. Je kunt zelf bieden of de voorwaarden aanpassen.')):'';
  $('#preview29').innerHTML=(ready?reminder+(reason?'':modUiTransferTerms.squadOutlook.earlier49(w,mine,p,p.race29?.due??w.day,z.home))+statRow29('Tekengeld',cash(q.fee))+statRow29('Loon per volledig seizoen',cash(q.weekly*52))+
   modUiAccounts.commitment42(w,mine,p,{years,weekly,fee:q.fee}):'')+
   (reason&&!(pending&&waiting)?quiet(reason):'')+call+(reason?'':(frozen?quiet('Je voorstel ligt al bij de speler.'):btn('academy14:send:'+p.id,old?old.owner42?'Voorstel aanpassen':'Voorstel zelf bevestigen':'Profcontract aanbieden','primary send29')))+
   '<details class="fold29"><summary>Speeltijd en start contract</summary>'+estimate+
   quiet('Bij ondertekening sluit hij aan. Je betaalt meteen tekengeld en vanaf die dag loon.'+(w.day>=164?' De looptijd telt vanaf volgend seizoen.':'')+
    (windowOpen(w)?' Hij kan andere aanbiedingen afwachten.':' Je eigen jeugd mag ook buiten de transferperiode tekenen.'))+
   quiet('Plan zijn inzet via Selectie. Daar kun je ook een huurclub zoeken als verhuur mogelijk is.')+'</details>'
 }
 wageField.oninput=()=>{ownBid=true;refresh()};termField.onchange=refresh;refresh()
}
async function academyAction29(k,id){
 const z=talent29.locate(w,id),t=me();
 if(w.unemployed20||!z?.p||!talent29.seen(w,t,z.t,z.p)){toast('Deze speler is niet meer beschikbaar.');return true}
 const {p}=z;
 if(k==='inspect'){proposal29(z.t,p);return true}
 if(Object.hasOwn(schoolPlan49,k)){
  if(z.t!==t||!$('#nextSchool49'))return true;
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!talent29.decideSchool49(w,t,p,k)){toast(talent29.schoolDecision49(w,t,p)||'De opleidingskeuze is niet meer beschikbaar.');return true}
  await saveWorld(w);
  const policy=$('#nextSchool49');
  if(policy){
   policy.innerHTML=schoolPolicy49(t,p);
   policy.tabIndex=-1;
   policy.focus({preventScroll:true});
  }
  // Update every occurrence, including the shortlist and earlier reports.
  // Keep the original opener alive for the dialog's native focus return.
  const detail=notes346(schoolNotes346(t,p,baseline29(t,p)));
  for(const row of document.querySelectorAll('#app .discover346')){
   if(row.dataset.act!=='academy14:inspect:'+p.id)continue;
   row.querySelector('.notes346')?.remove();
   if(detail)row.insertAdjacentHTML('beforeend',detail);
  }
  return true
 }
 if(k==='call'){
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!talent29.contact45(w,t,z.t,p)){toast('Geen terugbelverzoek mogelijk.');return true}
  await saveWorld(w);proposal29(z.t,p);return true
 }
 if(k!=='send'||!$('#wage29')||!$('#length29'))return true;
 const fee=readEuros49($('#wage29')),years=+$('#length29').value;
 if(!Number.isSafeInteger(fee)||fee<=0)return true;
 submitting29=true;
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  const proposal=talent29.ask(w,t,z.t,p,fee/1000,years);
  if(!modUiAccounts.confirm42(w,t,p,proposal))return true;
  const error=talent29.offer(w,t,z.t,p,fee/1000,years);
  if(error){toast(error);return true}
  const result=p.race29?'Voorstel verstuurd. Besluit op '+dateLabel(w,p.race29.due)+'.':t.roster.includes(p)?p.name+' heeft getekend.':'Geen akkoord. Bekijk je inbox.';
  await saveWorld(w);$('#sheet').close();render();toast(result)
 }finally{submitting29=false}
 return true
}
function calendarYouth29(t,add){
 if(w.unemployed20)return;
 for(const other of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))for(const p of talent29.list(w,other)){
  if(!p.race29&&!p.contact45?.after)continue;
  const x=notice29(other,p);
  if(x.callback){
   const links=[['academy14:inspect:'+p.id,'Bekijk jeugdspeler']];
   const mail=w.news.findIndex(n=>n.year===w.year&&n.day===w.day&&n.youth29===p.id&&n.msg.includes('Champions League')&&modUiDesk.youthOffice49(w,n,p)===t.id);
   if(mail>=0)links.push(['letter:'+mail,'Lees bericht']);
   add(w.day,'person','Jeugdcontract',p.name+' · Nieuw contact','Na plaatsing voor de Champions League meldt de zaakwaarnemer zich opnieuw.',{links});
  }
  if(!x.known)continue;
  const links=[['academy14:inspect:'+p.id,'Voorstel bekijken']];
  const mine=x.own&&!talent29.approval42(w,other,x.own);
  if(x.now){
   add(w.day,'person','Jeugdcontract',p.name+(mine?' · voorstel gedaan':' · reageer nu'),
    mine?'Bij doorgaan beslist de speler.':'De zaakwaarnemer vraagt om een voorstel. Bij doorgaan beslist de speler.',{links,action:!mine,waiting:!!mine});
   continue
  }
  add(x.due-1,'person','Jeugdcontract',p.name+(mine?' · laatste aanpassing':' · reageer vandaag'),'De speler kiest op '+dateLabel(w,x.due)+'. '+(mine?'Je aanbod ligt er al.':'Je kunt nog een eerste profcontract aanbieden.'),{links,action:!mine});
  add(x.due,'person','Jeugdcontract','Besluit van '+p.name,'De speler weegt zijn opties af bij de start van de dag.',{links,waiting:!!mine})
 }
}
function compareToggle49(p){
 const active=compare29.includes(p.id);
 const label=active?'Uit vergelijking':'Vergelijken +';
 return '<button class="tiny" data-act="compare29:'+esc(p.id)+'" aria-label="'+label+' · '+esc(p.name)+'">'+label+'</button>'
}
function compareBtn29(p){
 return '<div class="actions compareBtns29">'+compareToggle49(p)+(compare29.length?jump('Scout','Vergelijken','Vergelijk ('+compare29.length+')','tiny'):'')+'</div>'
}
function bid29(p){
 const z=talent29.sourceOf(w,p.id);
 if(!z.p||z.t===me()||w.unemployed20)return '';
 const {t}=z,tr=talent29.tracking(w,p),prior=modWorldMarket.survey21(w,p).latest?.rows.find(x=>x.id===p.id);
 const obs=talent29.grades(w,me(),p),keys=Object.keys(attributes).sort((a,b)=>obs.g[b]-obs.g[a]);
 const estimate=talent29.inspect(w,me(),t,p);
 const q=estimate&&!p.loan&&!modWorldMarket.agreement14(w,p)&&modWorldDeals.contractQuote(obs.g,3),fee=estimate?.price||0;
 const limit=q&&modWorldMarket.permitBid11(w,me(),Math.round(fee),q.fee,q.weekly);
 const message=!limit?'':estimate.interest==='Laag'?'Interesse lijkt laag.':!limit.ok?'Dit voorstel lijkt buiten je budget te vallen.':'Dit lijkt betaalbaar. De uiteindelijke voorwaarden kunnen afwijken.';
 return '<div class="hub29">'+compareBtn29(p)+observation49(p)+
 '<details class="fold29"><summary>Scoutadvies · '+Math.round(obs.n)+'% informatie</summary>'+
 statRow29('Sterk · '+attributes[keys[0]],range20(p,keys[0]))+
 statRow29('Aandacht · '+attributes[keys.at(-1)],range20(p,keys.at(-1)))+
 statRow29('Mogelijke piek',range20(p,'potential'))+
 (prior?.outlook29?statRow29('Bij rapport'+(Number.isFinite(prior.basis29)?' · '+Math.round(prior.basis29)+'% info':''),prior.outlook29.join('–')):'')+
 (tr.first?statRow29('Gevolgd sinds S'+tr.first.year+' · '+dateLabel(tr.first,tr.first.day),modCoreMatchStats.minuteText21(tr.minutes)+' min gespeeld'):'')+
 observeHealth29(p)+(q?statRow29('Weekloon in het stafvoorstel',cash(q.weekly))+statRow29('Tekengeld',cash(q.fee))+
 statRow29('Bod aan de club',cash(fee))+quiet(message+' De staf heeft een bod voor drie jaar klaargezet. Jij bepaalt zelf wat je biedt.'):'')+
 quiet('Meer informatie verkleint de onzekerheid. Het percentage geeft geen kans op succes aan.')+'</details></div>'
}
function comparison29(){
 const pick=compare29.map(comparisonSource29).filter(x=>x.p);
 const current=pick.map(z=>z.p.id);
 function calc({t,p,school}){
  // The academy knows current skills. Contract status remains separate
  // so an unsigned pupil still needs a first professional offer.
  const own=t===me(),form=modWorldDeals.evidence24(p);
  const known=own?p:modWorldRecruitment.report9(w,me(),p);
  const score=k=>own?p[k]:range20(p,k);
  const terms=modUiAnalysis.comparisonTerms49(w,t,p,known,school);
  const {playing,sign,transfer,weekly,years,total,status}=terms;
  const {role,minutes,availability,interest}=modUiAnalysis.comparisonUse49(w,t,p,known,school,terms);
  const impact=playing?null:modWorldRecruitment.impact42(w,me(),known);
  const purpose=playing?'Al in de ploeg':impact.vacancy?'Open basisplek':impact.displaced?'Kan starten voor '+impact.displaced.name:impact.rank<7&&impact.bench>0?'Sterkere bank':'Extra reserve';
  const latest=modWorldMarket.survey21(w,p).latest;
  const money=n=>Number.isFinite(n)?cash(n):'–';
  return [p.name,(t?.name||modUiPlayerProfile.unattached49(w,p,'Vrij'))+(school?' · jeugd':''),p.age,known.profile,own?overall(p):range20(p,'rating'),range20(p,'potential'),
    ...Object.keys(attributes).map(score),purpose,modWorldDeals.roles17[role]||'–',minutes,availability,
    form.n?form.mean.toFixed(1).replace('.',',')+' ('+form.n+')':'–',p.med12?.injuries?.length||0,interest,
    own?'Eigen club':known.confidence+'%',latest?'S'+latest.year+' · '+dateLabel(latest,latest.day):own?'–':'Eerste indruk',
    status,playing&&p.loan?'Huur':years==null?'–':quantity(years,'seizoen','seizoenen'),money(transfer),money(sign),money(weekly),money(total)];
 }
 const pair=pick.map(calc);
 const labels=['Club','Leeftijd','Profiel',['Kwaliteiten'],'Rating','Mogelijke piek',...Object.values(attributes),
  ['Rol en inzet'],'In je huidige selectie','Rol','Verwachte speeltijd','Vandaag','Cijfer (aantal beoordelingen)','Blessures',
  ['Scouting'],'Transfer of interesse','Informatie','Rapport',['Kosten'],'Voorstel','Looptijd','Transfersom','Tekengeld','Weekloon','Totaal bij volle seizoenen'];
 let index=0;
 const rows=labels.map(label=>{
  if(Array.isArray(label))return label;
  index++;
  return [label,pair[0]?.[index],pair[1]?.[index]]
 });
 const buttons='<div class="pairActs49">'+pick.map(({p})=>btn('compare29:'+p.id,'<span>'+esc(p.name)+'</span>Uit vergelijking','tiny')).join('')+'</div>';
 const grid='<div class="grid29">'+modUiAnalysis.playerGrid49(pair[0]?.[0],pair[1]?.[0],rows,buttons)+'</div>';
 const watches=(w.watchlist||[]).map(x=>comparisonSource29(x.id)).filter(x=>x.p&&!current.includes(x.p.id));
 return panel('Spelers vergelijken',(pick.length?grid+modUiAnalysis.comparisonHelp49(true):'')+
 (pick.length<2?quiet('Open een spelersprofiel en tik op Vergelijken +. Of kies hieronder iemand uit je verlanglijst of selectie.'):'')+
 '<div class="actions">'+jump('Scout','Zoeken','Zoeken')+jump('Scout','Shortlist','Verlanglijst')+'</div>'+
 (pick.length<2?'<h3>Voeg toe</h3>'+[...watches,...me().roster.filter(p=>!current.includes(p.id)).map(p=>({p,t:me()}))].map(({p,t})=>line15(esc(p.name),'+',esc(t?.name||modUiPlayerProfile.unattached49(w,p,'Vrij')),'compare29:'+p.id)).join(''):''))
}
function opposition29(){
 const future=w.fixtures.filter(f=>!f.sc&&f.day>=w.day&&(f.h===w.club||f.a===w.club)&&w.teams[f.h]&&w.teams[f.a]).sort((a,b)=>a.day-b.day);
 const opts=[...new Set(future.map(f=>f.h===w.club?f.a:f.h))].map(id=>w.teams[id]).filter(Boolean);
 const all=[...opts,...list20().filter(t=>t!==me()&&!opts.includes(t)).sort((a,b)=>a.name.localeCompare(b.name))];
 const t=all.find(x=>x.id===opponent29)||all[0];if(!t)return panel('Tegenstander',quiet('Geen clubs beschikbaar.'));
 const next=future.find(f=>f.h===t.id||f.a===t.id),form=w.fixtures.filter(f=>f.sc&&f.day<modWorldOpposition.cutoff(w)&&(f.h===t.id||f.a===t.id)).sort((a,b)=>b.day-a.day).slice(0,5).reverse();
 const known=modWorldOpposition.report(w,t.id).rows.find(r=>r.points);
 const ratings=t.roster.map(p=>({p,...talent29.grades(w,me(),p)})).sort((a,b)=>b.r-a.r||a.p.name.localeCompare(b.p.name,'nl'));
 const five=ratings.filter(x=>modWorldEmergency.playable(w,t,x.p)).slice(0,5);
 const status=p=>p.injuredUntil>w.day?' · geblesseerd':p.suspended20>w.day?' · geschorst':awayOnDuty(w,p)?' · interlandreis':modWorldEmergency.playable(w,t,p)?'':' · niet inzetbaar';
 const rank=Object.keys(attributes).map(k=>[k,sum15(five.map(x=>x.g[k]))/Math.max(1,five.length)]).sort((a,b)=>b[1]-a[1]);
 const formLine=form.map(f=>{const s=+(f.a===t.id);const diff=modWorldCompetitions.result44(f,s);return diff>0?'W':diff<0?'V':'G'}).join(' · ');
 return panel('Tegenstander',label('Kies een club','<select id="opp29">'+options(all.map(x=>[x.id,(opts.includes(x)?dateLabel(w,future.find(f=>f.h===x.id||f.a===x.id).day)+' · ':'')+x.name]),t.id)+'</select>')+
  '<div class="actions">'+btn('opp29','Toon selectie')+btn('compare37','Analysecentrum','primary')+btn('clubpage:'+t.id+':squad','Clubprofiel')+'</div><h3>'+esc(t.name)+'</h3>'+
  (next?quiet(dateLabel(w,next.day)+' · '+fixtureName(next)+' · '+(next.h===w.club?'thuis':'uit')):'')+
  statRow29('Recente vorm',formLine||'Nog geen duels')+
  (known?'<details class="fold29"><summary>Laatste gemeten aftrap · S'+known.year+' · '+esc(dateLabel(known))+'</summary>'+
    '<div class="startScout49">'+modUiSubstitutions.miniature21(known.points)+quiet('Tegen '+name(known.opponent)+'. Deze vijf startplekken zijn toen waargenomen. De volgende opstelling is onbekend.')+
    '<div class="read49">'+modUiSubstitutions.describe17(known.points)+'</div></div></details>':
   quiet('Geen geregistreerde aftrap in de laatste metingen. De volgende opstelling is onbekend.'))+
  (w.finished?'':btn('visitScout49:'+t.id,'Laat de selectie onderzoeken','tiny'))+
  (five.length?statRow29('Sterkste punt',attributes[rank[0][0]]+' · '+Math.round(rank[0][1]))+statRow29('Relatief zwak',attributes[rank.at(-1)[0]]+' · '+Math.round(rank.at(-1)[1]))+quiet('Vaste kwaliteiten van '+(five.length===5?'de vijf hoogst beoordeelde inzetbare spelers. De opstelling kan anders uitvallen.':modUiShared.quantity(five.length,'inzetbare speler')+'. Geen volledige basis.')+' Schatting van de scout.'):quiet('Geen inzetbare spelers.'))+
  ratings.map(({p,g})=>{const key=Object.keys(attributes).sort((a,b)=>g[b]-g[a])[0];return line15(esc(p.name),range20(p,'rating'),esc(g.profile)+' · '+attributes[key]+' '+range20(p,key)+status(p),'bid:'+t.id+':'+p.id)}).join(''),'hub29')
}
function assignment29(id='',rival=''){
 const z=id?comparisonSource29(id):null,club=rival?w.teams[rival]:null,t=me();
 if(w.unemployed20||!modWorldDeals.controls42(w,t)||w.custom)return true;
 if(id&&(!z.p||z.t===t)||rival&&(!club||club===t)){
  toast('Deze opdracht is niet meer beschikbaar.');return true;
 }
 const a=rival?{rival49:rival}:id?{}:filters49(t);
 const scope=z?z.t?.country||'':club?.country||a.country||(a.region==='local'?t.country:'');
 const priority=a.attr||z?.p&&modWorldMarket.survey21(w,z.p).latest?.attr21||modWorldRecruitment.recruitmentNeed(t).attr;
 draft29={id,rival,club:t.id,filters:a,scope,priority};
 const fill=(k,optionsList,v)=>'<select id="'+k+'">'+options(optionsList,v)+'</select>';
 const form=id?'<div class="tripPlayer49">'+flag(z.p.nat)+'<div><b>'+esc(z.p.name)+'</b><small>'+esc(scope||'Transfervrij')+' · '+z.p.age+' jaar</small></div>'+ico('scout')+'</div>':
  rival?quiet('Je scout onderzoekt de selectie van '+club.name+' in '+scope+'. Bij beperkte ruimte krijgen spelers met de meeste geregistreerde minuten voorrang. Het rapport onthult geen toekomstige opstelling.'):
  label('Clubland',fill('scope',[['','Wereldwijd'],...nations.map(n=>[n.n,n.n]).sort((a,b)=>a[1].localeCompare(b[1]))],scope))+
  label('Prioriteit',fill('attr',Object.entries(attributes),priority))+
  label('Zoekvoorkeur',fill('scoutneed',[['','Gekozen eigenschap'],['anchor','Anker'],['creator','Spelverdeler'],['shooter','Afmaker'],['talent','Talent']],a.aim29==='later'?'talent':''))+
  label('Maximale waarde (€)','<input id="scoutbudget" type="text" data-euros="1" inputmode="numeric" placeholder="Onbegrensd" value="'+esc(a.value||'')+'">')+
  quiet('Actieve zoekfilters blijven gelden. Een opdracht kan ook geen kandidaten opleveren.');
 const back=id&&$('#sheet[open] .bidPages49')?linkBack26():null;
 modal(id?'Speler scouten':rival?'Clubbezoek':'Scout op pad',(back?'<button class="back26 scoutBack344">‹ Spelersprofiel</button>':'')+'<div class="hub29">'+form+'<div id="quote29"></div></div>');
 if(back)$('#sheet .scoutBack344').onclick=()=>{draft29=null;back()};
 function refresh(){
  const c=$('#scope')?.value??scope,q=talent29.quote(w,t,c,!!id);
  const conflict=a.status==='Vrij'&&a.div||c&&(a.region==='local'&&c!==t.country||a.region==='away'&&c===t.country);
  const orders=talent29.orders42(w),full=orders.length>=talent29.capacity42(t);
  const running=orders.find(o=>id&&o.target20===id||rival&&o.filters29?.rival49===rival);
  const queued=queued49(t).some(x=>x.id===id&&x.rival===rival);
  const reason=running?'Deze opdracht loopt al tot '+dateLabel(w,running.due)+'.':id&&modWorldMarket.survey21(w,z.p).full?'Dit seizoen al persoonlijk gevolgd.':
   conflict?'Deze combinatie van status en gebied is niet mogelijk. Wis de filters of kies een ander gebied.':q.reason;
  const waiting=full&&!reason;
  const capacity=talent29.capacity42(t);
  const spend=!reason&&!waiting;
  const funds=spend&&!w.custom?modUiAccounts.available49(w,t,modWorldLicence.report11(w,t)):null;
  const bill=funds?.first[0],late=q.later49;
  let funding='';
  if(late?.peak){
   const when=dateLabel(seasonAt49(w,late.year),late.day)+(late.year===w.year?'':' in seizoen '+late.year);
   const amount=' naar verwachting '+cash(late.peak)+' tekort.';
   funding=late.extra===late.peak?'Door deze reis kom je op '+when+amount:
    'Op '+when+' kom je'+amount+' Deze reis vergroot dat tekort met '+cash(late.extra)+'.';
  }else if(late?.drawing)funding='Je gebruikt gereserveerd geld. '+(late.unknown?
   'De laatste betaaldag valt buiten de prognose.':'Volgens de begroting kun je op tijd betalen.');
  const near=q.payday44,short=Math.min(q.afterPay43,q.afterClose43)<0;
  const warning=near?modUiAccounts.payText44(near,w):late?.peak?funding:short?'Er dreigt een tekort.':funding;
  const separate=near&&late?.peak&&(late.year!==w.year||late.day!==near.day);
  const details=spend?'<details class="tripCash49"><summary>Gevolgen voor de clubkas</summary>'+
    statRow29('Nu in kas',cash(t.cash))+statRow29('Reiskosten',cash(-q.price))+
    statRow29('Kas na vertrek',cash(modWorldFinance.round9(t.cash-q.price)))+
    (funds?.reserved?statRow29('Gereserveerd',cash(funds.reserved)):'')+
    (bill?statRow29(funds.title+' · '+funds.dayLabel,cash(funds.sum)):'')+
    (funds?.covered?statRow29('Daarvan al gereserveerd',cash(funds.covered)):'')+
    (funds&&(bill||funds.reserved)?statRow29(funds.reserved&&funds.after<q.price?'Vrij na reserveringen en betaling':funds.after<q.price?'Tekort daarna':'Daarna vrij',cash(funds.after-q.price)):'')+
    (separate?quiet(funding):'')+
    '</details>':'';
  $('#quote29').innerHTML='<div class="tripPlan49">'+
   (spend?'<div>'+ico('calendar')+'<span>Rapport op<b>'+dateLabel(w,q.due)+'</b></span></div>':'')+
   '<div>'+ico('past')+'<span>Duur<b>'+quantity(q.days,'dag','dagen')+'</b></span></div>'+
   '<div>'+ico('scout')+'<span>Scouts vrij<b>'+Math.max(0,capacity-orders.length)+' van '+capacity+'</b></span></div></div>'+
   (modWorldDeals.careerSupport21(w,t).scout?quiet('De scoutingassistent helpt mee tot de zomer.'):'')+
   (spend?'':statRow29(waiting?'Kosten bij vertrek vandaag':'Reiskosten',cash(q.price))+statRow29('Nu in kas',cash(t.cash)))+
    (reason?quiet(reason)+jump('Scout','Rapporten','Bekijk opdrachten'):
    waiting?quiet('Alle scouts zijn op pad. Eerste verwachte terugkeer op '+dateLabel(w,Math.min(...orders.map(x=>x.due)))+'. De reisduur is nu '+quantity(q.days,'dag','dagen')+'.')+
     ((id||rival)&&!queued?btn('queueScout49','In wachtrij zetten · gratis','primary'):jump('Scout','Rapporten',queued?'Staat al in de wachtrij':'Opdrachten bekijken'))+
     quiet('Een plek op de lijst reserveert geen geld. Je bepaalt zelf de volgorde en bevestigt de kosten bij vertrek.'):
    details+
    (warning?quiet(warning+(near||short||late?.peak||late?.unknown?' Je kunt de opdracht ook uitstellen.':'')):'')+
    quiet('Je betaalt nu. Bij annulering krijg je geen geld terug.')+
    btn('sendscout','<span>Scout sturen</span><strong>'+cash(q.price)+'</strong>','primary send29'))
 }
 if($('#scope'))$('#scope').onchange=refresh;
 refresh();return true
}
async function sendScout29(){
 if(!draft29||!$('#quote29')||!$('#quote29 [data-act="sendscout"]')||submitting29||draft29.club!==w.club)return true;
 const {id,rival,scope,filters,priority}=draft29;
 const c=$('#scope')?.value??scope,k=$('#attr')?.value||priority,need=$('#scoutneed')?.value||'',fee=$('#scoutbudget')?.value?readEuros49($('#scoutbudget'))/1000:0;
 if($('#scoutbudget')&&!$('#scoutbudget').checkValidity()){toast('Controleer de maximale waarde.');return true}
 submitting29=true;
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  const sent=await saveStudy49(()=>{
   const accepted=id||rival?filters:{...filters,value:$('#scoutbudget').value?String(readEuros49($('#scoutbudget'))):''};
   if(!talent29.start(w,c,k,need,fee,accepted,id||null))return false;
   note(w,'Scout op pad · rapport op '+dateLabel(w,w.scout.due)+' · '+cash(w.scout.price29)+'.');
   return true;
  });
  if(!sent){toast('Controleer de opdracht, het bedrag en je budget.');return true}
  draft29=null;$('#sheet').close();goDetail347('Scout','Rapporten')
 }finally{submitting29=false}
 return true
}
function firstSteps29(t){
 const ids=[...t.intake14?.released29||[]],exits=[];
 // A school that lost its licence no longer has a current intake.
 // Free agents retain their own departure event even after that change.
 if(!t.intake14)for(const p of w.free){
  if(p.school29?.[0]!==t.id||p.school29[4]||ids.includes(p.id))continue;
  if(p.life20?.events?.some(e=>e[0]===w.year-1&&e[2]==='Jeugdopleiding onderbroken'&&e[3]===t.id))ids.push(p.id);
 }
 // The archive index already has the last club. Decode only plausible
 // former pupils at this school, never every retired career on a visit.
 for(const row of w.globe20?.retired||[]){
  if(row[8]!==t.id||row[5]||ids.includes(row[0]))continue;
  const l=archivePlayer26(row);
  if(!l?.outside||l.end26!==w.year-1||l.school29?.[0]!==t.id||l.school29[4])continue;
  exits.push(line15(esc(row[1]),'Gestopt',row[3]+' jaar · buiten het profvoetbal','story20:'+row[0]));
 }
 if(!ids.length&&!exits.length)return '';
 const rows=ids.map(id=>{
  const z=talent29.sourceOf(w,id);
  if(!z.p){
   const old=w.globe20?.retired?.find(r=>r[0]===id);
   return old?line15(esc(old[1]),'Gestopt','Na een vrije periode','story20:'+id):quiet('Vervolg niet bijgehouden.');
  }
  return line15(esc(z.p.name),z.t===t?overall(z.p):range20(z.p,'rating'),esc(z.t?.name||modUiPlayerProfile.unattached49(w,z.p,'Nog transfervrij'))+' · '+z.p.age+' jr',z.t===t?'player:'+t.roster.indexOf(z.p):'bid:'+(z.t?.id||'free')+':'+id)
 }).join('');
 return '<details class="fold29"><summary>Na de opleiding · '+(ids.length+exits.length)+'</summary>'+
  (rows?quiet('Deze spelers zochten verder als vrije speler. Voor een contract gelden nu de gewone voorwaarden.')+rows:'')+
  (exits.length?quiet('Deze spelers verlieten bij de laatste wissel het profvoetbal. Je kunt hun loopbaan bekijken.')+exits.join(''):'')+'</details>'
}
function watchedYouth29(){
 const ids=new Set((w.watchlist||[]).filter(x=>x.school).map(x=>x.id));if(!ids.size)return '';
 const result=[];
 for(const t of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))for(const p of talent29.list(w,t)){
  if(!ids.has(p.id))continue;
  if(talent29.seen(w,me(),t,p))result.push(schoolRow29(t,p));
  else result.push(line15(esc(p.name),'Wis','Buiten het huidige bereik van je netwerk','unwatch29:'+p.id))
 }
 return result.length?panel('Gevolgde jeugdspelers · '+result.length,quiet('Tik op een naam om het eerste profcontract te bekijken. Deze jeugdspelers tellen niet mee bij de kandidaten op de transfermarkt hieronder.')+result.join(''),'hub29'):''
}
function comparisonSource29(id){
 const senior=talent29.sourceOf(w,id);
 if(senior.p)return senior;
 const q=talent29.locate(w,id);
 return q?.p&&talent29.seen(w,me(),q.t,q.p)?{...q,school:true}:{}
}
async function followYouth29(id,clear=false){
 const z=talent29.locate(w,id),t=me();
 if(w.unemployed20||!z?.p||!clear&&!talent29.seen(w,t,z.t,z.p))return true;
 const previous=w.watchlist?.some(x=>x.id===id);
 if(previous)w.watchlist=w.watchlist.filter(x=>x.id!==id);
 else if(!clear)(w.watchlist??=[]).push({...talent29.longWatch(w,t,z.p,z.t),school:true,aug16:!!w.aug16});
 await saveWorld(w);$('#sheet').close();render();
 toast(previous?'Van je verlanglijst gehaald.':'Je volgt '+z.p.name+' via je verlanglijst.');return true
}

function networkCards346(orders,capacity){
 const t=me(),network=modWorldFacilities.level(t,'scouting');
 return '<div class="meters346">'+meter346('Scouting',network?'Niv. '+network:'Extern',5,network,10)+
  meter346('Scouts op pad',orders.length+' / '+capacity,'team',orders.length,capacity)+
  meter346('Opdrachten S'+w.year,cash(t.flows?.missions29||0),'coins')+'</div>';
}
function reportDue346(o,title){
 const left=o.due-w.day,elapsed=w.day-o.sent29;
 const time=left>0?'Nog '+quantity(left,'dag','dagen'):left===0?'Vandaag':'Verwacht op';
 const progress=Number.isInteger(o.sent29)&&o.due>o.sent29?
  '<span class="meterBar346" aria-hidden="true"><i style="width:'+Math.min(100,Math.max(0,100*elapsed/(o.due-o.sent29)))+'%"></i></span>':'';
 return '<summary><span class="journey346"><b>'+esc(title)+'</b><span>'+time+' · '+dateLabel(w,o.due)+'</span>'+progress+'</span></summary>';
}
function focusStudy346(key){
 const cards=Array.from(document.querySelectorAll('.reports346 details.advicePast21'));
 const target=cards.find(el=>el.dataset.study346===key);
 if(!target){toast('Dit rapport is niet meer beschikbaar.');return}
 for(const card of cards)card.open=card===target;
 const heading=target.querySelector('summary');
 heading.focus({preventScroll:true});
 heading.scrollIntoView({block:'start',behavior:'instant'});
}
function studyTitle346(need,attr){
 return ({anchor:'Anker',creator:'Spelverdeler',shooter:'Afmaker',talent:'Talent'})[need]||attributes[attr]||'Opdracht';
}
function reports21(){
 const row=r=>{
  const {p,t,school}=comparisonSource29(r.id);
  if(school)return schoolRow29(t,p);
  if(!p)return line15(esc(r.name),'','Niet meer beschikbaar');
  if(t===me())return discover346(p,t,'player:'+t.roster.indexOf(p),{
   now:overall(p),peak:baseline29(t,p).range,bio:'Eigen club · '+p.profile
  });
  const owner=t?.id||'free',peak=range20(p,'potential');
  const place=t?.id?.startsWith('ext')?t.country:t?.name||modUiPlayerProfile.unattached49(w,p);
  const known=Math.round(modUiTransferTerms.scouting20(w,p));
  const more='<span>'+known+'% informatie'+(owner!==r.owner?' · Van club veranderd':'')+
   (r.outlook29&&r.outlook29.join('–')!==peak?' · Eerdere piek '+esc(r.outlook29.join('–')):'')+'</span>'+readingChange49(r);
  return discover346(p,t,'bid:'+owner+':'+p.id,{now:range20(p,'rating'),peak,bio:place,more});
 };
 // Repainting the list after following a player must not close their report.
 const prior=typeof document!=='undefined'&&document.querySelector?.('.reports346');
 const open=new Map();
 if(prior?.dataset?.club346===w.club)
  for(const card of prior.querySelectorAll('details.advicePast21[data-study346]'))open.set(+card.dataset.study346,card.open);
 const list=(w.reports15||[]).filter(x=>x.club===w.club).map((x,i)=>{
  const title=x.rival49?'Clubbezoek · '+name(x.rival49):x.focused21?x.rows[0]?.name||'Speler gevolgd':studyTitle346(x.need21,x.attr21);
  const heading='S'+x.year+' · '+dateLabel(x,x.day)+' · '+title+
   (talent29.information49(w,x.year,x.focused21?52:39)?'':' · Verouderd');
  const rows=(x.price29!=null?quiet((x.area29||'Wereldwijd')+' · '+cash(x.price29)+(x.focused21?'':' · '+x.rows.length+' getoond van '+x.found29+' gevonden')):'')+empty15(x.rows.map(row).join(''),'Geen spelers binnen deze opdracht.');
  const key=Number.isSafeInteger(x.study346)?' data-study346="'+x.study346+'"':'';
  return '<details class="advicePast21"'+key+((open.get(x.study346)??!i)?' open':'')+'><summary>'+esc(heading)+'</summary>'+rows+'</details>';
 }).join('');
 const orders=talent29.orders42(w);
 const staff=talent29.staff(me()),capacity=talent29.capacity42(me());
 const pending=networkCards346(orders,capacity)+
  '<details class="fold29"><summary>Bereik en kosten</summary>'+
  statRow29('Scouting',staff.sc?'Niveau '+modWorldFacilities.level(me(),'scouting'):'Extern')+
  statRow29('Basiskennis per speler',Math.round(modWorldMarket.scoutingBase49(me()).total)+'%')+
  statRow29('Transferkennis',Math.round(staff.coach.market)+'/99')+
  statRow29('Opdrachten dit seizoen',cash(me().flows?.missions29||0))+
  quiet('Een beter netwerk geeft meer bereik, kan de reis verkorten en vergroot op bepaalde niveaus de capaciteit. De trainer helpt bij de beoordeling. Een gerichte reis volgt één naam. Een clubbezoek of een zoekgebied geeft minder informatie per persoon.')+jump('Bestuur','Accommodatie','Scouting beheren')+'</details>'+
  orders.map((o,i)=>{
   const target=o.target20&&comparisonSource29(o.target20),opponent=o.filters29?.rival49;
   const a=o.filters29||{};
   const whom=o.target20?target.p?.name||'Speler niet meer beschikbaar':opponent?name(opponent):
    (o.country||'Wereldwijd')+' · '+studyTitle346(o.need,o.priority21||o.attr);
   return '<details class="fold29 ongoing49">'+reportDue346(o,whom)+
    statRow29('Opdracht',o.target20?'Speler volgen':opponent?'Clubbezoek':'Kandidaten zoeken')+
    (a.text?statRow29('Zoekterm',a.text):'')+
    (a.minage||a.age?statRow29('Leeftijd',(a.minage&&a.age?a.minage+'–'+a.age:a.minage?'Vanaf '+a.minage:'T/m '+a.age)+' jaar'):'')+
    statRow29('Vertrek',Number.isInteger(o.sent29)?dateLabel(w,o.sent29):'Niet bijgehouden')+
    statRow29('Rapport op',dateLabel(w,o.due))+statRow29('Betaald',o.price29!=null?cash(o.price29):'Niet bijgehouden')+
    (o.country?statRow29('Land',o.country):'')+
    '<div class="orderActions49">'+(target?.p?btn(target.school?'academy14:inspect:'+o.target20:target.t===me()?'player:'+me().roster.indexOf(target.p):'bid:'+(target.t?.id||'free')+':'+o.target20,'Bekijk speler','tiny'):'')+
    btn('cancelStudy42:'+i,'Opdracht stoppen','tiny')+'</div></details>';
  }).join('')+waitingScout49(me());
 const create=orders.length<capacity&&!w.finished&&w.day<end16(w)?btn('scout',ico('scout')+'Nieuwe opdracht','primary'):'';
 return '<section class="hub29 reports346" data-club346="'+esc(w.club)+'">'+pending+
  '<div class="orders346">'+create+jump('Scout','Zoeken',ico('search')+'Kandidaten zoeken')+'</div>'+
  '<h2>Scoutingrapporten</h2>'+(list||quiet('Je afgeronde opdrachten verschijnen hier.'))+
  links346([['Transfers','Shortlist','star','Verlanglijst'],['Transfers','Clubrelaties','deal','Clubrelaties'],['Scout','Jeugd','school','Jeugdopleiding'],['Transfers','Markt','swap','Transfermarkt']])+'</section>';
}
function searchPlayers20(){
 const t=me(),a=scout20=filters49(t),need=modWorldRecruitment.recruitmentNeed(t);
 const input=(key,title)=>label(title,'<input '+(['value','price','wage'].includes(key)?'type="text" data-euros="1"':'type="number" min="0"')+' inputmode="numeric" data-find20="'+key+'" value="'+esc(a[key]||'')+'">');
 const choice=(key,title,list)=>label(title,'<select data-find20="'+key+'">'+options([['','Alle'],...list.map(x=>Array.isArray(x)?x:[x,x])],a[key]||'')+'</select>');
 const hint={aim:'Een technicus voor geplaatste ballen',power:'Een schutter met meer kracht',mass:'Een verdediger met veel massa',stamina:'Een allrounder met veel conditie'}[need.attr];
 const found=talent29.filter(w,t,a);
 const order=sortFind49(found,t.find49);
 const active=Object.keys(a).filter(k=>k!=='text'&&a[k]).length;
 const count=quantity(found.length,'kandidaat','kandidaten');
 const more='<details class="rulesFind49"><summary>Hoe beoordeelt de scout spelers?</summary>'+
  quiet('Rating is het niveau van nu. De scout schat de mogelijke piek apart in. Beide schattingen kunnen afwijken. Meer informatie helpt de scout preciezer te werken.')+
  quiet('De beste vijf vormen de basis. De bank bestaat uit de nummers zes en zeven. De rest van je selectie is reserve. De verwachte rol kan afwijken van de uiteindelijke opstelling.')+
  quiet('Voor één leeftijd vul je twee keer hetzelfde getal in. Bij vrije spelers telt het land van de laatste werkgever. Voor persoonlijkheid heeft de scout minstens 48% informatie nodig.')+
  quiet('Je staf zet een bod voor drie jaar klaar. De filters voor de transfersom en het weekloon gebruiken de bedragen uit dat voorstel. Met ‘Past nu’ controleer je de kas, de licentie en je bevoegdheden. Je kunt zelf een ander bod doen. Voor huur gelden andere afspraken.')+'</details>';
 const filters='<details class="find20"><summary>'+ico('filter')+(active?quantity(active,'filter'):'Filters')+'</summary>'+
 '<div class="refine49"><div class="quickAdvice49"><div><small>Je staf zoekt</small><b>'+esc(hint||'Extra spelers voor de bank')+'</b></div>'+focus21(need.attr,a)+'</div><div class="policy20">'+
 choice('place49','Bijdrage',[['start','Basis'],['bench','Bank'],['depth','Diepte']])+choice('aim29','Doel',[['now','Directe versterking'],['later','Voor de toekomst']])+choice('region','Gebied',[['local','Eigen land'],['away','Buitenland']])+
 input('minage','Leeftijd vanaf')+input('age','Leeftijd t/m')+input('rating','Rating vanaf')+input('maxrating','Rating t/m')+input('potential','Potentie vanaf')+input('contract','Max. jaren contract')+input('value','Max. waarde (€)')+input('price','Max. transfersom (€)')+input('wage','Weekloon in het stafvoorstel tot (€)')+choice('budget','Financieel',[['yes','Past nu']])+
 choice('attr','Eigenschap',Object.entries(attributes))+input('min','Min. score (60)')+
 Object.entries(attributes).map(([k,s])=>input('min_'+k,s+' vanaf')).join('')+
 choice('profile','Profiel',['Afmaker','Allrounder','Anker','Loper','Regisseur','Veelzijdig'])+choice('role','Verwachte rol',modWorldDeals.roles17.map((x,i)=>[String(i),x]))+
 choice('nat','Nationaliteit',nations.map(n=>[n.c,n.n]).sort((a,b)=>a[1].localeCompare(b[1])))+choice('country','Werkland',nations.map(n=>n.n).sort())+choice('div','Divisie',[0,1,2,3,4].map(i=>[String(i),divName(i)]))+
 choice('status','Status',['Vrij','Onder contract','Laatste contractjaar','Transferlijst','Huur','Verhuurd'])+choice('interest','Interesse',['Hoog','Open','Laag'])+choice('trait','Persoonlijkheid',['Loyaal','Ambitieus','Loonbewust','Geduldig','Professioneel','Avontuurlijk','Competitief','Wil spelen','Zoekt zekerheid','Flexibel','Veerkrachtig','Honkvast'])+'</div><div class="actions">'+btn('applyFind49','Toepassen','primary')+btn('wipe20','Alles wissen')+'</div>'+more+'</div></details>';
 const action=!w.finished&&w.day<end16(w)&&talent29.orders42(w).length<talent29.capacity42(t)?
  btn('scout',ico('scout')+'Zoekopdracht','sendScout49'):jump('Scout','Rapporten',ico('file')+'Rapporten','sendScout49');
 const search='<div class="quickFind49"><div class="queryFind49">'+
  '<input type="search" enterkeyhint="search" placeholder="Zoek speler of club" aria-label="Speler of club" data-find20="text" value="'+esc(a.text||'')+'">'+
  '<button type="button" aria-label="Zoeken" data-act="find20">'+ico('search')+'</button></div>'+
  '<div class="toolsFind49">'+filters+action+'</div></div>';
 const clear=active||a.text?btn('wipe20',ico('close')+'Wissen','clearFind49'):'';
 return '<section class="searchHub49" aria-label="Spelers zoeken">'+networkCards346(talent29.orders42(w),talent29.capacity42(t))+search+
 '<div class="resultHead49"><h3 aria-live="polite">'+count+'</h3>'+clear+order+'</div><div class="searchList49">'+
 slice20(found,({club,p,n,role,interest,weekly,g,price})=>{
  const source=modWorldMarket.survey21(w,p).latest;
  const report=source?'Rapport van '+dateLabel(source,source.day)+' (S'+source.year+')':'Eerste indruk';
  const ask=club&&modWorldPrices.publicAsk42(w,club,p);
  const agreed=modWorldMarket.agreement14(w,p),blocked=p.loan||agreed;
  const employer=club?.id?.startsWith('ext')?club.country:club?.name||(agreed?'Zonder club':'Transfervrij');
  const terms=p.loan?'Verhuurd':agreed?.summer42?'Voorcontract getekend':agreed?'Overstap vastgelegd':ask!=null?'Vraagprijs '+cash(ask):'';
  const extra=[];
  if(terms)extra.push(terms);
  if(!blocked&&(t.find49?.key==='weekly'||a.wage))extra.push('Loonvoorstel '+cash(weekly)+' per week');
  if(!blocked&&club&&(t.find49?.key==='price'||a.price)&&price!==ask)extra.push('Stafbod '+cash(price));
  if(a.attr)extra.push(attributes[a.attr]+' '+range20(p,a.attr));
  if(a.role)extra.push('Verwachte rol · '+modWorldDeals.roles17[role]);
  if(a.interest)extra.push('Interesse · '+({Hoog:'waarschijnlijk',Laag:'onwaarschijnlijk',Open:'mogelijk'}[interest]));
  return btn('bid:'+(club?.id||'free')+':'+p.id,
   portrait346(p,club)+'<span class="findName49">'+flag(p.nat)+'<b>'+esc(p.name)+'</b></span>'+
   '<strong><small>Rating</small>'+range20(p,'rating')+'</strong>'+
   '<span class="findBio49">'+p.age+' jr · '+esc(g.profile)+' · '+esc(employer)+'</span>'+
   '<span class="findInfo49"><span class="known49" title="'+esc(report)+'"><i aria-hidden="true"><i style="width:'+Math.round(n)+'%"></i></i>'+Math.round(n)+'% informatie</span>'+
   '<span>Mogelijke piek <b>'+range20(p,'potential')+'</b></span></span>'+
   (extra.length?'<span class="findTerms49">'+extra.map(x=>'<span>'+esc(x)+'</span>').join('')+'</span>':''),'item15 findRow49')
 })+'</div></section>'+links346([['Scout','Rapporten','file','Rapporten'],['Transfers','Shortlist','star','Verlanglijst'],['Transfers','Clubrelaties','deal','Clubrelaties'],['Scout','Jeugd','school','Jeugdopleiding']]);
}
function freeHub20(){
 const f=ownPending(w);
 return panel('Zonder club',(tab!=='Overzicht'||w.finished||w.jobOffer?.signed?contractOffer(w):'')+(w.finished?seasonBreak49(w.day,true):quiet('Zonder club ontvang je geen salaris. Je kunt solliciteren of je beschikbaarheid aanpassen.'))+(modUiCoachFinance.settlements(w).length?jump('Trainer','Vermogen','Schikkingsvoorstel beoordelen','primary'):'')+stats15(['Rating',w.unemployed20.rating],['Reputatie',Math.round(modWorldJobs.reputation17(w))],['Sinds','S'+w.unemployed20.year])+
 '<div class="actions">'+(w.finished?btn('season',w.jobOffer?.signed?'Begin bij nieuwe club':'Verder zonder club','primary')+(w.jobOffer?.signed?'':btn('jobs','Aanbiedingen')):f?btn('cplay',playLabel49(f,modWorldDeals.ownerMatch21(w,f)?'Wedstrijd bekijken':'Interland spelen'),'primary')+btn('csim','Simuleren')+(f.type==='intl'&&!continuing49(f)?btn('prep','Kies je vijf'):'')+btn('opposition','Analysecentrum'):(btn('nextday',continueText346(),'primary')+timeControl346()+btn('freeDay20','Tot een week verder','tiny')))+jump('Trainer','Vacatures','Vacatures')+btn('nationaljob','Bondscoach')+btn('rulesworld','Spelbeheer')+'</div>'+(!w.finished?simulationNote49(f):''))+world20('Nieuws')
}

