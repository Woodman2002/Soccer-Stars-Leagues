// ui/career.js
// The view only sorts projections. A position in t.roster is never a player's identity.
// Changes go through careerAction, the same write lock and save flow as transfers.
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

const modUiCareer=(()=>{
const {quantity}=modUiShared;
let coachView22={};
const traitsLabel22={ambition:'Ambitie',loyalty:'Loyaliteit',discipline:'Professionaliteit',stubborn:'Eigenzinnigheid',pressure:'Omgaan met druk',leadership:'Leiderschap',risk:'Risico',direct:'Direct spel',security:'Zekerheid',academy:'Jeugdvertrouwen',experienced:'Ervaring waarderen',patience:'Geduld',thrift:'Spaarzaamheid',learning:'Leervermogen'};
const skillLabel22={attack:'Aanval',defence:'Verdediging',management:'Tactisch inzicht',youth:'Spelersontwikkeling',market:'Transferkennis',adapt:'Aanpassingsvermogen',social:'Spelersmanagement',finance:'Financiële kennis'};
const fixedCoach22=x=>x==null?'—':x.toFixed(2).replace('.',',');
// Scouting shows played formations only. Untried designs and the next
// kickoff decision stay private to the coach.
function repertoire18(b){
 if(!b?.id||b.id==='me')return '';
 const used=modCoreFormations.layouts18(b).filter(v=>v.uses>0).sort((a,b)=>b.uses-a.uses||b.turns-a.turns);
 const rows=used.map(v=>'<li>'+modUiSubstitutions.miniature21(v.points)+'<div><b>'+esc(v.name)+'</b>'+
  '<span>'+v.uses+'× ingezet · '+v.turns+(v.turns===1?' beurt':' beurten')+'</span>'+
  '<small>Goals '+v.gf+'–'+v.ga+' · Op doel '+v.on+'–'+v.against+'</small></div></li>').join('');
 return '<details class="book18"><summary>Gespeelde opstellingen · '+used.length+'</summary>'+
  (rows?'<small>Huidige varianten van deze trainer, ook bij vorige clubs. Cijfers voor en tegen tellen alleen zolang die vorm in gebruik was.</small><ol>'+rows+'</ol>':
  '<small>Nog geen opstellingen geregistreerd in gespeelde wedstrijden.</small>')+'</details>';
}
// Local profile navigation. Filtering the ledger never mutates the career.
const cabinet32=(()=>{
 const H=hall32,years=()=>H.years(w),book=()=>H.data(w),now=()=>H.current(w);
 const pn=id=>book().names[id]||id,club=c=>w.teams[c]?.name||name(c)||c;
 const when=n=>new Date(n*86400000).toLocaleDateString('nl-NL',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
 const mon=m=>['','januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'][m]||'';
 const label=k=>!k?'Alle competities':k==='@wereld'?'Wereldwijd':k==='@europa'?'Europa':k.startsWith('@')?'Nationaal · '+k.slice(1):k.startsWith('wait/')?'Wachtcompetitie · '+k.slice(5):modUiStatistics.compName21(k);
 const num=x=>Number(x).toLocaleString('nl-NL',{maximumFractionDigits:2}),route=(id,tab='Profiel')=>'bio32:'+encodeURIComponent(id)+':'+tab;
 const person=(id,isCoach)=>isCoach?route(id):'story20:'+id;
 const who=c=>w.teams[c]?'clubview:'+c:c?.startsWith('n')?'focus15:'+c:'';
 const prize=x=>({G:'Topscorer',C:'Teamprijs',B:'Teamprijs',D:'Degradatie',A:'Promotie',U:'Promotie',P:'Speler',Y:'Talent',T:'Trainer'})[x[1]]+('PTY'.includes(x[1])?(x[4]?' van de maand':x[0].startsWith('@')?' van het jaar':' van het seizoen'):'');
 const stat=(...a)=>'<div class="cells32">'+a.map(([n,v])=>'<div><small>'+esc(n)+'</small><b>'+esc(String(v??'–'))+'</b></div>').join('')+'</div>';
 const season=y=>'S'+y.y,foot=t=>'<p class="caption32">'+esc(t)+'</p>';
 const series=(a,k)=>[...new Set(a.map(x=>x[k]))];
 function pick(key,hint,options,selected=''){
  return '<label>'+esc(hint)+'<select data-q32="'+key+'">'+options.map(([k,n])=>'<option value="'+esc(String(k))+'"'+(String(k)===String(selected)?' selected':'')+'>'+esc(String(n))+'</option>').join('')+'</select></label>'
 }
 const filters=s=>'<div class="filters32">'+s+'</div>';
 const action=(k='',c='')=>'hall32:'+encodeURIComponent(k)+':'+encodeURIComponent(c);
 const entry=(k='',c='')=>btn(action(k,c),ico('cup')+' Prijzen, topscorers en records','a21-film');
 function prizeList(id,coach){
  const list=years().flatMap(y=>y.prizes.filter(x=>x[2]===id&&x[1]!=='D'&&coach==='TCU'.includes(x[1])).map(x=>[y,x])).reverse();
  const section=(title,types)=>{
   const a=list.filter(([,x])=>types.includes(x[1]));
   if(!a.length)return '';
   return '<details class="aw32"'+(a.length<=4?' open':'')+'><summary>'+title+' · '+a.length+'</summary>'+a.map(([y,x])=>
    line15(esc(prize(x)),esc(season(y)),esc([mon(x[4]),label(x[0]),club(x[3]),x[1]==='G'?quantity(x[5],'goal'):x[1]==='Y'?x[5]+' jaar bij de start':''].filter(Boolean).join(' · ')),action(x[0])+':Winnaars')).join('')+'</details>'
  };
  return '<div class="case32">'+stat(['Team',list.filter(([,x])=>'CB'.includes(x[1])).length],['Individueel',list.filter(([,x])=>'TPYG'.includes(x[1])).length],['Promoties',list.filter(([,x])=>'AU'.includes(x[1])).length])+
   (section('Teamprijzen','CB')+section('Individuele prijzen','TPY')+section('Topscorerstitels','G')+section('Promoties','AU')||foot('Nog geen onderscheidingen sinds de start van de registratie.'))+
   (coach?recordsFor(id):playerRecords(id))+entry()+'</div>'
 }
 const chart=(set,names)=>'<div class="grade32">'+Object.entries(names).map(([k,n])=>'<div><span>'+esc(n)+'</span><b>'+set[k]+'</b><i style="width:'+set[k]+'%"></i></div>').join('')+'</div>';
 function performance(y,id){
  const form=(y.form[id]||[]).filter(r=>r[5]!=null),x=H.assessment(y,id);
  if(!form.length)return foot('De beoordeling begint na het eerste officiële duel.');
  const track=x.trace,pts=track.map((z,i)=>[10+280*i/Math.max(1,track.length-1),105-z]);
  return '<div class="trend32"><strong>'+season(y)+' · '+x.now+'/100</strong><svg viewBox="0 0 300 102" role="img" aria-label="Beoordeling per wedstrijd"><path d="M5 45 H295" stroke="#51677e" stroke-dasharray="3 4"/><polyline fill="none" stroke="#67f2cf" stroke-width="2.5" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,z])=>'<circle r="3" cx="'+x+'" cy="'+z+'" fill="#d9fff6"/>').join('')+'</svg><small>Start op 60 · '+quantity(form.length,'officieel duel','officiële duels')+' · nieuwste rechts</small></div>'+
   (y.final?.[id]!=null?line15('Eindstand versus clubdoel',(y.final[id]>0?'+':'')+y.final[id]):'')+
   (y.grade?.[id]?line15('Rendement van aanwinsten',num(y.grade[id][0]/y.grade[id][1]),'Weegt beperkt mee in de eindevaluatie'):'')+foot('De lijn volgt de uitslag ten opzichte van de beschikbare ploegen, tegenstand, middelen en het clubdoel. De eindbeoordeling weegt ook de eindstand en beoordeelde aanwinsten mee.')+
   form.map((r,i)=>{
    const delta=track[i]-(track[i-1]??60),diff=r[6]-r[8];
    return line15(esc(club(r[9]))+' · '+r[3]+'–'+r[4],track[i]+' ('+(delta>0?'+':'')+delta+')',esc(dateLabel({year:y.y,aug16:y.aug},r[0])+' · '+label(r[2])+' · '+(diff>3?'sterkere tegenstander':diff< -3?'zwakkere tegenstander':'vergelijkbaar niveau')+' ('+r[8]+' vs '+r[6]+')'+(r[7]?' · '+r[7]+' afwezig':'')+(r[11]?' · serie '+(r[11]>0?'gewonnen':'verloren'):'')),who(r[9]))
   }).reverse().join('')
 }
 function links(id){
  const own=id==='me',owner=w.teams[w.owner21?.active]?.boss20?.id===id;
  const levels=v=>v< -20?'Conflict':v< -5?'Moeizaam':v<5?'Afstandelijk':v<15?'Waardering':'Sterke band';
  const a=Object.values(book().links[id]||{}).filter(l=>own||l.public||owner&&l.type==='o'||l.type==='t'&&l.target==='me').sort((a,b)=>b.last-a.last);
  return foot(own?'De eerste waardering is van jou. De tweede geeft aan hoe de ander de samenwerking ervaart.':'Alleen openbare gebeurtenissen en je eigen contacten zijn zichtbaar.')+
   (a.map(l=>{
    const v=H.value(w,id,l.type,l.target),rev=H.value(w,id,l.type,l.target,true),priv=own||l.type==='t'&&l.target==='me'||owner&&l.type==='o';
    const [c,chair]=l.target.split('|'),n=l.type==='b'?chair:l.type==='o'?'Eigenaar · '+club(c):l.type==='c'?club(c):pn(l.target);
    return line15(esc(n),priv?(50+v)+' / '+(50+rev):'›',esc((priv?levels(v)+' · '+when(l.start)+' · '+l.first+(l.last!==l.start?' → '+when(l.last)+' · '+l.event:''):l.public)),l.type==='p'?'story20:'+l.target:l.type==='t'?route(l.target):who(c))
   }).join('')||foot('Nog geen bijzondere contacten om te tonen.'))
 }
 function deals(id){
  const sales=new Map(years().flatMap(y=>(y.sales||[]).map(([p,c,s,n])=>[[p,c,s].join('|'),n])));
  const a=[...years().flatMap(y=>y.moves),...Object.values(book().buys)].filter(x=>x.id===id).map(r=>({...r,sale:r.sale??sales.get([r.p,r.c,r.start].join('|'))})).sort((a,b)=>b.start-a.start);
  const decided=a.filter(r=>H.outcome(r).ready);
  return stat(['Aanwinsten',a.length],['Meetbaar',decided.length],['Positief',decided.filter(r=>H.outcome(r).score>.2).length])+
   (decided.length?line15('Rendement op sportieve en financiële gronden',num(Math.round(decided.reduce((n,r)=>n+H.outcome(r).score,0)*100/decided.length)/100),'Gemiddelde van –2 tot +2 · 0 is naar verwachting'):'')+foot('De afgesproken rol, beschikbare minuten, cijfers, ontwikkeling en kosten bepalen samen de terugblik. Na vijf beschikbare duels ontstaat een eerste beeld. De evaluatie sluit na de eerste volledige periode of bij vertrek.')+
   (a.map(r=>{
    const x=H.outcome(r),tag=!x.ready?r.miss>r.n/2?'Vaak afwezig':'Te weinig duels':x.score>.2?'Rendeert':x.score<-.2?'Valt tegen':'Wisselend';
    return '<div class="deal32">'+line15(esc(pn(r.p)),tag,esc((r.loan?'Huur':'Aankoop')+' · '+club(r.c)+' · '+when(r.start)),'story20:'+r.p)+
     foot(modWorldDeals.roles17[r.role]+' · '+Math.round(x.part*100)+'% gespeeld bij beschikbaarheid (richtpunt '+Math.round(x.target*100)+'%) · '+modCoreMatchStats.minuteText21(r.m)+' min · '+r.miss+' afwezig · '+quantity(r.g,'goal')+' · '+(r.marks?num(r.sum/r.marks/10)+' gem.':'geen cijfer')+' · groei '+(x.growth>0?'+':'')+x.growth)+
     foot('Som '+cash(r.fee)+(r.signing?' · tekengeld '+cash(r.signing):'')+' · '+cash(r.wage)+'/week'+(r.sale!=null?' · netto doorverkoop '+cash(r.sale):'')+' · '+(r.end?'afgesloten':'lopend'))+'</div>'
   }).join('')||foot('Nog geen aankopen of huurcontracten geregistreerd.'))
 }
 const assistantClub=id=>Object.values(w.teams).find(t=>t.assistant40?.id===id);
 function market(id,obj){
  const desk=!obj&&assistantClub(id);
  const t=obj?.t,b=obj?.b,own=id==='me',contract=own&&!w.unemployed20?w.private21?.contract:t&&b.deal21;
  const offer=own&&w.jobOffer,confirmed=(book().offers||[]).filter(r=>r[2]===id&&(r[4]||w.owner21?.active===r[1]));
  const a=book().watch.filter(z=>z.id===id&&z.c!==offer?.id&&(!own||!w.jobContacts?.includes(z.c))&&(own?z.visible||z.stage>=2:z.stage>=3||w.owner21?.active===z.c));
  const asked=own&&w.applications?.find(x=>x.year===w.year&&x.state==='In behandeling');
  return (desk?line15(esc(desk.name),'Assistent','Terug in de technische staf',who(desk.id)):b?.caretaker21?line15(esc(t.name),'Interim',b.assistant40?'De assistent neemt tijdelijk over.':'Tijdelijke aanstelling',who(t.id)):contract?own?coachTerms21(contract):line15(esc(t.name),'t/m S'+contract.until,'Vanaf seizoen '+contract.start,who(t.id)):obj?.c?foot('Actief als bondscoach of interim-trainer.'):foot(obj?'Beschikbaar voor een nieuwe club.':'Loopbaan beëindigd.'))+
   '<h3>Belangstelling</h3>'+(offer?line15(esc(club(offer.id)),offer.signed?'Getekend':'Voorstel ›',offer.signed?'Volgend seizoen':'Tot '+dateLabel(w,offer.until),'go15:Trainer:Aanbod'):'')+
   (asked?line15(esc(club(asked.id)),'Gesprek','Reactie verwacht op '+dateLabel(w,asked.due),'go15:Trainer:Sollicitaties'):'')+
   a.map(z=>line15(esc(club(z.c)),['','Volgt','Kandidatenlijst','Serieuze interesse','Verkennend gesprek'][z.stage],esc(z.why+' · '+dateLabel(w,z.day)),who(z.c))).join('')+
   (!offer&&!asked&&!a.length?foot('Geen bevestigde belangstelling. Clubs kunnen intern meerdere kandidaten volgen.'):'')+
   confirmed.map(([y,c,id,s,ok])=>line15(esc(club(c)),ok?'Getekend':'Afgewezen','S'+y+' · contractvoorstel',who(c))).join('')+
   (own?jump('Trainer','Vacatures','Vacatures bekijken')+jump('Trainer','Contract','Contract en onderhandelingen'):'')
 }
 const recordTools=()=>({line15,stat,who,label,prize,num});
 function profile(id,tab='Profiel',opts={}){
  const h=book(),obj=H.live(w).get(id),z=h.people[id],t=obj?.t,own=id==='me';
  if(!obj&&!z)return foot('Geen trainersdossier beschikbaar.');
  const desk=!obj&&assistantClub(id);
  const b=obj?.b||desk?.assistant40||{id,name:pn(id),age:z.a,craft32:z.f,values32:z.v,style:z.s,reputation:z.r,origin22:z.o};
  const q=t?.manager??obj?.u?.rating??b.rating??z.q,style=t?.style??b.style??.5;
  const a=modWorldCoachMarket.traits22(b,style),skills=modWorldDeals.staff20({manager:q,boss20:b}),y=now(),x=H.assessment(y,id);
  const all=years(),games=all.flatMap(y=>y.form[id]||[]),stats=H.totals(games);
  const kind=style>.67?'Aanvallend':style<.35?a.direct>52?'Countervoetbal':'Defensieve organisatie':a.direct<40?'Gecontroleerde opbouw':a.stubborn<42?'Pragmatisch':'Gebalanceerd';
  const title=own&&w.private21?.first34?'Eerste voorstel':obj?.c?club(obj.c):obj?'Zonder club':desk?'Assistent bij '+desk.name:'Gestopt';
  const samples=own?modWorldCoachRecord.samples(w):null,provisional=own&&!samples.management?.qualified;
  const tabs=['Profiel','Kwaliteit','Beoordeling','Relaties','Transfers','Cijfers','Loopbaan','Prijzen','Contract'];
  const header='<div class="staff32" data-coach32="'+esc(id)+'" data-tab32="'+esc(tab)+'"><div class="hero32"><div><small>'+esc(title)+'</small><h3>'+esc(b.name)+'</h3><span>'+esc([b.age?b.age+' jaar':'',kind].filter(Boolean).join(' · '))+'</span><span class="origin34">'+modUiCoachRecord.country(b.origin22)+'</span></div><b>'+q+'<small>'+(provisional?'voorlopig':'niveau')+'</small></b></div><div class="nav32">'+tabs.map(k=>'<button data-bio32="'+k+'" aria-pressed="'+(k===tab)+'">'+k+'</button>').join('')+'</div>';
  function content(){
   if(tab==='Profiel'){
    const a=t?.roster.filter(p=>p.rel21?.boss===id)||[];
    const squad=a.length?Math.round(a.reduce((n,p)=>n+(p.life20?.trust??50),0)/a.length):null;
    const board=t?.board20&&t.roster.length&&!t.pending22?(own?boardReport(w):boardReport({...w,club:t.id,unemployed20:null,private21:{trust:t.council24?.trust||{},promises:[],extra:{}},teams:{...w.teams,[t.id]:{...t}},target:t.assignment?.place??4,history:w.history.filter(x=>x.club===t.id)})):null;
    const strong=Object.keys(skillLabel22).filter(k=>!own||samples[k]?.qualified).sort((a,b)=>skills[b]-skills[a]);
    const spell=h.spells.findLast(s=>s.id===id&&!s.end&&s.c===obj?.c);
    const contract=own&&!w.unemployed20?w.private21?.contract:t&&b.deal21;
    const tenure=spell&&(!own||!w.private21?.first34)?(spell.partial?'Bekend vanaf ':'Sinds ')+when(spell.start):'';
    const news=all.slice(-2).flatMap(y=>y.prizes.filter(x=>x[2]===id&&'TCUD'.includes(x[1])).map(x=>prize(x)+' · '+label(x[0])+' · S'+y.y)).at(-1);
    return stat(['Seizoensvorm',x.now],['Reputatie',Math.round(b.reputation??q)],['Duels',stats.games],['Bestuur',board?.trust],['Selectie',squad],['Zeges',stats.w])+
    (obj?.c?line15(esc(title),'Open ›',esc(board?.goals[0]?.label||'Huidige ploeg'),who(obj.c)):'')+
    (tenure?line15(esc(tenure),b.caretaker21?'Interim':contract?.until?'t/m S'+contract.until:obj?.c?.startsWith('n')?'Bondscoach':'',contract?.pay!=null?cash(contract.pay)+' per seizoen':'',route(id,'Contract')):'')+
    (own?btn('profile34:edit','Naam en nationaliteit','tiny'):'')+
    (strong.length>1?line15('Sterkste vak',skillLabel22[strong[0]],'Ontwikkelpunt · '+skillLabel22[strong.at(-1)],route(id,'Kwaliteit')):foot('De eerste inschatting van je kwaliteiten is voorlopig. Bekijk per eigenschap hoeveel ervaring is geregistreerd.'))+
    (news?line15('Recente prestatie','Bekijk ›',esc(news),route(id,'Loopbaan')):'')+
    (own&&(book().watch.some(v=>v.id===id&&v.visible&&!w.jobContacts?.includes(v.c)))?line15('Belangstelling','Bekijken ›','Bekijk je contacten en lopende gesprekken',route(id,'Contract')):'')+
    (own?foot('Je speelt en onderhandelt zelf. Het trainersniveau verandert de kracht of precisie van je schijven niet.'):foot('Bestuur en selectie zijn indicaties. Privégesprekken blijven afgeschermd.'))+
    (id.startsWith('ex')?btn('story20:'+id.slice(2),'Eerdere spelersloopbaan','a21-film'):'')+
    (y.form[id]?.length?'<h3>Recente vorm</h3><div class="form32">'+y.form[id].slice(-7).map(r=>'<span data-r="'+(r[10]?-1:Math.sign(r[3]-r[4]))+'">'+r[3]+'–'+r[4]+'</span>').join('')+'</div>':'')+
    (own&&w.jobOffer?line15('Contractvoorstel',esc(club(w.jobOffer.id)),'Bekijk de voorwaarden','go15:Trainer:Aanbod'):'')+
    (h.since[0]!==1||h.since[1]?' '+foot('Nieuwe cijfers vanaf S'+h.since[0]+' · dag '+h.since[1]+'. Eerdere informatie staat in het oude overzicht.'):'')
   }
   if(tab==='Kwaliteit')return (own?modUiCoachRecord.skills(w,skills,skillLabel22):chart(skills,skillLabel22))+foot('Het niveau is het gemiddelde van de acht vaardigheden. Bij een actie kijkt de AI naar aanval of verdediging, tactiek en aanpassing. Kracht, precisie en bereik volgen uit de speler en zijn fitheid. Transferkennis gaat over de keuze, de deal en het rendement daarna.')+'<h3>Persoonlijkheid</h3>'+chart({...a,flexibility:100-a.stubborn},{...traitsLabel22,flexibility:'Flexibiliteit'})+repertoire18(b);
   if(tab==='Beoordeling'){
    const available=all.filter(y=>y.form[id]?.length).reverse(),sel=available.find(y=>y.y===+opts.s)||available[0];
    return sel?filters(pick('s','Seizoen',available.map(y=>[y.y,season(y)]),sel.y))+performance(sel,id):foot('Speel een officieel duel om de beoordeling te starten.')
   }
   if(tab==='Relaties')return links(id);
   if(tab==='Transfers')return deals(id);
   if(tab==='Cijfers')return modUiCoachRecord.statistics(w,id,opts,recordTools());
   if(tab==='Loopbaan')return modUiCoachRecord.timeline(w,id,opts,recordTools())+(b.record22?.length?'<details><summary>Eerder overzicht en xG</summary>'+legacyBio32(b,q,style,b.origin22,title)+'</details>':'');
   if(tab==='Prijzen')return prizeList(id,true);
   return market(id,obj)
  }
  return header+content()+'</div>'
 }
 function scorerRows(data,k,c,m){
  const pool=new Map();
  for(const y of data)for(const [key,mo,id,team,g] of y.goals){
   if(k&&key!==k||c&&team!==c||m&&+m!==mo)continue;
   if(!pool.has(id))pool.set(id,{id,g:0,clubs:new Set()});
   const q=pool.get(id);q.g+=g;q.clubs.add(team)
  }
  return [...pool.values()].sort((a,b)=>b.g-a.g)
 }
 function playerRecords(id){
  const ranked=scorerRows(years()),i=ranked.findIndex(r=>r.id===id);
  if(i<0)return '';
  const row=ranked[i],rank=ranked.findIndex(x=>x.g===row.g)+1;
  return line15('Officiële goals',row.g,'Wereldranglijst · gedeelde standen mogelijk · #'+rank,action())
 }
 function recordRows(data,k='',c='',nation=''){
  const group={},test=(team,key)=>!(!team||c&&c!==team||k&&key!==k||nation&&w.teams[team]?.country!==nation);
  const get=id=>group[id]??={a:[],titles:0,prizes:0,up:0,awards:0,long:0};
  for(const y of data){
   for(const [id,form] of Object.entries(y.form)){
    const a=form.filter(r=>test(r[1],r[2]));if(a.length)get(id).a.push(...a)
   }
   for(const [key,type,id,team] of y.prizes){
    if(!'TCU'.includes(type)||!test(team,key))continue;
    const r=get(id);if(type==='T')r.awards++;if(type==='U')r.up++;
    if(type==='C'){r.prizes++;if(key.startsWith('league/'))r.titles++}
   }
  }
  for(const z of book().spells){
   if(!group[z.id]||!w.teams[z.c]||!test(z.c,k)||k)continue;
   group[z.id].long=Math.max(group[z.id].long,(z.end??H.stamp(w))-z.start)
  }
  const scores=Object.entries(group).map(([id,r])=>{const a=H.totals(r.a);return {id,...r,w:a.w,win:a.win,run:a.run}});
  return Object.entries({w:'Gewonnen wedstrijden',titles:'Kampioenschappen',prizes:'Teamprijzen',win:'Zeges op rij',run:'Ongeslagen reeks',long:'Langste dienstverband in dagen',up:'Promoties',awards:'Individuele prijzen'}).flatMap(([key,title])=>{
   const high=Math.max(0,...scores.map(x=>x[key]));return high?[{title,n:high,holders:scores.filter(x=>x[key]===high).map(x=>x.id)}]:[]
  })
 }
 function recordsFor(id){
  return recordRows(years()).filter(r=>r.holders.includes(id)).map(r=>line15(r.title,r.n,'Wereldrecord'+(r.holders.length>1?' · gedeeld':''))).join('')
 }
 function centre(opts={}){
  const all=years(),{view='Doelpunten',k='',c='',s='',m='',nation='',p='0',type=''}=opts;
  const data=s?all.filter(y=>y.y===+s):all;
  const prizes=view==='Winnaars',records=view==='Trainersrecords';
  const keys=new Set(w.fixtures.filter(f=>f.type!=='friendly').map(H.key));
  for(const y of all){for(const x of y.prizes)keys.add(x[0]);for(const x of y.goals)keys.add(x[0])}
  const countries=[...new Set(Object.values(w.teams).map(t=>t.country))];
  const clubs=[...new Set([...Object.keys(w.teams),...all.flatMap(y=>y.goals.map(x=>x[3]))])].sort((a,b)=>club(a).localeCompare(club(b),'nl'));
  const options=filters(
    pick('k','Competitie',[['','Alle'],...[...keys].filter(k=>prizes||!k.startsWith('@')).sort((a,b)=>label(a).localeCompare(label(b),'nl')).map(k=>[k,label(k)])],k)+
    pick('c','Ploeg',[['','Alle'],...clubs.map(c=>[c,club(c)])],c)+
    (records?pick('nation','Clubs uit',[['','Wereldwijd'],...countries.map(k=>[k,k])],nation):
     pick('s','Seizoen',[['','Hele historie'],...all.slice().reverse().map(y=>[y.y,season(y)])],s)+pick('m','Maand',[['','Alle'],...Array.from({length:12},(_,i)=>[i+1,mon(i+1)])],m))+
    (prizes?pick('type','Onderscheiding',[['','Alle'],['T','Trainer'],['Y','Talent'],['P','Speler'],['G','Topscorer'],['S','Trainer van het seizoen']],type):''));
  const buttons='<div class="nav32 wide32">'+['Doelpunten','Winnaars','Trainersrecords'].map(n=>'<button data-switch32="'+n+'" aria-pressed="'+(view===n)+'">'+n+'</button>').join('')+'</div>';
  function page(rows,fn){
   const start=Math.min(Math.max(0,rows.length-1)-Math.max(0,rows.length-1)%25,+p*25);
   return (rows.length>25?filters(pick('p','Resultaten',Array.from({length:Math.ceil(rows.length/25)},(_,i)=>[i,(i*25+1)+' – '+Math.min(rows.length,i*25+25)+' van '+rows.length]),start/25)):'')+
    (rows.slice(start,start+25).map((x,i)=>fn(x,i+start)).join('')||foot('Nog geen resultaten voor deze selectie.'))
  }
  let body='';
  if(records){
   const rows=recordRows(all,k,c,nation);
   body=rows.map(r=>line15(esc(r.title),r.n)+r.holders.slice(0,3).map(id=>line15(esc(pn(id)),'›','',route(id,'Cijfers'))).join('')+
    (r.holders.length>3?'<details><summary>Nog '+(r.holders.length-3)+' gedeelde recordhouders</summary>'+r.holders.slice(3).map(id=>line15(esc(pn(id)),'›','',route(id))).join('')+'</details>':'')).join('')||foot('Nog geen records voor deze selectie.')
  }else if(prizes){
   const rows=data.flatMap(y=>y.prizes.filter(x=>'PTYG'.includes(x[1])&&(!type||x[1]===type||type==='S'&&x[1]==='T'&&!x[4]&&!x[0].startsWith('@'))&&(!k||k===x[0])&&(!c||c===x[3])&&(!m||+m===x[4])).map(x=>[y,x])).reverse();
   const counts={};for(const [,x] of rows)counts[x[2]]=(counts[x[2]]||0)+1;
   body=(rows.length&&type?'<details><summary>Vaakste winnaars</summary>'+Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([id,n])=>line15(esc(pn(id)),n,'',person(id,['T','S'].includes(type)))).join('')+'</details>':'')+
    page(rows,([y,x])=>line15(esc(pn(x[2])),esc(season(y)),esc([prize(x),label(x[0]),mon(x[4]),club(x[3]),x[1]==='G'?quantity(x[5],'goal'):x[1]==='Y'?x[5]+' jaar':''].filter(Boolean).join(' · ')),person(x[2],x[1]==='T')))+
    foot('Talent is maximaal 20 bij de seizoensstart. Maandprijzen vragen drie wedstrijden in de competitie en twee deelnames. Nationale jaarprijzen gaan over de clubs uit dat land. Europa omvat de Europese clubs en UEFA-landenteams.')
  }else{
   const ranked=scorerRows(data,k,c,m);
   body=foot('Officiële doelpunten uit wedstrijden, inclusief verlenging. Eigen doelpunten en beslissende series tellen niet mee.')+
    page(ranked,r=>line15('#'+(ranked.findIndex(v=>v.g===r.g)+1)+' · '+esc(pn(r.id)),r.g,esc([...r.clubs].map(club).join(' · ')),'story20:'+r.id))
  }
  return '<div class="staff32" data-centre32="'+esc(view)+'">'+buttons+options+body+'</div>'
 }
 function navigate(el,tab){
  const root=el.closest('.staff32');if(!root)return;
  const opts=Object.fromEntries([...root.querySelectorAll('select[data-q32]')].map(e=>[e.dataset.q32,e.value]));
  if(el.dataset.q32!=='p')delete opts.p;
  if(root.hasAttribute('data-rank34'))root.outerHTML=modUiCoachRecord.ranking(w,opts,root.dataset.rank34);
  else if(root.dataset.coach32)root.outerHTML=profile(root.dataset.coach32,tab||root.dataset.tab32,tab?{}:opts);
  else{
   const view=tab||root.dataset.centre32;
   if(tab&&opts.k?.startsWith('@')&&view!=='Winnaars')delete opts.k;
   root.outerHTML=centre({...opts,view})
  }
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-q32]'))navigate(e.target)});
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-bio32],[data-switch32]');if(!b)return;
  navigate(b,b.dataset.bio32||b.dataset.switch32)
 });
 return {profile,prizeList,entry,centre,route}
})();
function coachBio22(b,rating,style=.5,country='',club=''){
 if(!w.globe20||!w.hall32?.people?.[b?.id])return legacyBio32(b,rating,style,country,club);
 return cabinet32.profile(b.id)
}
function legacyBio32(b,rating,style=.5,country='',club=''){
 const x=modWorldCoachMarket.summary22(b),a=modWorldCoachMarket.traits22(b,style),skills=modWorldDeals.staff20({manager:rating,boss20:b});
 const origin=b.origin22||'Nationaliteit onbekend';
 const chart=(set,names)=>'<div class="cmSkills22">'+Object.entries(names).map(([k,n])=>'<div><span>'+n+'</span><b>'+set[k]+'</b><i style="width:'+set[k]+'%"></i></div>').join('')+'</div>';
 const r=(b.record22||[]).slice().reverse();
 const history=r.map(v=>{
  const count=v.w+v.d+v.l,up=v.next<v.tier,down=v.next>v.tier;
  const context=[v.place?'Nr. '+v.place:'',v.goal?(typeof v.goal==='number'?'Verwachte plek '+v.goal:v.goal):'',v.ownerGoal45?'Eigenaarsdoel · '+v.ownerGoal45:'',up?'Promotie':down?'Degradatie':'',...(v.titles||[])].filter(Boolean).join(' · ');
  const info=[v.shared?'Resultaat van de club, gedeeld seizoen':'',context,v.form+' · '+modWorldCoachMarket.styleName(v.style),'Reputatie '+v.rep+(v.repEnd?' → '+v.repEnd:''),v.skillEnd25!=null?'Trainersniveau '+v.skillStart25+' → '+v.skillEnd25:'',count?'Sterkte '+Math.round(v.base/count)+' tegen '+Math.round(v.opposition/count):'',v.pay?'Jaarloon '+cash(v.pay)+(v.until?' t/m S'+v.until:''):'',v.young?v.young+' jonge spelers doorgebroken':'',v.owner?v.owner+' zelf gespeeld door eigenaar':''].filter(Boolean).join(' · ');
  return line15('S'+v.year+' · '+esc(v.name),v.w+'–'+v.d+'–'+v.l,esc(info));
 }).join('');
 const tendency=a.direct>60?'zoekt snel de diepte':a.direct<40?'bouwt geduldig op':'wisselt opbouw en directe acties af';
 return '<div class="cmBio22"><div class="coachHead18"><b>'+rating+'</b><div><h3>'+esc(b.name)+'</h3><small>'+esc([origin,b.age+' jaar',club,club&&b.year?'sinds S'+b.year:''].filter(Boolean).join(' · '))+'</small></div></div>'+
 '<p>'+esc(modWorldCoachMarket.styleName(style))+' · '+tendency+'</p>'+
 (String(b.id).startsWith('ex')&&w.globe20.retired.some(row=>row[0]===b.id.slice(2))?btn('story20:'+b.id.slice(2),'Eerdere spelerscarrière','a21-film'):'')+
 stats15(['Reputatie',Math.round(b.reputation??rating)],['Seizoenen',x.years],['Duels',x.games])+
 chart(skills,skillLabel22)+repertoire18(b)+'<details><summary>Persoonlijkheid</summary>'+chart(a,traitsLabel22)+'</details>'+
 '<details><summary>Loopbaan en resultaten</summary>'+stats15(['W / G / V',x.w+' / '+x.d+' / '+x.l],['Punten / duel · alle duels',fixedCoach22(x.ppg)],['Goals',x.gf+'–'+x.ga])+
 (x.measured?line15('xG voor en tegen',fixedCoach22(x.xgf)+' / '+fixedCoach22(x.xga),'Gemeten over '+quantity(x.measured,'duel')):'')+
 line15('Europese duels',x.euro)+line15('Prijzen',b.cups||0)+
 quiet('Vanaf de eerste registratie. Punten op basis van de uitslag vóór strafschoppen.'+(x.owned?' '+x.owned+' door de eigenaar gespeelde duels zijn buiten beschouwing gelaten.':''))+
 (history||quiet('Geen geregistreerde seizoenen.'))+(b.jobs?.length?quiet(esc('Eerder bij '+b.jobs.map(id=>w.teams[id]?.name||id).join(', '))):'')+'</details></div>';
}
function coachDiscussion22(t){
 const info=modWorldCoachMarket.coachForecast22(w,t);
 return panel('Wedstrijdbespreking','<div class="ownWrap21 cmTalk22">'+
 '<small>Vooruitblik · '+esc(t.boss20.name)+'</small><p>'+esc(info.preview)+'</p>'+
 (info.prev?'<details><summary>Analyse van het vorige duel</summary><p>'+esc(info.report)+'</p></details>':'')+'</div>');
}
function coachPool22(t){
 const p=t.policy21,open=modWorldDeals.ownerCandidates21(w,t).filter(c=>p.closed?.[c.id]!==w.year);
 const employed=Object.values(w.teams).filter(other=>other.id!==t.id&&!other.insolvent22&&other.boss20&&other.boss20.id!=='me').map(other=>{
  const b=other.boss20,style=other.style??.5;
  return {id:b.id,name:b.name,person:b,style,rating:other.manager,club:other.name,from:other.id,origin:other.country,pay:b.deal21?.pay??0,skills:modWorldDeals.staff20(other),personality:modWorldCoachMarket.traits22(b,style),fit:Math.round(100*(1-Math.abs(style-p.style)))};
 });
 return [...open,...employed].map(c=>({...c,history:modWorldCoachMarket.summary22(c.person)}));
}
const coachBtn22=(key,text,active=false)=>btn('coach22:'+key,text,active?'tiny primary':'tiny');
function coachCompare22(items){
 const row=(label,fn)=>'<div><small>'+label+'</small>'+items.map(x=>'<b>'+esc(String(fn(x)))+'</b>').join('')+'</div>';
 return '<div class="cmCompare22">'+row('Profielen',c=>c.name)+row('Club',c=>c.club||'Vrij')+row('Salaris',c=>cash(c.pay))+row('Stijl',c=>modWorldCoachMarket.styleName(c.style))+row('Aansluiting',c=>c.fit+'%')+row('Punten / duel · alle duels',c=>fixedCoach22(c.history.ppg))+row('Duels',c=>c.history.games)+row('Rating',c=>c.rating)+Object.entries(skillLabel22).map(([k,n])=>row(n,c=>c.skills[k])).join('')+Object.entries(traitsLabel22).map(([k,n])=>row(n,c=>c.personality[k])).join('')+'</div>';
}
function coachCentre22(t,owner){
 if(t.insolvent22)return panel('Staf',quiet('Tijdens de faillissementsafwikkeling zijn personeelsbeslissingen geblokkeerd.'));
 const p=t.policy21,b=t.boss20,deal=b.deal21||{},list=p.list22||[],compare=p.compare22||[];
 const severance=modWorldCoachFinance.severance(w,b.deal21);
 if(coachView22.club!==t.id||coachView22.id!==w.id){ownerStaff21='';coachView22={club:t.id,id:w.id}}
 const view=coachView22,filter=view.filter||{},pool=coachPool22(t);
 const wrap=(h,body)=>panel(h,'<div class="ownWrap21 cmWrap22">'+body+'</div>');
 const box=body=>'<div class="actions">'+body+'</div>';
 const years=(n=3)=>label('Looptijd','<select id="ownDuration21">'+options(Array.from({length:n},(_,i)=>[String(i+1),(i+1)+(i?' seizoenen':' seizoen')]),'2')+'</select>');
 const salary=pay=>label('Jaarloon (× € 1.000)','<input id="ownSalary21" type="number" step="1" min="1" inputmode="numeric" value="'+pay+'">');
 const buttons=c=>box(coachBtn22('star:'+c.id,list.includes(c.id)?'Op shortlist':'Shortlist',list.includes(c.id))+coachBtn22('compare:'+c.id,compare.includes(c.id)?'Gekozen':'Vergelijk',compare.includes(c.id)));
 const selected=pool.find(x=>x.id===ownerStaff21);
 const terms=selected?.from&&modWorldDeals.ownerCandidates21(w,t,selected.from).find(x=>x.id===selected.id);
 view.move=terms?{from:terms.from,buyout:terms.buyout}:null;
 const c=terms?{...selected,...terms}:selected;
 if(c){
  const u=c.personality,freedom=c.freedom===2?'Ruim':'Normaal';
  const intro=ownBtn21('invite','Terug naar de markt')+coachBio22(c.person,c.rating,c.style,c.person.origin22||c.origin||t.country,c.club)+buttons(c);
  if(c.club&&!terms)return wrap('Trainersprofiel',intro+quiet(p.closed?.[c.id]===w.year?'De trainer heeft de gesprekken voor dit seizoen beëindigd.':'Deze trainer is nu niet beschikbaar voor een overstap. Je kunt hem volgen op de shortlist.'));
  const buy=terms?line15('Afkoopsom aan '+esc(c.club),cash(c.buyout),'Contract t/m seizoen '+c.person.deal21.until)+quiet('De trainer kan ook bij zijn club blijven. Alleen bij akkoord betaal je de afkoopsom en stapt hij direct over.'):'';
  const mandates=[['1','Normaal'],['2','Ruim']];
  if(terms)mandates.unshift(['0','Beperkt']);
  const replies={
   plan:'Ik wil '+modWorldCoachMarket.styleName(c.style)+' spelen. '+(u.direct>50?'Ik kies voor een directe doelpoging zodra de baan vrij is.':'Ik geef de voorkeur aan een extra opbouwactie als een schot te riskant is.')+' Mijn eerste prioriteit is '+modCorePlayers.attributes[c.profile].toLowerCase()+'.',
   youth:'De selectie telt '+quantity(t.roster.filter(x=>x.age<=22).length,'speler')+' van 22 jaar of jonger. '+(c.youth?'Ik wil talenten laten doorstromen wanneer ze de concurrentie aankunnen.':'Ik selecteer voor het resultaat van de eerstvolgende wedstrijd.')+' Ik wil '+cash(c.budget)+' om de selectie te versterken.',
   project:c.reason||('Het doel is '+p.goal.toLowerCase()+'. '+(u.ambition>60?'Ik wil op termijn op een hoger niveau werken.':'Een stabiel project weegt voor mij zwaar.')+' '+(c.freedom>1?'Ik wil de opstelling en de speelwijze zelf kunnen bepalen.':'Ik sta open voor overleg over de speelwijze.')),
   salary:'Ik denk aan '+cash(c.pay)+' per jaar en '+cash(c.sign)+' tekengeld. '+(u.security>55?'Voor één seizoen verwacht ik een hoger salaris.':'Ik sta ook open voor een kort contract.')
  };
  return wrap('Kennismaking',intro)+wrap('Sollicitatiegesprek',box([['plan','Wedstrijdplan'],['youth','Selectie'],['project','Ambities'],['salary','Contract']].map(([key,title])=>coachBtn22('ask:'+key,title,view.ask===key)).join(''))+'<blockquote role="status">'+esc(replies[view.ask]||replies.project)+'</blockquote>')+
  wrap('Contract aanbieden',buy+line15('Gewenst jaarloon',cash(c.pay),'Gewenst mandaat · '+freedom)+line15('Tekengeld',cash(c.sign),'Transferwens · '+cash(c.budget))+line15('Clubkas',cash(t.cash),owner?'Ontslagvergoeding huidige trainer · '+cash(severance):'Vrijwillige overdracht zonder privébetaling')+
   (!w.jobOffer?.signed?salary(c.pay)+'<div class="cmFields22">'+years(4)+label('Sportieve vrijheid','<select id="ownFreedom21">'+options(mandates,String(c.freedom))+'</select>')+'</div>'+quiet('Sportieve vrijheid geeft geen toestemming om contracten te sluiten. Bij akkoord eindigt het huidige contract meteen. De club betaalt tekengeld en de eindafrekening. Bij een te laag bod kan de trainer afhaken.')+box(ownBtn21('hire','Bieden en bij akkoord aanstellen',true)+ownBtn21('invite','Terug')):quiet('Er is al een volgende aanstelling vastgelegd.')));
 }
 const renew=owner&&!b.caretaker21&&deal.until===w.year&&!w.finished?'<details><summary>Contract loopt af · verlengen</summary><div class="cmFields22">'+salary(deal.pay)+years()+'</div>'+quiet('Het nieuwe salaris geldt vanaf volgend seizoen. Zonder verlenging vertrekt de trainer na dit seizoen.')+ownBtn21('extend','Verlenging aanbieden')+'</details>':'';
 const current=wrap('Hoofdtrainer','<div class="cmHead22"><div><b>'+esc(b.name)+'</b><small>'+esc(t.name)+' · '+esc(modWorldCoachMarket.styleName(t.style))+(b.caretaker21?' · interim':'')+'</small></div><b>'+t.manager+'</b>'+(owner?jump('Eigendom','Overleg','Overleg'):'')+'</div>'+
  '<details><summary>Profiel en contract</summary>'+coach20(t)+line15('Jaarloon',cash(owner?deal.pay||0:w.private21?.contract?.pay||0),owner&&deal.until?'Tot en met seizoen '+deal.until:'')+(deal.renew22?line15('Vanaf S'+deal.renew22.start,cash(deal.renew22.pay)):'')+
  (owner?line15('Werkrelatie',p.relation+'/100')+box((!b.caretaker21?coachBtn22('dismiss','Ontslaan · '+cash(severance)):'')+(w.unemployed20?ownBtn21('self','Zelf trainer worden'):'')):quiet('Stel een andere hoofdtrainer aan om je trainersrol over te dragen. Je blijft zelf eigenaar.'))+'</details>'+renew);
 const query=(key,title,values)=>label(title,'<select id="cm_'+key+'">'+options(values,filter[key]||'')+'</select>');
 const criteria={age:'Max. leeftijd',pay:'Max. loon (× € 1.000)',rating:'Min. rating',rep:'Min. reputatie',years:'Min. seizoenen',ppg:'Min. punten / duel',risk:'Min. risico',fit:'Min. aansluiting (%)',...Object.fromEntries(Object.entries(skillLabel22).map(([k,n])=>[k,'Min. '+n.toLowerCase()]))};
 const fields=Object.entries(criteria).map(([k,n])=>label(n,'<input id="cm_'+k+'" type="number" min="0" step="any" inputmode="decimal" value="'+esc(filter[k]||'')+'">')).join('');
 const controls='<details class="cmSearch22"><summary>Zoeken en filteren</summary>'+label('Naam','<input id="cm_name" type="search" value="'+esc(filter.name||'')+'">')+
  '<div class="cmFields22">'+query('state','Contract',[['','Vrij'],['keen','Geïnteresseerd'],['cheap','Binnen clubkas'],['contract','In dienst'],['end','Loopt af'],['all','Alle trainers']])+query('style','Speelstijl',[['','Alle'],...['aanvallend','behoudend','gebalanceerd'].map(x=>[x,x])])+fields+'</div>'+quiet('Aansluiting vergelijkt de speelstijl met je clubbeleid. Historische cijfers tellen alleen geregistreerde duels.')+box(coachBtn22('filter','Toepassen',true)+coachBtn22('reset','Wissen'))+'</details>';
 const shown=pool.filter(x=>{
  if(view.stars)return list.includes(x.id);
  if((filter.name&&!x.name.toLowerCase().includes(filter.name.trim().toLowerCase()))||(filter.style&&filter.style!==modWorldCoachMarket.styleName(x.style)))return false;
  if(filter.state==='end'){if(!x.club||x.person.deal21?.until!==w.year)return false}
  else if(filter.state!=='all'&&Boolean(x.club)!==(filter.state==='contract'))return false;
  if(filter.state==='keen'&&x.reason||filter.state==='cheap'&&x.pay+x.sign+severance>t.cash)return false;
  const vals={age:x.person.age,pay:x.pay,rating:x.rating,rep:x.person.reputation??x.rating,years:x.history.years,ppg:x.history.ppg,risk:x.personality.risk,fit:x.fit,...x.skills};
  return Object.keys(vals).every(k=>!filter[k]||vals[k]!=null&&(['age','pay'].includes(k)?vals[k]<=Number(filter[k]):vals[k]>=Number(filter[k])));
 }).sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||b.fit-a.fit||b.rating-a.rating);
 const pages=Math.max(1,Math.ceil(shown.length/6)),page=Math.min(pages-1,Math.max(0,view.page||0));
 const chosen=compare.map(id=>pool.find(x=>x.id===id)).filter(Boolean);
 const cards=shown.slice(6*page,6*page+6).map(x=>'<article>'+line15(esc(x.name),x.rating,esc((x.club||'Vrij')+' · '+x.person.age+' jaar · '+modWorldCoachMarket.styleName(x.style)),'own21:invite:'+x.id)+
  '<div class="cmFacts22"><span>'+cash(x.pay)+'/jr</span><span>'+x.fit+'% passend</span><span>'+(x.club?'Contract':x.reason?'Twijfelt':'Interesse')+'</span></div>'+buttons(x)+'</article>').join('');
 const nav=box((page?coachBtn22('page:'+(page-1),'Vorige'):'')+(pages>1?'<small>'+(page+1)+' / '+pages+'</small>':'')+(page+1<pages?coachBtn22('page:'+(page+1),'Volgende'):''));
 return current+wrap('Trainersmarkt',box(coachBtn22('all','Markt',!view.stars)+coachBtn22('stars','Shortlist · '+list.length,view.stars))+(view.stars?'':controls)+
 (chosen.length?'<section class="cmPick22">'+(chosen.length===2?coachCompare22(chosen):quiet(esc(chosen[0].name)+' · Kies nog één trainer.'))+coachBtn22('clear','Vergelijking wissen')+'</section>':'')+
 '<h3>'+shown.length+(shown.length===1?' profiel':' profielen')+'</h3><div class="cmGrid22">'+(cards||quiet('Geen kandidaten gevonden.'))+'</div>'+nav);
}
async function coachAction22(key,id){
 if(key==='free'){
  const b=w.globe20.coaches.find(x=>x.id===id)||Object.values(w.globe20.nations).map(x=>x.coach).find(x=>x?.id===id);
  if(b)modal('Trainersprofiel',coachBio22(b,b.rating,b.style));
  return true;
 }
 const t=w.teams[w.owner21?.active],p=t?.policy21,v=coachView22;
 if(!p)return true;
 if(key==='dismiss'){
  modal('Trainer ontslaan',quiet('Het contract van '+esc(t.boss20.name)+' eindigt direct. De club betaalt '+cash(modWorldCoachFinance.severance(w,t.boss20.deal21))+' en het nog verschuldigde loon.')+'<div class="actions">'+ownBtn21('dismiss','Ontslag bevestigen',true)+btn('close','Annuleren')+'</div>');return true;
 }
 if(key==='ask'){v.ask=id;document.querySelector('.cmSearch22')?.removeAttribute('open')}
 if(key==='filter'||key==='reset'){
  v.filter=key==='reset'?{}:Object.fromEntries([...document.querySelectorAll('.cmSearch22 [id^="cm_"]')].map(e=>[e.id.slice(3),e.value]));v.page=0;
 }
 if(key==='stars'||key==='all'){v.stars=key==='stars';v.page=0}
 if(key==='page')v.page=Number(id);
 if(['star','compare','clear'].includes(key)){
  const list=key==='star'?(p.list22??=[]):(p.compare22??=[]);
  if(key==='clear')list.length=0;
  else if(list.includes(id))list.splice(list.indexOf(id),1);
  else if(coachPool22(t).some(x=>x.id===id)){if(key==='compare'&&list.length>=2)list.shift();list.push(id)}
  await saveWorld(w);
 }
 const top=scrollY,keep=['star','ask'].includes(key);
 render();
 if(keep)scrollTo(0,top);
 else if(key==='compare'&&document.querySelector('.cmPick22'))document.querySelector('.cmPick22').scrollIntoView({block:'start'});
 else if(['filter','reset','clear','stars','all','page'].includes(key))document.querySelector('.cmGrid22')?.closest('.cmWrap22')?.scrollIntoView({block:'start'});
 else scrollTo(0,0);
 return true;
}

function careerCapital22(){
 const a=w.private21,h=modWorldDeals.netOwner21(w);
 const earned=a.entries.filter(x=>x[5]&&x[3]>0&&x[2]==='Salaris').reduce((s,x)=>s+x[3],0);
 return '<div class="capital22"><small>PRIVÉ · SEIZOEN '+w.year+'</small><b>'+cash(a.cash)+'</b><span>Vrij op je bankrekening</span><div>'+line15('Salaris ontvangen',cash(earned),'Sinds de start van je loopbaan')+line15('Overige trainersinkomsten',cash(a.earned-earned))+line15('Ontvangen dividend',cash(h.dividends))+line15('Waarde van je belangen',cash(h.value),'Schatting, geen vrij saldo')+line15('Totaal vermogen',cash(a.cash+h.value))+'</div></div>';
}
function risk22(t){
 return modUiLicensing.riskPanel(w,t)+(t.pending22?quiet('Zonder toelating ontvang je geen competitie- of wedstrijdinkomsten. Je vaste lasten lopen door.'):'');
}
function unpaidView22(){
 const claims=Object.values(w.teams).flatMap(t=>(t.unpaid22||[]).filter(x=>x.user&&!x.settlement34).map(x=>line15(esc(t.name),cash(x.amount),esc(x.text)+' · S'+x.year+' · '+dateLabel(x,x.day))));
 return claims.length?panel('Te ontvangen van clubs',quiet('Deze bedragen zijn nog niet op je rekening gestort.')+claims.join('')):'';
}
function estatesView22(){
 const estates=(w.estates22||[]).filter(x=>x.stake11>0||x.stake11==null&&w.owner21?.book.some(b=>b.id===x.id)).slice().reverse();
 return estates.length?panel('Faillissementsafwikkeling',estates.map(x=>modUiLicensing.estate11(x)).join('')):'';
}
function bidView22(t,v,counter){
 const qty=counter?.qty||1,price=counter?.price||modWorldDeals.shareQuote22(w,t,qty).ask;
 return '<h3>Een belang kopen</h3>'+quiet('Bied op 1 tot '+v.max+'%. Bij meer dan 50% krijg je zeggenschap. Het geld gaat naar de verkoper. De clubkas verandert niet.')+
  '<div class="stakeControls22"><input aria-label="Extra aandeel in procenten" type="range" min="1" max="'+v.max+'" value="'+qty+'" id="stakeRange22"><div class="ownGrid21">'+label('Extra aandeel (%)','<input type="number" inputmode="numeric" id="ownQty21" min="1" max="'+v.max+'" value="'+qty+'">')+label('Bod (× € 1.000)','<input type="number" inputmode="numeric" id="ownBid21" min="1" value="'+price+'">')+'</div><div class="actions">'+[1,10,25,51,100].filter(i=>i>v.held&&i<=v.max+v.held).map(i=>'<button class="tiny" type="button" data-stake="'+(i-v.held)+'">'+(i===100?'Overname':i+'% totaal')+'</button>').join('')+'</div><div id="stakePreview22" aria-live="polite"></div></div>'+
  '<div class="actions">'+ownBtn21('bidreview','Bod controleren',true)+btn('save10:stake','Als spaardoel','tiny')+jump('Eigendom','Mijn clubs','Mijn clubs')+'</div>';
}
function bindShares22(){
 const field=$('#ownQty21');if(!field)return;
 const t=w.teams[ownerSelected21],v=modWorldDeals.ownerValue21(w,t),slider=$('#stakeRange22'),bid=$('#ownBid21');
 const sync=(reset=true)=>{
  const qty=+field.value,valid=Number.isSafeInteger(qty)&&qty>0&&qty<=v.max;
  const price=valid?modWorldDeals.shareQuote22(w,t,qty).ask:null;
  if(valid){slider.value=qty;if(reset)bid.value=price}
  const amount=+bid.value,stake=v.held+qty,diff=w.private21.cash-amount;
  const conflict=stake>50&&w.owner21.active&&w.owner21.active!==t.id;
  const preview=!valid?quiet('Kies een heel percentage tot '+v.max+'%.'):line15('Belang bij akkoord',stake+'%',stake>50?'Meerderheid en zeggenschap':'Minderheidsbelang')+line15('Richtprijs verkoper',cash(price),'Eenmalige overnamepremie zodra je meer dan 50% bezit')+line15('Geschatte pakketwaarde',cash(v.value*qty/100),'De vraagprijs bevat een opslag.')+line15('Privé bij akkoord',cash(diff))+
    (conflict?'<p class="warning22">Je kunt maar bij één club de meerderheid hebben.</p>':diff<0?'<p class="warning22">Je hebt nog '+cash(-diff)+' vrij vermogen nodig.</p>':'');
  $('#stakePreview22').innerHTML=preview;
  $('[data-act="save10:stake"]').disabled=!valid||!!conflict;
  $('[data-act="own21:bidreview"]').disabled=!valid||!!conflict||diff<0||!Number.isSafeInteger(amount)||amount<1;
 };
 field.oninput=()=>sync();slider.oninput=()=>{field.value=slider.value;sync()};bid.oninput=()=>sync(false);
 for(const b of document.querySelectorAll('[data-stake]'))b.onclick=()=>{field.value=b.dataset.stake;sync()};
 sync(false);
}
function stakePanel22(t){
 const h=modWorldDeals.stake22(w,t),b=t.ledger?.preEntry11?null:t.ledger;
 if(!h.pct)return '';
 const result=(h.result>0?'+':'')+cash(h.result);
 return '<div class="stake22 '+(h.result<0?'negative22':h.result>0?'positive22':'')+'">'+line15('Jouw belang · '+h.pct+'%',cash(h.value),'Resterende kostprijs '+cash(h.basis))+line15('Resultaat sinds aankoop',result,'Inclusief verkopen en dividend')+
 '<details><summary>Waar komt het resultaat vandaan?</summary>'+line15('Waardeverandering',cash(h.unrealised))+line15('Gerealiseerd op verkopen',cash(h.realised))+line15('Dividend',cash(h.dividends))+
 (b?'<h3>Clubcijfers · S'+b.year+'</h3>'+line15('Transferkasstroom',cash((b.sales||0)-(b.signings||0)-(b.fees||0)+(b.term20||0)))+line15('Kaartverkoop',cash(b.gate||0))+line15('Wedstrijdpremies',cash(b.prizes||0))+(b.balance9?.profit!=null?line15('Clubresultaat',cash(b.balance9.profit)):''):'')+
 quiet('Transferopbrengsten, tickets en premies komen eerst bij de club terecht. Lonen en andere kosten verlagen de winst. Van een uitkering ontvang je '+h.pct+'%. Een lagere clubwaarde kan je winst tenietdoen.')+'</details></div>';
}
function followed22(){
 const stakes=Object.entries(w.owner21.portfolio);
 const cards=stakes.map(([id,item])=>{
  const t=w.teams[id],rank=t.division===4?modWorldCompetitions.waitOrder21(w,t.country).indexOf(id)+1:standings(w,t.country,t.division).findIndex(r=>r.id===id)+1;
  const games=w.fixtures.filter(f=>f.h===id||f.a===id).sort((a,b)=>a.day-b.day),next=games.find(f=>!f.sc),recent=games.filter(f=>f.sc).slice(-5).reverse();
  const tx=(w.globe20?.transfers||[]).filter(x=>x[4]===id||x[5]===id).slice(0,5);
  const items=(w.globe20?.news||[]).filter(n=>n[4]===id).slice(0,4);
  const form=recent.map(f=>{const side=Number(f.a===id),delta=modWorldCompetitions.result44(f,side),letter=delta>0?'W':delta<0?'V':'G';return '<i class="form'+letter+'">'+letter+'</i>'}).join('');
  const dividend=modWorldDeals.ownerDividend21(w,t)*item.pct/100;
  const h=item.pct;
  return panel(t.name,'<div class="follow22">'+crest(t)+'<div><b>'+esc(t.country)+' · '+(t.pending22?'In voorbereiding':divName(t.division)+(rank?' · #'+rank+(recent.length?'':' voorlopig'):''))+'</b><small>'+h+'% in bezit · '+esc(t.boss20.name)+'</small></div></div>'+
   (form?'<div class="form22">'+form+'<small>Recentste eerst</small></div>':'')+
   (next?line15('Volgende wedstrijd',dateLabel(w,next.day),esc(name(next.h))+' – '+esc(name(next.a))):quiet('Nog geen volgend duel bekend.'))+
   (recent.length?'<details><summary>Laatste uitslagen</summary>'+recent.map(fixtureRow).join('')+'</details>':'')+
   modUiLicensing.riskPanel(w,t)+stakePanel22(t)+quoteHistory22(t)+(dividend?line15('Mogelijk dividend',cash(dividend),'Open je belang om de uitkering te bekijken.','own21:show:'+id):'')+
   '<details><summary>Transfers en nieuws</summary>'+empty15(tx.map(x=>line15(esc(x[3]),cash(x[6]),'S'+x[0]+' · '+(x[5]===id?'In':'Uit')+' · '+esc(x[7]==='Koopoptie'?'Koop na huur':x[7]))).join('')+items.map(x=>line15(esc(x[3]),'S'+x[0],esc(x[2]))).join(''),'Nog geen recente berichten.')+'</details>'+
   '<div class="actions">'+ownBtn21('show:'+id,'Mijn belang',true)+btn('clubview:'+id,'Clubprofiel','tiny')+(h>50?jump('Eigendom','Beleid','Beleid'):'')+'</div>');
 }).join('');
 return modUiLicensing.headline11(w,true)+(cards||panel('Mijn clubs',quiet('Zodra je aandelen koopt of een club opricht, volg je hier de club, wedstrijden en je rendement.')))+
 '<div class="actions">'+jump('Eigendom','Aandelen','Aandelenmarkt','primary')+jump('Eigendom','Oprichten','Eigen club')+'</div>'+estatesView22();
}
// Track club value per percentage point so that buying more shares cannot
// be mistaken for a gain. Only display observed marks, no backfilled quotes.
function quoteHistory22(t){
 const stake=w.owner21.portfolio[t.id];
 if(!stake)return '';
 const series=(stake.prices22||[]).filter(x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite));
 const value=modWorldDeals.ownerValue21(w,t).value,current=[w.year,w.day,value],last=series.at(-1);
 if(!last||last[0]!==current[0]||last[1]!==current[1]||last[2]!==value)series.push(current);
 const vals=series.map(a=>a[2]),low=Math.min(...vals),high=Math.max(...vals);
 const axis=(v,i)=>[3+274*i/Math.max(1,vals.length-1),28-43*(v-(low+high)/2)/Math.max(1,high-low,high*.05)];
 const points=vals.map((v,i)=>axis(v,i).join(',')).join(' '),[x,y]=axis(value,vals.length-1);
 const trend=value<vals[0]?'#ffa695':'#82edca';
 const chart=series.length>1?'<svg viewBox="0 0 280 60" width="280" height="60" role="img" aria-label="Geschatte clubwaarde per procentpunt"><path d="M3 7H277M3 28H277M3 50H277" stroke="#294455" fill="none"/><polyline points="'+points+'" stroke="'+trend+'" stroke-width="2" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="2.8" fill="'+trend+'"/></svg>':'';
 return '<details class="quotes22"><summary>Waarde van 1% · '+cash(value/100)+'</summary>'+chart+quiet('Bij instap, elk kwartaal en nu. De prijs per procentpunt laat de clubontwikkeling zien, ook als je zelf bijkoopt. Een bod kan hiervan afwijken.')+'<div class="quoteList22">'+series.reverse().map(([y,d,v])=>line15('S'+y+' · '+dateLabel({year:y},d),cash(v/100))).join('')+'</div></details>';
}
function investorNews22(){
 const keys=Object.keys(w.owner21?.portfolio||{}).filter(id=>id!==w.owner21.active&&id!==w.club);
 if(!keys.length)return '';
 const followed=new Set(keys);
 const latest=w.fixtures.filter(f=>f.sc&&(followed.has(f.h)||followed.has(f.a))).sort((a,b)=>b.day-a.day)[0];
 if(!latest)return '';
 const f=latest;
 return jump('Eigendom','Mijn clubs',crest(w.teams[f.h]||byId[f.h])+'<span>'+esc(name(f.h))+'</span><b>'+f.sc.join(' – ')+'</b><span>'+esc(name(f.a))+'</span>'+crest(w.teams[f.a]||byId[f.a]),'followResult22');
}

// A savings target is an annotation on the private account. Only bank entries
// move cash. Share targets follow the quote for the remaining percentage.
function savingGoal10(a){
 const g=a.goal10,q=modWorldDeals;
 if(!g||!['club','stake','cash'].includes(g.kind))return null;
 if(g.kind==='stake'){
  if(!/^c\d+$/.test(g.id)||!Number.isInteger(g.pct)||g.pct<1||g.pct>100)return null;
  const t=w.teams[g.id];
  if(!t)return {title:'Voormalige club',why:'De club is opgeheven. Kies een ander spaardoel.'};
  const v=q.ownerValue21(w,t),qty=g.pct-v.held,title=g.pct+'% van '+t.name;
  if(qty<=0)return {title,why:'Je bezit inmiddels '+v.held+'% van deze club.',action:jump('Eigendom','Mijn clubs','Mijn clubs')};
  if(qty>v.max||g.pct>50&&w.owner21.active&&w.owner21.active!==t.id)return {title,why:'Dit belang is nu niet beschikbaar.'};
  return {title,target:q.shareQuote22(w,t,qty).ask,why:'Richtprijs voor '+qty+'% extra. De waarde kan veranderen.',action:btn('save10:show','Bekijk bod','tiny')};
 }
 if(g.kind==='club'){
  if(w.owner21?.active)return {title:'Eigen club',why:'Je hebt al zeggenschap over een club.',action:jump('Eigendom','Mijn clubs','Mijn clubs')};
  const cost=q.openingOwner21(w,me().country).cost;
  const extra=Number.isSafeInteger(g.extra)&&g.extra>0&&Number.isSafeInteger((cost+g.extra)*1000)?g.extra:0;
  return {title:'Eigen club',target:cost+extra,why:extra?cash(cost)+' voor de oprichting en '+cash(extra)+' in de clubkas voor spelers en andere kosten.':'Alleen de oprichting. Voor spelers en vaste lasten is dan nog niets gereserveerd.',action:jump('Eigendom','Oprichten','Begroting')};
 }
 if(!Number.isSafeInteger(g.euros)||g.euros<1)return null;
 return {title:'Eigen bedrag',target:g.euros/1000,why:'Dit geld blijft vrij beschikbaar.'};
}
function savingsCard10(a){
 const g=savingGoal10(a);
 const edit=btn('save10:edit',g?'Aanpassen':'Spaardoel kiezen','tiny');
 if(!g)return '<div class="savePrompt10">'+edit+'<span>Volg de inleg voor een eigen club, een aandelenbelang of een zelfgekozen bedrag.</span></div>';
 const gap=g.target?Math.max(0,Math.round((g.target-a.cash)*1000)/1000):0;
 const pct=g.target?Math.min(100,100*a.cash/g.target):0;
 const progress=pct>=100?'100%':!pct?'0%':pct<.1?'&lt; 0,1%':Math.min(99.9,pct).toLocaleString('nl-NL',{maximumFractionDigits:1})+'%';
 return '<section class="saveCard10"><div class="privateHead10"><span>SPAARDOEL</span><strong>'+esc(g.title)+'</strong></div>'+
  (g.target?'<div class="privateTotal10"><b>'+(gap?'Nog '+cash(gap):'Doelbedrag beschikbaar')+'</b><small>'+progress+'</small></div><div class="saveTrack10" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Gespaard"><i style="width:'+pct+'%"></i></div><small>'+cash(a.cash)+' op de bank · doel '+cash(g.target)+'</small>':'')+
  '<p>'+esc(g.why)+'</p><div class="actions">'+edit+(g.action||'')+'</div></section>';
}
function salaryCard10(a){
 const c=a.contract,t=c&&w.teams[c.club],q=modWorldDeals;
 const pay=t?q.receivedSalary10(w,t):0;
 const entries=a.entries.filter(x=>x[0]===w.year&&x[5]&&x[3]>0);
 const total=entries.reduce((s,x)=>s+x[3],0);
 const salary=entries.filter(x=>x[2]==='Salaris').reduce((s,x)=>s+x[3],0);
 const due=Object.values(w.teams).reduce((s,team)=>s+(team.unpaid22||[]).reduce((sum,x)=>sum+(x.user?x.amount:0),0),0);
 const next=t&&q.nextSalary10(w,c);
 const context=next?'Gepland voor '+dateLabel(w,next.day):t?'Geen termijn meer gepland dit seizoen':'Geen lopend clubcontract';
 return '<div class="payCard10"><div class="privateHead10"><span>TRAINER · S'+w.year+'</span><strong>'+cash(total)+' ontvangen</strong></div>'+
 '<div class="privateSplit10"><div><small>Vast salaris</small><b>'+cash(salary)+'</b></div><div><small>Overige beloning</small><b>'+cash(total-salary)+'</b></div></div>'+
 (due?'<p class="unpaid10" role="status">'+cash(due)+' nog te ontvangen. Dit telt pas mee bij betaling.</p>':'')+
 (next?line15(context,cash(next.amount),t.name?'Salaristermijn · '+esc(t.name):'Salaristermijn','go15:Trainer:Contract'):'<p>'+esc(context)+'</p>')+
 '<details><summary>Contract en ontvangst</summary>'+(t?line15(teamHC21(c.club),cash(c.pay),'Afgesproken per seizoen')+modUiLicensing.scale11(c.pay)+line15('Salaris van deze club',cash(pay),'Gestort in seizoen '+w.year+' inclusief betaalde achterstanden'):'')+
 quiet('De club betaalt wekelijks. Een seizoen telt 52 loonweken op de verkorte spelkalender. Betaling hangt af van de clubkas. De bedragen erboven omvatten je trainersinkomsten bij alle clubs dit seizoen.')+
 (t?jump('Trainer','Contract','Mijn contract'):jump('Trainer','Vacatures','Vacatures'))+'</details></div>';
}
async function savingsAction10(key){
 const a=w.private21,d=$('#sheet');
 if(!a||w.custom)return true;
 const cost=modWorldDeals.openingOwner21(w,me().country).cost;
 if(key==='edit'){
  const own=w.owner21?.active;
  const view=a.goal10||{};
  modal('Privéspaardoel',quiet('Je spaardoel volgt het saldo van je privérekening. Je zet geen geld vast.')+
   (own?'':'<div class="saveEditor10"><h3>Eigen club · '+cash(cost)+'</h3>'+label('Extra startgeld voor de club (× € 1.000)','<input type="number" inputmode="numeric" id="extra10" min="0" step="1" value="'+(Number.isSafeInteger(view.extra)?view.extra:0)+'">')+quiet('Denk aan vijf spelers, salarissen en onderhoud.')+btn('save10:club','Doel voor oprichting opslaan','primary')+'</div>')+
   '<div class="saveEditor10">'+label('Zelfgekozen bedrag in euro’s','<input type="number" inputmode="numeric" id="euros10" min="1" step="1" placeholder="Bedrag" value="'+(Number.isSafeInteger(view.euros)?view.euros:'')+'">')+btn('save10:cash','Bedrag opslaan')+'</div>'+
   quiet('Kies voor een aandelenbelang op de markt een club en percentage. Tik daar op ‘Als spaardoel’.')+
   '<div class="actions">'+btn('save10:market','Aandelenmarkt','tiny')+(a.goal10?btn('save10:clear','Doel wissen','tiny'):'')+'</div>');
  return true;
 }
 if(key==='market'){d.close();go15('Eigendom','Aandelen');return true}
 if(key==='show'){
  const g=a.goal10,t=w.teams[g?.id];
  if(!t||g.kind!=='stake'||!savingGoal10(a)?.target)return true;
  ownerSelected21=t.id;ownerCountry21=t.country;go15('Eigendom','Aandelen');
  const field=$('#ownQty21');
  if(field&&ownerSelected21===t.id){
   field.value=g.pct-modWorldDeals.ownerValue21(w,t).held;
   field.dispatchEvent(new Event('input'));
   field.closest('.stakeControls22')?.scrollIntoView({block:'center'});
  }
  return true
 }
 if(key==='budget'){
  const n=Number($('#ownCapital21')?.value);
  if(!Number.isSafeInteger(n*1000)||!Number.isSafeInteger(n)||n<cost){toast('Vul een hele inleg vanaf '+cash(cost)+' in.');return true}
  a.goal10={kind:'club',extra:n-cost};await saveWorld(w);
  toast('Spaardoel bewaard · '+cash(n));return true
 }
 const input=key==='cash'?$('#euros10'):key==='club'?$('#extra10'):$('#ownQty21');
 const n=Number(input?.value);
 if(key!=='clear'&&(!input?.value.trim()||!Number.isSafeInteger(n)||key==='cash'&&Math.round(n/1000*1000)!==n||n<(key==='club'?0:1)||key==='club'&&!Number.isSafeInteger((n+cost)*1000))){
  if(input){input.setCustomValidity('Kies een geldig heel bedrag.');input.reportValidity();input.oninput=()=>input.setCustomValidity('')}
  return true
 }
 if(key==='stake'){
  const t=w.teams[ownerSelected21];
  if(!t)return true;
  const v=modWorldDeals.ownerValue21(w,t);
  if(n>v.max||n+v.held>50&&w.owner21.active&&w.owner21.active!==t.id)return true;
  a.goal10={kind:key,id:t.id,pct:v.held+n};
 }else if(!d.open)return true;
 else if(key==='club')a.goal10={kind:key,extra:n};
 else if(key==='cash')a.goal10={kind:key,euros:n};
 else if(key==='clear')delete a.goal10;
 else return true;
 if(d.open)d.close();
 await saveWorld(w);
 if(key==='stake')go15('Trainer','Vermogen');
 else render();
 toast(key==='clear'?'Spaardoel gewist':'Spaardoel bewaard');return true;
}

function register11(){
 const x=modUiLicensing;
 const all=w.decisions11||[],estates=w.estates22||[];
 const related=x.affected(w);
 const scope=(id,country,title,year)=>(!location20||country===location20)&&(!pick20||pick20===year)&&
  (level20!=='volg'||related(id))&&matchName20(title||name(id));
 const chart=all.filter(q=>scope(q.id,q.country,q.name,q.year));
 const settled=estates.filter(q=>scope(q.id,q.country||w.teams[q.id]?.country||w.defunct22?.[q.id]?.country,q.name,q.year));
 const closed=filter20==='Faillissement';
 const rows=x.ordered11(closed?settled:chart.filter(q=>{
  if(filter20==='Sportief')return ['points','drop','refuse','bankrupt'].includes(q.action)||q.points;
  if(filter20==='Uitgaven')return ['ban','limit'].includes(q.action);
  return true;
 }));
 const years=[...new Set([w.year,...all.map(q=>q.year),...estates.map(x=>x.year)])].sort((a,b)=>b-a);
 const filters=[['level20','Volgen',[['','Alle clubs'],['volg','Mijn clubs']],level20],
  ['location20','Land',[['','Alle landen'],...Object.keys(w.strength).map(s=>[s,s])],location20],
  ['year20','Seizoen',[['0','Alle seizoenen'],...years.map(y=>[String(y),'Seizoen '+y])],String(pick20)]];
 const active=[level20==='volg'?'Mijn clubs':'',location20,pick20?'Seizoen '+pick20:'',query20].filter(Boolean).join(' · ');
 const summary='<section class="book11"><div class="kicker11">Licentieregister</div><h2>Financieel toezicht</h2>'+
 stats15(['Besluiten',chart.length],['Degradaties',chart.filter(q=>q.action==='drop').length],['Failliet',settled.length])+
 '<details class="filterBox11"><summary>'+ico('search')+' '+esc(active||'Zoek of filter clubs')+'</summary><div class="filters11">'+filters.map(([id,label,opts,v])=>'<select aria-label="'+label+'" id="'+id+'">'+options(opts,v)+'</select>').join('')+'</div>'+
 search20()+'</details>'+tabs15('filter20',[['','Alles'],['Uitgaven','Uitgaven'],['Sportief','Sportief'],['Faillissement','Boedels']],filter20)+'</section>';
 const results=rows.length?slice20(rows,q=>closed?x.estate11(q):x.record11(w,q)):
  quiet(all.length||estates.length?'Geen besluiten voor deze keuze.':'De bond heeft nog geen besluiten gepubliceerd. Eventuele maatregelen en herstelbesluiten verschijnen hier.');
 return summary+'<section class="reg11 results11">'+results+'</section>';
}
let proposal11=null;
async function toezichtAction11(key,id){
 const d=$('#sheet'),t=w.teams[id];
 if(['register','land','history'].includes(key)){
  d.close();go15('Wereld','Toezicht');
  if(key==='register'&&id==='mine')level20='volg';
  if(key==='land')location20=id;
  if(key==='history')query20=name(id);
  render();return true;
 }
 if(!t||w.custom){toast('Er is geen actueel rapport voor deze club.');return true}
 if(key==='club'){
  modal('Clubrapport',modUiLicensing.clubReport11(w,t));
  return true;
 }
 if(key==='issue'||key==='subscribe'){
  const offer=modWorldDeals.issue11(w,t);
  if(!offer){toast('Er staat geen uitgifte meer open.');return true}
  const signature=JSON.stringify([id,w.year,w.day,offer]);
  if(key==='issue'){
   proposal11=signature;
   modal('Nieuwe aandelen', '<section class="reg11 issue11"><h3>'+esc(t.name)+'</h3>'+
    line15('Je belang',offer.held+'% → '+offer.pct+'%')+line15('Waarde vóór inleg',cash(offer.value))+
    line15('Opbrengst voor de club',cash(offer.cost))+
    line15('Persoonlijke bank',offer.affordable?cash(w.private21.cash)+' → '+cash(w.private21.cash-offer.cost):cash(w.private21.cash))+
    quiet('De club geeft nieuwe aandelen uit. Je inleg gaat naar de clubkas en bestaande aandeelhouders verwateren. Achterstallig loon krijgt voorrang. Je belang kan waardeloos worden en staat één seizoen vast.')+
    (offer.cost<offer.gap?quiet('Na deze inleg blijft naar schatting '+cash(offer.gap-offer.cost)+' ongedekt.'):'')+
    '<div class="moves11">'+(offer.affordable?btn('toezicht11:subscribe:'+t.id,'Inleg van '+cash(offer.cost)+' bevestigen','primary'):quiet('Onvoldoende vrij persoonlijk vermogen.'))+btn('close','Terug')+'</div></section>');
   return true;
  }
  if(!d.open||!$('#sheet .issue11')||proposal11!==signature){toast('Controleer eerst de actuele voorwaarden.');return true}
  proposal11=null;
  if(!modWorldDeals.issue11(w,t,signature)){toast('De inschrijving is niet uitgevoerd.');return true}
  d.close();await saveWorld(w);render();modal('Aandelen uitgegeven',quiet(t.name+' heeft '+cash(offer.cost)+' ontvangen. Je bezit nu '+offer.pct+'%.')+btn('toezicht11:club:'+t.id,'Actueel rapport','primary'));return true;
 }
 if(!['quote','sign'].includes(key)||!modWorldFinance.human9(w,t)||t.insolvent22)return true;
 if(key==='sign'&&(!proposal11||!d.open||!$('#sheet .agreements11')))return true;
 const offer=modWorldLicence.agree11(w,t);
 if(!offer.ok){toast(offer.reason||'Op dit moment is geen regeling mogelijk.');return true}
 const signature=JSON.stringify([w.id,id,w.year,w.day,offer]);
 if(key==='quote'){
  proposal11=signature;
  modal('Betalingsregeling',modUiLicensing.agreement11(t,offer));
  return true;
 }
 if(signature!==proposal11){
  proposal11=signature;
  modal('Nieuw aanbod','<p>De bedragen zijn gewijzigd. Controleer het voorstel opnieuw.</p>'+modUiLicensing.agreement11(t,offer));
  return true;
 }
 proposal11=null;
 const accepted=modWorldLicence.agree11(w,t,true);
 if(!accepted.ok){toast(accepted.reason);return true}
 d.close();
 await saveWorld(w);render();
 modal('Regeling afgesloten','<p>'+esc(t.name)+' heeft '+cash(accepted.amount)+' geleend. De eerste aflossing van '+cash(accepted.due)+' volgt aan het einde van seizoen '+accepted.year+'.</p>'+
  btn('toezicht11:club:'+esc(id),'Bijgewerkt rapport','primary'));
 return true;
}

// The same crest is used in the editor, the club directory and by the canvas.
function emblem22(f,kit=''){
 const primary=/^#[0-9a-f]{6}$/i.test(f.colour)?f.colour:'#136d62',accent=/^#[0-9a-f]{6}$/i.test(f.trim)?f.trim:'#ffdc95';
 const shirt=kit==='uit'&&/^#[0-9a-f]{6}$/i.test(f.away)?f.away:primary;
 const ink=kit==='uit'&&/^#[0-9a-f]{6}$/i.test(f.awayTrim42)?f.awayTrim42:kit==='uit'?primary:accent;
 const design=kit==='uit'&&f.awayPattern42?f.awayPattern42:f.pattern;
 const shape=kit?'M25 10Q40 26 55 10L64 13 79 32 67 43 61 36 61 74H19V36L13 43 1 32 16 13Z':
  f.shape==='Rond'?'M40 3a37 37 0 1 0 .01 0Z':f.shape==='Ruit'?'M40 2L76 40 40 78 4 40Z':'M8 8Q40 4 72 8V36Q70 63 40 77Q10 63 8 36Z';
 const icon=({Ster:'M40 30L45 40 57 41 48 49 50 61 40 55 30 61 32 49 23 41 35 40Z',Ruit:'M40 29L54 46 40 63 26 46Z',Bal:'M40 31A15 15 0 1 0 40.1 31ZM40 38L49 44 45 53H35L31 44Z',Kroon:'M23 36L33 44 40 31 47 44 57 36 52 55H28ZM29 58H51V61H29Z'})[f.mark]||'M22 48L52 28 58 39 28 60Z';
 const pattern=({Banen:'M16 0V80M40 0V80M64 0V80',Dwars:'M0 26H80M0 54H80',Diagonaal:'M0 76L80 4',Helften:'M20 0V80'})[design]||'';
 const letters=String(f.short||'FC').replace(/[^\p{L}0-9]/gu,'').toUpperCase().slice(0,5);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80"><defs><clipPath id="b"><path d="'+shape+'"/></clipPath></defs><path fill="'+shirt+'" d="'+shape+'" stroke="#f8ffff" stroke-width="3"/><g clip-path="url(#b)"><path d="'+pattern+'" stroke="'+ink+'" stroke-width="'+(design==='Helften'?40:12)+'" opacity="'+(kit?.85:.32)+'"/><path d="'+shape+'" fill="none" stroke="'+ink+'" stroke-width="6"/>'+
 (kit?'<circle cx="50" cy="27" r="5" fill="'+primary+'" stroke="'+accent+'" stroke-width="2"/>':'<g transform="'+(f.shape==='Ruit'?'translate(9 11) scale(.77)':'translate(0 0)')+'"><rect x="14" y="13" width="52" height="16" rx="4" fill="'+primary+'"/><text x="40" y="26" text-anchor="middle" fill="'+accent+'" font-family="sans-serif" font-weight="900" font-size="'+(letters.length>4?11:14)+'">'+letters+'</text><path d="'+icon+'" fill-rule="evenodd" stroke="'+primary+'" stroke-width="1" fill="'+accent+'"/></g>')+'</g></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
function founderData22(){
 const v=k=>$('#own'+k+'21')?.value?.trim()||'';
 return {country:v('Land'),place:v('Place'),name:v('Name'),vision:v('Vision'),colour:v('Colour'),trim:v('Trim'),mark:v('Mark'),capital:Number(v('Capital')),short:v('Short'),away:v('Away'),stadium:v('Stadium'),pattern:v('Pattern'),shape:v('Shape'),awayPattern42:v('AwayPattern'),awayTrim42:v('AwayTrim'),wait42:v('Wait')==='Volgend seizoen'};
}
function preview22(f){
 const im=(k,n)=>'<figure><img alt="" src="'+emblem22(f,k)+'"><figcaption>'+n+'</figcaption></figure>';
 return '<div class="identity22"><div>'+im('','Clublogo')+im('thuis','Thuis')+im('uit','Uit')+'</div><b>'+esc(f.name||'Jouw voetbalclub')+'</b><small>'+esc(f.place||'Vestigingsplaats')+' · '+esc(f.stadium||'Stadion')+'</small><div class="preview22"><span><img src="'+emblem22(f)+'" alt="">'+esc(f.short||'FC')+' <strong>0 – 0</strong></span><span>1 <img src="'+emblem22(f)+'" alt=""> '+esc(f.name||'Clubnaam')+'</span></div></div>';
}
function foundView22(t){
 if(t||w.finished)return panel('Club oprichten',quiet(t?'Je hebt al de zeggenschap over '+esc(t.name)+'.':'Start eerst het volgende seizoen.')+(t?jump('Eigendom','Beleid','Naar je club'):''));
 const field=(k,n,l=32)=>label(n,'<input maxlength="'+l+'" autocomplete="off" id="own'+k+'21">');
 const colour=(k,n,c)=>label(n,'<input type="color" value="'+c+'" id="own'+k+'21">');
 const list=(k,n,a,v)=>label(n,'<select id="own'+k+'21">'+options(a.map(x=>[x,x]),v)+'</select>');
 const {cost,fees}=modWorldDeals.openingOwner21(w,me().country);
 const patterns=['Banen','Dwars','Helften','Diagonaal','Effen'];
 const late=w.day>=modWorldCompetitions.cupDays[0];
 const registration=list('Wait','Eerste inschrijving',late?['Volgend seizoen']:['Zodra mogelijk','Volgend seizoen'],late?'Volgend seizoen':'Zodra mogelijk');
 const designer='<h3>Clublogo</h3><div class="ownGrid21">'+list('Shape','Schild',['Schild','Rond','Ruit'])+list('Mark','Symbool',['Ster','Kroon','Bal','Streep','Ruit'])+'</div>'+
  '<h3>Thuistenue en clubkleuren</h3><div class="kit42">'+colour('Colour','Thuiskleur','#0d5e59')+colour('Trim','Accent','#ffdf94')+list('Pattern','Patroon',patterns,'Banen')+'</div>'+
  '<h3>Uittenue</h3><div class="kit42">'+colour('Away','Uitkleur','#f2f6ec')+colour('AwayTrim','Accent','#0d5e59')+list('AwayPattern','Patroon',patterns,'Diagonaal')+'</div>';

 const plan=w.private21.goal10?.kind==='club'&&savingGoal10(w.private21)?.target;
 return panel('Van trainer naar eigenaar',careerCapital22()+quiet('Je blijft in dezelfde carrière. Je behoudt je loopbaan, contract en beleggingen. Je inleg komt volledig van je privérekening. De club betaalt daarna de oprichtingskosten.'))+panel('Clubidentiteit','<div class="found22" id="found22"><div id="preview22"></div><div class="ownGrid21">'+field('Name','Clubnaam')+field('Short','Afkorting',5)+field('Place','Vestigingsplaats')+list('Land','Land',Object.keys(modWorldCompetitions.initialCo),me().country)+field('Stadium','Stadionnaam')+list('Vision','Clubvisie',['Balans','Jeugd','Resultaat','Herstel'])+'</div>'+designer+'<h3>Opbouw en inschrijving</h3>'+registration+
  quiet(late?'De kalender ligt vast. Je kunt al wel spelers werven en investeren.':'Vanaf vijf inzetbare spelers kun je vóór de eerste bekerdag instromen. Kies volgend seizoen om eerst je club op te bouwen. Je betaalt ook tijdens de opbouw de doorlopende kosten.')+'</div>')+
 panel('Oprichtingsbegroting',line15('Stadion · niveau 1',cash(fees.stadion),'3.000 plaatsen')+line15('Training · niveau 1',cash(fees.training))+line15('Medisch centrum · niveau 1',cash(fees.medisch))+line15('Bondslicentie',cash(fees.bondslicentie),'Direct bij oprichting en jaarlijks op dag 1, ook zonder wedstrijden')+
 line15('Totaal uit de clubkas',cash(cost),'Jeugdopleiding, scouting en commercie beginnen op niveau 0.')+
 label('Jouw inleg in duizenden euro’s','<input type="number" step="1" min="'+cost+'" inputmode="numeric" id="ownCapital21" value="'+(plan||cost)+'">')+
 (plan?quiet('Je spaardoel is ingevuld. Je kunt de inleg aanpassen.'):'' )+'<div id="balance22" aria-live="polite"></div>'+
 quiet('Je begint zonder spelers. Koop, huur of contracteer minstens vijf inzetbare spelers. Dit bedrag bevat nog geen salarissen, tekengeld of transfers. De club betaalt ook onderhoud en een waarnemend trainer.')+
 '<div class="actions">'+ownBtn21('review22','Controleer oprichting',true)+btn('save10:budget','Inleg als spaardoel','tiny')+jump('Trainer','Vermogen','Privérekening')+'</div>');
}
let proposed22;
function bindOwner22(){
 const f=ownPending(w);
 if(modWorldDeals.ownerMatch21(w,f)){
  const conflict=!w.unemployed20&&[f.h,f.a].includes(w.club);
  for(const el of document.querySelectorAll('#app [data-act="cplay"]')){
   el.textContent='Live kijken';
   if(conflict)el.insertAdjacentHTML('afterend','<small>Je clubs spelen tegen elkaar. Alleen kijken of simuleren.</small>');
  }
  for(const el of document.querySelectorAll('#app [data-act="prep"]'))el.remove();
 }
 bindShares22();
 if(!$('#found22'))return;
 const update=()=>{
  const data=founderData22(),{cost,running}=modWorldDeals.openingOwner21(w,data.country),cashNow=w.private21.cash,diff=cashNow-data.capital;
  $('#preview22').innerHTML=preview22(data);
  const valid=Number.isSafeInteger(data.capital)&&data.capital>=cost&&diff>=0;
  $('#balance22').innerHTML='<div class="cash22">'+line15('Privé vóór inleg',cash(cashNow))+line15('Privé na inleg',cash(diff))+line15('Vrij in de clubkas',cash(data.capital-cost))+line15('Vaste lasten tot seizoenseinde',cash(running),'Raming zonder spelers of wedstrijdbaten')+'</div>'+(valid&&data.capital-cost<running?'<p class="warning22">Faillissementsrisico. Zonder inkomsten of extra inleg kom je al vóór spelerskosten '+cash(running+cost-data.capital)+' tekort. Je kunt op eigen risico doorgaan.</p>':'')+(!valid?'<p class="warning22">'+(diff<0?'Je komt '+cash(-diff)+' tekort.':'Kies een hele inleg vanaf '+cash(cost)+'.')+'</p>':'');
  $('#app [data-act="own21:review22"]').disabled=!valid;
 };
 $('#found22').oninput=update;$('#ownCapital21').oninput=update;update();
}
function rosterPanel22(t){
 const ok=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const status=t.pending22?(t.founded21?.wait42===w.year?'Vrijwillig opbouwjaar':w.registered42===w.year||w.day>=modWorldCompetitions.cupDays[0]?'Volgend seizoen inschrijven':'In voorbereiding'):divName(t.division);
 return panel('Mijn club','<div class="ownerTop22">'+crest(t)+'<div><small>'+esc(status)+'</small><h3>'+esc(t.name)+'</h3><span>'+esc(t.founded21?.stadium||t.country)+'</span></div></div>'+
 risk22(t)+stats15(['Inzetbaar',ok+' / '+t.roster.length],['Clubkas',amount15(t.cash)],['Bondslicentie',t.licenceYear9===w.year?'Betaald':'Open'])+
 (t.pending22?'<progress max="5" value="'+Math.min(ok,5)+'"></progress>'+quiet((ok<5?'Nog '+quantity(5-ok,'inzetbare speler')+' nodig. ':'Voldoende spelers voor inschrijving. ')+(modWorldRecruitment.mandate14(w,t)&&t.boss20?.id!=='me'?'Jij beslist over elk spelerscontract. ':t.boss20?.caretaker21?'De interim-trainer sluit geen contracten. Werf zelf spelers. ':'')+(t.founded21?.wait42===w.year?'Je hebt deze jaargang voor de opbouw gereserveerd. De inschrijving opent weer bij de volgende voorbereiding.':w.registered42===w.year||w.day>=18?'De kalender ligt vast. De inschrijving opent weer bij de volgende voorbereiding.':'Inschrijfcontrole op '+dateLabel(w,17)+', na de reacties van die dag. Een open bod telt nog niet mee. Stadion, training en medisch centrum moeten minimaal niveau 1 zijn.')):'')+
 '<div class="actions">'+jump('Eigendom','Spelers','Selectie samenstellen','primary')+jump('Eigendom','Staf','Trainer')+jump('Eigendom','Wedstrijden','Wedstrijden')+'</div>');
}
let deskFilter22='free',deskPage22=0,search22='';
// An owner's club can differ from their employer. The estimate belongs to
// the club's own coach. A summer estimate is never today's availability.
function registrationPlan43(w,t){
 if(w.custom||t.insolvent22)return '';
 const R=modWorldRecruitment;
 const plan=R.registration43(w,t),estimate=modWorldCompetitions.registrationBudget43(w,t);
 const avg=group=>group.length?(group.reduce((sum,p)=>sum+modCorePlayers.overall(p),0)/group.length).toLocaleString('nl-NL',{maximumFractionDigits:1}):'–';
 const unit=(name,n)=>'<div><small>'+esc(name)+'</small><strong>'+esc(String(n))+'</strong></div>';
 const names=group=>group.map(p=>p.name).join(', ');
 const status=plan.missing?'Nog '+plan.missing+' nodig':!plan.venue?'Voorziening ontbreekt':plan.available===5?'Geen reserve':'Minimaal vijf';
 const note=plan.missing?'Bekijk aflopende contracten en terugkeerders. Een open bod telt pas mee na ondertekening.':
  plan.available===5?'Eén uitvaller brengt de inschrijving in gevaar.':plan.available===6?'Eén wissel beschikbaar.':'Ook met twee uitvallers blijven er minimaal vijf spelers over.';
 const row=(name,a,b)=>'<div class="pair43"><span>'+esc(name)+'</span><b>'+cash(a)+'</b><b>'+cash(b)+'</b></div>';
 const a=estimate?.entered,b=estimate?.absent;
 const budget=estimate?'<details class="entryCash43"><summary>Met en zonder deelname</summary>'+
  '<p>'+(estimate.later?'Jaarbedragen bij dezelfde divisie en tarieven. Vergelijk alleen de vaste exploitatie. De nieuwe loting, loonbijdrage, sponsordeals en kaartverkoop staan nog niet vast.':
  'Raming bij dezelfde contracten en overige deelnemers. Zonder inschrijving vervallen ook de gewone sponsors en thuisduels. De licentiekosten en lopende lonen blijven verschuldigd.')+'</p>'+
  '<div class="pair43"><span>S'+estimate.year+'</span><strong>Met</strong><strong>Zonder</strong></div>'+
  row('Rechten',a.rights,b.rights)+row('Verhuur',a.venue42,b.venue42)+
  row('Exploitatie na steun',-a.operating,-b.operating)+row('Onderhoud',-a.maintenance,-b.maintenance)+
  row('Staf',-a.staff,-b.staff)+row('Licentie nog te betalen',-a.licence,-b.licence)+
  (estimate.later?row('Vast saldo vóór lonen',a.net,b.net):
   row('Bijdrage loon',a.wageAid42,b.wageAid42)+row('Sponsoring',a.sponsor,b.sponsor)+row('Thuisduels netto',a.gate,b.gate)+
   row('Resterend spelersloon',-a.payroll,-b.payroll)+row('Verwacht saldo aan het eind van het seizoen',a.closing,b.closing))+
  '<p>Verschil bij deelname <b>'+cash(estimate.difference)+'</b>. '+
  (a.relief42?'In de exploitatie is '+cash(a.relief42)+' aan bondsdiensten verrekend. ':'')+
  (estimate.later?'Zie het jaarplan voor de getekende lonen en termijnen.':'Voor het saldo aan het eind van het seizoen tellen ook je huidige saldo, de trainer, rente en bestaande afspraken mee. Het aantal thuisduels volgt de huidige kalender. ')+
  'Een extra contract moet je nog betalen. Deze vergelijking garandeert geen toelating of inkomsten.</p></details>':'';
 const future=plan.year===w.year?R.registration43(w,t,1):null;
 const next=future&&future.available<7?'<p class="entryWarning43">S'+future.year+' · '+future.available+' verwacht na de zomer. '+(future.departures.length?'Niet meegerekend · '+esc(names(future.departures))+'.':'')+'</p>':'';
 const owner=w.owner21?.active===t.id&&(w.unemployed20||t.id!==w.club);
 const action=owner?'office42:':'go15:';
 return '<section class="entry43"><details><summary><span>Inschrijving · S'+plan.year+' · dag 17</span><strong>'+plan.available+' inzetbaar · '+status+'</strong></summary>'+
  '<p>'+note+' De bond telt na de reacties op dag 17. Ook een stadion, trainingsveld en medische zorg zijn vereist.</p>'+
  modUiLicensing.deadline44(w,t)+'<div class="figures43">'+unit('Nu in eigendom',plan.owned.length)+unit('Op inschrijfdatum',plan.players.length)+unit('Uitval verwacht',plan.unavailable.length)+'</div>'+
  '<h4>Verwachte sterkte</h4><div class="figures43">'+unit('Basis',plan.missing?'Onvolledig':avg(plan.five))+unit('Eerste wissels',avg(plan.bench.slice(0,2)))+unit('Overige bank',avg(plan.bench.slice(2)))+'</div>'+
  '<p>Gemiddelde rating per groep. De trainer gebruikt bekende kwaliteiten en de herstelverwachting. Een optie kan de bezetting nog veranderen.</p>'+
  '<div class="players43">'+plan.rows.map(({p,eligible,reason})=>'<div><span>'+esc(p.name)+'<small>'+esc(reason)+'</small></span><b>'+
   (eligible?(plan.five.includes(p)?'Basis':plan.bench.indexOf(p)<2?'Wissel':'Bank'):'Buiten raming')+'</b></div>').join('')+'</div>'+
  next+budget+modUiTransferTerms.groupOffers44(w,t)+'<div class="actions">'+btn(action+'Selectie:Contracten','Contracten')+btn(action+'Transfers:Markt','Spelers zoeken')+btn(action+'Geld:Overzicht','Jaarplan')+'</div></details></section>';
}
function coverage42(w,t){
 const recruitment=modWorldRecruitment;
 const current=recruitment.squad42(w,t),next=recruitment.squad42(w,t,1);
 const end=recruitment.squad42(w,t,'window');
 const retained=new Set(next.players.map(p=>p.id));
 const holes=current.five.filter(p=>!retained.has(p.id));
 const row=(label,s)=>'<article class="plan42"><b>'+label+'</b><small>'+s.available+' inzetbaar · '+s.bench.length+' op de bank'+
  (s.missing?' · '+s.missing+' tekort':'')+'</small><ol>'+s.five.map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ol>'+
  (s.bench.length?'<small>Bank · '+esc(s.bench.map(x=>x.name).join(' · '))+'</small>':'')+'</article>';
 const players=t.roster.map(p=>({p,plan:recruitment.minutes42(w,t,p,p.mood17?.role,'now')})).sort((a,b)=>b.plan.minutes-a.plan.minutes);
 const games=players[0]?.plan.games||0;
 return registrationPlan43(w,t)+'<details class="cover42"><summary>Basis, bank en verwachte minuten</summary>'+
  (holes.length>=2?'<p class="plRisk">'+holes.length+' basisplaatsen komen tegelijk vrij zonder nieuwe afspraken. '+esc(holes.map(x=>x.name).join(', '))+'.</p>':'')+
  '<div class="stages42">'+row('Vandaag',current)+row('Na de transferperiode',end)+row('Volgende zomer',next)+'</div>'+
  quiet('De trainer raamt de volgorde met de huidige kwaliteiten. Alleen getekende transfers en verplichte overnames tellen mee.')+
  (games?'<h3>Speeltijd over '+quantity(games,'duel','duels')+'</h3>'+players.map(({p,plan})=>
   '<div class="minute42"><span>'+esc(p.name)+'<small>'+esc(modWorldDeals.roles17[p.mood17?.role]||'Geen afspraak')+' · '+(plan.credibility>=.8?'haalbaar':plan.credibility>=.55?'onzeker':'weinig ruimte')+'</small></span><b>'+
   Math.round(plan.minutes)+'′ · '+Math.round(100*plan.share)+'%</b></div>').join('')+
   quiet('Elk volledig duel verdeelt 450 minuten. Bij minder dan vijf inzetbare spelers vervalt de speeltijd. De schatting per speler is afgerond.'):
   quiet('Er staan geen duels vast. Een plek in de selectie garandeert geen speeltijd.'))+'</details>';
}
function ownerPlan14(t){
 if(w.owner21?.active!==t.id||(!w.unemployed20&&t.id===w.club))return '';
 const d=modWorldRecruitment.depth12(w,t),policy=t.policy21||{};
 const roster=t.roster.filter(p=>p.contract>0&&!Number.isInteger(p.coverSlot)&&p.loan?.owner!==t.id);
 const available=roster.filter(p=>modWorldEmergency.playable(w,t,p)).length;
 const agreed=modWorldMarket.commitments14(w,t);
 const own=roster.filter(p=>!p.loan&&!modWorldMarket.agreement14(w,p)),ending=own.filter(p=>p.contract===1);
 const borrowed=roster.filter(p=>p.loan),lent=modWorldLoans.onLoan22(w,t);
 const carried=modWorldRecruitment.squad42(w,t,1).players.length;
 const group=modWorldCareer.academy14.list(w,t);
 const next=w.finished||!w.custom&&w.day>=164;
 const risk=w.finished?null:modWorldRecruitment.exposure14(w,t,d);
 const fmt=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:1,minimumFractionDigits:1});
 const note=(s,warn=false)=>'<small class="sqNote'+(warn?' sqAlert':'')+'">'+esc(s)+'</small>';
 const fact=(title,text)=>'<span><small>'+esc(title)+'</small><b>'+esc(text)+'</b></span>';
 const row=(title,value,names='')=>'<div class="ownLine14"><span>'+esc(title)+'</span><b>'+esc(value)+'</b>'+(names?note(names):'')+'</div>';
 const list=(title,players)=>row(title,players.length,players.map(p=>p.name+(p.loan?.end42?' ('+dateLabel(w,p.loan.end42)+')':p.loan?.option!=null?' (koopoptie)':'')).join(' · '));
 const place=available<5?'Vandaag komt de club '+(available===4?'één speler':(5-available)+' spelers')+' tekort voor een geldig vijftal.':
  available===5?'Vandaag is er geen wissel beschikbaar.':available===6?'Vandaag is er één wissel beschikbaar.':'';
 const budget=policy.transfer==null?null:policy.transfer-(t.flows?.signings||0)-agreed.fees;
 const limit=modWorldLicence.banned(t,w.year)?'Er geldt een transferverbod.':d.wageRoom<=0?'Er is naar verwachting geen geld voor extra loon.':
  (d.spendable44??t.cash)<=0?'De club heeft geen ruimte voor directe betalingen.':budget!=null&&budget<=0?'Het transferbudget is opgebruikt.':'';
 const period=next?'Verwacht inzetbaar bij de volgende inschrijving':w.day<17?'Verwacht inzetbaar bij de inschrijving':'Verwachte bezetting na mogelijk vertrek';
 const pressure=risk?.margin>0?' De trainer ziet weinig ruimte voor extra uitval.':'';
 const reviews=(Array.isArray(t.reviews14)?t.reviews14:[]).filter(r=>r&&[r.year,r.day,r.target,r.n,r.available].every(Number.isFinite)&&
   (r.year<w.year||r.year===w.year&&r.day<=w.day)&&r.action&&r.coach).slice(0,5);
 const log=reviews.map(r=>'<article>'+note('Seizoen '+r.year+' · dag '+r.day+' · '+r.coach)+'<b>'+esc(r.action)+'</b>'+
   note(r.available+' van '+r.n+(r.day>=164?' naar schatting inzetbaar in de voorbereiding':' inzetbaar bij beoordeling')+' · raming '+fmt(r.target))+'</article>').join('');
 return '<section class="sqRoom ownPlan14"><div class="sqLead"><h2>Planning · '+esc(t.boss20?.name||'Interim-trainer')+'</h2>'+
  '<div class="sqFacts">'+fact('Inzetbaar',available+' / '+roster.length)+fact('Staframing',fmt(d.target))+fact('Doorlopend',carried)+'</div>'+
  (place?note(place,true):'')+coverage42(w,t)+
  note('De staf schat de benodigde selectie voor '+(next?'volgend':'dit')+' seizoen op '+fmt(d.target)+' spelers.'+pressure)+
  (limit?note(limit,true):'')+
  '<details class="sqExpand"><summary>Contracten en financiële ruimte</summary><div class="ownGrid14"><div>'+
  (risk?row(period,fmt(risk.expected),'Schatting van de trainer. Herstel en mogelijk vertrek wegen mee. De uitkomst kan afwijken.'):'')+
  row('Vastgelegd voor volgend seizoen',carried,'Inclusief afgesproken transfers en spelers die na verhuur terugkeren. Verlengingen en koopopties kunnen dit veranderen.')+
  list('Aflopende eigen contracten',ending)+list('Einde huur bij deze club',borrowed)+list('Terug na verhuur',lent)+
  list('Jeugd zonder profcontract',group)+'</div><div>'+
  row('Huidig spelersloon per week',cash(d.payroll-agreed.weekly))+
  (agreed.weekly?row('Toegezegd aan aanwinsten per week',cash(agreed.weekly)):'')+
  row(d.wageRoom<0?'Boven geschatte loonruimte per week':'Geschatte loonruimte per week',cash(Math.abs(d.wageRoom)))+
  (policy.cap==null?'':row('Jaarlijks loonplafond',amount15(policy.cap)))+
  (budget==null?'':row(budget<0?'Boven transferbudget':'Resterend transferbudget',amount15(Math.abs(budget))))+
  note('Ook de clubkas en het financiële toezicht bepalen of een versterking haalbaar is.')+'</div></div></details>'+
  (log?'<details class="sqExpand ownLog14"><summary>Afwegingen van de trainer · '+reviews.length+'</summary>'+log+'</details>':'')+
  '</div></section>';
}
function marketOwner22(t){
 const q=modWorldDeals,offers=t.id===w.club&&!w.unemployed20?w.offers:t.offers22||[];
 const desk=q.office42(w,t),bn=(a,n,cl='tiny')=>btn('desk22:'+a,n,cl);
 const mode=deskFilter22,active=mode==='team',tabs=[['free','Vrij'],['buy','Koop'],['loan','Huur'],['team','Selectie']];
 const filter='<div class="actions desk22">'+tabs.map(([k,n])=>bn('filter:'+k,n+(k==='team'?' · '+t.roster.length:''),mode===k?'primary':'tiny')).join('')+'</div>';
 const loansClosed=mode==='loan'&&(!windowOpen(w)||!modWorldLoans.hasLoanFixtures14(w,t));
 const catalogue=loansClosed?[]:active?t.roster.map(p=>({p,owner:t.id})):mode==='free'?w.free.map(p=>({p,owner:'free'})):modWorldRecruitment.withViews14(desk,()=>
  Object.values(w.teams).filter(x=>x!==t&&x.roster.length&&!x.insolvent22&&!q.linked21(w,t.id,x.id)).flatMap(x=>
   x.roster.filter(p=>modWorldRecruitment.known42(desk,t,p,x)&&!modWorldMarket.agreement14(w,p)&&(mode==='loan'?loanTerms(desk,x.id,p.id,1,false):modWorldMarket.preOpen42(desk,p)||q.sellerOpen11(desk,x,p,t))).map(p=>({p,owner:x.id}))));
 const list=catalogue.map(x=>({...x,profile:active?x.p.profile:modWorldRecruitment.observation42(desk,t,x.p).profile}))
  .filter(({p,profile,owner})=>(p.name+' '+profile+' '+name(owner)).toLowerCase().includes(search22.toLowerCase())).map(x=>({...x,est:modWorldMarket.guess20(desk,x.p,'rating')}));
 if(!active)list.sort((a,b)=>Math.abs(a.est[2]-quality(t))-Math.abs(b.est[2]-quality(t))||a.p.age-b.p.age);
 deskPage22=Math.min(deskPage22,Math.max(0,Math.ceil(list.length/12)-1));
 const logs=t.id===w.club&&!w.unemployed20?w.bidLog:t.bidLog22;
 const pct=modWorldFinance.budgetForecast(w,t);
 return panel('Spelers · '+t.name,stats15(['Clubkas',amount15(t.cash)],['Jaarloon',amount15(pct.payroll)],['Spelers',t.roster.length])+
  ownerPlan14(t)+futureDeals14(t)+loansPanel27(t)+history27(t)+(active?'<details open><summary>Selectie van de trainer</summary>'+squad14.owner(w,t)+'</details>':'')+
  (offers.length?'<h3>Biedingen</h3>'+offers.map(o=>line15(esc(o.name),o.owner==='free'?'Transfervrij':cash(o.ask??o.bid),
   (o.state==='counter'?'Tegenbod · reageren t/m '+dateLabel(w,o.expires):(o.wait20?o.wait20+' · ':'')+'Reactie rond '+dateLabel(w,o.due)+' · bod geldig t/m '+dateLabel(w,o.expires))+
   (modWorldMarket.deferred14(w,o.owner)?'<br>'+pendingTerms14(o):'')+
   '<br>'+cash(o.personal17??o.week17)+' per week · '+cash(o.signing||0)+' tekengeld')+modUiTransferTerms.counterPlan42(desk,t,o)+'<div class="actions">'+(o.state==='counter'?bn('yes:'+o.id,'Accepteren')+(o.personal17&&!o.payReply29||!o.personal17&&!o.revised&&o.ask-o.bid>1?bn('edit:'+o.id,'Tegenvoorstel'):''):'')+bn('no:'+o.id,'Intrekken')+'</div>').join(''):'')+
  (logs?.length?'<details><summary>Recente onderhandelingen</summary>'+logs.slice(0,10).map(o=>line15(esc(o.name),esc(o.state),esc(o.reason17||''))).join('')+'</details>':'')+
  '<div class="actions">'+marketStep14()+jump('Eigendom','Beleid','Clubbeleid')+'</div>')+
  panel('Transfermarkt',marketClock14()+filter+(loansClosed?quiet(!windowOpen(w)?nextWindow14():'Er zijn dit seizoen geen wedstrijden meer voor een nieuwe huurling. Bestaande koopopties blijven geldig.'):
  '<div class="deskSearch22"><input id="search22" placeholder="Speler, profiel of club" value="'+esc(search22)+'">'+bn('search','Zoek')+'</div>'+
  (list.slice(deskPage22*12,deskPage22*12+12).map(({p,owner,est,profile})=>{
   const range=est[0]===est[1]?est[0]:est[0]+'–'+est[1];
   const agreement=modWorldMarket.agreement14(w,p);
   const s=w.teams[owner],terms=active?null:mode==='loan'?loanTerms(desk,owner,p.id,1,false):q.proposal(desk,t,p,s,3);
   const fee=active?'Salaris':mode==='loan'?terms?cash(terms.fee):'Geen huur':s?'Waarde '+cash(q.feeEstimate(modWorldRecruitment.report9(desk,t,p),owner)):cash(terms?.fee||0)+' tekengeld';
   return line15(esc(p.name)+' · '+range,active?cash(wage(p))+'/wk':fee,esc(profile)+' · '+p.age+' jr · '+esc(s?.name||'Transfervrij')+(active?agreement?' · Vertrekt '+moveDate42(w,agreement)+' naar '+esc(name(agreement.to)):p.loan?.end42?' · terug op '+dateLabel(w,p.loan.end42):' · '+p.contract+' seizoen(en)':mode==='loan'?(terms?.end42?' · korte huur tot '+dateLabel(desk,terms.end42):''):modWorldMarket.preOpen42(desk,p)?' · voorcontract mogelijk':(modWorldMarket.deferred14(w,owner)?' · Vanaf '+dateLabel(w,164):'')+(terms?.willing?' · '+cash(terms.weekly)+'/wk':' · twijfelt')),active?p.loan||agreement?'':'desk22:release:'+p.id:'desk22:open:'+owner+','+p.id);
  }).join('')||quiet('Geen spelers gevonden.'))+
  '<div class="actions">'+(deskPage22?bn('prev','Vorige'):'')+'<small>'+quantity(list.length,'speler')+' · '+(deskPage22+1)+' / '+Math.max(1,Math.ceil(list.length/12))+'</small>'+(list.length>(deskPage22+1)*12?bn('next','Volgende'):'')+'</div>'));
}
async function ownerMarketAction22(key,ref){
 const t=w.teams[w.owner21?.active],d=$('#sheet'),q=modWorldDeals;
 if(!t)return true;
 if(key==='filter'){deskFilter22=ref;deskPage22=0;search22=''}
 if(key==='next')deskPage22++;if(key==='prev')deskPage22=Math.max(0,deskPage22-1);
 if(key==='search'){deskPage22=0;search22=$('#search22').value.trim()}
 let msg='';
 if(['release','advertise','withdraw','lend'].includes(key)){
  const [id,buyer]=ref.split(','),p=t.roster.find(x=>x.id===id);
  if(!p||p.loan||w.finished||modWorldMarket.agreement14(w,p)){toast('Speler niet beschikbaar.');return true}
  const playing=t.id===w.club&&!w.unemployed20,listed=p.available20===w.year,ready=q.canRelease11(w,t,p);
  if(key==='release'){
   const loans=windowOpen(w)&&ready&&modWorldLoans.canLend29(w,t,p);
   const sale=playing?btn('listplayer:'+id,'Vraagprijs beheren'):listed?btn('desk22:withdraw:'+id,'Van de lijst halen'):ready?btn('desk22:advertise:'+id,'Verkoop toestaan','primary'):'';
   modal(p.name,line15('Weekloon',cash(wage(p)),esc(t.name))+marketClock14()+futureOffer14(t.id,true)+
    (ready?line15('Marktwaarde',cash(modCorePlayers.value(p)),saleTerms14(t.id,p.id))+(!playing?quiet('Je mag biedingen ontvangen en houdt zelf het laatste woord. Een geldige vertrekclausule blijft bindend.'):''):quiet('De club kan deze speler nog niet afstaan. '+saleTerms14(t.id,p.id)))+
    sale+(loans?'<h3>Verhuren</h3>'+loanControls.replace('voor jouw club','voor de huurclub')+
     modUiTransferTerms.loanChoice42(w,p,true)+
     label('Huurclub','<select id="borrower11"></select>')+modUiTransferTerms.inputs27()+btn('desk22:lend:'+id,'Verhuur bevestigen')+foreignLoanButton44(t,p):'')+btn('close','Sluiten'));
   if(loans){
    const select=$('#borrower11'),mode=$('#saleoption'),share=$('#loanshare');
    const update=()=>{
     const clubs=q.ownerDesk22(w,t,b=>modWorldLoans.loanDestinations(b,id,+share.value,mode.value!=='no'))||[];
     const chosen=select.value;
     select.innerHTML=options(clubs.map(x=>[x.t.id,x.t.name+' · plaats '+x.place]),chosen);
     const deal=clubs.find(x=>x.t.id===select.value)||clubs[0];if(deal)select.value=deal.t.id;
     modUiTransferTerms.bind27(w,t,deal?.t,p,+share.value,mode.value!=='no',1,d.querySelector('[data-act^="desk22:lend:"]'),false,deal);
     if(!deal)$('#loanpreview').textContent='Geen passende huurclub beschikbaar.';
    };
    select.onchange=mode.onchange=share.onchange=update;update();
   }return true
  }
  if(key==='lend'){
   const club=$('#borrower11')?.value;
   if(!club||!q.ownerDesk22(w,t,b=>modWorldLoans.lend(b,id,club,+$('#loanshare').value,$('#saleoption').value!=='no',modUiTransferTerms.read27()))){toast('De huur is niet meer mogelijk.');return true}
   msg='Verhuur bevestigd'
  }else if(!playing&&key==='withdraw'){
   delete p.available20;msg='Van de lijst gehaald'
  }else if(!playing&&ready&&key==='advertise'){
   p.available20=w.year;msg='Verkoop toegestaan'
  }else{toast(saleTerms14(t.id,p.id));return true}
  if(d.open)d.close();
  await saveWorld(w)
 }
 if(key==='edit'||key==='edited'){
  const o=(t.id===w.club&&!w.unemployed20?w.offers:t.offers22||[]).find(x=>x.id===ref&&x.state==='counter');
  if(!o)return true;
  if(key==='edit'){
   modal('Tegenvoorstel voor '+o.name,'<p>Jouw aanbod '+cash(o.personal17?o.week17:o.bid)+' · gevraagd '+cash(o.personal17||o.ask)+'</p>'+
    label(o.personal17?'Nieuw weekloon (€)':'Nieuw bod (€)','<input id="edit29" type="number" min="1" inputmode="numeric" step="'+(o.personal17?1:1000)+'">')+
    '<div id="contractPlan42"></div>'+btn('desk22:edited:'+ref,'Versturen','primary'));
   const input=$('#edit29');
   input.oninput=()=>{
    const value=input.valueAsNumber/1000;
    $('#contractPlan42').innerHTML=modUiTransferTerms.counterPlan42(q.office42(w,t),t,o,o.personal17?{weekly:value}:{price:value});
   };
   return true;
  }
  const desk=q.office42(w,t),amount=$('#edit29').valueAsNumber/1000;
  if(!confirmReply42(desk,o,o.personal17?o.ask:amount,o.personal17?amount:o.week17))return true;
  const ok=q.ownerDesk22(w,t,b=>{
   if(o.personal17)return modWorldMarket.improve29(b,ref,$('#edit29').valueAsNumber);
   const done=modWorldMarket.revisedBid(b,ref,$('#edit29').valueAsNumber/1000);
   if(done&&o.due===w.day)modWorldMarket.settleOffers(b);
   return done;
  });
  if(!ok){toast('Controleer bedrag, deadline en budget.');return true}
  d.close();msg=o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':o.state==='done'?'Voorstel beoordeeld':'Tegenvoorstel verstuurd');
  await saveWorld(w)
 }
 if(['yes','no','open','send','loan'].includes(key)){
  const [owner,id]=ref.split(','),s=w.teams[owner],p=(s?.roster||w.free).find(p=>p.id===id);
  if(w.finished){toast('Rond het seizoen eerst af.');return true}
  if(key==='open'){
   if(!p||q.linked21(w,t.id,owner))return true;
   const desk=q.office42(w,t);
   const loan=deskFilter22==='loan',terms=loan?loanTerms(desk,owner,id,1,false):q.proposal(desk,t,p,s,3);
   const price=loan?terms?.fee:q.feeEstimate(modWorldRecruitment.report9(desk,t,p),owner);
   const consent=terms&&(loan?modWorldLoans.loanPermit11(desk,t,p,terms):modWorldMarket.permitBid11(desk,t,price,terms.fee,terms.weekly));
   const running=desk.offers.find(o=>o.id===id);
   const blocked=modWorldMarket.agreement14(w,p)?'De overstap ligt al vast.':modWorldLicence.banned(t,w.year)?'Er geldt een transferverbod.':!(loan?windowOpen(w):modWorldMarket.canBuy14(w,owner))?nextWindow14():
    running?'Er loopt al een bod tot en met '+dateLabel(w,running.expires)+'.':availablePlaces(w,t)<=0?'Alle selectieplaatsen zijn bezet.':
    (loan?!terms:s&&!q.sellerOpen11(desk,s,p,t))?'De club of de speler wil nu niet meewerken.':'';
   const optional=loan&&p.contract>1&&loanTerms(desk,owner,id,1,true);
   const loanForm=loan?modUiTransferTerms.loanChoice42(desk,p,false,optional)+
    loanControls+modUiTransferTerms.inputs27()+modUiTransferTerms.shortTerm42(desk,t):'';
   const offerForm=loan?'':(s?label('Bod (€)','<input type="number" step="1000" inputmode="numeric" id="amount" min="0" value="'+price*1000+'">')+
     label('Doorverkoopwinst',clauseOptions):'<input id="amount" type="hidden" value="0">')+
     contractControls+modUiTransferTerms.terms17(desk,p,owner)+'<p id="costpreview"></p>'+bidDates14();
   const pre=s&&modWorldMarket.preOpen42(desk,p)&&!modWorldMarket.agreement14(desk,p)?btn('ownerPre42:'+owner+':'+id,'Voorcontract aanbieden','a21-film'):'';
   modal(p.name,pre+line15(esc(modWorldRecruitment.observation42(desk,t,p).profile),p.age+' jaar',esc(s?.name||'Transfervrij'))+line15('Clubkas',cash(t.cash),esc(t.name))+
    (loan?'':modUiTransferTerms.bidClause42(desk,s,t,p))+(blocked?quiet(blocked):loan?loanForm:futureOffer14(owner)+offerForm)+
    '<div class="actions">'+(!blocked?btn('desk22:'+(loan?'loan':'send')+':'+ref,loan?'Huren':'Bod doen','primary'):'')+btn('close','Sluiten')+'</div>');
   if(blocked)return true;
   if(loan){
    const share=$('#loanshare'),mode=$('#buyoption');
    const update=()=>{
     const quote=loanTerms(desk,owner,id,+share.value,mode.value!=='no');
     modUiTransferTerms.bind27(desk,s,t,p,+share.value,mode.value!=='no',2,d.querySelector('[data-act^="desk22:loan:"]'),!quote,quote);
    };
    share.onchange=mode.onchange=update;update();
   }else showCost(d,desk,owner,p);
   return true
  }
  let restriction='';
  const desk=q.office42(w,t),pending=desk.offers.find(x=>x.id===ref);
  if(key==='loan'&&!confirmLoan42(desk,owner,id))return true;
  if(key==='yes'&&pending&&!confirmReply42(desk,pending))return true;
  if(key==='send'&&!confirmOffer42(desk,p,owner,+$('#amount').value/1000,+$('#deallength').value,+$('#role17').value,+$('#weekly17').value/1000,modUiTransferTerms.flags20()))return true;
  const ok=q.ownerDesk22(w,t,b=>{
   if(key==='no'){const item=b.offers.find(o=>o.id===ref);if(!item)return false;
    modWorldMarket.logBid(b,item,'Ingetrokken');b.offers=b.offers.filter(o=>o.id!==ref);return true}
   if(key==='yes'){
    const o=b.offers.find(x=>x.id===ref);
    if(o)restriction=modWorldMarket.permitBid11(b,t,o.ask,o.signing,o.personal17??o.week17,false,false,o.flags?.split?Math.floor(o.ask/2):0).reason;
    return acceptCounter(b,ref)
   }
   if(!p||q.linked21(w,t.id,owner))return false;
   if(key==='loan')return borrow(b,owner,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27());
   const price=Number($('#amount').value)/1000,years=+$('#deallength').value,weekly=Number($('#weekly17').value)/1000;
   const flags={...modUiTransferTerms.flags20(),...modUiTransferTerms.request14(d)};
   const ok=offer(b,owner,id,price,years,owner==='free'?0:Number(d.querySelector('#resale')?.value||0),+$('#role17').value,weekly,flags);
   const o=b.offers.find(x=>x.id===id);
   if(ok&&o.due===b.day){
    modWorldMarket.settleOffers(b);msg=o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':o.state==='counter'?'Tegenbod ontvangen':t.roster.includes(p)?'Contract getekend':'Voorstel beoordeeld');
   }
   return ok;
  });
  if(!ok){toast(restriction||'Geen akkoord. Controleer het budget, de selectieruimte en lopende biedingen.');return true}
  if(d.open)d.close();
  msg=msg||({no:'Bod ingetrokken',yes:'Tegenbod aanvaard',loan:'Huurcontract ondertekend',send:'Bod uitgebracht'})[key];
  await saveWorld(w);
 }
 render();if(msg)toast(msg);return true;
}
function annualPrivate22(a){
 const period=new Map(),num=x=>Math.round(x*1000)/1000;
 const calendar=year=>year===w.year?w:{year,aug16:year===w.lastAug16};
 for(const [year,day,title,change,bal,club] of a.entries.slice().reverse()){
  if(!period.has(year))period.set(year,{months:{},revenue:0,out:0,back:0,start:num(bal-change),end:0});
  const item=period.get(year),month=Math.max(1,Math.ceil(12*modWorldDeals.portion11(calendar(year),day)-1e-8));
  const bucket=change<0?'out':club||title.startsWith('Dividend')?'revenue':'back';
  item[bucket]+=Math.abs(change);item.end=bal;
  const m=item.months[month]??={revenue:0,out:0,back:0};m[bucket]+=Math.abs(change);
 }
 const cycle=(year,m)=>{
  const cal=calendar(year);
  const last=n=>{
   let day=Math.max(0,Math.floor(end16(cal)*n/12)-2);
   while(day<end16(cal)&&modWorldDeals.portion11(cal,day+1)<=n/12+1e-8)day++;
   return day;
  };
  return 'Loonmaand '+m+' · '+dateLabel(cal,+m===1?0:last(+m-1)+1)+' – '+dateLabel(cal,last(+m));
 };
 return panel('Inkomsten en kasstroom',quiet('Alleen geboekte bedragen. Op de verkorte spelkalender verdelen we 52 loonweken over twaalf loonmaanden. Daardoor vallen er vier of vijf betaaldagen in een loonmaand. Maanden zonder boekingen zijn weggelaten.')+
  ([...period].reverse().map(([year,r])=>'<details class="year22" '+(year===w.year?'open':'')+'><summary>Seizoen '+year+' · '+cash(r.end-r.start)+'</summary>'+line15('Beginsaldo',cash(r.start))+line15('Inkomsten',cash(r.revenue),'Salaris, premies en dividend')+line15('Uitgaven en inleg',cash(r.out))+line15('Verkopen en overige ontvangsten',cash(r.back))+line15('Eindsaldo',cash(r.end))+Object.entries(r.months).map(([m,v])=>line15(esc(cycle(year,m)),cash(v.revenue+v.back-v.out),'Inkomsten '+cash(v.revenue)+' · uit '+cash(v.out)+' · overig '+cash(v.back))).join('')+'</details>').join('')||quiet('Je hebt nog geen betalingen ontvangen.')));
}

// The planner works on projections only. The only write operation is the
// separately confirmed first professional contract in action().
const planning14=(()=>{
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const mean=a=>a.length?sum(a)/a.length:null;
 const fmt=(n,d=1)=>n==null?'—':Number(n).toLocaleString('nl-NL',{maximumFractionDigits:d,minimumFractionDigits:d});
 const nfmt=n=>fmt(n,0);
 const pay=p=>modCorePlayers.wage(p)*(p.loan?.share??1);
 const players=a=>a.map(p=>esc(p.name)).join(' · ');
 const options14=(id,title,choices,key)=>'<label>'+esc(title)+'<select id="'+id+'">'+options(choices,key)+'</select></label>';
 const number14=(name,v,hint='')=>'<div><strong>'+esc(v)+'</strong><span>'+esc(name)+'</span>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</div>';
 const totals=(...items)=>'<div class="plStats">'+items.join('')+'</div>';
 const row=(name,text)=>'<div class="plLine"><span>'+esc(name)+'</span><b>'+esc(text)+'</b></div>';
 const warn=(n)=>n<5?'Geen geldig vijftal · '+(5-n)+' te weinig':n<7?(n-5)+' van 2 wissels mogelijk':n===7?'Twee wissels, geen extra opvang':(n-7)+' extra na twee wissels';
 const useful=(w,t)=>t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const calendar=(w,t)=>w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&[f.h,f.a].includes(t.id)).sort((a,b)=>a.day-b.day);
 // A future transfer is a projection here. Only the seller has a real
 // registration. Do not copy a scout target's internal injury dates or log.
 function estimate14(w,p,weekly,contract,terms20=null){
  return {id:p.id,name:p.name,age:p.age,profile:p.profile,fit:100,contract,terms20,week17:weekly,
   projected14:true,unfit14:p.injuredUntil>w.day,suspended20:p.suspended20,
   ...Object.fromEntries(Object.keys(attributes).map(k=>[k,modWorldMarket.guess20(w,p,k)[2]]))};
 }
 function after14(w,t){
  const deals=modWorldMarket.commitments14(w,t),depart=new Set(deals.outgoing.map(o=>o.id));
  const arrivals=deals.incoming.flatMap(o=>{
   const p=w.teams[o.from]?.roster.find(a=>a.id===o.id);
   return p?[estimate14(w,p,o.weekly,o.years+1,o.options20)]:[];
  });
  return {deals,depart,arrivals,group:t.roster.filter(p=>!depart.has(p.id)).concat(arrivals)};
 }
 function agreements14(w,t){
  const {deals:x,group}=after14(w,t);
  if(!x.incoming.length&&!x.outgoing.length)return '';
  const items=(list,buy)=>list.map(o=>'<div class="plDate"><div><b>'+esc(o.name)+'</b><small>'+esc((buy?'Van ':'Naar ')+name(buy?o.from:o.to))+'</small></div><div><b>'+esc(dateLabel(w,o.start))+'</b><small>'+esc(cash(o.fee))+' bruto</small></div></div>').join('');
  return '<div id="plAgreements">'+panel('Getekende transfers',items(x.incoming,true)+items(x.outgoing,false)+
   row('Selectie bij heropening',t.roster.length+' → '+group.length)+
   (x.incoming.length?row('Gereserveerd incl. tekengeld',cash(x.paid))+row('Nieuw weekloon vanaf aansluiting','+'+cash(x.weekly)):'')+
   (x.outgoing.length?row('Te ontvangen vóór clausules',cash(sum(x.outgoing.map(o=>o.fee)))):'')+
   quiet('Tot de overstap betaalt de huidige club het loon en kan zij de speler opstellen. Een blessure verandert de afspraak niet.'))+'</div>';
 }
 const ability=(w,p)=>modWorldMarket.guess20(w,p,'potential').slice(0,2).join('–');
 const decline=(p)=>p.age>=30&&(p.development?.at(-1)?.after??0)<(p.development?.at(-1)?.before??0);
 const basis=a=>a.length<5?null:mean(a.map(overall).sort((a,b)=>b-a).slice(0,5));
 const parts=(w,t)=>{
  const d=modWorldRecruitment.depth12(w,t);
  const items=[['Veldspelers',5],['Wisselbehoefte',d.needSubs],['Uitval en vermoeidheid',d.cover],['Herstel tussen duels',d.rest],['Risico op uitval',d.contingencies],['Personeelsverloop',d.future]];
  const detail=items.map(([k,x])=>row(k,fmt(x,2))).join('');
  return '<details><summary>Hoe schat de staf de behoefte?</summary>'+detail+row('Totale raming',fmt(d.target,2))+
   '<p>De raming gebruikt het programma, de belastbaarheid en de voorkeuren van de trainer. Onderdelen zijn afgerond en kunnen veranderen. Een bod of blessure in de toekomst staat nooit vast.</p>'+
   row('Risicobereidheid',nfmt(100*d.plan.risk)+'/100')+row('Voorkeur voor rotatie',nfmt(100*d.plan.rotation)+'/100')+row('Jeugdgerichtheid',nfmt(100*d.plan.youth)+'/100')+row('Geschatte extra loonruimte per week',cash(d.wageRoom))+'</details>'
 };
 function alert(w){
  const t=w.teams[w.club],n=useful(w,t).length;
  const count=modWorldCareer.academy14.list(w,t).length;
  const before=w.day<17||w.day===17&&w.prepared!==17;
  const risk=n<5||before&&n<7;
  const timing=before?'De bond controleert de club op '+dateLabel(w,17)+'. Minimaal 5 inzetbare spelers nodig. '+(n<5?(w.day<=15?'Bied op tijd of bekijk je jeugdspelers. ':w.day===16?'Vraag vandaag antwoord of beoordeel je eigen jeugd. ':''):'Ook daarna mogen nieuwe spelers meedoen. '):'';

  if(!risk&&!(count&&w.day<=26))return '';
  return '<div class="plAlert"><div><b>'+esc(risk?warn(n):'Nieuwe jeugdlichting')+'</b><small>'+esc((risk?timing:'')+(count?count+' jeugdcontract'+(count===1?'':'en')+' te beoordelen.':'Bekijk je opties op de markt.'))+'</small></div>'+(risk?jump('Selectie','Planning','Planning ›'):jump('Scout','Jeugd','Jeugd ›'))+'</div>';
 }
 function academy(w,t){
  const group=modWorldCareer.academy14.list(w,t);
  const hint=t.absent9?.includes('academy')?'Je hebt nog geen jeugdopleiding.':w.academy14?'Je staf bekijkt de eerste lichting op dag 1.':'Eigen spelers kunnen ook buiten de transferperiode tekenen. Tot die tijd kunnen andere clubs hen benaderen tijdens de transferperiode.';
  return panel('Jeugdopleiding · '+group.length,'<p>'+esc(hint)+'</p>'+group.map(p=>'<div class="plAcademy"><div><b>'+esc(p.name)+'</b><small>'+p.age+' jaar · '+overall(p)+' nu · indicatie '+ability(w,p)+'</small></div>'+btn('academy14:inspect:'+esc(p.id),'Bekijk','tiny')+'</div>').join('')+btn('go15:Scout:Jeugd','Naar jeugdopleiding','primary'))
 }
 function outlook(w,t){
  const {depart,arrivals}=after14(w,t);
  const rows=calendar(w,t).slice(0,6),roster=t.roster.map(p=>{
   const history=(p.med12?.recent||[]).filter(x=>x.minutes>0),mins=sum(history.map(x=>x.minutes));
   // Preserve the difference between observed use and minutes. A player
   // with zero contacts in his appearances has zero measured expenditure.
   const load=mins?sum(history.map(x=>x.effort))*90/mins:null;
   const medical=modWorldTraining.health21.interval14(t,p,w.day);
   return {p,medical,fit:p.fit,load,day:w.day};
  });
  const avg=mean(roster.filter(x=>x.load!=null).map(x=>x.load));
  for(const p of arrivals)roster.push({p,medical:{low:0,estimate:0,high:p.unfit14?Infinity:0},fit:100,load:null,day:164});
  let prev=null;
  const view=rows.map(f=>{
   const pool=[];let early=0,late=0;
   for(const a of roster){
    const p=a.p;
    if(p.projected14?f.day<164:depart.has(p.id)&&f.day>=164)continue;
    // Infer a recovery rate from observable data. No hidden injury rolls.
    const start=Math.max(a.day,w.day+a.medical.estimate);
    const otherwise=modWorldEmergency.playable({...w,day:f.day},t,{...p,injuredUntil:0});
    if(otherwise&&f.day>=w.day+a.medical.low)early++;
    if(otherwise&&f.day>=w.day+a.medical.high)late++;
    const pace=(2.12+.043*p.stamina+.055*modWorldFacilities.upgrades(t,'training')+.076*modWorldFacilities.upgrades(t,'medical'))/(1+Math.max(0,p.age-27)*.015);
    a.fit=Math.min(100,a.fit+Math.max(0,f.day-start)*pace);
    a.day=f.day;
    if(otherwise&&!p.unfit14&&f.day>=w.day+a.medical.estimate)pool.push(a);
   }
   pool.sort((a,b)=>overall(modCorePlayers.effective12({...b.p,fit:b.fit}))-overall(modCorePlayers.effective12({...a.p,fit:a.fit})));
   const ready=pool.filter(x=>x.fit>=90).length,n=pool.length;
   const gap=prev==null?null:f.day-prev;prev=f.day;
   if(n>=5)for(const a of pool.slice(0,5)){
    const cost=a.load??avg??modCorePlayers.kickCost12(.85)*(w.perHalf||20)/5*(1.34-.0066*a.p.stamina);
    a.fit=Math.max(0,a.fit-cost*a.fit/100);
   }
   return '<div class="plDate"><div><b>'+esc(name(f.h===t.id?f.a:f.h))+'</b><small>'+esc(dateLabel(w,f.day))+' · '+esc(fixtureName(f))+(gap==null?'':' · '+gap+' d later')+'</small></div><div><b class="'+(n<5?'danger':'')+'">'+(early===late?n:late+'–'+early)+' inzetbaar</b><small>'+ready+' ≥ 90% fit</small></div></div>';
  }).join('');
  const advice=t.roster.map(p=>[p,modWorldTraining.health21.advice(w,t,p)]).filter(([p,a])=>!modWorldEmergency.playable(w,t,p)||a.warning||a.rehab||p.fit<90);
  return panel('Volgende wedstrijden',view?view+'<details><summary>Uitgangspunten van de prognose</summary><p>Een bereik geeft het verschil tussen vroege en late terugkeer volgens de medische staf. Voor de fitheid gebruiken we het midden van die periode. Voor latere duels schatten we herstel en verbruik bij inzet van de vijf sterkste beschikbare spelers op dat moment. We gebruiken hun recente belasting of, zonder metingen, een teamgemiddelde of een schatting uit de speeltijd en conditie. 90% is alleen een grens voor dit overzicht. Een nieuwe speler telt pas bij aansluiting mee. We nemen een fitte start aan, behalve bij een zichtbare blessure. Dan telt hij alleen in de bovengrens mee omdat zijn hersteltijd onbekend is. Nieuwe oproepen, uitval en wissels kunnen de prognose veranderen.</p></details>':quiet('Nog geen volgende wedstrijd bekend.'))+
   panel('Medische aandacht',advice.length?advice.map(([p,a])=>'<button class="plFocus" data-act="player:'+t.roster.indexOf(p)+':Fitheid"><b>'+esc(p.name)+' · '+nfmt(p.fit)+'%</b><small>'+esc(p.suspended20>w.day?'Geschorst':awayOnDuty(w,p)?'Interlandreis':!a.cleared?a.estimate:a.warning||'Nog niet volledig hersteld')+'</small></button>').join(''):quiet('Geen actuele aandachtspunten.'));
 }
 function balance(w,t){
  const pool=useful(w,t),five=pool.slice(0,5),others=pool.slice(5);
  const payroll=modWorldFinance.playerCost11(w,t).weekly;
  const line=(key,a,b,sign='')=>{
   const high=Math.max(1,a??0,b??0);
   const one=(v,which)=>'<span class="plBar '+which+'"><i style="width:'+Math.round(100*(v??0)/high)+'%"></i></span>';
   return '<div class="plScale"><span>'+esc(key)+'</span><b>'+fmt(a)+(a==null?'':sign)+'</b><b>'+fmt(b)+(b==null?'':sign)+'</b>'+
    '<div aria-hidden="true">'+one(a,'plXI')+one(b,'plRes')+'</div></div>';
  };
  const average=(list,k)=>mean(list.map(p=>k==='fit'?p.fit:k==='time'?modCorePlayers.effective12(p).time:modCorePlayers.effective12(p)[k]));
  const measures={power:'Kracht',aim:'Precisie',mass:'Massa',stamina:'Conditie',time:'Bedenktijd',fit:'Fitheid'};
  const values=Object.entries(measures).map(([k,n])=>line(n,average(five,k),average(others,k),k==='time'?' s':k==='fit'?'%':'')).join('');
  const profiles=Array.from(new Set(t.roster.map(p=>p.profile)));
  const coverage=profiles.map(key=>{
   const list=pool.filter(p=>p.profile===key);
   return row(key,list.length===0?'Niemand inzetbaar':list.length===1?list[0].name:list.length+' inzetbaar');
  }).join('');
  const top=t.roster.slice().sort((a,b)=>pay(b)-pay(a)).slice(0,3);
  const per=payroll>0?nfmt(sum(top.map(pay))*100/payroll)+'%':'—';
  const recent=t.roster.filter(p=>p.development?.length);
  const change=recent.map(p=>p.development.at(-1)).map(x=>x.after-x.before);
  const pros=t.roster.filter(p=>p.age<=22&&modWorldMarket.guess20(w,p,'potential')[2]>overall(p));
  return '<details class="plBalance"><summary>Balans tussen basis en bank</summary>'+
   (five.length===5?'<div class="plScale plCaption"><span>Gemiddeld</span><b>Basis</b><b>Bank</b></div>'+values+
    '<small>De eerste vijf inzetbare spelers in je huidige volgorde en alle inzetbare alternatieven. Elk balkenpaar vergelijkt één eigenschap bij de huidige fitheid. Bedenktijd is de bijdrage per speler.</small>':
    quiet('Je kunt nu geen volledig vijftal opstellen.'))+
   '<h3>Beschikbare profielen</h3>'+(coverage||quiet('Je hebt nog geen spelers onder contract.'))+
   row('Aandeel drie hoogste lonen',per)+
   row('Tot en met 22 jaar met ingeschatte groeiruimte',pros.length)+
   (pros.length?'<p>'+players(pros)+'</p>':'')+
   (recent.length?row('Laatste gemeten ontwikkeling',change.filter(n=>n>0).length+' gestegen · '+change.filter(n=>n<0).length+' gedaald'):'')+
   '<small>Een profiel is geen verplichte positie. De loonverdeling telt je eigen deel van gedeelde lonen. Ontwikkeling blijft onzeker.</small></details>';
 }
 function horizon(w,t){
  const {group}=after14(w,t),returned=modWorldLoans.onLoan22(w,t);
  const next=modWorldRecruitment.squad42(w,t,1).players;
  const due=group.filter(p=>!p.loan&&p.contract===1),ends=t.roster.filter(p=>p.loan&&!p.loan.must28),away=group.filter(p=>p.mood17?.state===3||p.mood17?.request==='Transfer'||p.exit20);
  const short=[...ends,...returned].filter(p=>p.loan?.end42);
  const open=w.offers.filter(o=>o.state!=='done'),out=new Set(modWorldIncoming.all28(w).map(x=>x.id)).size;
  // Only public or staff-observable indicators. Never call the retirement draw here.
  const exitRisk=group.filter(p=>!p.loan&&(p.age>=35||p.age>=31&&(decline(p)||p.rel21?.ask==='retire'||p.rel21?.stay===w.year)));
  const info=(title,list)=>list.length?'<h3>'+title+' · '+list.length+'</h3><p>'+players(list)+'</p>':'';
  return panel('Na de transferperiode',row('Zonder verdere deals',quantity(group.length,'speler'))+row('Open biedingen op spelers',open.length)+row('Bod op eigen speler',out?'Ja':'Nee')+
   (open.length||out?quiet('Als alle open biedingen slagen · '+quantity(group.length+open.length-out,'speler')+'. Elke onderhandeling kan mislukken.'):'')+
   info('Vertrekwens of vertrekclausule',away)+
   short.map(p=>row(p.name,(p.loan.owner===t.id?'Terug op ':'Einde huur op ')+dateLabel(w,p.loan.end42))).join('')+
   '<h3>Volgend seizoen</h3>'+row('Doorlopend contract',quantity(next.length,'speler'))+row('Vast weekloon',cash(sum(next.map(wage))))+row('Per volledig seizoen',cash(52*sum(next.map(wage))))+
   info('Contract loopt af',due)+info('Einde inkomende huur',ends.filter(p=>!p.loan.end42))+info('Verhuurd, kan terugkeren',returned.filter(p=>!p.loan.must28&&!p.loan.end42))+info('Oudere spelers met recente terugval',next.filter(decline))+
   info('Loopbaaneinde bespreken',exitRisk)+(exitRisk.length?quiet('Op grond van leeftijd, recente ontwikkeling of een gesprek. Ook iemand met een doorlopend contract kan stoppen.'):'')+
   '<p>Gebaseerd op getekende afspraken en terugkeer na huur. Opties, nieuwe contracten, pensionering, divisiewissels en toekomstige jeugdinstroom blijven onzeker.</p>'+
   '<div class="actions">'+jump('Selectie','Contracten','Naar contracten')+jump('Transfers','Markt','Transfermarkt')+'</div>');
 }
 function scenario(w,t){
  const kids=modWorldCareer.academy14.list(w,t);
  const source=[...modUiMarketFilters.watchedPlayers(w).filter(x=>x.owner!==t.id&&!x.p.loan&&!modWorldMarket.agreement14(w,x.p)),...w.free.map(p=>({p,owner:'free'}))];
  const optionsById=new Map(source.map(x=>[x.p.id,x]));
  for(const p of kids)optionsById.set(p.id,{p,owner:'academie'});
  const pick=[['','Niemand'],...Array.from(optionsById.values()).sort((a,b)=>a.p.name.localeCompare(b.p.name)).map(({p,owner})=>[p.id,p.name+' · '+(owner==='academie'?'Jeugd':owner==='free'?'Vrij':name(owner))])];
  return '<div id="plTest"><p>Probeer een combinatie uit. Je selectie en je kas blijven ongewijzigd.</p>'+
   options14('plType','Scenario',[['absent','Tijdelijk afwezig'],['sell','Verkopen'],['loan','Verhuren'],['end','Volgend seizoen zonder verlenging']],'absent')+
   '<div id="plShareRow" hidden>'+options14('plShare','Loon voor rekening van huurder',[['0.5','50%'],['0.75','75%'],['1','100%']],'0.75')+'</div>'+
   '<details><summary>Spelers kiezen · <span id="plCount">0</span></summary>'+t.roster.map((p,i)=>'<label class="plTick"><input type="checkbox" data-pl-index="'+i+'">'+esc(p.name)+'</label>').join('')+'</details>'+
   options14('plAdd','Versterking uit opleiding, vrije markt of shortlist',pick,'')+
   options14('plMove','Sportief vooruitzicht',[['stay','Huidig niveau'],...(t.division>0?[['up','Promotie']]:[]),...(t.division<4?[['down','Degradatie']]:[]),['euro','Europees groepsprogramma']],'stay')+
   '<div id="plResult" aria-live="polite"></div></div>';
 }
 function calculation(w,t){
  const kind=$('#plType').value,move=$('#plMove').value,newId=$('#plAdd').value,next=kind==='end';
  const share=Number($('#plShare').value);
  $('#plShareRow').hidden=kind!=='loan';
  const matches=calendar(w,t),kids=modWorldCareer.academy14.list(w,t),mine=kids.find(p=>p.id===newId);
  let picked=[];
  for(const el of document.querySelectorAll('[data-pl-index]')){
   const p=t.roster[+el.dataset.plIndex];
   el.disabled=kind!=='absent'&&(!!p.loan||!!modWorldMarket.agreement14(w,p)||next&&p.contract!==1||
    kind==='loan'&&p.contract===1&&(!modWorldMarket.windowOpen(w)||w.day>=modWorldLoans.halfLoanEnd42(w)));
   if(el.disabled)el.checked=false;
   if(el.checked)picked.push(p);
  }
  $('#plCount').textContent=picked.length;
  const extra=mine?{p:mine,owner:'academie'}:modUiMarketFilters.watchedPlayers(w).find(x=>x.p.id===newId)||{owner:'free',p:w.free.find(p=>p.id===newId)};
  const q=extra.p&&!mine?marketQuote(w,extra.owner,extra.p,false):null;
  const additions=extra.p?[mine||estimate14(w,extra.p,q.weekly,3)]:[];
  const clubBuy=extra.p&&!mine&&extra.owner!=='free';
  const deferred=!modWorldMarket.windowOpen(w)&&(clubBuy||picked.length&&['sell','loan'].includes(kind));
  const future=next||deferred;
  const planned=future?after14(w,t).group:t.roster;
  const other=modWorldLoans.onLoan22(w,t);
  // Expiring agreements not selected in this scenario continue at today's
  // salary by assumption, never by a write to the real agreement.
  const baseline=next?[...planned.filter(p=>!p.loan),...other.filter(p=>p.contract>1)]:planned;
  const changed=baseline.filter(p=>!picked.includes(p)).concat(additions);
  const nextCheck=(epoch16({year:w.year+1})-epoch16(w))/86400000+17;
  const canPlay=p=>{
   if(!future)return !p.unfit14&&modWorldEmergency.playable(w,t,p);
   // Next-season availability is a projection. The external player's
   // medical records are not accessible to the hiring club.
   const check=next?nextCheck:164;
   if(p.suspended20>check||w.nationalCamp?.end>=check&&modWorldInternationalDuty.awayOnDuty(w,p))return false;
   if(p.projected14)return !p.unfit14;
   return w.day+modWorldTraining.health21.interval14(t,p,w.day).estimate<=check;
  };
  const fit=changed.filter(canPlay),starting=baseline.filter(canPlay);
  const outNow=additions.length&&!fit.includes(additions[0]);
  const delta=move==='up'?1:move==='down'?-1:0;
  const adjustment=p=>p.terms20?.adjust?modWorldDeals.euros17(wage(p)*(1+delta*.12)):wage(p);
  const paid=kind==='absent'?baseline.concat(additions):changed;
  const retained=kind==='loan'?sum(picked.map(p=>adjustment(p)*(1-share))):0;
  const short=kind==='loan'?picked.filter(p=>p.contract===1):[];
  const restored=sum(short.map(p=>adjustment(p)*share));
  const week=sum(paid.map(p=>adjustment(p)*(next?1:p.loan?.share??1)))+retained+(next?0:sum(other.map(p=>adjustment(p)*(1-p.loan.share))));
  const current=budgetForecast(w,t).weekly;
  const sign=q?.cost||0,proceeds=kind==='sell'?sum(picked.map(value)):kind==='loan'?sum(picked.map(p=>modWorldLoans.loanFee12(w,p,share))):0;
  const bonus=move==='up'?sum(paid.map(p=>p.terms20?.promotion||0)):0;
  const tier=t.division-delta;
  const base=modWorldFinance.marketIncome(w,t,tier,true)-modWorldFinance.marketIncome(w,t,t.division,true);
  const diff=(a,b)=>a+' → '+b;
  const estimated=next?modWorldCompetitions.leagueDays:matches.map(f=>f.day),dates=[...estimated];
  if(move==='euro')for(const d of modWorldCompetitions.euDays.slice(0,3))if((next||d>=w.day)&&!matches.some(f=>!next&&f.type==='euro'&&f.day===d))dates.push(d);
  dates.sort((a,b)=>a-b);
  const tight=dates.filter((d,i)=>i&&d-dates[i-1]<7).length;
  const names=picked.map(p=>p.name);
  const net=x=>(x>.0005?'+':'')+cash(x);
  const structure=fit.filter(p=>p.age<=22).length;
  const wageShare=week>0?100*sum(paid.map(p=>adjustment(p)*(next?1:p.loan?.share??1)).sort((a,b)=>b-a).slice(0,3))/week:0;
  $('#plResult').innerHTML=(names.length?quiet(esc(names.join(' · '))):'')+
   (next?row('Onder contract bij dit scenario',diff(baseline.length,changed.length)):'')+
   (deferred&&!next?row('Nu inzetbaar',quantity(useful(w,t).length,'speler')):'')+
   row(next?'Verwacht inzetbaar bij inschrijving':deferred?'Raming op '+dateLabel(w,164):'Inzetbaar',diff(starting.length,fit.length))+row('Beste vijf · rating',diff(fmt(basis(starting)),fmt(basis(fit))))+
   row('Minuten per speler¹',diff(starting.length>=5?nfmt(450/starting.length):'—',fit.length>=5?nfmt(450/fit.length):'—'))+
   row('Weekloon',cash(week))+(short.length?
    row('Weekloon bij terugkeer',cash(week+restored))+quiet('Terug op '+dateLabel(w,modWorldLoans.halfLoanEnd42(w))+' · '+players(short)):
    row('Loonkosten per jaar · verschil',net(52*(week-current))))+
   row('Verandering in je saldo bij deze overstap',net(proceeds-sign-bonus))+
   (kind==='loan'?quiet('Raming met de gebruikelijke huursom. Meer speelkansen en voldoende loonbesparing kunnen bij een concreet bod leiden tot huur zonder vergoeding.'):'')+
   '<details><summary>Verdeling in dit scenario</summary>'+row('Spelers tot en met 22 jaar',structure)+row('Beschikbare profielen',new Set(fit.map(p=>p.profile)).size)+row('Aandeel drie hoogste lonen',week>0?nfmt(wageShare)+'%':'—')+
   (kind==='loan'?row('Loon dat je blijft betalen',cash(retained)+' per week'):'')+
   '<small>De drie hoogste lonen van de beoogde groep als deel van alle verwachte loonkosten, inclusief het aandeel dat je voor verhuurde spelers blijft betalen.</small></details>'+
   (delta?row('Verandering basisinkomsten',cash(base)):'')+(move==='euro'?row('Tussenpozen korter dan 7 dagen',tight):'')+
   '<p class="plRisk">'+esc(warn(fit.length))+'</p>'+
   (deferred?quiet('Koop en verkoop kun je nu afspreken. De speler stapt pas op '+esc(dateLabel(w,164))+' over. De koper reserveert direct de koopsom en het tekengeld. De verkoper ontvangt de opbrengst bij de overstap. Huur kan alleen binnen de transferperiode.'):'')+
   (future&&planned.some(p=>p.unfit14)?quiet('Een vastgelegde aankoop is geblesseerd. Zolang de hersteldatum onbekend is, telt hij alleen mee voor het loon en het aantal contracten.'):'')+
   (outNow?quiet('De kandidaat is '+(extra.p.injuredUntil>w.day?'geblesseerd':extra.p.suspended20>w.day?'geschorst':'op interlandreis')+'. Het contract telt mee, de speler is buiten de inzetbare groep gelaten.'):'')+
   (q?quiet('Gerichte schatting · '+esc(q.tag||'akkoord onzeker')+'. Rating via scouting.'):mine?quiet(esc(modWorldCareer.academy14.reason(w,t,mine)||'Rekenvoorbeeld met het aangegeven loon. De speler moet nog instemmen.')):'')+
   (next?quiet('Overige aflopende contracten tegen het huidige loon verlengd. Huur eindigt. De raming gebruikt het verwachte herstel bij eigen spelers. Het herstel van een externe geblesseerde blijft onzeker.'):'')+
   (['loan','sell'].includes(kind)&&picked.length?quiet('Bruto indicatie vóór clausules. Verkoop tegen marktwaarde, verhuur tegen de berekende huursom. Voor een echte deal gelden de inschrijfregels.'):'')+
   (move==='euro'?quiet('Alleen de gepubliceerde groepsdata binnen deze kalender. Geen doorrekening van premies of een volgende ronde.'):'')+
   '<small>¹ Bij gelijke verdeling van 450 spelersminuten. In een duel kunnen hoogstens twee reserves invallen.</small>';
 }
 function view(w){
  const t=w.teams[w.club],d=modWorldRecruitment.depth12(w,t),n=useful(w,t).length;
  return '<div class="plView">'+panel('Selectieplanning',totals(number14('Inzetbaar',n+' / '+t.roster.length),number14('Wissels',Math.min(2,Math.max(0,n-5))+' / 2'),number14('Staframing',fmt(d.target)))+
   '<p class="plRisk">'+warn(n)+'</p>'+coverage42(w,t)+parts(w,t)+balance(w,t))+
   agreements14(w,t)+'<div class="plGrid"><div>'+academy(w,t)+outlook(w,t)+'</div><div>'+panel('Wat als…',scenario(w,t))+horizon(w,t)+'</div></div></div>';
 }
 function compare(w){
  const t=w.teams[w.club],rivals=Object.values(w.teams).filter(x=>x!==t&&!x.insolvent22).sort((a,b)=>
   (a.country!==t.country)-(b.country!==t.country)||(a.division!==t.division)-(b.division!==t.division)||a.name.localeCompare(b.name,'nl'));
  const opts=t.roster.map(p=>[p.id,p.name+' · '+overall(p)]);
  const pair=t.roster.length>=2?'<div class="plPair">'+options14('plLeft','Speler 1',opts,opts[0][0])+options14('plRight','Speler 2',opts,(opts[5]||opts[1])[0])+'</div><div id="plDuel"></div>':quiet('Kies twee spelers zodra je minstens twee contracten hebt.');
  return '<div class="plView plGrid"><div>'+panel('Spelers vergelijken',pair)+'</div><div>'+panel('Selecties vergelijken',options14('plRival','Tegenstander',rivals.map(x=>[x.id,x.name+' · '+x.country]),rivals[0]?.id)+'<div id="plClubs"></div>')+'</div></div>';
 }
 function table14(titles,rows){
  return '<table class="plTable"><thead><tr><th scope="col">Kenmerk</th>'+titles.map(n=>'<th scope="col">'+esc(n)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([k,a,b,em])=>'<tr'+(em?' class="plStrong"':'')+'><th scope="row">'+esc(k)+'</th><td>'+esc(a)+'</td><td>'+esc(b)+'</td></tr>').join('')+'</tbody></table>';
 }
 function duel(w,t){
  const pair=[$('#plLeft'),$('#plRight')].map(e=>t.roster.find(p=>p.id===e.value));
  if(!pair.every(Boolean))return;
  const items=pair.map(p=>{
   const e=modCorePlayers.effective12(p),a=modWorldTraining.health21.advice(w,t,p),m=modWorldDeals.relations21.summary(w,t,p),s=modWorldCareer.usage14.summary(w,p,w.year,t.id);
   const injury=p.med12?.injuries||[];
   const last=p.development?.at(-1);
   return {
    'Inzetbaar':modWorldEmergency.playable(w,t,p)?'Ja':'Nee','Fitheid':nfmt(p.fit)+'%','Rating nu':overall(e),'Volledig fit':overall(p),'Kracht nu':fmt(e.power),'Precisie nu':fmt(e.aim),
    'Massa':p.mass,'Conditie':p.stamina,'Bedenktijd':fmt(e.time,2)+' s','Vrij bereik':freeRange(e.speed)+'%',
    'Medisch':a.cleared?a.phrase:a.estimate,'Blessures':injury.length,'Blessuredagen¹':sum(injury.slice(a.cleared?0:1).map(x=>x.days)),
    'Profiel':p.profile,'Leeftijd':p.age,'Ontwikkeling':ability(w,p),'Laatste seizoen':last?last.before+' → '+last.after:'—',
    'Basisplaatsen':s.starts,'Invalbeurten':s.subIn,'Speeltijd':s.available?modCoreMatchStats.minuteText21(s.minutes)+' / '+modCoreMatchStats.minuteText21(s.available)+'′':'—',
    'Goals':squad14.perf(w,t,p).goals??'—','Inzet':m.actual,'Afspraak':m.contract,'Tevreden':nfmt(m.score)+'/100',
    'Waarde':cash(value(p)),'Eigen loonlast per week':cash(pay(p)),'Contract':p.loan?'Huur':quantity(p.contract,'seizoen','seizoenen')
   };
  });
  const skillKeys=[['power','Kracht'],['aim','Precisie'],['mass','Massa'],['stamina','Conditie']];
  const diff=skillKeys.map(([k,label])=>{
   const [a,b]=pair.map(p=>p[k]),delta=a-b;
   return '<div><b style="--pct:'+a+'%" class="'+(delta>0?'wins31':'')+'">'+a+'</b><span>'+label+'</span><b style="--pct:'+b+'%" class="'+(delta<0?'wins31':'')+'">'+b+'</b></div>'
  }).join('');
  $('#plDuel').innerHTML='<div class="diff31"><div><strong>'+esc(pair[0].name)+'</strong><span>100% fit</span><strong>'+esc(pair[1].name)+'</strong></div>'+diff+'</div><details><summary>Fitheid, prestaties en contract</summary>'+table14(pair.map(p=>p.name),Object.keys(items[0]).map(k=>[k,...items.map(x=>x[k]),k==='Rating nu']))+
   '<p>De rating nu gebruikt kracht en precisie bij de actuele fitheid. Massa en conditie blijven gelijk. De bedenktijd is de individuele bijdrage aan de ploeg.</p><small>¹ Som van de afgesloten blessures in dagen. Speelminuten tellen voor officiële clubduels sinds de update.</small>';
 }
 function rivals(w,t){
  const other=w.teams[$('#plRival').value];if(!other)return;
  const data=[t,other].map((club,index)=>{
   const roster=club.roster,est=(p,k)=>modWorldMarket.guess20(w,p,k)[2],list=roster.map(p=>est(p,'rating')).sort((a,b)=>b-a);
   const best=n=>list.length>=n?mean(list.slice(0,n)):null;
   const bench=mean(list.slice(5));
   const dates=calendar(w,club),cluster=dates.filter((g,i)=>i&&g.day-dates[i-1].day<7);
   const cost=sum(roster.map(p=>index?modCorePlayers.scale11(est(p,'rating')):pay(p)))+(index?0:sum(modWorldLoans.onLoan22(w,club).map(p=>wage(p)*(1-p.loan.share))));
   const worth=sum(roster.map(p=>{
    if(!index)return value(p);
    const v=est(p,'rating');
    return value({aim:v,power:v,stamina:v,mass:v,age:p.age,contract:p.contract,potential:est(p,'potential')});
   }));
   return {'Selectie':list.length,'Inzetbaar':index?'Onbekend':useful(w,t).length,'Gemiddelde':fmt(mean(list)),'Beste vijf':fmt(best(5)),'Beste zeven':fmt(best(7)),'Reserves':fmt(bench),'Verschil basis en bank':bench!=null?fmt(best(5)-bench):'—','Extra na 2 wissels':Math.max(0,list.length-7),
    'Gem. leeftijd':fmt(mean(roster.map(p=>p.age))),'Tot 23 jaar':roster.filter(p=>p.age<23).length,'23 t/m 29':roster.filter(p=>p.age>=23&&p.age<30).length,'30 en ouder':roster.filter(p=>p.age>=30).length,
    'Conditie':fmt(mean(roster.map(p=>est(p,'stamina')))),'Jong met groeiruimte':roster.filter(p=>p.age<23&&est(p,'potential')>est(p,'rating')).length,
    'Waarde':cash(worth),'Loon per week':cash(cost),'Komende duels':dates.length,'Minder dan 7 dagen ertussen':cluster.length};
  });
  $('#plClubs').innerHTML=table14([t.name,other.name+' *'],Object.keys(data[0]).map(k=>[k,...data.map(x=>x[k]),k==='Beste vijf']))+
   '<p>* Ratings, conditie en ontwikkeling bij de tegenstander volgen je scouting. Waarde en loonkosten zijn indicatief. De loonraming gebruikt het geschatte spelersniveau. Interne contractafspraken en medische gegevens blijven afgeschermd.</p><small>Reserves zijn alle spelers buiten de sterkste vijf. Een extra reserve verandert de kwaliteit van die vijf alleen als hij een van hen voorbijgaat.</small>';
 }
 function bind(w){
  const t=w.teams[w.club];
  if($('#plTest')){
   $('#plTest').onchange=()=>calculation(w,t);
   calculation(w,t);
  }
  if($('#plRival')){
   $('#plRival').onchange=()=>rivals(w,t);rivals(w,t);
   if($('#plLeft')){
    for(const [a,b] of [['#plLeft','#plRight'],['#plRight','#plLeft']]){
     $(a).onchange=()=>{
      if($(a).value===$(b).value)$(b).value=t.roster.find(p=>p.id!==$(a).value).id;
      duel(w,t);
     }
    }
    duel(w,t);
   }
  }
 }
 return {view,compare,bind,alert};
})();

const {contractOffer,downloadReport,letter,mailbox,moneyDesk,squadTable}=modUiDesk;
const {position}=modWorldPrices;
const {runJob}=modWorldSimulationJobs;

const clauseOptions='<select id="resale"><option value="0">Geen percentage</option><option value="10">10% van de winst</option><option value="20">20% van de winst</option></select>';
const {dragLineup}=modUiDrag;
const {freeRange}=modCorePhysics;
const {trial}=modUiTrial;
const {ground}=modUiGround;
let office='Bestuur';
const {leagueView}=modUiRound;
let roundMode='Stand',round=null;
const {notice,disciplinaryList}=modUiLicensing;
const {banned}=modWorldLicence;
const {tournamentView}=modUiContinental;
const {accounts,worldAccounts}=modUiAccounts;
const {budgetForecast}=modWorldFinance;
const {nationalCentre,archiveView,scoreRecord}=modUiTournamentPanels;
const {buildings}=modWorldFacilities;
const {awayOnDuty}=modWorldInternationalDuty;
const {chooseNationals}=modWorldInternational;
const {nationalSquad}=modUiNationalSquad;
const {fixtureStories}=modWorldSeasonRecord;
const {putOnMarket,saleListings}=modWorldListings;
const {marketQuote,quickNeeds,activeFilters,minimaForm,readMinima,matchesMinima,watchedPlayers}=modUiMarketFilters;
const {fixtureReport}=modUiFixtureReport;
const {clubDossier}=modUiClubDossier;
const {playerDetails,moveDate42,moveText42,preDue42}=modUiPlayerProfile;
const {zone,europeanPlaces,waitingRoom,coefficients}=modUiCompetitionGuide;
const {fixtureStakes}=modWorldStakes;
const {teamSheet}=modUiTeamSheet;
const {contractControls,loanControls,showCost}=modUiTransferTerms;
const {needsScore,feeEstimate}=modWorldDeals;
const {lineupNames,saveLineup,useLineup}=modWorldLineups;
const {vacancies,dismissal}=modWorldJobs;
const {boardReport,investAcademy,objectiveProgress}=modWorldBoard;
const {monthGrid}=modUiMonth;
const {icon}=modUiNavigation;
const {availablePlaces,loanTerms,borrow,buyLoan,loanDestinations,lend,outgoingLoans}=modWorldLoans;
const {acceptInterest,counterInterest}=modWorldIncoming;
const {scheduleTraining,trainingFee}=modWorldTraining;
const {playerComparator,opponentReport}=modUiAnalysis;
const {$,esc,btn,crest,flag,byId,modal,toast,options,metric,newSeed}=modUiShared;
const {ownPending,matchFor,dateLabel,fixtureName,friendlyDateOpen,canPlanFriendly,planFriendly,answerFriendly,commitMatch,recover}=modWorldCareer;
const {standings,ranking,divName,division,slots,euros,table}=modWorldCompetitions;
const {cash}=modUiShared;
const {offer,revisedBid,acceptCounter,renew,renewalTerms,scout,windowOpen,note}=modWorldMarket;
const {W}=modCorePhysics;
const {powerLimit,overall,value,wage,quality,attributes,timeContribution}=modCorePlayers;
const {LEAGUE,nations}=modDataNations;
const {forms,legal,teamForm}=modCoreFormations;
const {saveWorld,download,read}=modWorldStorage;
const {startLive,dispose}=modUiLive;
let internationalFocus='',rankingPage=0,archiveYear=null,archiveClub='';
const {readDetail,matchesDetail,detailedFilters,followNote}=modUiMarketFilters;
let marketDetail={};
let marketMinima={};
let marketNeed='',marketFee='',marketWage='',marketFilter='all',calendarMode='upcoming',selectedDay=null,marketCountry='',marketText='',marketSort='fit',marketPage=0,transferSection='Markt';
let w,tab='Overzicht',nation,div=0,shortcut=null,compTab='Stand',busy=false;
const getW=()=>modWorldDeals.world42(w);
const isOwnerDesk42=()=>getW()!==w;
function switchDesk42(open){
 const base=getW(),owner=base.teams[base.owner21?.active];
 w=open&&owner?modWorldDeals.office42(base,owner):base;
 // A shortlist, scout filter or comparison opened at the other club
 // must never become knowledge at this club.
 places31.clear();trail=[];compare29=[];scout20={};draft29=null;
 marketFilter='all';marketMinima={};marketDetail={};marketText='';marketPage=0;
}
function ownerLinks42(t){
 const b=t.boss20,delegated=talent29.delegated42(w,t);
 const separate=b?.id!=='me';
 const desk=modWorldDeals.office42(w,t);
 const pending=modWorldIncoming.all28(desk).length;
 const school=talent29.list(w,t);
 const drafts=Object.values(w.teams).concat(modWorldAbroad.schools42(w)).flatMap(origin=>talent29.list(w,origin)
  .filter(p=>talent29.invitations44(p.race29).includes(t.id)||p.race29?.offers.some(o=>o.club===t.id)));
 const terms=t.roster.filter(p=>p.contract===1&&!p.loan&&!modWorldMarket.agreement14(w,p));
 const agreements=t.roster.filter(p=>p.mood17?.promise20?.kind);
 const link=(k,page,text,kind='tiny')=>btn('office42:'+k+':'+page,text,kind);
 return panel('Wie beslist?',quiet(separate?
  'Jij beslist over aankopen, verkoop, huur, scouting en contracten. '+b.name+' bepaalt de opstelling, tactiek, wissels, training en dagelijkse begeleiding. Een rolbelofte garandeert geen minuten.':
  'Je bent eigenaar én trainer. Je beheert zelf de spelerscontracten en maakt de sportieve keuzes.')+
  '<div class="actions">'+link('Selectie','Contracten','Spelerscontracten','primary')+link('Scout','Jeugd','Jeugd · '+school.length)+
  link('Transfers','Ontvangen','Biedingen · '+pending)+link('Scout','Zoeken','Scouting')+link('Transfers','Markt','Transfermarkt')+link('Transfers','Huur','Huur')+'</div>'+
  (terms.length?line15('Aflopend dit seizoen',terms.length,esc(terms.map(x=>x.name).join(' · '))):'')+
  drafts.map(p=>line15(esc(p.name),'Jeugd',esc('Besluit '+dateLabel(w,p.race29.due)),'office42:Jeugd:'+p.id)).join('')+
  (separate&&school.length?'<details><summary>Jeugdadvies van '+esc(b.name)+'</summary>'+school.map(p=>{
   const route=modWorldRecruitment.minutes42(desk,t,p),potential=modWorldDeals.potential12(desk,t,p);
   return line15(esc(p.name),esc(modWorldDeals.roles17[route.role]),'Verwachte minuten '+Math.round(route.minutes)+' · geschatte aanleg '+Math.round(potential.estimate),'office42:Jeugd:'+p.id)
  }).join('')+'</details>':'')+
  (agreements.length?'<details><summary>Lopende afspraken · '+agreements.length+'</summary>'+agreements.map(p=>'<b>'+esc(p.name)+'</b>'+agreement21(p,t)).join('')+'</details>':'')+
  (separate&&!b.caretaker21&&!w.finished?'<details'+(delegated?' open':'')+'><summary>Eigen jeugd · '+(delegated?'gedelegeerd aan '+esc(b.name):'jij beslist')+'</summary>'+
   quiet('Alleen eerste profcontracten uit je eigen opleiding. De hoofdtrainer mag die zelfstandig sluiten binnen de financiële kaders. Tot de trainerswissel, het seizoenseinde of jouw intrekking. Een ondertekend contract blijft gelden.')+
   btn('delegate42:'+(delegated?'stop':'allow'),delegated?'Bevoegdheid intrekken':'Eigen jeugdcontracten delegeren')+'</details>':
   quiet('Je beslist ook zelf over elk eerste profcontract.')),'ownerAuthority42');
}
function ownerContracts42(t){
 return panel('Spelerscontracten',quiet('Open een speler om te onderhandelen, een optie te lichten of te verkopen. De trainer kiest zelf wie er speelt.')+
  t.roster.map((p,i)=>{
   const advice=modWorldRecruitment.minutes42(w,t,p,p.mood17?.role);
   const term=p.loan?.end42?'Terug op '+dateLabel(w,p.loan.end42):p.loan?'Gehuurd':p.contract===1?'Loopt af':quantity(p.contract,'seizoen','seizoenen');
   const wish=p.mood17?.departure42;
   return line15(esc(p.name),term,esc(cash(wage(p))+' per week · Contract '+(modWorldDeals.roles17[p.mood17?.role]||'–')+(p.role42?.club===t.id?' via '+p.role42.by:'')+' · Trainer verwacht '+modWorldDeals.roles17[advice.role]+
    (wish&&wish.status!=='closed'?' · Vertrekwens · '+wish.cause:'')+
    (p.terms20?.extend?' · Cluboptie':'')+(advice.credibility<.55?' · Beloofde rol onzeker':'')),'player:'+i+':Beheer');
  }).join('')+'<div class="actions">'+jump('Eigendom','Spelers','Terug naar je club')+'</div>')+coverage42(w,t);
}

const name=id=>w?.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||(typeof id==='string'&&id.startsWith('ext')&&modWorldAbroad.employer42(w,id)?.name)||w?.defunct22?.[id]?.name||byId[id]?.name||id;
const me=()=>w.teams[w.club];
const label=(s,n)=>'<label>'+s+n+'</label>';
const panel=(title,body,cls='')=>'<section class="panel '+cls+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const owned=f=>modWorldDeals.ownerMatch21(w,f)||[f.h,f.a].some(id=>!w.unemployed20&&id===w.club||id===w.coach);
function fixtureRow(f){
 return '<div class="row">'+crest(byId[f.h])+'<div class="grow"><b>'+esc(name(f.h))+' – '+esc(name(f.a))+'</b><small>'+esc(dateLabel(w,f.day))+' · '+esc([modUiRivalry.label(w,f),fixtureName(f)].filter(Boolean).join(' · '))+(f.type==='euro'?' · '+(f.stage<3?'Poule '+String.fromCharCode(65+f.group):f.stage===5?'Finale':'Halve finale'):'')+(f.forfeit14?' · reglementair':'')+(f.postponedFor?' · verplaatst wegens interlands':'')+(f.resolution&&!f.forfeit14?' · '+esc(f.resolution)+(f.winner?' · '+esc(name(f.winner)):''):'')+'</small></div><b>'+(f.sc?f.sc.join('–')+(f.aggregate?' · totaal '+f.aggregate.join('–'):'')+(f.pens?' · '+f.pens.join('–')+' ns':'')+(f.ko&&f.winner?' ✓':''):'–')+'</b>'+(f.sc?btn('report:'+f.id,f.stats?'Cijfers':'Uitslag','tiny'):'')+'</div>';
}
async function openCareer(world,view='Overzicht'){
 places31.clear();migrate16(world);modWorldFacilities.migrate(world);modWorldPrestige.start(world);modWorldDeals.init17(world,true);modWorldDeals.init20(world);modWorldAbroad.migrate42(world);hall32.sync(world);modWorldCoachTalk.migrate(world);w=world;deskFilter22='free';deskPage22=0;search22='';proposed22=null;ownerSelected21='';ownerCountry21='';ownerStaff21='';coachView22={};trail=[];location20=level20=filter20=query20='';page20=pick20=0;scout20={};compare29=[];opponent29='';draft29=null;page15=routes(view)[0]?.[0]||'';tour15=cup15=group15=part15=year15=0;mail15='Alles';sort15=filter15=region15=bid15='';if(!w.custom)modWorldBoard.clubObjective(w);office='Bestuur';roundMode='Stand';round=null;marketFilter='all';marketSort='fit';transferSection='Markt';calendarMode='upcoming';internationalFocus='';rankingPage=0;archiveYear=null;archiveClub=w.club;marketMinima={};marketDetail={};selectedDay=null;marketNeed='';marketWage='';marketFee='';marketPage=0;marketText='';marketCountry='';tab=view;nation=me().country;div=Math.min(3,me().division);compTab='Stand';render();
}
function placementLedger11(nation,tier=null){
 if(!nation||w.custom)return '';
 const places=(w.placements11||[]).filter(q=>q.country===nation&&(tier==null||q.from===tier||q.to===tier));
 const exits=(w.withdrawals22||[]).filter(x=>x.year===w.year&&(tier==null||x.division===tier)&&w.teams[x.club]?.country===nation);
 const dates=[...new Set(places.map(q=>q.year))].sort((a,b)=>b-a);
 const list=year=>places.filter(q=>q.year===year).map(q=>
  '<li><b>'+esc(name(q.id))+'</b><span>'+esc(q.reason)+(q.source&&q.source!==q.id&&w.teams[q.source]?' · '+esc(name(q.source)):'')+'</span></li>').join('');
 const archive=dates.slice(1).map(y=>'<details><summary>Seizoen '+y+'</summary><ul>'+list(y)+'</ul></details>').join('');
 const removed=exits.map(e=>'<li><b>'+esc(name(e.club))+' · dag '+e.day+'</b><span>Uit de competitie. De gespeelde wedstrijden blijven in het archief en tellen niet mee voor deze stand.</span></li>').join('');
 return '<details class="placements11"'+(exits.length?' open':'')+'><summary>Licenties en indeling · '+(exits.length+places.length)+'</summary>'+
  '<p>De stand telt behaalde punten min de aftrek van dit seizoen. Bij aanhoudende wanbetaling volgt na toetsing maximaal zes punten aftrek. In de wachtkamer kan de hogere licentie vervallen. Een financiële degradatie of een faillissement neemt eerst de gewone degradatieplaats in. De kampioen en de winnaar van de play-off behouden hun recht bij een geldige licentie. Extra plaatsen gaan op volgorde van de eindstand naar gerechtigden één niveau lager. Zijn die er niet, dan spelen minder clubs uit en thuis. Inschrijving vereist vijf inzetbare spelers, stadion, trainingsveld en medische zorg vóór dag 18.</p>'+
  (removed?'<ul>'+removed+'</ul>':'')+(dates.length?'<h4>Seizoen '+dates[0]+'</h4><ul>'+list(dates[0])+'</ul>'+archive:'')+'</details>';
}
function formGuide31(rows,fixtures){
 const games=fixtures.filter(f=>f.sc).sort((a,b)=>a.day-b.day);
 if(!games.length)return '';
 return '<details class="guide31"><summary>Vorm per club · laatste vijf</summary><small>Nieuwste rechts · winst, gelijk of verlies</small>'+rows.map(r=>{
  const games5=games.filter(f=>f.h===r.id||f.a===r.id).slice(-5);
  return btn('clubview:'+esc(r.id),crest(byId[r.id])+'<span>'+esc(name(r.id))+'</span>'+games5.map(f=>{
   const i=f.h===r.id?0:1,d=f.sc[i]-f.sc[1-i],key=f.forfeit14?.double||d<0?'V':d>0?'W':'G';
   return '<b class="g'+key+'" aria-label="'+esc(name(f.h)+' '+f.sc.join('–')+' '+name(f.a))+'">'+key+'</b>';
  }).join(''),'formrow31');
 }).join('')+'</details>';
}
function standingsHtml(rows,tier=null){
 const marks=new Map(),club=w.teams[rows[0]?.id],nation=club?.country;
 const hasRelegation=tier<3||tier===3&&nation&&division(w,nation,4).length>=2;
 const K=modWorldCompetitions,rank=tier!=null&&!w.custom?ranking(w).findIndex(x=>x.country===nation):-1;
 let tickets=[];
 if(rank>=0){
  // The cup may be won below the top flight. Before the final tables,
  // always project from division one, not from the table being viewed.
  if(Object.keys(K.initialCo).every(c=>w.pyramid?.[c]))tickets=K.qualifying28(w);
  else{
   const first=tier===0?rows:standings(w,nation,0);
   const field=K.europeanCandidates44(w,nation,first.map(r=>r.id),w.winners?.[nation]);
   tickets=K.tickets(field.order,rank,field.cup);
  }
 }
 const legend={title:'Kampioen',up:'Direct omhoog',play:'Promotieplay-off',drop:'Degradatieplay-off',down:'Direct omlaag',cl:'Champions League',el:'Europa League',co:'Conference League'};
 const body=rows.map((r,i)=>{
  const cs=[];
  if(tier!=null&&!w.custom){
   if(!i){cs.push('title');if(tier>0)cs.push('up')}
   if(i===1&&tier>0)cs.push('play');
   if(hasRelegation&&i===6)cs.push('drop');
   if(hasRelegation&&i===7)cs.push('down');
   const e=tickets.findIndex(ids=>ids.includes(r.id));if(e>=0)cs.push(['cl','el','co'][e]);
  }
  for(const key of cs)marks.set(key,legend[key]);
  const own=r.id===w.owner21?.active||!w.unemployed20&&r.id===w.club;
  const desc=cs.map(k=>legend[k]).join(' · ');
  return '<tr class="'+(own?'my22':'')+'"><td aria-label="'+(i+1)+' '+esc(desc)+'"><span class="rank22">'+cs.map(k=>'<i class="pos22 '+k+'"></i>').join('')+(i+1)+'</span></td><td>'+btn('clubview:'+esc(r.id),crest(byId[r.id])+'<span>'+esc(name(r.id))+'</span>'+(r.decided21?' ✓':''),'tableclub')+'</td><td>'+r.gp+'</td><td>'+r.gf+'–'+r.ga+'</td><td><strong>'+r.pts+'</strong>'+(r.deduction?'<small class="loss11" aria-label="Puntenaftrek '+r.deduction+'">−'+r.deduction+'</small>':'')+'</td></tr>';
 }).join('');
 return '<table class="stand22"><thead><tr><th>#</th><th>Club</th><th>G</th><th>V–T</th><th>Pt</th></tr></thead><tbody>'+body+'</tbody></table><div class="legend22">'+[...marks].map(([key,title])=>'<span><i class="pos22 '+key+'"></i>'+title+'</span>').join('')+'</div>'+
 (rows.some(r=>r.shared21!=null)?quiet('Volledig gelijkstaande clubs staan voorlopig in deze volgorde.'):'')+
 (tier!=null&&!w.custom?rows.filter(r=>r.deduction).map(r=>'<button class="deduct11" data-act="toezicht11:club:'+r.id+'"><span>'+esc(name(r.id))+' · '+(r.pts+r.deduction)+' − '+r.deduction+' = '+String(r.pts).replace('-', '−')+' pt</span><strong>Besluit ›</strong></button>').join('')+placementLedger11(nation,tier):'');
}
function break15(){return 7+Math.max(161,...w.fixtures.filter(f=>!['intl','friendly'].includes(f.type)).map(f=>f.day))}
function matchCard21(f,pending,derby){
 const club=id=>w.teams[id]||byId[id];
 const h=club(f.h),a=club(f.a);
 const league=!w.custom&&f.type==='league'&&h&&a&&h.division===a.division&&h.country===a.country&&h.division<4;
 const rows=league?standings(w,h.country,h.division):[];
 const team=id=>{
  const t=club(id),i=rows.findIndex(r=>r.id===id),r=rows[i];
  const info=r?.gp?'<span class="league21">'+(r.shared21!=null?'Gedeeld '+r.shared21+'e':(i+1)+'e')+' · '+r.pts+' pt</span>':'';
  const face=crest(t||byId[id],'ticket-crest')+'<b>'+esc(name(id))+'</b>'+info;
  return !w.custom&&w.teams[id]?.roster?btn('clubview:'+id,face,'look21'):'<div>'+face+'</div>';
 };
 const place=f.h===w.club?'Thuis':f.a===w.club?'Uit':'Duel';
 const date=pending?'Vandaag':f.day===w.day+1?'Morgen':dateLabel(w,f.day);
 return '<div class="fixture-ticket"><div class="ticket-date"><span>'+esc(derby||fixtureName(f))+'</span><b>'+date+'</b></div><div class="fixture-pair">'+team(f.h)+'<small class="ground21">'+place+'</small>'+team(f.a)+'</div></div>';
}

function shortText14(f,a){
 return '<p class="danger">'+esc(name(f.h))+' · '+a.available[0]+' inzetbaar<br>'+esc(name(f.a))+' · '+a.available[1]+' inzetbaar</p><p>'+esc(a.reason)+'</p>'
}
function moment31(t,label,line){
 return '<div class="moment31">'+crest(t)+'<small>'+esc(label)+'</small><h2>'+esc(t?.name)+'</h2><p>'+esc(line)+'</p></div>';
}
function dashboard31(next){
 const t=me(),rank=t.division<4?standings(w,t.country,t.division):[],index=rank.findIndex(x=>x.id===t.id),entry=rank[index];
 const fit=t.roster.filter(p=>modWorldEmergency.playable(w,t,p)).length,hurt=t.roster.filter(p=>p.injuredUntil>w.day);
 const b=boardReport(w),offers=modWorldIncoming.all28(w),out=w.offers.filter(o=>o.state==='counter');
 const asks=t.roster.filter(p=>p.rel21?.ask),due=w.day<=26?26:end16(w);
 const items=[];
 const add=(act,text,urg=false)=>items.push(btn(act,'<span>'+esc(text)+'</span> ›','task31'+(urg?' now31':'')));
 if(w.private21?.invite)add('go15:Bestuur:Overleg','De voorzitter wil je spreken',true);
 if(modUiCoachFinance.settlements(w).length)add('go15:Trainer:Vermogen','Schikkingsvoorstel beoordelen',true);
 if(windowOpen(w)&&due-w.day<=3)add('go15:Transfers:Markt',w.day===due?'Transferdeadline vandaag':'Transferdeadline op '+dateLabel(w,due),w.day===due);
 if(out.length)add('go15:Transfers:Tegenbod',out.length+' tegenbod(en) · t/m '+dateLabel(w,Math.min(...out.map(o=>o.expires))),out.some(o=>o.expires===w.day));
 const pre=t.roster.filter(p=>preDue42(w,t,p)!=null);
 if(pre.length)add('go15:Transfers:Ontvangen','Voorcontract van elders · '+pre.map(p=>p.name).join(', '),true);
 if(offers.length>1)add('go15:Transfers:Ontvangen',offers.length+' biedingen ontvangen',offers.some(o=>o.until===w.day));
 if(fit<7||hurt.length)add('go15:Selectie:Fitheid',fit+' inzetbaar'+(hurt.length?' · geblesseerd: '+hurt.map(p=>p.name).join(', '):''),fit<5);
 if(!w.custom&&!t.insolvent22){
  const next=modWorldRecruitment.registration43(w,t);
  if(next.available<7||!next.venue)add('go15:Selectie:Planning','Inschrijving S'+next.year+' · '+next.available+' inzetbaar verwacht'+(!next.venue?' · controleer voorzieningen':''),next.missing>0||!next.venue);
 }
 if(asks.length)add(asks.length===1?'talk20:'+esc(asks[0].id):'go15:Selectie:Kleedkamer',asks.length===1?asks[0].name+' wil je spreken':asks.length+' gespreksverzoeken');
 const exp=t.roster.filter(p=>!p.loan&&p.contract===1&&!modWorldMarket.agreement14(w,p));
 if(exp.length&&end16(w)-w.day<=16)add('go15:Geld:Contracten',exp.length+' aflopende contracten');
 const alerts=items.length?'<div class="tasks31">'+items.join('')+'</div>':'';
 const stat=(act,label,value)=>btn(act,'<small>'+label+'</small><b>'+esc(value)+'</b>','stat31');
 const stats='<section class="pulse31">'+stat('go15:Competities:'+(t.division===4?'Wachtkamer':''),'Stand',entry?.gp?(entry.shared21||index+1)+'e · '+entry.pts+' pt':t.division===4?'Wachtkamer':'–')+
 stat('go15:Selectie:Fitheid','Inzetbaar',fit+' / '+t.roster.length)+stat('go15:Bestuur:Bestuur','Vertrouwen',b.trust+' / 100')+stat('go15:Geld:Overzicht','Clubkas',cash(t.cash))+
 '<div>'+jump('Tactiek','Opstelling',ico('tactics')+' Tactiek')+jump('Selectie','Kleedkamer',ico('team')+' Kleedkamer')+'</div></section>';
 return {alerts,stats};
}
function overview(){
 const next=w.fixtures.filter(f=>!f.sc&&owned(f)).sort((a,b)=>a.day-b.day)[0],pending=ownPending(w);
 const shortage=pending&&modWorldCareer.shortage14(w,pending);
 const action=shortage?shortText14(pending,shortage)+btn('csim','Reglement toepassen','primary'):pending?btn('cplay','Zelf spelen','primary')+btn('csim','Simuleren')+btn('prep','Kies je vijf')+btn('opposition','Analysecentrum'):!w.finished?btn('advance',next?'Naar wedstrijd  ›':'Doorgaan  ›','primary')+btn('nextday',w.day>=end16(w)?'Seizoen afronden':!w.custom&&w.day>=break15()?'Naar seizoenseinde':'Eén dag verder')+(next?btn('opposition','Analysecentrum'):''):w.custom?'':btn('season','Nieuw seizoen →','primary')+btn('jobs','Trainersmarkt');
 const title=w.finished?'Seizoen afgerond':next?.ko&&next?.stage===5&&['cup','euro'].includes(next.type)?'Finale · '+fixtureName(next):next?.type==='playoff'?'Promotieduel':next?.tie21?'Beslissingsduel':pending?'Wedstrijddag':next?'Volgende wedstrijd':w.day>=157?'Interlands en clubzaken':'Kalender';
 const results=w.fixtures.filter(f=>f.sc&&f.type==='league'&&[f.h,f.a].includes(w.club)).sort((a,b)=>a.day-b.day).slice(-5);
 const form=results.length?'<div class="recent-form"><span>Competitievorm</span>'+results.map(f=>{
  const side=f.h===w.club?0:1,delta=f.sc[side]-f.sc[1-side],mark=delta>0?'W':delta<0||f.forfeit14?.double?'V':'G';
  return '<b class="form-'+mark+'" title="'+esc(name(f.h)+' '+f.sc.join('–')+' '+name(f.a))+'">'+mark+'</b>';
 }).join('')+'</div>':'';
 const story=fixtureStories(w,next)[0];
 const focusSide=next?.h===w.club?0:1;
 const stakeText=next&&(fixtureStakes(w,next)?.[focusSide]?.label||modWorldStakes.matchContext(w,next)?.[focusSide]?.label);
 const nextStake=next?.type==='league'&&stakeText?stakeText.replace(/^Nr[.] [0-9]+ tegen nr[.] [0-9]+(?: · )?/,'').replace(/^./,x=>x.toUpperCase()):stakeText;
 const derby=modUiRivalry.label(w,next);
 const subtitle=next?matchCard21(next,pending,derby):'<p class="muted">'+(w.finished?'De eindstand is beschikbaar.':'De volgende tegenstander volgt na de loting.')+'</p>';

 const invite=w.invitation?panel(w.invitation.until===w.day?'Vandaag reageren · oefenduel':'Uitnodiging voor een oefenduel','<div class="row">'+crest(byId[w.invitation.club])+'<div class="grow"><b>'+esc(name(w.invitation.club))+'</b><small>'+dateLabel(w,w.invitation.day)+' · reageren t/m '+dateLabel(w,w.invitation.until)+'</small></div></div><div class="actions">'+btn('invite:yes','Inplannen','primary')+btn('invite:no','Afwijzen')+'</div>'):'';
 const recap=w.finished?'':quiet(w.custom?'Stopt bij je volgende duel.':w.day>=157?'Eindrondes vanaf '+dateLabel(w,finals16(w))+' · afsluiting op '+dateLabel(w,end16(w))+'.':pending?'':'Je stopt onderweg bij belangrijk nieuws.');
 const desk=w.custom?{alerts:'',stats:''}:dashboard31(next);
 return (w.invitation?.until===w.day?invite:'')+desk.alerts+notice(w,me(),true)+(w.custom?'':planning14.alert(w))+contractOffer(w)+(w.incoming?panel('Transferbod',esc(name(w.incoming.buyer))+' biedt '+cash(w.incoming.price)+' voor '+esc(w.incoming.name)+'<div class="actions">'+btn('openbids','Bekijk bod','primary')+'</div>','accent'):'')+'<div class="grid">'+panel(title,subtitle+(story?'<p class="match-story"><b>'+esc(story.label)+'</b> '+esc(story.text)+'</p>':'')+(nextStake?'<p class="match-stake">'+esc(nextStake)+'</p>':'')+form+'<div class="actions">'+action+'</div>'+recap,'accent upcoming21')+desk.stats+(w.invitation?.until===w.day?'':invite)+panel(w.custom?'Competitie':'Clubhuis','<div class="metrics">'+metric('Beste vijf',me().roster.length<5?'–':quality(me()).toFixed(1).replace('.',','))+metric('Trainer',me().manager)+(w.custom?'':metric('Selectie',me().roster.length))+'</div><p class="muted">'+(w.custom?w.custom.length+' deelnemers · heen en terug':'Bestuursdoel · '+esc(modWorldBoard.clubObjective(w).goals[0].label))+'</p><div class="actions">'+(w.custom?'':jump('Scout','Jeugd','Jeugd')+jump('Wereld','Nieuws','Wereldnieuws'))+btn('rulesworld','Spelbeheer','tiny')+'</div>')+'</div>'+(!w.custom?panel('Inbox',mailbox(w,'Alles',true)):'');
}
function squad(){
 const club=me();
 const players=(group,offset)=>group.map((p,i)=>'<button class="player-tile" data-act="player:'+(offset+i)+'"><span class="player-grade">'+overall(p)+'</span><span><b>'+(offset===0?i+1+' · ':'')+esc(p.name)+'</b><small>'+flag(p.nat)+' '+esc(p.profile)+' · '+p.age+' jaar</small><small>Bereik '+freeRange(powerLimit(p))+'% · +'+timeContribution(p).toFixed(2).replace('.',',')+' s</small></span><span class="condition"><b>'+Math.round(p.fit)+'%</b><small>'+(awayOnDuty(w,p)?'Interlandreis':p.injuredUntil>w.day?'Geblesseerd':'Fitheid')+'</small></span></button>').join('');
 const formation=teamForm(club);
 const lineup='<div id="inline31"></div>';
 const loans=outgoingLoans(w);
 const onLoan=loans.length?panel('Verhuurd',loans.map(({p,t})=>'<div class="row">'+crest(t)+'<div class="grow"><b>'+esc(p.name)+'</b><small>'+esc(t.name)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):'')+' · '+Math.max(0,(p.starts||0)-(p.loan.startsAtLoan||0))+' officiële deelnames sinds verhuur</small></div>'+btn('clubview:'+t.id,'Club','tiny')+'</div>').join('')):'';
 return lineup+panel('Actieve basis','<div class="time-total">Bedenktijd per beurt <b>'+club.roster.slice(0,5).reduce((n,p)=>n+timeContribution(p),0).toFixed(2).replace('.',',')+' s</b></div><div class="squad-tools">'+jump('Selectie','Vergelijken','Vergelijk spelers')+btn('lineups','Wedstrijdselecties')+'</div>'+players(club.roster.slice(0,5),0))+panel('Wisselbank',players(club.roster.slice(5),5))+onLoan;

}
// One set of dated entries for the agenda, month and day view. No state in the save.
function registrationCalendar28(t,add,other=false){
 const check=17,now=w.day,at=day=>dateLabel(w,day),title=(other?t.name+' · ':'')+'Competitie-inschrijving';
 const squad=other?'ownerBids14':'go15:Selectie:Planning';
 const links=[[squad,other?'Spelers bekijken':'Selectie bekijken']];
 const basic='De bond controleert elke club op '+at(check)+', na de laatste reacties. Er zijn minimaal 5 inzetbare spelers, een stadion, een trainingsveld en medische zorg nodig.';
 const rule='Bij een ingeschreven club mogen spelers die later tekenen ook meedoen zodra ze speelgerechtigd zijn.';
 const reviewed=w.registered42===w.year;
 if(t.founded21?.wait42===w.year){
  add(check,'club','Opbouwjaar',title,'De club heeft gekozen voor deelname vanaf volgend seizoen.',{links});
  return;
 }
 if(now>check){
  // A later squad is not evidence of who qualified on the day itself.
  if(!other)add(check,'club','Clubcontrole',title,'De bond controleerde de clubs op spelers en voorzieningen.',{detail:basic+' '+rule});
  return;
 }
 if(reviewed&&!t.pending22){
  add(check,'ok','Ingeschreven',title,t.name+' doet mee. Je kunt nog steeds versterkingen aantrekken.',{detail:rule,links});
  return;
 }
 // Use only the medical staff's published recovery interval, never the hidden return date.
 let low=0,high=0,injured=0,suspended=0;
 const remaining=check-now;
 for(const p of t.roster){
  if(!(p.contract>0)||p.loan?.owner===t.id)continue;
  if(p.suspended20>check){suspended++;continue}
  const recovery=modWorldTraining.health21.interval14(t,p,now);
  if(recovery.low<=remaining)high++;else injured++;
  if(recovery.high<=remaining)low++;
 }
 const required={stand:'Stadion',training:'Trainingsveld',medical:'Medische zorg'};
 const missing=Object.keys(required).filter(k=>t.absent9?.includes(k)&&!(modWorldFacilities.job(t,k)?.due<=check)).map(k=>required[k]);
 const forecast=low===high?String(low):low+'–'+high;
 const gap=5-high,short=gap>0,risk=low<5,issues=risk||missing.length>0;
 const count=forecast+' '+(high===1?'speler verwacht':'spelers verwacht')+' · minimaal 5';
 const shortage=short?'Nog minstens '+gap+' '+(gap===1?'speler':'spelers')+' nodig.':risk?'Deelname hangt af van blessureherstel.':'';
 const facilities=missing.length?'Nog nodig voor deelname – '+missing.map(f=>f.toLowerCase()).join(', ')+'.':'';
 const why=[injured?injured+' geblesseerd':'',suspended?suspended+' geschorst':'',high-low?(high-low)+' onzeker door herstel':''].filter(Boolean).join(' · ');
 const checklist=[['Inzetbare spelers',forecast+(reviewed?' beschikbaar':' verwacht'),risk],...Object.entries(required).map(([k,label])=>{
  const absent=missing.includes(label);
  return [label,absent?'Ontbreekt':t.absent9?.includes(k)?'Gepland op '+at(modWorldFacilities.job(t,k).due):'Aanwezig',absent];
 })];
 const explanation='De bond telt op '+at(check)+' de inzetbare spelers na de overdrachten van die dag. Wie dan geblesseerd of geschorst is, telt niet mee.'+
  (issues?' Bij een tekort kan de club haar competitieplek verliezen.':low===5?' Met één extra uitvaller kom je onder het minimum.':'');
 if(risk&&!other)links.push(['go15:Transfers:Markt','Spelers zoeken']);
 if(missing.length&&!other)links.push(['go15:Bestuur:Accommodatie','Voorzieningen']);
 if(reviewed){
  const text='Een nieuwe inschrijving is pas volgend seizoen mogelijk.';
  add(check,'club','Geen inschrijving',title,['Deze club is nog niet toegelaten.',shortage,facilities].filter(Boolean).join(' '),
   {action:false,links,checklist,why,detail:text,rule:'Voor deelname zijn minimaal 5 inzetbare spelers en alle drie de voorzieningen nodig.'});
  return;
 }
 add(check,issues?'risk':'ok',issues?'Deelname in gevaar':'Geen actie nodig',title,count+' nodig.'+(issues?' '+[shortage,facilities].filter(Boolean).join(' '):''),
  {detail:explanation,checklist,why,rule,links});
 if(!issues||now>=check)return;
 // One pending task with one deadline. The advice of two days earlier is optional.
 const tag=other?t.name+' · ':'';
 if(risk&&now<=check-2)add(check-2,'market','Advies',tag+'Extra spelers regelen',count+' nodig. Een bod op '+at(check-2)+' krijgt normaal rond '+at(check)+' antwoord.',
  {detail:'De clubcontrole is op '+at(check)+'. Een tegenbod of uitstel kan te laat komen. Begin zo vroeg mogelijk of bekijk je eigen jeugd.',links});
 add(check-1,'club','Actie nodig',tag+'Laatste dag vóór de clubcontrole',[shortage,missing.length?facilities:'','Alleen tijdig afgeronde afspraken tellen op '+at(check)+' mee.'].filter(Boolean).join(' '),
  {action:true,links,detail:basic+(risk?' Kies bij een nieuw bod “Vandaag antwoord vragen” of kijk of je een jeugdspeler kunt contracteren. Een akkoord is niet gegarandeerd.':'')});
}
function calendarEvents28(ff){
 const entries=[],t=me(),other=w.teams[w.owner21?.active],at=n=>dateLabel(w,n);
 const add=(day,kind,status,title,summary,options={})=>{
  if(Number.isInteger(day)&&day>=0)entries.push({day,kind,status,title,summary,...options});
 };
 if(w.custom)return entries;
 const market=[['go15:Transfers:Markt','Transfermarkt']],board=[['go15:Bestuur:Overleg','Naar overleg']];
 registrationCalendar28(t,add);
 if(other&&other.id!==w.club&&w.day<=17)registrationCalendar28(other,add,true);
 // A review is automatic. Do not mark a target as a decision or a
 // mandatory response. Include the owner's club on its own account.
 const monitored=new Set([!w.unemployed20&&!modWorldDeals.ownerOnly21(w)&&t,other]);
 for(const club of monitored){
  if(!club||club.insolvent22||w.finished)continue;
  const review=modUiLicensing.review46(w,club),goal=club.watch11?.deadline;
  const link=club===t&&!w.unemployed20&&!modWorldDeals.ownerOnly21(w)?'go15:Geld:Toezicht':'toezicht11:club:'+club.id;
  const links=[[link,'Bekijk de situatie']];
  if(review){
   add(review,'money','Financieel toezicht',club.name+' · Nieuwe beoordeling',
    'De bond kijkt of de club haar rekeningen kan betalen en of herstel nog haalbaar is. Je hoeft geen aanvraag te doen.',{links});
   if(review>w.day)add(review-1,'money','Hersteltermijn',club.name+' · Morgen kijkt de bond opnieuw',
    'Bekijk wat je nu nog kunt doen. Bij een verkoop telt het geld pas als de club het ontvangt.',{links,action:true});
  }else if(goal>=w.day&&goal>0)add(goal,'money','Herstelplan',club.name+' · Streefdatum',
   'Dit is het doel van het herstelplan. Een maatregel loopt vandaag niet vanzelf af.',{links});
 }
 const last=end16(w),winter=at(164);
 add(26,'market','Deadline Day','Zomermarkt sluit','Laatste dag voor directe transfers en huur. Nieuwe spelers mogen meteen meedoen.',
  {detail:'Ook een speler die op '+at(26)+' tekent, mag meteen meedoen als hij beschikbaar is. Alleen een bod uitbrengen is niet genoeg. De eerdere clubcontrole staat hier los van.',links:market});
 add(27,'market','Transfers','Zomermarkt gesloten','Nieuwe aankopen bij andere clubs sluiten vanaf '+winter+' aan. Huren kan dan weer.',
  {detail:'Je kunt blijven bieden. Clubloze spelers en eigen jeugd die hun eerste profcontract tekenen, kunnen wel direct aansluiten.',links:market});
 add(164,'market','Transfers','Transfermarkt weer open','Afgesproken transfers gaan in. Je kunt weer direct kopen en huren t/m '+at(last)+'.',{links:market});
 add(last,'market','Deadline Day','Laatste transferdag','Rond openstaande deals af vóór de seizoenswissel.',{links:market});
 add(last,'club','Seizoen','Einde van het seizoen','De eindstand, clubfinanciën en contracten worden verwerkt.',
  {detail:'De bond beslist automatisch over de licentie. Die bepaalt of en op welk niveau de club volgend seizoen mag meedoen.'});
 add(finals16(w),'club','Interlands','Internationale eindrondes','De eindtoernooien voor landenteams beginnen.',{links:[['go15:Interlands:Toernooien','Toernooien']]});
 for(const x of birthdays15())if(x.day<=last)add(x.day,'person','Verjaardag',x.p.name+' wordt '+x.age,'De leeftijd wordt automatisch bijgewerkt.',{links:[['player:'+x.i,'Spelersprofiel']]});
 const expiring=t.roster.filter(p=>p.contract===1&&!p.loan);
 if(expiring.length&&w.day<=finals16(w)+5)add(finals16(w)+5,'person','Contracten','Aflopende contracten',expiring.length===1?expiring[0].name+' zit in zijn laatste contractjaar.':expiring.length+' spelers zitten in hun laatste contractjaar.',
  {detail:'Bekijk wie je wilt behouden. Zonder verlenging kan een speler bij de seizoenswissel vertrekken.',links:[['go15:Selectie:Contracten','Contracten bekijken']]});
 for(const x of modWorldCoachTalk.active(w))add(x.until,'person','Reageren',x.state+' · '+name(x.id),'Reageer uiterlijk op '+at(x.until)+'. Daarna sluit het gesprek.',{action:true,links:[['ct34:open:'+x.id,'Gesprek bekijken']]});
 for(const o of modWorldIncoming.all28(w))add(o.until,'market','Reageren','Bod op '+o.name,name(o.buyer)+' biedt '+cash(o.price)+'. Reageer uiterlijk op '+at(o.until)+'.',
  {action:true,detail:'Zonder reactie vervalt het bod.',links:[['focus28:'+esc(o.id)+':'+esc(o.buyer),'Bod bekijken']]});
 if(!w.unemployed20&&t.boss20?.id==='me')for(const p of t.roster){
  const meeting=p.rel21?.later34;
  if(meeting?.year===w.year&&!meeting.sent&&meeting.boss===t.boss20.id)
   add(meeting.day,'person','Vervolggesprek',p.name,'Samen de situatie opnieuw bespreken.',{links:[['talk20:'+esc(p.id),'In gesprek']]});
  const a=p.mood17?.promise20;if(!a?.kind||a.kind==='bid')continue;
  const {dueDay,goal}=room21.commitment(w,t,p);
  add(dueDay,'person',a.hard?'Afspraak':'Intentie',p.name,goal,{links:[['go15:Selectie:Kleedkamer','Kleedkamer']]});
 }
 if(!w.unemployed20)for(const a of t.playerTalk34||[]){
  const p=(w.teams[a.owner]?.roster||w.free).find(p=>p.id===a.id);
  if(!p||a.boss!==t.boss20?.id||p.loan||modWorldMarket.agreement14(w,p)||!['agreed','counter','wait'].includes(modWorldPlayerDialogue.stage(w,a)))continue;
  const route=w.offers.some(o=>o.id===p.id)?'go15:Transfers:Tegenbod':'go15:Selectie:Contracten';
  add(a.until,'person','Onderhandeling',p.name,'Laatste dag om de persoonlijke voorwaarden te bespreken.',{action:true,links:[[route,'Naar de gesprekken']]});
 }
 for(const claim of modUiCoachFinance.settlements(w)){
  if(claim.s.dueYear===w.year)add(claim.s.dueDay,'money','Uiterste reactie','Afkoopsom · '+claim.t.name,'Het schikkingsvoorstel vervalt. Zonder akkoord blijft je recht op de volledige vergoeding bestaan.',
   {action:true,links:[['go15:Trainer:Vermogen','Schikking bekijken']]});
 }
 if(!w.unemployed20&&w.private21){
  for(const row of w.private21.talks)if(row.year===w.year&&row.club===w.club&&row.due&&!row.closed)add(row.due,'club','Bestuur','Besluit over '+modWorldDeals.topics21[row.key],'Je hoort wat het bestuur heeft besloten.',{links:board});
  if(w.private21.invite)add(Math.max(w.day,w.private21.invite.day),'club','Uitnodiging','Gesprek met de voorzitter',w.private21.invite.text||'De voorzitter wil met je praten.',{action:true,links:board});
  const salary=modWorldDeals.nextSalary10(w,w.private21.contract);
  if(salary)add(salary.day,'money','Automatisch','Trainersloon · '+cash(salary.amount),'Geplande betaling op je privérekening.',
   {detail:'Je club betaalt je weekloon automatisch als er genoeg geld in kas is. Bij een tekort kan een deel later komen. Je ziet het ontvangen bedrag bij Vermogen.',links:[['go15:Trainer:Vermogen','Mijn vermogen']]});
  if(w.private21.contract?.until===w.year)add(last,'person','Contract','Je trainerscontract loopt af','Bekijk je afspraken voor volgend seizoen.',{links:[['go15:Trainer:Contract','Mijn contract']]});
 }
 if(w.invitation&&w.invitation.until>=w.day){
  const inv=w.invitation;
  add(inv.until,'club','Reageren','Oefenduel tegen '+name(inv.club),'Voorstel voor '+at(inv.day)+'. Reageer uiterlijk op '+at(inv.until)+'.',
   {action:true,detail:'Het duel staat pas vast als je de uitnodiging aanneemt. Zonder antwoord vervalt de uitnodiging.',links:[['invite:yes','Accepteren'],['invite:no','Afwijzen']]});
 }
 for(const b of modWorldFacilities.jobs(t))if(b.due<=end16(w))add(b.due,'club','Accommodatie',buildings[b.kind]+' gereed','De verbouwing is naar verwachting klaar.',{links:[['go15:Bestuur:Accommodatie','Accommodatie']]});
 const games=ff.filter(f=>f.type==='league'&&[f.h,f.a].includes(t.id));
 for(const n of [4,8,12,14])if(games[n-1])add(games[n-1].day,'club','Bestuur','Beoordeling na '+n+' competitieduels','Het bestuur beoordeelt je prestaties en doelstellingen.',{links:[['go15:Bestuur:Bestuur','Bestuursvertrouwen']]});
 for(const p of t.roster)if(p.injuredUntil>w.day&&w.day<=last)add(w.day,'person','Blessure',p.name,modWorldTraining.health21.advice(w,t,p).estimate+'.',{links:[['go15:Selectie:Fitheid','Fitheid bekijken']]});
 if(w.nationalCamp&&t.roster.some(p=>awayOnDuty(w,p)))add(w.nationalCamp.end,'club','Interlands','Laatste dag bij de nationale ploeg','De internationals keren na deze dag terug naar je club.');
 if(w.training)add(w.training.due,'person','Training','Trainingsrapport'+(w.training.name?' van '+w.training.name:''),'De staf beoordeelt het trainingsblok.',{links:[['go15:Selectie:Groei','Ontwikkeling']]});
 calendarYouth29(t,add);
 for(const order of talent29.orders42(w))add(order.due,'person','Scouting','Scout keert terug','De resultaten van de zoekopdracht worden bekend.',{links:[['go15:Scout:Rapporten','Scoutrapporten']]});
 const bids=(list,property)=>{
  for(const o of list)if(o.state!=='done'){
   const reply=o.state==='counter',day=reply?o.expires:o.due;
   add(day,'market',reply?'Reageren':'Transfers',(property?property.name+' · ':'')+(reply?'Tegenbod':'Reactie verwacht')+(o.name?' voor '+o.name:''),
    reply?'Reageer uiterlijk op '+at(day)+'. Daarna vervalt het tegenbod.':'Je bod wordt beoordeeld. De reactie kan later komen.',
    {action:reply,links:[[property?'ownerBids14':reply?'openbids:counter':'openbids:sent','Biedingen bekijken']]});
  }
 };
 bids(w.offers);
 if(other&&(w.unemployed20||other.id!==w.club))bids(other.offers22||[],other);
 for(const t of new Set([!w.unemployed20&&w.teams[w.club],other].filter(Boolean))){
  const view=t===other&&(w.unemployed20||t.id!==w.club)?'office42:Transfers:':'go15:Transfers:';
  for(const p of t.roster){
   const due=preDue42(w,t,p);
   if(due!=null)add(due,'market','Voorcontract van elders',p.name,'Je kunt nog een verlenging bespreken.',{action:true,links:[[view+'Ontvangen','Bekijk de situatie']]});
  }
  for(const o of w.preBids42||[])if(o.year===w.year&&o.to===t.id)add(o.due,'market','Voorcontract',o.name,'De speler vergelijkt voorstellen.',{links:[[view+'Verstuurd','Bekijk je voorstel']]});
 }
 for(const a of w.forward14||[]){
  const involved=id=>id===other?.id||!w.unemployed20&&id===w.club;
  if(involved(a.from)||involved(a.to))add(a.start,'market','Transfer afgesproken',a.name,name(a.from)+' → '+name(a.to)+'. De overstap gaat op deze datum in.',{links:market});
 }
 return entries;
}
function calendar(){
 const ff=w.fixtures.filter(owned).sort((a,b)=>a.day-b.day),next=ff.filter(f=>!f.sc),prev=ff.filter(f=>f.sc).reverse();
 const ev=calendarEvents28(ff),today=ownPending(w),month=page15==='Maand';
 const cursor=selectedDay??w.day,at=n=>dateLabel(w,n);
 const dayName=n=>new Date(epoch16(w)+n*86400000).toLocaleDateString('nl-NL',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
 const nav=(act,label,cls='')=>btn(act,label,'calBtn28 '+cls);
 const shortDate=n=>{
  const [day,mon]=at(n).split(' ');
  return '<time class="stamp28" aria-label="'+esc(dayName(n))+'"><b>'+day+'</b><span>'+mon+'</span></time>';
 };
 const side=f=>f.type==='intl'?w.coach:modWorldDeals.ownerMatch21(w,f)?w.owner21.active:w.club;
 const opponent=f=>side(f)===f.h?f.a:f.h;
 const badge=id=>crest(w.teams[id]||byId[id]);
 const fixture=f=>{
  const home=side(f)===f.h,opp=opponent(f),where=home?'Thuis':'Uit';
  const label=[modUiRivalry.label(w,f),fixtureName(f)].filter(Boolean).join(' · ')+(f.forfeit14?' · reglementair':'')+(f.postponedFor?' · verplaatst':'');
  const multi=modWorldDeals.ownerMatch21(w,f)||f.type==='intl';
  const title=f.sc||multi||month?esc(name(f.h))+' – '+esc(name(f.a)):esc(name(opp));
  const result=f.sc?'<strong>'+esc(f.sc.join('–'))+'</strong>':'';
  const line='<span class="gameLogo28">'+badge(opp)+'</span><span class="txt28"><small>'+esc(label)+' · '+where+'</small><b>'+title+'</b></span>'+result;
  return month&&!f.sc?'<div class="game28">'+line+'</div>':btn(f.sc?'report:'+f.id:'day:'+f.day,line+ico('next'),'game28');
 };
 const item=(e,focus=false)=>{
  const ks={club:'bank',person:'team',money:'cash',market:'swap',ok:'shield'},due=e.action&&e.day===w.day;
  const links=(e.links||[]).map(([act,label],i)=>nav(act,esc(label),e.action&&!i?'emph28':'')).join('');
  const icon=e.checklist?'shield':e.action?'mail':ks[e.kind];
  const checks=e.checklist?'<dl class="checks28">'+e.checklist.map(([key,value,alert])=>'<div'+(alert?' class="missing28"':'')+'><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+(e.why?'<p>'+esc(e.why)+'</p>':'')+'<p class="rule28">'+esc(e.rule)+'</p>':'';
  const info=(e.summary?'<p>'+esc(e.summary)+'</p>':'')+(e.detail?'<p>'+esc(e.detail)+'</p>':'')+checks;
  const show=focus||due||calendarMode==='actions';
  return '<details class="entry28 '+e.kind+(e.action?' act':'')+(due?' due':'')+'"'+(show?' open':'')+'><summary><span class="txt28"><small>'+ico(icon)+esc(e.status)+(due?' · vandaag':'')+'</small><b>'+esc(e.title)+'</b></span>'+ico('next')+'</summary><div class="more28">'+info+'<div class="links28">'+links+(focus?'':nav('day:'+e.day,'Bekijk dag'))+'</div></div></details>';
 };
 const progress=w.finished?'':today?nav('tab:Overzicht','Naar duel','emph28'):nav('nextday',(w.day>=end16(w)?'Afronden':!w.custom&&w.day>=break15()?'Naar seizoenseinde':'Volgende dag')+ico('next'),'emph28');
 const clock='<div class="clock28">'+btn('day:'+w.day,'<small>Vandaag</small><b>'+esc(dayName(w.day))+'</b>','today28')+progress+'</div>';
 const planHere=month&&friendlyDateOpen(w,cursor);
 const tools='<div class="foot28">'+(!planHere&&!w.custom&&!w.finished&&w.day<156?nav('friendly',ico('calendar')+'Oefenduel plannen'):'')+nav('archive23',ico('chart')+'Wedstrijdanalyse')+'</div>';
 const customNav=w.custom?'<nav class="tabs28" aria-label="Kalender">'+[['Agenda','list'],['Maand','calendar']].map(([p,k])=>nav('go15:Kalender:'+p,ico(k)+p,p===page15?'active28':'')).join('')+'</nav>':'';
 const shell=body=>'<section class="cal28">'+customNav+clock+body+'</section>';
 if(month){
  const dayActions=[],dayEvents=ev.filter(e=>e.day===cursor),games=ff.filter(f=>f.day===cursor);
  const daily=w.news.filter(n=>n.year===w.year&&n.day===cursor).map(n=>btn('letter:'+w.news.indexOf(n),'<small>'+esc(modUiDesk.category(n.msg))+'</small>'+esc(n.msg),'daily16')).join('');
  if(cursor===w.day){
   if(today){
    dayActions.push(nav('cplay',modWorldDeals.ownerMatch21(w,today)?'Wedstrijd bekijken':'Zelf spelen','emph28'),nav('csim','Simuleren'));
   }else if(!w.finished&&w.day<end16(w))dayActions.push(nav('advance',next.length?'Naar wedstrijd':'Doorgaan','emph28'));
   if(w.invitation&&w.invitation.until>w.day)dayActions.push(nav('day:'+w.invitation.until,'Oefenduel met '+esc(name(w.invitation.club))+' · antwoord t/m '+at(w.invitation.until)));
   if(w.incoming&&w.incoming.until!==w.day)dayActions.push(nav('openbids','Bekijk bod'));
   if(w.jobOffer&&!w.jobOffer.signed&&w.jobOffer.until>w.day)dayActions.push(nav('readjob','Trainersaanbod'));
  }
  if(cursor>w.day&&cursor<=end16(w)&&!w.finished)dayActions.push(nav('arrive:'+cursor,'Vooruit naar '+at(cursor),'emph28'));
  if(planHere)dayActions.push(nav('friendly:'+cursor,'Oefenduel op '+at(cursor)));
  const detail='<div class="day-detail" id="day28" tabindex="-1"><div class="when28"><b>'+esc(dayName(cursor))+'</b>'+(cursor===w.day?'<span>Vandaag</span>':nav('day:'+w.day,'Vandaag'))+'</div>'+
    games.map(fixture).join('')+dayEvents.map(e=>item(e,true)).join('')+(!games.length&&!dayEvents.length?'<p>Geen afspraken op deze dag.</p>':'')+
    (dayActions.length?'<div class="links28">'+dayActions.join('')+'</div>':'')+(daily?'<h4>Clubnieuws</h4>'+daily:'')+'</div>';
  return shell('<div class="month28"><div>'+monthGrid(w,cursor,ff,ev)+'</div>'+detail+'</div>'+tools);
 }
 const upcoming=ev.filter(e=>e.day>=w.day&&!w.finished),tasks=upcoming.filter(e=>e.action);
 const filters=[['upcoming','Komend'],...(!w.custom?[['actions','Acties'+(tasks.length?' '+tasks.length:'')],['games','Duels']]:[]),['past','Gespeeld']];
 const chips='<nav class="tabs28'+(tasks.length?' hasActions28':'')+'" aria-label="Agenda filteren">'+filters.map(([id,label])=>'<button data-act="agenda:'+id+'" aria-pressed="'+(calendarMode===id)+'">'+label+'</button>').join('')+'</nav>';
 const past=calendarMode==='past',all=calendarMode==='upcoming';
 const groups=new Map();
 function append(day,html){if(!groups.has(day))groups.set(day,[]);groups.get(day).push(html)}
 const list=past?prev:calendarMode==='actions'?[]:next;
 const notices=all?upcoming:calendarMode==='actions'?tasks:[];
 for(const e of notices)if(e.action)append(e.day,item(e));
 for(const f of list)append(f.day,fixture(f));
 for(const e of notices)if(!e.action)append(e.day,item(e));
 const days=[...groups.keys()].sort((a,b)=>past?b-a:a-b);
 const row=day=>'<div class="date28'+(day===w.day?' current28':'')+'"><button class="dateBtn28" data-act="day:'+day+'" aria-label="Bekijk '+esc(dayName(day))+'">'+shortDate(day)+(day===w.day?'<small>Nu</small>':'')+'</button><div class="events28">'+groups.get(day).join('')+'</div></div>';
 const limit=all?6:10;
 const empty=past?'Nog geen wedstrijden gespeeld.':calendarMode==='actions'?'Je hebt geen openstaande acties.':all?'Geen komende afspraken.':'Nog geen komende wedstrijden.';
 const rows=days.length?days.slice(0,limit).map(row).join('')+(days.length>limit?'<details class="later28"><summary>Meer '+(past?'uitslagen':'datums')+' ('+(days.length-limit)+')</summary>'+days.slice(limit).map(row).join('')+'</details>':''):'<p class="empty28">'+empty+'</p>';
 const closest=next[0],id=closest&&opponent(closest);
 const quick=all&&closest?btn('day:'+closest.day,badge(id)+'<span><small>'+(closest.day===w.day?'Vandaag':'Volgend duel')+' · '+(side(closest)===closest.h?'thuis':'uit')+'</small><b>'+esc(name(id))+'</b></span><strong>'+esc(at(closest.day))+'</strong>'+ico('next'),'quick28'):'';
 const shortcuts=today&&all?'<div class="links28">'+nav('cplay',modWorldDeals.ownerMatch21(w,today)?'Wedstrijd bekijken':'Zelf spelen','emph28')+nav('csim','Simuleren')+'</div>':'';
 return shell(quick+shortcuts+chips+'<div class="schedule28">'+rows+'</div>'+(calendarMode==='actions'?'':tools));
}

// The agreement and the move may occur on different dates.
function queue28(){
 const list=modWorldIncoming.all28(w);
 if(list.length<2)return '';
 return panel('Alle ontvangen biedingen · '+list.length,list.slice().sort((a,b)=>a.until-b.until||b.price-a.price).map(o=>
  line15(esc(o.name),cash(o.price),esc(name(o.buyer))+' · t/m '+dateLabel(w,o.until)+(o===w.incoming?' · geopend':''),'focus28:'+o.id+':'+o.buyer)).join(''));
}
function marketPanel28(){
 if(w.finished)return '';
 const t=me(),inbound=modWorldIncoming.all28(w),today=inbound.filter(x=>x.until===w.day).length+w.offers.filter(x=>x.expires===w.day).length;
 const counter=w.offers.filter(x=>x.state==='counter').length;
 const last=w.day===26||w.day===end16(w);
 const attention=t.roster.filter(p=>!p.loan&&(p.contract===1||p.mood17?.state===3||w.follow28?.[p.id]));
 const pitches=(w.pitches28||[]).map(x=>[x,w.free.find(p=>p.id===x.id)]).filter(([x,p])=>p&&!w.offers.some(o=>o.id===p.id));
 const links='<div class="actions">'+(inbound.length&&page15!=='Ontvangen'?jump('Transfers','Ontvangen','Ontvangen · '+inbound.length):'')+
  (counter&&page15!=='Tegenbod'?jump('Transfers','Tegenbod','Tegenbod · '+counter):'')+(last&&page15==='Ontvangen'?marketStep14():'')+'</div>';
 const title=last?'Deadline Day · '+dateLabel(w):'Transferzaken';
 const events=attention.map(p=>{
  const clubs=modWorldDeals.agent28(w,t,p).interest;
  const facts=[p.contract===1?'Loopt af':'',p.mood17?.state===3?'Wil vertrekken':'',clubs.length?'Gevolgd door '+clubs.slice(0,3).map(name).join(', ')+(clubs.length>3?' en '+(clubs.length-3)+' andere clubs':''):''].filter(Boolean);
  return line15(esc(p.name),cash(value(p)),esc(facts.join(' · ')),'player:'+t.roster.indexOf(p)+':Beheer');
 }).join('');
 const rows=pitches.map(([a,p])=>line15(esc(p.name),cash(a.weekly)+'/wk',esc(modWorldRecruitment.observation42(w,me(),p).profile)+' · '+p.age+' jaar · '+modWorldDeals.roles17[a.role],'bid:free:'+p.id)).join('');
 if(!last&&!events&&!rows&&!counter&&!inbound.length)return '';
 return '<section class="hub28'+(last?' urgent28':'')+'"><strong>'+title+'</strong>'+
  (today?'<p>'+today+' '+(today===1?'voorstel verloopt':'voorstellen verlopen')+' vandaag.</p>':'')+
  (last?'<p>Reageer vóór de volgende kalenderstap. Clubtransfers worden vandaag beoordeeld.</p>':'')+links+
  (events?'<details><summary>Interesse en contracten · '+attention.length+'</summary><small>Deze clubs volgen de speler. Recente doelpunten kunnen extra aandacht trekken. Een bod is nog onzeker.</small>'+events+'</details>':'')+
  (rows?'<details><summary>Aangeboden door zaakwaarnemers · '+pitches.length+'</summary><small>Transfervrij · laatste looneis bij de aanbeveling</small>'+rows+'</details>':'')+'</section>';
}

function marketClock14(){
 if(w.finished)return quiet('Het seizoen is afgesloten. Bieden kan weer bij de start van het nieuwe seizoen.');
 const open=windowOpen(w),last=w.day<=26?26:end16(w);
 const date=n=>'<span class="marketDate14">'+esc(dateLabel(w,n))+'</span>';
 return '<div class="marketClock14"><b'+(open?'':' class="later14"')+'>'+
  (open?'Directe transfers en huur · '+(last===w.day?'Deadline Day · ':'open t/m ')+date(last):'Nu kopen · aansluiting vanaf '+date(164))+'</b>'+
  (open?'':'<span>Tot die datum blijft de speler bij zijn club. Huur is nu gesloten.</span>')+
  (open?'<span>'+(last===w.day?'Laatste kalenderdag. Reageer vóór de volgende dag.':quantity(last-w.day,'dag','dagen')+' tot de deadline')+'</span>':'')+
  '<span>Voorcontracten vanaf '+date(Math.ceil(end16(w)/2))+' · aansluiting volgend seizoen</span><span>Clubloze spelers en eerste profcontracten voor eigen jeugd · het hele seizoen</span>'+
  '<small>Alle clubs kunnen dagelijks bieden en verkopen.'+(open?' Zodra de overstap rond is, kan een beschikbare speler meteen meedoen.':'')+'</small></div>';
}
function futureOffer14(owner,sale=false){
 if(!modWorldMarket.deferred14(w,owner))return '';
 const start=esc(dateLabel(w,164));
 return '<div class="pendingDeal14"><b>'+(sale?'Vertrek vanaf ':'Aansluiting vanaf ')+start+'</b><span>'+
  (sale?'Tot zijn vertrek hoort hij bij je selectie en betaal je zijn loon. De club ontvangt de transfersom bij de overstap.':
   'Bij akkoord vóór de opening gaan de volledige transfersom en het tekengeld direct in depot. Hij blijft bij zijn club tot de overstap. Dan gaat ook zijn loon in. De looptijd telt vanaf de volgende voorbereiding.')+
  '</span><small>Bij akkoord vanaf '+start+' gaat de transfer direct in.</small></div>';
}
function futureDeals14(t,open=false){
 const {incoming,outgoing,weekly,paid}=modWorldMarket.commitments14(w,t);
 const n=incoming.length+outgoing.length;
 if(!n)return '';
 const item=(a,join)=>{
  const when=esc(dateLabel(w,a.start)),club=esc(name(join?a.from:a.to));
  return '<div class="futureRow14"><b>'+esc(a.name)+'</b><span>'+when+' · '+(join?'van ':'naar ')+club+'</span>'+
   '<small>'+(join?cash(a.fee)+' transfersom + '+cash(a.signing)+' tekengeld · '+cash(a.weekly)+'/wk · '+a.years+' '+(a.years===1?'seizoen':'seizoenen')+' · '+esc(modWorldDeals.roles17[a.role]||''):
    cash(a.fee)+' transfersom bij vertrek')+'</small></div>';
 };
 return '<details class="futureDeals14"'+(open?' open':'')+'><summary>Vastgelegde transfers · '+n+
  '<small>'+incoming.length+' in · '+outgoing.length+' uit · vanaf '+esc(dateLabel(w,164))+'</small></summary>'+
  (incoming.length?'<h3>Inkomend</h3>'+incoming.map(a=>item(a,true)).join('')+
   '<p>'+cash(paid)+' in depot, al afgeschreven. Extra loon vanaf de overstap · '+cash(weekly)+' per week.</p>':'')+
  (outgoing.length?'<h3>Uitgaand</h3>'+outgoing.map(a=>item(a,false)).join('')+'<p>Je club betaalt het loon tot de overstap. De opbrengst kan lager uitvallen door een doorverkoopclausule.</p>':'')+
  '</details>';
}
function saleTerms14(owner,id){
 const t=w.teams[owner],p=t?.roster.find(x=>x.id===id);
 const risk=p&&modWorldDeals.releaseRisk42(w,t,p);
 if(risk?.next45){
  const right=risk.expires45?'Zijn contract loopt af. Ook als je hem houdt, telt hij nog niet mee voor volgend seizoen.':
   risk.option45?'Bij verkoop verlies je de optie om zijn contract te verlengen.':'Bij verkoop verlies je een speler voor volgend seizoen.';
  return 'Dit seizoen speel je geen wedstrijden meer. '+right+' Voor de volgende inschrijving verwacht je zonder hem '+
    risk.available+(risk.available===1?' inzetbare speler.':' inzetbare spelers.')+(risk.short?' Je hebt er vijf nodig.':'');
 }
 if(risk?.short)return 'Let op, na vertrek blijven er '+risk.available+' spelers '+(risk.later?'onder contract':'inzetbaar')+
   '. Je kunt hierdoor de inschrijving missen of een wedstrijd reglementair verliezen.';
 return modWorldMarket.deferred14(w,owner)?
  'Controleer de bezetting bij de overstap. Alleen getekende transfers liggen vast.':
  'Met minder dan vijf inzetbare spelers riskeer je reglementair verlies. Een opvolger is niet verzekerd.';
}
function pendingTerms14(o){
 if(o.state!=='counter'&&o.due>=164)return 'Bij akkoord vanaf '+dateLabel(w,164)+' sluit hij direct aan.';
 return 'Aansluiting vanaf '+dateLabel(w,164)+' · tot die datum blijft hij bij zijn club.';
}
function incomingAmount14(amount){
 const terms=w.incoming?.deal17?.options20;
 const p=me().roster.find(x=>x.id===w.incoming?.id);
 const share=p&&w.teams[p.sellOn?.club]?modWorldDeals.resaleShare(p,w.club,amount):0;
 const added=(share?' · '+cash(share)+' naar '+name(p.sellOn.club)+' uit eerdere doorverkoopafspraak · netto '+cash(amount-share):'')+
  (terms?.extra?' · '+cash(terms.extra)+' extra bij promotie van de koper':'');
 if(terms?.split)return cash(Math.ceil(amount/2))+' direct · '+cash(Math.floor(amount/2))+' volgend seizoen'+added;
 return (modWorldMarket.deferred14(w,w.club)?'Transfersom bij overstap vanaf '+dateLabel(w,164)+' · ':'Directe transfersom ')+cash(amount)+added;
}
function marketStep14(){
 if(w.finished)return '';
 if(ownPending(w))return jump('Overzicht','','Naar de wedstrijd');
 return btn('nextday',w.day>=end16(w)?'Seizoen afronden':'Volgende dag · '+dateLabel(w,w.day+1),'tiny');
}
function nextWindow14(){
 return w.finished?'Het seizoen is afgesloten.':'Directe clubtransfers zijn weer mogelijk van '+dateLabel(w,164)+' tot en met '+dateLabel(w,end16(w))+'. Nieuwe huur kan alleen met wedstrijden in de huurperiode.';
}
function bidDates14(){
 return '<div class="clauses20"><label><input id="today14" type="checkbox" aria-describedby="bidReply14"><span>Vandaag antwoord vragen<small>De speler kan ook voor een andere club kiezen.</small></span></label></div>'+
  '<small class="bidDates14" id="bidReply14" aria-live="polite"></small>';
}
function feedback29(o){
 const agreed=me().roster.some(p=>p.id===o.id);
 toast(o.name+' · '+(o.state==='counter'?(o.personal17?'Nieuwe looneis · '+cash(o.personal17)+'/wk':'Tegenbod · '+cash(o.ask)):
  o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':agreed?'Contract getekend':o.state==='open'?'Reactie rond '+dateLabel(w,o.due):'Geen akkoord')));
}
function preWhen42(day){
 return day===w.day?'vandaag':'op '+dateLabel(w,day);
}
function preSummary42(o){
 const role=modWorldDeals.roles17[o.role]||'';
 return esc(role)+' · '+quantity(o.years,'jaar','jaar')+' · '+cash(o.weekly)+'/wk'+
  '<small>'+cash(o.signing??o.sign)+' tekengeld '+(o.summer42?'betaald':'bij akkoord')+'</small>';
}
function preEntry42(owner,p){
 if(!owner||owner===w.club||owner==='free'||w.custom||w.unemployed20||p.contract!==1||p.loan||p.young42||p.coverSlot!=null)return '';
 const signed=modWorldMarket.agreement14(w,p);
 if(signed)return signed.summer42?'<div class="preNote42 pendingDeal14">'+esc(modUiPlayerProfile.moveText42(w,signed))+'</div>':'';
 if(w.finished)return '';
 const pending=w.preBids42?.find(o=>o.year===w.year&&o.id===p.id&&o.to===w.club);
 const open=modWorldMarket.preOpen42(w,p),first=Math.ceil(end16(w)/2);
 if(!open&&w.day>=first)return '';
 return '<div class="preNote42 pendingDeal14"><b>'+(pending?'Je voorcontract ligt bij de speler':'Laatste contractjaar')+'</b>'+
  '<small>'+(pending?'Besluit '+preWhen42(pending.due)+'.':open?'Zonder transfersom naar je club vanaf volgend seizoen.':
   'Een voorcontract kan vanaf '+dateLabel(w,first)+'. De speler sluit dan volgend seizoen aan.')+'</small>'+
  (open?btn('pre42:'+owner+':'+p.id,pending?'Voorstel bekijken':'Voorcontract aanbieden','a21-film'):'')+'</div>';
}
function preDesk42(){
 const t=me(),pending=(w.preBids42||[]).filter(o=>o.year===w.year),signed=modWorldMarket.summers42(w,t);
 const incoming=pending.filter(o=>o.to===t.id),outgoing=t.roster.filter(p=>modUiPlayerProfile.preDue42(w,t,p)!=null);
 if(!incoming.length&&!outgoing.length&&!signed.incoming.length&&!signed.outgoing.length)return '';
 const sent=incoming.map(o=>'<article class="bid17"><b>'+esc(o.name)+' · voorstel</b>'+
  '<small>'+esc(name(o.from))+' · besluit '+preWhen42(o.due)+'</small>'+preSummary42(o)+
  '<div class="actions">'+btn('pre42:'+o.from+':'+o.id,'Bekijk bod','tiny')+btn('dropPre42:'+o.id,'Intrekken','tiny')+'</div></article>').join('');
 const asked=outgoing.map(p=>'<article class="bid17"><b>'+esc(p.name)+' · interesse van elders</b>'+
  '<small>De speler beslist '+preWhen42(modUiPlayerProfile.preDue42(w,t,p))+'. Je kunt hem nog proberen te behouden.</small>'+
  btn('renew:'+t.roster.indexOf(p),'Verlenging bespreken','a21-film')+'</article>').join('');
 const confirmed=[...signed.incoming,...signed.outgoing.filter(o=>!modUiPlayerProfile.waiting45(w,o))].map(o=>{
  const arrival=o.to===t.id;
  return '<article class="bid17"><b>'+esc(o.name)+' · getekend</b><small>'+(arrival?'Komt van ':'Vertrekt naar ')+esc(name(arrival?o.from:o.to))+'</small>'+
   (arrival?preSummary42(o):'Blijft dit seizoen speelgerechtigd.')+
   btn(arrival?'bid:'+(modUiPlayerProfile.waiting45(w,o)?'free':o.from)+':'+o.id:'player:'+t.roster.findIndex(p=>p.id===o.id),'Spelersdossier','tiny')+'</article>';
 }).join('');
 return panel('Voorcontracten',quiet('Aansluiting en nieuw loon vanaf volgend seizoen. Geen transfersom.')+asked+sent+confirmed);
}
function preForm42(owner,id){
 const M=modWorldMarket,t=me(),seller=w.teams[owner]||modWorldAbroad.employer42(w,owner);
 const p=seller?.roster.find(x=>x.id===id);
 if(!p||seller===t||w.unemployed20||!M.preOpen42(w,p)||M.agreement14(w,p)){toast('Deze speler kan geen voorcontract meer tekenen.');return true}
 const pending=w.preBids42?.find(o=>o.year===w.year&&o.id===id&&o.to===t.id);
 const intro='<div class="employer42"><b>'+esc(p.name)+' · '+esc(seller.name)+'</b>'+
  '<span>Hij speelt dit seizoen uit bij zijn huidige club. Bij ondertekening betaal je direct het tekengeld. Zijn loon gaat volgend seizoen in.</span></div>';
 const back=btn('bid:'+owner+':'+id,'Terug naar profiel','a21-film');
 const old=pending?'<article class="bid17"><b>Besluit '+preWhen42(pending.due)+'</b>'+preSummary42(pending)+
  btn('dropPre42:'+p.id,'Voorstel intrekken','tiny')+'</article>':w.expiring42?.some(o=>o.id===id&&o.to===t.id)?
  quiet('Dit voorstel vervangt je eerdere belangstelling onder voorbehoud.'):'';
 const B=modWorldAbroad,q=B.contract42(w,t,null,p,pending?.years||3,pending?.role,pending?.sign);
 const {amountText42,readAmount42}=modUiShared;
 const input=(key,n,step)=>'<span class="euros42"><span aria-hidden="true">€</span><input id="'+key+'" inputmode="decimal" autocomplete="off" required aria-describedby="stepsPre42" data-euros="'+step+'" type="text" value="'+amountText42(n||0)+'"></span>';
 const choose=(key,items,val)=>'<select id="'+key+'">'+options(items,val)+'</select>';
 const fields='<div class="terms29">'+label('Weekloon vanaf volgend seizoen',input('prePay42',pending?.weekly??q?.weekly,1))+
  label('Tekengeld bij ondertekening',input('preSign42',pending?.sign??q?.fee,1000))+
  '<div class="role42">'+label('Looptijd',choose('preYears42',[1,2,3,4].map(y=>[y,y+' jaar']),pending?.years||3))+
  label('Selectierol',choose('preRole42',modWorldDeals.roles17.map((title,i)=>[i,title]),pending?.role??q?.role??4))+'</div>'+
  '<small id="stepsPre42">Weekloon per hele euro. Tekengeld in stappen van € 1.000.</small></div>';
 modal('Voorcontract','<div id="preForm42" class="border42">'+intro+old+fields+
  '<div id="preQuote42" aria-live="polite"></div>'+modUiTransferTerms.shortTerm42(w,t)+
  '<small>Je kunt intrekken tot de speler tekent. Het akkoord is bindend. Het blijft geldig als zijn huidige club failliet gaat. Het kan vervallen als jouw club failliet gaat, als de speler stopt of bij een belangenconflict. Het tekengeld blijft bij de speler.</small>'+
  '<button id="submitPre42" type="button" class="primary">'+(pending?'Voorstel wijzigen':'Voorcontract aanbieden')+'</button>'+back+'</div>');
 const send=$('#submitPre42'),quote=$('#preQuote42');
 const read=()=>({weekly:readAmount42($('#prePay42').value,1),sign:readAmount42($('#preSign42').value,1000),years:+$('#preYears42').value,role:+$('#preRole42').value});
 const row=(title,n,cls='')=>'<div class="bidLine42 '+cls+'"><span>'+title+'</span><b>'+cash(n)+'</b></div>';
 const warning=e=>'<p class="warning17" role="status">'+esc(e.reason)+(e.salary?' De speler vraagt '+cash(e.salary)+' per week.':'')+'</p>';
 function update(){
  const o=read(),wageOK=Number.isFinite(o.weekly)&&o.weekly>0,feeOK=Number.isFinite(o.sign);
  $('#prePay42').setAttribute('aria-invalid',String(!wageOK));$('#preSign42').setAttribute('aria-invalid',String(!feeOK));
  if(!wageOK||!feeOK){
   quote.innerHTML=warning({reason:wageOK?'Kies tekengeld vanaf nul in stappen van € 1.000.':'Kies een positief weekloon in hele euro’s.'});
   send.disabled=true;return;
  }
  const ask=B.contract42(w,t,null,p,o.years,o.role,o.sign),check=M.preCheck42(w,t,seller,p,o);
  const last=M.preReply44(w,t,seller,p,o,ask?.weekly);
  const reminder=last?quiet('Hij tekende '+preWhen42(last.day)+' niet voor '+cash(last.weekly)+' per week en '+
   cash(last.sign)+' tekengeld. '+esc(last.reason)+' Je staf verwacht volgend seizoen '+Math.round(last.current)+
   ' minuten speeltijd. '+(last.improved?'Je voorstel is veranderd.':'Dit lijkt op je eerdere bod.')):'';
  quote.innerHTML=reminder+'<div class="breakdown42"><div><h3>Bij ondertekening</h3>'+row('Clubkas nu',t.cash)+
   row('Transfersom',0)+row('Tekengeld voor de speler',-o.sign)+
   row('Over na tekengeld',t.cash-o.sign,t.cash<o.sign?'loss42':'left42')+'</div>'+
   '<div><h3>Vanaf volgend seizoen</h3>'+(ask?.weekly?row('Speler vraagt per week',ask.weekly):'')+
    row('Jouw bod per week',o.weekly)+row('Per seizoen van 52 weken',52*o.weekly,'sum42')+
    row('Loon over '+o.years+' jaar',52*o.weekly*o.years)+
    row('Totaal inclusief tekengeld',52*o.weekly*o.years+o.sign,'sum42')+'</div></div>'+(check.reason?warning(check):'');
  send.disabled=!!check.reason||!check.deal;
 }
 for(const field of document.querySelectorAll('#preForm42 input,#preForm42 select')){
  field.oninput=update;
  if(field.dataset.euros){
   field.onfocus=()=>field.select();
   field.onblur=()=>{const v=readAmount42(field.value,+field.dataset.euros);if(Number.isFinite(v))field.value=amountText42(v)};
  }
 }
 send.onclick=async()=>{
  if(submitting29||send.disabled)return;
  submitting29=true;send.disabled=true;
  try{
   const o=read();
   if(!modUiAccounts.confirm42(w,t,p,{fee:o.sign,weekly:o.weekly,years:o.years,start:end16(w),summer42:true})){send.disabled=false;return}
   const result=M.preBid42(w,t,seller,p,o);
   if(result.reason){quote.innerHTML=warning(result);send.disabled=false;return}
   await saveWorld(w);$('#sheet').close();render();window.scrollTo(0,0);
   toast('Voorcontract aangeboden · besluit '+preWhen42(result.due));
  }finally{submitting29=false}
 };
 update();return true;
}
function stepWarning42(p,buyer){
 if(p?.terms20?.step42!==true||p.loan||!buyer||!modWorldPrices.stepUp42(w,me(),buyer))return '';
 return '<p class="warning17">Deze club geldt als stap hoger. Je hebt medewerking beloofd bij een serieus, passend bod. Breek je die afspraak, dan schaadt dat het vertrouwen van de speler.</p>';
}
function foreignLoanButton44(t,p){
 return w.day<=26&&p.contract>=2?btn('lease44:'+t.id+':'+p.id,'Buitenlandse huurclub zoeken'):'';
}
function lease44(t,p){
 const B=modWorldAbroad;
 if(!p||!modWorldDeals.controls42(w,t)||w.day>26||p.contract<2){toast('Verhuur is niet meer mogelijk.');return true}
 modal('Buitenlandse verhuur','<section class="story26"><h3>'+esc(p.name)+'</h3>'+
  quiet('De buitenlandse werkgever schat de inzet in zijn eigen competitie. Er komen geen officiële clubminuten bij. De speler keert na dit seizoen terug. Er is geen koopoptie of tussentijds opzegrecht.')+
  label('Loonaandeel voor de huurclub','<select id="share44">'+options([[1,'100%'],[.75,'75%'],[.5,'50%'],[0,'0%']],1)+'</select>')+
  label('Geïnteresseerde werkgevers','<select id="dest44"></select>')+
  '<div id="leaseTerms44" aria-live="polite"></div><button id="submitLease44" class="primary">Voorstel goedkeuren</button></section>');
 const select=$('#dest44'),share=$('#share44'),send=$('#submitLease44');
 let offers=[];
 function show(){
  const o=offers.find(x=>x.t.id===select.value);
  send.disabled=!o;
  $('#leaseTerms44').innerHTML=o?line15('Huursom bij akkoord',cash(o.fee),esc(o.t.country))+
   line15('Eigen loonaandeel',cash(wage(p)*(1-o.bid.share))+'/week','De speler kiest bij de afhandeling van de biedingen.'):
   quiet('Er is nu geen passend voorstel met deze loonverdeling.');
 }
 function refresh(){
  const previous=select.value;
  offers=B.contacts44(w,t,p,+share.value);
  select.innerHTML=options(offers.map(o=>[o.t.id,o.t.country]),previous);
  show();
 }
 send.onclick=async()=>{
  if(send.disabled||submitting29)return;
  if(!B.lend44(w,t,p,+share.value,select.value)){refresh();toast('Het voorstel is gewijzigd.');return}
  submitting29=true;send.disabled=true;
  try{await saveWorld(w);$('#sheet').close();render();toast('Voorstel goedgekeurd. De speler beslist.')}
  finally{submitting29=false}
 };
 select.onchange=show;share.onchange=refresh;refresh();return true;
}
function borderDesk42(){
 const deals=[...(w.crossBids42||[]),...(w.expiring42||[])].filter(o=>[o.to,o.from].includes(w.club));
 if(!deals.length)return '';
 return panel('Internationale voorstellen',deals.map(o=>{
  const incoming=o.from===w.club;
  const p=talent29.sourceOf(w,o.id).p;
  return '<article class="bid17"><b>'+esc(p?.name||'Speler')+' · '+cash(o.fee)+'</b><small>'+esc(name(incoming?o.to:o.from))+
   ' · '+(o.expiry?'Bij contracteinde · onder voorbehoud':(o.loan?'Huur':'Transfer')+' · beslissing '+dateLabel(w,o.due))+'</small>'+
   (incoming&&!o.loan&&!o.expiry&&p?.terms20?.step42===true?stepWarning42(p,modWorldAbroad.employer42(w,o.to)):'')+
   (incoming&&o.loan?quiet('Tot het seizoenseinde · '+Math.round(100*o.share)+'% loon voor de huurclub · geen koopoptie of opzegrecht'):'')+
   (incoming?(o.authorized?quiet('Toestemming verleend. De speler beslist.'):btn('allow42:'+o.id+':'+o.to,o.loan?'Verhuur goedkeuren':'Verkoop goedkeuren','primary tiny')):
    quiet(cash(o.weekly)+'/wk'+(o.loan?' · '+Math.round(100*o.share)+'% loon':' · '+o.years+' jaar · '+cash(o.sign)+' tekengeld')))+
   btn((o.expiry?'dropExpiry42:':'withdraw42:')+o.id+':'+o.to,incoming?'Weigeren':'Bod intrekken','tiny')+'</article>';
 }).join(''));
}
function foreign42(owner,id,loan=false,expiry=false){
 const B=modWorldAbroad,t=me(),s=B.employer42(w,owner),p=s?.roster.find(a=>a.id===id);
 if(!p){toast('De speler is inmiddels van club veranderd.');return true}
 const watched=w.watchlist?.some(x=>x.id===p.id);
 const report=modWorldRecruitment.report9(w,t,p);
 const agreement=modWorldMarket.agreement14(w,p);
 const closing=p.contract===1&&w.day>26&&!w.finished&&!agreement;
 expiry=closing&&(expiry||!windowOpen(w)&&!loan);
 const old=(expiry?w.expiring42:w.crossBids42)?.find(o=>o.to===t.id&&o.id===id&&!!o.loan===loan);
 const q=loan?null:B.contract42(w,t,expiry?null:s,p,old?.years||3,old?.role);
 const a=B.quote42(w,s,p,t,loan,old?.share??1);
 const {amountText42,readAmount42}=modUiShared;
 const input=(key,n,step=1000)=>'<span class="euros42"><span aria-hidden="true">€</span><input id="'+key+'" inputmode="decimal" autocomplete="off" spellcheck="false" required aria-describedby="steps42" data-euros="'+step+'" type="text" value="'+amountText42(n||0)+'"></span>';
 const select=(key,items,val)=>'<select id="'+key+'">'+options(items,val)+'</select>';
 const info=Object.entries(attributes).map(([k,v])=>'<span>'+esc(v)+'<b>'+range20(p,k)+'</b></span>').join('');
 const education=p.origin42?.code||modDataNations.LEAGUE[w.teams[p.school29?.[0]]?.country];
 const employer='<b>'+esc(s.name)+'</b><span>Niveau ca. '+Math.round(s.market42)+' · '+p.contract+' seizoen'+(p.contract===1?'':'en')+' contract</span>';
 const status='<div class="employer42">'+employer+'<span>'+(a.listed?'Bespreekbaar':'Vraag de club naar de voorwaarden')+'</span></div>';
 const inside='<div class="border42"><div class="identity42"><strong>'+range20(p,'rating')+'</strong><div><b>'+flag(p.nat)+esc(modDataNations.byCode[p.nat]?.n||p.nat)+' · '+p.age+' jr</b><small>'+esc(report.profile)+' · rapport '+report.confidence+'%</small></div></div>'+
  '<div class="abilities16">'+info+'</div>'+statRow29('Mogelijke piek',range20(p,'potential'))+
  modUiPlayerProfile.outlook44(w,p)+status+
  quiet('Opleiding · '+(modDataNations.byCode[education]?.n||'Onbekend')+' · '+(p.life20?.caps||p.caps15||0)+' interlands'+(modWorldInternationalDuty.awayOnDuty(w,p)?' · op interlandreis':''))+
  '<div class="actions">'+btn('watch:'+owner+':'+id,watched?'Ontvolgen':'Volgen','tiny')+btn('observe20:'+id,'Scout sturen','tiny')+btn('compare29:'+id,'Vergelijken','tiny')+'</div>'+
  preEntry42(owner,p)+
  (agreement?'':'<div class="actions">'+btn('bid:'+owner+':'+id,'Kopen',loan||expiry?'':'primary')+btn('rent42:'+owner+':'+id,'Huren',loan?'primary':'')+
   (closing?btn('expiry42:'+owner+':'+id,'Bij afloop onder voorbehoud',expiry?'primary':''):'')+'</div>')+
  (expiry?quiet('Je stelt een contract voor zonder transfersom. De speler kan verlengen of vertrekken. Komt hij vrij, dan doet je club bij de seizoensstart mee met dit bod. Er wordt nu niets afgeschreven.'):'');
 if(agreement){modal(p.name,inside+'</div>');return true}
 const problem=expiry?'':!windowOpen(w)?nextWindow14():a.reason&&(!Number.isFinite(a.release)||loan)?a.reason:'';
 const controls=loan?label('Jouw deel van het loon',select('outerShare',[[1,'100%'],[.75,'75%'],[.5,'50%'],[0,'0%']],old?.share??1)):
  label('Weekloon dat je biedt',input('outerPay',old?.weekly||q?.weekly,1))+label('Tekengeld voor de speler',input('outerSign',old?.sign??q?.fee))+
  '<div class="role42">'+label('Looptijd',select('outerYears',[1,2,3,4].map(y=>[y,y+' jaar']),old?.years||3))+
  label('Selectierol',select('outerRole',modWorldDeals.roles17.map((title,i)=>[i,title]),old?.role??q?.role??4))+'</div>';
 const note=expiry?'Tekengeld gaat per € 1.000 en weekloon per hele euro.':loan?'Vul de huursom in stappen van € 1.000 in.':'Bied per € 1.000 voor de transfersom en het tekengeld. Het weekloon gaat per hele euro.';
 const editor='<div class="terms29">'+(expiry?'':label(loan?'Huursom voor de club':'Transfersom voor de club',input('outerCost',old?.fee??a.ask)))+controls+
  '<small id="steps42">'+note+'</small></div>'+modUiTransferTerms.shortTerm42(w,t)+'<div id="outerProposal"></div>';
 modal(p.name,inside+(problem?quiet(problem):editor)+'</div>');
 if(problem)return true;
 const readField=el=>readAmount42(el.value,+el.dataset.euros);
 function read(){
  return {fee:expiry?0:readField($('#outerCost')),loan,expiry,...(loan?{share:+$('#outerShare').value}:
   {weekly:readField($('#outerPay')),years:+$('#outerYears').value,sign:readField($('#outerSign')),role:+$('#outerRole').value})};
 }
 const row=(name,n,cls='')=>'<div class="bidLine42 '+cls+'"><span>'+name+'</span><b>'+cash(n)+'</b></div>';
 const fields=Array.from(document.querySelectorAll('#sheet .border42 [data-euros]'));
 function quote(){
  let warning='';
  for(const field of fields){
   const value=readField(field),salary=field.id==='outerPay';
   const message=!Number.isFinite(value)||salary&&value<=0?(salary?'Vul een positief weekloon in hele euro’s in.':
    (field.id==='outerSign'?'Tekengeld':loan?'Huursom':'Transfersom')+' kan vanaf € 0 en alleen per € 1.000.'):'';
   field.setCustomValidity(message);field.setAttribute('aria-invalid',String(!!message));
   warning||=message;
  }
  if(warning){$('#outerProposal').innerHTML='<p class="warning17" role="status">'+warning+'</p>';return}
  const o=read(),now=B.quote42(w,s,p,t,loan,o.share);
  const c=loan?null:B.contract42(w,t,expiry?null:s,p,o.years,o.role,o.sign);
  const weekly=loan?wage(p)*o.share:o.weekly;
  const fee=o.fee+(o.sign||0);
  const permitted=modWorldMarket.permitBid11(w,t,o.fee,o.sign,weekly);
  const reason=!permitted.ok?permitted.reason:(!loan&&!c?.willing?c?.reason||'Controleer de voorwaarden.':'');
  const asking=loan?'De club vraagt als huursom':'De club vraagt voor de transfer';
  const diff=(bid,ask)=>!Number.isFinite(ask)?'':Math.abs(bid-ask)<0.000005?'Je biedt precies dit bedrag.':
   'Je biedt '+cash(Math.abs(bid-ask))+(bid<ask?' minder.':' meer.');
  $('#outerProposal').innerHTML='<div class="breakdown42" aria-live="polite">'+
   '<div><h3>Wat vragen ze?</h3>'+(expiry?row('Bij afloop naar de club',0):row(asking,now.ask)+'<small>'+diff(o.fee,now.ask)+'</small>')+
   (!loan&&c?row('De speler vraagt per week',c.weekly)+'<small>'+diff(weekly,c.weekly)+'</small>':'')+'</div>'+
   '<div><h3>Eenmalig bij de overstap</h3>'+row('Je clubkas nu',t.cash)+row(loan?'Huursom':'Transfersom',-o.fee)+
   (loan?'':row('Tekengeld',-o.sign))+row(expiry?'Bij ondertekening':'Je betaalt direct',fee,'sum42')+
   row(expiry?'Saldo bij gelijkblijvende kas':'Over in de clubkas',t.cash-fee,t.cash<fee?'loss42':'left42')+'<small>Pas bij de overstap gaat het geld van je rekening. Het loon betaal je daarna.</small></div>'+
   '<div><h3>Loon dat jouw club betaalt</h3>'+row(loan?'Jouw deel per week':'Per week',weekly)+
   row(loan?'Tot de speler terugkeert':'Per seizoen van 52 weken',weekly*52*(loan?1-modWorldDeals.portion11(w):1),'sum42')+
   (loan?'<small>De huur eindigt na dit seizoen. Je hebt geen koopoptie.</small>':'<small>Het vaste loon staat los van de transfersom en het tekengeld.</small>')+
   '</div></div>'+
   (reason?quiet(reason):modUiAccounts.commitment42(w,t,p,{years:o.years||1,weekly,fee,loan,share:o.share,...(expiry?{start:end16(w)}:{})})+
    '<div id="answer42" role="status"></div><button id="submitBorder42" type="button" class="primary">'+(old?'Bod wijzigen':'Bod uitbrengen')+'</button>');
  const send=$('#submitBorder42');
  if(send)send.onclick=async()=>{
   if(Array.from(document.querySelectorAll('.border42 input')).some(input=>!input.reportValidity())){toast('Controleer de bedragen.');return}
   send.disabled=true;
   const reply=B.submit42(w,t,s,p,read());
   if(reply.reason){
    $('#answer42').textContent=reply.reason+(reply.counter?' Tegenbod '+cash(reply.counter):reply.salary?' De speler vraagt nu '+cash(reply.salary)+' per week.':'');
    send.disabled=false;return;
   }
   await saveWorld(w);$('#sheet').close();render();toast(reply.expiry?'Voorstel opgeslagen voor het contracteinde.':'Bod ontvangen · besluit '+dateLabel(w,reply.due));
  };
 }
 for(const field of fields){
  field.onfocus=()=>field.select();
  field.onblur=()=>{const n=readField(field);if(Number.isFinite(n))field.value=amountText42(n)};
 }
 for(const el of document.querySelectorAll('#sheet .border42 input,#sheet .border42 select'))el.oninput=quote;
 quote();return true;
}
function transfer(){
 const incoming=w.incoming;
 const bidCard=incoming?panel('Bod op jouw speler'+(modWorldIncoming.all28(w).length>1?' · '+modWorldIncoming.all28(w).length+' open':''),'<b>'+esc(incoming.name)+'</b><p>'+esc(name(incoming.buyer))+' biedt '+cash(incoming.price)+(incoming.deal17?'</p><p>'+modWorldDeals.roles17[incoming.deal17.role]+' · '+quantity(incoming.deal17.years,'seizoen','seizoenen')+' · '+cash(incoming.deal17.weekly)+'/wk':'')+' · geldig t/m '+dateLabel(w,incoming.until)+'</p>'+stepWarning42(me().roster.find(p=>p.id===incoming.id),w.teams[incoming.buyer])+futureOffer14(w.club,true)+'<div class="actions">'+label('Doorverkoopwinst',clauseOptions)+'<small id="netBid14">'+esc(incomingAmount14(incoming.price))+'</small>'+btn('acceptincoming','Bod aannemen','primary')+(!incoming.countered?btn('counterincoming','Tegenprijs vragen'):'')+btn('declineincoming','Afwijzen')+'</div>','accent'):'';
 const o=w.offers.map((o,i)=>{
  const counter=o.state==='counter',personal=o.personal17;
  const ongoing=personal&&modWorldPlayerDialogue.find(w,me(),o,o.owner);
  const amount29=counter?o.ask:o.bid,instalment=o.flags?.split?Math.floor(amount29/2):0;
  const required29=amount29-instalment+(o.signing||0);
  const financial29='<small class="cash29">'+(modWorldMarket.deferred14(w,o.owner)&&o.due<164?'Depot bij akkoord ':'Direct bij akkoord ')+cash(required29)+
    (o.signing?' incl. '+cash(o.signing)+' tekengeld':'')+
    (instalment?' · '+cash(instalment)+' volgend seizoen':'')+
    (me().cash<required29?' · tekort '+cash(required29-me().cash):' · kas daarna '+cash(me().cash-required29))+'</small>';
  const rival28=w.tenders28?.find(x=>x.id===o.id&&x.buyer===o.rival?.id&&x.until>=w.day&&x.year===w.year);
  if(page15==='Tegenbod'&&!counter)return '';
  return '<article class="bid17"><b>'+esc(o.name||'Speler')+'</b><small>'+(o.owner==='free'?'Transfervrij':esc(name(o.owner))+' · bod '+cash(o.bid))+(o.sellOn?' · '+o.sellOn+'% van de doorverkoopwinst':'')+'</small><small>'+modWorldDeals.roles17[o.role17]+' · '+cash(o.week17)+'/wk · '+o.years+(o.years===1?' seizoen':' seizoenen')+'</small>'+
   (counter?'<strong>'+(personal?'Speler vraagt '+cash(personal)+'/week':'Club vraagt '+cash(o.ask))+'</strong><small>Reageer t/m '+dateLabel(w,o.expires)+(rival28?' · '+esc(name(rival28.buyer))+' heeft ook geboden':'')+'</small>':'<small>'+(o.wait20?o.wait20+' · ':'')+'Antwoord rond '+dateLabel(w,o.due)+' · geldig t/m '+dateLabel(w,o.expires)+'</small>')+
   financial29+modUiTransferTerms.counterPlan42(w,me(),o)+(modWorldMarket.deferred14(w,o.owner)?'<small>'+pendingTerms14(o)+'</small>':'')+
   '<div class="actions">'+(counter?(ongoing?'':btn('accept:'+i,personal?'Loon accepteren':'Som accepteren','primary tiny'))+
    (personal&&!o.payReply29?btn('package34:'+o.id,ongoing?'Gesprek hervatten':'Pakket wijzigen','tiny'):'')+
    (personal&&!ongoing&&!o.payReply29?btn('payreply29:'+o.id,'Loon verbeteren','tiny'):'')+(!personal&&!o.revised&&w.day<=o.expires&&o.ask-o.bid>1?btn('revise:'+i,'Tegenvoorstel','tiny'):''):'')+btn('cancel:'+i,'Intrekken','tiny')+'</div></article>';
 }).join('');
 const lastYear=marketFilter==='last'&&transferSection==='Markt';
 const rental=marketFilter==='loan'&&transferSection==='Markt';
 const rows=items=>items.map(({p,owner,quote})=>{
  const action=owner===w.club?'player:'+me().roster.indexOf(p):(rental&&owner.startsWith('ext')?'rent42:':'bid:')+esc(owner)+':'+esc(p.id);

  const listed=owner!=='free'&&w.teams[owner]&&position(w,w.teams[owner],p).listed;
  const later=owner!==w.club&&!owner.startsWith('ext')&&modWorldMarket.deferred14(w,owner),signed=modWorldMarket.agreement14(w,p);
  const pre=w.preBids42?.some(o=>o.year===w.year&&o.id===p.id&&o.to===w.club);
  const marker=p.loan&&owner!==w.club?'<em>Verhuurd'+(p.loan.end42?' tot '+dateLabel(w,p.loan.end42):'')+'</em>':signed?'<em>Vastgelegd · '+moveDate42(w,signed)+'</em>':
   pre?'<em>Voorstel loopt</em>':owner!=='free'&&owner!==w.club&&modWorldMarket.preOpen42(w,p)?'<em>'+(p.terms20?.extend?'Cluboptie':'Voorcontract')+'</em>':(w.offers.some(o=>o.id===p.id)||w.crossBids42?.some(o=>o.id===p.id&&o.to===w.club))?'<em>Bod loopt</em>':later?'<em>Vanaf '+dateLabel(w,164)+'</em>':'';
  const ask31=w.offers.find(o=>o.id===p.id&&o.owner===owner&&o.state==='counter'&&!o.personal17&&o.expires>=w.day)?.ask;
  const price=owner==='free'?'Transfervrij'+(p.prior20?.club?.startsWith('ext')?' · voorheen '+(modWorldAbroad.employer42(w,p.prior20.club)?.country||'buitenland'):''):(rental?'Huur ':'Waarde ')+cash(quote?.fee??feeEstimate(owner===w.club?p:modWorldRecruitment.report9(w,me(),p),owner));
  const weekly=quote?.weekly??(owner===w.club?wage(p):modWorldDeals.proposal(w,me(),p,w.teams[owner],3).weekly);
  return btn(action,'<span class="offerhead16"><b>'+range20(p,'rating')+'</b><span><strong>'+esc(p.name)+'</strong><small>'+flag(p.nat)+esc(owner===w.club?p.profile:modWorldRecruitment.observation42(w,me(),p).profile)+' · '+p.age+' jaar</small></span><span class="money16">'+price+'<small>'+(owner===w.club||rental?'Loon ':'Loon ± ')+cash(weekly)+'/wk</small>'+(Number.isFinite(ask31)?'<small>Vraagprijs '+cash(ask31)+'</small>':'')+'</span></span>'+
   '<span class="tags16">'+(owner==='free'?'':(owner.startsWith('ext')?flag(owner.slice(3)):crest(byId[owner]))+esc(name(owner)))+marker+(!signed&&listed?'<em>Te koop</em>':'')+(!signed&&(!p.loan||owner===w.club)&&quote?.tag?'<em>'+quote.tag+'</em>':'')+(!signed&&quote?.safe===false&&!['Club weigert','Geen akkoord','Zoekt vervanger','Buiten kaders'].includes(quote.tag)?'<em>Boven budget</em>':'')+'<span>'+(p.injuredUntil>w.day?'Geblesseerd':p.suspended20>w.day?'Geschorst':awayOnDuty(w,p)?'Interland':'Beschikbaar')+(p.contract?' · '+p.contract+' jr':'')+'</span></span>'+
   '<span class="abilities16">'+[['Potentie',range20(p,'potential')],['Kracht',range20(p,'power')],['Precisie',range20(p,'aim')],['Massa',range20(p,'mass')],['Conditie',range20(p,'stamina')]].map(([label,n])=>'<span>'+label+'<b>'+n+'</b></span>').join('')+'</span>'+(owner!==w.club?'<small>Scouting · '+Math.round(modWorldMarket.scouting20(w,p))+'% informatie</small>':'')+followNote(w,owner,p),'offer16')+
   (marketFilter==='watch'&&(p.loan||owner===w.club)?btn('watch:'+owner+':'+p.id,'Van volglijst halen','tiny'):'');
 }).join('');
 const international=preDesk42()+borderDesk42();
 const nav=international+modUiPlayerDialogue.list(w)+(banned(me(),w.year)?notice(w,me()):'')+marketPanel28()+futureDeals14(me(),['Biedingen','Transacties'].includes(transferSection));
 if(transferSection==='Markt'){
 return modWorldRecruitment.withViews14(w,()=>{
 const quick='<div class="deal-quick">'+[['all','Alles'],['buy','Kopen'],['loan','Huren'],['free','Vrij'],['international','Internationaal']].map(([key,title])=>btn('dealview:'+key,title,key===marketFilter?'active':'')).join('')+'</div>';
 if(rental&&windowOpen(w)&&!modWorldLoans.hasLoanFixtures14(w,me())){
  return nav+panel('Huurmarkt',marketClock14()+quick+quiet('Er staat geen wedstrijd meer op het programma waarvoor je een speler kunt huren. Bestaande koopopties blijven geldig.')+jump('Transfers','Huur','Huur en koopopties'));
 }
 if(rental&&(!windowOpen(w)||w.finished)){
  return nav+panel('Huurmarkt',marketClock14()+quick+
   (w.finished?'':quiet('Je kunt nu al kopen voor de volgende periode. Voor directe versterking kun je terecht bij vrije spelers en je eigen jeugd.')+
   '<div class="actions">'+btn('freeMarket14','Vrije spelers','primary')+jump('Scout','Jeugd','Eigen jeugd')+'</div>'));
 }
 const free=()=>w.free.filter(p=>!modWorldMarket.agreement14(w,p)).map(p=>({p,owner:'free'}));
 const external=()=>modWorldAbroad.schools42(w).flatMap(t=>t.roster.filter(p=>!p.young42).map(p=>({p,owner:t.id})));
 const pool=marketFilter==='watch'?watchedPlayers(w):marketFilter==='free'?free():marketFilter==='international'?[...external(),...free().filter(({p})=>p.prior20?.club?.startsWith('ext')||p.origin42)]:
  [...Object.values(w.teams).filter(t=>t!==me()).flatMap(t=>t.roster.map(p=>({p,owner:t.id}))),...external(),...free()];
 const candidates=[];
 modWorldFinance.withBridge44(w,me(),()=>{
 for(const item of pool){
  const {p,owner}=item;
  if(marketFilter==='buy'&&owner==='free'||lastYear&&(owner==='free'||p.contract!==1||p.loan||p.coverSlot!=null))continue;
  if(marketFilter==='listed'&&(owner==='free'||!(w.teams[owner]?position(w,w.teams[owner],p).listed:modWorldAbroad.quote42(w,modWorldAbroad.employer42(w,owner),p,me()).listed)))continue;
  if(marketFilter==='exit17'&&p.mood17?.state!==3&&p.mood17?.request!=='Transfer'||marketFilter==='bench17'&&(!(p.mood17?.recent.length>=5)||modWorldDeals.rate17(p)>=.29))continue;
  if(!['watch','all','international','loan','budget','buy','last','listed','bench17','exit17'].includes(marketFilter)&&!(marketFilter==='free'?owner==='free':marketFilter==='young'?p.age<=23:modWorldRecruitment.observation42(w,me(),p).profile===marketFilter))continue;
  if(!matchesDetail(w,p,owner,marketDetail)||!matchesMinima(p,marketMinima,w)||marketCountry&&(owner==='free'?(w.teams[p.prior20?.club]||modWorldAbroad.employer42(w,p.prior20?.club))?.country!==marketCountry:(w.teams[owner]||modWorldAbroad.employer42(w,owner))?.country!==marketCountry))continue;
  if(marketText&&!(p.name+' '+name(owner)+' '+(modDataNations.byCode[p.nat]?.n||'')+' '+(owner==='free'&&p.prior20?.club?name(p.prior20.club):'')).toLocaleLowerCase('nl').includes(marketText.toLocaleLowerCase('nl')))continue;
  const estimate=lastYear?modWorldRecruitment.report9(w,me(),p):null;
  const quote=lastYear?{fee:value(estimate),cost:modWorldDeals.contractQuote(estimate,3).fee,weekly:modCorePlayers.scale11(modWorldMarket.guess20(w,p,'rating')[2])}:marketFilter==='watch'&&owner===w.club?
   {fee:value(p),cost:0,weekly:wage(p),tag:p.loan?'Gehuurd':'Eigen speler'}:marketQuote(w,owner,p,rental);
  if(!quote||marketFilter==='budget'&&(quote.safe===false||quote.safe==null&&quote.cost>modWorldFinance.bridgeRoom44(w,me(),quote.weekly,quote.cost))||marketFee!==''&&quote.fee>Number(marketFee)||marketWage!==''&&quote.weekly>Number(marketWage))continue;
  candidates.push({p,owner,quote});
 }
 const need42=modWorldRecruitment.recruitmentNeed(me(),{...modWorldRecruitment.view14(w,me()),spendable44:modWorldFinance.bridgeRoom44(w,me())});
 // Rank the candidates on the scout's report, using exactly the same observations as the filters.
 for(const row of candidates){
  const {p,quote}=row,guess=k=>modUiTransferTerms.guess20(w,p,k)[2];
  if(marketSort==='fit'){
   const estimate=modWorldRecruitment.report9(w,me(),p);
   row.fit=-modWorldRecruitment.recruitScore(me(),estimate,quote.cost,need42,rental)+(quote.cost>need42.depth.spendable44||quote.safe===false?24:0);
   if(marketNeed)row.need=needsScore({age:p.age,power:guess('power'),aim:guess('aim'),mass:guess('mass'),stamina:guess('stamina'),potential:guess('potential')},marketNeed);
  }else if(marketSort==='value')row.worth=value(modWorldRecruitment.report9(w,me(),p));
  else if(['rating','potential',...Object.keys(attributes)].includes(marketSort))row.grade=guess(marketSort);
 }
 });
 const rank=(a,b)=>marketSort==='weekly'?a.quote.weekly-b.quote.weekly:marketSort==='value'?a.worth-b.worth:marketSort==='contract'?a.p.contract-b.p.contract:marketSort==='price'?a.quote.cost-b.quote.cost:marketSort==='age'?a.p.age-b.p.age:marketSort==='fit'?a.fit-b.fit:b.grade-a.grade;
 candidates.sort((a,b)=>(marketNeed&&marketSort==='fit'?b.need-a.need:0)||rank(a,b));
 const pages=Math.max(1,Math.ceil(candidates.length/12));marketPage=Math.min(marketPage,pages-1);
 const search='<div class="market-search"><input id="markettext" aria-label="Speler of club" placeholder="Speler of club" value="'+esc(marketText)+'">'+btn('findmarket','Zoek')+'</div>';const finder=label('Werkland','<select id="marketcountry">'+options([['','Alle landen'],...nations.map(x=>[x.n,x.n]).sort((a,b)=>a[1].localeCompare(b[1]))],marketCountry)+'</select>')+label('Sorteren','<select id="marketsort">'+options([['fit','Past bij je team'],['rating','Rating'],['price',rental?'Huursom ↑':'Waarde + tekengeld ↑'],['age','Jongste eerst'],['potential','Potentieel'],['weekly','Loon ↑'],['value','Waarde ↑'],['contract','Looptijd ↑'],...Object.entries(attributes)],marketSort)+'</select>');
 const needs='<div class="budget16">'+label('Gewenst spelersprofiel','<select id="marketneed">'+options([['','Geen voorkeur'],['anchor','Zwaar en fit anker'],['creator','Precieze spelverdeler'],['shooter','Krachtige afmaker'],['talent','Groeipotentieel']],marketNeed)+'</select>')+label((rental?'Max. huursom':'Max. indicatie¹')+' (€)','<input id="marketfee" inputmode="numeric" placeholder="Onbeperkt" type="number" min="0" value="'+esc(marketFee!==''?Math.round(marketFee*1000):'')+'">')+label('Max. loon p/w (€)','<input id="marketwage" inputmode="numeric" placeholder="Onbeperkt" type="number" step="1" min="0" value="'+esc(marketWage!==''?Math.round(marketWage*1000):'')+'">')+'</div><div class="extra16" hidden>'+detailedFilters(w,marketDetail)+'</div><div class="stats8" hidden>'+minimaForm(marketMinima)+'</div>';
 const count8=Object.keys(marketDetail).length+[marketCountry,marketNeed,marketFee,marketWage,marketSort==='fit'?'':marketSort].filter(v=>v!=='').length+Object.values(marketMinima).filter(Boolean).length;
 const filters=search+'<div class="league-choice marketTools8">'+('<select id="marketfilter" aria-label="Kandidaten">'+options([['all','Alle kandidaten'],['international','Internationaal'],['buy','Onder contract'],['last','Laatste contractjaar'],['listed','Op transferlijst'],['exit17','Wil vertrekken'],['bench17','Weinig speeltijd'],['watch','Mijn volglijst'],['young','23 jaar en jonger'],['loan','Te huur'],['free','Vrije spelers'],['budget','Binnen budget'],...['Afmaker','Regisseur','Anker','Loper','Allrounder'].map(x=>[x,x])],marketFilter)+'</select>')+btn('showfilters','<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h4m6 0h8M3 18h8m6 0h4M10 3v6m4 6v6"/></svg>Filters'+(count8?' · '+count8:''),'marketToggle8'+(count8?' sel':'')).replace('<button ','<button aria-controls="more-filters" aria-expanded="false" ')+'</div><div id="more-filters" hidden><div class="pills15">'+btn('filterpane:main','Budget','sel')+btn('filterpane:extra','Speler')+btn('filterpane:stats','Kwaliteit')+'</div><div class="search16">'+finder+'</div>'+needs+'<small id="warn8" role="alert"></small><div class="actions">'+btn('applyfilters','Toon spelers','primary')+btn('clearfilters','Wissen')+'</div></div>';
 const outlook=budgetForecast(w,me());
 const clock31=w.finished?'Seizoen afgesloten':lastYear?'Voorcontract · aansluiting volgend seizoen':windowOpen(w)?(w.day===26||w.day===end16(w)?'Deadline vandaag':'Nog '+quantity((w.day<=26?26:end16(w))-w.day,'dag','dagen')+' · '+dateLabel(w,w.day<=26?26:end16(w))):'Aansluiting vanaf '+dateLabel(w,164);
 const more31=nav&&!international&&!modWorldIncoming.all28(w).length&&!w.offers.some(o=>o.state==='counter')&&!banned(me(),w.year)&&w.day!==26&&w.day!==end16(w)?'<details class="hub31"><summary>Interesse en transferzaken</summary>'+nav+'</details>':nav;
 return more31+panel('Transfermarkt','<div class="market-summary"><b>'+cash(me().cash)+'</b><small>'+quantity(candidates.length,'kandidaat','kandidaten')+'</small></div><details class="clock31"><summary>'+clock31+'</summary>'+marketClock14()+'<div class="market-outlook">'+quantity(me().roster.length,'speler')+' · Verwacht saldo aan het eind van het seizoen '+cash(outlook?.closing??me().cash)+'</div>'+(rental?'':marketFilter==='free'?'<small>Geen transfersom. Loon en tekengeld zijn schattingen voor drie jaar. Vraag de speler om zijn voorwaarden.</small>':'<small>¹ Het prijsfilter gebruikt de marktwaarde. De verkoper bepaalt zijn vraagprijs. Loon en tekengeld zijn schattingen voor drie jaar. Open een dossier om de persoonlijke voorwaarden te bespreken.</small>')+'</details>'+(w.offers.length||!w.finished&&(w.day===26||w.day>=break15())?'<div class="actions">'+(w.offers.length?jump('Transfers','Verstuurd','Lopende biedingen · '+w.offers.length):'')+marketStep14()+'</div>':'')+quick+
  (lastYear?'<div class="pendingDeal14"><b>Laatste contractjaar</b><span>'+(!w.finished&&w.day>=Math.ceil(end16(w)/2)?'Open een dossier om een voorcontract voor volgend seizoen te bespreken.':'Voorcontracten zijn mogelijk vanaf '+dateLabel(w,Math.ceil(end16(w)/2))+'.')+' Geen transfersom. De waarde is een schatting voor een gewone koop.</span></div>':!w.finished&&w.day>=Math.ceil(end16(w)/2)?btn('dealview:last','Voorcontracten · zoek laatste contractjaar','a21-film'):'')+filters+'<div class="sort31"><select id="sort31" aria-label="Direct sorteren"></select><details><summary>Spelersprofiel</summary>'+quickNeeds(marketNeed)+'</details></div>'+(count8?'<div class="applied8"><small id="applied8"></small>'+btn('clearfilters','Wis alles','tiny')+'</div>':'')+(rental?'<small>Huur tot de zomer bij 100% loonbijdrage.</small>':'')+'<div class="list">'+(rows(candidates.slice(marketPage*12,marketPage*12+12))||'<div class="none8"><b>Geen spelers gevonden</b><small>Filters gebruiken geschatte kwaliteiten. Vrije spelers hebben geen werkland. Zoek jeugd via Scouting. Wis de filters om opnieuw te beginnen.</small>'+(count8?'':btn('clearfilters','Toon iedereen','tiny'))+'</div>')+'<div class="actions">'+(marketPage?btn('marketpage:'+(marketPage-1),'‹ Vorige','tiny'):'')+'<small>'+quantity(candidates.length,'kandidaat','kandidaten')+' · '+(marketPage+1)+'/'+pages+'</small>'+(marketPage+1<pages?btn('marketpage:'+(marketPage+1),'Volgende ›','tiny'):'')+'</div>'+'</div>');
 });
 }
 if(transferSection==='Transacties'){
  const recent=w.deals||[],list=items=>items.slice(0,80).map(d=>'<div class="row"><div class="grow"><b>'+esc(d.name)+'</b><small>S'+d.year+' · '+dateLabel({year:d.year,aug16:w.aug16||d.year<=w.lastAug16},d.day)+' · '+esc(d.type)+' · '+esc(d.from==='free'?'Vrije markt':name(d.from))+' → '+esc(name(d.to))+(d.share?' · '+cash(d.share)+' naar '+esc(name(d.beneficiary)):'')+'</small></div><b>'+cash(d.fee)+'</b></div>').join('')||'<p>Nog geen afgeronde deals.</p>';
  return nav+panel('Jouw transacties',list(recent.filter(d=>d.from===w.club||d.to===w.club||d.beneficiary===w.club)))+panel('Wereldmarkt',list(recent.filter(d=>d.from!==w.club&&d.to!==w.club&&d.beneficiary!==w.club)));
 }
 if(transferSection==='Biedingen'){
  const listed=saleListings(w);
  if(page15==='Ontvangen')return nav+(bidCard||panel('Ontvangen biedingen',quiet('Er zijn geen openstaande koopbiedingen op jouw spelers.')+jump('Transfers','Te koop','Transferlijst')))+queue28();
  if(page15!=='Te koop')return nav+panel(page15==='Tegenbod'?'Actie nodig · tegenbiedingen':'Verstuurde biedingen',(o||(w.offers.length?quiet('Je wacht nog op een reactie.')+jump('Transfers','Verstuurd','Bekijk je biedingen'):quiet('Geen lopende koopbiedingen.')+jump('Transfers','Bodarchief','Afgehandelde biedingen')))+'<div class="actions">'+marketStep14()+'</div>');
  return nav+panel('Op de transferlijst',marketClock14()+(listed.length?listed.map(({listing,player})=>'<div class="row"><span class="grow">'+esc(player.name)+'<small>Vraagprijs '+cash(listing.ask)+'</small></span>'+btn('listplayer:'+player.id,'Wijzigen','tiny')+'</div>').join(''):'<p>Je kunt een speler vanuit zijn profiel aanbieden.</p>'));
 }
 if(transferSection==='Scouting')return nav+panel('Scoutingcentrum','<div class="actions">'+jump('Scout','Zoeken','Zoeken','primary')+jump('Scout','Jeugd','Jeugdopleiding')+jump('Scout','Vergelijken','Vergelijken')+jump('Scout','Tegenstander','Tegenstander')+'</div>')+reports21();

}
function competition(){
 if(w.custom)return panel('Eigen competitie',leagueView(w.fixtures,roundMode,round,standingsHtml(modWorldCompetitions.decided21(w,'custom',table(w.custom,w.fixtures.filter(f=>f.type==='custom'),w.teams)))+w.fixtures.filter(f=>f.tie21==='custom').map(fixtureRow).join(''),fixtureRow));
 const sub=['Stand','Beker','Europa','Coëfficiënten','Interlands','Historie'];
 let body='';
 if(compTab==='Stand'){
 const rows=div===4?null:standings(w,nation,div);
 const selectors=tiers15();
 const fixtures=w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div);
 body=selectors+(rows?leagueView(fixtures,roundMode,round,standingsHtml(rows,div)+formGuide31(rows,fixtures)+quiet('Punten, doelsaldo, goals en dan de onderlinge stand. Bij een gedeelde beslissende plaats volgt een extra duel, zo nodig met verlenging en strafschoppen.')+w.fixtures.filter(f=>f.tie21==='league:'+nation+'/'+div).map(fixtureRow).join('')+(div===0||rows.some(r=>r.id===w.winners?.[nation])?europeanPlaces(w,nation):'')+disciplinaryList(w,nation),fixtureRow):waitingRoom(w,nation)+w.fixtures.filter(f=>f.type==='wait'&&f.code===nation||f.tie21==='wait:'+nation).map(fixtureRow).join(''));
 }else if(compTab==='Coëfficiënten'){
 body=coefficients(w);
 }else if(compTab==='Europa'){
 body=tournamentView(w,standingsHtml,fixtureRow);
 }else if(compTab==='Beker'){
 const ties=w.fixtures.filter(f=>f.type==='cup'&&f.code===nation);
 const latest=Math.max(...ties.map(f=>f.stage));
 const stages=['Voorronde','Laatste 32','Achtste finales','Kwartfinales','Halve finales','Finale'];
 body=
  stages.map((label,i)=>{const round=ties.filter(f=>f.stage===i);return round.length?'<details '+(i===latest?'open':'')+'><summary>'+label+'</summary>'+round.map(fixtureRow).join('')+'</details>':''}).reverse().join('');
 }else if(compTab==='Interlands'){
 body=nationalCentre(w,internationalFocus||w.coach||'n'+LEAGUE[me().country],rankingPage,fixtureRow,standingsHtml);
 }else{
 body=archiveView(w,archiveYear,archiveClub||w.club);
 }
 return panel(nation,countries15()+cabinet32.entry(compTab==='Beker'?'cup/'+nation:compTab==='Stand'?'league/'+nation+'/'+div:'')+body);
}
const paths15={
 keys21:'M14 13a5 5 0 1 0-3-3L3 18v3h4v-3h3v-3h2z M16 7h1',

 menu:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',
 team:'M15 21v-2a6 6 0 00-12 0v2 M13 7a4 4 0 11-8 0 4 4 0 018 0 M17 4q6 3 0 7 M18 14q4 1 4 6',
 tactics:'M3 3h18v18H3z M3 12h18 M15 12a3 3 0 11-6 0 3 3 0 016 0 M8 3v3h8V3 M8 21v-3h8v3',
 swap:'M3 7h17l-4-4 M21 17H4l4 4 M16 11l4-4 M8 13l-4 4',
 chart:'M4 20V10h3v10z M11 20V4h3v16z M18 20v-7h3v7z',
 calendar:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h2 M14 14h2 M7 17h2',
 cup:'M7 3h10v6q0 6-5 6T7 9z M7 5H3q0 7 5 7 M17 5h4q0 7-5 7 M12 15v5 M7 21h10',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 world:'M22 12a10 10 0 11-20 0 10 10 0 0120 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7',
 bank:'M2 9l10-6 10 6z M5 12v6 M12 12v6 M19 12v6 M3 21h18',
 cash:'M19 5a8 8 0 100 14 M3 10h12 M3 14h11',
 coach:'M3 7h18v14H3z M8 7V3h8v4 M3 12q9 4 18 0 M12 13v3',
 past:'M4 7a9 9 0 11-1 8 M3 3v5h5 M12 7v5l4 2',
 file:'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h4',
 heart:'M3 11V8a5 5 0 019-3 5 5 0 019 3q0 6-9 13l-6-6 M2 12h5l2-4 3 8 2-4h5',
 search:'M17 10a7 7 0 11-14 0 7 7 0 0114 0 M15 15l6 6',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',
 list:'M4 5h1 M4 12h1 M4 19h1 M9 5h11 M9 12h11 M9 19h11',
 up:'M3 18l7-7 4 4 7-10 M14 5h7v7',
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 mark:'M6 3h12v18l-6-4-6 4z',
 flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
 in:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
 out:'M12 16V3M7 8l5-5 5 5 M4 15v5h16v-5'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths15[k]+'"/></svg>';
const hubs={
 Eigendom:['keys21','Eigendom','Belangen:bank|Mijn clubs:heart|Aandelen:chart|Oprichten:star|Spelers:team|Beleid:shield|Organisatie:team|Staf:coach|Overleg:mail|Wedstrijden:cup|Boekingen:past'],
 Wereld:['world','Wereld','Nieuws:mail|Clubprestige:cup|Toezicht:bank|Reputatie:chart|Spelers:team|Trainers:coach|Prijzen:cup|Records:star|Transfers:swap|Archief:past'],
 Scout:['search','Scouting','Zoeken:search|Jeugd:team|Rapporten:file|Shortlist:mark|Vergelijken:chart|Tegenstander:shield'],
 Selectie:['team','Selectie','Spelers:team|Planning:calendar|Vergelijken:chart|Kleedkamer:mail|Rollen:coach|Ratings:star|Waarde:cash|Fitheid:heart|Groei:up|Prestaties:chart|Contracten:file|Landen:flag'],
 Tactiek:['tactics','Tactiek','Opstelling:tactics|Voorbereiding:calendar|Oefenduels:shield'],
 Transfers:['swap','Transfers','Markt:search|Ontvangen:in|Verstuurd:out|Tegenbod:swap|Scouting:world|Rapporten:file|Shortlist:mark|Te koop:list|Huur:team|Bodarchief:past|Transacties:cash'],
 Kalender:['calendar','Kalender','Agenda:list|Maand:calendar|Verjaardagen:star'],
 Competities:['cup','Competities','Competitie:list|Beker:cup|Coëfficiënten:chart|Play-offs:up|Wachtkamer:team|Cijfers:chart|Kampioenen:star'],
 Europa:['star','Europa','Poule & KO:cup|Deelnemers:team|Coëfficiënten:chart|Prestaties:flag|Winnaars:star'],
 Interlands:['flag','Interlands','Toernooien:cup|Landen:flag|Selecties:team|Ranglijst:list|Oproepen:mail|Winnaars:star'],
 Bestuur:['bank','Clubbeheer','Bestuur:shield|Overleg:mail|Directie:coach|Supporters:heart|Club:bank|Accommodatie:tactics|Erelijst:cup'],
 Geld:['cash','Financiën','Overzicht:cash|Toezicht:shield|Boekhouding:list|Prognose:up|Contracten:file|Transfers:swap|Premies:star|Verslagen:past|Afspraken:file|Clubs:world'],
 Trainer:['coach','Trainer','Profiel:coach|Contract:file|Gesprekken:mail|Vacatures:search|Vermogen:cash|Investeringen:chart|Cijfers:chart|Loopbaan:past|Ranglijst:cup|Aanbod:mail'],
 Statistieken:['chart','Statistieken','Team:shield|Spelers:team|Competitie:cup|Interlands:world'],
 Historie:['past','Historie','Seizoenen:calendar|Prijzen:cup|Beoordeling:shield'],
 Inbox:['mail','Inbox','Post:mail']
};
let page15='',trail=[],sort15='',asc=false,filter15='',cup15=0,tour15=0,group15=0,year15=0,bid15='',mail15='Alles',region15='',part15=0;
function routes(k){
 const list=hubs[k]?.[2].split('|').map(v=>v.split(':'))||[];
 if(k==='Eigendom'){
  if(w?.owner21?.active)list.unshift(['Mijn club','home']);
  if(w?.owner21?.active||w?.owner21?.foundings?.length)list.push(['Clubhistorie','past']);
 }
 if(k==='Bestuur'&&isOwnerDesk42())return list.filter(([p])=>!['Bestuur','Overleg'].includes(p));
 return list;
}
const jump=(k,p,label,style='tiny')=>btn('go15:'+k+':'+p,label,style);
const quiet=t=>'<p class="muted">'+esc(t)+'</p>';
const empty15=(html,t='Nog geen gegevens voor dit seizoen.')=>html||quiet(t);
const tabs15=(act,items,current)=>'<div class="pills15">'+items.map(([id,text])=>btn(act+':'+id,text,String(current)===String(id)?'sel':'')).join('')+'</div>';
const line15=(a,b,c='',action='')=>{
 const body='<span>'+a+(c?'<small>'+c+'</small>':'')+'</span><strong>'+b+'</strong>';
 return action?btn(action,body,'item15'):'<div class="item15">'+body+'</div>';
};
const sum15=a=>a.reduce((s,n)=>s+n,0);
const amount15=n=>Math.abs(n)<1000?cash(n):'€ '+(n/1000).toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/,00$/,'')+' mln';
const stats15=(...pairs)=>'<div class="nums15">'+pairs.map(([label,val])=>'<div><small>'+label+'</small><b>'+val+'</b></div>').join('')+'</div>';
function badge15(k){
 const a=me().roster,counts={Selectie:a.filter(p=>p.injuredUntil>w.day||p.mood17?.state>=2).length,Transfers:modWorldIncoming.all28(w).length+w.offers.filter(o=>o.state==='counter').length,Inbox:w.news.filter(n=>!n.read&&n.year===w.year).length,Trainer:modWorldCoachTalk.active(w).length,Interlands:a.filter(p=>awayOnDuty(w,p)).length,Geld:a.filter(p=>!p.loan&&p.contract===1).length};
 return counts[k]?'<i class="badge15">'+counts[k]+'</i>':'';
}
let pick20=0,filter20='',page20=0,query20='',scout20={};
const list20=()=>Object.values(w.teams);
const nav20=(k,keys,current)=>tabs15(k,keys.map(x=>[x,x||'Alles']),current);
const show20=(h,html)=>panel(h,html);
const value20=x=>Math.round(x).toLocaleString('nl-NL');
function byPlayer20(id){
 for(const t of list20()){const p=t.roster.find(p=>p.id===id);if(p)return {t,p}}
 const p=w.free.find(x=>x.id===id);return p?{p}:{}
}
function switch20(g){
 const y=Math.min(pick20,g.yearly.length-1);
 if(y<0)return '';
 return '<div class="season20">'+btn('year20:'+Math.min(y+1,g.yearly.length-1),'‹','tiny')+'<label><select aria-label="Selecteer seizoen" id="year20">'+options(g.yearly.map((s,i)=>[String(i),'Seizoen '+s.year]),String(y))+'</select></label>'+btn('year20:'+Math.max(0,y-1),'›','tiny')+'</div>'
}
function slice20(rows,draw){
 const total=Math.ceil(rows.length/16),page=Math.max(0,Math.min(page20,total-1));
 return (rows.slice(page*16,page*16+16).map((x,i)=>draw(x,i+page*16)).join('')||quiet('Geen resultaten voor deze keuze.'))+(total<2?'':'<div class="season20">'+btn('list20:'+Math.max(0,page-1),'‹ Vorige','tiny')+'<small>'+(page+1)+' / '+total+'</small>'+btn('list20:'+Math.min(total-1,page+1),'Volgende ›','tiny')+'</div>')
}
const search20=()=>'<div class="market-search"><input type="search" id="query20" placeholder="Zoek op naam" aria-label="Zoek op naam" value="'+esc(query20)+'">'+btn('query20','Zoek')+'</div>';
const matchName20=x=>!query20||x.toLowerCase().includes(query20.toLowerCase());
// One read-only view over the season rows, event log and award tables.
// No profile HTML, derived totals, chart samples or rankings enter a save.
const loans26=new Set(['Huur','Verhuur']);
const moves26=new Set(['Aankoop','Verkoop','Transfer','Concurrerend bod','Koopoptie','Transfervrij',...loans26]);
const sale26=e=>moves26.has(e[2])&&!loans26.has(e[2])&&e[2]!=='Transfervrij'&&e[5]!=='free';
function amount26(entries){
 const recorded=entries.filter(e=>Number.isFinite(e[4])&&e[4]>=0);
 return !recorded.length?'Onbekend':cash(sum26(recorded,4))+(recorded.length<entries.length?' + onbekend':'');
}
const intl26=r=>r[2].startsWith('intl/');
const sum26=(rows,k)=>rows.reduce((v,r)=>v+(r[k]||0),0);
// The accumulator stores the sum of tenths and the number of ungraded games.
// Weight by graded appearances, never by the number of leagues or seasons.
function mean26(rows){
 const n=sum26(rows,3)-sum26(rows,24);
 if(n<=0||!sum26(rows,19))return null;
 return {value:(sum26(rows,19)/(10*n)).toFixed(2).replace('.',','),n};
}
function grades26(rows,total){
 const m=mean26(rows);
 if(!total&&!m)return '';
 return '<div class="grade26"><span>Gem. beoordeling<small>'+(m?m.n+' van '+quantity(total??sum26(rows,3),'duel')+' beoordeeld':'Geen cijfers beschikbaar')+'</small></span><b>'+(m?.value||'–')+'</b></div>';
}
const team26=id=>!id?'Onbekend':id==='free'?'Vrije markt':name(id)||'Zonder club';
const at26=(y,d)=>'S'+y+(d==null?'':' · '+dateLabel({year:y,aug16:y===w.year?w.aug16:w.history.find(h=>h.year===y)?.aug16},d));
function awards26(l){
 const out=[];
 for(const [y,d,k,id,,text] of l.events||[])if(k==='Prijs'&&text){
  for(const label of text.split(' · ')){
   const title=Object.hasOwn(LEAGUE,label)?'Beker '+label:label;
   if(!out.some(x=>x[0]===y&&x[1]===id&&x[2]===title))out.push([y,id,title]);
  }
 }
 return out;
}
function archivePlayer26(row){
 try{
  const life=JSON.parse(row[9]);
  return {...life,peak:row[4],gp:row[5],goals:row[6],caps:row[7]};
 }catch{return null}
}
function coachLink26(id,l){
 const key='ex'+id,t=list20().find(t=>t.boss20?.id===key);
 const country=Object.entries(w.globe20.nations).find(([,v])=>v.coach?.id===key)?.[0];
 const free=w.globe20.coaches.some(c=>c.id===key);
 if(!t&&!country&&!free&&w.hall32?.people[key])return line15('Trainersprofiel','Bekijk ›','Gestopt',cabinet32.route(key));
 if(t||country||free)return line15('Trainersprofiel','Bekijk ›',esc(t?.name||name(country)||'Beschikbaar als trainer'),t?'boss20:'+t.id:'coach22:free:'+key);
 return l.coach26?quiet('Na zijn spelerscarrière beschikbaar gekomen als trainer.'):'';
}
function linkBack26(){
 const d=$('#sheet');
 if(!d.open)return null;
 const nodes=[...d.childNodes],y=d.scrollTop,body=d.querySelector('.sheetbody'),b=body?.scrollTop;
 return ()=>{d.replaceChildren(...nodes);d.scrollTop=y;if(body)body.scrollTop=b};
}
function development26(p,l,known){

 const points=[],avg=a=>Math.round(a.reduce((s,n)=>s+n,0)/4);
 function put(t,r,label){
  if(!Number.isFinite(r)||r<1||r>99)return;
  points.push({t,r,label});
 }
 const done=new Set();
 for(const a of p?.development||[]){
  put(a.year,a.before,'S'+a.year+' · start');put(a.year+.9,a.after,'S'+a.year+' · einde');done.add(a.year);
 }
 for(const [y,,,attrs,delta] of l.progress12||[]){
  if(attrs?.length!==4)continue;
  if(delta?.length===4)put(y,avg(attrs.map((a,i)=>a-delta[i])),'S'+y+' · start');
  put(y+.9,avg(attrs),'S'+y+' · einde');done.add(y);
 }
 // Old rows are observations at a club, not guaranteed season endpoints.
 for(const [i,r] of (l.years||[]).entries())if(!done.has(r[0])&&(!p||r[0]!==w.year)){
  put(r[0]+.5+i*.0001,r[2],'S'+r[0]+' · '+team26(r[1]));
 }
 if(p){
  if(p.growth12?.year===w.year&&p.growth12.base?.length===4)put(w.year,avg(p.growth12.base),'S'+w.year+' · start');
  put(w.year+.9,overall(p),'S'+w.year+' · nu');
 }
 points.sort((a,b)=>a.t-b.t);
 
 if(!points.length&&l.final26?.length===4&&l.end26)put(l.end26+.9,avg(l.final26),'S'+l.end26+' · einde');
 const peak=Math.max(l.peak||0,...points.map(a=>a.r));
 if(!points.length)return quiet(peak?'Hoogste registratie '+peak+'. Geen meetreeks beschikbaar.':'Geen ratingmetingen beschikbaar.');
 // Scouting protects absolute abilities. Changes are relative to the first
 // observed rating, never retroactive guesses based on today's scout report.
 if(!known){
  const origin=points[0].r;
  for(const a of points)a.r-=origin;
 }
 const mark=n=>!known&&n>0?'+'+n:String(n);
 const heading=known?'Hoogste registratie '+peak:'Sinds de eerste meting '+mark(points.at(-1).r);
 const lo=Math.max(known?1:-102,Math.min(...points.map(a=>a.r))-4),hi=Math.min(known?99:102,Math.max(...points.map(a=>a.r))+4);
 const first=points[0],last=points.at(-1),X=a=>points.length===1?173:32+278*(a.t-first.t)/(last.t-first.t),Y=n=>112-94*(n-lo)/(hi-lo);
 const grid=[hi,Math.round((hi+lo)/2),lo].map(n=>'<path d="M29 '+Y(n)+' H316" stroke="#30495d"/><text x="3" y="'+(Y(n)+4)+'">'+n+'</text>').join('');
 const line=points.map((a,i)=>(!i||a.t-points[i-1].t>1.2?'M':'L')+X(a)+' '+Y(a.r)).join(' ');
 const markers=points.map(a=>'<circle cx="'+X(a)+'" cy="'+Y(a.r)+'" r="3" fill="#81f3ce"><title>'+esc(a.label)+' · '+mark(a.r)+'</title></circle>').join('');
 return '<div class="trend26"><b>'+heading+'</b><svg viewBox="0 0 324 142" role="img" aria-label="'+(known?'Rating':'Ratingverandering')+' van '+first.r+' naar '+last.r+'">'+grid+'<path d="'+line+'" stroke="#81f3ce" stroke-width="2.6" fill="none"/>'+markers+
 '<text x="30" y="134">S'+Math.floor(first.t)+'</text>'+(Math.floor(last.t)!==Math.floor(first.t)?'<text x="314" text-anchor="end" y="134">S'+Math.floor(last.t)+'</text>':'')+'</svg></div>'+
 (!known?quiet('De grafiek toont de verandering in ratingpunten vanaf de eerste meting. De actuele rating blijft een scoutingsinschatting.'):'')+
 (points.length<2?quiet('De eerste meting is vastgelegd. De lijn verschijnt bij het volgende meetpunt.'):'')+
 '<details><summary>Alle meetpunten</summary>'+points.reverse().map(a=>line15(esc(a.label),mark(a.r))).join('')+'</details>'+modUiPlayerProfile.archive12(w,l);
}
function priorPacts34(l){
 const past=Array.isArray(l.pacts34)?l.pacts34.filter(x=>x?.coach==='me'):[];
 if(!past.length)return '';
 return '<details><summary>Onze eerdere afspraken · '+past.length+'</summary>'+past.map(x=>{
  const start=Number.isInteger(x.season)&&Number.isInteger(x.startDay34)?at26(x.season,x.startDay34)+' – ':'';
  const end=Number.isInteger(x.year)&&Number.isInteger(x.day)?at26(x.year,x.day):'';
  const goal=x.kind==='minutes'&&Number.isInteger(x.goal)?' · '+x.goal+' minuten in drie beschikbare duels':'';
  return '<p class="pastRoom21">'+esc(name(x.club))+' · '+esc(modWorldDeals.relations21.label[x.kind])+goal+' · '+
   (x.hard?'Toezegging':'Intentie')+(x.cancelled?' vervallen':x.kept?' nagekomen':' niet gehaald')+'</p>'+
   '<small>'+esc(start+end)+' · '+esc(x.reason)+'</small>';
 }).join('')+'</details>';
}
function recordView20(id){
 const g=w.globe20,found=byPlayer20(id),t=found.t;
 const nation=!found.p&&Object.values(g.nations).find(n=>n.depth21?.some(a=>a.id===id));
 const p=found.p||nation?.depth21.find(a=>a.id===id),retired=!p&&g.retired.find(a=>a[0]===id);
 if(!retired&&!p){toast('Er is nog geen loopbaan bekend.');return}
 const l=p?(p.life20||{}):archivePlayer26(retired);
 if(!l){toast('Het archief van deze speler is onleesbaar.');return}
 const years=l.years||[],measured=l.detail21||[],events=l.events||[],titles=awards26(l);
 const known=!p||t&&((t.id===w.club&&!w.unemployed20)||t.id===w.owner21?.active)||w.coach&&w.nationalCamp?.squads?.[w.coach]?.includes(id);
 const confidence=known?100:w.unemployed20?0:modUiTransferTerms.scouting20(w,p);
 const rate=k=>{
  const [a,b]=modUiTransferTerms.guess20(w,p,k,confidence);
  return a===b?a:a+'–'+b;
 };
 const attrs=l.progress12?.at(-1)?.[3]||l.final26,age=p?.age??retired[3],nat=p?.nat??retired[2];
 const club=p?(nation?'Buiten de clubcompetities':t?.name||'Transfervrij'):(l.job29?'Gekozen voor ander werk':l.outside?'Buiten de profcompetities':'Gestopt')+(l.end26?' · S'+l.end26+(l.endDay44!=null?' · '+dateLabel({year:l.end26,aug16:l.aug16},l.endDay44):''):'');
 const rating=p?rate('rating'):attrs?.length===4?Math.round(attrs.reduce((a,b)=>a+b)/4):null;
 const character=p?(confidence>=48?modWorldDeals.character20(p):'Nog onvoldoende gescout'):l.character26;
 const owner=p?.loan?.owner;
 const pr=esc(!known&&p?modWorldMarket.profile42(w,p,confidence):p?.profile||l.role26||'Spelersgegevens');
 const header='<div class="bio26">'+(t?crest(t):flag(nat))+'<div><b>'+esc(p?.name||retired?.[1]||'Onbekend')+'</b><small>'+esc(club)+'</small><small>'+esc(modDataNations.byCode[nat]?.n||nat)+' · '+age+' jaar</small></div>'+
 (rating?'<strong>'+rating+'<small>'+(!p?'Laatste':known?'Rating':'Schatting')+'</small></strong>':'')+'</div>';
 const totals=stats15(['Clubduels',l.gp||0],['Clubgoals',l.goals||0],['Interlands',l.caps??p?.caps15??0]);
 const about=(!p&&l.job29?quiet('Na '+l.job29+' seizoen'+(l.job29===1?'':'en')+' zonder contract heeft hij gekozen voor ander werk. Hij is niet meer beschikbaar op de transfermarkt.'):'')+'<details class="passport26"><summary>'+[pr,esc(character||'')].filter(Boolean).join(' · ')+'</summary>'+
 (p?.birth?line15('Geboren',esc(modWorldBirthdays.birthLabel(w,p))):'')+(owner?line15('Verhuurd door',esc(name(owner))):'')+
 (p&&!nation?line15(owner?'Contract bij eigenaar':'Contract',t&&p.contract?p.contract+(p.contract===1?' seizoen':' seizoenen'):'Vrij')+line15('Marktwaarde',cash(value(known?p:modWorldRecruitment.report9(w,me(),p)))):'')+
 (p||attrs?'<div class="attrs26">'+Object.entries(attributes).map(([k,label],i)=>'<span>'+label+' <b>'+(p?rate(k):attrs[i]??'–')+'</b></span>').join('')+'</div>':'')+
 (p&&!known?quiet('Rating en eigenschappen zijn schattingen van de scouting.'):'')+'</details>';
 const seasons=new Set([...years,...measured,...events].map(r=>r[0]));
 for(const a of p?.development||[])seasons.add(a.year);
 for(const a of l.progress12||[])seasons.add(a[0]);
 if(p)seasons.add(w.year);
 const transfer=p&&modWorldMarket.agreement14(w,p);
 const intro=header+(transfer?.summer42?quiet(moveText42(w,transfer)):p?preEntry42(t?.id||nation?.employer42?.id,p):'')+totals+about+priorPacts34(l);
 function stats(){
  const opts=[['','Hele loopbaan'],...[...seasons].sort((a,b)=>b-a).map(y=>[String(y),'Seizoen '+y+(p&&y===w.year?' · nu':'')])];
  return '<label class="period26">Periode<select id="season26">'+options(opts,p?String(w.year):'')+'</select></label><div id="figures26"></div>';
 }
 function figures(y){
  const filter=r=>!y||r[0]===y,rows=years.filter(filter),details=measured.filter(filter),ints=details.filter(intl26),clubs=details.filter(r=>!intl26(r));
  const result=new Map();
  for(const r of rows){
   const key=r[0]+'/'+r[1],a=result.get(key)||[r[0],r[1],0,0,0];
   a[2]+=r[3];a[3]+=r[5];a[4]+=r[4];result.set(key,a);
  }
  function clubDetail(yr,c,minutes){
   const m=mean26(clubs.filter(r=>r[0]===yr&&r[1]===c));
   return modCoreMatchStats.minuteText21(minutes)+' min'+(m?' · Gem. '+m.value+' ('+m.n+')':'');
  }
  const lines=[...result.values()].sort((a,b)=>b[0]-a[0]).map(([yr,c,games,goals,minutes])=>
   line15((y?'':'S'+yr+' · ')+esc(team26(c)),games+' / '+goals,clubDetail(yr,c,minutes),w.teams[c]?'clubview:'+c+':history':'')).join('');
  const summary=stats15(['Duels',y?sum26(rows,3):l.gp||0],['Goals',y?sum26(rows,5):l.goals||0],['Minuten',modCoreMatchStats.minuteText21(y?sum26(rows,4):l.min)]);
  const capCount=l.caps??p?.caps15??0,coverage=sum26(measured.filter(intl26),3)===capCount;
  const inter=y?(ints.length||coverage?sum26(ints,3):null):capCount;
  const capDebut=l.firstCap26;
  const debut=l.debut?line15('Clubdebuut',l.firstGame26?at26(l.debut,l.firstGame26[0]):'S'+l.debut,esc([l.firstGame26&&name(l.firstGame26[1]),l.debutAge&&l.debutAge+' jaar'].filter(Boolean).join(' · '))):'';
  return '<h3>Clubstatistieken</h3>'+summary+grades26(clubs,y?sum26(rows,3):l.gp)+(lines?'<small>Per club · duels / goals</small>'+lines:quiet('Geen clubduels geregistreerd in deze periode.'))+
   modUiStatistics.careerRows21({detail21:clubs})+
   (sum26(rows,3)>sum26(clubs,3)?quiet('Een deel van de oudere duels mist detailmetingen. Vóór testbouw 13 konden goals achteraf worden toegewezen.'):'')+
   '<h3>Interlands</h3>'+stats15(['Duels',inter??'–'],['Goals',y?inter==null?'–':sum26(ints,6):l.countryGoals??(coverage?sum26(ints,6):'–')],['Minuten',modCoreMatchStats.minuteText21(y?inter==null?null:sum26(ints,5)/10:l.countryMin21??(coverage?sum26(ints,5)/10:null))])+
   grades26(ints,inter)+(!coverage?quiet('De seizoensverdeling van oudere interlands is onvolledig.'):'')+modUiStatistics.careerRows21({detail21:ints})+
   quiet('Een cijfer vereist vanaf testbouw 24 minimaal 30 gespeelde minuten in één duel, inclusief verlenging. Eerdere cijfers blijven meetellen.')+
   (debut||capDebut?'<h3>Debuut</h3>'+debut+(capDebut?line15('Eerste interland',at26(...capDebut),esc(name(capDebut[2]))):''):'')+
   (p?'':coachLink26(id,l));
 }
 function clubs(){
  const groups=[],history=new Map();
  function track(id){
   if(!w.teams[id])return;
   if(!history.has(id))history.set(id,{id,games:0,goals:0,minutes:0,latest:0});
   return history.get(id);
  }
  for(const [y,c,,gp,min,goals] of years){
   const team=track(c);if(!team)continue;
   team.games+=gp;team.goals+=goals;team.minutes+=min;team.latest=y;
   let a=groups.at(-1);
   if(!a||a.id!==c||y>a.end+1){a={id:c,start:y,end:y,gp:0,goals:0};groups.push(a)}
   a.end=y;a.gp+=gp;a.goals+=goals;
  }
  const transfers=events.filter(e=>moves26.has(e[2])||['Terug na huur','Contract afgelopen','Faillissement','Jeugdcontract'].includes(e[2]));
  for(const [y,,kind,c,,from] of transfers){
   for(const id of [c,from]){const a=track(id);if(a)a.latest=Math.max(y,a.latest)}
  }
  if(t)track(t.id).latest=w.year;
  const sales=transfers.filter(sale26),rent=transfers.filter(e=>loans26.has(e[2]));
  const money=(sales.length?line15('Transfersommen',amount26(sales),'Totaal bij definitieve overstappen'):'')+
   (rent.length?line15('Huursommen',amount26(rent),'Apart van de transfersommen'):'');
  function payments(id){
   const lines=[];
   for(const [label,entries] of [['Gekocht',sales.filter(e=>e[3]===id)],['Verkocht',sales.filter(e=>e[5]===id)],['Gehuurd',rent.filter(e=>e[3]===id)],['Verhuurd',rent.filter(e=>e[5]===id)]]){
    if(entries.length)lines.push('<div><span>'+label+'</span><b>'+amount26(entries)+'</b></div>');
   }
   if(transfers.some(e=>e[3]===id&&(e[2]==='Transfervrij'||e[5]==='free')))lines.push('<div>Transfervrij gekomen</div>');
   return lines.length?'<div class="payments26">'+lines.join('')+'</div>':'';
  }
  const total=[...history.values()].sort((a,b)=>b.latest-a.latest||b.games-a.games).map(a=>{
   const matches=measured.filter(r=>r[1]===a.id&&!intl26(r)),m=mean26(matches),wins=titles.filter(r=>r[1]===a.id).length;
   const seasons=groups.filter(r=>r.id===a.id);
   const loan=transfers.some(e=>loans26.has(e[2])&&e[3]===a.id);
   const periods=seasons.map(r=>'S'+r.start+(r.end===r.start?'':'–'+r.end)).join(' · ');
   const transferYears=periods?'':[...new Set(transfers.filter(e=>e[3]===a.id||e[5]===a.id).map(e=>'S'+e[0]))].join(' · ');
   const detail=[periods||transferYears,loan?'Huurperiode':'',t?.id===a.id?'Nu':'',wins?wins+(wins===1?' prijs':' prijzen'):''].filter(Boolean).join(' · ');
   return '<div class="team26">'+line15(esc(team26(a.id)),m?'Gem. '+m.value+' ('+m.n+')':'',detail,'clubview:'+a.id+':history')+
    stats15(['Duels',a.games],['Goals',a.goals],['Assists',matches.length?sum26(matches,7):'–'])+payments(a.id)+'</div>';
  }).join('');
  const list=groups.reverse().map(a=>line15(esc(team26(a.id)),'S'+a.start+(a.end===a.start?'':'–'+a.end),quantity(a.gp,'duel')+' · '+quantity(a.goals,'goal'),'clubview:'+a.id+':history')).join('');
  const other=events.filter(e=>!transfers.includes(e)&&e[2]!=='Prijs');
  const log=transfers.slice().reverse().map(([y,d,k,c,n,from,summary])=>{
   const ending=Array.isArray(summary)&&['Terug na huur','Koopoptie'].includes(k)?summary:null;
   const facts=ending?'<small>'+esc(({recall:'Teruggehaald',return:'Teruggestuurd',closing:'Club beëindigd',purchase:'Definitief overgenomen',mandatory:'Verplicht overgenomen',option:'Definitief overgenomen',normal:'Huur afgerond'})[ending[4]]||'Huur')+
    (ending[2]?' · '+modCoreMatchStats.minuteText21(ending[1])+' van '+modCoreMatchStats.minuteText21(ending[2])+' min':' · geen inzetbare minuten')+
    (ending[0]?' · '+ending[0]+'% afgesproken':'')+(ending[5]?' · extra toezegging '+ending[5]+'%'+(ending[6]!=null?' (gerealiseerd '+ending[6]+'%)':''):'')+
    (ending[7]?' · terugbetaald '+cash(ending[7]):'')+'</small>':'';

   const deal=moves26.has(k),route=deal||k==='Terug na huur';
   const label=loans26.has(k)?'Huur':k==='Koopoptie'?(ending?.[4]==='mandatory'?'Koopverplichting uitgevoerd':ending?.[4]==='purchase'?'Koop na huur':'Koopoptie gelicht'):deal?'Transfer':k;
   const fee=deal?(from==='free'||k==='Transfervrij'?'Transfervrij':!Number.isFinite(n)||n<0?'Onbekend':n?cash(n):loans26.has(k)?'Zonder huursom':'Transfervrij'):k==='Jeugdcontract'&&n?cash(n)+'/wk':'';
   const date=d===((y===w.year?w.long16:w.history.find(h=>h.year===y)?.long16)?320:172)?'S'+y+' · Seizoenswissel':at26(y,d);
   return '<div class="deal26"><small>'+date+' · '+esc(label)+'</small><div>'+esc((route?team26(from)+' → ':'')+team26(c))+'</div>'+(fee?'<b>'+fee+'</b>':'')+facts+'</div>';
  }).join('');
  const extra=other.reverse().map(([y,d,k,c,n,from],i)=>line15(esc(k),k==='Blessure'?p?.injuredUntil>w.day&&i===other.findIndex(x=>x[2]==='Blessure')?'Lopend':quantity(n,'dag','dagen'):n&&(k!=='Voorcontract'||c===w.club&&!w.unemployed20)?cash(n)+'/wk':'',at26(y,d)+' · '+esc([name(c),from].filter(Boolean).join(' · ')))).join('');
  return money+'<h3>Clubgeschiedenis</h3>'+empty15(total,'Geen clubs geregistreerd.')+(total?quiet('Tussen haakjes staat het aantal beoordeelde duels. Assists tellen mee vanaf de eerste meting.'):'')+(list?'<details><summary>Clubperiodes in volgorde</summary>'+list+'</details>':'')+'<h3>Transfers en huur</h3>'+empty15(log,'Geen overstappen geregistreerd.')+(money?quiet('Afgesproken bedragen, exclusief tekengeld, bonussen en doorverkoop. Een koopoptie telt pas na het lichten mee.'):'')+(extra?'<details><summary>Overige gebeurtenissen</summary>'+extra+'</details>':'');
 }
 function honours(){
  const prize=[],nominees=[];
  for(const a of g.awards)for(const label of prizeNames21(a,id))(label.startsWith('Nominatie')?nominees:prize).push(line15(label,'S'+a.year));
  const icon=g.icons?.[id];
  return cabinet32.prizeList(id,false)+'<details><summary>Clubonderscheidingen en nominaties</summary><h3>Teamprijzen</h3>'+empty15(titles.slice().reverse().map(([y,c,label])=>line15(esc(label),'S'+y,esc(team26(c)))).join(''),'Geen teamprijzen geregistreerd.')+
   '<h3>Onderscheidingen</h3>'+(icon?line15('Clubicoon','S'+icon[2],esc(team26(icon[1]))):'')+empty15(prize.join(''),'Geen individuele prijzen geregistreerd.')+
   (nominees.length?'<details><summary>Nominaties</summary>'+nominees.join('')+'</details>':'')+'</details>';
 }
 const back=linkBack26();
 modal('Loopbaan','<section class="story26">'+(back?'<button class="back26">‹ Terug</button>':'')+intro+
  '<div class="tabs26">'+['Cijfers','Groei','Clubs','Prijzen'].map((n,i)=>'<button data-part26="'+i+'">'+n+'</button>').join('')+'</div><div id="part26"></div>'+
  (p&&!nation&&t?.id!==w.club&&!w.unemployed20?btn('bid:'+(t?.id||'free')+':'+id,'Transfer bekijken','tiny'):'')+'</section>');
 if(back)$('#sheet .back26').onclick=back;
 const views=[stats,()=>development26(p,l,known),clubs,honours];
 function show(i){
  $('#part26').innerHTML=views[i]();
  $('#sheet').querySelectorAll('[data-part26]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.part26===i)));
  if(i===0){
   const select=$('#season26');
   select.onchange=()=>{$('#figures26').innerHTML=figures(+select.value)};
   select.onchange();
  }
 }
 $('#sheet').querySelectorAll('[data-part26]').forEach(b=>b.onclick=()=>show(+b.dataset.part26));
 show(0);
}
// The archive is immutable within a season. Parse retired careers once on
// demand. Retain only the columns needed by the records screen, in memory.
const retiredIndex26=new WeakMap();
function recordIndex26(){
 const g=w.globe20,all=new Map();
 function summary(id,title,l){
  return {id,title,duels:l.gp||0,goals:l.goals||0,caps:l.caps||0,intGoals:l.countryGoals||0,
   rows:(l.years||[]).map(([y,c,,n,,v])=>[y,c,n,v]),
   detail:(l.detail21||[]).map(r=>[r[0],r[1],r[2],r[3],r[6],r[7]||0,r[20]||0,r[14]||0]),
   trophies:awards26(l),links:(l.events||[]).filter(e=>moves26.has(e[2])||['Terug na huur','Contract afgelopen','Jeugdcontract','Faillissement'].includes(e[2])).map(e=>[e[0],e[3],e[5]])};
 }
 let index=retiredIndex26.get(g.retired);
 if(!index||index.length!==g.retired.length){
  index=g.retired.map(row=>{const l=archivePlayer26(row);return l&&summary(row[0],row[1],l)});
  retiredIndex26.set(g.retired,index);
 }
 for(const a of index)if(a)all.set(a.id,a);
 function add(p){
  if(p.life20)all.set(p.id,summary(p.id,p.name,p.life20));
 }
 for(const t of list20())for(const p of t.roster)add(p);
 for(const p of w.free)add(p);
 for(const n of Object.values(g.nations))for(const p of n.depth21||[])if(p.life20?.caps)add(p);
 return [...all.values()];
}
function records26(club=''){
 const all=recordIndex26(),g=w.globe20,keys=new Set();
 if(!club)for(const p of all)for(const row of p.detail)keys.add(row[2]);
 const back=linkBack26();
 modal(club?team26(club):'Spelerrecords','<section class="story26">'+(back?'<button class="back26">‹ Terug</button>':'')+
 (club?'<h3>Clubhistorie</h3>':'<label class="period26">Competitie<select id="scope26">'+options([['','Wereldwijd'],...[...keys].sort().map(k=>[k,modUiStatistics.compName21(k)])],'')+'</select></label>')+'<div id="leaders26"></div></section>');
 if(back)$('#sheet .back26').onclick=back;
 function draw(key){
  const pool=[],legends=[];
  for(const a of all){
   const rows=club?a.rows.filter(r=>r[1]===club):a.rows;
   const details=key?a.detail.filter(r=>r[2]===key):club?a.detail.filter(r=>r[1]===club):a.detail;
   const games=key?sum26(details,3):club?sum26(rows,2):a.duels,goals=key?sum26(details,4):club?sum26(rows,3):a.goals;
   const titles=club?a.trophies.filter(x=>x[1]===club).length:a.trophies.length;
   const years=club?[...new Set([...rows.map(r=>r[0]),...a.links.filter(r=>r[1]===club||r[2]===club).map(r=>r[0])])].sort((a,b)=>a-b):[];
   if(club&&!years.length||key&&!details.length)continue;
   const q={id:a.id,title:a.title,games,goals,titles,caps:a.caps,intGoals:a.intGoals,assists:sum26(details,5),stars:sum26(details,6),years};
   pool.push(q);
   // Club icons are earned in the simulation. A legend here also needs
   // multiple seasons of actual service and a documented sporting contribution.
   if(club&&g.icons?.[a.id]?.[1]===club){
    const counted=new Set(details.filter(r=>r[4]||r[5]||r[6]||r[7]).map(r=>r[0]));
    for(const r of rows)if(r[3])counted.add(r[0]);
    for(const [year,id] of a.trophies)if(id===club&&rows.some(r=>r[0]===year&&r[2]))counted.add(year);
    if(counted.size>1)legends.push(q);
   }
  }
  const link=(p,n,detail='')=>line15(esc(p.title),n,esc(detail),'story20:'+p.id);
  function leaders(field,label){
   let best=0,tied=[];
   for(const p of pool){
    const value=p[field];if(!value||value<best)continue;
    if(value>best){best=value;tied=[]}
    tied.push(p);
   }
   if(!best)return '';
   return '<div class="leader26">'+link(tied[0],best,label)+(tied.length>1?'<details><summary>Gedeeld met '+(tied.length-1)+' anderen</summary>'+tied.slice(1).map(p=>link(p,best)).join('')+'</details>':'')+'</div>';
  }
  let html=leaders('games',key?'Meeste wedstrijden':'Meeste clubduels')+leaders('goals',key?'Meeste doelpunten':'Meeste clubgoals');
  if(key||club)html+=leaders('assists','Meeste gemeten assists')+leaders('stars','Meest gekozen als uitblinker');
  if(!club&&!key)html+=leaders('caps','Meeste interlands')+leaders('intGoals','Meeste interlandgoals');
  if(!key){
   html+=leaders('titles','Meeste teamprijzen');
   const fees=(g.transfers||[]).filter(t=>t[6]>0&&t[7]!=='Transfervrij'&&!loans26.has(t[7])&&t[4]!=='free'&&(!club||[t[4],t[5]].includes(club)));
   function recordFee(list,label){
   const best=list.reduce((n,r)=>Math.max(n,r[6]),0);
   for(const a of list)if(a[6]===best)html+=link({id:a[2],title:a[3]},cash(best),label+' · S'+a[0]+' · '+team26(a[4])+' → '+team26(a[5]));
   }
   if(club){
    recordFee(fees.filter(r=>r[5]===club),'Duurste aankoop');
    recordFee(fees.filter(r=>r[4]===club),'Duurste verkoop');
   }else recordFee(fees,'Duurste transfer');
  }
  const archiveRow=p=>link(p,quantity(p.games,'duel'),quantity(p.goals,'goal')+' · S'+p.years.join(', S'));
  if(club){
   if(legends.length)html+='<h3>Clublegendes</h3>'+legends.sort((a,b)=>b.games-a.games).map(archiveRow).join('')+quiet('Clubiconen met in meerdere seizoenen een goal, assist, doelreddend blok, uitblinkersrol of teamprijs met speeltijd.');
   html+='<h3>Alle spelers</h3><input id="find26" type="search" aria-label="Zoek in clubhistorie" placeholder="Zoek ook oud-spelers"><div id="archive26"></div>';
  }
  $('#leaders26').innerHTML=empty15(html,'Nog geen records geregistreerd.')+quiet('Vanaf de eerste registratie. Competitierecords tellen uitsluitend duels met spelersgegevens. Historische cijfers van vóór testbouw 13 kunnen achteraf toegewezen goals bevatten.');
  if(club){
   pool.sort((a,b)=>b.games-a.games||b.goals-a.goals||a.title.localeCompare(b.title));
   const search=$('#find26');
   function fill(start=0){
    const q=search.value.toLowerCase().trim(),rows=pool.filter(x=>x.title.toLowerCase().includes(q));
    $('#archive26').innerHTML=empty15(rows.slice(start,start+12).map(archiveRow).join(''),'Geen spelers gevonden.')+
     '<div class="pages26">'+(start?'<button id="prev26">‹ Vorige</button>':'')+(start+12<rows.length?'<button id="next26">Volgende ›</button>':'')+'</div>';
    for(const [id,d] of [['#prev26',-12],['#next26',12]])if($(id))$(id).onclick=()=>{fill(start+d);search.scrollIntoView({block:'center'})};
   }
   search.oninput=()=>fill();fill();
  }
 }
 if(!club)$('#scope26').onchange=e=>draw(e.target.value);
 draw('');
}
function boardView20(t){
 const b=t.board20,r=t.rep20;if(!b)return '';
 const words=[['Ambitie','ambition'],['Geduld','patience'],['Financiële kennis','finance'],['Risicobereidheid','risk'],['Jeugdbeleid','youth'],['Investeren','investment'],['Onderhandelen','negotiation'],['Schuldruimte','debt']];
 return show20('Bestuur & eigenaar','<div class="hero20"><small>Voorzitter sinds S'+b.year+' · '+dateLabel({year:b.year},b.day)+'</small><h3>'+esc(b.name)+'</h3>'+esc(t.owner20)+'<br>'+esc(modWorldDeals.vision20(b))+'</div>'+quiet('Aanleiding · '+b.reason)+
 '<div class="policy20">'+words.map(([label,k])=>'<div><small>'+label+'</small><b>'+(b[k]<.3?'Laag':b[k]>.68?'Hoog':'Gemiddeld')+'</b><meter min="0" max="1" value="'+b[k]+'"></meter></div>').join('')+'</div>'+
 '<h3>Bestuurshistorie</h3>'+empty15((t.boards20||[]).map(([since,n,v,until,why])=>line15(esc(n),'S'+since+'–'+until,esc(v+' · '+why))).join(''),'Eerste bestuur in deze carrière.'))
}
function fansView20(t){
 const g=w.globe20,r=t.rep20;
 return show20('Supporters',stats15(['Vertrouwen',Math.round(t.support20)],['Sportief',Math.round(r.sport)],['Historisch',Math.round(r.history)])+
 line15('Clubcultuur',t.culture20.youth>.6?'Opleiden':t.culture20.risk>.6?'Groeien':t.culture20.tradition>.6?'Traditie':'Evenwicht')+
 quiet('Supporters reageren op uitslagen, doelpunten, rivalen en het vertrek of de terugkeer van iconen. Dat werkt door in de opkomst en het bestuur.')+modUiRivalry.links(w,t)+'<h3>Clubiconen</h3>'+empty15(Object.entries(g.icons).filter(([,v])=>v[1]===t.id).map(([id,[n,c,y]])=>line15(esc(n),'S'+y,'Loopbaan ›','story20:'+id)).join('')))
}
let location20="",level20="";
function marketDesk20(g){
 const season=pick20===0?w.year:g.yearly[pick20-1]?.year;
 const seasonStats=pick20===0?g.activity:g.yearly[pick20-1]?.market;
 const archived=w.history.find(y=>y.year===season);
 const group=x=>['Huur','Verhuur'].includes(x[7])?'Huur':x[4]==='free'?'Vrij':'Koop';
 const division=x=>{const t=archived?.clubs?.[x[5]];return t?(x[1]===172?t.next:t.division):w.teams[x[5]]?.division};
 const tx=(g.transfers||[]).filter(x=>x[0]===season&&(!location20||w.teams[x[5]]?.country===location20)&&(!level20||String(division(x))===level20));
 const paid=tx.filter(x=>group(x)==='Koop').length,free=tx.filter(x=>group(x)==='Vrij').length,total=tx.length,rent=total-paid-free;
 const scope='<div class="scope20"><select aria-label="Land ontvangende club" id="location20">'+options([['','Alle landen'],...Array.from(new Set(list20().map(t=>t.country))).sort().map(k=>[k,k])],location20)+'</select><select id="level20" aria-label="Niveau ontvangende club">'+options([['','Alle niveaus'],...[0,1,2,3].map(i=>[String(i),'Divisie '+(1+i)]),['4','Wachtkamer']],level20)+'</select></div>';
 const options20=[[0,'Nu · seizoen '+w.year],...g.yearly.map((x,i)=>[i+1,'Seizoen '+x.year])];
 const switcher='<div class="season20">'+btn('year20:'+Math.min(pick20+1,g.yearly.length),'‹','tiny')+'<label><select aria-label="Transferseizoen" id="year20">'+options(options20.map(([k,n])=>[String(k),n]),String(pick20))+'</select></label>'+btn('year20:'+Math.max(0,pick20-1),'›','tiny')+'</div>';
 const composition=total?'<div class="bar20" aria-label="Verdeling overstappen">'+[paid,free,rent].map((n,i)=>'<i style="width:'+100*n/total+'%"></i>').join('')+'</div>':'';
 const split=paid+free?Math.round(free/(paid+free)*100):0;
 const numbers='<div class="hero20"><small>Inkomende transfers</small><h3>'+total+' overstappen</h3>'+composition+
 '<div class="legend20"><span>Koop '+paid+'</span><span>Vrij '+free+'</span><span>Huur '+rent+'</span></div><small style="margin-top:10px">'+(paid+free?free+' van '+(paid+free)+' definitief aangetrokken spelers kwamen transfervrij ('+split+'%).':'Geen definitieve overstappen.')+'</small></div>';
 const more='<details class="find20"><summary>Contracten en transfersommen</summary>'+
  line15('Transfersommen',amount15(tx.filter(x=>group(x)==='Koop').reduce((s,x)=>s+x[6],0)),'Exclusief tekengeld, huur en bonussen')+
  (!location20&&!level20?line15('Verlengingen',seasonStats?.renew||0,'Waarvan vroegtijdig '+(seasonStats?.early||0)):'')+
  line15('Transfervrij',total?Math.round(free/total*100)+'%':'–','Van alle inkomende transfers, inclusief huur')+
  line15('Huurvergoedingen',amount15(tx.filter(x=>group(x)==='Huur').reduce((s,x)=>s+x[6],0)))+'</details>';
 const shown=tx.filter(x=>matchName20([x[3],w.teams[x[4]]?.name||'',name(x[5])].join(' '))&&(!filter20||filter20==='Duurste'||group(x)===filter20));
 if(filter20==='Duurste')shown.sort((a,b)=>b[6]-a[6]);
 return panel('Wereldmarkt',switcher+scope+numbers+more+search20().replace('Zoek op naam','Speler of club')+nav20('filter20',['','Koop','Vrij','Huur','Duurste'],filter20)+slice20(shown,x=>line15(esc(x[3]),group(x)==='Vrij'?'Vrij':group(x)==='Huur'&&x[6]===0?'Zonder huursom':amount15(x[6]),(archived&&x[1]===172?'Seizoenswissel':dateLabel(archived||w,x[1]))+' · '+esc(x[7])+'<br>'+esc(w.teams[x[4]]?.name||'Vrije markt')+' → '+esc(name(x[5])),'story20:'+x[2])))
}

function prizesPage21(a,g){
 const star=(title,x)=>x?line15(title,esc(x[0]),esc(name(x[1]))+' · '+quantity(x[3],'goal')+(x.length>=15?' · '+modCoreMatchStats.minuteText21(x[6])+' min · '+x[8]+' fysiek'+(x[8]?' · '+(x[9]/x[8]/10).toFixed(1).replace('.',',')+' gemiddeld':''):''),'story20:'+x[2]):'';
 const coach=(title,x)=>x?line15(title,esc(x[0]),esc(name(x[1])),x[3]?cabinet32.route(x[3]):'clubview:'+x[1]):'';
 const nominees=a.nominees?.slice(1).map(x=>star('Genomineerd',x)).join('')||'';
 const sections=Object.entries(a.groups21).sort(([k],[l])=>k.localeCompare(l,'nl')).map(([key,r])=>
  '<details><summary>'+esc(modUiStatistics.compName21(key))+'</summary>'+star('Speler',r.top[0])+star('Talent',r.young)+r.goals.map(x=>star('Topscorer',x)).join('')+coach('Trainer',r.coach)+r.top.slice(1).map(x=>star('Genomineerd',x)).join('')+'</details>').join('');
 return panel('Onderscheidingen',cabinet32.entry()+switch20(g)+'<div class="a21-awards">'+star('Wereldvoetballer',a.stars[0])+star('Talent',a.talent)+star('Beste verdediger',a.defence)+star('Beste aanvaller',a.attack)+a.scorers21.map(x=>star('Topscorer clubs',x)).join('')+coach('Trainer van het jaar',a.trainer)+'<details><summary>Wereldvijf en nominaties</summary>'+a.stars.map((x,i)=>star('#'+(i+1),x)).join('')+nominees+'</details>'+
 '<details><summary>Waar tellen we op?</summary><p class="note20">Het cijfer komt uit fysieke duels. Tegenstand, knock-outduels, regelmaat en speelminuten tellen mee. Snelle duels vanaf testbouw 13 tellen ook mee. Oudere snelle duels bevatten alleen goals en minuten. De verdedigersprijs vraagt daarom meetbare ingrepen. De wereldvijf houdt ruimte voor de sterkste aanval en verdediging. Topscorers delen bij gelijkstand de titel.</p></details><h3>Per competitie en toernooi</h3>'+sections+'</div>');
}
function prizeNames21(a,id){
 if(!a.groups21)return [a.stars[0]?.[2]===id?'Wereldvoetballer':'',a.scorer?.[2]===id?'Topscorer':'',a.talent?.[2]===id?'Talent':'',a.stars.some(x=>x[2]===id)?'Wereldvijf':''].filter(Boolean);
 const result=[];
 const add=(q,title)=>{if(q?.[2]===id)result.push(title)};
 add(a.stars[0],'Wereldvoetballer');add(a.scorers21.find(x=>x[2]===id),'Topscorer clubs');add(a.defence,'Beste verdediger');add(a.attack,'Beste aanvaller');add(a.talent,'Talent');add(a.stars.find(x=>x[2]===id),'Wereldvijf');add(a.nominees?.slice(1).find(x=>x[2]===id),'Nominatie wereldvoetballer');
 for(const [k,g] of Object.entries(a.groups21)){
  const n=esc(modUiStatistics.compName21(k));add(g.top[0],'Speler · '+n);add(g.top.slice(1).find(x=>x[2]===id),'Nominatie · '+n);add(g.young,'Talent · '+n);add(g.goals.find(x=>x[2]===id),'Topscorer · '+n)
 }
 return result
}

function world20(p){
 if(p==='Clubprestige'||p==='Clubs')return modUiPrestige.screen(w);
 if(p==='Toezicht')return register11();
 const g=w.globe20,all=list20(),sel=pick20<g.yearly.length?pick20:0,stamp=g.yearly[sel],h=w.history.find(x=>x.year===stamp?.year);
 const rank=all.slice().sort((a,b)=>b.prestige-a.prestige);
 if(p==='Nieuws'){
  const items=g.news.filter(x=>!filter20||x[2]===filter20);
  return show20('Wereldnieuws',jump('Wereld','Clubprestige','Clubprestige · alle clubs ›','prOpen')+
   modUiLicensing.headline11(w)+nav20('filter20',['','Transfers','Competitie','Trainers','Bestuur','Toezicht','Interlands','Loopbaan'],filter20)+
   (!items.length?quiet(filter20?'Er is nog geen nieuws in deze rubriek.':'Hier lees je straks over transfers, uitslagen en trainerswissels.')+
    (filter20?btn('filter20:','Alle berichten'):'<h3>Clubs met de hoogste reputatie</h3>'+rank.slice(0,5).map((t,i)=>club15(t,t.prestige.toFixed(1).replace('.',','),t.country+' · '+divName(t.division))).join('')):slice20(items,x=>line15(esc(x[3]),'›',x[2]+' · S'+x[0]+' · '+dateLabel({year:x[0]},x[1]),x[5]?'story20:'+x[5]:w.teams[x[4]]?'clubview:'+x[4]:'go15:Interlands:Toernooien'))))
 }
 if(p==='Reputatie'){
  const cats={'Sportief':'sport','Historie':'history','Internationaal':'world','Financieel':'finance'};
  const val=t=>cats[filter20]?t.rep20[cats[filter20]]:t.prestige;
  return show20('Spelreputatie',quiet('Deze bestaande waarden spelen mee bij clubbeslissingen. De aparte lijst Clubprestige is uitsluitend informatief.')+search20()+nav20('filter20',['',...Object.keys(cats)],filter20)+slice20(rank.filter(t=>matchName20(t.name)).sort((a,b)=>val(b)-val(a)),(t,i)=>club15(t,'#'+(i+1)+' · '+val(t).toFixed(1).replace('.',','),t.country+' · '+divName(t.division))))
 }
 if(p==='Spelers'){
  const ps=all.flatMap(t=>t.roster.map(x=>[x,t]));
  const val=x=>filter20==='Talent'?modUiTransferTerms.guess20(w,x,'potential')[2]:filter20==='Goals'?x.life20?.goals:filter20==='Interlands'?x.caps15||0:filter20==='Duels'?x.life20?.gp:modUiTransferTerms.guess20(w,x,'rating')[2];
  const rows=ps.filter(([x])=>matchName20(x.name)&&(filter20!=='Talent'||x.age<=21)).map(([p,t])=>[p,t,val(p)]).sort((a,b)=>b[2]-a[2]);
  return show20('Spelersranglijst',search20()+nav20('filter20',['','Talent','Goals','Duels','Interlands','Gestopt','Uit beeld'],filter20)+
   (['Gestopt','Uit beeld'].includes(filter20)?slice20(g.retired.filter(x=>matchName20(x[1])&&x[9]?.includes('\"outside\":true')===(filter20==='Uit beeld')).slice().reverse(),x=>line15(esc(x[1]),x[4]+' ★',(filter20==='Uit beeld'&&x[9]?.includes('"job29":')?'Ander werk · ':'')+quantity(x[5],'duel')+' · '+quantity(x[6],'goal'),'story20:'+x[0])):
   slice20(rows,([x,t])=>line15(esc(x.name),(!filter20||filter20==='Talent')?range20(x,filter20?'potential':'rating'):value20(val(x)),esc(t.name)+' · '+x.age+' jaar','story20:'+x.id))))
 }
 if(p==='Trainers'){
  const live=hall32.live(w),staff=Object.values(w.teams).filter(t=>t.assistant40);
  const assistants=new Set(staff.map(t=>t.assistant40.id));
  const found=staff.filter(t=>matchName20(t.assistant40.name)||matchName20(t.name));
  const group=found.length?'<details><summary>Assistenten · '+found.length+'</summary>'+found.slice(0,40).map(t=>line15(esc(t.assistant40.name),t.assistant40.rating+' ★','Assistent bij '+esc(t.name),cabinet32.route(t.assistant40.id))).join('')+(found.length>40?quiet('Zoek op club of naam voor andere assistenten.'):'')+'</details>':'';
  const history=Object.entries(w.hall32.people).filter(([id,z])=>!live.has(id)&&!assistants.has(id)&&id!=='me'&&matchName20(w.hall32.names[id])).sort((a,b)=>b[1].y-a[1].y);
  return show20('Managerranglijst',search20()+btn('hall32:::Trainersrecords','Trainersrecords','a21-film')+group+(history.length?'<details><summary>Gestopt · '+history.length+'</summary>'+history.slice(0,40).map(([id,z])=>line15(esc(w.hall32.names[id]),z.q+' ★','Laatst actief in S'+z.y,cabinet32.route(id))).join('')+(history.length>40?quiet('Gebruik de zoekfunctie voor andere trainers.'):'')+'</details>':'')+jump('Trainer','Vacatures','Vacatures')+modUiCoachRecord.ranking(w,{},query20))
 }
 if(p==='Records'){
  return show20('Wereldrecords',btn('hall32:::Trainersrecords','Trainersrecords','a21-film')+cabinet32.entry()+btn('records26','Spelerrecords per competitie en wereldwijd','a21-film')+Object.entries(g.records).map(([k,x])=>line15(k,value20(Math.abs(x.value)),'S'+x.year+' · '+esc(x.name),w.hall32?.people?.[x.id]?cabinet32.route(x.id):w.teams[x.id]?'clubview:'+x.id:'story20:'+x.id)).join('')||quiet('De eerste officiële duels leggen de basis.'))
 }
 if(p==='Transfers')return marketDesk20(g);
 if(p==='Prijzen'){
  const a=g.awards[sel];if(a?.groups21)return prizesPage21(a,g);
  if(!a)return panel('Prijzen',cabinet32.centre({view:'Winnaars'}));
  const star=(label,x)=>x?line15(label,esc(x[0]),esc(name(x[1]))+' · '+quantity(x[3],'goal'),'story20:'+x[2]):'';
  return panel('Onderscheidingen',cabinet32.entry()+switch20(g)+star('Wereldvoetballer',a.stars[0])+star('Talent',a.talent)+star('Topscorer',a.scorer)+(a.trainer?line15('Trainer',esc(a.trainer[0]),esc(name(a.trainer[1])),'clubview:'+a.trainer[1]):'')+
   '<h3>Wereldvijf</h3>'+a.stars.map((x,i)=>star('#'+(i+1),x)).join('')+'<h3>Uitblinkers per toernooi</h3>'+Object.entries(a.cups).filter(([k,v])=>v&&!k.startsWith('league')).map(([k,v])=>line15(esc(k.startsWith('euro')?['Champions League','Europa League','Conference League'][+k.slice(5)]:k.startsWith('intl/')?k.slice(5):k.slice(4)),esc(v[0]),quantity(v[1],'goal'))).join(''))
 }
 if(!h)return panel('Seizoenarchief',quiet('Beschikbaar na het eerste seizoen.')+jump('Historie','Seizoenen','Volledige historie'));
 const finals=[...(h.reports||[]),...(h.scores||[]).map(r=>modWorldSeasonRecord.scoreRecord(r))].filter(f=>f.type==='euro'&&f.stage===5);
 return panel('Seizoenarchief',switch20(g)+'<h3>Europese finales</h3>'+empty15(finals.map((f,i)=>line15(esc(name(f.h))+' – '+esc(name(f.a)),f.sc.join('–'),['Champions League','Europa League','Conference League'][+f.code]+(h.winners?.[['Champions League','Europa League','Conference League'][+f.code]]?' · '+esc(name(h.winners[['Champions League','Europa League','Conference League'][+f.code]])):''))).join(''))+
 '<h3>Kampioenen</h3>'+Object.entries(h.champions).map(([c,id])=>club15(archivedClub11(id),esc(c))).join('')+'<h3>Prijzen</h3>'+Object.entries(h.winners).map(([c,id])=>line15(esc(c),esc(name(id)))).join('')+'<h3>Nieuws</h3>'+stamp.news.slice(0,5).map(x=>quiet(x[3])).join('')+btn('old20:'+stamp.year,'Alle wedstrijden','tiny'))
}
function coach20(t){
 return coachBio22(t.boss20,t.manager,t.style,t.country,t.name);
}
function myStats20(){
 const years=w.globe20.yearly.filter(x=>x.user?.id);
 const tactics=years.map(x=>x.user.formation).map(v=>modCoreFormations.legal(v)?modCoreFormations.label21(v):v).filter(x=>typeof x==='string');
 const fav=tactics.sort((a,b)=>tactics.filter(x=>x===b).length-tactics.filter(x=>x===a).length)[0];
 const historic=years.map(({year,user:u})=>{
  const h=w.history.find(h=>h.year===year),finance=h?.club===u.id?h.finance:null;
  const games=h?.track32?.form?.me;
  const team=games?hall32.totals(games.filter(r=>r[1]===u.id)):u.intl?null:u;
  return line15('S'+year+' · '+esc(name(u.id)),team?team.w+'–'+team.d+'–'+team.l:'Geen uitsplitsing','Bestuur '+u.trust+' · fans '+u.support+' · '+quantity(u.talents,'jonge speler','jonge spelers')+' met 360+ minuten'+(finance?' · clubuitgaven transfers '+amount15(finance.signings||0)+' · inkomsten '+amount15(finance.sales||0):''),'clubview:'+u.id)
 }).join('');
 return show20('Mijn loopbaan',cabinet32.profile('me','Cijfers')+btn('archive23','Wedstrijdanalyse · alle seizoenen','a21-film')+
  (historic?'<details><summary>Cluboverzichten bij de seizoensafsluiting</summary>'+(fav?line15('Favoriete formatie',esc(fav)):'')+historic+'</details>':''))
}
function ledger20(){
 const t=me(),g=w.globe20,items=g.bills.filter(x=>x.from===t.id||x.to===t.id);
 const map={sponsor20:'Sponsoring',staff20:'Personeel',coach21:'Hoofdtrainer en afkoopsommen',bonus:'Premies spelers',term20:'Correctie termijnen',principal20:'Leningen en aflossing',finance20:'Leenrente',ownerCapital21:'Inleg van eigenaren',dividend21:'Dividend',takeover20:'Kapitaalinjectie'};
 return modUiAccounts.debtCard10(w,t)+show20('Verplichtingen',stats15(['Te betalen',amount15(modWorldDeals.due20(w,t))],['Termijnen',items.length])+
 quiet('Het bedrag hierboven omvat de vaste transfertermijnen. Afspraken bij promotie staan apart in de lijst.')+
 empty15(items.map(x=>line15(esc(x.name),cash((x.to===t.id?-1:1)*x.amount),'S'+x.year+' · '+(x.conditional?x.year>w.year?'Bij promotie':modWorldFinance.billDue29(w,x)?'Promotie behaald':'Vervalt':'Termijn')+' · '+esc(name(x.to===t.id?x.from:x.to)))).join(''),'Geen openstaande termijnen.')+
 '<h3>Geboekt dit seizoen</h3>'+Object.entries(map).map(([k,v])=>line15(v,cash(t.flows?.[k]||0))).join('')+(t.ledger?.preEntry11?quiet('Eerste boekjaar van de club.'):'<h3>Vorig boekjaar</h3>'+Object.entries(map).map(([k,v])=>line15(v,cash(t.ledger?.[k]||0))).join('')+line15('Onverklaard verschil',cash(t.ledger?.other||0))))
}
const range20=(x,k)=>modUiTransferTerms.grade20(w,x,k);
function limit21(attr){
 const five=me().roster.slice(0,5);
 if(!five.length)return Math.max(1,Math.min(99,Math.round(me().prestige)));
 return Math.min(99,1+Math.round(sum15(five.map(p=>p[attr]))/five.length))
}
function focus21(attr,a){
 const active=a.attr?'<small>Je zoekt op '+attributes[a.attr].toLowerCase()+' vanaf '+(+a.min||60)+'.</small>':'';
 const button=a.attr===attr&&+a.min===limit21(attr)?btn('wipe20','Wis filters','tiny'):btn('focus21:'+attr,'Zoek op '+attributes[attr].toLowerCase()+' ≥ '+limit21(attr),'tiny');
 return active+'<div class="actions">'+button+(!w.finished&&w.day<end16(w)&&talent29.orders42(w).length<talent29.capacity42(me())?btn('scout','Scout op pad','tiny'):jump('Scout','Rapporten','Rapporten'))+'</div>'
}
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
 '<h3>'+quantity(found.length,'kandidaat','kandidaten')+'</h3>'+nav20('filter20',['','Rating','Potentie','Loon'],filter20)+slice20(found,({club,p,n,role,interest,weekly})=>line15(flag(p.nat)+esc(p.name),range20(p,'rating'),esc(club?.name||'Vrij')+' · '+p.age+' jr · '+modWorldDeals.roles17[role]+(a.attr?'<br>'+attributes[a.attr]+' '+range20(p,a.attr):'')+'<br>Potentie '+range20(p,'potential')+' · Looneis ca. '+cash(weekly)+'/wk<br>Interesse '+interest.toLowerCase()+' · rapport '+n+'%','bid:'+(club?.id||'free')+':'+p.id)))
}
function freeHub20(){
 const f=ownPending(w);
 return panel('Zonder club',contractOffer(w)+quiet('Je kunt de tijd laten doorlopen, een vacature bekijken of je beschikbaarheid aanpassen. Je ontvangt geen salaris zonder club.')+(modUiCoachFinance.settlements(w).length?jump('Trainer','Vermogen','Schikkingsvoorstel beoordelen','primary'):'')+stats15(['Rating',w.unemployed20.rating],['Reputatie',Math.round(modWorldJobs.reputation17(w))],['Sinds','S'+w.unemployed20.year])+
 '<div class="actions">'+(w.finished?btn('jobs','Aanbiedingen','primary')+btn('season',w.jobOffer?.signed?'Begin bij nieuwe club':'Nog een seizoen wachten'):f?btn('cplay',modWorldDeals.ownerMatch21(w,f)?'Wedstrijd bekijken':'Interland spelen','primary')+btn('csim','Simuleren')+(f.type==='intl'?btn('prep','Kies je vijf'):'')+btn('opposition','Analysecentrum'):btn('freeDay20','Verder','primary'))+jump('Trainer','Vacatures','Vacatures')+btn('nationaljob','Bondscoach')+btn('rulesworld','Spelbeheer')+'</div>')+world20('Nieuws')
}

let ownerSelected21='',ownerCountry21='',ownerNote21='',ownerStaff21='';
function ownerLogos21(){
 for(const id of [...(w.owner21?.foundings||[]),...(w.applicants11||[])]){
  const t=w.teams[id]||w.defunct22?.[id];if(!t?.founded21&&!t?.applicant11)continue;
  const n=Number(id.slice(1));
  const logo=emblem22(t.founded21||{short:t.short,colour:['#1459ac','#862c50','#176650','#552491','#b3411b'][n%5],trim:n%2?'#ffffff':'#ffdf95',shape:['Schild','Rond','Ruit'][n%3],mark:['Bal','Ster','Kroon','Ruit'][n%4],pattern:['Banen','Dwars','Helften','Diagonaal'][n%4]});
  byId[id]={id,name:t.name,country:t.country,logo};t.logo=logo;
 }
}
const ownBtn21=(k,text,primary=false)=>btn('own21:'+k,text,primary?'primary':'tiny');
function closingTerms44(){
 return quiet('Bij een tekort na de laatste betaling mag het bestuur bouwprojecten stoppen of voorzieningen verkopen. Ook het stadion kan worden verkocht. De club verhuist dan naar een gehuurd sportpark.')+
  quiet('Je privégeld blijft buiten bereik. De toestemming geldt alleen voor de afsluiting van seizoen '+w.year+'. De bond beoordeelt daarna de licentie.');
}
function checkClosing44(action,choice,id){
 const t=w.teams[w.owner21?.active],G=modWorldFacilities;
 if(!G.closingOwner44(w,t))return !choice;
 const sheet=$('#sheet'),off=t.policy21.recovery44!==w.year;
 if(choice){
  if(!['permit44','decline44'].includes(choice)||!sheet.open||!$('#sheet .closing44')||
     id!==t.id||sheet.dataset.closing44!==JSON.stringify([w.id,w.year,t.id,action,off]))return false;
  if(!G.closingMandate44(w,t,choice==='permit44'))return false;
  sheet.close();
  return true;
 }
 const forecast=modWorldFinance.budgetForecast(w,t);
 if(forecast?.prudent29>=0&&t.cash>=(t.playerDue11||0)+(t.salaryDue22||0))return true;
 modal('Mogelijk tekort bij de jaarafrekening','<section class="closing44">'+line15(esc(t.name),cash(t.cash),'Huidige clubkas')+
  (forecast?line15('Voorzichtige raming',cash(forecast.prudent29),'Na de laatste betalingen'):'')+
  quiet(off?'Je hebt nog geen toestemming gegeven.':'Je gaf eerder toestemming. Je kunt die nog intrekken.')+
  closingTerms44()+'<div class="actions">'+btn(action+':permit44:'+t.id,'Toestaan en seizoen afsluiten')+
  btn(action+':decline44:'+t.id,'Zonder toestemming afsluiten')+btn('close','Terug')+'</div></section>');
 sheet.dataset.closing44=JSON.stringify([w.id,w.year,t.id,action,off]);
 return false;
}
function ownerView21(page){
 const q=modWorldDeals,z=q.owner21(w),a=w.teams[z.active],p=a?.policy21,profile=q.netOwner21(w);
 const held=Object.entries(z.portfolio);
 const list=(id,title,items,sel='')=>label(title,'<select id="own'+id+'21">'+options(items.map(x=>Array.isArray(x)?x:[x,x]),String(sel))+'</select>');
 const field=(id,title,n,min=0)=>label(title,'<input id="own'+id+'21" type="number" inputmode="numeric" min="'+min+'" value="'+n+'">');
 const wrap=(h,body)=>panel(h,'<div class="ownWrap21">'+body+'</div>');
 const msg=ownerNote21;ownerNote21='';
 const note=msg?'<p role="status" class="ownNote21">'+esc(msg)+'</p>':'';
 const go=(dest,text=dest)=>jump('Eigendom',dest,text);
 const box=body=>'<div class="actions">'+body+'</div>';
 const names={power:'Kracht',aim:'Precisie',mass:'Massa',stamina:'Conditie'};
 const noClub=()=>note+wrap('Zeggenschap',quiet('Met meer dan 50% kun je het beleid bepalen en trainers aanstellen.')+box(go('Aandelen')+go('Oprichten')));
 const money=()=>stats15(['Privé',amount15(q.private21(w).cash)],['Belangen',amount15(profile.value)],['Rendement',amount15(profile.result)]);
 const clubHead=t=>'<div class="ownClub21">'+crest(t)+'<div><b>'+esc(t.name)+'</b><small>'+esc(t.founded21?.place||t.country)+' · '+divName(t.division)+' · '+q.ownerValue21(w,t).held+'%</small></div></div>';
 if(page==='Mijn club'&&a)return note+modUiOwner.home(w,a,{ico,divName,dateLabel,amount15,name,emblem:emblem22});
 if(page==='Clubhistorie')return note+modUiHeritage42.render(w,a||null);
 if(page==='Sportief'&&a){
  const b=a.boss20;
  return note+wrap('Sportieve keuzes',clubHead(a)+quiet(b.name+' kiest de opstelling, de speelwijze en de wissels. Je kunt je voorkeuren bespreken.')+
    modUiSubstitutions.miniature21(teamForm(a))+line15(esc(a.shapeName22||modCoreFormations.label21(teamForm(a))),esc(modWorldCoachMarket.styleName(a.style)))+
    box(go('Overleg','Speelwijze bespreken')+go('Staf','Trainer beheren')+go('Wedstrijden')))+
    panel('Selectie van de trainer',a.roster.length?squad14.owner(w,a):quiet('De eerste speler moet nog tekenen.'));
 }
 if(page==='Mijn clubs')return note+followed22();
 if(page==='Belangen')return note+wrap('Mijn belangen',careerCapital22()+box(go('Mijn clubs','Mijn clubs volgen'))+(held.length?quiet('Je rendement telt ook mee wat je aandelen nu meer of minder waard zijn.'):'')+
  (held.length?held.map(([id,item])=>line15(esc(w.teams[id].name),item.pct+'%',(item.pct>50?'Meerderheid':'Investeerder')+' · '+amount15(q.ownerValue21(w,w.teams[id]).value*item.pct/100),'own21:show:'+id)).join(''):quiet('Je hebt nog geen aandelen. Bekijk welke clubs een investeerder zoeken.'))+
  box(go('Aandelen','Clubs verkennen')+go('Oprichten','Eigen club')+jump('Trainer','Vermogen','Privérekening'))+
  (a?box(go('Beleid')+go('Staf')+go('Wedstrijden')):'')+quiet('Je kunt een club oprichten terwijl je elders trainer bent. Onderlinge transfers zijn dan uitgesloten. Bij een onderling duel kun je kijken of simuleren.'));
 if(page==='Boekingen')return note+estatesView22()+wrap('Privé en club',money()+line15('Ontvangen dividend',cash(profile.dividends))+
  empty15(z.book.map(x=>line15(esc(x.what),cash(x.amount),'S'+x.year+' · '+dateLabel({year:x.year},x.day)+' · '+esc(name(x.id)))).join(''),'Nog geen transacties.'));
 if(page==='Oprichten')return note+foundView22(a);
 if(page==='Spelers')return a?note+ownerLinks42(a)+marketOwner22(a):noClub();
 if(page==='Aandelen'){
  const country=ownerCountry21||a?.country||me().country,clubs=list20().filter(t=>t.country===country).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const t=clubs.find(x=>x.id===ownerSelected21)||clubs.find(x=>x.id===(a?.id||w.club))||clubs[0];ownerSelected21=t.id;
  const v=q.ownerValue21(w,t),offer=z.offers[t.id],div=q.ownerDividend21(w,t),cur=offer?.year===w.year;
  const buyer=modWorldCoachFinance.investors(w,t,v),control=q.takeover42(w,t);
  return note+wrap('Aandelen',money()+list('Country','Land',Object.keys(modWorldCompetitions.initialCo),country)+
   list('Club','Club',clubs.map(x=>{const d=q.ownerValue21(w,x);return [x.id,x.name+' · '+(d.max?'tot +'+d.max+'%':d.held?d.held+'% in bezit':'gesloten')]}),t.id)+clubHead(t)+
   stats15(['Geschat',amount15(v.value)],['Kas',amount15(t.cash)],['Verplicht',amount15(v.due)])+
   stakePanel22(t)+line15('Spelerscontracten',amount15(v.players),'De transfersom en gespeelde minuten bepalen hoeveel van de marktwaarde meetelt.')+
   (v.unproven?line15('Nog onbewezen',amount15(v.unproven),'Dit deel van de geschatte spelerswaarde telt nog niet mee. Ook transfervrije spelers bouwen waarde op door te spelen.'):'')+
   line15('Verwacht tekort · 12 maanden',amount15(v.shortfall),'Voor zover vaste kosten, rente en lonen de gewone inkomsten overstijgen, daalt de clubwaarde.')+
   line15('Accommodatie',amount15(v.ground))+line15('Inkomstenbasis',amount15(v.income),esc(t.owner20))+
   line15('Sportief vooruitzicht',cash(v.outlook),'Sterkte en resultaten wegen mee in de verwachting van toekomstige competitie-inkomsten.')+
   (v.association?'':line15(esc(buyer.name),100-v.held+'%','Overig belang. Bij aankoop gaat je geld naar deze aandeelhouders.'))+
   (v.association?'':line15('Privékas externe aandeelhouders',cash(buyer.cash),'Eerdere aandelenverkopen en ontvangen dividend. Dit is geen clubgeld. Een overname kan ook putten uit het afzonderlijke fonds van '+cash(z.market42||0)+' met eerder ingelegde middelen.'))+
   (v.pressure>.8?quiet('Hoge financiële druk. De schulden blijven bij de club. Je belang kan bij faillissement waardeloos worden.'):'')+
   (v.max?bidView22(t,v,cur?offer:null):
    quiet(v.association?'Deze ledenvereniging verkoopt geen aandelen.':v.suspended?'De eigenaar heeft het overleg afgebroken.':v.held===100?'Je bent volledig eigenaar.':'Geen aandelen beschikbaar.')))+
   (v.held?wrap('Opbrengst',line15('Uitkeerbaar dividend',cash(div*v.held/100),'Na reservering voor lonen, onderhoud en schulden')+(div?(v.held>50?field('Payout','Totale uitkering (× € 1.000)',div,1):'')+box(ownBtn21('payout','Uitkering bekijken')):quiet('Uitkeren kan eenmaal per seizoen uit afgesloten winst. Bij schulden, achterstand of te weinig vrije kas blijft het geld in de club.'))+
    (control?line15('Overname van je volledige belang',control.sale?cash(control.sale):'Geen bod','De investeringsgroep weegt de markt, inkomsten, bezittingen en schulden. Bij verkoop ontvang jij de koopsom en vervalt je zeggenschap.')+
     (control.sale?box(ownBtn21('takeover','Overname bekijken')):''):'')+
    (buyer.max?line15('Bod per procentpunt',cash(buyer.per),esc(buyer.name)+' biedt nu op maximaal '+buyer.max+'%. De koper kijkt naar reputatie, inkomsten en schulden. Een klein pakket is beter verhandelbaar als de club veel verdient ten opzichte van de prijs.')+
     field('Sale','Aandeel verkopen (%)',buyer.max,1)+box(ownBtn21('sellreview','Verkoop bekijken')):quiet(!buyer.unlocked?'Verkopen kan een vol seizoen na je laatste aankoop.':'Er is nu geen uitvoerbaar bod voor je aandelen.'))):'');
 }
 if(!a)return noClub();
 const b=modWorldFinance.budgetForecast(w,a),owner=q.ownerOnly21(w);
 if(page==='Beleid'){
  const goals=['Opbouwen',...(a.division<4?['Tophelft','Handhaving']:[]),a.division?'Promotie':'Europa'];
  const cap=Math.max(0,Math.floor(a.cash-q.ownerValue21(w,a).due));
  return note+rosterPanel22(a)+wrap('Koers en budget',clubHead(a)+stats15(['Kas',amount15(a.cash)],['Lening',amount15(a.debt20||0)],['Verwacht',amount15(b.closing)])+
   (p.review?line15('Vorig doel · '+p.review.goal,p.review.ok?'Behaald':'Gemist'):'')+quiet('De koers beïnvloedt jeugdbeleid, risico en investeringen geleidelijk. Je kunt één keer per seizoen bijsturen.')+
   box(['Jeugd','Resultaat','Balans','Herstel'].map(k=>ownBtn21('vision:'+k,k,p.vision===k)).join(''))+
   '<div class="ownGrid21">'+list('Goal','Doel dit seizoen',goals,p.goal)+list('Style','Speelwijze',[['0.22','Verdedigend'],['0.5','Balans'],['0.78','Aanvallend']],p.style<.33?.22:p.style>.66?.78:.5)+
   list('Focus','Werving',[['','Vrije keuze'],...Object.entries(names)],p.focus)+field('Transfer','Transfers (× € 1.000)',p.transfer??Math.floor(cap*.38))+
   field('Pay','Jaarlonen (× € 1.000)',p.cap??Math.ceil(b.payroll))+'</div>'+quiet('Beschikbare kas na verplichtingen '+cash(cap)+'. Bestaande jaarlast '+cash(b.payroll)+'. De kaders beperken jouw eigen beslissingen niet. Voor een gedelegeerd jeugdcontract gelden ze wel.')+box(ownBtn21('policy','Kaders bewaren',true)+go('Organisatie','Stadion en financiering')));
 }
 if(page==='Organisatie'){
  const sale=modWorldFinance.human9(w,a)&&modWorldFacilities.saleTerms11(w,a,'stand');
  return note+wrap('Kapitaal en aflossing',line15('Privé beschikbaar',cash(q.private21(w).cash),'Hieruit betaal je een kapitaalstorting')+line15('Clubkas',cash(a.cash),a.debt20?'Hieruit betaalt de club een extra aflossing':'')+
   field('Funds','Bedrag (× € 1.000)','',1)+box(ownBtn21('inject','Kapitaal storten')+(a.debt20?ownBtn21('debt','Extra aflossen'):'')))+
   (modWorldFacilities.closingOwner44(w,a)?wrap('Noodverkoop bij de jaarafrekening',closingTerms44()+
    box(p.recovery44===w.year?ownBtn21('rescue44:off','Toestemming intrekken'):ownBtn21('rescue44:on','Toestemming geven'))):'')+
   (sale?wrap('Stadion bij geldnood',line15('Noodverkoop hele stadion',cash(sale.sale),'De club verhuist direct naar een sportpark op niveau 1. Bij de eerste uitbreiding of comfortverbetering koop je de bouwrechten terug voor de verkoopprijs.')+
    box(btn('site37:view:stand','Stadion en gevolgen bekijken'))):'')+
   wrap('Geld en organisatie',box(btn('office42:Geld:Overzicht:planCash42','Jaarplan')+
    btn('office42:Geld:Overzicht:sponsors42','Sponsors')+btn('office42:Geld:Overzicht:commercial42','Kaartprijzen')+
    btn('office42:Bestuur:Accommodatie','Accommodatie en personeel')))+
   modUiLicensing.riskPanel(w,a)+wrap('Directie',line15(esc(a.board20.name),'S'+a.board20.year,esc(q.vision20(a.board20)))+quiet('Een nieuwe voorzitter brengt een eigen aanpak mee. Lopende afspraken blijven staan.')+(p.chair===w.year?'':box(ownBtn21('board','Nieuwe voorzitter benoemen'))));
 }
 if(page==='Staf')return note+coachCentre22(a,a.boss20.id!=='me');
 if(page==='Overleg')return note+(a.boss20.id!=='me'?coachDiscussion22(a):'')+wrap('Trainer en eigenaar',clubHead(a)+(a.boss20.id!=='me'?line15(esc(a.boss20.name),p.relation+'/100')+(p.request?quiet(p.request):'')+
  list('Topic','Bespreek',Object.entries(q.topicsOwner21),p.ask)+list('Player','Bij een spelersvraag',a.roster.map(x=>[x.id,x.name]))+box(ownBtn21('talk','Gesprek voeren',true)):quiet('Je bent zelf de trainer. Je kunt met spelers in gesprek via de kleedkamer.')))+
  wrap('Gespreksgeschiedenis',empty15(z.talks.filter(x=>x.club===a.id).slice(0,12).map(x=>'<article><small>S'+x.year+' · '+dateLabel({year:x.year},x.day)+' · '+esc(x.name)+'</small><h3>'+esc(q.topicsOwner21[x.key])+' · '+esc(x.reply)+'</h3><p>'+esc(x.msg)+'</p></article>').join('')));
 const games=w.fixtures.filter(f=>[f.h,f.a].includes(a.id)).sort((x,y)=>x.day-y.day),next=games.find(f=>!f.sc),f=ownPending(w);
 return note+(a.pending22?rosterPanel22(a):'')+wrap('Wedstrijden',clubHead(a)+(next?fixtureRow(next):quiet('Geen resterende clubduels.'))+
 (owner?box(w.finished?btn('season','Nieuw seizoen','primary'):f?btn('cplay',q.ownerMatch21(w,f)?'Wedstrijd bekijken':'Interland spelen','primary')+btn('csim','Simuleren')+(f.type==='intl'?btn('prep','Kies je vijf'):'')+btn('opposition','Analysecentrum'):btn('advance','Naar wedstrijd','primary')+btn('nextday','Volgende dag'))+quiet('De hoofdtrainer kiest de spelers, tactiek en wissels.'):jump('Overzicht','','Naar de wedstrijddag'))+
 (p.request?box(go('Overleg',esc(p.request))):'')+box(go('Belangen')+go('Staf')+go('Beleid')+go('Overleg')+btn('rulesworld','Spelbeheer','tiny')))+
 wrap('Uitslagen',empty15(games.filter(f=>f.sc).reverse().map(fixtureRow).join('')));
}
async function ownerAction21(key,id){
 const q=modWorldDeals,z=q.owner21(w),a=w.teams[z.active],t=w.teams[ownerSelected21],get=id=>$('#own'+id+'21')?.value,num=id=>Number(get(id));
 let text='';
 if(['self','selfok','hire','dismiss','sell','bid','talk','takeover','transferControl','payout','dividend'].includes(key)&&await read('match/'+w.id)){ownerNote21='Rond eerst de lopende wedstrijd af.';render();return true}
 if(key==='show'){ownerSelected21=id;ownerCountry21=w.teams[id].country;go15('Eigendom','Aandelen');return true}
 if(key==='invite'){ownerStaff21=id||'';coachView22.ask='';render();scrollTo(0,0);return true}
 if(key==='review22'){
  proposed22=founderData22();
  const er=proposed22;
  if(!er.short||!er.stadium||!er.place||!er.name){toast('Vul ook de afkorting, plaats en stadionnaam in.');return true}
  modal('Bevestig de oprichting',preview22(er)+line15('Land',esc(er.country))+line15('Inschrijving',er.wait42?'Volgend seizoen':'Zodra mogelijk')+line15('Van privé naar club',cash(er.capital),'Inclusief drie voorzieningen en de eerste bondslicentie')+line15('In de clubkas',cash(er.capital-q.openingOwner21(w,er.country).cost))+
   quiet('Je bezit 100% en draagt het risico van je inleg. Je werft alle spelers zelf.')+'<div class="actions">'+ownBtn21('found','Club oprichten',true)+btn('close','Terug')+'</div>');return true;
 }
 if(key==='found'){
  if(!proposed22||!$('#sheet').open)return true;
  text=q.foundOwner21(w,proposed22);proposed22=null;$('#sheet').close();
  if(!text.startsWith('Club opgericht')){toast(text);return true}
 }
 if(key==='bidreview'||key==='sellreview'){
  const sell=key==='sellreview',qty=num(sell?'Sale':'Qty'),held=z.portfolio[t.id]?.pct||0;
  if(!Number.isSafeInteger(qty)||qty<1||qty>(sell?held:100-held)){toast('Controleer het percentage.');return true}
  const amount=sell?q.shareQuote22(w,t,qty).sale:num('Bid');
  if(sell&&!amount){toast('Er is geen bod voor dit percentage.');return true}
  if((sell?!Number.isSafeInteger(Math.round(amount*1000)):!Number.isSafeInteger(amount))||amount<=0||!sell&&amount>w.private21.cash){toast('Controleer het bedrag en je privérekening.');return true}
  const pct=held+(sell?-qty:qty);
  modal(sell?'Belang verkopen':pct===100?'Volledige overname':'Bod bevestigen',line15(esc(t.name),held+'% → '+pct+'%')+line15(sell?'Ontvangst bij verkoop':'Bod uit eigen vermogen',cash(amount))+line15('Privé bij akkoord',cash(w.private21.cash+(sell?amount:-amount)))+
   (sell?'':line15('Geschatte waarde van de aankoop',cash(q.ownerValue21(w,t).value*qty/100),'De prijs van de verkoper kan boven de geschatte waarde liggen.'))+
   quiet(pct>50?'Je hebt de zeggenschap en draagt het risico. De schulden blijven bij de club.':held>50?'Je draagt de zeggenschap over.':'Je deelt naar rato in een eventuele dividenduitkering. Je belang kan in waarde dalen.')+
   '<div class="actions">'+ownBtn21(sell?'sell':'bid',sell?'Verkoop bevestigen':'Bod uitbrengen',true)+btn('close','Terug')+'</div>');
  $('#sheet').dataset.ownerQuote34=JSON.stringify([t.id,w.year,w.day,held,sell,qty,amount,z.book.length]);
  return true
 }
 if(['bid','sell'].includes(key)){
  const sheet=$('#sheet'),sell=key==='sell',qty=num(sell?'Sale':'Qty');
  if(!sheet.open||!t)return true;
  const amount=sell?q.shareQuote22(w,t,qty).sale:num('Bid');
  const held=z.portfolio[t.id]?.pct||0,approved=sheet.dataset.ownerQuote34;
  delete sheet.dataset.ownerQuote34;
  sheet.close();
  if(approved!==JSON.stringify([t.id,w.year,w.day,held,sell,qty,amount,z.book.length])){
   toast('Het voorstel is gewijzigd. Controleer het opnieuw.');return true
  }
 }
 if(key==='bid'&&num('Qty')>0)text=q.tradeOwner21(w,t,num('Qty'),num('Bid'));
 if(key==='sell'&&num('Sale')>0)text=q.tradeOwner21(w,t,-num('Sale'),0);
 if(['dividend','payout','transferControl','takeover'].includes(key)){
  const sheet=$('#sheet'),stake=z.portfolio[t?.id];
  const sale=['transferControl','takeover'].includes(key),limit=t&&q.ownerDividend21(w,t);
  const sum=sale?q.takeover42(w,t)?.sale:stake?.pct>50?num('Payout'):limit;
  const amount=sale?sum:modWorldFinance.round9(sum*stake?.pct/100);
  if(!stake||!sum||sum<0||!sale&&(!Number.isSafeInteger(sum)||sum>limit)){toast('Controleer het bedrag en de beschikbare winst.');return true}
  const fingerprint=JSON.stringify([t.id,sale,stake.pct,sum,w.year,w.day,z.book.length,t.cash]);
  if(key==='payout'||key==='takeover'){
   modal(sale?'Club overdragen':'Winst verdelen',line15(esc(t.name),cash(sum),sale?'Je verkoopt je volledige belang van '+stake.pct+'%. De clubkas en lopende contracten blijven bij de club.':'Eenmalige uitkering dit seizoen')+
    line15('Naar privé',cash(amount),'Nieuw saldo '+cash(q.private21(w).cash+amount))+
    (!sale&&stake.pct<100?line15('Andere aandeelhouders',cash(sum-amount)):'')+
    line15('Clubkas daarna',cash(t.cash-(sale?0:sum)))+
    (sale?quiet('De nieuwe eigenaar beslist voortaan over clubbeleid, transfers en contracten.'):quiet('Investeringen en betalingen moeten daarna uit een kleinere kas komen.'))+
    '<div class="actions">'+ownBtn21(sale?'transferControl':'dividend',sale?'Club verkopen':'Uitkeren',true)+btn('close','Terug')+'</div>');
   sheet.dataset.operation42=fingerprint;return true;
  }
  if(!sheet.open||sheet.dataset.operation42!==fingerprint){toast('Controleer het gewijzigde voorstel opnieuw.');return true}
  delete sheet.dataset.operation42;sheet.close();
  text=sale?q.sellControl42(w,t,sum):q.ownerFund21(w,t,'dividend',sum);
 }
 if(a){
  if(key==='rescue44'){
   if(!['on','off'].includes(id))return true;
   const allow=id==='on';
   if(allow&&!window.confirm('Mag '+a.name+' bij een tekort na de laatste betaling van seizoen '+w.year+' bouwprojecten stoppen en voorzieningen verkopen, ook het stadion?'))return true;
   if(!modWorldFacilities.closingMandate44(w,a,allow))return true;
   text=allow?'Toestemming voor deze jaarafrekening gegeven.':'Toestemming ingetrokken.';
  }
  if(key==='inject'||key==='debt'){
   const n=num('Funds'),loan=key==='debt',limit=loan?Math.min(a.cash,a.debt20||0):w.private21.cash;
   if(!Number.isSafeInteger(n)||n<1||n>limit){toast(loan?'Kies een bedrag binnen de clubkas en de restschuld.':'Controleer het bedrag en je privérekening.');return true}
   modal(loan?'Extra aflossen':'Kapitaal storten',line15(esc(a.name),cash(n),loan?'Uit de clubkas':'Van je privérekening naar de clubkas')+
    (loan?line15('Resterende lening',cash(a.debt20-n))+line15('Clubkas na aflossing',cash(a.cash-n))+
     quiet('Opgebouwde rente blijft verschuldigd. Er wordt niets van je privérekening afgeschreven.'):
     line15('Privé na storting',cash(w.private21.cash-n))+line15('Clubkas na storting',cash(a.cash+n),'Vóór betaling van eventuele achterstallige salarissen')+quiet('Je krijgt geen extra aandelen. Je kunt je inleg verliezen.'))+
    '<div class="actions">'+ownBtn21(key+'ok10:'+n,loan?'Aflossen':'Storten',true)+btn('close','Terug')+'</div>');
   return true
  }
  if(key==='injectok10'||key==='debtok10'){
   const sheet=$('#sheet');
   if(!sheet.open||+id!==num('Funds'))return true;
   sheet.close();text=q.ownerFund21(w,a,key==='debtok10'?'debt':'inject',+id)
  }
  if(key==='vision')text=q.directionOwner21(w,a,id);
  if(key==='policy')text=q.ownerStrategy21(w,a,{goal:get('Goal'),focus:get('Focus'),style:num('Style'),transfer:num('Transfer'),cap:num('Pay')});
  if(key==='board'&&a.policy21.chair!==w.year){q.board20(w,a,'Aanstelling door eigenaar');a.policy21.chair=w.year;text='Voorzitter aangesteld · '+a.board20.name}
  if(key==='dismiss'){const d=$('#sheet');if(d.open)d.close();text=q.ownerDismiss21(w,a)}
  if(key==='self'||key==='selfok'){
   const sheet=$('#sheet'),terms=q.ownerSelf21(w,a,true);
   if(key==='selfok'){
    if(!sheet.open)return true;
    sheet.close();
    text=sheet.dataset.contract34===JSON.stringify(terms)?q.ownerSelf21(w,a):'De voorwaarden zijn gewijzigd. Controleer je contract opnieuw.';
    delete sheet.dataset.contract34;
   }else if(typeof terms==='string')text=terms;
   else{
    modal('Zelf trainer worden',modUiCoachTalk.summary(w,{...terms.proposal,startDay34:w.day})+
     line15('Afrekening met '+esc(a.boss20.name),cash(terms.exit+terms.due),'Door de club te betalen, inclusief eventuele ontslagvergoeding')+
     quiet('Met je handtekening neem je het direct over. Overige sollicitaties vervallen.')+
     '<div class="actions">'+ownBtn21('selfok','Contract ondertekenen',true)+btn('close','Terug')+'</div>');
    sheet.dataset.contract34=JSON.stringify(terms);
    return true
   }
  }
  if(['hire','extend'].includes(key)&&num('Salary')>a.cash&&
    !confirm('Het jaarloon van '+cash(num('Salary'))+' is hoger dan de huidige clubkas van '+cash(a.cash)+'. Toekomstige inkomsten zijn onzeker. Wil je dit risico nemen?'))return true;
  if(key==='hire'){
   text=q.offerOwner21(w,a,ownerStaff21,num('Salary'),num('Freedom'),num('Duration'),coachView22.move);
   if(a.boss20.id===ownerStaff21)ownerStaff21='';
  }
  if(key==='extend')text=q.extendCoach22(w,a,num('Salary'),num('Duration'));
  if(key==='talk'){
   const topic=get('Topic'),person=get('Player');
   text=q.talkOwner21(w,a,topic,person);
   if(text)modal(a.boss20.name,'<div class="thread31">'+bubble31('Jij',q.topicsOwner21[topic],true)+bubble31(a.boss20.name,text)+'</div>'+btn('close','Verder praten','primary'));
  }
 }
 ownerNote21=text||'Controleer de invoer.';await saveWorld(w);
 if(key==='found'&&text.startsWith('Club opgericht')){go15('Eigendom','Mijn club');modal('Je club is opgericht',moment31(w.teams[w.owner21.active],'Een nieuw begin',text)+btn('close','Naar mijn club','primary'))}else render();
 scrollTo(0,0);return true;
}

function menu15(){
 if(w.unemployed20)return '<section class="hub15"><h2>Voetbalwereld</h2><div>'+['Competities','Europa','Interlands','Wereld','Trainer','Eigendom','Historie'].map(k=>jump(k,'',ico(hubs[k][0])+'<span>'+hubs[k][1]+'</span>','tile15')).join('')+'</div></section>';
 return [['Wedstrijddag',['Selectie','Tactiek','Kalender','Inbox']],['Clubzaken',['Transfers','Scout','Bestuur','Geld']],['Voetbalwereld',['Competities','Europa','Interlands','Wereld']],['Carrière',['Trainer','Eigendom','Statistieken','Historie']]].map(([title,keys],i)=>'<section class="hub15 tone'+i+'"><h2>'+title+'</h2><div>'+keys.map(k=>jump(k,'',ico(hubs[k][0])+badge15(k)+'<span>'+hubs[k][1]+'</span>','tile15')).join('')+'</div></section>').join('');
}
const places31=new Map();
function go15(k,p='',back=false,restore=false){
 if(isOwnerDesk42()&&!['Transfers','Scout','Selectie','Geld','Bestuur','Competities','Europa'].includes(k)){
  switchDesk42(false);if(k!=='Eigendom'){k='Eigendom';p='Mijn club'}back=true;restore=false;
 }
 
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
 if(!w.custom)recover(w,me());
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
function finance31(t,b,f,closed){
 const year=closed?t.ledger:null,snap=year?.balance9||modWorldFinance.snapshot9(w,t);
 const forecast=closed?year.closing:b?.closing;
 const q=modWorldLicence.report11(w,t),cap=modWorldFinance.credit9(w,t);
 const flows=[];
 modUiAccounts.movements(f,(_,n)=>{if(Number.isFinite(n))flows.push(n);return ''});
 if(closed)flows.push(f.income,f.merit,f.transition,-f.payroll,-f.operating,-f.maintenance,-f.interest,-f.fine,f.other);
 const total=sign=>flows.filter(n=>Number.isFinite(n)&&n*sign>0).reduce((a,n)=>a+n*sign,0);
 const incoming=total(1),outgoing=total(-1),diff=t.cash-(closed?year.opening:t.opening??t.cash);
 const reconcile=Number.isFinite(diff)&&Math.abs(incoming-outgoing-diff)<.002;
 const item=(act,title,n)=>btn('go15:Geld:'+act,'<small>'+title+'</small><b class="'+(n<0?'minus21':'')+'">'+(Number.isFinite(n)?cash(n):'–')+'</b>','stat31');
 const data=(t.period9?.year===w.year?t.period9.balances:[]).filter(v=>v&&Number.isFinite(v[1])&&v[0]<w.day).map(x=>[x[0],x[1]]);
 if(!data.length&&w.day>0&&Number.isFinite(t.opening))data.push([0,t.opening]);
 data.push([w.day,t.cash]);
 const values=data.map(x=>x[1]),min=Math.min(...values),max=Math.max(...values);
 const y=n=>max===min?31:57-50*(n-min)/(max-min);
 const points=data.map(([day,n])=>[6+(day-data[0][0])*308/Math.max(1,w.day-data[0][0]),y(n)]);
 const chart=data.length>1?'<svg class="trend31" viewBox="0 0 320 66" role="img" aria-label="Clubkas van '+cash(values[0])+' naar '+cash(t.cash)+'">'+
 (min<0&&max>0?'<path stroke="#ffb57d" stroke-dasharray="4 5" d="M0 '+y(0)+'h320"/>':'')+
 '<path d="M'+points.join(' L')+' V65 H6Z" fill="#70f1ce18"/><polyline fill="none" stroke="#7cf5cd" stroke-width="2.8" points="'+points.join(' ')+'"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#c6ffeb"><title>'+dateLabel(w,data[i][0])+' · '+cash(values[i])+'</title></circle>').join('')+'</svg><div class="legend31"><small>'+dateLabel(w,data[0][0])+' · '+cash(values[0])+'</small><small>'+dateLabel(w)+' · '+cash(t.cash)+'</small></div>':'';
 const bars=[['Ontvangsten',incoming],['Uitgaven',outgoing]].map(([k,n])=>'<div class="bar31"><span>'+k+'</span><b>'+cash(n)+'</b><i style="width:'+100*n/Math.max(1,incoming,outgoing)+'%"></i></div>').join('');
 const own=modWorldFinance.human9(w,t);
 return '<section class="vault31"><small>Clubkas · '+dateLabel(w)+'</small><h2>'+cash(t.cash)+'</h2>'+chart+
 '<div class="legend31"><b>'+ (closed?'Boekjaar afgesloten':'Verwacht saldo aan het eind van dit seizoen')+'</b><strong'+(forecast<0?' class="loss44"':'')+'>'+(Number.isFinite(forecast)?cash(forecast):'–')+'</strong></div>'+(closed?'':'<small>Zonder toekomstige kaartverkoop.</small>')+'</section>'+
 modUiLicensing.riskPanel(w,t)+'<section class="pulse31">'+
 ((t.media44?.status==='held'||own&&cap)?'<div>'+
  (t.media44?.status==='held'?'<button data-money44="media44">Bod bekijken</button>':'')+
  (own&&cap?'<button data-money44="loanEntry44">Lening bekijken</button>':'')+'</div>':'')+
 item('Boekhouding','Saldo veranderd met',diff)+item('Boekhouding',closed?'Jaarresultaat':'Resultaat tot nu toe',snap.profit)+
 item('Contracten','Spelersloon per week',b?.weekly)+item('Toezicht','Openstaande lening',snap.debt)+
 item('Toezicht','Mogelijk leenbedrag',cap)+item('Toezicht','Nog te betalen',snap.due)+
 '<div>'+jump('Geld','Prognose','Begroting')+jump('Geld','Boekhouding','Boekhouding')+'</div>'+
 (own&&!closed?'<div>'+(!t.insolvent22&&w.strength?.[t.country]&&modWorldDeals.controls42(w,t)?'<button data-money44="planCash42">Vooruitkijken</button>':'')+
 '<button data-money44="sponsors42">Sponsor</button><button data-money44="commercial42">Prijzen</button></div>':'')+'</section>'+
 panel('Inkomsten en uitgaven · S'+w.year,(reconcile?bars+quiet('Hier tellen ook leningen en aflossingen mee.'):quiet('De posten sluiten niet volledig aan op de kasmutatie. Controleer de boekhouding.'))+
 quiet('Geld dat je leent of als eigenaar inlegt, telt niet als winst.')+
 (q.maxFee!=null||q.maxWage!=null?stats15(['Transferruimte',q.maxFee==null?'–':cash(q.maxFee)],['Extra jaarloon',q.maxWage==null?'–':cash(q.maxWage)]):'')+
 (own?jump('Eigendom','Beleid','Als eigenaar budgetten instellen'):quiet('Als trainer onderhandel je over spelers. Het bestuur beoordeelt extra ruimte en financiering.')+jump('Bestuur','Overleg','Naar bestuursoverleg'))+
 btn('financial14','Financieel verslag','tiny'))+
 (closed?'':'<details class="budget31"><summary>Resterende begroting</summary>'+moneyDesk(w,t)+'</details>');
}
function finance15(){
 const t=me(),b=budgetForecast(w,t),year=t.ledger?.preEntry11?null:t.ledger;
 const closed=year?.year===w.year,f=closed?year:t.flows||{};
 const {row,report,movements}=modUiAccounts;
 const current={...f,prizes:t.prize||0,gate:t.gateIncome||0,europe:(f.entry||0)+(f.result||0)+(f.title||0)};
 const downloadBtn=btn('financial14',ico('file')+' Financieel verslag','download15');
 if(page15==='Toezicht')return modUiLicensing.clubReport11(w,t);
 if(page15==='Overzicht')return finance31(t,b,closed?year:current,closed)+modUiAccounts.business9(w,t);
 if(page15==='Contracten')return isOwnerDesk42()?ownerContracts42(t):roster15('Contracten');
 if(page15==='Clubs'){
 const all=Object.values(w.teams),clubs=all.filter(x=>x.country===nation),red=all.filter(x=>x.cash<0);
 return panel('Clubkassen',countries15()+stats15([[nation],amount15(sum15(clubs.map(x=>x.cash)))],['In het rood',clubs.filter(x=>x.cash<0).length+' / '+clubs.length])+
 tabs15('part15',[0,1,2,3,4].map(d=>[d,d===4?'Wacht':'D'+(d+1)]),part15)+clubs.filter(x=>x.division===part15).sort((a,b)=>b.cash-a.cash).map(x=>line15(crest(x)+esc(x.name),amount15(x.cash),x.debt20?'Lening '+cash(x.debt20):'','clubpage:'+x.id+':money')).join('')+
 quiet('Wereldwijd '+cash(sum15(all.map(x=>x.cash)))+' · '+red.length+' clubs met een tekort van samen '+cash(-sum15(red.map(x=>x.cash)))+'. '+modUiAccounts.licenceHistory11(w)));
 }
 if(page15==='Verslagen'){
 const list=[year,...w.history.filter(h=>h.club===w.club&&h.finance&&h.year!==year?.year).map(h=>h.finance)].filter(Boolean);
 const raw=modUiDesk.reportHTML(w,t);
 const content=raw.slice(raw.indexOf('<header>'),raw.indexOf('</html>')).replace('<header>','<div class="cap16">').replace('</header>','</div>');
 return panel('Financieel verslag','<div class="report16">'+content+'</div><div class="actions">'+btn('boardroom','Contracten bekijken')+btn('export16','Kopie opslaan','tiny')+'</div>')+
 (list.length?panel('Archief',tabs15('year15',list.map((h,i)=>[i,'S'+h.year]),year15)+report(list[year15]||list[0])):'');
 }
 if(page15==='Premies')return panel('Prijzengeld',row('Nationale beker',f.cup,true)+row('Europese start- en rondegelden',f.entry,true)+row('Wedstrijdpremies',f.result,true)+row('Europese titel',f.title,true)+row('Totaal',closed?f.prizes:t.prize,true)+'<h3>Europese premies</h3>'+tabs15('cup15',euros.map((n,i)=>[i,['Champions','Europa','Conference'][i]]),cup15)+
 [[4300,'Startgeld'],[550,'Per zege'],[180,'Per gelijkspel'],[5200,'Halve finale'],[6800,'Finale'],[5000,'Titelbonus']].map(([n,k])=>row(k,Math.round(n*modWorldFinance.europeanRates[cup15]),true)).join('')+quiet('De wedstrijdpremies gelden tot en met de halve finale. Bij de finale komt de titelbonus bovenop het finalegeld.')+jump('Europa','','Bekijk de toernooien'));
 if(page15==='Transfers')return panel('Transfers en contracten',row('Verkoop en verhuur',f.sales,true)+row('Aankoop en huur',-(f.signings||0),true)+row('Contractkosten',-(f.fees||0),true)+row('Gereserveerd in depot',f.depot14)+row('Netto',(f.sales||0)-(f.signings||0)-(f.fees||0)+(f.depot14||0),true)+jump('Transfers','Transacties','Bekijk transacties'));
 if(closed&&(page15==='Prognose'||page15==='Boekhouding'))return panel('Afgesloten boekjaar · S'+w.year,report(year)+downloadBtn);
 if(page15==='Prognose')return panel('Jaarprognose',stats15(['Verwachte kas',amount15(b.closing)],['Mutatie',amount15(b.closing-t.cash)])+
 row('Clubkas nu',t.cash,true)+row('Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0),true)+row('Premie eindstand',b.merit)+(b.bonuses45?row('Verdiende premies voor spelers en trainer',-b.bonuses45):'')+modUiAccounts.seasonTickets45(b)+row('Spelerslonen nog te betalen',-b.remaining11,true)+row('Bondslicentie',-b.licence)+row('Exploitatie',-b.operations+(b.planned37||0),true)+row('Na oplevering',-b.planned37)+row('Onderhoud',-b.maintenance,true)+row('Roodstandsrente',-b.interest)+row('Restant sponsoring min personeel',b.commercial)+row('Aflossing en leenrente',b.financing)+row('Termijnen',b.instalments)+(b.purchases?row('Verplichte overnames na aanbetaling',-b.purchases):'')+(b.proceeds?row('Uit depot bij overstap',b.proceeds):'')+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+quiet(w.finance30From>w.year?'Voor dit lopende seizoen blijven de oude tarieven gelden. Vanaf volgend seizoen veranderen de vaste inkomsten en de kosten voor publieksdiensten en grote thuiswedstrijden.':'In de exploitatie zit '+cash(modWorldFinance.settlement(w,t).medical35)+' voor medische begeleiding en '+cash(modWorldFinance.settlement(w,t).school29)+' voor de jeugdopleiding. Ook competitie, selectie, stadioncapaciteit en scouting tellen mee. '+(modWorldFinance.settlement(w,t).services30?'In dit bedrag zit '+amount15(modWorldFinance.settlement(w,t).services30)+' voor administratie, media en supporters. ':'')+'De organisatie van thuiswedstrijden betaal je per duel. Bij grote opkomsten stijgen de kosten per bezoeker.')+quiet('De eindstand telt mee zodra die vaststaat. Nieuwe premies, licenties en divisiewissels kunnen het saldo aan het eind van het seizoen nog veranderen.')+downloadBtn)+modUiAccounts.debtCard10(w,t);
 return panel('Boekhouding · S'+w.year,stats15(['Saldo aan het begin van het seizoen',amount15(t.opening??t.cash)],['Mutatie',amount15(t.cash-(t.opening??t.cash))])+empty15(movements(current),'Nog geen kasbewegingen.')+row('Clubkas nu',t.cash,true)+downloadBtn);
}
function transfer15(){
 const t=me();
 if(page15==='Rapporten')return reports21();
 if(page15==='Shortlist')return watchedYouth29()+transfer();
 if(page15==='Huur'){
 const players=t.roster.filter(p=>p.loan),out=outgoingLoans(w);
 const terms=p=>(p.loan.end42?'Terug op '+dateLabel(w,p.loan.end42)+' · ':'')+Math.round((p.loan.share??1)*100)+'% loon voor de huurclub · '+(p.loan.option?(p.loan.must28?'koopverplichting ':p.loan.purchase42?'voorwaardelijke koop ':'koopoptie ')+cash(p.loan.option)+' vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))+(p.loan.agreed17?' · '+modWorldDeals.roles17[p.loan.agreed17.role]+' · '+cash(p.loan.agreed17.weekly)+'/week':''):'geen koopoptie');
 return panel('Huur en koopopties',marketClock14()+'<div class="actions">'+btn('rent15','Huurmarkt','primary')+jump('Selectie','','Verhuur via spelersprofiel')+'</div>'+quiet('Tik op een huurspeler voor afspraken, contact of beëindiging.')+'<h3>Gehuurd</h3>'+empty15(players.map(p=>line15(esc(p.name),esc(name(p.loan.owner)),terms(p)+'<br>'+message27(t,p),'contract27:'+p.id+':'+t.id)+btn('player:'+t.roster.indexOf(p)+':Beheer',p.loan.option!=null?'Speler en koopoptie':'Spelersprofiel','tiny')).join(''),'Geen huurspelers.')+'<h3>Verhuurd</h3>'+empty15(out.map(({p,t:borrower})=>line15(esc(p.name),esc(borrower.name),terms(p)+'<br>'+message27(borrower,p),'contract27:'+p.id+':'+t.id)+btn('loanProgress12:'+p.id,'Ontwikkeling','tiny')).join(''),'Geen uitgaande huur.')+history27(t));
 }
 if(page15==='Bodarchief')return futureDeals14(me())+panel('Afgehandelde biedingen',tabs15('bid15',['','Afgerond','Vastgelegd','Afgewezen','Ander aanbod','Verlopen','Ingetrokken'].map(x=>[x,x||'Alles']),bid15)+empty15((w.bidLog||[]).filter(x=>x.club===w.club&&(!bid15||x.state===bid15)).map(x=>line15(esc(x.name),esc(x.state),'S'+x.year+' · '+dateLabel(x,x.day)+' · '+(x.incoming?'Van ':'Aan ')+esc(x.other==='free'?'Vrije markt':name(x.other))+' · '+cash(x.amount)+(x.week17?' · '+modWorldDeals.roles17[x.role17]+' · '+cash(x.week17)+'/wk':'')+(x.reason17?' · '+esc(x.reason17):''))).join('')));
 return transfer();
}
function summary15(ff,id){
 const games=ff.filter(f=>f.sc&&!f.forfeit14&&(!id||[f.h,f.a].includes(id))),n=games.length;
 if(!n)return quiet('Nog geen wedstrijden gespeeld.');
 const scores=games.map(f=>id&&id===f.a?f.sc.slice().reverse():f.sc);
 const a=sum15(scores.map(x=>x[0])),b=sum15(scores.map(x=>x[1])),d=scores.filter(([x,y])=>x===y).length,v=scores.filter(([x,y])=>x>y).length;
 return stats15(['Duels',n],['Goals',id?a+' – '+b:a+b],['Per duel',((a+b)/n).toFixed(2).replace('.',',')],...(id?[['W – G – V',v+' – '+d+' – '+(n-d-v)],['De nul',scores.filter(x=>!x[1]).length]]:[['Gelijk',d],['0 – 0',scores.filter(x=>!x[0]&&!x[1]).length]]));
}
function honours15(kind){
 const seasons=[{year:w.year,winners:w.winners},...w.history];
 return empty15(seasons.map(h=>{
 const rows=Object.entries(h.winners||{}).filter(([title,id])=>kind==='eu'?euros.includes(title):kind==='nat'?id?.startsWith('n'):id===w.club);
 const c=h.clubs?.[w.club];
 if(kind==='club'&&c?.place===1&&c.division<4)rows.unshift([divName(c.division),w.club]);
 if(kind==='club'&&h.year===w.year&&w.finished&&me().division<4&&w.pyramid[me().country][me().division][0]===w.club)rows.unshift([divName(me().division),w.club]);
 return rows.length?'<h3>Seizoen '+h.year+'</h3>'+rows.map(([title,id])=>line15(esc(LEAGUE[title]?'Beker '+title:title),crest(byId[id])+esc(name(id)),'',id.startsWith('n')?'focus15:'+id:'clubview:'+id)).join(''):'';
 }).join(''),'Er zijn nog geen prijzen uitgereikt.');
}
function domestic15(){
 if(page15==='Coëfficiënten')return coefficients(w);
 const ff=w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div);
 const head=countries15()+'<h3>'+esc(nation)+'</h3>';
 if(page15==='Wachtkamer')return panel('Wachtkamer',head+cabinet32.entry('wait/'+nation)+(division(w,nation,4).length>=3?standingsHtml(standings(w,nation,4),4)+quiet('De kampioen promoveert rechtstreeks en de nummer twee speelt om promotie, onder voorbehoud van de licentiecontrole.'):waitingRoom(w,nation))+w.fixtures.filter(f=>f.type==='wait'&&f.code===nation||f.tie21==='wait:'+nation).map(fixtureRow).join(''));
 if(page15==='Play-offs')return panel('Promotie en degradatie',head+placementLedger11(nation)+quiet('Doorgaans wisselen de nummers één en acht van divisie. Nummer zeven speelt tegen de nummer twee van het niveau eronder. De bond verwerkt de licenties bij de seizoensovergang.')+empty15(w.fixtures.filter(f=>f.type==='playoff'&&f.code===nation).map(f=>'<h3>'+divName(f.stage)+' / '+divName(f.stage+1)+'</h3>'+fixtureRow(f)).join(''),'Indeling na het wachtkamertweeluik op '+dateLabel(w,157)+'.'));
 if(page15==='Cijfers')return panel(nation,countries15()+tiers15()+summary15(ff)+standings(w,nation,div).map(r=>club15(w.teams[r.id],r.gf+' – '+r.ga,r.w+' W · '+r.d+' G · '+r.l+' V')).join(''));
 if(page15==='Kampioenen')return panel('Kampioenen',head+tiers15()+empty15(w.history.map(h=>{
 const winner=Object.keys(h.clubs||{}).find(id=>archivedClub11(id)?.country===nation&&h.clubs[id].division===div&&h.clubs[id].place===1);
 return winner?club15(archivedClub11(winner),'S'+h.year,'Beker · '+esc(name(h.winners[nation]))):'';
 }).join('')));
 return competition();
}
function europe15(){
 if(page15==='Coëfficiënten')return coefficients(w);
 if(page15==='Winnaars')return panel('Europese winnaars',honours15('eu'));
 const picks=tabs15('cup15',euros.map((n,i)=>[i,['Champions','Europa','Conference'][i]]),cup15);
 const games=w.fixtures.filter(f=>f.type==='euro'&&+f.code===cup15),groups=w.euroGroups[cup15]||[];
 if(page15==='Deelnemers')return panel('Groepsloting',picks+empty15(groups.map((g,i)=>'<h3>Groep '+String.fromCharCode(65+i)+'</h3>'+g.map(id=>club15(w.teams[id],flag(LEAGUE[w.teams[id].country]),esc(w.teams[id].country))).join('')).join(''),'De eerste loting volgt aan het begin van seizoen twee.'));
 if(page15==='Prestaties'){
 const points=modWorldCompetitions.europeContribution(w);
 return panel('Europese prestaties',picks+summary15(games)+groups.flat().map(id=>club15(w.teams[id],cash(sum15(games.map(f=>f.prizes?.[f.h===id?0:f.a===id?1:2]||0))),'Prijzengeld')).join('')+'<h3>Alle toernooien · bijdrage per land</h3>'+empty15(Object.entries(points||{}).sort((a,b)=>b[1]-a[1]).map(([country,n])=>line15(flag(LEAGUE[country])+country,n.toFixed(3).replace('.',','))).join('')));
 }
 return panel('Europees voetbal',picks+cabinet32.entry('euro/'+cup15)+tournamentView(w,standingsHtml,fixtureRow,cup15));
}
function international15(){
 const focus=internationalFocus||w.coach||'n'+LEAGUE[me().country],all=w.fixtures.filter(f=>f.type==='intl'),rows=Object.entries(w.elo).sort((a,b)=>b[1]-a[1]),tours=w.tournaments||[];
 const buttons='<div class="actions">'+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen','tiny')+(w.coach?btn('nationals','Selectie kiezen','tiny'):'')+'</div>';
 if(page15==='Winnaars')return panel('Internationale winnaars',honours15('nat'));
 if(page15==='Oproepen')return panel('Interlandreizen',empty15(modWorldInternationalDuty.localPlayers45(w).filter(p=>awayOnDuty(w,p)).map(p=>line15(flag(p.nat)+esc(p.name),dateLabel(w,w.nationalCamp.end),'Uiterlijk terug na')).join(''),'Nu geen spelers op interlandreis.')+
 '<h3>Oproepen per periode</h3>'+empty15((w.calls15||[]).map(c=>line15('S'+c.year+' · '+dateLabel(c,c.start)+' – '+dateLabel(c,c.end),c.players.length,c.players.map(p=>flag(p.nat)+esc(p.name)+(p.hurt16?' (afgemeld)':p.sub16?' (vervanger)':'')).join(' · '))).join(''))+
 '<h3>Verplaatste wedstrijden</h3>'+empty15(w.fixtures.filter(f=>f.originalDay&&owned(f)).map(f=>quiet(dateLabel(w,f.originalDay)+' → '+dateLabel(w,f.day))+fixtureRow(f)).join('')));
 if(page15==='Landen'||page15==='Ranglijst'){
 const regions=['',...new Set(nations.map(n=>n.k))],prev=w.history[0]?.elo;
 const list=rows.map(([id,n],i)=>({id,n,i})).filter(o=>!region15||modDataNations.byCode[o.id.slice(1)].k===region15);
 if(page15==='Landen')list.sort((a,b)=>name(a.id).localeCompare(name(b.id),'nl'));
 const page=Math.min(rankingPage,Math.floor((list.length-1)/12));
 return panel(page15,buttons+tabs15('region15',regions.map(r=>[r,r||'Alle']),region15)+list.slice(page*12,page*12+12).map(({id,n,i})=>line15((i+1)+'. '+crest(byId[id])+esc(name(id)),n+(prev?.[id]!=null?' ('+(n>prev[id]?'+':'')+(n-prev[id])+')':''),modDataNations.byCode[id.slice(1)].k,'focus15:'+id)).join('')+tabs15('rank15',Array.from({length:Math.ceil(list.length/12)},(_,i)=>[i,i+1]),page));
 }
 if(page15==='Selecties'){
 const team=modWorldInternational.callups(w)[focus],fixtures=all.filter(f=>[f.h,f.a].includes(focus)),employers=new Map(Object.values(w.teams).flatMap(t=>t.roster.map(p=>[p.id,t])));
 const n=w.globe20?.nations[focus];
 const reports=team.roster.map(p=>{
  const t=employers.get(p.id);
  const known=w.coach===focus||t&&((!w.unemployed20&&t.id===w.club)||t.id===w.owner21?.active);
  const confidence=known?100:w.unemployed20?0:modUiTransferTerms.scouting20(w,p);
  const [low,high,rating]=modUiTransferTerms.guess20(w,p,'rating',confidence);
  const [min,max]=modUiTransferTerms.guess20(w,p,'fit',confidence);
  const fit=known?Math.round(p.fit):(min===1?0:min)+'–'+(max===99?100:max);
  const profile=known?p.profile:modWorldMarket.profile42(w,p,confidence);
  return {p,t,known,rating,label:known?rating:low+'–'+high,fit,profile};
 });
 const five=reports.map(x=>x.rating).sort((a,b)=>b-a).slice(0,5);
 const estimated=reports.some(x=>!x.known);
 const strength=five.length?(five.reduce((sum,n)=>sum+n,0)/five.length).toLocaleString('nl-NL',{minimumFractionDigits:1,maximumFractionDigits:1}):'—';
 const history=n?.history?.length?'<details><summary>Bondscoaches door de jaren</summary>'+n.history.slice().reverse().map(([y,b,g,win,r,titles])=>line15(esc(b),'S'+y,r+' punten · '+win+' zeges uit '+g+' tot dan toe · '+esc(titles.join(', ')))).join('')+'</details>':'';
 return panel(name(focus),buttons+(n?line15('Bondscoach',w.coach===focus?'Jij':esc(n.coach?.name||'Interim'),quantity(n.games,'interland')+' · '+quantity(n.wins,'zege')+' · '+quantity(n.goals,'goal'))+history:'')+jump('Interlands','Landen','Ander land')+summary15(fixtures,focus)+'<h3>'+(w.nationalCamp?.squads[focus]?'Opgeroepen':'Verwachte selectie')+' · '+(estimated?'ca. ':'')+strength+'</h3>'+
 (estimated?quiet('De sterkte van de beste vijf is een schatting. Bij spelers van buiten je eigen ploegen zie je een bereik voor rating en fitheid.'):'')+
 reports.map(({p,t,label,fit,profile},i)=>{
 return line15((i+1)+'. '+esc(p.name),label,esc(profile)+' · '+esc(t?.name||'Buiten de clubcompetities')+' · '+fit+'% fit · '+quantity(p.caps15||0,'interland')+' · '+quantity(p.life20?.countryGoals||0,'goal'),'story20:'+p.id);
 }).join('')+'<h3>Programma en uitslagen</h3>'+empty15(fixtures.map(fixtureRow).join(''),'Dit seizoen geen wedstrijden gepland.'));
 }
 if(!tours.length)return panel('Interlands',nationalCentre(w,focus,rankingPage,fixtureRow,standingsHtml));
 const tour=tours[tour15]||tours[0],g=Math.min(group15,tour.count-1),index=tour.start+g,group=w.natGroups[index],games=all.filter(f=>f.group===index),ko=all.filter(f=>f.ko&&f.code===tour.title),winner=w.winners[tour.title];
 return panel('Toernooien',buttons+cabinet32.entry('intl/'+tour.title)+tabs15('tour15',tours.map((t,i)=>[i,t.title.replace('Nations League','NL')]),tour15)+'<h3>'+esc(tour.title)+'</h3>'+
 quiet(tour.count+' groepen · '+tour.places+' plaatsen. Eerst de groepspositie. Daarna punten, saldo en goals per duel. Bij volledige gelijkheid op de grens volgt een beslissingsduel.'+(tour.title.startsWith('Nations')?' Drie stijgers en dalers waar mogelijk.':''))+
 all.filter(f=>f.tie21&&f.source21===tour.title).map(fixtureRow).join('')+
 (winner?line15('Winnaar',esc(name(winner)),'','focus15:'+winner):'')+
 tabs15('part15',[[0,'Kwalificatie'],[1,'Eindronde'],[2,'Cyclus']],part15)+
 (part15===0?tabs15('group15',Array.from({length:tour.count},(_,i)=>[i,'G'+(i+1)]),g)+modWorldCompetitions.decided21(w,'intl:'+index,table(group,games,{})).map(r=>line15(crest(byId[r.id])+esc(name(r.id)),r.pts+' pt',quantity(r.gp,'duel')+' · '+r.gf+' – '+r.ga,'focus15:'+r.id)).join('')+games.map(fixtureRow).join(''):part15===1?empty15([...new Set(ko.map(f=>f.stage))].map(s=>{const ff=ko.filter(f=>f.stage===s);return '<h3>'+(ff.length===1?'Finale':'Laatste '+2*ff.length)+'</h3>'+ff.map(fixtureRow).join('')}).join(''),'Loting na de kwalificaties op '+dateLabel(w,97)+' en eventuele beslissingsduels.'):Array.from({length:4},(_,i)=>line15('S'+(w.year+i),2025+w.year+i,['EK · Copa América','Nations League · Afrika Cup · Azië Cup · Gold Cup','WK','Nations League · Afrika Cup · Azië Cup · Gold Cup'][(2026+w.year+i)%4])).join('')));
}
const actHC21=(k,v,label,cls='tiny')=>btn('career21:'+k+':'+v,label,cls);
const teamHC21=id=>esc(w.teams[id]?.name||name(id));
const dateHC21=(r)=>'S'+r.year+' · '+dateLabel({year:r.year},r.day);
const moneyHC21=n=>cash(n||0);
function coachTerms21(c){return modUiCoachTalk.summary(w,c)}
function endContract21(){
 const a=w.private21,c=a?.contract;
 if(!c||a.next||c.until>w.year||w.unemployed20)return '';
 const renewed=c.extend&&boardReport(w).trust>=35-Math.round(me().board20.patience*6);
 return '<div class="hcNote21">'+quiet(renewed?'De directie licht de optie voor één seizoen als je blijft.':'Je contract loopt af. Zonder nieuwe overeenkomst begin je straks zonder club.')+jump('Trainer','Contract','Mijn contract')+'</div>'
}
function contractRoom21(){
 const a=modWorldDeals.syncCareer21(w),c=a.contract,t=c&&w.teams[c.club];
 const guide=t&&modWorldDeals.salaryGuide10(w,t),next=t&&modWorldDeals.nextSalary10(w,c);
 return panel('Mijn contract',coachTerms21(c)+
  (t?modUiLicensing.scale11(c.pay)+line15('Salaris ontvangen',cash(modWorldDeals.receivedSalary10(w,t)),'Dit seizoen van '+esc(t.name)+' · inclusief betaalde achterstanden')+
   (next?line15('Volgende termijn',cash(next.amount),'Gepland voor '+dateLabel(w,next.day)+' als de clubkas het toelaat'):'')+
   quiet('De club betaalt wekelijks. Een seizoen telt 52 loonweken op de verkorte spelkalender. De termijn is je jaarsalaris gedeeld door 52, afgerond op hele euro’s. Premies volgen bij de seizoensafsluiting.')+
   '<details class="salaryGuide10"><summary>Hoe ontstaat een nieuw loonvoorstel?</summary>'+line15('Indicatie nieuw jaarsalaris',cash(guide.pay),'Huidig clubniveau en trainerprofiel')+
   line15('Referentieloon speler',cash(guide.reference),'Schatting per seizoen voor deze club en competitie')+
   (guide.affordability<1?line15('Draagkracht van de club',Math.floor(100*guide.affordability)+'%','Financiële ruimte beperkt het loonvoorstel'):'')+
   quiet('De club weegt ook de kwaliteit en reputatie van de trainer en de eigen financiële ruimte mee. Dit is geen bod. Je huidige contract blijft gelden.')+'</details>':'')+
  (a.next?'<h3>Volgend seizoen</h3>'+coachTerms21(a.next):'')+
  (c&&!a.next?'<div class="actions">'+(modWorldDeals.canTalk21(w,me())?btn('ct34:invite:'+w.club,'Verlenging bespreken','primary'):'')+
    (!w.jobOffer?.signed&&w.owner21?.active!==w.club?
     actHC21('exit',w.club,w.finished?'Vertrek bevestigen':a.resign?'Vertrek herroepen':'Opzeggen per seizoenseinde')+(!w.finished?btn('ct34:resign:'+w.club,'Direct opstappen','tiny'):''):'')+'</div>':'')+
  (a.resign?quiet('Je vertrekt aan het einde van dit seizoen. Je krijgt geen ontslagvergoeding.'):'')+
  '<div class="actions">'+jump('Trainer','Vermogen','Persoonlijke rekening')+jump('Trainer','Vacatures','Vacatures')+'</div>')+
  panel('Contracthistorie',slice20(a.contracts,c=>line15(teamHC21(c.club),cash(c.pay),(c.ended<c.start?'Vóór ingang S'+c.start:'S'+(c.adjusted34||c.start)+' – S'+(c.ended||c.until))+' · '+esc(c.reason))))
}
function privateRoom21(){
 const a=modWorldDeals.syncCareer21(w),c=a.contract,hold=modWorldDeals.netOwner21?.(w)||{value:0,dividends:0,result:0};
 const pnl=modWorldDeals.equityResult21(w,hold);
 const net=a.cash+hold.value,points=[...a.years,[w.year,a.cash,hold.value,net]];
 const top=Math.max(1,...points.map(x=>x[3])),path=i=>points.map((row,k)=>(k?'L':'M')+(k*300/Math.max(1,points.length-1)).toFixed(2)+','+(88-80*row[i]/top).toFixed(2)).join(' ');
 const graph='<svg class="hcGraph21" role="img" aria-label="Ontwikkeling van je vermogen sinds de start van je loopbaan" viewBox="-3 0 306 95"><path stroke="#486580" d="M0 8H300M0 48H300M0 88H300"/><path d="'+path(2)+'" fill="none" stroke="#88acfa" stroke-width="2"/><path d="'+path(3)+'" fill="none" stroke="#78eac9" stroke-width="3"/><circle cx="300" cy="'+(88-80*net/top)+'" r="3" fill="#78eac9"/></svg>';
 return panel('Privévermogen','<div class="private10"><div class="privateHead10"><span>PRIVÉREKENING</span><strong>Seizoen '+w.year+'</strong></div><b>'+cash(a.cash)+'</b><small>Direct beschikbaar</small><div class="privateSplit10"><div><small>Clubbelangen</small><b>'+cash(hold.value)+'</b></div><div><small>Totaal geschat</small><b>'+cash(net)+'</b></div></div></div>'+
  modUiCoachFinance.render(w,'money')+salaryCard10(a)+savingsCard10(a)+
  '<div class="actions">'+jump('Trainer','Contract','Contract')+jump('Trainer','Investeringen','Mijn investeringen')+jump('Eigendom','Belangen','Clubeigendom')+'</div>'+
  '<details class="salaryGuide10"><summary>Vermogen en rendement</summary>'+graph+'<div class="hcLegend21"><b>Vermogen</b><span>Clubbelangen</span><small>S'+w.year+'</small></div>'+
  line15('Waarde belangen',cash(hold.value),'Schatting, niet vrij opneembaar')+line15('Ontvangen dividend',cash(hold.dividends))+
  line15('Gerealiseerd',cash(pnl.realised),'Verkoopresultaat en afgeschreven belangen')+line15('Ongerealiseerd',cash(pnl.unrealised),'Resterende kostprijs '+cash(pnl.basis))+line15('Totaal resultaat',cash(hold.result),'Inclusief dividend')+
  (c?line15('Kas '+teamHC21(c.club),cash(me().cash),'Van de club. Buiten je eigen vermogen.','go15:Geld:Overzicht'):'')+'</details>'+
  '<details class="salaryGuide10"><summary>Loopbaaninkomsten · '+cash(a.earned)+'</summary>'+quiet('Bijgeschreven door je werkgevers sinds de start van je carrière.')+
  Object.entries(a.balance).map(([k,v])=>line15(esc(k),cash(v))).join('')+'</details>')+
 unpaidView22()+annualPrivate22(a)+panel('Rekeningoverzicht',slice20(a.entries,([year,day,label,amount,balance,club])=>line15(esc(label)+(club?' · '+teamHC21(club):''),(amount>0?'+':'')+cash(amount),dateHC21({year,day})+' · saldo '+cash(balance))))
}
function chairRoom21(){
 if(w.unemployed20)return panel('Bestuur',quiet('Je hebt nog geen club.'));
 const a=modWorldDeals.syncCareer21(w),t=me(),r=boardReport(w),e=modWorldDeals.careerSupport21(w,t),finance=budgetForecast(w,t);
 const own=w.owner21?.active===w.club;
 const pending=a.promises.filter(p=>p.club===w.club),past=a.talks.filter(x=>x.club===w.club),due=a.invite;
 const group24=brief=>Object.entries(modWorldDeals.topics21).filter(([k])=>Object.hasOwn(modWorldDeals.brief24,k)===brief).map(([k,label])=>actHC21('ask',k,label,'hcAsk21')).join('');
 const links=group24(true)+jump('Trainer','Contract','Eigen contract','hcAsk21')+'</div><h3>Verzoeken en afspraken</h3><div class="hcTopics21">'+group24(false);
 const invite=due?'<div class="hcNote21"><h3>'+esc(t.board20.name)+'</h3>'+quiet(due.text)+'<div class="actions">'+
  (due.topic==='future'?jump('Trainer','Contract','Bespreek verlenging'):'')+
  (due.topic==='deficit'?'':actHC21('answer','project','Jeugd kansen geven'))+actHC21('answer','solvency','Kas bewaken')+(due.topic==='deficit'?'':actHC21('answer','mandate','Mandaat aanvragen'))+actHC21('answer','hold','Geen toezegging')+'</div></div>':'';
 return panel('Overleg met de voorzitter','<div class="hcHero21"><small>'+teamHC21(w.club)+'</small><h3>'+esc(t.board20.name)+'</h3>'+esc(modWorldDeals.vision20(t.board20))+'</div>'+
 stats15(['Vertrouwen',r.trust+'/100'],['Prognose',amount15(finance.closing)],['Kasdekking',Math.round(100*e.room)+'%'])+
 quiet('Bij een nieuwe aankoop mag dit deel van de resterende kas toekomstige lonen dekken.')+
 (own?'':quiet(modWorldDeals.cashPledge45))+
 (own?quiet('Je bezit de meerderheid. Laat een onafhankelijk bestuur over je eigen beloning beslissen.'):w.finished?jump('Trainer','Contract','Contract en toekomst'):invite+'<h3>Wat wil je bespreken?</h3><details class="boardChoice31" open><summary>Advies en beoordeling</summary><div class="hcTopics21">'+group24(true)+jump('Trainer','Contract','Eigen contract','hcAsk21')+'</div></details><details class="boardChoice31"><summary>Verzoeken en afspraken</summary><div class="hcTopics21">'+group24(false)+'</div></details>'))+
 panel('Afspraken',empty15(pending.slice(0,8).map(x=>line15(esc(x.terms),esc(x.result||'Lopend'),'Tot en met S'+x.until+(x.closing45?' · Eindsaldo '+cash(x.closing45.cash)+' · Openstaand loon '+cash(x.closing45.due)+' · Over '+cash(x.closing45.net):''))).join(''),'Geen open afspraken.'))+
 panel('Gespreksverslag',slice20(past,x=>line15(esc(modWorldDeals.topics21[x.key]||x.chair),esc(x.answer),dateHC21(x)+' · '+esc(x.text))+
 (x.answer==='Tegenvoorstel'&&x.year===w.year&&!w.finished&&past.find(v=>v.key===x.key)===x?actHC21('approve',x.key,'Voorwaarde accepteren'):'')+
 (x.key==='retain'&&x.answer==='Akkoord'&&x.year===w.year?jump('Geld','Contracten','Naar contracten'):'')))
}
async function careerClick21(k,v){
 const d=$('#sheet'),a=modWorldDeals.syncCareer21(w),t=w.teams[v],q=modWorldDeals;
 const persist=async()=>{await saveWorld(w);d.close();render()};
 if(k==='exit'&&!a.next&&!w.jobOffer?.signed){
  if(w.finished)return careerAction('quit20');
  a.resign=!a.resign;await persist();return true
 }
 if(k==='ask'){
  const caption=q.topics21[v],build=modWorldFacilities.buildingProposal(w,me(),v),players=me().roster.filter(p=>p.contract===1&&!p.loan);
  if(!caption)return true;
  const details={reserve:'Een groter deel van de kas mag toekomstige loonkosten dekken na een aankoop.',wages:'Vraag extra ruimte om een hoger spelersloon te kunnen dragen.',assistant:'Huur een assistent in tot de zomer. Kost '+cash(Math.max(1,Math.round(budgetForecast(w,me()).income*.009)))+'.',retain:'Vraag extra loonruimte voor een speler met een aflopend contract.',solvency:'Reserveer meer kasgeld. '+q.cashPledge45,goal:'Vraag om een lichter primair doel bij blessures of financiële problemen.',project:'Beloof in twee seizoenen zes officiële speelbeurten voor de jeugd.',mandate:'Vraag ruimte voor eigen aankopen in ruil voor het halen van het hoofddoel.',policy:'Laat de voorzitter weten dat je een andere koers wilt.'};
  modal(caption,'<div class="thread31">'+bubble31(me().board20.name,'Wat wil je voorstellen?')+'</div>'+quiet(build?(build.reason||'Investering '+cash(build.cost)+' · bouwtijd '+quantity(build.days,'dag','dagen')+'. Bij akkoord start de bouw direct.'):q.brief24[v]||details[v])+
   (v==='retain'?empty15(players.map(p=>actHC21('keep',p.id,esc(p.name))).join(''),'Er loopt geen eigen contract af.'):build?.reason?'':actHC21('discuss',v,'Aan de voorzitter voorleggen','primary')));return true
 }
 if(['discuss','keep','approve','answer'].includes(k)){
  if(k==='answer'&&!a.invite)return true;
  let r;
  if(k==='answer'&&v==='hold'){r=q.roomMsg21(w,a.invite.topic,'Geen extra verplichting aangegaan.','Besproken');delete a.invite}
  else{
   r=q.askChair21(w,k==='keep'?'retain':v,k==='keep'?v:'',k==='approve');
   if(k==='answer'&&a.invite&&r.answer==='Tegenvoorstel')a.invite.proposal24=v;
   if((k==='answer'||k==='approve'&&a.invite?.proposal24===v)&&a.invite&&!r.error&&r.answer==='Akkoord'){q.roomMsg21(w,a.invite.topic,a.invite.text,'Besproken');delete a.invite}
  }
  if(r.error){modal('Overleg',quiet(r.error));return true}
  await persist();modal(me().board20.name,'<div class="thread31">'+bubble31('Jij',k==='answer'&&v==='hold'?'Ik wil nu niets toezeggen.':q.topics21[k==='keep'?'retain':v]||'Ons overleg',true)+bubble31(r.answer,r.text)+'</div>'+(v==='futurePlan'?jump('Trainer','Contract','Contract bekijken'):v==='squadPlan'?jump('Selectie','Rollen','Speeltijd bekijken'):'')+(r.answer==='Tegenvoorstel'?actHC21('approve',v,'Voorwaarde accepteren','primary'):'')+actHC21('close','','Terug naar overleg'));return true
 }
 if(k==='close'){d.close();go15('Bestuur','Overleg');return true}
 return true
}

function trainer15(){
 if(['Aanbod','Sollicitaties','Gesprekken','Vacatures'].includes(page15))return modUiCoachTalk.list(w,page15);
 if(page15==='Ranglijst')return modUiCoachRecord.ranking(w);
 if(page15==='Investeringen')return modUiCoachFinance.render(w,'shares');
 if(page15==='Loopbaan')return panel('Loopbaan',cabinet32.profile('me','Loopbaan')+(w.jobHistory||[]).map(x=>line15(esc(x.from?name(x.from):'Zonder club')+' → '+esc(x.to?name(x.to):'Zonder club'),'S'+x.year,esc(x.detail||x.reason))).join(''));
 return panel('Trainersprofiel',cabinet32.profile('me')+contractOffer(w)+btn('nationaljob',w.coach?'Bondscoach · '+esc(name(w.coach)):'Bondscoach kiezen','tiny'));
}
function closing15(){
 const t=me(),r=boardReport(w),b=budgetForecast(w,t);
 const rank31=w.pyramid[t.country][t.division].indexOf(t.id)+1;
 const big31=r.move.up?'Sportieve promotie':r.move.down?'Sportieve degradatie':rank31===1&&t.division===0?'Landskampioen':Object.values(w.winners).includes(t.id)?'Prijs gewonnen':r.move.europe?'Europees ticket':'';
 return (big31?moment31(t,'Seizoen '+w.year,big31):'')+panel('Seizoen '+w.year+' afgerond',stats15([divName(t.division),'#'+(w.pyramid[t.country][t.division].indexOf(t.id)+1)],['Vertrouwen',r.trust],['Prognose',amount15(b.closing-(t.opening??t.cash))])+
 '<h3>'+(r.move.up?'Sportieve promotie':r.move.down?'Sportieve degradatie':'Plaats behouden')+(r.move.europe?' · Europees ticket':'')+'</h3>'+
 endContract21()+quiet('Na de licentiecontrole begint de voorbereiding. De seizoenspauze telt voor 28 dagen herstel.')+
 me().roster.filter(p=>p.injuredUntil>w.day).map(p=>line15(esc(p.name),'Revalidatie',esc(modWorldTraining.health21.advice(w,me(),p).estimate))).join('')+
 Object.entries(w.winners).filter(([title,id])=>id===w.club||id===w.coach).map(([k])=>line15(ico('cup')+esc(LEAGUE[k]?'Nationale beker':k),'Winnaar')).join('')+
 (dismissal(w)?quiet(dismissal(w)):'')+'<div class="actions">'+btn('season',dismissal(w)&&!w.jobOffer?.signed?'Verder na ontslag':'Start voorbereiding','primary')+jump('Trainer','Vacatures','Vacatures')+jump('Bestuur','','Beoordeling')+jump('Geld','','Financiën')+(w.jobOffer?.signed||w.private21?.next?'':btn('quit20','Verder zonder club','tiny'))+'</div>','accent');
}
function dismissalToday(){
 const last=w.unemployed20&&w.jobHistory?.at(-1);
 return last?.reason==='Ontslag'&&last.detail&&last.year===w.year&&last.day===w.day?last:null
}
function view15(){
 const t=me(),p=page15;
 if(tab==='Eigendom')return ownerView21(p);
 if(w.unemployed20&&tab==='Overzicht'){
  const last=dismissalToday(),owner=modWorldDeals.ownerOnly21(w);
  const dismissal=last?panel('Ontslag bij '+name(last.from),quiet(last.detail+' De assistent neemt het voorlopig over.')+
   (owner||!modUiCoachFinance.settlements(w).length?jump('Trainer','Vermogen','Bekijk je afrekening'):''),'accent'):'';
  return dismissal+(owner?ownerView21('Mijn club'):freeHub20())
 }
 if(tab==='Wereld')return world20(p);
 if(tab==='Scout')return p==='Zoeken'?searchPlayers20():p==='Jeugd'?campus29():p==='Vergelijken'?comparison29():p==='Tegenstander'?opposition29():transfer15();
 if(tab==='Bestuur'&&isOwnerDesk42()&&['Overleg','Bestuur'].includes(p))return panel('Clubbeleid',quiet('Als eigenaar bepaal jij de koers. De trainer adviseert je over de selectie.')+jump('Eigendom','Beleid','Clubbeleid')+jump('Eigendom','Overleg','Overleg'));
 if(tab==='Bestuur'&&p==='Directie')return boardView20(t);
 if(tab==='Bestuur'&&p==='Supporters')return fansView20(t);
 if(tab==='Trainer'&&p==='Contract')return contractRoom21();
 if(tab==='Trainer'&&p==='Vermogen')return privateRoom21();
 if(tab==='Bestuur'&&p==='Overleg')return chairRoom21();
 if(tab==='Trainer'&&p==='Cijfers')return myStats20();
 if(tab==='Trainer'&&p==='Profiel'&&w.unemployed20)return panel('Mijn profiel',cabinet32.profile('me'))+freeHub20();
 if(tab==='Geld'&&p==='Afspraken')return ledger20();
 if(tab==='Overzicht'){
  const count=Object.keys(w.owner21?.portfolio||{}).length;
  const follow=count?'<div class="followFast22">'+(w.owner21?.active?jump('Eigendom','Mijn club',ico('keys21')+' '+esc(name(w.owner21.active))):'')+jump('Eigendom','Mijn clubs',ico('cup')+' Mijn clubs · '+count)+jump('Trainer','Vermogen',ico('cash')+' Privévermogen')+'</div>':'';
  return follow+investorNews22()+(w.finished&&!w.custom?closing15()+board15():(t.pending22&&t.founded21?rosterPanel22(t):'')+overview())
 }
 if(tab==='Menu')return menu15();
 if(tab==='Selectie')return isOwnerDesk42()?ownerContracts42(t):roster15(p);
 if(tab==='Tactiek'){
 if(p==='Opstelling')return squad();
 const next=w.fixtures.filter(f=>owned(f)&&!f.sc).sort((a,b)=>a.day-b.day);
 if(t.roster.length<5&&p==='Oefenduels')return panel('Oefenwedstrijden',quiet('Leg eerst minimaal vijf spelers vast.')+jump('Eigendom','Spelers','Spelers zoeken','primary'));
 if(p==='Oefenduels')return panel('Oefenwedstrijden',(!w.finished&&w.day<156?btn('friendly','Plan oefenduel','primary'):'')+empty15(w.fixtures.filter(f=>f.type==='friendly'&&owned(f)).map(fixtureRow).join('')));
 return panel('Wedstrijdvoorbereiding',empty15(next.slice(0,3).map(fixtureRow).join(''))+'<div class="actions">'+(next.length?btn('opposition','Analysecentrum'):'')+(ownPending(w)?btn('prep','Kies je vijf'):'')+btn('tactics','Formatie')+btn('lineups','Bewaar of kies opstelling')+jump('Selectie','Fitheid','Fitheid')+'</div>');
 }
 if(tab==='Kalender')return p==='Verjaardagen'?panel('Verjaardagen',birthdays15().map(x=>line15(esc(x.p.name),dateLabel(w,x.day),x.age+' jaar'+(x.day>end16(w)?' · seizoenspauze':''),'birthday15:'+x.day)).join('')):calendar();
 if(tab==='Transfers')return transfer15();
 if(tab==='Competities')return w.custom?competition():domestic15();
 if(tab==='Europa')return europe15();
 if(tab==='Interlands')return international15();
 if(tab==='Geld')return finance15();
 if(tab==='Trainer')return trainer15();
 if(tab==='Inbox')return '<section class="postvak21">'+mailbox(w,mail15)+'</section>';
 if(tab==='Statistieken')return p==='Spelers'?roster15('Prestaties'):p==='Competitie'?panel(nation,countries15()+tiers15()+summary15(w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div))):p==='Interlands'?panel('Interlands',summary15(w.fixtures.filter(f=>f.type==='intl'))+jump('Interlands','','Toernooien')):panel(t.name,summary15(w.fixtures.filter(f=>f.type!=='friendly'),w.club)+jump('Historie','','Wedstrijdverslagen'));
 if(tab==='Historie')return p==='Seizoenen'?panel('Archief',archiveView(w,archiveYear,archiveClub||w.club)):p==='Prijzen'?panel('Erelijst',honours15('club')):panel('Beoordelingen',empty15(w.history.filter(x=>x.board&&!x.unemployed20).map(x=>line15('S'+x.year+' · '+esc(name(x.club)),x.board.trust+'/100',x.board.goals.map(g=>esc(g.label)+' · '+(g.met?'behaald':g.final?'gemist':'lopend')).join('<br>'))).join('')));
 if(tab==='Bestuur'){
 if(p==='Bestuur')return board15();
 if(p==='Accommodatie')return panel('Accommodatie',ground(w));
 if(p==='Erelijst')return panel('Erelijst',honours15('club'));
 return panel(t.name,stats15(['Spelreputatie',Math.round(t.prestige)],['Basis',(t.roster.length>=5?quality(t).toFixed(1).replace('.',','):'tekort van '+(5-t.roster.length))],['Kas',amount15(t.cash)])+club15(t,divName(t.division),'Clubprofiel en ontwikkeling')+jump('Historie','','Clubarchief')+jump('Geld','','Financiën')+btn('rulesworld','Spelbeheer','tiny'));
 }
 return overview();
}
function render(){
 if(!w)return;
 if(w.private21?.first34){
  const app=$('#app');app.dataset.hub='Trainer';
  app.innerHTML='<div class="pages15 ctStart">'+panel('Je eerste contract',modUiCoachTalk.conversation(w,modWorldCoachTalk.current(w,w.club)))+btn('home','Terug naar het hoofdmenu','tiny')+'</div>';
  return
 }
 const t=me(),custom=w.custom;
 const tabs=isOwnerDesk42()?['Eigendom','Selectie','Scout','Transfers','Geld']:w.unemployed20?['Overzicht','Wereld','Menu','Trainer','Interlands']:custom?['Overzicht','Kalender','Competities']:['Overzicht','Selectie','Menu','Kalender','Transfers'];
 ownerLogos21();const section=view15();
 const nav=tabs.map(x=>'<button data-act="tab:'+x+'" '+(x===tab||x==='Menu'&&!tabs.includes(tab)?'aria-current="page"':'')+'>'+ico(hubs[x]?.[0]||(x==='Menu'?'menu':'home'))+'<span>'+x+'</span></button>').join('');
 $('#app').innerHTML='<div class="bar15">'+(w.unemployed20?ico('coach'):crest(t))+'<div><b>'+esc(modWorldDeals.ownerOnly21(w)?w.teams[w.owner21.active].name:w.unemployed20?'Zonder club':t.name)+'</b><small>S'+w.year+' · '+dateLabel(w)+' · '+(isOwnerDesk42()||modWorldDeals.ownerOnly21(w)?'Eigenaar':w.unemployed20?'Vrije trainer':custom?'Eigen competitie':divName(t.division))+'</small></div>'+(isOwnerDesk42()?jump('Eigendom','Mijn club','Mijn club','post15'):custom||w.unemployed20?'':jump('Inbox','',ico('mail')+' Inbox'+badge15('Inbox'),'post15'))+'</div>'+
 '<nav class="club-nav nav15" aria-label="Clubnavigatie">'+nav+'</nav><div class="career-pages pages15">'+(custom?'':header15())+section+'</div>';
 const bar=$('.bar15');modUiLanding.colour31(bar,t);
 $('#app').dataset.hub=tab;
 if(tab==='Eigendom'&&page15==='Clubhistorie')modUiHeritage42.bind(w,w.teams[w.owner21?.active]||null);
 if($('#inline31'))modUiTeamSheet.editor22(w,t,{pool:t.roster.filter(p=>modWorldEmergency.playable(w,t,p)),mount:$('#inline31'),onBack:render,onApply:()=>{render();toast('Basisopstelling ingesteld')}});
 modUiPrestige.bind(w);squad14.bind(w,render);planning14.bind(w,render);
 bindOwner22();modUiAccounts.bindCash42(w);modUiLicensing.bindSalary11($('#ownSalary21'));
 if($('#ownCountry21'))$('#ownCountry21').onchange=e=>{ownerCountry21=e.target.value;ownerSelected21='';render()};
 if($('#ownClub21'))$('#ownClub21').onchange=e=>{ownerSelected21=e.target.value;render()};
 if($('#year20'))$('#year20').onchange=e=>{pick20=+e.target.value;page20=0;render()};
 if($('#location20'))$('#location20').onchange=e=>{location20=e.target.value;page20=0;render()};
 if($('#level20'))$('#level20').onchange=e=>{level20=e.target.value;page20=0;render()};
 if($('#query20'))$('#query20').onkeydown=e=>{if(e.key==='Enter'){query20=e.target.value.trim();page20=0;render()}};
 const rail=$('.rail15');
 if(rail&&rail.scrollWidth>rail.clientWidth){
  const button=document.createElement('button');button.className='expand15';button.setAttribute('aria-label','Alle onderdelen tonen');button.setAttribute('aria-expanded','false');button.innerHTML=ico('menu');
  button.onclick=()=>{const open=rail.classList.toggle('expanded15');button.setAttribute('aria-expanded',String(open));button.innerHTML=ico(open?'back':'menu');if(!open)rail.scrollLeft=Math.max(0,rail.querySelector('.on')?.offsetLeft||0)};
  const box=document.createElement('div');box.className='rails15';rail.before(box);box.append(rail,button);
 }
 const active=$('.rail15 .on');if(active){active.setAttribute('aria-current','page');active.parentElement.scrollLeft=Math.max(0,active.offsetLeft)}
 if(w.incoming&&$('#netBid14')&&$('#resale')){
  const select=$('#resale'),submit=$('[data-act="acceptincoming"]');
  const update=()=>{
   const quote=modWorldMarket.saleQuote(w,w.incoming.id,Number(select.value));
   if(submit)submit.disabled=!quote;
   $('#netBid14').textContent=quote?incomingAmount14(quote.price):'Akkoord nu niet mogelijk. Controleer het percentage en de inzetbare selectie. De koper of speler kan ook afhaken.';
  };
  select.onchange=update;update();
 }
 if($('#markettext'))$('#markettext').onkeydown=e=>{if(e.key==='Enter'){marketText=e.target.value.trim();marketPage=0;render()}};
 if($('#markettext')){
  $('#markettext').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('[data-act="findmarket"]').click()}};
  const pref=$('#marketneed'),sort=$('#marketsort'),fast=$('#sort31');
  if(fast){fast.innerHTML=sort.innerHTML;fast.value=sort.value;
   fast.onchange=()=>{sort.value=fast.value;if(sort.value!=='fit')pref.value='';$('[data-act="applyfilters"]').click()};
  }
  $('#more-filters').oninput=()=>{$('#warn8').textContent=''};
  const applied=$('#applied8');
  if(applied){
   const f=marketDetail,terms=[];
   if(marketCountry)terms.push(marketCountry);
   if(marketSort!=='fit')terms.push(sort.selectedOptions[0].textContent);
   if(marketNeed)terms.push(pref.selectedOptions[0].textContent);
   if(marketFee!=='')terms.push('Tot '+cash(marketFee));
   if(marketWage!=='')terms.push('Loon tot '+cash(marketWage)+'/wk');
   if(f.minAge||f.maxAge)terms.push((f.minAge&&f.maxAge?f.minAge+'–'+f.maxAge:f.minAge?'Vanaf '+f.minAge:'Tot en met '+f.maxAge)+' jaar');
   for(const node of document.querySelectorAll('#more-filters select[data-market]'))if(node.value)terms.push(node.selectedOptions[0].textContent);
   if(f.rating)terms.push('Rating ≥ '+f.rating);
   if(f.potential)terms.push('Potentie ≥ '+f.potential);
   if(f.contract)terms.push('Contract ≤ '+f.contract+' jr');
   if(f.price!=null)terms.push('Waarde ≤ '+cash(f.price));
   for(const [k,v] of Object.entries(marketMinima))if(v)terms.push(attributes[k]+' ≥ '+v);
   applied.textContent=terms.join(' · ');
  }
  pref.onchange=()=>{if(pref.value)sort.value='fit'};
  sort.onchange=()=>{if(sort.value!=='fit')pref.value=''};
 }
 if($('#marketfilter'))$('#marketfilter').onchange=e=>{page15=e.target.value==='watch'?'Shortlist':'Markt';marketText=$('#markettext').value.trim();marketFilter=e.target.value;marketPage=0;render()};
 if($('#archiveyear'))$('#archiveyear').onchange=e=>{archiveYear=Number(e.target.value);render()};
 if($('#archiveclub'))$('#archiveclub').onchange=e=>{archiveClub=e.target.value;render()};
 if($('#international-focus'))$('#international-focus').onchange=e=>{internationalFocus=e.target.value;render()};
 if($('#compcountry'))$('#compcountry').onchange=e=>{nation=e.target.value;render()};
 if($('#compdiv'))$('#compdiv').onchange=e=>{div=+e.target.value;render()};
}
async function run(job,options){
 busy=true;$('#app').innerHTML='<div class="busy" role="status">Speeldag wordt verwerkt…</div>';
 try{
  const saved=job==='fixture'?await read('match/'+w.id):null;
  const g=w.globe20,detach=g&&w.history.length>=4&&job!=='season';
  const thin=detach?{...w,history:w.history.slice(0,5),globe20:{...g,yearly:[],retired:[],awards:[],transfers:[]}}:w;
  const next=await runJob({job,w:thin,options,saved},info=>{
   const status=$('#app .busy');
   if(status)status.textContent=info.fallback?'Spel rekent verder op dit apparaat…':dateLabel(w,info.day)+' · '+info.completed+' van '+quantity(info.total,'duel')+' doorgerekend';
  });
  if(detach){
   next.history=w.history;
   Object.assign(next.globe20,{yearly:g.yearly,retired:g.retired,awards:g.awards,transfers:[...(next.globe20.transfers||[]),...(g.transfers||[])]});
  }
  await saveWorld(next,job==='fixture');
  if(!w.unemployed20&&next.unemployed20){
   tab='Overzicht';page15='';trail=[];places31.clear();scrollTo(0,0)
  }
  w=next;
 }finally{busy=false;render()}
}
async function resumeWorldMatch(state){
 modUiSubstitutions.attach22(state.m,w);
 const fixture=w.fixtures.find(x=>x.id===state.fid);
 let seats;
 if(fixture&&!w.custom&&fixture.type!=='friendly'){
  const host=w.teams[fixture.h],visitor=w.teams[fixture.a];
  if(host?.commerce9?.year===w.year&&!host.pending22&&visitor)seats=modWorldFinance.matchCrowd(w,fixture,host,visitor);
 }
 if(fixture&&state.m){
  const name36=modUiRivalry.label(w,fixture);
  if(name36&&seats)seats={...seats,atmosphere36:fixture.ko?.95:fixture.type==='league'?.65:.5};
  modUiMatchEffects.describe23(state.m,fixture,name36);
  modUiMatchEffects.attachGroup(state.m,w,fixture);
 }
 startLive(state,async s=>{
  const f=w.fixtures.find(x=>x.id===s.fid&&w.year===s.year);
  if(!f)throw Error('Wedstrijd ontbreekt in deze carrière');
  if(!f.sc&&s.controls.length)f.human22=s.m.teams[s.controls[0]].id;
  if(!f.sc)commitMatch(w,f,s.m.score,s.m.winner,s.m);
  await saveWorld(w,true);dispose();tab='Overzicht';render();fixtureReport(f,w.year);
 },()=>openCareer(w),seats,fixture&&fixture.type!=='intl'&&!w.unemployed20&&!modWorldDeals.ownerMatch21(w,fixture)?me():null);
}
async function sheetTactics(prep){
 const fixture=prep?ownPending(w):null;
 if(prep){
  if(!fixture||modWorldDeals.ownerMatch21(w,fixture))return;
  const old=await read('match/'+w.id);
  if(old?.fid===fixture.id&&old.year===w.year)return careerAction('prep');
 }
 const national=fixture?.type==='intl';
 const t=national?modWorldInternational.generateNational(w,w.coach):me();
 const pool=national?t.roster:t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 const leave=()=>{if(prep)return careerAction('prep');$('#sheet').close();render()};
 modUiTeamSheet.editor22(w,t,{pool,fixture,onBack:leave,onApply:leave});
}

const room21=modWorldDeals.relations21;
const topics21={time:'Speeltijd',trust:'Vertrouwen',progress:'Ontwikkeling',contract:'Contract & rol',plans:'Toekomst',health:'Herstel',group:'Groep en leiderschap',results:'Prestaties',agreement:'Afspraken',training:'Training'};
const describe21=n=>n>=78?'Sterk':n>=62?'Goed':n>=46?'Redelijk':n>=33?'Kwetsbaar':'Laag';
function agreement21(p,t=me()){
 const a=p.mood17?.promise20;if(!a)return '';
 const terms=room21.commitment(w,t,p);
 const date=a.season!=null&&a.day14!=null?' · S'+a.season+' · '+dateLabel({year:a.season,aug16:w.aug16},a.day14):'';
 return '<div class="pact21"><small>'+(a.hard===false?'Intentie':room21.transferable42(a,t)?'Clubafspraak':'Persoonlijk')+esc(date)+(a.by42?' · '+esc(a.by42):'')+'</small><b>'+esc(terms.goal)+'</b><small>'+esc([terms.progress,terms.deadline].filter(Boolean).join(' · '))+'</small></div>';
}
function dressing21(){
 const t=me();
 if(w.custom||w.unemployed20||!t.boss20)return quiet('Beschikbaar bij een club in je carrière.');
 const people=t.roster.filter(p=>p.mood17),leader=room21.captain(t);
 const rank=p=>!!p.rel21?.ask*6+!!p.mood17.promise20*3+p.mood17.state;
 const cards=people.sort((a,b)=>rank(b)-rank(a)).map(p=>{
  const r=room21.ensure(w,t,p),ok=room21.satisfaction(t,p),request=r.ask&&room21.issues[r.ask];
  return btn('talk20:'+esc(p.id),'<span class="person21"><span><b>'+esc(p.name)+'</b><small>'+esc(p===leader?'Aanvoerder · ':'')+esc(modWorldDeals.roles17[p.mood17.role])+'</small></span><i class="'+(ok<44?'low21':'')+'">'+esc(describe21(ok))+'</i></span>'+
   (request?'<span class="need21">'+esc(request)+'</span>':'')+agreement21(p),'contact21');
 }).join('');
 const a=people.filter(p=>p.rel21?.ask).length,b=people.filter(p=>p.mood17.promise20).length;
 return panel('Kleedkamer','<div class="room21">'+stats15(['Verzoeken',a],['Afspraken',b],['Moraal',describe21(sum15(people.map(p=>p.rel21.feel))/Math.max(people.length,1))])+
  '<div class="speechActions21">'+btn('speech21','Teamtoespraak','primary')+btn('staff21','Staf raadplegen')+'</div></div>')+
  panel('Tevredenheid', '<p class="direct21">'+(a?(a===1?'Eén speler wil je spreken.':a+' spelers willen je spreken.'):'Tik op een speler om met hem te praten.')+'</p><div class="contacts21">'+cards+'</div>');
}
function roomSpeech21(choice){
 const t=me(),matches=w.fixtures.filter(f=>f.sc&&[f.h,f.a].includes(t.id)).sort((a,b)=>b.day-a.day),pending=ownPending(w),last=matches[0];
 const diff=last?last.h===t.id?last.sc[0]-last.sc[1]:last.sc[1]-last.sc[0]:0;
 const key=[w.year,'groep',last?.id||'start'].join('/');
 const result=choice?room21.speak(w,t,choice,diff,key):null;
 const lastSeason=w.history[0]?.club===t.id?w.history[0]:null;
 const changed=lastSeason&&lastSeason.nextDivision!==lastSeason.division;
 const context=w.day<6&&changed?(lastSeason.nextDivision<lastSeason.division?'Na promotie':'Na degradatie'):last?.ko&&last.stage===5&&last.winner===t.id?'Prijs gewonnen':'';
 const target=pending?'Voor '+fixtureName(pending)+' tegen '+name(pending.h===t.id?pending.a:pending.h):w.finished?'Seizoensafsluiting':last?'Na '+name(last.h)+' – '+name(last.a)+'  '+last.sc.join('–'):'Start van het seizoen';
 const actions=Object.entries(room21.tones).map(([id,line])=>btn('speech21:'+id,esc(line))).join('');
 modal('Teamtoespraak','<div class="room21"><b>'+esc(context?context+' · '+target:target)+'</b>'+quiet('Resultaten · '+(matches.slice(0,5).map(f=>f.winner===t.id?'W':f.winner?'V':'G').join('  ')||'Nog geen wedstrijden'))+
 (result?Object.entries({positive:'Gesterkt',neutral:'Afwachtend',negative:'Teleurgesteld'}).map(([k,label])=>result[k].length?'<div class="voice21"><b>'+label+'</b><small>'+esc(result[k].join(', '))+'</small></div>':'').join(''):
 t.meeting21?.key===key?quiet('De groep heeft je al gehoord. Laat de boodschap even landen.'):actions)+'</div>');
 return !!result;
}
function staffRoom21(){
 const t=me(),c=room21.captain(t),scout=t.facilities?.scouting||0;
 if(!c){modal('Stafkamer',quiet('Je hebt nog geen spelers om te bespreken.'));return}
 const issues=t.roster.filter(p=>room21.satisfaction(t,p)<46);
 const lowest=Math.min(...t.roster.map(p=>p.fit)),wear=t.roster.find(p=>p.fit===lowest);
 const hurt=t.roster.filter(p=>p.injuredUntil>w.day);
 const growth=t.roster.filter(p=>p.age<=25).sort((a,b)=>modUiTransferTerms.guess20(w,b,'potential')[2]-overall(b)-(modUiTransferTerms.guess20(w,a,'potential')[2]-overall(a)))[0];
 const need=['power','aim','stamina','mass'].sort((a,b)=>sum15(t.roster.map(p=>p[a]-p[b])))[0];
 const item=(title,s,act='')=>'<section class="voice21"><b>'+esc(title)+'</b><small>'+esc(s)+'</small>'+act+'</section>';
 modal('Stafkamer','<div class="room21">'+item('Aanvoerder · '+c.name,issues.length?(room21.leadership(c)>.62?'Praat eens met '+issues.map(p=>p.name).join(' en ')+'.':'Ik merk wat spanning rond de basisplaatsen.'):'Ik hoor weinig klachten in de groep.',btn('talk20:'+esc(c.id),'Ga in gesprek'))+
 item('Medische staf',hurt.length?hurt.map(p=>p.name+' · '+modWorldTraining.health21.advice(w,t,p).estimate).join(' / '):lowest<83?wear.name+' is '+Math.round(lowest)+'% fit. Overweeg minder minuten.':'Geen bijzonderheden. Iedereen traint mee.',jump('Selectie','Fitheid','Belasting bekijken'))+
 item('Trainingsveld',growth?growth.name+' heeft '+(modWorldDeals.staff20(t).youth>66?'ruimte om te groeien in '+attributes[Object.keys(attributes).sort((a,b)=>growth[a]-growth[b])[0]].toLowerCase():'ontwikkelruimte')+'. '+(growth.injuredUntil>w.day||growth.fit<72?'Wacht op herstel.':'Kijk naar een trainingsblok.'):'Er is vooral ervaring. Kijk ook naar jongere spelers.',growth?btn('player:'+t.roster.indexOf(growth)+':Groei','Open trainingsplan'):'')+
 item('Scouting','Over de hele selectie is '+attributes[need].toLowerCase()+' onze laagste gemiddelde waarde. '+(scout>=3?'Gericht volgen helpt bij de vergelijking.':'Onze inschattingen zijn nog ruim.'),btn('focus21:'+need,'Zoek op '+attributes[need].toLowerCase(),'tiny'))+
 item('Directie',modWorldDeals.vision20(t.board20),jump('Bestuur','Bestuur','Doelstellingen')+(modWorldDeals.askChair21?jump('Bestuur','Overleg','Bestuursgesprek'):''))+'</div>');
}
function personal21(p,topic,reply=''){
 const t=me(),i=t.roster.indexOf(p),id=esc(p.id),r=room21.ensure(w,t,p),a=p.mood17,l=p.life20,pc=modWorldDeals.persona20(p);
 const link=k=>t.roster.find(x=>x.id===r[k])?.name,request=r.ask&&room21.issues[r.ask];
 const info=room21.summary(w,t,p),forward=modWorldMarket.agreement14(w,p);
 const history=$('#sheet').open&&$('#thread31')?.dataset.person===p.id?$('#thread31').lines31||[]:[];
 const who=esc(p.name);
 const situation=esc(modWorldDeals.roles17[a.role])+' · '+esc(modWorldDeals.character20(p));
 const act=(name,text,cls='')=>name==='plain'&&a.promise20?.kind==='start'?'':btn('reply21:'+id+':'+name+':'+topic,esc(text),cls);
 const playPlan=room21.minutesPlan(w,t,p),meeting=r.later34;
 const d=a.departure42,route=modWorldRecruitment.minutes42(w,t,p,a.role);
 const status=d?.status==='paused'?'Uitgesteld':d?.status==='closed'?'Afgerond':'Open';
 const future=d?quiet([status+' · '+d.cause,d.reason||d.last,d.status==='open'?(d.noRenew?'Wil nu niet verlengen. ':'')+
  'Herbeoordeling uiterlijk S'+d.review+' · '+dateLabel({year:d.review,aug16:w.aug16},d.reviewDay)+'.':''].filter(Boolean).join(' · ')):'';
 const missed=a.failedPromotion42?quiet('Promotiebelofte uit seizoen '+a.failedPromotion42.year+' gemist. Dit speelt nog mee in zijn keuze.'):'';
 const estimate=route.games?quiet('Staframing voor '+quantity(route.games,'duel','duels')+' · '+Math.round(route.minutes)+' minuten ('+Math.round(route.share*100)+'%).'+(route.credibility<.65?' Een nieuwe toezegging is lastig waar te maken.':'')):'';

 const minutes34=playPlan?'<section class="choice34"><b>Concept · '+playPlan.goal+' minuten</b><small>Drie beschikbare duels. Bij een gedwongen uitval vervalt die meting. Daarna volgt de evaluatie.</small>'+
  (playPlan.countered?'':act('counter34','Is '+(playPlan.goal-30)+' minuten ook bespreekbaar?'))+
  act('confirm34','Ik beloof het · '+playPlan.goal+' minuten','primary')+'</section>':
  room21.can(w,t,p,'minutes')?(r.review&&!r.review.kept?act('review','Bespreek eerst de gemiste afspraak'):act('minutes34','Hoeveel minuten wil je concreet afspreken?')):'';
 const later34=meeting?.year===w.year&&!meeting.sent?quiet('Vervolggesprek op '+dateLabel(w,meeting.day)+'.'):
  !w.finished&&!a.promise20&&meeting?.year!==w.year&&w.day<end16(w)&&!forward?act('reviewLater34','Laten we hier later op terugkomen.'):'';
 const returned34=l.events?.some(e=>e[2]==='Terug na huur'&&e[3]===t.id&&e[0]>=w.year-1);
 const previous34=priorPacts34(l);
 const issue24={minutes:'time',role:'contract',group:'group',band:'group',conflict:'group',pay:'contract',extend:'contract',loan:'plans',sale:'plans',bid:'plans',leave:'plans',results29:'plans',drop29:'plans',missed29:'plans',retire:'plans',guide:'progress',review:'agreement',recover:'health',happy:'results',training:'training',pressure:'results',trust:'trust'}[r.ask];
 const pick=k=>btn('topic21:'+id+':'+k,esc(topics21[k])+' <span>›</span>',k===issue24?'priority31':'');
 const groups=[['Mijn rol',['time','results','trust','group']],['Ontwikkeling en fitheid',['progress','training','health']],['Toekomst en afspraken',['contract','plans','agreement']]];
 const fav=issue24||(a.promise20||r.review?'agreement':p.injuredUntil>w.day?'health':'time');
 const menu=pick(fav)+groups.map(([name,keys])=>'<details name="topics31"><summary>'+name+'</summary>'+keys.filter(k=>k!==fav).map(pick).join('')+'</details>').join('');
 const pact=(kind,text)=>{
  if(forward&&['loan','role','sale','extend','bid','leave'].includes(kind)||!room21.can(w,t,p,kind))return '';
  return '<details class="offer31" name="pacts31"><summary>'+esc(room21.label[kind])+' afspreken</summary><p>'+esc(text)+'</p><div>'+act('try-'+kind,'Ik probeer het')+act('yes-'+kind,'Ik beloof het','primary')+'</div></details>';
 };
 const recentPrize=l.award21?.year>=w.year-1;
 const honour=recentPrize?'prijs'+l.award21.year:l.caps===1?'interland':p.icon20===t.id?'icoon':l.gp;
 const milestone=recentPrize||l.gp===1||l.gp>0&&l.gp%25===0||p.icon20===t.id||l.caps===1;
 let title=topics21[topic],body='';
 if(!title){
  body=(d&&d.status!=='closed'?future:'')+(meeting?.year===w.year&&!meeting.sent?later34:'')+'<div class="topics31">'+menu+'</div>'+
   (info.canReview?act('renegotiate','Bespreek de veranderde omstandigheden'):'')+
   (r.ask?act('listen','Vertel, wat speelt er?'):'')+
   (r.review?act('review','Bespreek onze laatste afspraak'):'')+
   '<details class="situation14"><summary>Waarom deze tevredenheid? · '+info.score+'/100</summary>'+
    info.reasons.map(x=>'<p class="pastRoom21">'+esc(x)+'</p>').join('')+'</details>'+
   (r.notes?.length?'<details><summary>Eerdere gesprekken</summary>'+r.notes.map(([year,day,event])=>'<p class="pastRoom21">S'+year+' · '+esc(dateLabel({year,aug16:w.aug16},day))+' · '+esc(event)+'</p>').join('')+'</details>':'');
 }else{
  switch(topic){
   case 'trust':body=quiet('Vertrouwen in jou · '+Math.round(l.trust)+'/100 · Tevredenheid · '+info.score+'/100')+
    act('trust','Hoe kijk je naar onze samenwerking?')+act('listen','Waar zit je op dit moment mee?')+
    (r.review||a.promise20?btn('topic21:'+id+':agreement','Terugkomen op onze afspraak'):'');break;
   case 'training':{
    const b=l.block24,plan=[w.training,t.course12].find(x=>x?.id===p.id&&x.club===t.id);
    body=(plan?quiet('Lopend · '+attributes[plan.attr]+' · '+(plan.trained21||0)+' sessies'):'')+
     (b&&b.club===t.id?quiet('S'+b.year+' · '+dateLabel({...w,year:b.year},b.day)+' · '+attributes[b.attr]+' · '+b.sessions+' sessies · '+b.rest+' rustmomenten · '+(b.trained?b.before+' → '+b.after:'blok onderbroken'))+act('training','Wat vond je van je laatste trainingsblok?'):quiet('Er is bij deze club nog geen nieuw trainingsrapport.'))+
     act('focus','Aan welke eigenschap wil je werken?')+btn('player:'+i+':Groei','Individuele training');break}
   case 'time':body=quiet(modCoreMatchStats.minuteText21(a.year===w.year?a.minutes:0)+' min dit seizoen bij deze club · '+(a.recent.length?Math.round(modWorldDeals.rate17(p)*100)+'% in '+quantity(a.recent.length,'beschikbaar duel','beschikbare duels')+'. ':'Nog geen beschikbare duels. ')+'Richtpunt voor deze rol is '+Math.round(modWorldDeals.target17[a.role]*100)+'%.')+
    estimate+minutes34+act('plain','Ik kan geen basisplaats garanderen.')+later34+act('focus','Waar kun je jezelf nog verbeteren?')+
    (a.recent.length||l.gp?act('explain','Een concurrent presteert nu beter.'):'')+
    (p.injuredUntil>w.day||p.fit<72||l.inj||p.suspended20>w.day||r.medical!=null||w.nationalCamp?.members?.[p.id]?act('circumstances','Je was niet altijd beschikbaar.'):'')+
    pact('start','Minstens één basisplaats in de volgende drie beschikbare duels')+
    pact('minutes','Minstens '+Math.ceil(Math.min(1,Math.max(modWorldDeals.rate17(p)+.12,modWorldDeals.target17[a.role]*.9,.25))*270)+' minuten in de volgende drie beschikbare duels. Verlenging telt mee. Duels met gedwongen uitval tellen niet mee.')+
    pact('loan','Een huurclub vinden · binnen 100 dagen of voor de seizoenswissel');break;
   case 'plans':if(forward){body=quiet(moveText42(w,forward));break}body=quiet('Ambitie · '+describe21(pc.ambition*100)+' · Clubbinding · '+describe21(pc.loyal*100))+
    future+missed+(d&&d.status!=='closed'?act('future42','Hoe staat het met je verzoek?'):'')+
    modWorldIncoming.all28(w).filter(o=>o.id===p.id).map(o=>btn('focus28:'+id+':'+esc(o.buyer),'Bod van '+esc(name(o.buyer))+' · '+cash(o.price))).join('')+
    (room21.bid29(w,t,p)?act('interest34','Wat vind je zelf van dit aanbod?'):'')+
    (returned34?act('return34','Hoe zie je je rol na je verhuur?'):'')+
    (p.loan?btn('contract27:'+id+':'+t.id,'Bespreek de huurafspraken'):'')+
    (a.state>=1||a.request||returned34||room21.bid29(w,t,p)?minutes34:'')+
    act('ambition','Hoe kijk je naar onze sportieve ambities?')+later34+
    pact('promotion','Dit seizoen promoveren. De definitieve indeling na de licentiebeslissing telt.')+
    act('stay','Ik wil graag dat je blijft.')+
    (room21.bid29(w,t,p)||['results29','drop29','missed29','sale','leave','loan'].includes(r.ask)||a.state>=2?act('refuse','Ik wil je houden omdat ik je nodig heb. Dit gesprek wijst een bod niet af.'):'')+
    pact('bid','Het bod van '+(room21.bid29(w,t,p)?name(room21.bid29(w,t,p).buyer):'de koper')+' aanvaarden vóór de deadline. Een tegenbod kan de afspraak in gevaar brengen.')+(p.age>=32?act('retire','Overweeg je nog een seizoen?'):'')+
    pact('sale','Op de transferlijst binnen 15 dagen of voor de seizoenswissel')+pact('leave','Een definitieve overstap binnen 100 dagen of voor de seizoenswissel')+
    (!p.loan&&!modWorldMarket.agreement14(w,p)?btn('listplayer:'+id,'Vraagprijs instellen')+(modWorldDeals.canRelease11(w,me(),p)&&modWorldLoans.canLend29(w,me(),p)?btn('loanout:'+id,'Huurclubs zoeken'):''):'');break;
   case 'contract':if(forward){body=quiet(moveText42(w,forward));break}body=quiet(cash(wage(p))+' per week · nog '+p.contract+' seizoen(en)'+(a.raise?' · wil een grotere rol':''))+
    act('plain','Ik kan je plek in de basis niet beloven.')+act('stay','Ik zie een toekomst voor je bij de club.')+
    act('salary','Laten we je huidige salaris bespreken.')+later34+
    pact('pay','Binnen 21 dagen of voor de seizoenswissel het weekloon bespreken, zonder garantie op verhoging')+
    pact('role','Een grotere contractrol binnen 35 dagen of voor de seizoenswissel')+pact('extend','Contract verlengen binnen 35 dagen of voor de seizoenswissel')+
    (!p.loan&&p.contract<4&&!w.finished&&!modWorldMarket.agreement14(w,p)?btn('renew:'+i,'Contract aanbieden'):'');break;
   case 'group':body=quiet(['Aanvoerder · '+room21.captain(t).name,link('mate')?'Goede band met '+link('mate'):'',link('rival')?'Frictie met '+link('rival'):'','Gewenning · '+describe21(r.settled)].filter(Boolean).join(' / '))+
    act('lead','Hoe zie jij je rol als leider?')+act('listen','Wat speelt er in de groep?')+act('conduct','Ik wil je aanspreken op je gedrag.')+(link('rival')?act('mediate','Bespreek de onderlinge spanning.'):'')+(t.captain21!==p.id?act('captain','Ik geef jou de aanvoerdersband.'):'');break;
   case 'progress':{
    const mentor=room21.mentor(t,p);
    body=quiet(p.profile+' · rating '+overall(p)+' · geschat potentieel '+range20(p,'potential')+' · professionaliteit '+describe21(pc.pro*100))+
     act('tactics','Welke taak past bij jou op het veld?')+act('focus','Waar kunnen we gericht op trainen?')+pact('guide','Twee van drie beschikbare duels met een mentor of tijdig een trainingsblok afronden')+
     (mentor&&mentor.id!==r.mentor?act('mentor','Werk samen met '+mentor.name+'.'):quiet(link('mentor')?'Mentor · '+link('mentor'):'Geen passende mentor beschikbaar.'))+btn('player:'+i+':Groei','Individuele training');break}
   case 'results':body=quiet(quantity(l.gp,'clubduel')+' · '+quantity(l.goals,'geregistreerde goal')+' · '+quantity(l.caps,'interland')+' · vorm '+(l.form>.3?'goed':l.form<-.3?'matig':'stabiel'))+
    (l.last21?.year===w.year&&Number.isFinite(l.last21.grade)?quiet('Laatste gemeten duel · '+dateLabel(w,l.last21.day)+' · cijfer '+(l.last21.grade/10).toFixed(1).replace('.',',')+(l.last21.motm?' · speler van de wedstrijd':'')):'')+
    (l.last21?.year===w.year&&w.day-l.last21.day<=14&&Number.isFinite(l.last21.grade)?act('praise','Je recente prestaties verdienen een compliment.')+act('criticism','Je hebt te weinig gebracht.'):quiet('Geef feedback binnen veertien dagen na een beoordeeld duel.'))+
    act('consistency','Wat valt je op aan je recente cijfers?')+act('pressure','Hoe gaat het in knock-outduels?')+(milestone&&r.celebrated!==honour?act('milestone',recentPrize?'Gefeliciteerd met je prijs · '+l.award21.title:'Gefeliciteerd met je mijlpaal.'):'');break;
   case 'health':body=quiet(p.injuredUntil>w.day?modWorldTraining.health21.advice(w,me(),p).estimate:'Fitheid '+Math.round(p.fit)+'%')+
    act('care','Ik wil je belasting bespreken.')+pact('recover','Maximaal 45 minuten in je eerste beschikbare duel')+btn('staff21','Medisch advies');break;
   case 'agreement':body=previous34+(r.review?quiet((r.review.kept?'Nagekomen':'Niet gehaald')+' · '+room21.label[r.review.kind]+' · '+r.review.reason)+act('review','Laten we de afspraak evalueren.'):!a.promise20?quiet('Er staat geen afspraak open. Kies een onderwerp om iets af te spreken.'):'')+
    (info.canReview?act('renegotiate','Vraag uitstel vanwege veranderde omstandigheden'):'')+
    (a.promise20?'':btn('topic21:'+id+':time','Speeltijd bespreken'));break;
  }
 }
 const thread=history.slice(-6);
 const openings={
  time:a.promise20?.kind==='start'?'We hadden het over een basisplaats. Hoe wil je dat invullen?':p.injuredUntil>w.day?'Wat wordt mijn rol als ik terug ben?':!a.recent.length?'Hoeveel speeltijd heb je voor mij in gedachten?':modWorldDeals.rate17(p)<modWorldDeals.target17[a.role]?'Ik had op meer minuten gerekend. Waar sta ik in de ploeg?':'Blijf je op me rekenen voor de komende wedstrijden?',
  trust:'Wat wil je weten over onze samenwerking?',progress:pc.ambition>.6?'Ik wil een stap zetten. Waar kan ik nog beter worden?':'Laten we kijken wat bij mijn spel past.',
  contract:p.loan?'Mijn huurperiode loopt nog. Hoe zie je mijn rol?':p.contract===1?'Dit is mijn laatste contractjaar. Hoe wil je verder?':'Wil je het over mijn rol of over mijn contract hebben?',
  plans:forward?'Mijn overstap staat vast. Hoe vullen we de tijd tot mijn vertrek in?':room21.bid29(w,t,p)?'Heb je al nagedacht over het bod op mij?':'Wat zijn je plannen met mij?',
  health:p.injuredUntil>w.day?'Hoe pakken we mijn terugkeer aan?':'Wat verwacht je de komende wedstrijden van me?',
  group:'Hoe zie je mijn plek in de groep?',results:l.gp?'Wat is je opgevallen aan mijn spel?':'Waar wil je op letten als ik aan spelen toekom?',
  agreement:a.promise20?'Hoe staan we ervoor met onze afspraak?':r.review?'Laten we terugkomen op onze afspraak.':'We hebben nog niets afgesproken.',
  training:l.block24?.club===t.id?'Zullen we mijn laatste trainingsblok bespreken?':'Waar gaan we aan werken?'
 };
 const header='<div class="partner31">'+crest(t)+'<div><b>'+esc(title||'Persoonlijk gesprek')+'</b><small>'+situation+'</small></div>'+btn('player:'+i,'Profiel','tiny')+'</div>';
 const intro=request&&(!topic||issue24===topic)?request:openings[topic]||(a.promise20?openings.agreement:'Waar wil je het over hebben?');
 const older=thread.length>2?'<details><summary>Eerder in dit gesprek</summary>'+thread.slice(0,-2).join('')+'</details>':'';
 let line=reply?older+thread.slice(-2).join(''):bubble31(p.name,intro);
 if(!reply&&thread.length)line='<details><summary>Vorige antwoorden</summary>'+thread.join('')+'</details>'+line;
 const end=btn('close','Afronden','tiny');
 modal(p.name,'<div class="thread31" id="thread31" data-person="'+id+'">'+header+'<div role="log" aria-live="polite">'+line+'</div>'+agreement21(p)+
 '<div id="options31">'+body+'</div><div class="exit31">'+(title?btn('talk20:'+id,'‹ Onderwerpen','tiny'):'')+end+'</div>'+
 '<details><summary>Hoe voelt hij zich?</summary>'+stats15(['Moraal',describe21(r.feel)],['Tevreden',describe21(room21.satisfaction(t,p))],['Vertrouwen',describe21(l.trust)])+'</details></div>');
 const box=$('#thread31'),options=$('#options31');
 box.lines31=thread;
 if(title){
  const moves=[...options.children].filter(x=>x.matches('button,details'));
  if(reply&&box.lines31.length){
   const last=box.lines31.at(-2);
   for(const b of moves)if(b.matches('button')&&last===bubble31('Jij',b.textContent,true))b.remove();
  }
  const main=moves.filter(b=>b.isConnected);
  if(main.length>4){
   const group=document.createElement('details');group.innerHTML='<summary>Meer mogelijkheden</summary>';
   for(const b of main.slice(3))group.append(b);
   options.append(group);
  }
  if(reply&&topic!=='agreement'&&a.promise20){
   const kind=a.promise20.kind;
   const step=['start','minutes','recover'].includes(kind)?jump('Tactiek','Opstelling','Opstelling bekijken'):['pay','extend','role'].includes(kind)?btn('player:'+i+':Beheer','Contract bekijken'):kind==='guide'?btn('player:'+i+':Groei','Training bekijken'):jump('Transfers','Ontvangen','Transferzaken');
   if(box.lines31.at(-2)?.includes('Ik beloof het')||box.lines31.at(-2)?.includes('Ik probeer het'))options.innerHTML=step+pick('agreement');
   else options.insertAdjacentHTML('afterbegin',pick('agreement'));
  }
 }
 box.onclick=e=>{
  const b=e.target.closest('button[data-act^="reply21:"]');if(!b)return;
  const terms=b.closest('.offer31')?.querySelector('p')?.textContent;
  box.say31=b.textContent+(terms?' · '+terms:'');
 };
}
function bubble31(name,line,mine=false){
 return '<div class="turn31 '+(mine?'mine31':'')+'"><small>'+esc(name)+'</small>'+esc(line)+'</div>';
}
async function socialAction21(k,v,id,topic){
 if(w.custom||w.unemployed20||!me().boss20){toast('Er is nu geen gesprek mogelijk.');return true}
 if(k==='staff21'){staffRoom21();return true}
 if(k==='speech21'){
  if(roomSpeech21(v)){await saveWorld(w);render()}return true
 }
 const p=me().roster.find(a=>a.id===v);
 if(!p?.mood17){toast('Deze speler zit niet meer in je selectie.');return true}
 if(k==='reply21'){
  const box=$('#thread31'),answer=box?.say31;
  if(!box||!answer)return true;
  const reply=room21.answer(w,me(),p,id);
  if(!reply){
   const warn=document.createElement('p');warn.setAttribute('role','alert');warn.textContent='Deze keuze is niet meer beschikbaar. Bekijk je afspraken of kies een ander antwoord.';
   $('#options31').prepend(warn);warn.scrollIntoView({block:'nearest'});return true
  }
  box.lines31.push(bubble31('Jij',answer,true),bubble31(p.name,reply));
  personal21(p,topic,reply);
  const next=$('#options31');next.inert=true;
  const status=document.createElement('small');status.setAttribute('role','status');status.textContent='Opslaan…';next.before(status);
  try{await saveWorld(w);status.remove();render()}
  catch(error){status.textContent='Opslaan mislukt. Houd de carrière open en controleer je opslagruimte.';status.scrollIntoView({block:'nearest'})}
  finally{next.inert=false}
 }else personal21(p,id);
 return true;
}

function message27(t,p){
 const a=p.loan?.pact27;if(!a)return (p.loan?.outside42?'Buitenlandse huur':'Oud contract')+' · geen opzegrecht';
 const q=modWorldLoans.progress27(w,t,p);
 return (a.warning!=null&&a.answered!==a.warning&&p.loan.owner!==w.club?'Bericht · ':'')+
 (q.share==null?'Nog geen meetmoment':Math.round(q.share*100)+'% gespeeld')+
 (a.goal?' · '+a.goal+'% beloofd':' · geen speelbelofte');
}
function loansPanel27(team){
 if(!team)return '';
 const rows=team.roster.filter(p=>p.loan).map(p=>[p,team,'Gehuurd van '+name(p.loan.owner)]).concat(
  modWorldLoans.onLoan22(w,team).map(p=>[p,list20().concat(modWorldAbroad.schools42(w)).find(t=>t.roster.includes(p)),'Verhuurd']));
 if(!rows.length)return '';
 return '<h3>Huurafspraken</h3>'+rows.map(([p,t,h])=>line15(esc(p.name),p.loan.outside42?'Contract ›':'Contact ›',esc(h+(team===t?'':' aan '+t.name))+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):'')+' · '+message27(t,p),'contract27:'+p.id+':'+team.id)).join('');
}
function history27(team){
 const rows=[];
 for(const a of list20())for(const id of Object.keys(a.loanLinks27||{})){
  const b=w.teams[id];if(!b||a!==team&&b!==team)continue;
  const m=modWorldLoans.memory27(w,a,b);
  rows.push({year:m.year,html:line15(esc((a===team?b:a).name),m.trust>.08?'Positief':m.trust<-.08?'Negatief':'Gemengd',
   (a===team?'Verhuurd aan':'Gehuurd van')+' · '+m.n+' '+(m.n===1?'ervaring':'ervaringen')+' · laatst in S'+m.year)});
 }
 return rows.length?'<details><summary>Ervaringen met andere clubs</summary>'+quiet('De verhuurder beoordeelt de begeleiding. Speeltijd, ontwikkeling en nagekomen afspraken wegen mee. Oudere ervaringen wegen steeds minder zwaar.')+
 rows.sort((a,b)=>b.year-a.year).map(x=>x.html).join('')+'</details>':'';
}
function find27(id,my){
 if(!modWorldLoans.controlled27(w,my))return;
 const t=list20().concat(modWorldAbroad.schools42(w)).find(c=>c.roster.some(x=>x.id===id&&x.loan));
 const p=t?.roster.find(x=>x.id===id),parent=w.teams[p?.loan?.owner]||(p?.loan?.outside42&&modWorldAbroad.employer42(w,p.loan.owner));
 if(!parent||![parent.id,t.id].includes(my))return;
 return {p,t,parent,side:my===t.id?2:1};
}
function confirmLoan42(w,owner,id){
 const t=w.teams[w.club],p=w.teams[owner]?.roster.find(x=>x.id===id);
 if(w.owner21?.active!==t.id||!p)return true;
 const terms=modWorldLoans.loanTerms(w,owner,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27());
 return !terms||modUiAccounts.confirm42(w,t,p,modWorldLoans.budget42(terms));
}
function contract27(item,confirm=false,mutual=false){
 const {t,parent,p,side}=item,l=p.loan,a=l.pact27,q=modWorldLoans.progress27(w,t,p),my=side===1?parent:t,other=side===1?t:parent;
 const key=':'+p.id+':'+my.id;
 const action=(act,label,css='')=>btn(act+key,label,css);
 const recall=side===1,word=mutual?'Samen beëindigen':recall?'Terughalen':'Terugsturen';
 if(l.outside42){
  modal('Huurcontract','<section class="story26"><h3>'+esc(p.name)+'</h3>'+
   line15(recall?'Verhuurd aan':'Gehuurd van',esc(other.name),'Terugkeer na de laatste wedstrijd van dit seizoen')+
   line15('Huursom',cash(l.fee),'Geen koopoptie of tussentijds opzegrecht')+
   line15('Eigen loonaandeel',cash(wage(p)*(recall?1-l.share:l.share))+'/week',Math.round(100*(recall?1-l.share:l.share))+'% van het contractloon')+
   btn('story20:'+p.id,'Loopbaan en clubs','a21-film')+'</section>');
  return;
 }
 const offer=modWorldLoans.invitation44(w,t,p,side);
 const canRefund=!offer||modWorldLoans.refundRoom44(w,p,offer.by);
 const agreement=offer?canRefund:modWorldLoans.mutual42(w,t,p,side);
 const barred=modWorldLoans.eligible27(w,t,p,side);
 const title=esc(p.name),partner=esc(other.name);
 const {refund,penalty,net}=modWorldLoans.settlement42(w,l,mutual&&offer?offer.by:side,mutual);
 const purchase=l.purchase42;
 const share=Math.round((l.share??1)*100);
 if(confirm&&(mutual?agreement:!barred)){
  const remaining=t.roster.filter(x=>x!==p&&modWorldEmergency.playable(w,t,x)).length;
  modal(word+' bevestigen','<section class="story26"><h3>'+title+'</h3>'+
   quiet('Na bevestiging gaat hij meteen terug naar '+esc(parent.name)+'. De huur eindigt definitief.'+(l.option!=null?' De koopoptie vervalt.':''))+
   line15('Terugbetaling aan '+esc(t.name),cash(refund))+
   line15('Vergoeding door opzegger',cash(penalty))+
   line15('Kas '+esc(parent.name)+' na beëindiging',cash(parent.cash-net))+
   line15('Kas '+esc(t.name)+' na beëindiging',cash(t.cash+net))+
   line15('Nieuw weekloon voor jouw rekening',cash(recall?wage(p):0))+
   (remaining<5?'<p class="warning17">'+esc(t.name)+' houdt maar '+quantity(remaining,'inzetbare speler')+' over. Dat kan leiden tot reglementair verlies.</p>':'')+
   (w.training?.id===p.id||t.course12?.id===p.id?quiet('De individuele training bij de huurclub stopt.'):'')+
   '<div class="actions">'+action('contract27','Terug')+action(mutual?offer?'accept44':'agree27':'finish27',word+' bevestigen','primary')+'</div></section>');return;
 }
 const trust=modWorldLoans.memory27(w,parent,t);
 let html='<section class="story26"><h3>'+title+' · '+partner+'</h3>'+
  (l.end42?modUiTransferTerms.shortLoan42(w,p,recall):'')+
  stats15(['Gespeeld',modCoreMatchStats.minuteText21(q.minutes)+'′'],['Inzetbaar',modCoreMatchStats.minuteText21(q.available)+'′'],['Aandeel',q.share==null?'–':Math.round(q.share*100)+'%'])+
  line15('Speelbelofte',a?.goal?a.goal+'%':'Geen','Officiële clubduels sinds de start van de huur')+
  line15('Opzegrecht',esc(modWorldLoans.labels27[a?.rights||0]),'Tussen wedstrijden, ook buiten de transferperiode')+
  line15('Huursom',cash(l.fee),share+'% van het weekloon voor '+esc(t.name))+
  (l.option!=null?line15(l.must28?'Koopverplichting':purchase?'Voorwaardelijke koop':'Koopoptie',cash(l.option),
   purchase?modWorldLoans.triggers42[purchase.trigger]+(purchase.games?' · '+purchase.games+' duels':''):'Vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))):'')+
  (purchase?line15('Vooruit of in depot',cash(purchase.advance+purchase.deposit),'Bij overname '+cash(modWorldLoans.due42(l)-purchase.later)+' · dag 1 daarna '+cash(purchase.later)):
   line15('Teruggave huursom',modWorldLoans.returns42[a?.refund42||'legacy'],'Opzegvergoeding '+cash(a?.penalty42||0)))+
  (trust.n?line15('Eerdere ervaring',trust.trust>.08?'Positief':trust.trust<-.08?'Negatief':'Gemengd',esc(parent.name)+' over '+esc(t.name)):'');
 if(a?.pledge)html+=line15('Extra toezegging',a.pledge[2]+'%',q.follow==null?'Nog geen inzetbare minuten sinds het gesprek':Math.round(q.follow*100)+'% gespeeld sinds het gesprek');
 if(a){
  html+='<h3>Contact met '+partner+'</h3>';
  for(const [day,from,text] of a.log||[])html+='<div class="deal26"><small>'+dateLabel(w,day)+' · '+esc(from===side?'Jij':other.name)+'</small><div>'+esc(text)+'</div></div>';
  if(!w.finished){
   const open=a[recall?'fromParent':'fromClub']!==q.available||!recall&&a.warning!=null&&a.warning!==a.answered;
   if(open){
    const pledge=Math.min(100,Math.max(a.goal,Math.round(100*((q.share??0)+.5*(1-(q.share??0))))));
    html+='<div class="actions chat27">'+(recall?action('plan27','Vraag naar zijn rol')+
     (q.available&&q.share<1?action('request27','Vraag om meer speeltijd'):''):
     action('explain27','Licht belasting en concurrentie toe')+
     (!a.pledge&&q.share!==1?action('commit27','Zeg vanaf nu '+pledge+'% speeltijd toe'):'')+
     action('honest27','Geef aan dat anderen voorrang hebben'))+'</div>';
   }else html+=quiet('Na nieuwe inzetbare wedstrijdminuten kun je het gesprek vervolgen.');
  }
 }else html+=quiet('Dit contract is in een eerdere testbouw gesloten. De oorspronkelijke voorwaarden blijven geldig.');
 if(!barred)html+='<div class="actions">'+action('end27',word+'…')+'</div>';
 else if(a&&!w.finished)html+=quiet(barred);
 if(offer)html+=line15('Voorstel van '+partner,'Samen beëindigen','Reageer uiterlijk '+dateLabel(w,offer.until)+'. Zonder instemming blijft de afspraak gelden.')+
  (canRefund?'':quiet('De verhuurder kan de terugbetaling nu niet voldoen naast opeisbare verplichtingen. De huur blijft doorlopen. Probeer het vóór het verstrijken van de termijn opnieuw.'))+
  '<div class="actions">'+(canRefund?action('mutual27','Verrekening bekijken…','primary'):'')+action('decline44','Voorstel afwijzen')+'</div>';
 else if(agreement)html+='<div class="actions">'+action('mutual27','Samen beëindigen…')+'</div>';
 modal('Huurcontract',html+btn('story20:'+p.id,'Loopbaan en clubs','a21-film')+'</section>');
}
async function contact27(k,id,my){
 const item=find27(id,my);
 if(!item){toast('Deze huur is niet meer beschikbaar.');return true}
 const {p,t,side}=item;
 if(k==='contract27'||k==='end27'||k==='mutual27'){contract27(item,k!=='contract27',k==='mutual27');return true}
 if($('#sheet').dataset.lock27==='yes')return true;
 const sheet=$('#sheet');sheet.dataset.lock27='yes';
 try{
  if(await read('match/'+w.id)){toast('Rond eerst de lopende wedstrijd af.');return true}
  if(!find27(id,my)||busy)return true;
  if(k==='finish27'||k==='agree27'||k==='accept44'||k==='decline44'){
   const result=k==='accept44'||k==='decline44'?modWorldLoans.answer44(w,t,p,side,k==='accept44'):modWorldLoans.end27(w,t,p,side,false,k==='agree27');
   if(!result){toast('Het contract staat dit niet toe.');return true}
   note(w,result);await saveWorld(w);sheet.close();render();toast(result);return true;
  }
  if(!modWorldLoans.talk27(w,t,p,side,k.slice(0,-2))){toast('Nu is er geen nieuwe reactie mogelijk.');return true}
  await saveWorld(w);render();contract27(item);
  const messages=sheet.querySelectorAll('.deal26');
  messages[messages.length-1]?.scrollIntoView({block:'center',behavior:'instant'});
 }finally{delete sheet.dataset.lock27}
 return true;
}

let submitting29=false;
function confirmOffer42(desk,p,owner,price,years,role,weekly,flags){
 if(!p)return false;
 const team=desk.teams[desk.club];
 const q=modWorldDeals.negotiate20(desk,team,p,modWorldDeals.proposal(desk,team,p,desk.teams[owner],years,role),flags,price);
 if(!q)return false;
 const instalment=flags?.split?Math.floor(price/2):0;
 return modUiAccounts.confirm42(desk,team,p,{...q,weekly,instalment,fee:q.fee+price-instalment,dependent:!!flags?.dependent,start:modWorldMarket.deferred14(desk,owner)?164:desk.day});
}
function confirmReply42(desk,o,price=o.ask,weekly=o.personal17??o.week17){
 const p=(desk.teams[o.owner]?.roster||desk.free).find(p=>p.id===o.id);
 return confirmOffer42(desk,p,o.owner,price,o.years,o.role17,weekly,{...o.flags,sign28:o.signing});
}
async function careerAction(action,confirmed21=false,button=null){
 if(action==='players23'){modUiShared.modal('Vergelijk spelers',modUiShared.btn('archive23','‹ Terug naar ploegen','a21-film')+modUiStatistics.players23(w));return true}
 if(action==='archive23'){modUiShared.modal('Wedstrijdanalyse',(!w.custom?modUiShared.btn('players23','Vergelijk spelers','a21-film'):'')+modUiStatistics.archive23(w));return true}
 if(!w||busy||submitting29)return false;
 const [k,v,id]=action.split(':'),d=$('#sheet');
 if(k==='delegate42'){
  const t=w.teams[w.owner21?.active];
  if(talent29.delegate42(w,t,v==='allow')){
   await saveWorld(w);render();toast(v==='allow'?'Alleen eigen jeugdcontracten gedelegeerd':'Je beslist weer zelf over elk jeugdcontract');
  }
  return true;
 }
 if(k==='office42'){
  d.close();switchDesk42(true);
  if(!w.owner21?.active)return true;
  if(v==='Jeugd'){go15('Scout','Jeugd');return academyAction29('inspect',id)}
  if(v==='Transfers'&&id==='Internationaal'){marketFilter='international';marketPage=0;go15('Transfers','Markt');return true}
  if(v==='Competities'){nation=me().country;div=me().division}
  go15(v,id);
  const target=action.split(':')[3];
  if(target){
   const el=document.getElementById(target)||(target==='commercial42'?$('#biz9ticket'):null);
   if(el){
    for(let n=el;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
    el.scrollIntoView({block:'center'});
   }
  }
  return true;
 }
 if(isOwnerDesk42()){
  if(['reorder','train','talk20','topic21','reply21','speech21','staff21','tactics','lineups','uselineup','storelineup','suggest14','squad14','prep','readygroup','readyfive','cplay','ownplay22','csim'].includes(k)){
   toast('Dit is een sportieve keuze van de aangestelde trainer.');return true;
  }
  if(['advance','continue16','arrive','nextday','season','freeDay20'].includes(k)){
   switchDesk42(false);tab='Eigendom';page15='Spelers';render();
  }
 }
 if(k==='playerTalk34'){
  const box=d.querySelector('#dialogue34');
  if(d.open&&box?.move34?.(v)){
   box.inert=true;
   try{await saveWorld(w);render()}finally{box.inert=false}
  }
  return true;
 }
 if(k==='ct34'){
  if(['sign','leave'].includes(v)&&(await read('match/'+w.id))){toast('Rond je lopende wedstrijd eerst af.');return true}
  return modUiCoachTalk.act(w,v,id,saveWorld,go15,openCareer)
 }
 if(k.startsWith('cf34-')&&button){modUiCoachFinance.act(w,button);await saveWorld(w);render();return true}
 if(['contract27','plan27','request27','explain27','commit27','honest27','end27','finish27','mutual27','agree27','accept44','decline44'].includes(k))return contact27(k,v,id);
 if(k==='squad14')return squad14.action(w,render,action);
 if(k==='academy14')return academyAction29(v,id);
 if(k==='watchYouth29'||k==='unwatch29')return followYouth29(v,k==='unwatch29');
 if(k==='compare29'){
  compare29=compare29.filter(x=>comparisonSource29(x).p);
  const old=compare29.includes(v);
  if(old)compare29=compare29.filter(x=>x!==v);
  else if(compare29.length>=2){d.close();go15('Scout','Vergelijken');toast('Wis eerst één van de twee spelers.');return true}
  else if(comparisonSource29(v).p)compare29.push(v);
  d.close();
  if(compare29.length===2)go15('Scout','Vergelijken');
  else if(page15==='Vergelijken'&&tab==='Scout')render();
  else toast(old?'Uit vergelijking verwijderd.':'Toegevoegd. Kies een tweede speler.');return true
 }
 if(k==='opp29'){opponent29=$('#opp29').value;render();return true}
 if(k==='suggest14'){modUiTeamSheet.suggest14(w,me(),()=>{d.close();render()});return true}
 if(['prep','readygroup','readyfive','cplay','ownplay22'].includes(k)){
  const f=ownPending(w),missing=f&&modWorldCareer.shortage14(w,f);
  if(missing){
   const old=await read('match/'+w.id);
   if(!(old?.fid===f.id&&old.year===w.year)){
    modal('Onvoldoende spelers',shortText14(f,missing)+'<div class="actions">'+btn('close','Terug')+btn('csim','Reglement toepassen','primary')+'</div>');
    return true
   }
  }
 }
 if(k==='toezicht11')return toezichtAction11(v,id);
 if(k==='save10')return savingsAction10(v);
 if(k==='fund9'){
  const input=$('#biz9loan'),n=Number(input?.value),t=w.teams[w.owner21?.active];
  if(v!=='confirm'){
   const q=t&&modWorldFinance.loanQuote44(w,t,n);
   const review=modUiAccounts.previewLoan10(w,t,n,q);
   if(!review){toast('Kies een heel bedrag binnen de kredietruimte.');return true}
   modal('Lening controleren',review+'<div class="actions">'+(q.serviceable?btn('fund9:confirm:'+n,'Lening afsluiten','primary'):'')+btn('close','Terug')+'</div>');
   return true
  }
  if(!d.open||+id!==n)return true;
  d.close()
 }
 if(k==='media44'){
  const t=w.teams[w.owner21?.active],a=t?.media44,yes=v==='yes';
  if(!t||!a||a.status!=='held'||(!yes&&v!=='no')||!modWorldFinance.human9(w,t)||id!==modWorldFinance.mediaKey44(a))return true;
  const question=yes?'Bindend akkoord met het fonds uit '+a.country+'? Je ontvangt nu '+cash(a.advance)+' en staat '+a.pct+'% van het vaste tv-geld in S'+(a.year+1)+' af. Bij dezelfde prijzen is dat '+cash(a.base)+'.'+(a.higher>a.base?' Bij promotie kan dit oplopen tot ongeveer '+cash(a.higher)+'.':''):'Het bod uit '+a.country+' afwijzen? De reservering vervalt.';
  if(!window.confirm(question))return true;
  if(!modWorldFinance.decideMedia44(w,t,yes,id)){toast('De aanbieding is niet meer geldig.');return true}
  await saveWorld(w);render();toast(yes?'Verkoop van mediarechten bevestigd.':'Bod afgewezen.');
  $('#media44')?.scrollIntoView({block:'start'});return true;
 }
 if(k==='sponsor42'){
  const t=w.teams[w.owner21?.active],offer=t&&modWorldFinance.sponsors42(w,t).find(x=>x.id===+id);
  if(!t||!modWorldFinance.human9(w,t)||v!=='search'&&!offer)return true;
  if(v==='sign'&&!window.confirm(offer.name+' tekenen voor dit seizoen? Vast '+cash(offer.guarantee)+'. Andere voorstellen vervallen.'))return true;
  const amount=v==='ask'?$('#askSponsor42-'+id)?.valueAsNumber:0;
  const msg=modWorldFinance.sponsorAction42(w,t,v,+id,amount);
  await saveWorld(w);render();toast(msg);
  $('#sponsors42')?.scrollIntoView({block:'start'});return true;
 }
 if(k==='business9'||k==='fund9'){
  const msg=modUiAccounts.applyBusiness9(w,k);await saveWorld(w);render();toast(msg);return true
 }
 if(k==='profile34'&&!w.custom){
  if(v==='edit'){modal('Trainersgegevens',modUiCoachRecord.editor(w));return true}
  if(v==='save'&&d.open&&d.querySelector('#nameCoach34')){
   if(!modWorldCoachRecord.personalise(w,$('#nameCoach34').value,$('#natCoach34').value)){
    toast('Vul een naam in met letters en kies een land.');return true
   }
   await saveWorld(w);d.close();render();toast('Trainersgegevens opgeslagen.');
  }
  return true
 }
 if(k==='coach22')return coachAction22(v,id);
 if(k==='desk22')return ownerMarketAction22(v,id);
 if(k==='own21')return ownerAction21(v,id);
 if(k==='list20'||k==='filter20'||k==='year20'||k==='query20'||k==='find20'||k==='wipe20'){
  page20=0;if(k==='list20')page20=+v;if(k==='filter20')filter20=v;if(k==='year20')pick20=+v;
  if(k==='query20')query20=$('#query20').value.trim();
  if(k==='find20'){
   const fields=[...document.querySelectorAll('[data-find20]')];
   if(fields.some(e=>!e.checkValidity())){toast('Vul alleen hele, positieve getallen in.');return true}
   scout20=Object.fromEntries(fields.map(e=>[e.dataset.find20,e.value]));
  }
  if(k==='wipe20')scout20={};
  render();if(k==='list20')scrollTo(0,0);return true
 }
 if(k==='career21')return await careerClick21(v,id);
 if(k==='boss20'||k==='bio32'||k==='hall32'||k==='case32'){
  const back=linkBack26();
  const body=k==='case32'?cabinet32.prizeList(v,false):k==='hall32'?cabinet32.centre({k:decodeURIComponent(v||''),c:decodeURIComponent(id||''),view:action.split(':')[3]||'Doelpunten'}):k==='bio32'?cabinet32.profile(decodeURIComponent(v),id||'Profiel'):coach20(w.teams[v]);
  modal(k==='hall32'?'Erelijst':k==='case32'?'Prijzen · '+(w.hall32.names[v]||'Speler'):'Trainersprofiel',(back?'<button class="back26 tiny">‹ Terug</button>':'')+body);
  if(back)$('#sheet .back26').onclick=back;
  return true
 }
 if(k==='old20'){archiveYear=+v;go15('Historie','Seizoenen');return true}
 if(k==='story20'){recordView20(v);return true}
 if(k==='records26'){records26(v||'');return true}
 if(k==='focus21'&&!w.unemployed20&&Object.hasOwn(attributes,v)){
  d.close();scout20={...scout20,attr:v,min:String(limit21(v))};go15('Scout','Zoeken');return true
 }
 if(k==='ownerPre42'){
  if(!w.owner21?.active)return true;
  switchDesk42(true);go15('Transfers','Markt');
  return preForm42(v,id);
 }
 if(k==='pre42')return preForm42(v,id);
 if(k==='dropPre42'){
  if(!modWorldMarket.preDrop42(w,me(),v)){toast('Dit voorstel is niet meer open.');return true}
  submitting29=true;
  try{await saveWorld(w);d.close();render();toast('Voorstel voor een voorcontract ingetrokken.')}finally{submitting29=false}
  return true;
 }
 if(['bid','rent42','expiry42'].includes(k)&&v?.startsWith('ext'))return foreign42(v,id,k==='rent42',k==='expiry42');
 if(k==='lease44')return lease44(w.teams[v],w.teams[v]?.roster.find(a=>a.id===id));
 if(k==='allow42'||k==='withdraw42'||k==='dropExpiry42'){
  if(modWorldAbroad.decide42(w,v,id,k==='dropExpiry42'?'expiry':k==='allow42')){await saveWorld(w);render()}
  else toast('Het voorstel is verlopen.');
  return true;
 }
 if(k==='cancelStudy42'){
  if(talent29.cancel42(w,+v)){await saveWorld(w);render();toast('Opdracht gestopt. Reiskosten blijven betaald.')}
  return true;
 }
 if(k==='observe20')return assignment29(v);
 if(['talk20','topic21','reply21','speech21','staff21'].includes(k))return socialAction21(k,v,id,action.split(':')[3]);
 if(k==='extend20'){
  const p=me().roster.find(x=>x.id===v),result={};
  if(!p||w.unemployed20){toast('Deze cluboptie is niet meer beschikbaar.');return true}
  if(!modUiAccounts.confirm42(w,me(),p,modWorldMarket.optionTerms42(p)))return true;
  if(!modWorldMarket.extendOption(w,me(),p,result)){toast(result.reason);return true}
  note(w,p.name+' blijft een extra seizoen.');
  d.close();await saveWorld(w);render();return true
 }
 if(w.finished&&(k==='season'||k==='quit20'&&!w.jobOffer?.signed&&!w.private21?.next)){
  if(!checkClosing44(k,v,id))return true;
  if(k==='quit20')w.quit20=true;
  await run('season');await openCareer(w);return true;
 }
 if(w.unemployed20&&['player','bid','renew','prep','makebid','listplayer','friendly','tactics','scout','buy','borrow','lend','train','office'].includes(k)&&
    !((k==='prep'||k==='tactics'&&v==='prep')&&ownPending(w)?.type==='intl')){toast('Je hebt nog geen club.');return true}
 if(k==='go15'||k==='tab'){d.close();if(v==='Competities'&&!id){nation=me().country;div=Math.min(3,me().division)}go15(v,id,false,k==='tab');return true}
 if(k==='back15'){const [dest,p,y]=trail.pop()||['Overzicht','',0];go15(dest,p,true);scrollTo(0,y);return true}

 if(k==='sort15'){asc=sort15===v?!asc:v==='Einde';sort15=v;render();return true}
 if(k==='filter15'){filter15=v;render();return true}
 if(k==='rent15'||k==='freeMarket14'){
  if(d.open)d.close();
  marketFilter=k==='rent15'?'loan':'free';marketText=marketCountry=marketNeed=marketWage=marketFee='';
  marketMinima={};marketDetail={};marketPage=0;go15('Transfers','Markt');return true
 }
 if(k==='bid15'){bid15=v;render();return true}
 if(k==='birthday15'){if(+v>end16(w)){toast('Valt in de seizoenspauze. De leeftijd wordt automatisch bijgewerkt.');return true}trail.push([tab,page15,scrollY]);go15('Kalender','Maand');selectedDay=Number(v);render();return true}
 if(k==='country'){nation=v;round=null;render();return true}
 if(k==='tier15'){div=+v;round=null;render();return true}
 if(k==='part15'){part15=+v;render();return true}
 if(k==='cup15'){cup15=+v;render();return true}
 if(k==='tour15'){tour15=+v;group15=0;render();return true}
 if(k==='year15'){year15=+v;render();return true}
 if(k==='group15'){group15=+v;render();return true}
 if(k==='region15'){region15=v;rankingPage=0;render();return true}
 if(k==='rank15'){rankingPage=+v;render();return true}
 if(k==='focus15'){internationalFocus=v;if(tab==='Interlands'&&page15!=='Selecties')trail.push([tab,page15,scrollY]);go15('Interlands','Selecties');return true}
 if(k==='boardroom'){d.close();if(tab==='Geld')trail.push([tab,page15,scrollY]);go15('Geld','Contracten');return true}
 if(k==='office'){d.close();go15(v==='Financiën'?'Geld':'Bestuur',v==='Financiën'?'Overzicht':v);return true}
 if(k==='topics21'){const pane=$('#topics21');pane.hidden=!pane.hidden;$('.topicToggle21').setAttribute('aria-expanded',String(!pane.hidden));return true}
 if(k==='mailbox'){d.close();mail15=v||'Alles';if(tab==='Inbox')render();else go15('Inbox');return true}
 if(k==='intl14'){d.close();go15('Interlands');return true}
 if(k==='openscout'){d.close();go15('Transfers','Scouting');return true}
 if(k==='ownerBids14'){if(d.open)d.close();go15('Eigendom','Spelers');return true}
 if(k==='focus28'){
  if(modWorldIncoming.focus28(w,v,id)){await saveWorld(w);d.close();go15('Transfers','Ontvangen')}else toast('Dit bod is vervallen.');
  return true;
 }
 if(k==='openbids'){d.close();go15('Transfers',v==='counter'?'Tegenbod':v!=='sent'&&w.incoming?'Ontvangen':'Verstuurd');return true}
 if(k==='clubarchive'){archiveClub=v;archiveYear=Number(id);d.close();go15('Historie');return true}
 if(k==='dealview'){page15='Markt';marketFilter=v;marketText=$('#markettext')?.value.trim()??marketText;marketPage=0;render();return true}
 const moneyField={makebid:'amount',confirmlist:'listask',askincoming:'askprice',finalbid:'revised'}[k];
 if(moneyField){
  const field=$('#'+moneyField);
  const euros=Number(field.value);
  if(!field.value||!Number.isSafeInteger(euros)||euros<0||euros%1000){
   toast('Gebruik een bedrag in hele duizenden euro’s, bijvoorbeeld 800000.');
   field.focus();return true;
  }
 }
 if(k==='hub14'){d.close();return careerAction('tab:'+v)}
 if(k==='readall'){
  w.news.forEach(item=>item.read=true);
  await saveWorld(w);render();return true;
 }
 if(k==='letter'){
  const item=w.news[+v];if(!item)return true;
  item.read=true;await saveWorld(w);render();modal(modUiDesk.category(item.msg),letter(w,item));return true;
 }
 if(k==='readjob'||k==='signjob'||k==='jobno'){
  d.close();go15('Trainer','Gesprekken');return true
 }
 if(k==='financial14'){d.close();if(tab==='Geld')trail.push([tab,page15,scrollY]);go15('Geld','Verslagen');return true}
 if(k==='export16'){downloadReport(w,me());return true}
 if(k==='sort14'){
  const team=w.teams[v];if(!team)return true;
  const dir=action.split(':')[3];
  modal(team.name,squadTable(w,team,id,dir)+btn('clubpage:'+v+':squad','Clubprofiel'));return true;
 }
 if(k==='day'||k==='month28'){
  const n=Number(v);if(!Number.isInteger(n)||n<0)return true;
  const inGrid=page15==='Maand';
  selectedDay=n;if(tab==='Kalender')page15='Maand';render();
  if(tab==='Kalender'){
   const detail=$('#day28');
   if(k==='month28')$('.month-top')?.scrollIntoView({block:'nearest'});
   else if(detail){
    if(!inGrid)window.scrollTo(0,0);
    const top=detail.getBoundingClientRect().top;
    if(top<0||top>innerHeight*.60)detail.scrollIntoView({block:'center'});
    detail.focus({preventScroll:true});
   }
  }
  return true
 }
 if(k==='report'||k==='oldreport'){
  const f=k==='report'?w.fixtures.find(x=>String(x.id)===v):w.history.find(h=>String(h.year)===v)?.reports?.[Number(id)];
  if(f)fixtureReport(f,k==='report'?w.year:Number(v));

  return true;
 }
 if(k==='expire21'){
  d.close();return careerAction(v==='arrive'?'arrive:'+id:v,true)
 }
 if(!confirmed21&&['advance','arrive','nextday','freeDay20'].includes(k)&&!w.finished&&!ownPending(w)){
 if(!w.custom){
  const job=modWorldCoachTalk.active(w).filter(r=>r.until===w.day);
  const invite=w.invitation?.until===w.day;
  const received29=modWorldIncoming.all28(w).filter(x=>x.until===w.day).length;
  const replies29=w.offers.filter(o=>o.state==='counter'&&o.expires===w.day).length;
  const n=received29+replies29;
  const property=w.teams[w.owner21?.active];
  const ownerDue=property&&(property.id!==w.club||w.unemployed20)?(property.offers22||[]).filter(o=>o.state==='counter'&&o.expires===w.day).length+
   modWorldIncoming.both42(w).filter(o=>o.owner===property.id&&o.until===w.day).length:0;
  const youth=(w.youthReply42||[]).map(([,id])=>{
   const p=talent29.locate(w,id).p;
   const clubs=talent29.invitations44(p?.race29).filter(club=>modWorldDeals.controls42(w,club));
   return {p,clubs};
  }).filter(x=>x.clubs.length);
  // Warn at the point of advancing, without altering the match or transfer simulation.
  const concerns=[];
  if(tab==='Kalender'&&w.day<17&&(k==='advance'||(k==='arrive'?Number(v)>=17:w.day===16))){
   const check=(team,other)=>registrationCalendar28(team,(day,kind,status,title,summary,options)=>{
    if(day===17&&kind==='risk')concerns.push('<p><b>'+esc(team.name)+'</b><br>'+esc(summary)+'</p>')
   },other);
   check(me(),false);
   if(property&&property.id!==w.club)check(property,true);
  }
  if(job.length||invite||n||ownerDue||concerns.length||youth.length){
   const count=job.length+Number(!!invite)+n+ownerDue+youth.reduce((sum,x)=>sum+x.clubs.length,0);
   modal(concerns.length?'Deelname in gevaar':'Laatste dag om te reageren',
    (concerns.length?concerns.join('')+'<p>Als je doorgaat, kun je de controle op '+dateLabel(w,17)+' passeren. Bij een tekort kan je club haar competitieplek verliezen.</p>'+btn('go15:Kalender:Agenda','Terug naar de agenda','primary'):'')+
    job.map(r=>modUiCoachTalk.compact(w,r)).join('')+
    youth.map(({p,clubs})=>'<p>'+esc(p.name)+' beslist bij doorgaan over zijn eerste profcontract.</p><div class="actions">'+
     clubs.map(club=>btn((club===property?.id?'office42:Jeugd:':'academy14:inspect:')+p.id,'Voorstel bekijken · '+esc(name(club)),'primary')).join('')+'</div>').join('')+
    (invite?'<p>Oefenduel tegen '+esc(name(w.invitation.club))+' op '+dateLabel(w,w.invitation.day)+'</p><div class="actions">'+btn('invite:yes','Inplannen','primary')+btn('invite:no','Afwijzen')+'</div>':'')+
    (n?'<p>'+(n===1?'Een bod vervalt vandaag.':n+' biedingen vervallen vandaag.')+'</p>'+'<div class="actions">'+
      (received29?btn('openbids','Ontvangen · '+received29,'primary'):'')+
      (replies29?btn('openbids:counter','Tegenbod · '+replies29,'primary'):'')+'</div>':'')+
    (ownerDue?'<p>'+esc(property.name)+' · '+(ownerDue===1?'Een bod vervalt vandaag.':ownerDue+' tegenbiedingen vervallen vandaag.')+'</p>'+btn('ownerBids14','Bekijk als eigenaar','primary'):'')+
    '<div class="actions">'+btn('expire21:'+action,concerns.length?(count?'Laten verlopen en doorgaan':'Toch doorgaan'):count===2?'Beide laten verlopen':count>2?'Alle '+count+' laten verlopen':'Laten verlopen','tiny')+'</div>');
   return true
  }
 }
  }
 if(k==='freeDay20'){
  const last=Math.min(w.day+7,end16(w));
  await run('advance',{until:last,arrive:last===end16(w)?undefined:last,stop:true});
  render();return true
 }
 if(k==='nextday'){
  if(w.finished||ownPending(w))return true;
  // Keep the full calendar shortcut in Overzicht and Kalender. A day
  // selected on either transfer desk must never skip the next deadline.
  const atMarket=tab==='Transfers'||tab==='Eigendom'&&page15==='Spelers';
  const fast=!w.custom&&w.day>=break15()&&(!atMarket||w.day>=end16(w));
  const target=fast?end16(w):w.day+1;
  await run('advance',fast?{until:target}:{until:target,arrive:target,single:true});if(fast)tab='Overzicht';selectedDay=w.day;render();return true;
 }
 if(k==='arrive'){
  const target=Number(v);if(!Number.isInteger(target)||target<=w.day||target>end16(w)||w.finished)return true;
  await run('advance',{until:target,arrive:target});selectedDay=w.day;
  if(w.day<target)tab='Overzicht';
  render();toast((w.day===target?'Datum bereikt · ':'Kalender gepauzeerd · ')+dateLabel(w,w.day));return true;
 }
 if(k==='lineups'){
  const t=me();modal('Wedstrijdselecties',lineupNames.map((title,i)=>{
   const stored=t.lineups?.[i],names=stored?.players.map(id=>t.roster.find(p=>p.id===id)?.name||'Vertrokken');
   return '<section><h3>'+esc(title)+'</h3><p>'+(names?names.map(esc).join(' · '):'Vrije selectieplaats')+'</p><div class="actions">'+(stored?btn('uselineup:'+i,'Opstellen','primary'):'')+btn('storelineup:'+i,stored?'Huidige basis overnemen':'Huidige basis bewaren')+'</div></section>';
  }).join(''));return true;
 }
 if(k==='storelineup'){if(saveLineup(me(),+v)){await saveWorld(w);toast('Spelers en formatie bewaard')}return careerAction('lineups')}
 if(k==='uselineup'){
  const result=useLineup(me(),+v,w.day,w.nationalCamp?.members);if(!result){toast('Er zijn vijf inzetbare spelers nodig');return true}
  await saveWorld(w);d.close();render();toast(result.replaced?'Opgesteld · '+quantity(result.replaced,'invaller')+' voor '+(result.replaced===1?'een afwezige speler':'afwezige spelers'):'Wedstrijdselectie opgesteld');return true;
 }
 if(k==='clubview'||k==='clubpage'){
  const t=w.teams[v];if(t)clubDossier(w,t,id||(w.custom?'squad':'identity'),fixtureRow);return true;
 }
 if(k==='rankpage'){rankingPage=Number(v);render();$('#international-focus')?.closest('section')?.querySelector('details:last-child')?.setAttribute('open','');return true}
 if(k==='focusnation'){internationalFocus=v;render();return true}
 if(k==='archscore'){const h=w.history.find(x=>x.year===Number(v)),r=h?.scores?.[Number(id)];if(r)fixtureReport(scoreRecord(r),h.year);return true}
 if(k==='roundtab'){roundMode=v;round=null;render();return true}
 if(k==='round'){round=+v;render();return true}
 if(k==='prioritise'){
  marketNeed=v===marketNeed?'':v;marketSort='fit';marketText=$('#markettext').value.trim();marketPage=0;render();return true;
 }
 if(k==='filterpane'){
  for(const x of document.querySelectorAll('#more-filters .search16,#more-filters .budget16'))x.hidden=v!=='main';
  $('.extra16').hidden=v!=='extra';$('.stats8').hidden=v!=='stats';
  document.querySelectorAll('[data-act^="filterpane:"]').forEach(x=>x.classList.toggle('sel',x.dataset.act===action));return true}
 if(k==='showfilters'){const x=$('#more-filters');x.hidden=!x.hidden;
  $('[data-act="showfilters"]').setAttribute('aria-expanded',String(!x.hidden));
  if(!x.hidden&&x.getBoundingClientRect().bottom>innerHeight-65)$('.marketTools8').scrollIntoView({block:'start'});
  return true}
 if(k==='clearfilters'){page15='Markt';marketSort='fit';marketText=marketCountry=marketNeed=marketWage=marketFee='';marketMinima={};marketDetail={};marketPage=0;marketFilter='all';render();return true}
 if(k==='findmarket'||k==='applyfilters'){
  const cap8=id=>$('#'+id).value===''?'':Number($('#'+id).value)/1000;
  const min8=$('[data-market="minAge"]').value,max8=$('[data-market="maxAge"]').value;
  const wrong=[...document.querySelectorAll('#more-filters input')].find(x=>!x.validity.valid);
  if(wrong||min8&&max8&&Number(min8)>Number(max8)){
   $('#more-filters').hidden=false;$('[data-act="showfilters"]').setAttribute('aria-expanded','true');
   const target=wrong||$('[data-market="maxAge"]');
   await careerAction('filterpane:'+(target.closest('.stats8')?'stats':target.closest('.extra16')?'extra':'main'));
   $('#warn8').textContent=wrong?'Controleer dit getal. Vul een heel getal in binnen de toegestane grenzen.':'De minimumleeftijd is hoger dan de maximumleeftijd.';
   target.focus();return true;
  }
  marketCountry=$('#marketcountry').value;marketSort=$('#marketsort').value;marketMinima=readMinima($('#app'));marketDetail=readDetail($('#app'));marketText=$('#markettext').value.trim();marketNeed=marketSort==='fit'?$('#marketneed').value:'';marketFee=cap8('marketfee');marketWage=cap8('marketwage');marketPage=0;render();return true}
 if(k==='transfersection'){transferSection=v;render();return true}
 if(k==='marketpage'){marketPage=+v;render();window.scrollTo(0,0);return true}
 if(k==='invite'){
  const invitation=w.invitation;d.close();
  if(answerFriendly(w,v==='yes')){
   await saveWorld(w);render();toast(v==='yes'?'Oefenduel tegen '+name(invitation.club)+' ingepland op '+dateLabel(w,invitation.day)+'.':'Uitnodiging afgewezen.');
  }else toast('Deze datum is niet meer beschikbaar');
  return true
 }
 if(k==='site37'){
  const team=tab==='Eigendom'?w.teams[w.owner21?.active]:!w.unemployed20&&me();
  await modUiGround.handle(w,team,action,button,async msg=>{
   d.close();await saveWorld(w);render();if(msg)toast(msg);
  });
  return true;
 }
 if(k==='support35'||k==='choose35'){
  const team=tab==='Eigendom'?w.teams[w.owner21?.active]:!w.unemployed20&&me();
  if(w.custom||!team||!['academy','medical'].includes(v)||team.absent9?.includes(v))return true;
  if(k==='support35')modal(modUiGround.label35(v),modUiGround.supportSheet(w,team,v));
  else if(modWorldFacilities.setSupport(w,team,v,Number(id))){
   d.close();await saveWorld(w);render();toast(modUiGround.label35(v)+' aangepast');
  }
  return true;
 }
 if(k==='agenda'){
  calendarMode=v;render();const focus=$('.tabs28 [aria-pressed=true]');
  focus?.focus({preventScroll:true});focus?.scrollIntoView({block:'nearest'});return true
 }
 if(k==='ctab'){roundMode='Stand';round=null;compTab=v;render();return true}
 if(k==='advance')return careerAction('continue16');
 if(k==='continue16'){
 d.close();await run('advance',{until:end16(w)});selectedDay=w.day;tab='Overzicht';render();scrollTo(0,0);
 if(!w.finished&&!ownPending(w)&&!dismissalToday())toast(w.day===26?'Laatste dag voor directe clubtransfers en huur · '+dateLabel(w,26):w.news.find(n=>n.year===w.year&&n.day===w.day)?.msg||'Er staat een beslissing open.');
 return true}
 if(k==='jobs'){d.close();go15('Trainer','Vacatures');return true}
 if(k==='prep'||k==='readygroup'||k==='readyfive'){
  if(modWorldDeals.ownerMatch21(w,ownPending(w)))return true;
  const f=ownPending(w);if(!f)return true;
  const old=await read('match/'+w.id),resumed=old?.fid===f.id&&old.year===w.year;
  const side=f.h===w.club||f.h===w.coach?0:1;
  if(!resumed&&k!=='prep'&&[f.h,f.a].includes(w.club)){
   const t=me();
   if(k==='readygroup'){
    if(!useLineup(t,+$('#readygroup').value,w.day,w.nationalCamp?.members)){toast('Deze ploeg is niet beschikbaar');return true}
    delete f.start17;
   }else{
    const five=Array.from(d.querySelectorAll('[data-slot]'),el=>t.roster.find(p=>p.id===el.value&&modWorldEmergency.playable(w,t,p)));
    if(five.length!==5||five.includes(undefined)||new Set(five).size!==5){toast('Kies vijf inzetbare spelers');return true}
    if(f.start17?.club===t.id)f.start17.ids=five.map(p=>p.id);
    else t.roster=five.concat(t.roster.filter(p=>!five.includes(p)));
    t.rest14={year:w.year,fixture:f.id,players:Array.from(d.querySelectorAll('[data-rest14]:checked'),el=>el.dataset.rest14)};
   }
   await saveWorld(w);
  }
  teamSheet(w,f,resumed?old.m:matchFor(w,f),side,resumed);return true;
 }
 if(k==='csim'){
  const id=ownPending(w)?.id;
  if(!id)return true;
  if(d.open)d.close();await run('fixture');fixtureReport(w.fixtures.find(f=>f.id===id),w.year);return true;
 }
 if(k==='opposition'||k==='compare37'){
  const pending=ownPending(w),chosen=k==='compare37'?$('#opp29').value:null;
  const upcoming=w.fixtures.filter(f=>!f.sc&&!f.withdrawn22&&f.day>=w.day&&owned(f)).sort((a,b)=>a.day-b.day);
  const f=chosen?upcoming.find(g=>[g.h,g.a].includes(chosen)&&[g.h,g.a].includes(w.club))||{h:w.club,a:chosen}:pending||upcoming[0];
  if(!f){toast('Er is nog geen tegenstander bekend.');return true}
  const us=modWorldDeals.ownerMatch21(w,f)?w.owner21.active:[f.h,f.a].includes(w.coach)?w.coach:w.club;
  const saved=pending===f&&await read('match/'+w.id);
  if(saved?.fid===f.id&&saved?.year===w.year&&saved.m){opponentReport(saved.m);return true}
  const prep=pending===f&&!modWorldDeals.ownerMatch21(w,f)?btn('prep','Kies je vijf','primary'):'';
  modUiOpposition.show(w,f,f.h===us?f.a:f.h,prep+btn('archive23','Alle seizoenen'));
  return true;
 }
 if(k==='cplay'||k==='ownplay22'){
   const f=ownPending(w);if(!f)return true;
   const old=await read('match/'+w.id);
   const s=old&&old.fid===f.id&&old.year===w.year?old:{m:matchFor(w,f),controls:modWorldDeals.ownerMatch21(w,f)?[]:[f.h===w.club||f.h===w.coach?0:1],worldId:w.id,fid:f.id,year:w.year};
   if(d.open)d.close();await resumeWorldMatch(s);return true;
 }
 if(k==='rulesworld'){
 const l=me().ledger?.preEntry11?null:me().ledger;
 modal('Spelbeheer','<div class="metrics">'+metric('Kas',cash(me().cash))+metric('Spelreputatie',Math.round(me().prestige))+'</div>'+(l?'<p>Vorig seizoen · inkomsten '+cash(l.income)+' · lonen '+cash(l.payroll)+' · prijzen '+cash(l.prizes)+'</p>':'')+label('Afspeelduur wedstrijden','<select id="careerlength">'+options([['6','1 minuut'],['10','2 minuten'],['16','3 minuten'],['20','4 minuten · 2 × 2'],['25','5 minuten · 2 × 2½']],String(w.perHalf||20))+'</select>')+label('Wedstrijdverslagen','<select id="exact">'+options([['fast','Compact'],['league','Eigen competitie uitgebreid'],['exact','Alles uitgebreid']],w.exact?'exact':w.followLeague?'league':'fast')+'</select>')+'<p class="muted">Overal gelden dezelfde AI, fysica en xG-berekening. De keuze bepaalt hoeveel analyses je bewaart.</p><div class="plan14"><b>Compact</b><small>Bewaar uitgebreide analyses voor eigen duels, knock-outs, returns en beslissende wedstrijden. Voor de overige duels bewaar je de kerncijfers.</small><b>Eigen competitie uitgebreid</b><small>Bekijk ook de spelerscijfers en acties van alle wedstrijden in jouw divisie.</small><b>Alles uitgebreid</b><small>Bewaar alle analyses van dit seizoen. Dit neemt meer opslagruimte in.</small></div><div class="actions">'+btn('setworld','Bewaren','primary')+btn('exportworld','Exporteer back-up')+'</div>');return true
 }
 if(k==='setworld'){w.perHalf=+$('#careerlength').value;w.exact=$('#exact').value==='exact';w.followLeague=$('#exact').value==='league';d.close()}
 else if(k==='exportworld'){await download({format:'ssl-backup-1',w:getW(),match:await read('match/'+w.id)},'soccer-stars-carriere.json');return true}
 else if(k==='nationals'){if(w.coach)nationalSquad(w,ownPending(w));return true}
 else if(k==='savenationals'){
  const ids=Array.from(d.querySelectorAll('[data-national-slot]'),el=>el.value);
  if(!chooseNationals(w,w.coach,ids)){toast('Kies verschillende beschikbare spelers');return true}
  d.close();toast('Interlandselectie opgeslagen');
 }
 else if(k==='nationaljob'){modal('Bondscoachfunctie',label('Nationaal team','<select id="coach">'+options([['','Alleen club'],...nations.map(n=>['n'+n.c,n.n])],w.coach||'')+'</select>')+btn('setcoach','Bevestigen','primary'));return true}
 else if(k==='setcoach'){w.coach=$('#coach').value||null;hall32.sync(w);d.close()}
 else if(k==='friendly'){
 const dates=Array.from({length:Math.max(0,156-w.day)},(_,i)=>i+w.day+1).filter(day=>friendlyDateOpen(w,day));
 if(!dates.length){toast('Geen geschikte speeldatum meer dit seizoen');return true}
 const initial=dates.includes(+v)?+v:dates[0];
 modal('Oefenwedstrijd',label('Speeldatum','<select id="friendlyday">'+options(dates.map(n=>[String(n),dateLabel(w,n)]),String(initial))+'</select>')+label('Beschikbare tegenstanders','<select id="opp"></select>')+'<p class="muted" id="friendinfo"></p>'+btn('addfriendly','Wedstrijd inplannen','primary'));
 const update=()=>{
  const day=+$('#friendlyday').value,previous=$('#opp').value,own=quality(me());
  const clubs=Object.values(w.teams).filter(t=>canPlanFriendly(w,t.id,day)).map(t=>({t,q:quality(t)})).sort((a,b)=>Math.abs(a.q-own)-Math.abs(b.q-own)||a.t.name.localeCompare(b.t.name));
  $('#opp').innerHTML=options(clubs.map(({t,q})=>[t.id,t.name+' · '+(t.roster.length>=5?q.toFixed(1).replace('.',','):'onvolledig')]),previous);
  $('#friendinfo').textContent=clubs.length?'Jouw basisrating '+(me().roster.length>=5?own.toFixed(1).replace('.',','):'onvolledig')+(day>17?' · maximaal vier oefenduels na de voorbereiding, met minstens twee weken tussenruimte.':' · maximaal drie oefenduels in de voorbereiding.'):'Beide clubs hebben twee rustdagen nodig.';
  d.querySelector('[data-act="addfriendly"]').disabled=!clubs.length;
 };
 $('#friendlyday').onchange=update;update();return true
 }
 else if(k==='addfriendly'){if(!planFriendly(w,$('#opp').value,+$('#friendlyday').value)){toast('Kies een andere club of een vrije datum met twee rustdagen');return true}d.close()}
 else if(k==='tactics'){await sheetTactics(v==='prep');return true}
 else if(k==='loanProgress12'){
  const item=outgoingLoans(w).find(({p})=>p.id===v);
  if(item)modal(item.p.name,btn('contract27:'+item.p.id+':'+w.club,'Huurafspraken en contact','a21-film')+btn('story20:'+item.p.id,'Loopbaan','tiny')+modUiPlayerProfile.season12(w,item.p)+(item.t.outside42?(item.p.growth12?.outside42?'':quiet('De buitenlandse werkgever schat de inzet. Die telt niet als officiële minuten.')):btn('clubview:'+item.t.id,'Naar '+esc(item.t.name),'tiny')));
  return true;
 }
 else if(k==='player'){
  const team=me(),p=team.roster[+v];
  if(!p)return true;
  const section=(title,body)=>'<section class="manage15"><h3>'+esc(title)+'</h3>'+body+'</section>';
  const trainable=Object.entries(attributes).filter(([attr])=>p[attr]<99);
  const reason=team.absent9?.includes('training')?'Bouw eerst een trainingsveld.':p.injuredUntil>w.day?'Tijdens revalidatie is geen extra training mogelijk.':team.course12?'De staf begeleidt al een trainingsblok.':w.finished||w.day>end16(w)-28?'Dit seizoen is er geen ruimte meer voor vier weken training.':p.trainingYear===w.year&&p.blocks>=2?'Beide trainingsblokken voor dit seizoen zijn besteed.':!trainable.length?'Alle eigenschappen zijn volledig ontwikkeld.':team.cash<trainingFee(p)?'Onvoldoende clubgeld voor deze training.':!modWorldLicence.permit11(w,team,'project',trainingFee(p),0).ok?'De club mag dit trainingsblok financieel niet aangaan.':'';
  const pressure=!w.training&&!reason&&!w.custom&&!isOwnerDesk42()&&
   modWorldFinance.payPressure44(w,team,null,{fee:trainingFee(p)});
  const training=w.training?'<p>'+esc(w.training.name)+' · '+esc(attributes[w.training.attr])+' · rapport '+dateLabel(w,w.training.due)+'</p>'+
   (w.training.trained21!=null?quiet('Tot nu toe · '+w.training.trained21+' sessies · '+w.training.rest21+' rustmomenten'):''):reason?quiet(reason):
   label('Train vier weken','<select id="trainattr">'+options(trainable,'aim')+'</select>')+
   (pressure?'<p class="warning17">'+esc(modUiAccounts.payText44(pressure))+' Je kunt de training uitstellen.</p>':'')+
   btn('train:'+v,'Training boeken · '+cash(trainingFee(p)))+
   quiet('Zeven mogelijke sessies. Elke uitgevoerde oefening telt direct en vervangt die dag de gewone oefening van deze vaardigheid. Bij overbelasting, een interland of blessure gaat herstel voor. Vooruitgang is onzeker.');
  const places=team.roster.map((q,i)=>[String(i),(i<5?'Basis ':'Bank ')+(i+1)+' · '+q.name]);
  const lineup=label('Selectieplaats','<select id="pos">'+options(places,v)+'</select>')+
   btn('reorder:'+v,'Positie toewijzen','primary');
  const optionPermit=p.loan?.option&&!p.loan.must28&&!p.loan.purchase42&&w.day>=modWorldLoans.optionDay14(w)?modWorldLoans.optionPermit14(w,team,p):null;
  const contract=modWorldMarket.agreement14(w,p)?quiet('Een nieuw contract, verkoop of verhuur is niet meer mogelijk.'):p.loan?'<p>Gehuurd van '+esc(name(p.loan.owner))+
   (p.loan.option?(p.loan.must28?' · verplichte koop ':p.loan.purchase42?' · voorwaardelijke koop ':' · optie ')+cash(p.loan.option)+' vanaf '+dateLabel(w,modWorldLoans.optionDay14(w)):' · zonder koopoptie')+'</p>'+
   (p.loan.end42?modUiTransferTerms.shortLoan42(w,p):'')+btn('contract27:'+p.id+':'+w.club,'Huurafspraken en contact','a21-film')+(optionPermit?optionPermit.ok?btn('buyloan:'+p.id,'Koopoptie lichten'):quiet(esc(optionPermit.reason)):''):
   (p.contract<4?btn('renew:'+v,'Contract verlengen'):'')+
   (p.terms20?.extend&&p.contract<4&&!w.finished&&!w.unemployed20?btn('extend20:'+p.id,'Cluboptie lichten (+1 jaar)'):'')+
   (modWorldDeals.canRelease11(w,me(),p)&&modWorldLoans.canLend29(w,me(),p)?btn('loanout:'+p.id,'Huurclubs zoeken'):'')+
   btn('listplayer:'+p.id,w.saleListings?.[p.id]?'Vraagprijs wijzigen':'Op transferlijst');
  modal(p.name,(p.loan?btn('contract27:'+p.id+':'+w.club,'Huurafspraken en contact','a21-film'):'')+playerDetails(p,w,null,{page:id||page15,
   contract:section('Contract en transfer',modUiTransferTerms.optionPlan42(w,team,p)+'<div class="actions">'+contract+'</div>'),
   lineup:isOwnerDesk42()?'':section('Plaats in het team',lineup),training:w.custom||isOwnerDesk42()?'':section('Extra training',training)}));
  modUiPlayerProfile.bindProfile12();playerComparator(p,team.roster,w);return true;
 }
 else if(k==='train'){
  const p=me().roster[+v];
  if(!p||!modUiAccounts.confirm42(w,me(),null,{fee:trainingFee(p)}))return true;
  if(!scheduleTraining(w,p.id,$('#trainattr').value)){toast('Geen toestemming voor dit trainingsblok. Controleer het budget en de financiële beperkingen.');return true}d.close()}
 else if(k==='reorder'){const i=+$('#pos').value,j=+v,r=me().roster;[r[j],r[i]]=[r[i],r[j]];d.close()}
 else if(k==='renew'){
  if(modWorldMarket.agreement14(w,me().roster[+v])){toast('De speler heeft al een overstap afgesproken.');return true}
  const p=me().roster[+v],lengths=[1,2,3,4].filter(y=>y>p.contract);
  if(!lengths.length||p.loan||w.finished){toast('Er is geen verlenging beschikbaar');return true}
  modal('Contract van '+p.name,'<div class="renew15">'+stats15(['Rating',overall(p)],['Weekloon',cash(wage(p))],['Huidige rol',modWorldDeals.roles17[p.mood17?.role]||'Vrij'])+
  '<h3>Nieuwe looptijd</h3><div class="pills15">'+lengths.map(y=>'<button data-term="'+y+'">'+quantity(y,'seizoen','seizoenen')+'</button>').join('')+'</div><input type="hidden" id="renewlength" value="'+lengths[0]+'">'+modUiTransferTerms.terms17(w,p,w.club)+'<div id="renewquote"></div><p id="reply17" role="status"></p>'+btn('signrenew:'+p.id,'Contract aanbieden','primary wide')+'</div>');
  const years=$('#renewlength');
  const update=modUiTransferTerms.listen17(d,w,p,w.club,years,(q,pay,reason)=>{
   for(const el of d.querySelectorAll('[data-term]'))el.classList.toggle('sel',+el.dataset.term===q.years);
   const delta=pay-wage(p);
   $('#renewquote').innerHTML=line15('Verschil per week',(delta>0?'+ ':'')+cash(delta))+line15('Verschil per loonjaar',(delta>0?'+ ':'')+cash(delta*52))+line15('Einddatum',contract16(w,q.years))+line15('Tekengeld',cash(q.fee))+line15('Kas na tekengeld',cash(me().cash-q.fee))+(modWorldDeals.due20(w,me())>0?line15('Vaste transfertermijnen',cash(modWorldDeals.due20(w,me()))):'');
   const consent=modWorldDeals.renewPermit11(w,me(),p,q.fee,pay,q);
   $('#reply17').textContent=!consent.ok?consent.reason:pay<=0||pay>100000?'Vul een geldig weekloon in.':delta>0&&52*delta>me().cash?'Let op, dit kost '+cash(52*delta)+' extra per volledig seizoen.':'';
   d.querySelector('[data-act^="signrenew:"]').disabled=!!reason||!consent.ok||pay<=0||pay>100000;
  });
  for(const el of d.querySelectorAll('[data-term]'))el.onclick=()=>{years.value=el.dataset.term;update(false)};
  return true;
 }
 else if(k==='signrenew'){
  const y=+$('#renewlength').value,role=+$('#role17').value,pay=Math.round(+$('#weekly17').value)/1000;
  const current=renewalTerms(w,v,y,role,pay,modUiTransferTerms.flags20());
  if(current?.affordable&&!modUiAccounts.confirm42(w,me(),me().roster.find(x=>x.id===v),{...current,weekly:pay,renew:true}))return true;
  if(!renew(w,v,y,role,pay,modUiTransferTerms.flags20())){
   const q=renewalTerms(w,v,y,role,pay,modUiTransferTerms.flags20());
   $('#reply17').textContent=q?.reason||(!q?.affordable?'Controleer je budget.':'Hij wijst je loonbod af en vraagt '+cash(q.weekly)+' per week.');return true;
  }
  d.close();toast('Contract verlengd');
 }
 else if(k==='listplayer'){
  if(modWorldMarket.agreement14(w,me().roster.find(x=>x.id===v))){toast('De overstap ligt al vast.');return true}
  const p=me().roster.find(x=>x.id===v);if(!p||p.loan)return true;
  const listing=saleListings(w).find(x=>x.player.id===v)?.listing;
  if(!modWorldDeals.canRelease11(w,me(),p)){
   modal(p.name+' aanbieden','<p>'+saleTerms14(w.club,p.id)+'</p>'+(listing?btn('unlist:'+v,'Van lijst halen'):btn('close','Sluiten')));return true
  }
  modal(p.name+' aanbieden',marketClock14()+futureOffer14(w.club,true)+'<p>Vul 0 in voor vertrek zonder transfersom. Je beslist zelf of je een bod aanneemt. '+saleTerms14(w.club,p.id)+'</p>'+label('Vraagprijs (€)','<input id="listask" step="1000" inputmode="numeric" type="number" min="0" value="'+(listing?.ask??value(p))*1000+'">')+btn('confirmlist:'+v,listing?'Vraagprijs bewaren':'Op transferlijst zetten','primary')+(listing?btn('unlist:'+v,'Van lijst halen'):''));return true;
 }
 else if(k==='confirmlist'){
  if(!putOnMarket(w,v,Math.round(Number($('#listask').value)/1000))){toast('Controleer de vraagprijs en de selectiegrootte');return true}
  d.close();toast('Speler aangeboden');
 }
 else if(k==='unlist'){if(w.saleListings)delete w.saleListings[v];d.close();toast('Speler van de transferlijst gehaald')}
 else if(k==='scout')return assignment29()
 else if(k==='sendscout')return sendScout29()
 else if(k==='bid'||k==='trial'){const p=(v==='free'?w.free:w.teams[v].roster).find(p=>p.id===id);if(!p)return true;
  if(k==='trial'){trial(w,p,v,$('#comparewith')?.value);return true}
  const source=w.teams[v],terms20=source?modWorldPrices.position(w,source,p):null;
  const lastJob=!source&&p.prior20,exit={
   replacement:'Zijn vorige club koos voor een andere speler.',surplus:'Zijn vorige club zag te weinig ruimte voor hem.',
   perspective:'Hij zocht een ander sportief perspectief.',wait:'Hij hield zijn opties open bij een verlengingsvoorstel.',
   terms:'Er kwam geen haalbare verlenging.',notNeeded:'Zijn vorige club gaf voorrang aan andere spelers.',
   noDeal:'Zijn contract liep af zonder nieuw akkoord.',refusedRole:'Hij wilde onder die omstandigheden niet verder.',
   releasedUser:'De overeenkomst liep af.',funds:'De club kon de verlenging niet betalen.',
   insolvent:'Zijn werkgever ging failliet.'
  }[lastJob?.exit42];
  const background=lastJob?(lastJob.year?'Vrij sinds het einde van seizoen '+lastJob.year:'Vrij bij de start van je carrière')+
   ' · laatste club '+name(lastJob.club)+'.'+(exit?' '+exit:''):!source&&p.school29&&!p.school29[4]?'Hij zoekt zijn eerste profcontract.':'';
  const motive=modWorldMarket.agreement14(w,p)?'':terms20?.listed?(p.available20===w.year?'De club zoekt een koper vóór zijn contract afloopt.':p.mood17?.state===3?'Hij heeft om een vertrek gevraagd.':'Zijn club luistert naar biedingen.'):background;
  const tryout=(!modWorldMarket.agreement14(w,p)?preEntry42(v,p):'')+bid29(p)+modUiTransferTerms.bidClause42(w,source,me(),p)+(motive?quiet(motive):'')+(me().roster.length>=5?btn('trial:'+v+':'+id,'Vergelijk proefschot ›','wide'):quiet('Vanaf vijf spelers kun je proefschoten met je eigen selectie vergelijken.'));
  if(p.loan){modal(p.name,tryout+playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null)+'<p>Verhuurd door '+esc(name(p.loan.owner))+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):' tot het einde van het seizoen')+'.</p>');playerComparator(p,me().roster,w);return true}
  const onList=(w.watchlist||[]).some(e=>e.id===id);
  const watch=btn('watch:'+v+':'+id,onList?'Ontvolgen':'Volg speler');
  const running=w.offers.find(o=>o.id===id);
  const signed=modWorldMarket.agreement14(w,p);
  const status=signed?'De overstap ligt al vast.':banned(me(),w.year)?'Er geldt een transferverbod. Je kunt deze speler wel volgen.':w.finished?'Het seizoen is afgelopen.':
   running?'Er loopt een bod op deze speler tot en met '+dateLabel(w,running.expires)+'.':!modWorldMarket.canBuy14(w,v)?nextWindow14():
   availablePlaces(w,me())<=0?'Alle selectieplaatsen zijn bezet.':
   v!=='free'&&!modWorldDeals.sellerOpen11(w,w.teams[v],p,me())?'De verkoper wil of kan deze speler momenteel niet missen.':'';
  if(status){
   modal(p.name,quiet(status)+(!w.finished&&!windowOpen(w,v)?btn('freeMarket14','Bekijk vrije spelers','tiny'):'')+tryout+
    playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null)+watch+(running?btn('openbids:sent','Naar het bod'):''));
   playerComparator(p,me().roster,w);return true;
  }
  const optional=v==='free'||p.contract===1?null:loanTerms(w,v,id);
  const terms=optional||(v==='free'?null:loanTerms(w,v,id,1,false));
  modal(p.name,tryout+'<div class="head17">'+(v==='free'?'Vrije speler':esc(name(v))+' · '+'waarde '+cash(value(modWorldRecruitment.report9(w,me(),p))))+'<button type="button" class="tiny" id="skip17">Naar contract ↓</button></div>'+playerDetails(p,w,tab==='Scout'&&page15==='Zoeken'?scout20.attr:null)+(terms?(p.contract===1?'':'<h3>Huren tot de seizoensafsluiting</h3>')+modUiTransferTerms.loanChoice42(w,p,false,optional,true)+loanControls+modUiTransferTerms.inputs27()+btn('borrow:'+v+':'+id,'Huurovereenkomst sluiten'):'')+(v==='free'?'<h3>Transfervrij contract</h3>':'<h3>Definitieve transfer</h3>'+futureOffer14(v))+(v==='free'?'<input id="amount" step="1000" inputmode="numeric" type="hidden" value="0"><p>Spelers zonder club kun je het hele seizoen vastleggen. Je betaalt loon en eventueel tekengeld.</p>':'<p>'+esc(position(w,w.teams[v],p).listed?'Deze club zoekt een koper.':position(w,w.teams[v],p).talent?'Groot talent. De club kan ver boven de marktwaarde vragen.':'De marktwaarde is een indicatie.')+'</p>'+label('Bod (€)','<input type="number" id="amount" step="1000" inputmode="numeric" min="0" value="'+feeEstimate(modWorldRecruitment.report9(w,me(),p),v)*1000+'">')+label('Doorverkoop aan de vorige club',clauseOptions)+'<small>Een percentage kan de vraagprijs verlagen. Bij de volgende verkoop deel je de winst boven je aankoopsom.</small>')+contractControls+modUiTransferTerms.terms17(w,p,v)+(w.day>=164?'<small>Hij sluit direct aan. De looptijd telt vanaf de volgende voorbereiding.</small>':'')+'<p id="costpreview"></p>'+bidDates14()+btn('makebid:'+v+':'+id,'Bod uitbrengen','primary')+watch);
  showCost(d,w,v,p);$('#skip17').onclick=()=>$('#deallength').scrollIntoView({block:'start'});playerComparator(p,me().roster,w);return true}
 else if(k==='counterincoming'){if(!w.incoming)return true;modal('Tegenprijs voor '+w.incoming.name,futureOffer14(w.club,true)+label('Jouw prijs (€)','<input id="askprice" step="1000" inputmode="numeric" type="number" value="'+(w.saleListings?.[w.incoming.id]?.ask>w.incoming.price?w.saleListings[w.incoming.id].ask:w.incoming.price+1)*1000+'">')+'<p>De koper kan akkoord gaan of zich terugtrekken.</p>'+btn('askincoming','Tegenprijs versturen','primary'));return true}
 else if(k==='askincoming'){if(!counterInterest(w,Math.round(Number($('#askprice').value)/1000))){toast('Kies een hoger bedrag vóór de deadline');return true}d.close();toast(w.news[0]?.msg||'Tegenvoorstel verwerkt')}
 else if(k==='acceptincoming'){const received=w.incoming;if(!acceptInterest(w,Number($('#resale')?.value||0))){toast('De koper of speler is niet meer beschikbaar');return true}
  toast(received.name+' · '+(modWorldMarket.deferred14(w,w.club)?'Vertrek vastgelegd':'Verkocht aan '+name(received.buyer)))}
 else if(k==='declineincoming'){if(w.incoming){modWorldIncoming.decline42(w);note(w,'Bod afgewezen · '+w.incoming.name)}w.incoming=null;modWorldIncoming.reviewInterest(w)}
 else if(k==='watch'){w.watchlist??=[];const z=talent29.sourceOf(w,id);if(w.watchlist.some(x=>x.id===id))w.watchlist=w.watchlist.filter(x=>x.id!==id);else if(z.p&&z.t!==me())w.watchlist.push({...talent29.longWatch(w,me(),z.p,z.t),aug16:!!w.aug16});d.close()}
 else if(k==='loanout'){
  const p=me().roster.find(x=>x.id===v);if(!p||modWorldMarket.agreement14(w,p))return true;
  if(w.finished||!windowOpen(w)){modal('Verhuur · '+p.name,quiet(nextWindow14())+btn('close','Sluiten'));return true}
  modal('Verhuur · '+p.name,marketClock14()+loanControls+modUiTransferTerms.loanChoice42(w,p,true)+
   label('Geïnteresseerde clubs','<select id="loanclub"></select>')+modUiTransferTerms.inputs27()+btn('confirmloanout:'+v,'Verhuur bevestigen','primary')+foreignLoanButton44(me(),p));
  const update=()=>{
   const clubs=loanDestinations(w,v,+$('#loanshare').value,$('#saleoption').value!=='no');
   const select=$('#loanclub'),previous=select.value;
   select.innerHTML=options(clubs.map(x=>[x.t.id,x.t.name+' · verwachte plaats '+x.place]),previous);
   const deal=clubs.find(x=>x.t.id===select.value)||clubs[0];modUiTransferTerms.bind27(w,me(),deal?.t,p,deal?.share,$('#saleoption').value!=='no',1,d.querySelector('[data-act^="confirmloanout"]'),false,deal);
   if(!deal)$('#loanpreview').textContent='Geen passende huurclub beschikbaar.';
  };
  $('#loanshare').onchange=$('#saleoption').onchange=$('#loanclub').onchange=update;update();
  d.querySelector('label').firstChild.textContent='Aandeel weekloon voor de huurclub';return true;
 }
 else if(k==='confirmloanout'){
  const dest=$('#loanclub').value,p=me().roster.find(x=>x.id===v);
  if(!p||!lend(w,v,dest,+$('#loanshare').value,$('#saleoption').value!=='no',modUiTransferTerms.read27())){toast('De huurvoorwaarden zijn gewijzigd');return true}
  note(w,p.name+' verhuurd aan '+name(dest)+(p.loan.end42?' · terug op '+dateLabel(w,p.loan.end42):' tot einde seizoen'));d.close();
 }
 else if(k==='borrow'){if(!confirmLoan42(w,v,id))return true;if(!borrow(w,v,id,+$('#loanshare').value,$('#buyoption').value!=='no',modUiTransferTerms.read27())){
   const terms=loanTerms(w,v,id,+$('#loanshare').value,$('#buyoption').value!=='no');
   toast(terms?modWorldLoans.loanPermit11(w,me(),w.teams[v].roster.find(x=>x.id===id),terms).reason||'Geen akkoord over de huur.':'De huurvoorwaarden zijn gewijzigd.');return true
  }const hired=me().roster.at(-1);note(w,'Gehuurd · '+hired.name+' van '+name(v)+(hired.loan.end42?' · terug op '+dateLabel(w,hired.loan.end42):''));d.close()}
 else if(k==='buyloan'){if(!buyLoan(w,v)){toast(modWorldLoans.optionPermit14(w,me(),me().roster.find(x=>x.id===v)).reason||'Koopoptie nu niet beschikbaar');return true}note(w,'Koopoptie gelicht · '+me().roster.find(p=>p.id===v).name);d.close()}
 else if(k==='makebid'){
  if(!confirmOffer42(w,(w.teams[v]?.roster||w.free).find(p=>p.id===id),v,+$('#amount').value/1000,+$('#deallength').value,+$('#role17').value,+$('#weekly17').value/1000,modUiTransferTerms.flags20()))return true;
  if(!offer(w,v,id,Number($('#amount').value)/1000,+$('#deallength').value,v==='free'?0:Number(d.querySelector('#resale')?.value||0),+$('#role17').value,+$('#weekly17').value/1000,{...modUiTransferTerms.flags20(),...modUiTransferTerms.request14(d)})){
   toast(!modWorldMarket.canBuy14(w,v)?nextWindow14():'Controleer het budget, de selectieruimte en lopende biedingen.');return true
  }
  d.close();
  const o=w.offers.find(o=>o.id===id);
  if(o.due===w.day){
   modWorldMarket.settleOffers(w);
   feedback29(o);
   go15('Transfers',o.state==='counter'?'Tegenbod':'Verstuurd')
  }else toast('Bod verstuurd · geldig t/m '+dateLabel(w,o.expires));
 }
 // A live counter from the agent may be answered with an entirely new
 // personal package. Interclub terms and the original deadline stand.
 else if(k==='package34'||k==='sendpackage34'){
  const o=w.offers.find(x=>x.id===v&&x.state==='counter'&&x.personal17&&w.day<=x.expires);
  const p=o&&(w.teams[o.owner]?.roster||w.free).find(p=>p.id===v);
  if(!p||w.unemployed20||p.loan||w.finished||modWorldMarket.agreement14(w,p)){
   toast('Het tegenvoorstel is niet meer beschikbaar.');return true;
  }
  if(k==='sendpackage34'){
   const deal={flags:modUiTransferTerms.flags20(),years:+$('#deallength').value,role:+$('#role17').value};
   if(!confirmOffer42(w,p,o.owner,o.ask,deal.years,deal.role,+$('#weekly17').value/1000,deal.flags))return true;
   if(!modWorldMarket.improve29(w,v,$('#weekly17').valueAsNumber,deal)){
    toast('Controleer de gemaakte afspraken, je budget en de termijn.');return true;
   }
   d.close();feedback29(o);await saveWorld(w);render();return true;
  }
  modal('Tegenvoorstel · '+p.name,
   quiet('Zijn zaakwaarnemer vraagt '+cash(o.personal17)+'/wk. De clubs houden de transfersom op '+cash(o.ask)+'. Reageer uiterlijk op '+dateLabel(w,o.expires)+'.')+
   contractControls+modUiTransferTerms.terms17(w,p,o.owner)+'<p id="costpreview"></p>'+btn('sendpackage34:'+p.id,'Wijziging bevestigen','primary wide'));
  const term=$('#deallength');
  for(const field of d.querySelectorAll('[data-clause20]')){
   const key=field.dataset.clause20;
   if(['split','extra','dependent'].includes(key)){
    field.checked=!!o.flags?.[key];field.closest('label').classList.add('locked34');
    if(key==='extra'){
     const price=d.querySelector('#sellerBonus42');
     price.readOnly=true;
     if(Number.isSafeInteger(o.flags?.extra))price.value=o.flags.extra*1000;
    }
   }
  }
  const update=modUiTransferTerms.listen17(d,w,p,o.owner,term,(q,weekly,reason)=>{
   const check=modWorldMarket.permitBid11(w,me(),o.ask,q.fee,weekly,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0);
   $('#contractPlan42').innerHTML=modUiTransferTerms.counterPlan42(w,me(),o,{...q,weekly});
   $('#costpreview').textContent=check.ok?'Transfersom en tekengeld · '+cash(o.ask+q.fee)+' · volledig loonjaar '+cash(weekly*52)+'. De speler weegt eventuele andere biedingen opnieuw af.':check.reason;
   d.querySelector('[data-act^="sendpackage34:"]').disabled=!!reason||!check.ok;
  });
  if(!modWorldPlayerDialogue.find(w,me(),p,o.owner)){
   const old=modWorldDeals.negotiate20(w,me(),p,modWorldDeals.proposal(w,me(),p,w.teams[o.owner],o.years,o.role17),{...o.flags,sign28:o.signing});
   modUiPlayerDialogue.fill(d,modWorldPlayerDialogue.snapshot(old,o.personal17),term);
   update(false);
  }
  return true;
 }
 else if(k==='payreply29'){
  const o=w.offers.find(x=>x.id===v&&x.state==='counter'&&x.personal17);
  if(!o)return true;
  modal('Tegenvoorstel aan '+o.name,'<p>Jouw aanbod '+cash(o.week17)+' per week. Zijn zaakwaarnemer vraagt '+cash(o.personal17)+'. De andere voorwaarden blijven gelijk.</p>'+
    label('Nieuw weekloon (€)','<input id="pay29" type="number" step="1" inputmode="numeric" min="'+(Math.round(o.week17*1000)+1)+'" value="'+Math.round(o.personal17*1000)+'">')+
    '<div id="contractPlan42"></div><p role="status" id="cost29"></p>'+btn('sendpay29:'+v,'Voorstel laten beoordelen','primary'));
  const input=$('#pay29');input.oninput=()=>{
   const pay=input.valueAsNumber,ok=Number.isSafeInteger(pay)&&pay>Math.round(o.week17*1000)&&pay<=100000000;
   const check=ok&&modWorldMarket.permitBid11(w,me(),o.ask,o.signing,pay/1000,o.flags?.dependent,false,o.flags?.split?Math.floor(o.ask/2):0);
   $('#contractPlan42').innerHTML=ok?modUiTransferTerms.counterPlan42(w,me(),o,{weekly:pay/1000}):'';
   $('#cost29').textContent=!ok?'Bied meer dan je vorige weekloon in hele euro’s.':!check.ok?check.reason:
     cash(52*pay/1000)+' per volledig seizoen. De speler kan dit laatste voorstel afwijzen.';
   d.querySelector('[data-act^="sendpay29:"]').disabled=!check?.ok;
  };input.oninput();return true
 }
 else if(k==='sendpay29'){
  const o=w.offers.find(x=>x.id===v);
  if(o&&!confirmReply42(w,o,o.ask,+$('#pay29').value/1000))return true;
  if(!o||!modWorldMarket.improve29(w,v,$('#pay29').valueAsNumber)){toast('Controleer je loonruimte en de reactietermijn.');return true}
  d.close();toast(o.reason17||o.wait20||(o.future14?'Overstap vastgelegd':me().roster.some(x=>x.id===v)?'Contract getekend':'Voorstel beoordeeld'))
 }
 else if(k==='revise'){const o=w.offers[+v];if(!o||o.state!=='counter')return true;modal('Laatste tegenvoorstel',futureOffer14(o.owner)+'<p>Jouw bod '+cash(o.bid)+' · vraagprijs '+cash(o.ask)+'</p>'+label('Nieuw bod (€)','<input type="number" id="revised" step="1000" inputmode="numeric" value="'+Math.round((o.ask+o.bid)/2)*1000+'">')+'<div id="contractPlan42"></div>'+btn('finalbid:'+o.id,'Laatste bod versturen','primary'));
  const input=$('#revised');
  input.oninput=()=>{$('#contractPlan42').innerHTML=modUiTransferTerms.counterPlan42(w,me(),o,{price:input.valueAsNumber/1000})};
  input.oninput();return true}
 else if(k==='finalbid'){const counter=w.offers.find(x=>x.id===v);if(counter&&!confirmReply42(w,counter,+$('#revised').value/1000))return true;if(!revisedBid(w,v,Math.round(Number($('#revised').value)/1000))){toast('Kies een bedrag tussen je vorige bod en de vraagprijs, binnen je budget en de deadline');return true}d.close();const offer29=w.offers.find(o=>o.id===v);if(offer29.due===w.day)modWorldMarket.settleOffers(w);feedback29(offer29)}
 else if(k==='accept'){const o=w.offers[+v];if(o&&!confirmReply42(w,o))return true;if(!o||!acceptCounter(w,o.id)){toast(o?.reason17||'Controleer de deadline, selectieruimte en clubkas');if(o?.state!=='done')return true}else feedback29(o)}
 else if(k==='cancel'){if(w.offers[+v])modWorldMarket.logBid(w,w.offers[+v],'Ingetrokken');w.offers.splice(+v,1)}
 else return false;
 const changed29=['accept','cancel','acceptincoming','declineincoming','askincoming','makebid','finalbid'].includes(k);
 if(changed29)submitting29=true;
 try{await saveWorld(w);render();return true}finally{if(changed29)submitting29=false}
}

return {careerAction,getW,openCareer,resumeWorldMatch};
})();
