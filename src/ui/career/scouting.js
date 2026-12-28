let compare29=[],opponent29='',draft29=null;
function statRow29(k,v){return '<div class="stat29"><span>'+esc(k)+'</span> <b>'+esc(v)+'</b></div>'}
function baseline29(t,p){
 const home=t===me(),read=modWorldDeals.potential12(w,me(),p),start=p.school29;
 const now=home?overall(p):range20(p,'rating');
 const delta=home&&start?overall(p)-start[2]:null;
 const change=delta==null?'':delta===0?'Sinds S'+start[1]:(delta>0?'+':'')+delta+' sinds S'+start[1];
 return {now,change,home,read,range:read.low+'–'+read.high}
}
function notice29(t,p){
 const r=p.race29,own=r?.offers.find(o=>o.club===w.club),seen=t===me()?r?.offers.filter(o=>o.notice)||[]:[];
 const invited=talent29.invitations44(r).includes(w.club),known=own||seen.length||invited;
 const interest=p.interest29;
 const rumor=t===me()&&interest&&w.day-interest[1]<9&&windowOpen(w)&&!known?name(interest[0])+' volgt hem':'';
 const due=known?r.due:null;
 const now=(invited||!!own)&&due===w.day;
 const by=due?dateLabel(w,now?due:Math.max(0,due-1)):'';
 const talk=seen.find(o=>o.notice===2);
 const status=known?(own?(talent29.approval42(w,t,own)?'Jouw goedkeuring nodig':own.coach42?'Voorstel via trainer':'Voorstel gedaan'):talk?'Wil met je praten':invited?'Vraag van zaakwaarnemer':'Ander aanbod')+' · '+(now?own&&!invited?'besluit bij doorgaan':'reageer vóór doorgaan':own?'besluit '+dateLabel(w,due):'reageer t/m '+by):rumor;
 return {own,seen,known,rumor,due,by,talk,status,now}
}
function details29(t,p){
 const u=notice29(t,p);
 if(!u.known)return u.rumor?quiet(u.rumor+'. Je staf weet nog niets over een concreet voorstel.'):'';
 return '<div class="signal29">'+u.seen.map(o=>o.notice===2?'<p>“'+esc(name(o.club))+' biedt me '+cash(o.weekly)+' per week voor '+o.years+' jaar. Ik wil ook graag hier verder. Wat bieden jullie me?”</p>':'<p>'+esc(name(o.club))+' heeft een aanbod gedaan. De voorwaarden zijn niet bekend.</p>').join('')+
 (u.own?statRow29('Jouw voorstel',cash(u.own.weekly)+'/wk · '+u.own.years+' jr'):'')+
 '<b>'+esc('Besluit op '+dateLabel(w,u.due))+'</b><small>'+esc(u.now?'Bij doorgaan beslist hij meteen. Je kunt je voorstel nog aanpassen of indienen.':'Je kunt t/m '+u.by+' een voorstel doen of aanpassen.')+'</small></div>'
}
function schoolRow29(t,p){
 const z=baseline29(t,p),u=notice29(t,p);
 const sub=(w.watchlist?.some(x=>x.id===p.id)?'★ ':'')+(z.home?'':esc(t.name)+' · ')+p.age+' jr · '+esc(z.home?p.profile:modWorldRecruitment.report9(w,me(),p).profile)+'<br>Perspectief '+z.range+(z.change?' · '+esc(z.change):'')+
 (p.injuredUntil>w.day?'<br>Geblesseerd':'')+(u.status?'<em class="attention29">'+esc(u.status)+'</em>':'');
 return line15(flag(p.nat)+esc(p.name),z.now,sub,'academy14:inspect:'+p.id)
}
function cost29(t){
 const b=talent29.overhead(t),a=t.alumni29||{},f=t.flows||{},l=t.ledger||{};
 const projects=(t.projects9||[]).filter(x=>x[0]===w.year&&['scouting','academy'].includes(x[2]));
 const pros=t.roster.filter(p=>p.school29?.[4]===t.id&&!p.loan);
 return '<details class="fold29"><summary>Kosten en opbrengsten</summary>'+
 '<h4>Dit seizoen</h4>'+statRow29('Bouw in beide afdelingen',cash(sum15(projects.map(x=>+x[4]||0))))+
 statRow29('Betaalde scoutopdrachten',cash(f.missions29||0))+statRow29('Tekengeld jeugdcontracten',cash(f.academyFee29||0))+
 statRow29('Hier getekende talenten in je ploeg',cash(sum15(pros.map(wage)))+'/wk')+
 '<h4>Jaarlijkse exploitatie</h4>'+statRow29('Opleiding en begeleiding',cash(b.teaching))+statRow29('Scoutingsnetwerk',cash(b.network))+
 statRow29('Vorig boekjaar samen',l.school29!=null?cash(l.school29+l.network29):'–')+
 quiet('Exploitatie valt onder bedrijfskosten. Onderhoud staat apart. Opdrachten vallen onder projecten en tekengeld onder contractkosten. De lonen tellen al mee in de loonsom.')+
 '<h4>Sinds de start van de registratie</h4>'+statRow29('Eigen jeugd gecontracteerd',a.promoted||0)+statRow29('Daarvan gedebuteerd',a.played||0)+statRow29('Uit andere opleidingen',a.other||0)+statRow29('Elders getekend',a.lost||0)+statRow29('Gestopt na de opleiding',a.stopped42||0)+statRow29('Na opleiding op vrije markt',a.released||0)+statRow29('Daarvan een profcontract',a.trialContracts||0)+statRow29('Eigen jeugd verkocht',a.sold||0)+statRow29('Verkoopsommen',cash(a.sales||0))+
 quiet('Verkoopsommen na doorverkoopdelen, inclusief nog te ontvangen termijnen. Dit is geen nettowinst.')+
 '<div class="actions">'+jump('Bestuur','Accommodatie','Investeren')+jump('Geld','','Clubkas')+'</div></details>'
}
function campus29(){
 const t=me(),x=talent29.staff(t),a=t.intake14,own=talent29.list(w,t).slice(),all=talent29.prospects(w,t);
 for(const other of Object.values(w.teams).concat(modWorldAbroad.schools42(w)))if(other!==t)for(const p of talent29.list(w,other))
  if(p.race29?.offers.some(o=>o.club===t.id)&&!all.some(z=>z.p===p))all.push({t:other,p});
 const hot=(s,p)=>Number(!!notice29(s,p).status);
 own.sort((u,v)=>hot(t,v)-hot(t,u)||overall(v)-overall(u));
 all.sort((u,v)=>hot(v.t,v.p)-hot(u.t,u.p)||modWorldDeals.potential12(w,t,v.p).estimate-modWorldDeals.potential12(w,t,u.p).estimate);
 const info=x.a?w.academy14?'Je staf bekijkt de eerste lichting op dag 1.':a?.year===w.year&&a.new29!=null?w.year===1?(a.new29?quantity(a.new29,'speler')+' in de eerste lichting.':'In de eerste lichting zijn er geen nieuwe kandidaten.'):a.new29+' nieuw · '+a.kept29+' gebleven · '+a.exited29+' vertrokken bij de seizoenswissel':'Je staf beoordeelt de spelers ieder seizoen.':'Bouw eerst een jeugdopleiding. Nieuwe kandidaten komen pas bij een volgende lichting.';
 const badges='<div class="strip29">'+metric('Opleiding',x.a?'Niv. '+modWorldFacilities.level(t,'academy'):'Geen')+metric('Trainer · jeugd',x.a?x.coach.youth+'/99':'–')+metric('Scouting',x.sc?'Niv. '+modWorldFacilities.level(t,'scouting'):'Extern')+'</div>';
 const explain='Je mag je eigen jeugd het hele seizoen een profcontract aanbieden. Zonder contract kan een speler in de transferperiode ook direct bij een andere club tekenen. Zijn zaakwaarnemer kan na een afwijzing of in de laatste transferperiode zelf bij bekende clubs informeren. Je krijgt niet altijd een waarschuwing.';
 const signed=t.roster.filter(p=>p.school29?.[4]===t.id);
 return panel('Jeugdopleiding',badges+quiet(info)+modUiGround.supportCard(w,t,'academy')+cost29(t)+
   (!x.a?jump('Bestuur','Accommodatie','Jeugdopleiding bouwen','primary'):'')+
   '<h3>Eigen jeugd · '+own.length+'</h3>'+quiet(explain)+
   (own.map(p=>schoolRow29(t,p)).join('')||quiet('Er zijn nu geen spelers zonder profcontract.'))+
   firstSteps29(t)+(signed.length?'<details class="fold29"><summary>In je selectie · '+signed.length+'</summary>'+signed.map(p=>line15(esc(p.name),overall(p),esc(name(p.school29[0]))+' · eerste contract S'+p.school29[3],'player:'+t.roster.indexOf(p))).join('')+'</details>':''),'hub29')+
  panel('Ontdekt bij andere clubs · '+all.length,quiet((windowOpen(w)?'Je kunt nu een eerste profcontract aanbieden.':'Je kunt weer bieden zodra de transfermarkt opent.')+' De scouts volgen deze spelers automatisch. De cijfers zijn schattingen.')+
  (all.length?slice20(all,z=>schoolRow29(z.t,z.p)):quiet('Je netwerk heeft op dit moment geen andere kandidaten gevonden.')),'hub29')
}
function observeHealth29(p){
 const list=p.med12?.injuries||[],h=list[0],e=modWorldDeals.evidence24(p);
 const latest=(p.life20?.marks24||[]).slice(-5);
 return (e.n&&latest.length?statRow29(latest.length===1?'Laatste beoordeling':'Laatste '+latest.length+' beoordelingen',(latest.reduce((s,n)=>s+Math.abs(n),0)/10/latest.length).toFixed(1).replace('.',',')+'/10'):'')+
 (h?'<details class="fold29"><summary>'+esc('Blessures · '+list.length+' geregistreerd')+'</summary>'+list.slice(0,5).map(x=>statRow29('S'+x.year+' · '+x.kind,quantity(x.days,'dag','dagen'))).join('')+'</details>':quiet('Geen blessures geregistreerd.'))
}
function proposal29(t,p){
 const mine=me(),u=notice29(t,p),z=baseline29(t,p),old=u.own;
 const metrics='<div class="strip29">'+metric('Rating',z.now)+metric('Perspectief',z.range)+metric('Leeftijd',p.age+' jaar')+'</div>';
 const summary=(z.home?z.change:'Opgeleid door '+t.name);
 const props=Object.keys(attributes).map(k=>statRow29(attributes[k],z.home?p[k]:range20(p,k))).join('');
 const info=(z.home||modWorldMarket.scouting20(w,p)>=48?modWorldDeals.character20(p):'Persoonlijkheid nog onbekend');
 const offer=talent29.ask(w,mine,t,p);
 const pref=modWorldDeals.persona20(p);
 const priorities=[['speeltijd',pref.minutes],['zekerheid',pref.security],['loon',pref.money],['sportieve groei',pref.ambition],['trouw aan de club',pref.loyal]].sort((a,b)=>b[1]-a[1]);
 const strength=Object.keys(attributes).sort((a,b)=>(z.home?p[b]-p[a]:modWorldMarket.guess20(w,p,b)[2]-modWorldMarket.guess20(w,p,a)[2]));
 const exp=z.home&&p.development?.length?p.development.at(-1):null;
 modal(p.name,'<div class="hub29">'+details29(t,p)+metrics+quiet([summary,z.home?p.profile:modWorldRecruitment.report9(w,mine,p).profile,info].filter(Boolean).join(' · '))+
  '<details class="fold29"><summary>Kwaliteiten en ontwikkeling</summary>'+props+
  quiet('Sterkste punt is '+attributes[strength[0]].toLowerCase()+'. Aandachtspunt is '+attributes[strength.at(-1)].toLowerCase()+'.')+
  (exp?statRow29('Ontwikkeling in S'+exp.year,exp.before+' → '+exp.after):'')+
  quiet('Perspectief is een mogelijke piek. De scout heeft '+z.read.confidence+'% informatie. De schatting is geen plafond.')+modUiPlayerProfile.outlook44(w,p)+
  (p.injuredUntil>w.day?quiet('Hij is nu geblesseerd.'):'')+observeHealth29(p)+'</details>'+
  '<div class="actions compareBtns29">'+btn('watchYouth29:'+p.id,w.watchlist?.some(x=>x.id===p.id)?'Ontvolgen':'Volg speler','tiny')+btn('compare29:'+p.id,compare29.includes(p.id)?'Uit vergelijking':'Vergelijken +','tiny')+'</div>'+
  '<h3>Eerste profcontract</h3>'+statRow29('Verwachte rol',modWorldDeals.roles17[offer.role])+statRow29('Indicatie',cash(offer.weekly)+'/wk · '+offer.years+' jr')+
  (z.home||modWorldMarket.scouting20(w,p)>=48?quiet('Hij hecht vooral aan '+priorities[0][0]+' en '+priorities[1][0]+'.'):'')+
  '<div class="terms29">'+label('Weekloon (€)','<input id="wage29" type="number" step="1" min="1" inputmode="numeric" value="'+Math.round((old?.weekly||offer.weekly)*1000)+'">')+
  label('Looptijd','<select id="length29">'+options([1,2,3,4].map(y=>[String(y),y+' jaar']),String(old?.years||offer.years))+'</select>')+'</div><div id="preview29"></div></div>');
 function refresh(){
  const weekly=+$('#wage29').value/1000,years=+$('#length29').value;
  const q=talent29.ask(w,mine,t,p,weekly,years);
  const reason=!$('#wage29').checkValidity()||!weekly?'Kies een heel bedrag in euro’s.':talent29.blocked(w,mine,t,p,q);
  const frozen=old&&old.weekly===weekly&&old.years===years&&old.owner42;
  const estimate=Number.isFinite(q.route)?statRow29('Verwachte speeltijd',Math.round(q.minutes)+' min · '+Math.round(q.route*100)+'%')+
   quiet('De staf schat de speelruimte bij de huidige bezetting. '+(q.credibility<.65?'Andere rolafspraken of directe concurrenten maken deze rol minder geloofwaardig.':'De speler beoordeelt zijn kansen zelf.')):'';
  const contact=p.contact45?.year===w.year&&p.contact45?.clubs?.includes(mine.id);
  const call=contact?quiet(p.contact45.after?'Het ticket is bevestigd. Doe vandaag een nieuw voorstel als de speler en de kosten bij je club passen.':
   'Je belangstelling is doorgegeven. Alleen bij plaatsing en een nog open opleiding kan hij bij de seizoensstart terugkomen. Er ligt geen bod.'):
   reason&&talent29.canContact45(w,mine,t,p)?btn('academy14:call:'+p.id,'Belangstelling doorgeven','primary send29')+
    quiet('Bij plaatsing kan de zaakwaarnemer op de eerste dag terugkomen. Dit is geen bod en geeft geen voorrang.'):'';
  const previous=talent29.previous44(p,mine.id,q);
  const reminder=previous?quiet('Hij wees bij jouw club voor deze rol en looptijd '+cash(previous[0])+' per week af'+
   (previous[4]!=null?' met '+cash(previous[4])+' tekengeld':'')+'. '+
   (talent29.reconsider44(previous,q)?'Je kunt opnieuw bieden.':'Je voorstel lijkt erop. Je kunt zelf bieden of de voorwaarden aanpassen.')):'';
  $('#preview29').innerHTML=reminder+estimate+statRow29('Tekengeld',cash(q.fee))+statRow29('Loon per volledig seizoen',cash(q.weekly*52))+
   (weekly>0&&weekly<=100000?modUiAccounts.commitment42(w,mine,p,{years,weekly,fee:q.fee}):'')+
   call+(reason?quiet(reason):(frozen?quiet('Je voorstel ligt al bij de speler.'):btn('academy14:send:'+p.id,old?old.owner42?'Voorstel aanpassen':'Voorstel zelf bevestigen':'Profcontract aanbieden','primary send29')))+
   quiet('Bij akkoord gaat hij direct naar je selectie. Dan betaal je tekengeld en vanaf die dag loon.'+(w.day>=164?' De slotdagen komen boven op de looptijd.':'')+(windowOpen(w)?' Hij kan meteen tekenen of aanbiedingen afwegen.':' Je eigen jeugd mag ook nu tekenen.'))
 }
 $('#wage29').oninput=refresh;$('#length29').onchange=refresh;refresh()
}
async function academyAction29(k,id){
 const z=talent29.locate(w,id),t=me();
 if(w.unemployed20||!z?.p||!talent29.seen(w,t,z.t,z.p)){toast('Deze speler is niet meer beschikbaar.');return true}
 const {p}=z;
 if(k==='inspect'){proposal29(z.t,p);return true}
 if(k==='call'){
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!talent29.contact45(w,t,z.t,p)){toast('Geen terugbelverzoek mogelijk.');return true}
  await saveWorld(w);proposal29(z.t,p);return true
 }
 if(k!=='send'||!$('#wage29')||!$('#length29'))return true;
 const fee=+$('#wage29').value,years=+$('#length29').value;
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
  if(!p.race29)continue;
  const x=notice29(other,p);if(!x.known)continue;
  const links=[['academy14:inspect:'+p.id,'Voorstel bekijken']];
  if(x.now){
   add(w.day,'person','Jeugdcontract',p.name+' · reageer nu','De zaakwaarnemer vraagt om een voorstel. Bij doorgaan beslist de speler.',{links,action:true});
   continue
  }
  add(x.due-1,'person','Jeugdcontract',p.name+(x.own?' · laatste aanpassing':' · reageer vandaag'),'De speler kiest op '+dateLabel(w,x.due)+'. '+(x.own?'Je aanbod ligt er al.':'Je kunt nog een eerste profcontract aanbieden.'),{links,action:!x.own});
  add(x.due,'person','Jeugdcontract','Besluit van '+p.name,'De speler weegt zijn opties af bij de start van de dag.',{links})
 }
}
function compareBtn29(p){
 const active=compare29.includes(p.id);
 return '<div class="actions compareBtns29">'+btn('compare29:'+p.id,active?'Uit vergelijking':'Vergelijken +','tiny')+(compare29.length?jump('Scout','Vergelijken','Vergelijk ('+compare29.length+')','tiny'):'')+'</div>'
}
function bid29(p){
 const z=talent29.sourceOf(w,p.id);
 if(!z.p||z.t===me()||w.unemployed20)return '';
 const {t}=z,tr=talent29.tracking(w,p),prior=modWorldMarket.survey21(w,p).latest?.rows.find(x=>x.id===p.id);
 const obs=talent29.grades(w,me(),p),keys=Object.keys(attributes).sort((a,b)=>obs.g[b]-obs.g[a]);
 const q=modWorldDeals.proposal(w,me(),p,t,3),fee=t?value(modWorldRecruitment.report9(w,me(),p)):0;
 const limit=q&&modWorldMarket.permitBid11(w,me(),Math.round(fee),q.fee,q.weekly);
 const message=!limit?'':!q.willing?'Interesse lijkt laag.':!limit.ok?'Dit voorstel lijkt buiten je budget te vallen.':'Dit lijkt betaalbaar. De uiteindelijke voorwaarden kunnen afwijken.';
 return '<div class="hub29">'+(!t&&p.school29&&!p.school29[4]?quiet('Na zijn opleiding bij '+name(p.school29[0])+' zoekt hij als transfervrije speler zijn eerste profcontract.'):'' )+compareBtn29(p)+
 '<details class="fold29"><summary>Scoutadvies · '+Math.round(obs.n)+'% informatie</summary>'+
 statRow29('Sterk · '+attributes[keys[0]],range20(p,keys[0]))+
 statRow29('Aandacht · '+attributes[keys.at(-1)],range20(p,keys.at(-1)))+
 statRow29('Mogelijke piek',range20(p,'potential'))+
 (prior?.outlook29?statRow29('Bij rapport'+(Number.isFinite(prior.basis29)?' · '+Math.round(prior.basis29)+'% info':''),prior.outlook29.join('–')):'')+
 (tr.first?statRow29('Gevolgd sinds S'+tr.first.year+' · '+dateLabel(tr.first,tr.first.day),modCoreMatchStats.minuteText21(tr.minutes)+' min gespeeld'):'')+
 observeHealth29(p)+(q?statRow29('Looneis per week',cash(q.weekly))+statRow29('Tekengeld indicatief',cash(q.fee))+
 statRow29(t?'Waarde + tekengeld':'Transfersom',cash(t?fee+q.fee:0))+quiet(message+(t?' De marktwaarde is geen vraagprijs.':' Zonder transfersom blijven loon en tekengeld verschuldigd.')):'')+
 quiet('Meer informatie verkleint de onzekerheid. Het percentage geeft geen kans op succes aan.')+'</details></div>'
}
function comparison29(){
 const pick=compare29.map(comparisonSource29).filter(x=>x.p);
 const current=pick.map(z=>z.p.id);
 const calc=({t,p,school})=>{
  const q=school?talent29.ask(w,me(),t,p):t===me()?null:modWorldDeals.proposal(w,me(),p,t,3);
  const own=t===me(),form=modWorldDeals.evidence24(p);
  const score=k=>school&&own?p[k]:range20(p,k);
  return [p.name,(t?.name||'Vrij')+(school?' · jeugd':''),p.age,own?p.profile:modWorldRecruitment.report9(w,me(),p).profile,school&&own?overall(p):range20(p,'rating'),range20(p,'potential'),
    ...Object.keys(attributes).map(score),form.n?form.mean.toFixed(1).replace('.',','):'–',p.med12?.injuries?.length||0,
    school?'–':cash(value(own?p:modWorldRecruitment.report9(w,me(),p))),cash(own&&!school?wage(p):q.weekly),own&&!school?'–':cash(q.fee),modWorldDeals.roles17[modWorldRecruitment.minutes42(w,me(),own?p:modWorldRecruitment.report9(w,me(),p)).role],
    school?'Eerste contract':own?'Eigen club':q.willing?'Staat open':'Laag',school&&own?'Eigen jeugd':Math.round(modWorldMarket.scouting20(w,p))+'%']
 };
 const pair=pick.map(calc);
 const labels=['Speler','Club','Leeftijd','Profiel','Rating','Perspectief',...Object.values(attributes),'Cijfer¹','Blessures²','Waarde','Weekloon³','Tekengeld³','Rol','Interesse','Informatie'];
 const grid='<div class="grid29">'+labels.map((n,i)=>'<span>'+esc(n)+'</span>'+[0,1].map(j=>'<b>'+esc(pair[j]?.[i]??'–')+'</b>').join('')).join('')+'<span></span>'+pick.map(x=>btn('compare29:'+x.p.id,'Wis','tiny')).join('')+'</div>';
 const watches=(w.watchlist||[]).map(x=>comparisonSource29(x.id)).filter(x=>x.p&&!current.includes(x.p.id));
 return panel('Spelers vergelijken',(pick.length?grid+quiet('¹ Beschikbare beoordelingen. ² Geregistreerde blessures. ³ Indicatie bij een contract van drie jaar, bij eigen spelers het huidige loon. Bij jeugd zie je het voorgestelde eerste contract.'):'')+
 (pick.length<2?quiet('Open een spelersprofiel en tik op Vergelijken +. Of kies hieronder iemand uit je shortlist of selectie.'):'')+
 '<div class="actions">'+jump('Scout','Zoeken','Zoeken')+jump('Scout','Shortlist','Shortlist')+'</div>'+
 (pick.length<2?'<h3>Voeg toe</h3>'+[...watches,...me().roster.filter(p=>!current.includes(p.id)).map(p=>({p,t:me()}))].map(({p,t})=>line15(esc(p.name),'+',esc(t?.name||'Vrij'),'compare29:'+p.id)).join(''):''))
}
function opposition29(){
 const future=w.fixtures.filter(f=>!f.sc&&f.day>=w.day&&(f.h===w.club||f.a===w.club)&&w.teams[f.h]&&w.teams[f.a]).sort((a,b)=>a.day-b.day);
 const opts=[...new Set(future.map(f=>f.h===w.club?f.a:f.h))].map(id=>w.teams[id]).filter(Boolean);
 const all=[...opts,...list20().filter(t=>t!==me()&&!opts.includes(t)).sort((a,b)=>a.name.localeCompare(b.name))];
 const t=all.find(x=>x.id===opponent29)||all[0];if(!t)return panel('Tegenstander',quiet('Geen clubs beschikbaar.'));
 const next=future.find(f=>f.h===t.id||f.a===t.id),form=w.fixtures.filter(f=>f.sc&&f.day<modWorldOpposition.cutoff(w)&&(f.h===t.id||f.a===t.id)).sort((a,b)=>b.day-a.day).slice(0,5).reverse();
 const ratings=t.roster.map(p=>({p,...talent29.grades(w,me(),p)})).sort((a,b)=>b.r-a.r);
 const five=ratings.filter(x=>!(x.p.injuredUntil>w.day)).slice(0,5);
 const rank=Object.keys(attributes).map(k=>[k,sum15(five.map(x=>x.g[k]))/Math.max(1,five.length)]).sort((a,b)=>b[1]-a[1]);
 const formLine=form.map(f=>{const s=+(f.a===t.id);const diff=modWorldCompetitions.result44(f,s);return diff>0?'W':diff<0?'V':'G'}).join(' · ');
 return panel('Tegenstander',label('Kies een club','<select id="opp29">'+options(all.map(x=>[x.id,(opts.includes(x)?dateLabel(w,future.find(f=>f.h===x.id||f.a===x.id).day)+' · ':'')+x.name]),t.id)+'</select>')+
  '<div class="actions">'+btn('opp29','Toon selectie')+btn('compare37','Analysecentrum','primary')+btn('clubpage:'+t.id+':squad','Clubprofiel')+'</div><h3>'+esc(t.name)+'</h3>'+
  (next?quiet(dateLabel(w,next.day)+' · '+fixtureName(next)+' · '+(next.h===w.club?'thuis':'uit')):'')+
  statRow29('Recente vorm',formLine||'Nog geen duels')+
  (five.length?statRow29('Sterkste punt',attributes[rank[0][0]]+' · '+Math.round(rank[0][1]))+statRow29('Relatief zwak',attributes[rank.at(-1)[0]]+' · '+Math.round(rank.at(-1)[1]))+quiet('Schatting voor de vijf hoogst beoordeelde spelers zonder actuele blessure. De opstelling kan anders uitvallen.'):'')+
  ratings.map(({p,g})=>{const key=Object.keys(attributes).sort((a,b)=>g[b]-g[a])[0];return line15(esc(p.name),range20(p,'rating'),esc(g.profile)+' · '+attributes[key]+' '+range20(p,key)+(p.injuredUntil>w.day?' · geblesseerd':''),'bid:'+t.id+':'+p.id)}).join(''),'hub29')
}
function assignment29(id=''){
 const z=id?comparisonSource29(id):null;
 if(id&&(!z.p||z.t===me()))return false;
 const a=id?{}:{...scout20},t=me();
 const scope=z?z.t?.country||'':a.country||'';
 const priority=scout20.attr||z?.p&&modWorldMarket.survey21(w,z.p).latest?.attr21||modWorldRecruitment.recruitmentNeed(t).attr;
 draft29={id,filters:a,scope,priority};
 const fill=(k,optionsList,v)=>'<select id="'+k+'">'+options(optionsList,v)+'</select>';
 const form=id?quiet('Je scout volgt '+z.p.name+' persoonlijk. Het rapport bevat een nieuwe inschatting van zijn kwaliteiten en ontwikkeling.'):
 label('Clubland',fill('scope',[['','Wereldwijd'],...nations.map(n=>[n.n,n.n]).sort((a,b)=>a[1].localeCompare(b[1]))],scope))+
 label('Prioriteit',fill('attr',Object.entries(attributes),priority))+
 label('Rol op het veld',fill('scoutneed',[['','Gekozen eigenschap'],['anchor','Anker'],['creator','Spelverdeler'],['shooter','Afmaker'],['talent','Talent']],a.aim29==='later'?'talent':''))+
 label('Maximale waarde (€)','<input id="scoutbudget" type="number" inputmode="numeric" min="0" placeholder="Onbegrensd" value="'+esc(a.value||'')+'">')+
 quiet('Actieve zoekfilters blijven gelden. Een opdracht kan ook geen kandidaten opleveren.');
 modal(id?'Individueel rapport':'Scout op pad','<div class="hub29">'+form+'<div id="quote29"></div></div>');
 function refresh(){
  const c=$('#scope')?.value??scope,q=talent29.quote(w,t,c,!!id);
  const conflict=a.status==='Vrij'&&(c||a.div||a.region)||c&&(a.region==='local'&&c!==t.country||a.region==='away'&&c===t.country);
  const reason=talent29.orders42(w).length>=talent29.capacity42(t)?'Alle scouts zijn al op pad.':conflict?'Deze combinatie van status en gebied is niet mogelijk. Wis de filters of kies een ander gebied.':q.reason;
  $('#quote29').innerHTML=statRow29('Eenmalige kosten',cash(q.price))+statRow29('Beschikbare kas',cash(t.cash))+
   (reason?quiet(reason):statRow29('Ruimte na reservering voor loon en termijnen',cash(q.afterPay43))+statRow29('Verwacht saldo aan het eind van het seizoen na deze opdracht',cash(q.afterClose43))+
    (q.payday44?quiet(modUiAccounts.payText44(q.payday44)+' Je kunt de opdracht ook uitstellen.'):Math.min(q.afterPay43,q.afterClose43)<0?quiet('Er dreigt een tekort. Je kunt de opdracht uitstellen of eerst ruimte maken.'):'')+
    quiet('Je betaalt de reiskosten meteen. Ook bij annulering of een leeg rapport blijven ze betaald.')+
    statRow29('Rapport op',dateLabel(w,q.due)+' · '+quantity(q.days,'dag','dagen'))+btn('sendscout','Opdracht geven · '+cash(q.price),'primary send29'))
 }
 if($('#scope'))$('#scope').onchange=refresh;
 refresh();return true
}
async function sendScout29(){
 if(!draft29||!$('#quote29')||submitting29)return true;
 const {id,scope,filters,priority}=draft29;
 const c=$('#scope')?.value??scope,k=$('#attr')?.value||priority,need=$('#scoutneed')?.value||'',fee=+($('#scoutbudget')?.value||0)/1000;
 submitting29=true;
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!talent29.start(w,c,k,need,fee,filters,id||null)){toast('Controleer de opdracht, het bedrag en je budget.');return true}
  note(w,'Scout op pad · rapport op '+dateLabel(w,w.scout.due)+' · '+cash(w.scout.price29)+'.');
  await saveWorld(w);draft29=null;$('#sheet').close();go15('Scout','Rapporten')
 }finally{submitting29=false}
 return true
}
function firstSteps29(t){
 const ids=t.intake14?.released29||[];
 if(!ids.length)return '';
 const rows=ids.map(id=>{
  const z=talent29.sourceOf(w,id);
  if(!z.p)return '';
  return line15(esc(z.p.name),z.t===t?overall(z.p):range20(z.p,'rating'),esc(z.t?.name||'Nog transfervrij')+' · '+z.p.age+' jr',z.t===t?'player:'+t.roster.indexOf(z.p):'bid:'+(z.t?.id||'free')+':'+id)
 }).join('');
 return '<details class="fold29"><summary>Na de opleiding · '+ids.length+'</summary>'+
  quiet('Deze spelers verlieten je opleiding bij de seizoenswissel en zochten verder als vrije speler. Bij een overstap gelden nu de gewone contractvoorwaarden.')+rows+'</details>'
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
 toast(previous?'Van je shortlist gehaald.':'Je volgt '+z.p.name+' via je shortlist.');return true
}

