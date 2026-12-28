function menu15(){
 const descriptions={
  Selectie:'Spelers, fitheid en contracten',Tactiek:'Opstelling en oefenduels',Kalender:'Programma en deadlines',Inbox:'Berichten en uitnodigingen',
  Transfers:'Kopen, huren en verkopen',Scout:'Talenten en rapporten',Bestuur:'Overleg, doelen en stadion',Geld:'Clubkas, lonen en betalingen',
  Competities:'Stand, beker en play-offs',Europa:'Toernooien en plaatsen',Interlands:'Landen en selecties',Wereld:'Nieuws en clubprestige',
  Trainer:'Mijn contract en vacatures',Eigendom:'Clubs en aandelen',Statistieken:'Cijfers en prestaties',Historie:'Erelijst en records'
 };
 const sections=w.unemployed20?[['Voetbalwereld',['Competities','Europa','Interlands','Wereld','Trainer','Eigendom','Historie']]]:
  [['Wedstrijddag',['Selectie','Tactiek','Kalender','Inbox']],['Clubzaken',['Transfers','Scout','Bestuur','Geld']],['Voetbalwereld',['Competities','Europa','Interlands','Wereld']],['Carrière',['Trainer','Eigendom','Statistieken','Historie']]];
 const tile=k=>jump(k,'',ico(hubs[k][0])+(w.unemployed20?'':badge15(k))+'<span>'+hubs[k][1]+'</span><small>'+descriptions[k]+'</small>','tile15');
 return sections.map(([title,keys],i)=>'<section class="hub15 tone'+i+'"><h2>'+title+'</h2><div>'+keys.map(tile).join('')+'</div></section>').join('');
}
const places31=new Map();
function go15(k,p='',back=false,restore=false){
 if(isOwnerDesk42()&&!['Transfers','Scout','Selectie','Geld','Bestuur','Competities','Europa'].includes(k)){
  switchDesk42(false);if(k!=='Eigendom'){k='Eigendom';p='Mijn club'}back=true;restore=false;
 }
 
 // These shortcuts share the transfer desk. Preserve the existing links and back stack.
 if(k==='Scout'&&['Rapporten','Shortlist'].includes(p))k='Transfers';
 const dest=places31.get(k);
 const y=restore&&dest&&tab!==k?dest.scroll:0;
 if(restore&&dest&&tab!==k)p=dest.page;
 places31.set(tab,{scroll:scrollY,page:page15});

 if(w.unemployed20&&!['Overzicht','Wereld','Menu','Trainer','Interlands','Historie','Competities','Europa','Eigendom'].includes(k)){toast('Je hebt nog geen club.');return}
 if(!back&&tab!==k){trail.push([tab,page15,scrollY]);if(trail.length>16)trail.shift()}
 if(k==='Overzicht')trail=[];
 location20=level20=filter20=query20='';page20=pick20=0;tab=k;page15=p||routes(k)[0]?.[0]||'';
 sort15='';filter15='';asc=false;part15=0;
 if(k==='Kalender'&&!back&&!restore&&page15==='Agenda'){selectedDay=null;calendarMode='upcoming'}
 if(k==='Transfers'||k==='Scout'){
  transferSection=['Scouting','Transacties'].includes(page15)?page15:['Markt','Shortlist'].includes(page15)?'Markt':'Biedingen';
  if((page15==='Shortlist')!==(marketFilter==='watch')&&['Shortlist','Markt'].includes(page15)){marketFilter=page15==='Shortlist'?'watch':'all';marketPage=0;marketText=marketCountry=marketNeed=marketWage=marketFee='';marketMinima={};marketDetail={}}
 }
 if(k==='Competities'){compTab=page15==='Beker'?'Beker':'Stand';round=null;roundMode='Stand';if(div===4&&page15!=='Wachtkamer')div=3}
 if(k==='Bestuur')office=page15;
 if(!w.custom&&me().lastDay!=null&&me().lastDay<w.day)recover(w,me());
 render();window.scrollTo(0,y);
 if(page15==='Clubprestige'&&!y&&!back&&innerHeight<760)document.querySelector('.pr36')?.scrollIntoView({block:'start'});
}
function header15(){
 if(tab==='Eigendom'&&page15==='Mijn club')return '<div class="oaBack42">'+btn('back15',ico('back')+' Terug')+jump('Eigendom','Belangen','Alle belangen')+'</div>';
 const menu=tab==='Menu',list=isOwnerDesk42()&&tab==='Selectie'?[]:routes(tab),title=menu?'Alle centra':hubs[tab]?.[1];
 if(!title)return '';
 return '<div class="head15">'+btn('back15',ico('back')+'<span>Terug</span>')+'<h2>'+title+'</h2>'+'<span aria-hidden="true"></span>'+'</div>'+
 (list.length>1?'<nav class="rail15" aria-label="'+title+'">'+list.map(([p,i])=>jump(tab,p,ico(i)+'<span>'+p+'</span>',p===page15?'on':'')).join('')+'</nav>':'');
}
function board15(){
 const b=boardReport(w),t=me(),signed=x=>(x>0?'+':'')+x;
 const waiting=t.division===4,meeting=waiting?null:[4,8,12,14].find(n=>b.played<n);
 const tone=b.trust>=75?'Sterk vertrouwen':b.trust>=60?'Veel vertrouwen':b.trust>=45?'Voldoende vertrouwen':b.trust>=30?'Onder druk':'Weinig vertrouwen';
 const heading=w.finished?'Eindbeoordeling':!b.played?'Start van het seizoen':tone;
 const evaluation=w.finished?'Seizoen '+w.year:meeting?'Volgend overleg na '+meeting+' competitieduels':'Beoordeling bij de jaarafsluiting';
 const base=!b.played&&!w.finished;
 const keyStats=[['Klassering',b.results],['Laatste vier duels',b.form],['Doelen',b.objectives],['Negatieve kas',b.pressure],['Relaties en steun',b.relations],['Afspraken',b.agreements]];
 const details=keyStats.map(([label,n])=>'<div><span>'+label+'</span><b class="'+(n<0?'minus21':n>0?'plus21':'')+'">'+signed(n||0)+'</b></div>').join('');
 const important=keyStats.filter(x=>x[1]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
 const note=base?'Je begint met 50 van de 100 punten. Je resultaten en afspraken bepalen hoe het vertrouwen verandert.':
   important.length?'Grootste invloed op het vertrouwen · '+important[0][0].toLowerCase()+' ('+signed(important[0][1])+').':'Het vertrouwen staat nog op het beginniveau.';
 const rank=!waiting?(b.played?'Nu '+b.rank+'e · ':'')+'Verwacht '+b.plan.place+'e van 8':'Wachtkamer · '+t.country;
 const items=b.goals.map(g=>{
  const price=['sales','gain','reserve'].includes(g.type),rank=g.type==='rank';
  const label=g.until?'Meerjarig · t/m seizoen '+g.until:g.weight===3?'Hoofddoel':'Nevendoel';
  const result=g.final?(g.met?'Behaald':'Gemist'):g.met?'Op koers':g.until?'Lopend':'Nog te halen';
  const binary=['role','retain','up','stay','build','europe'].includes(g.type);
  const title=({clean:'Houd '+g.target+' keer de nul in de competitie',home:'Haal thuis '+g.target+' punten',wins:'Win '+g.target+' competitieduels',youth:'Geef spelers t/m 22 jaar samen '+g.target+' officiële speelbeurten',cup:'Win '+g.target+(g.target===1?' bekerduel':' bekerduels'),continental:'Haal '+g.target+' punten in de Europese groepsfase'})[g.type]||g.label;
  const val=g.type==='paycut'?g.value+'% van '+g.target+'%':price?amount15(g.value)+' van '+amount15(g.target):rank?(g.value?'Plaats '+g.value:'Nog niet gestart'):g.value+' van '+g.target;
  const ratio=rank?g.value?Math.min(1,g.target/g.value):0:Math.min(1,Math.max(0,g.value/g.target));
  return '<article class="goal15 measure21 '+(g.met?'met':g.final?'miss':'')+'"><div><small>'+label+'</small><span>'+result+'</span></div><h3>'+esc(title)+'</h3>'+
   (binary?'':(rank?'':'<progress aria-label="'+esc(title)+'" max="1" value="'+ratio+'"></progress>')+'<b>'+val+'</b>')+'</article>';
 }).join('');
 const lead='<div class="trust14" style="--trust:'+b.trust+'%"><strong>'+b.trust+'</strong><div><b>'+heading+'</b><small>'+evaluation+'</small></div></div>';
 const more='<details class="scoreExplain21"><summary>Hoe wordt het vertrouwen berekend?</summary><div><span>Startvertrouwen</span><b>50</b></div>'+details+
   '<div><span>Vertrouwen</span><b>'+b.trust+' / 100</b></div><p>Een hoofddoel telt driemaal zo zwaar als een nevendoel. Een meerjarig doel telt dubbel. Het vertrouwen blijft tussen 5 en 99.</p></details>';
 return panel('Bestuurskamer',lead+quiet(note)+(t.review?.year===w.year?quiet(t.review.msg):'')+
   '<div class="boardLine21"><b>'+esc(rank)+'</b>'+jump('Bestuur','Overleg',w.private21?.invite?'Reageren':'Overleg')+'</div>'+
   (w.private21?.invite?quiet('De voorzitter wil je spreken.'):'')+
   '<div class="cards15">'+items+'</div>'+more+'<div class="actions">'+jump('Geld','','Begroting')+jump('Geld','Contracten','Contracten')+jump('Inbox','','Inbox')+'</div>');
}
function birthdays15(){
 return me().roster.map((p,i)=>{
 const b=modWorldBirthdays.birthday(w,p),d=new Date(Date.UTC(2025+w.year+Number(b.key<(w.aug16?805:705)),Math.floor(b.key/100)-1,b.key%100));
 return {p,i,day:(+d-epoch16(w))/86400000,age:d.getUTCFullYear()-b.year};
 }).sort((a,b)=>a.day-b.day);
}
function roster15(mode){
 if(!w.custom&&mode==='Planning')return planning14.view(w);
 if(!w.custom&&mode==='Vergelijken')return planning14.compare(w);
 if(!w.custom&&squad14.pages.includes(mode))return squad14.view(w,mode);
 if(mode==='Kleedkamer')return dressing21();
 if(mode==='Rollen'){
  const all=me().roster,watch=all.filter(p=>p.mood17?.state>0);
  const items=(filter15==='watch'?watch:all).slice().sort((a,b)=>(b.mood17?.state||0)-(a.mood17?.state||0)||(b.mood17?.role||0)-(a.mood17?.role||0));
  return panel('Rollen & speeltijd',tabs15('filter15',[['','Iedereen'],['watch','Aandacht · '+watch.length]],filter15)+
   quiet('De streep markeert de afspraak. Alleen de laatste tien officiële clubduels waarvoor de speler beschikbaar was tellen mee.')+
   (items.map(p=>btn('player:'+all.indexOf(p),'<span class="player17"><b>'+esc(p.name)+'</b><small>'+overall(p)+' ›</small></span>'+modUiTransferTerms.mood17(w,p),'role17')).join('')||quiet('Iedereen is tevreden.'))+jump('Selectie','Contracten','Naar contracten'));
 }
 const t=me(),players=t.roster,b=budgetForecast(w,t),loan=outgoingLoans(w),due=players.filter(p=>!p.loan&&p.contract===1).length;
 const cols={Spelers:['Rating','Leeftijd','Fit'],Ratings:['Rating','Potentie','Kracht','Precisie','Massa','Conditie'],Waarde:['Waarde','Loon','Rating'],Fitheid:['Fit','Ritme','Conditie','Rating'],Groei:['Leeftijd','Rating','Potentie','Groei'],Prestaties:['Duels','Goals','Cijfer','Caps'],Contracten:['Loon','Einde','Rating'],Landen:['Land','Caps','Fit']}[mode];
 const pay=p=>wage(p)*(p.loan?.share??1);
 const gradeSeason21=p=>{const a=(p.life20?.detail21||[]).filter(r=>r[0]===w.year&&r[1]===w.club),num=sum15(a.map(r=>r[3]-(r[24]||0)));return num?Math.round(sum15(a.map(r=>r[19]))/num)/10:null};
 const val=(p,col)=>({Rating:overall(p),Leeftijd:p.age,Fit:Math.round(p.fit),Ritme:Math.round(modWorldTraining.health21.read(w,p).rhythm),Potentie:modUiTransferTerms.guess20(w,p,'potential')[2],Kracht:p.power,Precisie:p.aim,Massa:p.mass,Conditie:p.stamina,Waarde:value(p),Loon:pay(p),Einde:p.loan?1:p.contract,Land:name('n'+p.nat),Cijfer:gradeSeason21(p),Caps:p.caps15||0,Duels:p.seasonStats?.year===w.year?p.seasonStats.games:0,Goals:p.seasonStats?.year===w.year&&p.seasonStats.measured?p.seasonStats.goals:null,Groei:modUiPlayerProfile.gain12(w,p)})[col];
 const key=cols.includes(sort15)?sort15:cols[mode==='Contracten'?1:0],inc=cols.includes(sort15)?asc:['Contracten','Fitheid','Groei'].includes(mode);
 sort15=key;asc=inc;
 const filters=mode==='Contracten'?['Loopt af','Huur']:['Basis','Bank','U23','Blessure','Interland'];
 const list=players.map((p,i)=>({p,i})).filter(({p,i})=>!filter15||({Basis:i<5,Bank:i>=5,U23:p.age<=22,Blessure:p.injuredUntil>w.day,Interland:awayOnDuty(w,p),'Loopt af':!p.loan&&p.contract===1,Huur:!!p.loan})[filter15]).sort((a,b)=>{
 const x=val(a.p,key),y=val(b.p,key);return x==null?Number(y!=null):y==null?-1:(inc?1:-1)*(typeof x==='string'?x.localeCompare(y):x-y)});
 if((mode==='Fitheid'||mode==='Groei')&&!w.custom){
  const cards=list.map(({p,i})=>modUiPlayerProfile.rosterRow12(w,t,p,i,mode)).join('');
  const loans=mode==='Groei'&&loan.length?'<h3>Verhuurd</h3>'+loan.map(({p,t})=>line15(esc(p.name),overall(p),esc(t.name)+' · '+(t.outside42?'geschatte inzet '+Math.round(p.growth12?.outside42||0)+'′':modCoreMatchStats.minuteText21(p.growth12?.year===w.year?p.growth12.loanMinutes||0:0)+'′ bij huurclub'),'loanProgress12:'+p.id)).join(''):'';
  return panel(mode,tabs15('filter15',[['','Alle'],...filters.map(x=>[x,x])],filter15)+
   '<div class="order16">Sorteer '+cols.map(c=>btn('sort15:'+c,(c==='Fit'?'Fitheid':c)+(c===key?inc?' ↑':' ↓':''),c===key?'sel':'')).join('')+'</div>'+
   quiet(mode==='Groei'?'Groei sinds de seizoensstart. Potentie is een schatting. Tik voor details en training.':'De ring toont de fitheid. Tik voor belasting, herstel en medisch advies.')+
   '<div class="grid12">'+(cards||quiet('Geen spelers binnen deze selectie.'))+'</div>'+loans);
 }
 const header=mode==='Contracten'?stats15(['Per week',cash(b.weekly)],['Seizoenslast',amount15(b.payroll)],['Loopt af',due]):stats15(['Gem. rating',!players.length?'–':(sum15(players.map(overall))/players.length).toFixed(1).replace('.',',')],['Gem. leeftijd',!players.length?'–':(sum15(players.map(p=>p.age))/players.length).toFixed(1).replace('.',',')],['Waarde',amount15(sum15(players.map(value)))]);
 if(mode==='Contracten'){
 const cards=list.map(({p,i})=>{
  const future=modWorldMarket.agreement14(w,p),urgent=!future&&!p.loan&&p.contract===1,canSign=!future&&!p.loan&&!w.finished&&p.contract<4;
  return '<article class="contract16'+(urgent?' urgent16':'')+'"><div>'+btn('player:'+i,esc(p.name)+'<small>'+p.age+' jaar · '+overall(p)+'</small><small>'+(modWorldDeals.roles17[p.mood17?.role]||'')+'</small>','name16')+'<b>'+cash(pay(p))+'<small>per week</small></b></div><div><span><b>'+(future?'Vertrekt '+moveDate42(w,future):p.loan?'Huur':urgent?'Loopt af':quantity(p.contract,'seizoen','seizoenen'))+'</b><small>'+(p.loan?.end42?'Terug op '+dateLabel(w,p.loan.end42):'t/m '+contract16(w,p.loan?1:p.contract))+'</small></span>'+(canSign?btn('renew:'+i,'Verlengen',urgent?'sign16':'tiny'):btn('player:'+i,'Profiel','tiny'))+'</div></article>'
 }).join('');
 return panel('Contracten',header+tabs15('filter15',[['','Alle'],...filters.map(x=>[x,x])],filter15)+
 '<div class="order16">Sorteer '+cols.map(c=>btn('sort15:'+c,c+(c===key?inc?' ↑':' ↓':''),c===key?'sel':'')).join('')+'</div>'+
 (cards||quiet('Geen spelers binnen deze selectie.'))+loan.map(({p,t})=>line15(esc(p.name),cash(wage(p)*(1-(p.loan.share??1))), 'Verhuurd aan '+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):''))).join('')+quiet('Bedragen zijn inclusief jouw aandeel in de lonen van huurspelers.'));
 }
 const rows=list.map(({p,i})=>{
 const status=mode==='Contracten'?(p.loan?'Huur':p.contract===1?'Loopt af':quantity(p.contract,'seizoen','seizoenen'))+' · '+p.age+' jr':p.injuredUntil>w.day?'Blessure · '+esc(modWorldTraining.health21.advice(w,t,p).estimate):awayOnDuty(w,p)?'Op interlandreis':mode==='Waarde'?(p.loan?'Huur':w.saleListings?.[p.id]?'Te koop':'Onder contract'):(i<5?'Basis':'Bank')+' · '+esc(p.profile);
 return '<tr><td>'+btn('player:'+i,esc(p.name)+'<small class="'+(/Loopt af|Blessure/.test(status)?'warn15':'')+'">'+status+'</small>')+'</td>'+cols.map(c=>{
 const n=val(p,c);return '<td>'+(n==null?'–':c==='Cijfer'?n.toFixed(1).replace('.',','):c==='Land'?flag(p.nat)+' '+esc(n):c==='Einde'?contract16(w,n):c==='Loon'?cash(n):c==='Waarde'?amount15(n):c==='Fit'?n+'%':c==='Potentie'?range20(p,'potential'):n)+'</td>'}).join('')+'</tr>';
 }).join('');
 const edit=mode==='Spelers'&&!w.unemployed20&&!modWorldDeals.ownerOnly21(w)?btn('tactics',modUiSubstitutions.miniature21(teamForm(t))+'Opstelling · '+esc(t.shapeName22||modCoreFormations.label21(teamForm(t))),'preview22'):'';
 return panel(mode,header+edit+tabs15('filter15',[['','Alle'],...filters.map(x=>[x,x])],filter15)+
 '<div class="table15"><table><thead><tr><th>Speler</th>'+cols.map(c=>'<th>'+btn('sort15:'+c,c+(c===key?inc?' ↑':' ↓':''))+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
 (!rows?quiet('Geen spelers binnen deze selectie.'):'')+
 (mode==='Contracten'?quiet('Einde op de laatste seizoensdag. Tik op een naam om te verlengen. Loon toont het eigen weekaandeel.')+loan.map(({p,t})=>line15(esc(p.name),cash(wage(p)*(1-(p.loan.share??1))), 'Verhuurd aan '+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):''))).join(''):mode==='Prestaties'?quiet('Duels dit seizoen. Goals en cijfers alleen voor fysieke duels. Cijfers gelden voor je huidige club. Tik op een naam voor de volledige analyse.'):mode==='Groei'?quiet('Groei sinds de laatste seizoensbeoordeling.'):mode==='Spelers'?jump('Tactiek','','Bekijk de opstelling'):''));
}
const countries15=()=>'<div class="flags15">'+Object.keys(LEAGUE).map(x=>'<button data-act="country:'+x+'" aria-pressed="'+(x===nation)+'" aria-label="'+esc(x)+'">'+flag(LEAGUE[x])+'</button>').join('')+'</div>';
const tiers15=()=>tabs15('tier15',[0,1,2,3].map(d=>[d,'Div. '+(d+1)]),div);
const club15=(t,right,sub='')=>t?line15(crest(t)+esc(t.name),right,sub,w.teams[t.id]?'clubview:'+t.id:''):line15('Onbekende club',right,sub);
const archivedClub11=id=>w.teams[id]||w.defunct22?.[id];
