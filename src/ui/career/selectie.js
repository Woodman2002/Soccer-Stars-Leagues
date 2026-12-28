const squad14=(()=>{
const {btn,esc,options,flag,$,toast}=modUiShared;
const {effective12,overall,value,wage}=modCorePlayers;
const {cash}=modUiShared;
const room=modWorldDeals.relations21, roles=modWorldDeals.roles17;
const pages=['Spelers','Kleedkamer','Rollen','Ratings','Waarde','Fitheid','Groei','Prestaties','Contracten','Landen'];
const pageNames={Spelers:'Wedstrijdgroep',Kleedkamer:'Kleedkamer',Rollen:'Rollen en speeltijd',Ratings:'Eigenschappen',Waarde:'Spelerswaarde',Fitheid:'Medisch overzicht',Groei:'Ontwikkeling',Prestaties:'Prestaties',Contracten:'Contracten',Landen:'Nationaliteiten'};
const fmt=(n,d=0)=>Number.isFinite(n)?n.toLocaleString('nl-NL',{maximumFractionDigits:d}):'–';
const signed=n=>n==null?'–':(n>0?'+':'')+fmt(n);
const pct=n=>Number.isFinite(n)?fmt(n*100)+'%':'–';
const sum=a=>a.reduce((n,v)=>n+v,0);
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('nl-NL');
const label=(k,v)=>'<span><small>'+esc(k)+'</small><b>'+esc(v??'–')+'</b></span>';
const facts=(...pairs)=>'<span class="sqFacts">'+pairs.map(([k,v])=>label(k,v)).join('')+'</span>';
const note=(s,cls='')=>s?'<small class="sqNote '+cls+'">'+esc(s)+'</small>':'';
const fold=(title,body)=>'<details class="fold12"><summary>'+esc(title)+'</summary>'+body+'</details>';
const line=(k,v)=>'<div class="line12"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
const meter=(n,target=null)=>'<span aria-hidden="true" class="sqMeter"><i style="width:'+Math.min(100,Math.max(0,n||0))+'%"></i>'+(target==null?'':'<em style="left:'+target+'%"></em>')+'</span>';
const person=(p,k,t)=>t.roster.find(a=>a.id===p.rel21?.[k])?.name;
const nation=p=>modDataNations.byCode[p.nat]?.n||p.nat;
const own=(w,t)=>!w.custom&&!w.unemployed20&&t.id===w.club&&t.boss20?.id==='me';
const playing=(w,p,t,year=w.year)=>modWorldCareer.usage14.summary(w,p,year,t?.id??null);
const appointment=['Geen vaste rang','Aanvoerder','Viceaanvoerder','Derde aanvoerder'];
const request=p=>room.issues[p.rel21?.ask]||p.mood17?.request||'';
const when=(w,year,day)=>'S'+year+' · '+modWorldCareer.dateLabel({...w,year},day);
const flagText=p=>flag(p.nat)+' '+esc(nation(p));
const outgoing14=(w,p)=>w.forward14?.length||w.summer42?.length?modWorldMarket.agreement14(w,p):null;
const leaves14=(w,d)=>d.summer42?modUiPlayerProfile.moveText42(w,d):'Vertrekt op '+modWorldCareer.dateLabel(w,d.start)+' naar '+w.teams[d.to].name;
const loanTitle=(w,p)=>outgoing14(w,p)?leaves14(w,outgoing14(w,p)):p.loan?'Gehuurd van '+(w.teams[p.loan.owner]?.name||modWorldAbroad.employer42(w,p.loan.owner)?.name||'andere club')+(p.loan.end42?' · terug op '+modUiTransferTerms.returnDate42(w,p):''):w.saleListings?.[p.id]?'Te koop voor '+cash(w.saleListings[p.id].ask):p.mood17?.request||'Onder contract';
// Future arrivals are contracts, never current roster cards. Outgoing
// players retain the current role, wage and match availability until then.
function forwardList14(w,t,readOnly=false){
 let summer='';
 if(w.summer42?.length){
  const deals=modWorldMarket.summers42(w,t);
  const items=[...deals.incoming,...deals.outgoing.filter(d=>!modUiPlayerProfile.waiting45(w,d))].map(d=>{
   const coming=d.to===t.id,other=coming?d.from:d.to;
   const body=label((coming?'Van ':'Naar ')+(w.teams[other]||modWorldAbroad.employer42(w,other))?.name,d.name)+
    note(coming&&!readOnly?cash(d.weekly)+'/wk · '+d.years+' jaar':'Geen transfersom');
   return readOnly?'<div class="sqLog">'+body+'</div>':btn(coming?'bid:'+(modUiPlayerProfile.waiting45(w,d)?'free':other)+':'+d.id:'player:'+t.roster.findIndex(p=>p.id===d.id)+':Contracten',body);
  });
  if(items.length)summer='<details class="sqExpand sqForward14"><summary>Voorcontracten · volgend seizoen · '+items.length+'</summary>'+
   note('De speler sluit volgend seizoen aan. Dan begint zijn nieuwe loon.')+'<div class="sqHeads">'+items.join('')+'</div></details>';
 }
 if(!w.forward14?.length)return summer;
 const {incoming,outgoing,paid,weekly}=modWorldMarket.commitments14(w,t);
 if(!incoming.length&&!outgoing.length)return summer;
 const start=modWorldCareer.dateLabel(w,(incoming[0]||outgoing[0]).start);
 const heading=[incoming.length?incoming.length+' in':'',outgoing.length?outgoing.length+' uit':''].filter(Boolean).join(' · ');
 const row=d=>{
  const arrival=d.to===t.id,other=w.teams[arrival?d.from:d.to];
  const info=label((arrival?'Van ':'Naar ')+other.name,d.name)+
   note((arrival?'Koopsom ':'Verkoopprijs ')+cash(d.fee)+(d.sellOn?' · '+d.sellOn+'% doorverkoop':''))+
   (arrival?note('Tekengeld '+cash(d.signing)+' · '+cash(d.weekly)+'/wk')+
    note((roles[d.role]||'')+' · '+d.years+(d.years===1?' seizoen':' seizoenen')):
    note('Tot de overstap blijft het huidige contract gelden.'));
  if(readOnly)return '<div class="sqLog">'+info+'</div>';
  return btn(arrival?'bid:'+esc(d.from)+':'+esc(d.id):'player:'+t.roster.findIndex(p=>p.id===d.id)+':Groep',info);
 };
 const rows=list=>'<div class="sqHeads">'+list.map(row).join('')+'</div>';
 return summer+'<details class="sqExpand sqForward14"><summary>Transfers op '+esc(start)+' · '+esc(heading)+'</summary>'+
  (incoming.length?facts(['Al in depot',cash(paid)],['Nieuw weekloon',cash(weekly)])+
   note('De aankopen blijven tot de overstap bij hun huidige club. Hun nieuwe loon begint bij aansluiting.')+rows(incoming):'')+
  (outgoing.length?note('De verkoopopbrengst komt bij de overstap binnen.')+rows(outgoing):'')+'</details>';
}
// A separate club register keeps shirts independent from both saved formations
// and player objects, which change clubs during a loan. Old saves need no migration.
function numbers(t){
 const used=new Set(),entries=[];
 for(const p of t.roster){
  const n=t.shirts14?.[p.id];
  if(Number.isSafeInteger(n)&&n>0&&n<=Math.max(99,t.roster.length)&&!used.has(n)){entries.push([p.id,n]);used.add(n)}
 }
 const seen=new Set(entries.map(([id])=>id));
 let next=1;
 for(const p of t.roster){
  if(seen.has(p.id))continue;
  while(used.has(next))next++;
  entries.push([p.id,next]);used.add(next);
 }
 if(seen.size!==t.roster.length||Object.keys(t.shirts14||{}).length!==t.roster.length)t.shirts14=Object.fromEntries(entries);
 return t.shirts14||{};
}
function perf(w,t,p){
 const records=(p.life20?.detail21||[]).filter(r=>r[0]===w.year&&r[1]===t.id);
 const total=i=>sum(records.map(r=>r[i]||0)),n=total(3);
 return {games:n,graded:n-total(24),starts:total(4),minutes:total(5)/10,goals:n?total(6):null,assists:n?total(7):null,grade:n>total(24)?total(19)/(n-total(24))/10:null};
}
function absence(w,t,p,a){
 if(!a.cleared)return a.kind||'Blessure';
 if(p.suspended20>w.day)return 'Geschorst';
 if(modWorldInternationalDuty.awayOnDuty(w,p))return 'Interlandreis';
 if(!modWorldEmergency.playable(w,t,p))return 'Niet speelgerechtigd';
 return '';
}
function data(w,t){
 const kit=numbers(t),available=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 return t.roster.map((p,i)=>{
  const forward=outgoing14(w,p),at=available.indexOf(p),base=at>=0&&at<5,bench=at>=5;
  const a=modWorldTraining.health21.advice(w,t,p),missing=absence(w,t,p,a);
  const rel=room.summary(w,t,p),usage=playing(w,p,t),e=effective12(p),ev=perf(w,t,p),ask=request(p);
  const future=modWorldDeals.potential12(w,t,p),cost=wage(p)*(p.loan?.share??1),gain=modUiPlayerProfile.gain12(w,p);
  const status=missing||(base?(i<5?'Basis':'Valt in de basis'):'Bank');
  const caution=!missing&&(a.phrase==='Rust'||a.warning||a.rehab);
  const val={Volgorde:i,Rugnummer:kit[p.id],Naam:p.name,Land:nation(p),Leeftijd:p.age,Rating:overall(p),Fitheid:p.fit,Conditie:p.stamina,Ritme:a.rhythm,Inspanning:a.acute,
   Kracht:p.power,Precisie:p.aim,Massa:p.mass,'Kracht nu':e.power,'Precisie nu':e.aim,Bedenktijd:e.time,Potentie:future.estimate,Groei:gain,
   Duels:usage.games,Minuten:usage.minutes,Basisplaatsen:usage.starts,Invalbeurten:usage.subIn,Aandeel:usage.share,Doelpunten:ev.goals,Assists:ev.assists,Cijfer:ev.grade,Interlands:p.caps15||0,
   Waarde:value(p),Weekloon:cost,Looptijd:p.loan?1:p.contract,Rol:p.mood17?.role,Tevredenheid:rel.score,Invloed:rel.influence,Leiderschap:room.leadership(p),
   Aandacht:Number(!!ask)*8+Number(!!p.mood17?.promise20)*4+(p.mood17?.state||0)};
  const filters={'Basis nu':base,'Bank nu':bench,'Eerste keuze':i<5,Inzetbaar:!missing,Afwezig:!!missing,Blessure:!a.cleared,Rentree:a.rehab,Rust:caution,
   'Onder 23':p.age<23,Jeugd:!missing&&p.mood17?.role<=1,Interland:modWorldInternationalDuty.awayOnDuty(w,p),'Loopt af':!p.loan&&!forward&&p.contract===1,'Vertrek bevestigd':!!forward,Gehuurd:!!p.loan,
   'Te koop':!!w.saleListings?.[p.id],Aanvoerders:rel.rank>0,Verzoeken:!!ask,Afspraken:!!p.mood17?.promise20,Onvrede:p.mood17?.state>0||rel.score<46};
  const search=norm([p.name,nation(p),p.profile,status,rel.contract,rel.plan,rel.actual,rel.captain,forward?leaves14(w,forward):'','#'+kit[p.id]].join(' '));
  return {p,i,a,missing,status,caution,rel,e,ev,usage,future,ask,search,val,filters,forward};
 });
}
const defaults={Spelers:'Volgorde',Kleedkamer:'Aandacht',Rollen:'Invloed',Ratings:'Rating',Waarde:'Waarde',Fitheid:'Fitheid',Groei:'Leeftijd',Prestaties:'Minuten',Contracten:'Looptijd',Landen:'Land'};
const increasing=k=>['Volgorde','Rugnummer','Naam','Land','Leeftijd','Looptijd','Fitheid'].includes(k);
const fresh=mode=>({q:'',filter:'',profile:'',role:'',sort:defaults[mode],asc:increasing(defaults[mode]),more:false});
let context='',views={},pending;
function settings(w,mode){
 const key=w.id+'/'+w.club;
 if(context!==key){context=key;views={}}
 return views[mode]??=fresh(mode);
}
function sorted(rows,s){
 const query=norm(s.q).trim().split(/\s+/);
 return rows.filter(r=>(!s.filter||r.filters[s.filter])&&(!s.profile||s.profile===r.p.profile)&&(!s.role||s.role===r.rel.contract)&&query.every(word=>/^#\d+$/.test(word)?Number(word.slice(1))===r.val.Rugnummer:r.search.includes(word))).sort((a,b)=>{
  const x=a.val[s.sort],y=b.val[s.sort];
  if(x==null||y==null)return Number(x==null)-Number(y==null);
  return (s.asc?1:-1)*(typeof x==='string'?x.localeCompare(y,'nl'):x-y);
 });
}
function shirt(n){
 return '<span class="sqShirt" aria-label="Rugnummer '+n+'"><svg viewBox="0 0 42 39" aria-hidden="true"><path d="M14 2Q21 9 28 2L35 4 41 13 34 17 32 14V37H10V14L8 17 1 13 7 4Z"/><path d="M12 3Q21 13 30 3M5 10 10 13M37 10 32 13"/></svg><b>'+n+'</b></span>';
}
function promise(w,r){
 const a=r.p.mood17?.promise20;
 if(!a)return '';
 const {goal,progress,deadline}=r.rel;
 return '<span class="sqAgreement"><b>'+esc((a.hard===false?'Intentie':'Afspraak')+' · '+(goal||room.label[a.kind]||'Speeltijd'))+'</b>'+note([a.season&&a.day14!=null?'Sinds '+when(w,a.season,a.day14):'',progress,deadline,r.rel.canReview?'Opnieuw bespreekbaar':''].filter(Boolean).join(' · '))+'</span>';
}
function card(w,t,r,mode){
 const {p,i,a,missing,status,caution,rel,e,ev,usage:u,future,ask,val:v}=r, id=esc(p.id);
 const cap=rel.rank?'<b class="sqCaptain" title="'+esc(rel.captain)+'">'+['','C','VC','3e'][rel.rank]+'</b>':'';
 const ident='<span class="sqWho">'+shirt(v.Rugnummer)+'<span><b>'+esc(p.name)+' '+cap+'</b><small>'+flag(p.nat)+' '+p.age+' jaar · '+esc(p.profile)+'</small></span><strong aria-label="Rating '+v.Rating+'">'+v.Rating+'</strong></span>';
 const state='<span class="sqState'+(missing?' sqOut':caution?' sqWatch':'')+'"><b>'+esc(status)+'</b>'+meter(p.fit)+'<span>'+fmt(p.fit)+(a.cleared?'% fit':'% energie')+'</span></span>';
 const alert=missing?a.estimate:caution?a.warning||'Staf adviseert rust':'';
 let content='',link='',section='';
 switch(mode){
  case 'Spelers':
   content=note([rel.contract,p.loan?'Gehuurd':'',p.mood17?.role<=1&&p.age<23?'Jong talent':''].filter(Boolean).join(' · '));
   if(ask||p.mood17?.promise20)content+=note(ask||'Lopende afspraak · '+(rel.goal||'speeltijd'),'sqAlert');
   break;
  case 'Landen':
   content='<span class="sqCountry">'+flagText(p)+' · '+modUiShared.quantity(v.Interlands,'interland')+'</span>'+note('Geboren op '+modWorldBirthdays.birthLabel(w,p));break;
  case 'Ratings':
   content=facts(['Kracht',p.power],['Precisie',p.aim],['Massa',p.mass],['Conditie',p.stamina])+note('Nu '+fmt(e.power,1)+' kracht · '+fmt(e.aim,1)+' precisie · +'+fmt(e.time,2)+' s');
   break;
  case 'Fitheid':
   section='Fitheid';
   content=facts(['Conditie',p.stamina],['Ritme',fmt(a.rhythm)+'%'],['Inspanning',fmt(a.acute,1)])+note(a.cleared?a.phrase+' · '+a.text:'Medisch niet vrijgegeven');break;
  case 'Groei':
   section='Groei';
   content=facts(['Groei',signed(v.Groei)],['Potentie',future.low+'–'+future.high],['Speeltijd',modCoreMatchStats.minuteText21(u.minutes)+'′'])+note(future.label+' · scoutvertrouwen '+future.confidence+'%');break;
  case 'Waarde':
   section='Beheer';content=facts(['Waarde',cash(v.Waarde)],['Weeklast',cash(v.Weekloon)])+note(loanTitle(w,p));break;
  case 'Contracten':
   section='Beheer';
   content=facts([r.forward?'Vertrek':p.loan?.end42?'Terug op':'Einde',r.forward?modUiPlayerProfile.moveDate42(w,r.forward):modUiTransferTerms.returnDate42(w,p)||contract16(w,v.Looptijd)],['Weeklast',cash(v.Weekloon)])+note(rel.contract+' · '+loanTitle(w,p));
   if(!p.loan&&!r.forward&&p.contract<4&&!w.finished)link=btn('renew:'+i,p.contract===1?'Loopt af · verlengen':'Contract verlengen','sqLink');break;
  case 'Prestaties':
   section='Speeltijd';
   content=facts(['Basis',u.starts],['Inval',u.subIn],['Minuten',modCoreMatchStats.minuteText21(u.minutes)],['Aandeel',pct(u.share)])+
    note([modUiShared.quantity(ev.goals,'goal'),modUiShared.quantity(ev.assists,'assist'),'Cijfer '+fmt(ev.grade,1)].join(' · '));break;
  case 'Kleedkamer':
   section='Groep';content=facts(['Tevreden',fmt(rel.score)+'/100'],['Verloop',signed(p.rel21?.before14==null?null:rel.trend)],['Invloed',fmt(rel.influence)])+
    (ask?note('“'+ask+'”','sqAlert'):note(rel.reasons?.[0]||rel.standing))+promise(w,r);
   if(own(w,t))link=btn('talk20:'+id,ask?'Reageer op verzoek':'Gesprek starten','sqLink');
   break;
  case 'Rollen':
   section='Groep';content=note('Contract · '+rel.contract)+note('Beoogd · '+rel.plan)+note('Inzet · '+rel.actual)+
     (p.mood17?meter(100*modWorldDeals.rate17(p),100*modWorldDeals.target17[p.mood17.role])+note((p.mood17.recent.length?pct(modWorldDeals.rate17(p))+' gespeeld':'Geen meting')+' · doel '+pct(modWorldDeals.target17[p.mood17.role])):'')+note(rel.standing+' · invloed '+fmt(rel.influence));
   break;
 }
 if(r.forward&&['Spelers','Kleedkamer','Rollen'].includes(mode))content+=note(leaves14(w,r.forward));
 return '<article class="sqCard">'+btn('player:'+i+(section?':'+section:''),ident+state+note(alert,'sqAlert')+content,'sqBody')+link+'</article>';
}
function quick(w,t,rows,mode){
 const n=rows.length,k=rows.filter(r=>!r.missing).length,bench=Math.max(0,k-5);
 const count=key=>rows.filter(r=>r.filters[key]).length;
 const group=(...links)=>'<div class="sqLinks">'+links.join('')+'</div>';
 
 const heads=()=>rows.filter(r=>r.rel.rank).sort((a,b)=>a.rel.rank-b.rel.rank).map(r=>btn('player:'+r.i+':Groep',label(r.rel.captain,r.p.name))).join('');
 const availability=facts(['Selectie',n],['Inzetbaar',k],['Op de bank',bench]);
 const shortage=k<5?(k===4?'Er ontbreekt één speler voor een volledig vijftal.':'Er ontbreken '+(5-k)+' spelers voor een volledig vijftal.'):bench<2?'Vandaag kun je maximaal '+bench+' keer wisselen.':bench===2?'Bij één uitvaller valt een wisseloptie weg.':'';
 if(mode==='Spelers'){
  return availability+note(shortage,'sqAlert')+
   (own(w,t)&&n>=5?group(k>=5?btn('suggest14','Basisadvies','primary'):'',btn('lineups','Opstellingen'),btn('tactics','Formatie')):btn('go15:Selectie:Planning','Bekijk de planning'));
 }
 if(mode==='Kleedkamer')return facts(['Verzoeken',count('Verzoeken')],['Afspraken',count('Afspraken')],['Onvrede',count('Onvrede')])+
  (own(w,t)&&n?group(btn('speech21','Teamtoespraak'),btn('staff21','Staf raadplegen')):'');
 if(mode==='Rollen'){
  const group=rows.filter(r=>r.filters['Basis nu']).map(r=>r.p);
  const band=group.length===5&&room.captain(t,group);
  return '<div class="sqHeads">'+heads()+'</div>'+(band?note('Band bij de huidige vijf · '+band.name):'')+
   note('Tik op een speler om rollen en aanvoerders te wijzigen. Het streepje markeert zijn contractdoel in de laatste tien beschikbare clubduels.');
 }
 if(mode==='Fitheid')return modUiGround.supportCard(w,t,'medical')+facts(['Inzetbaar',k],['Blessures',count('Blessure')],['Rentree',count('Rentree')])+note('Inspanning toont verbruikte fitheidspunten. Recente belasting telt zwaarder mee dan oudere inspanningen.');
 if(mode==='Contracten'){
  const b=modWorldFinance.budgetForecast(w,t);
  return facts(['Weeklast',cash(b.weekly)],['Seizoenslast',cash(b.payroll)])+note(count('Loopt af')+' aflopende contracten. Lonen tonen het eigen aandeel, ook bij verhuur.');
 }
 if(mode==='Waarde')return facts(['Marktwaarde',cash(sum(rows.map(r=>r.p.loan?0:r.val.Waarde)))],['Te koop',count('Te koop')])+note('Waarde van eigen spelers in de huidige groep, exclusief huur en verhuur.');
 if(mode==='Groei')return facts(['Onder 23',count('Onder 23')],['Jeugd inzetbaar',count('Jeugd')])+note('Groei sinds de eerste meting van dit seizoen. Potentie is een schatting.');
 if(mode==='Prestaties')return note('Officiële clubduels bij '+t.name+' in seizoen '+w.year+'. Aandeel van beschikbare minuten. Open de speler voor eerdere seizoenen.')+
  (rows.some(r=>r.ev.games>r.usage.games)?note('Bij oudere carrières zijn inzet en beschikbaarheid pas vanaf testbouw 14 volledig bijgehouden.','sqAlert'):'');
 if(mode==='Landen')return facts(['Landen',new Set(rows.map(r=>r.p.nat)).size],['Op interland',count('Interland')],['Gehuurd',count('Gehuurd')]);
 const avg=arr=>arr.length?fmt(sum(arr)/arr.length,1):'–';
 return facts(['Gem. rating',avg(rows.map(r=>r.val.Rating))],['Beste vijf',avg(rows.map(r=>r.val.Rating).sort((a,b)=>b-a).slice(0,5))],['Gem. leeftijd',avg(rows.map(r=>r.p.age))])+note('De bovenste cijfers gelden bij volledige fitheid. De onderste regel toont actuele kwaliteiten.');
}
function tally(rows,s,selected,mode){
 const opts=[s.filter,s.profile,s.role,s.sort===defaults[mode]&&s.asc===increasing(s.sort)?'':s.sort+(s.asc?' ↑':' ↓')].filter(Boolean);
 return s.q||opts.length?[selected.length+' van '+rows.length,...opts].join(' · '):'';
}
function view(w,mode){
 const t=w.teams[w.club],rows=data(w,t),s=settings(w,mode);
 pending={w,t,rows};
 const selected=sorted(rows,s),all=rows.length;
 const pick=(key,caption,items)=>'<label>'+esc(caption)+'<select data-sq="'+key+'">'+options(items,s[key])+'</select></label>';
 const keys=(keys,first)=>[...(first?[['',first]]:[]),...keys.map(k=>[k,k])];
 const choices=k=>[...new Set(rows.map(k))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'nl'));
 const loan=modWorldLoans.outgoingLoans(w);
 const offsite=loan.length&&['Spelers','Contracten','Groei','Waarde'].includes(mode)?'<details class="sqExpand"><summary>Verhuurd · '+loan.length+'</summary><div class="sqHeads">'+
  loan.map(({p,t:club})=>btn('loanProgress12:'+esc(p.id),label(p.name,club.name)+note('Eigen weeklast '+cash(wage(p)*(1-(p.loan.share??1)))))).join('')+'</div></details>':'';
 const controls=all?'<div class="sqTools"><div class="sqSearch"><input type="search" data-sq="q" maxlength="80" aria-label="Zoek op naam, land, profiel, rugnummer of rol" value="'+esc(s.q)+'" placeholder="Naam, land, profiel of #nr"><button type="button" class="sqToggle" aria-expanded="'+s.more+'" aria-controls="sqFilterPanel">Filter & sorteer</button></div>'+
  '<div class="sqExtras" id="sqFilterPanel"'+(s.more?'':' hidden')+'><div class="sqSort">'+pick('filter','Toon',keys(Object.keys(rows[0].filters),'Iedereen'))+pick('sort','Sorteer op',keys(Object.keys(rows[0].val)))+
  '<button type="button" class="sqOrder" aria-label="Sorteerrichting wisselen">'+(s.asc?'↑':'↓')+'</button></div>'+
  '<div class="sqSort sqOther">'+pick('profile','Profiel',keys(choices(r=>r.p.profile),'Alle profielen'))+pick('role','Contractrol',keys(choices(r=>r.rel.contract),'Alle rollen'))+
  '<button type="button" aria-label="Wis filters" class="sqReset">Wis</button></div></div></div>':'';
 return '<section class="sqRoom" data-sq-page="'+mode+'"><div class="sqLead">'+(mode==='Spelers'?'':'<h2>'+esc(pageNames[mode])+'</h2>')+quick(w,t,rows,mode)+(['Spelers','Contracten'].includes(mode)?forwardList14(w,t):'')+offsite+'</div>'+
  (['Kleedkamer','Contracten'].includes(mode)?modUiPlayerDialogue.list(w):'')+controls+'<div class="sqTally" role="status">'+esc(tally(rows,s,selected,mode))+'</div>'+
  '<div class="sqGrid grid12">'+(selected.map(r=>card(w,t,r,mode)).join('')||note(all?'Geen spelers voor deze filters.':'Er staan nog geen spelers onder contract.'))+'</div></section>';
}
function bind(w){
 const ready=pending;pending=null;
 const root=$('[data-sq-page]');if(!root)return;
 const t=w.teams[w.club],mode=root.dataset.sqPage,s=settings(w,mode);
 const logo=$('.bar15 .crest');
 const colour=()=>{if(root.isConnected)root.style.setProperty('--sq-club',modUiDiscs.supporterColor(t,0))};
 colour();if(logo&&!logo.complete)logo.addEventListener('load',colour,{once:true});
 if(!root.querySelector('[data-sq]'))return;
 const find=key=>root.querySelector('[data-sq="'+key+'"]'),extra=root.querySelector('.sqExtras'),toggle=root.querySelector('.sqToggle');
 const rows=ready?.w===w&&ready.t===t?ready.rows:data(w,t);
 const draw=()=>{
  const selected=sorted(rows,s);
  root.querySelector('.sqOrder').textContent=s.asc?'↑':'↓';
  root.querySelector('.sqTally').textContent=tally(rows,s,selected,mode);
  root.querySelector('.sqGrid').innerHTML=selected.map(r=>card(w,t,r,mode)).join('')||note('Geen spelers voor deze filters.');
 };
 toggle.onclick=()=>{s.more=!s.more;extra.hidden=!s.more;toggle.setAttribute('aria-expanded',String(s.more))};
 for(const key of ['q','filter','sort','profile','role']){
  const el=find(key);
  if(el.value!==s[key]){s[key]=el.value;draw()}
  el[key==='q'?'oninput':'onchange']=()=>{s[key]=el.value;if(key==='sort')s.asc=increasing(s.sort);draw()};
 }
 root.querySelector('.sqOrder').onclick=()=>{s.asc=!s.asc;draw()};
 root.querySelector('.sqReset').onclick=()=>{
  Object.assign(s,fresh(mode),{more:s.more});
  for(const key of ['q','filter','profile','role','sort'])find(key).value=s[key];
  draw();
 };
}
function owner(w,t){
 if(!t||w.owner21?.active!==t.id)return '';
 if(!t.roster.length)return '<div class="sqRoom sqViewOnly">'+note('Er staan nog geen spelers onder contract.')+forwardList14(w,t,true)+'</div>';
 const rows=data(w,t);
 return '<div class="sqRoom sqViewOnly">'+forwardList14(w,t,true)+
 note('Trainer · '+(t.boss20?.name||'Interim')+' · '+rows.filter(r=>!r.missing).length+' inzetbaar')+
 '<div class="sqGrid">'+rows.map(r=>'<article class="sqCard sqRead"><b>'+esc(r.p.name)+'</b>'+note([r.rel.captain,r.status,fmt(r.p.fit)+'% fit',r.rel.actual].filter(Boolean).join(' · '))+
  facts(['Minuten',modCoreMatchStats.minuteText21(r.usage.minutes)],['Tevreden',fmt(r.rel.score)+'/100'])+note('Beoogd · '+r.rel.plan)+promise(w,r)+'</article>').join('')+'</div></div>';
}
function seasonBlock(u){
 return facts(['Basis',u.starts],['Inval',u.subIn],['Gewisseld',u.subOut],['Volledig',u.full])+
  line('Gespeeld',modCoreMatchStats.minuteText21(u.minutes)+' / '+modCoreMatchStats.minuteText21(u.available)+' min · '+pct(u.share))+
  (u.share!=null?meter(100*u.share):'')+
  note('Gemiste duels door blessures '+u.injured+' · rust '+u.rest+' · tactische keuze '+u.tactical+' · overig '+u.other)+
  note('Uitgevallen '+u.forced+' · totale inspanning '+fmt(u.load,1)+' fitheidspunten');
}
function participation(w,t,p){
 const u=playing(w,p,t),all=playing(w,p),ev=perf(w,t,p);
 const comps=x=>Object.entries(x.byCompetition||{}).map(([k,a])=>fold(k+' · '+modCoreMatchStats.minuteText21(a.minutes)+' min',seasonBlock(a))).join('');
 const log=u.recent.slice().reverse().map(x=>'<div class="sqLog">'+line(modWorldCareer.dateLabel(w,x.day)+' · '+x.competition,modCoreMatchStats.minuteText21(x.minutes)+'′')+
  note([(x.reason||(x.start?'Basis':'Ingevallen')),x.load!=null?'Inspanning '+fmt(x.load,1):''].filter(Boolean).join(' · '))+'</div>').join('');
 const years=all.years.filter(y=>y!==w.year).sort((a,b)=>b-a).map(y=>{
  const z=playing(w,p,null,y);return fold('Seizoen '+y+' · '+modCoreMatchStats.minuteText21(z.minutes)+' min',seasonBlock(z)+comps(z));
 }).join('');
 const playedAtOthers=all.matches!==u.matches;
 return '<div class="sqDossier"><h3>'+esc(t.name)+' · seizoen '+w.year+'</h3>'+
  (u.matches?seasonBlock(u)+facts(['Basis op rij',u.streak],['Zonder minuten op rij',u.unused]):note('Nog geen inzetgegevens voor officiële clubduels dit seizoen.'))+
  (ev.games?facts(['Goals',ev.goals],['Assists',ev.assists],['Cijfer',fmt(ev.grade,2)])+note(ev.graded+' van '+modUiShared.quantity(ev.games,'clubduel')+' beoordeeld.'):'')+
  (ev.games>u.games?note('Ook oudere duels zijn gemeten. In totaal '+ev.starts+' basisplaatsen en '+modCoreMatchStats.minuteText21(ev.minutes)+' minuten in de gemeten wedstrijden.'):'')+
  (log?fold('Recente inzet',log):'')+comps(u)+
  (playedAtOthers?fold('Alle clubs dit seizoen',seasonBlock(all)+comps(all)):'')+years+
  note('De clubtotalen tellen alleen officiële duels. Niet inzetbaar betekent geen beschikbare minuten. Voor duels van vóór testbouw 14 staan de beschikbare cijfers onder Loopbaan.')+'</div>';
}
function social(w,t,p){
 const rel=room.summary(w,t,p),r=p.rel21||{},id=esc(p.id),ask=request(p),kit=numbers(t),u=playing(w,p,t);
 const tags=[['Goede band','mate'],['Spanning','rival'],['Mentor','mentor']].map(([key,k])=>{
  const who=person(p,k,t);return who?line(key,who):'';
 }).join('');
 const reasons=rel.reasons?.map(text=>'<li>'+esc(text)+'</li>').join('');
 const open=own(w,t), action=(key,text)=>btn('squad14:'+key+':'+id,text,'sqSet');
 const pick=(id,label,pairs,sel)=>'<label>'+esc(label)+'<select id="'+id+'">'+options(pairs,String(sel))+'</select></label>';
 const adjust=(input,key,label)=>'<div class="sqAdjust">'+input+action(key,label)+'</div>';
 const suggestions=Array.from({length:Math.max(99,t.roster.length)},(_,i)=>i+1).filter(n=>n===kit[p.id]||!Object.values(kit).includes(n));
 const rank=rel.rank===1&&t.captain21!==p.id?0:rel.rank;
 const select=open?adjust(pick('sqCaptain','Aanvoerdersvolgorde',appointment.map((name,i)=>[String(i),name]),rank),'cap','Toewijzen')+
  note('Bij afwezigheid neemt de volgende beschikbare aanvoerder de band over. Een wijziging kan iemand teleurstellen.')+
  adjust(pick('sqRole','Beoogde rol',[['auto','Automatisch'],...roles.map((name,i)=>[String(i),name])],p.mood17?.plan14??'auto'),'role','Bewaren')+
  note('De staf neemt je voorkeur mee in het basisadvies. Zijn contract blijft gelijk.')+
  adjust(pick('sqKit','Rugnummer',suggestions.map(n=>[String(n),String(n)]),kit[p.id]),'shirt','Bewaren')+note('Het rugnummer blijft bij de speler. Op het tactiekbord staan de nummers van de vijf posities.'):'';
 return '<div class="sqDossier" data-sq-person="'+id+'"><small role="status"></small>'+
  facts(['Tevreden',fmt(rel.score)+'/100'],['Verloop',signed(p.rel21?.before14==null?null:rel.trend)],['Vertrouwen',fmt(room.bond(t,p))])+
  meter(rel.score)+(ask?note('“'+ask+'”','sqAlert'):'')+promise(w,{p,rel})+
  (open?'<div class="sqLinks">'+btn('talk20:'+id,'Ga in gesprek','primary')+(p.mood17?.promise20||r.review?btn('topic21:'+id+':agreement','Afspraak bespreken'):'')+'</div>':'')+
  (reasons?'<ul>'+reasons+'</ul>':'')+
  note(r.before14==null?'Het verloop verschijnt na zijn eerste beschikbare clubduel.':'Het verloop vergelijkt de tevredenheid met de stand vóór zijn laatste beschikbare clubduel.')+
  '<h3>Positie in de groep</h3>'+line('Contractrol',rel.contract)+line('Beoogde rol',rel.plan)+line('Daadwerkelijke inzet',rel.actual)+
  line('Gespeeld bij de club',pct(u.share))+line('Status',rel.standing)+(rel.captain?line('Aanvoerderschap',rel.captain+(rank?'':' · automatisch')):'')+
  facts(['Invloed',fmt(rel.influence)],['Leiderschap',pct(room.leadership(p))],['Gewenning',fmt(r.settled)])+
  tags+select+((r.notes||[]).length?fold('Gesprekshistorie',r.notes.map(([year,day,event])=>'<div class="sqLog"><b>'+esc(when(w,year,day))+'</b>'+note(event)+'</div>').join('')):'')+'</div>';
}
async function action(w,render,route){
 const [,key,id]=route.split(':'),t=w.teams[w.club],p=t.roster.find(a=>a.id===id),d=$('#sheet');
 if(!own(w,t)||!p||!d.open||d.querySelector('[data-sq-person]')?.dataset.sqPerson!==id)return true;
 let changed=false;
 if(key==='cap'){
  const rank=Number($('#sqCaptain')?.value);
  if(Number.isInteger(rank)&&appointment[rank])changed=room.appoint(w,t,p,rank);
 }else if(key==='role'){
  const val=$('#sqRole')?.value;
  if(val==='auto'||roles[Number(val)])changed=room.plan(w,t,p,val==='auto'?null:Number(val));
 }else if(key==='shirt'){
  const n=Number($('#sqKit')?.value),map=numbers(t);
  if(Number.isInteger(n)&&n>=1&&n<=Math.max(99,t.roster.length)&&!Object.values(map).includes(n)){map[id]=n;changed=true}
 }
 if(changed){await modWorldStorage.saveWorld(w);render();d.close();toast(({cap:'Aanvoerders bijgewerkt',role:'Rol bijgewerkt',shirt:'Rugnummer bewaard'})[key])}
 else{
  const area=d.querySelector('.sqDossier [role=status]');
  if(area){area.textContent='Geen wijziging. Kies een andere optie.';area.scrollIntoView({block:'center'})}
 }
 return true;
}
return {pages,view,bind,owner,participation,social,numbers,action,perf};
})();