function reports21(){
 const row=r=>{
  const {p,t,school}=comparisonSource29(r.id);
  if(school)return schoolRow29(t,p);
  if(!p)return line15(esc(r.name),'','Niet meer beschikbaar');
  if(t===me())return line15(esc(p.name),'Eigen club','Bekijk profiel','player:'+t.roster.indexOf(p));
  const owner=t?.id||'free';
  return line15(esc(p.name),range20(p,'rating'),esc(t?.name||'Transfervrij')+' · '+amount15(value(modWorldRecruitment.report9(w,me(),p)))+' · '+Math.round(modUiTransferTerms.scouting20(w,p))+'%'+(owner!==r.owner?'<br>Van club veranderd':'')+'<br>Perspectief '+range20(p,'potential')+(r.outlook29&&r.outlook29.join('–')!==range20(p,'potential')?' · eerder '+r.outlook29.join('–'):''),'bid:'+owner+':'+p.id)
 };
 const list=(w.reports15||[]).filter(x=>x.club===w.club).map((x,i)=>{
  const title=x.focused21?'Speler gevolgd':({anchor:'Anker',creator:'Spelverdeler',shooter:'Afmaker',talent:'Talent'})[x.need21]||attributes[x.attr21]||'Opdracht';
  const heading='S'+x.year+' · '+dateLabel(x,x.day)+' · '+title;
  const rows=(x.price29!=null?quiet((x.area29||'Wereldwijd')+' · '+cash(x.price29)+(x.focused21?'':' · '+x.rows.length+' getoond van '+x.found29+' gevonden')):'')+empty15(x.rows.map(row).join(''),'Geen spelers binnen deze opdracht.');
  return i?'<details class="advicePast21"><summary>'+esc(heading)+'</summary>'+rows+'</details>':'<h3>'+esc(heading)+'</h3>'+rows
 }).join('');
 const orders=talent29.orders42(w);
 const pending=statRow29('Scouts op pad',orders.length+' / '+talent29.capacity42(me()))+orders.map((order,i)=>line15('Opdracht loopt',dateLabel(w,order.due),esc((order.target20&&comparisonSource29(order.target20).p?.name)||order.country||'Wereldwijd'))+
  btn('cancelStudy42:'+i,'Opdracht stoppen · geen restitutie','tiny')).join('');
 return panel('Scoutingrapporten',pending+(orders.length<talent29.capacity42(me())&&!w.finished?btn('scout','Nieuwe opdracht','primary'):'')+(list?quiet('Huidige club, waarde en schatting. Tik op een naam voor advies.')+list:quiet('Je afgeronde opdrachten verschijnen hier.'))+jump('Scout','Zoeken','Kandidaten zoeken'))
}
function searchPlayers20(){
 const t=me(),a=scout20,need=modWorldRecruitment.recruitmentNeed(t),pool=list20().filter(c=>c!==t).flatMap(c=>c.roster.map(x=>[c,x])).concat(w.free.map(x=>[null,x]));
 const input=(key,title)=>label(title,'<input type="number" inputmode="numeric" min="0" data-find20="'+key+'" value="'+esc(a[key]||'')+'">');
 const choice=(key,title,list)=>label(title,'<select data-find20="'+key+'">'+options([['','Alle'],...list.map(x=>Array.isArray(x)?x:[x,x])],a[key]||'')+'</select>');
 const unique=l=>Array.from(new Set(l)).sort();
 const hint={aim:'Een technicus voor geplaatste ballen',power:'Een schutter met meer kracht',mass:'Een zwaar anker voor de verdediging',stamina:'Een allrounder met veel conditie'}[need.attr];
 const found=talent29.filter(w,t,a);
 found.sort((x,y)=>filter20==='Potentie'?y.talent-x.talent:filter20==='Rating'?y.r-x.r:filter20==='Loon'?x.weekly-y.weekly:y.score-x.score);
 const filters='<details class="find20"><summary>Zoekprofiel · '+quantity(Object.values(a).filter(Boolean).length,'filter')+'</summary><div class="policy20">'+
 choice('aim29','Doel',[['now','Directe versterking'],['later','Voor de toekomst']])+choice('region','Gebied',[['local','Eigen land'],['away','Buitenland']])+
 input('minage','Leeftijd vanaf')+input('age','Leeftijd t/m')+input('rating','Rating vanaf')+input('maxrating','Rating t/m')+input('potential','Potentie vanaf')+input('contract','Max. jaren contract')+input('value','Max. waarde (€)')+input('wage','Max. looneis per week (€)')+
 choice('attr','Eigenschap',Object.entries(attributes))+input('min','Min. score (60)')+
 Object.entries(attributes).map(([k,s])=>input('min_'+k,s+' vanaf')).join('')+
 choice('profile','Profiel',['Afmaker','Allrounder','Anker','Loper','Regisseur','Veelzijdig'])+choice('role','Verwachte rol',modWorldDeals.roles17.map((x,i)=>[String(i),x]))+
 choice('nat','Nationaliteit',nations.map(n=>[n.c,n.n]).sort((a,b)=>a[1].localeCompare(b[1])))+choice('country','Werkland',nations.map(n=>n.n).sort())+choice('div','Divisie',[0,1,2,3,4].map(i=>[String(i),divName(i)]))+
 choice('status','Status',['Vrij','Transferlijst','Huur'])+choice('interest','Interesse',['Hoog','Open','Laag'])+choice('trait','Persoonlijkheid',['Loyaal','Ambitieus','Loonbewust','Geduldig','Professioneel','Avontuurlijk','Competitief','Wil spelen','Zoekt zekerheid','Flexibel','Veerkrachtig','Honkvast'])+'</div><div class="actions">'+btn('find20','Zoeken','primary')+btn('wipe20','Wissen')+'</div></details>';
 return panel('Scouting','<div class="hero20"><small>Advies voor je vijf</small><h3>'+esc(hint||'Extra diepte op de bank')+'</h3>'+focus21(need.attr,a)+'</div>'+filters+
 (Object.values(a).some(Boolean)?'<div class="active29">'+esc([a.aim29==='later'?'Toekomst':a.aim29==='now'?'Direct':'',a.status,a.country,a.minage?'Vanaf '+a.minage+' jr':'',a.age?'T/m '+a.age+' jr':'',a.rating?'Rating ≥ '+a.rating:'',a.profile,a.attr?attributes[a.attr]+' ≥ '+(a.min||60):''].filter(Boolean).join(' · '))+btn('wipe20','Wis filters','tiny')+'</div>':'')+
 quiet(a.trait?'Persoonlijkheid is pas bekend bij een rapport vanaf 48%.':'Zoeken is gratis. Een opdracht gebruikt je filters en kan ook niets opleveren. Ratings en groei zijn schattingen.')+
 '<h3>'+quantity(found.length,'kandidaat','kandidaten')+'</h3>'+nav20('filter20',['','Rating','Potentie','Loon'],filter20)+slice20(found,({club,p,n,role,interest,weekly})=>line15(flag(p.nat)+esc(p.name),range20(p,'rating'),esc(club?.name||'Vrij')+(club?'':' · '+(p.prior20?.year===0?'Geschatte voorgeschiedenis · ':'')+esc(modUiClubStart.freeReason(p)))+' · '+p.age+' jr · '+modWorldDeals.roles17[role]+(a.attr?'<br>'+attributes[a.attr]+' '+range20(p,a.attr):'')+'<br>Potentie '+range20(p,'potential')+' · Looneis ca. '+cash(weekly)+'/wk<br>Interesse '+interest.toLowerCase()+' · rapport '+n+'%','bid:'+(club?.id||'free')+':'+p.id)))
}
function freeHub20(){
 const f=ownPending(w);
 return panel('Jij bent aan zet',contractOffer(w)+'<h3>Zonder club</h3>'+quiet('Je kunt de tijd laten doorlopen, een vacature bekijken of je beschikbaarheid aanpassen. Je ontvangt geen salaris zonder club.')+(modUiCoachFinance.settlements(w).length?jump('Trainer','Vermogen','Schikkingsvoorstel beoordelen','primary'):'')+stats15(['Rating',w.unemployed20.rating],['Reputatie',Math.round(modWorldJobs.reputation17(w))],['Sinds','S'+w.unemployed20.year])+
 '<div class="actions">'+(w.finished?btn('jobs','Aanbiedingen','primary')+btn('season',w.jobOffer?.signed?'Begin bij nieuwe club':'Nog een seizoen wachten'):f?btn('cplay',modWorldDeals.ownerMatch21(w,f)?'Wedstrijd bekijken':'Interland spelen','primary')+btn('csim','Simuleren')+(f.type==='intl'?btn('prep','Kies je vijf'):'')+btn('opposition','Analysecentrum'):btn('freeDay20','Verder','primary'))+jump('Trainer','Vacatures','Vacatures')+btn('nationaljob','Bondscoach')+btn('rulesworld','Spelbeheer')+'</div>')+world20('Nieuws')
}

