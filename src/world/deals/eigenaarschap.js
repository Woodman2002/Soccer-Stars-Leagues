function openingOwner21(w,country){
 const id='c'+(272+(w.owner21?.foundings.length||0)),rating=bound20(Math.round(w.strength[country][4]-4),22,78);
 const t=modCorePlayers.teamFrom({id,country,name:'Club',rating,division:4,empty22:true},w.seed);
 t.facilities={maintenance:6,stand:0,training:0,medical:0,scouting:0,commerce:0};
 t.absent9=['academy','scouting','commerce'];t.academy=0;t.cash=0;t.support20=0;t.pending22=true;
 const fees={stadion:Math.round(modWorldFacilities.capacity[0]*.046),training:30,medisch:36,bondslicentie:modWorldFinance.licenceCost42};
 t.manager=modWorldCoachMarket.entrant25(w,'M'+w.seed+t.id);
 const pay=interimPay10(w,t);
 const service={pay,start:w.year,until:w.year,paidYear:w.year,paid:accrual10(pay,portion11(w))};
 const expenses=modWorldFinance.settlement(w,t);
 const recurring={operating:expenses.operating,maintenance:expenses.maintenance,
  staff:modWorldFinance.staffCost45(w,t),coach:dueSalary10(w,service,1)};
 const running=modWorldFinance.round9(Object.values(recurring).reduce((a,b)=>a+b,0));
 return {club:t,fees,recurring,running,first:nextSalary10(w,service),cost:Object.values(fees).reduce((a,b)=>a+b,0)}
}
function foundingText30(text){return String(text||'').normalize('NFC').trim().replace(/ +/g,' ')}
const cuts42=['Banen','Dwars','Helften','Diagonaal','Effen'];
function validKit42(k){
 return cuts42.includes(k.pattern)&&cuts42.includes(k.awayPattern42)&&['Rond','Ruit','Schild'].includes(k.shape)&&
  [k.colour,k.trim,k.away,k.awayTrim42].every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c))&&
  k.colour.toLowerCase()!==k.trim.toLowerCase()&&k.away.toLowerCase()!==k.awayTrim42.toLowerCase();
}
function checkFounder346(w,config){
 const {country,capital,colour,trim,mark,vision}=config,name=foundingText30(config.name),place=foundingText30(config.place);
 if(!Object.hasOwn(modWorldCompetitions.initialCo,country)||!['Streep','Ruit','Ster','Bal','Kroon'].includes(mark)||!['Balans','Jeugd','Resultaat','Herstel'].includes(vision))return {field:'Land',error:'Kies een land, embleem en clubvisie.'};
 const allowed=/^[\p{L}\p{M}0-9 .&'’()\-]{2,32}$/u;
 const short=foundingText30(config.short??name.slice(0,3)).toUpperCase(),stadium=foundingText30(config.stadium??place+' Park'),away=config.away||trim;
 for(const [field,value] of [['Place',place],['Name',name],['Stadium',stadium]]){
  if(!allowed.test(value)||!/[\p{L}0-9]/u.test(value))return {field,error:'Vul clubnaam, plaats en stadionnaam in met elk 2 tot 32 tekens en minstens één letter of cijfer.'};
 }
 if(!/^[\p{L}0-9]{2,5}$/u.test(short))return {field:'Short',error:'Kies een afkorting van 2 tot 5 letters of cijfers.'};
 if(Object.values(w.teams).some(t=>foundingText30(t.name).toLowerCase()===name.toLowerCase()))return {field:'Name',error:'Kies een unieke naam. Er is al een club met deze naam.'};
 if(![colour,trim,away].every(x=>/^#[0-9a-f]{6}$/i.test(x))||colour.toLowerCase()===trim.toLowerCase())return {field:'Trim',error:'Kies twee verschillende clubkleuren.'};
 const kit={colour,trim,away,awayTrim42:config.awayTrim42||colour,shape:config.shape||'Schild',
  pattern:config.pattern||'Banen',awayPattern42:config.awayPattern42||config.pattern||'Banen'};
 if(!validKit42(kit))return {field:'AwayTrim',error:'Kies voor elk tenue een geldig ontwerp en een afwijkende accentkleur.'};
 return {country,capital,mark,vision,name,place,short,stadium,kit};
}
function foundOwner21(w,config){
 const z=owner21(w);
 if(w.custom||z.active||w.finished)return 'Oprichten kan tijdens het seizoen zonder ander meerderheidsbelang.';
 const data=checkFounder346(w,config);
 if(data.error)return data.error;
 const {country,capital,mark,vision,name,place,short,stadium,kit}=data;
 const {club:t,cost,fees}=openingOwner21(w,country),id=t.id;
 if(!Number.isSafeInteger(capital)||capital<cost||!ownerEntry21(w,{name,id},-capital,'Oprichting'))return 'Investeer minimaal '+modWorldMarket.cash(cost)+' uit je eigen banksaldo voor de drie basisvoorzieningen en de eerste bondslicentie.';
 w.teams[id]=t;t.name=name;t.short=short;t.founded21={year:w.year,day:w.day,place,...kit,mark,short,stadium,fees};
 if(config.wait42===true&&modWorldCompetitions.registrationPeriod30(w,country))t.founded21.wait42=w.year;
 modWorldFacilities.openSite(t);modWorldFinance.openBooks(t);post20(t,'ownerCapital21',capital);post20(t,'stadium9',fees.bondslicentie-cost);
 post20(t,'licence9',-fees.bondslicentie);t.licenceYear9=w.year;t.start9=0;
 init17(w);init20(w);modWorldBirthdays.birthdays(w,true);
 t.support20=0;t.owner20='Lokale aandeelhouders';z.foundings.push(id);z.portfolio[id]={pct:100,since:w.year,day:w.day,old:t.owner20};
 chair21(w,t);directionOwner21(w,t,vision);t.policy21.changed=0;
 t.boss20.caretaker21=true;
 t.manager=modWorldCoachMarket.entrant25(w,t.boss20.id);
 t.boss20.deal21=interimContract22(w,t);stockMark22(w,id);hall32.sync(w);
 t.founded21.opening42=modWorldSeasonRecord.heritage42(w,t);
 news20(w,'Bestuur',name+' uit '+place+' is opgericht en werft de eerste spelers.',id);
 return 'Club opgericht. De bondslicentie en de drie basisvoorzieningen zijn betaald. Stel je selectie samen.';
}
// The controlled club may be different from the employer. Both have a
// human desk. Holding shares without control does not create one.
function controls42(w,t){
 const id=typeof t==='string'?t:t?.id;
 return !!id&&validOffice49(w)&&(w.owner21?.active===id||!w.unemployed20&&(w.club===id||w.employer22===id));
}
// Only desk-specific fields move with the role. All other changes, including
// deadlines, fees and the single player registry, belong to the same world.
// The view never goes to IndexedDB or to a worker.
const source42=new WeakMap();
const world42=w=>source42.get(w)?.w||w;
// A pending dialog can outlive the mandate, even if a new office for the
// same club opens later. Recheck the office itself, not just the club ID.
function validOffice49(view){
 const desk=source42.get(view);
 return !desk||desk.valid();
}
const deskKeys42=['incoming','inbox28','news28','watchlist','scout','reports15','pitches28','foreignBids42'];
function office42(w,t){
 w=world42(w);
 if(!t||w.teams[t.id]!==t||t.id!==w.owner21?.active)return null;
 if(!w.unemployed20&&t.id===w.club)return w;
 const state=t.desk42??={watchlist:[],incoming:null};
 // The user can lose a job or join another employer while retaining
 // control here. Resolve the other office and its live offers together.
 const extra={club:t.id,unemployed20:null,
  get employer22(){return w.unemployed20?t.id:w.club},
  get otherBids14(){return w.unemployed20?null:{club:w.club,offers:w.offers,bidLog:w.bidLog??=[]}}};
 t.offers22??=[];t.bidLog22??=[];
 const valid=()=>w.teams[t.id]===t&&w.owner21?.active===t.id&&t.desk42===state&&(!!w.unemployed20||t.id!==w.club);
 const key=k=>k==='offers'?'offers22':k==='bidLog'?'bidLog22':k;
 const owner=k=>k==='offers'||k==='bidLog'?t:deskKeys42.includes(k)?state:Object.hasOwn(extra,k)?extra:w;
 const read=k=>{
  if((deskKeys42.includes(k)||k==='offers'||k==='bidLog'||k==='otherBids14')&&!valid()){
   return k==='offers'||k==='bidLog'||k==='watchlist'?[]:null;
  }
  return owner(k)[key(k)];
 };
 const view=new Proxy(w,{
  get:(_,k)=>read(k),
  set(_,k,v){if(valid())owner(k)[key(k)]=v;return true},
  deleteProperty(_,k){return !valid()||delete owner(k)[key(k)]},
  ownKeys:()=>[...new Set([...Object.keys(w),...Object.keys(extra),...deskKeys42])],
  getOwnPropertyDescriptor:(_,k)=>({configurable:true,enumerable:true,writable:true,value:read(k)})
 });
 source42.set(view,{w,valid});return view;
}
function ownerDesk22(w,t,fn){
 const desk=!w.finished&&office42(w,t);
 if(!desk)return false;
 const value=fn(desk);
 if(t.pending22&&t.roster.length>=5)modWorldCompetitions.enrol22(world42(w),t);
 return value
}
function ownerDay22(w){
 const t=w.teams[w.owner21?.active];if(!t)return;
 if(w.unemployed20||w.club!==t.id){
  const desk=office42(w,t);
  if(desk.offers.length||desk.scout)modWorldMarket.settleOffers(desk);
  modWorldIncoming.reviewInterest(desk);
 }
 if(t.pending22&&t.roster.length>=5)modWorldCompetitions.enrol22(w,t)
}
function directionOwner21(w,t,vision){
 const p=t?.policy21,b=t?.board20;
 const data={Balans:[.47,.5,.5,.5],Jeugd:[.82,.35,.27,.68],Resultaat:[.27,.64,.82,.39],Herstel:[.50,.14,.35,.24]};
 if(t?.id!==w.owner21?.active||!p||w.finished||!Object.hasOwn(data,vision))return 'Geen mandaat.';
 if(p.changed===w.year)return 'De koers is dit seizoen al vastgesteld.';
 const aim=data[vision];p.vision=vision;p.changed=w.year;
 for(const [i,k] of ['youth','risk','immediate','growth'].entries())b[k]=.45*b[k]+.55*aim[i];
 t.culture20.youth=.80*t.culture20.youth+.20*b.youth;
 t.culture20.risk=.80*t.culture20.risk+.20*b.risk;
 b.finance=.6*b.finance+.4*(1-aim[1]);b.debt=.6*b.debt+.4*aim[1];
 return 'Nieuwe koers · '+vision+'. Lopende afspraken blijven geldig.';
}
function ownerStrategy21(w,t,plan){
 const p=t?.policy21;
 if(!p||w.owner21?.active!==t.id||w.finished)return 'Geen mandaat tijdens de afsluiting.';
 if(!['Opbouwen','Tophelft','Promotie','Europa','Handhaving'].includes(plan.goal)||['Europa'].includes(plan.goal)&&t.division!==0||plan.goal==='Promotie'&&!t.division||['Handhaving','Tophelft'].includes(plan.goal)&&t.division===4)return 'Kies een doel dat past bij het niveau.';
 if(!['power','aim','mass','stamina',''].includes(plan.focus)||![.22,.5,.78].includes(plan.style)||![plan.transfer,plan.cap].every(x=>Number.isSafeInteger(x)&&x>=0))return 'Controleer de financiële kaders.';
 if(![plan.transfer,plan.cap].every(x=>Number.isSafeInteger(x*1000)))return 'Controleer de financiële kaders.';
 const prev=t.hire21;
 if(prev&&!prev.breached&&(plan.transfer<prev.budget||Math.abs(plan.style-prev.style)>.45||plan.goal!==prev.goal&&prev.freedom>1)){
  prev.breached=true;p.relation=Math.max(0,p.relation-15);
  p.ask='budget';p.request='Onze afspraken zijn gewijzigd. Ik wil het budget en de selectie opnieuw bespreken.';
 }
 Object.assign(p,{transfer:plan.transfer,cap:plan.cap,focus:plan.focus,goal:plan.goal,style:plan.style,year:w.year});
 t.clubStyle=plan.style;
 if(t.boss20.id==='me')t.style=plan.style;
 return 'Kaders vastgelegd. De trainer bewaakt de speelwijze. Bestaande contracten blijven geldig.';
}
function withinOwner21(t,fee,extra,w=null,delegated=false){
 if(w?.owner21?.active===t.id&&!delegated)return true;
 const p=t.policy21;if(!p)return true;
 const prepaid=t.deposits14?.reduce((s,x)=>s+x.fee,0)||0;
 return (p.transfer==null||fee+(t.flows?.signings||0)+prepaid<=p.transfer)&&(p.cap==null||
  52*((w?modWorldFinance.wagePlan10(w,t).weekly:t.roster.reduce((s,x)=>s+wage(x)*(x.loan?.share??1),0)+(t.deposits14?.reduce((s,x)=>s+x.weekly,0)||0))+extra)<=p.cap+1e-7);
}
