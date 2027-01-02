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
const norm=talent29.searchKey49;
const label=(k,v)=>'<span><small>'+esc(k)+'</small><b>'+esc(v??'–')+'</b></span>';
const facts=(...pairs)=>'<span class="sqFacts">'+pairs.map(([k,v])=>label(k,v)).join('')+'</span>';
const note=(s,cls='')=>s?'<small class="sqNote '+cls+'">'+esc(s)+'</small>':'';
const fold=(title,body)=>'<details class="fold12"><summary>'+esc(title)+'</summary>'+body+'</details>';
const line=(k,v)=>'<div class="line12"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>';
const meter=(n,target=null)=>'<span aria-hidden="true" class="sqMeter"><i style="width:'+Math.min(100,Math.max(0,n||0))+'%"></i>'+(target==null?'':'<em style="left:'+target+'%"></em>')+'</span>';
const person=(p,k,t)=>t.roster.find(a=>a.id===p.rel21?.[k])?.name;
const nation=p=>modDataNations.byCode[p.nat]?.n||p.nat;
const own=(w,t)=>!w.custom&&!w.unemployed20&&t.id===w.club&&t.boss20?.id==='me';
const playing=(w,p,t,year=w.year)=>modWorldCareer.usage14.report49(w,p,year,t?.id??null);
const appointment=['Geen vaste rang','Aanvoerder','Viceaanvoerder','Derde aanvoerder'];
const request=p=>room.issues[p.rel21?.ask]||p.mood17?.request||'';
const when=(w,year,day)=>'S'+year+' · '+modWorldCareer.dateLabel({...w,year},day);
const flagText=p=>flag(p.nat)+' '+esc(nation(p));
const outgoing14=(w,p)=>w.forward14?.length||w.summer42?.length?modWorldMarket.agreement14(w,p):null;
const leaves14=(w,d)=>d.summer42?modUiPlayerProfile.moveText42(w,d):'Vertrekt op '+modWorldCareer.dateLabel(w,d.start)+' naar '+w.teams[d.to].name;
const employer49=(w,id)=>w.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||w.defunct22?.[id]?.name||'andere club';
function loanTitle(w,p){
 const next=outgoing14(w,p),listing=w.saleListings?.[p.id];
 if(next)return leaves14(w,next);
 if(p.loan)return 'Gehuurd van '+employer49(w,p.loan.owner)+(p.loan.end42?' · terug op '+modUiTransferTerms.returnDate42(w,p):'');
 if(listing)return (listing.target49?'Alleen bij '+employer49(w,listing.target49)+' voor ':'Te koop voor ')+cash(listing.ask);
 if(p.available20===w.year)return 'Te koop zonder vraagprijs';
 return p.mood17?.request||'Onder contract';
}
// A salary share is part of the agreement between these two clubs.
// Keep its value out of cards seen by an outside observer.
function loanPay(w,p,borrower){
 if(!p.loan||!modWorldDeals.controls42(w,p.loan.owner)&&!modWorldDeals.controls42(w,borrower))return '';
 const pay=wage(p),share=p.loan.share??1;
 const parent=w.teams[p.loan.owner]||modWorldAbroad.employer42(w,p.loan.owner);
 return note('Loon per week · werkgever '+(parent?.name||'onbekend')+' '+cash(pay*(1-share))+
  ' · huurclub '+borrower.name+' '+cash(pay*share)+' ('+fmt(share*100,2)+'%)','loanPay');
}
// Future arrivals are contracts, never current roster cards. Outgoing
// players retain the current role, wage and match availability until then.
function forwardList14(w,t,readOnly=false){
 let summer='';
 if(w.summer42?.length){
  const deals=modWorldMarket.summers42(w,t);
  const items=[...deals.incoming,...deals.outgoing.filter(d=>!modUiPlayerProfile.waiting45(w,d))].map(d=>{
   const coming=d.to===t.id,other=coming?d.from:d.to,waiting=coming&&modUiPlayerProfile.waiting45(w,d);
   const body=label((waiting?'Vorige club failliet · ':coming?'Van ':'Naar ')+(w.teams[other]||modWorldAbroad.employer42(w,other))?.name,d.name)+
    note(coming&&!readOnly?cash(d.weekly)+'/wk · '+d.years+' jaar':'Geen transfersom')+
    (coming&&!readOnly?modUiPlayerDialogue.pendingPact49(w,t,d):'');
   return readOnly?'<div class="sqLog">'+body+'</div>':btn(coming?'bid:'+(waiting?'free':other)+':'+d.id:'player:'+t.roster.findIndex(p=>p.id===d.id)+':Contracten',body);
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
    note((roles[d.role]||'')+' · '+d.years+(d.years===1?' seizoen':' seizoenen'))+
    modUiPlayerDialogue.pendingPact49(w,t,d):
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
function perf(w,t,p,scope,year=w.year){
 const records=(p.life20?.detail21||[]).filter(r=>r[0]===year&&(!t||r[1]===t.id)&&(!scope||r[2]===scope)&&!r[2].startsWith('intl/'));
 const total=i=>sum(records.map(r=>r[i]||0)),n=total(3);
 const marked=records.filter(r=>r[19]>0&&r[3]>(r[24]||0)),graded=sum(marked.map(r=>r[3]-(r[24]||0)));
 return {games:n,graded,starts:total(4),minutes:total(5)/10,goals:n?total(6):null,assists:n&&records.every(r=>Number.isFinite(r[7]))?total(7):null,grade:graded?sum(marked.map(r=>r[19]))/graded/10:null};
}
function absence(w,t,p,a){
 if(!a.cleared)return a.kind||'Blessure';
 if(p.suspended20>w.day)return 'Geschorst t/m '+modWorldCareer.dateLabel(w,p.suspended20-1);
 if(modWorldInternationalDuty.awayOnDuty(w,p))return 'Interlandreis';
 if(!modWorldEmergency.playable(w,t,p))return 'Niet speelgerechtigd';
 return '';
}
function data(w,t){
 const kit=numbers(t),available=t.roster.filter(p=>modWorldEmergency.playable(w,t,p));
 if(available.length>=5&&(t.id!==w.club||w.unemployed20))modWorldTraining.health21.arrange(w,t,available);
 return t.roster.map((p,i)=>{
  const forward=outgoing14(w,p),at=available.indexOf(p),base=at>=0&&at<5,bench=at>=5;
  const a=modWorldTraining.health21.advice(w,t,p),missing=absence(w,t,p,a);
  const rel=room.summary(w,t,p),usage=playing(w,p,t),e=effective12(p),ev=perf(w,t,p),ask=request(p);
  const future=modWorldDeals.potential12(w,t,p),cost=wage(p)*(p.loan?.share??1),gain=modUiPlayerProfile.gain12(w,p);
  const status=missing||(base?(i<5?'Basis':'Valt in de basis'):'Bank');
  const caution=!missing&&(a.phrase==='Rust'||a.warning||a.rehab);
  const val={Volgorde:i,Rugnummer:kit[p.id],Naam:p.name,Land:nation(p),Leeftijd:p.age,Rating:overall(p),Fitheid:p.fit,Conditie:p.stamina,Ritme:a.rhythm,Inspanning:a.acute,
   Kracht:p.power,Precisie:p.aim,Massa:p.mass,'Kracht nu':e.power,'Precisie nu':e.aim,Bedenktijd:e.time,Potentie:future.estimate,Groei:gain,
   Duels:usage.games,Minuten:usage.minutes,Beschikbaar:usage.available,Basisplaatsen:usage.starts,Invalbeurten:usage.subIn,Aandeel:usage.share,Doelpunten:modUiClubSquad.goals345(p,t.id,w.year,usage.games,ev),Assists:usage.games===ev.games?ev.assists:null,Cijfer:ev.grade,Interlands:p.caps15||0,
   Waarde:value(p),Weekloon:cost,Looptijd:p.loan?1:p.contract,Rol:p.mood17?.role,Tevredenheid:rel.score,Invloed:rel.influence,Leiderschap:room.leadership(p),
   Aandacht:Number(!!ask)*8+Number(!!p.mood17?.promise20)*4+(p.mood17?.state||0)};
  const filters={'Basis nu':base,'Bank nu':bench,'Eerste keuze':i<5,Inzetbaar:!missing,Afwezig:!!missing,Blessure:!a.cleared,Rentree:a.rehab,Rust:caution,
   'Onder 23':p.age<23,Jeugd:!missing&&p.mood17?.role<=1,Interland:modWorldInternationalDuty.awayOnDuty(w,p),'Loopt af':!p.loan&&!forward&&p.contract===1,'Vertrek bevestigd':!!forward,Gehuurd:!!p.loan,
   'Te koop':!!modWorldListings.listing49(w,t,p),Aanvoerders:rel.rank>0,Verzoeken:!!ask,Afspraken:!!p.mood17?.promise20,Onvrede:p.mood17?.state>0||rel.score<46};
  const search=norm([p.name,nation(p),modDataNations.byCode[p.dual49?.also]?.n||'',p.profile,status,rel.contract,rel.plan,rel.actual,rel.captain,forward?leaves14(w,forward):'','#'+kit[p.id]].join(' '));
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
function shirt(n,t,badge=''){
 const pattern=t.founded21?.pattern;
 const accent=pattern==='Banen'?'M12 5h4v31h-4zM19 6h4v30h-4zM26 5h4v31h-4z':
  pattern==='Dwars'?'M10 12h22v4H10zM10 22h22v4H10zM10 32h22v4H10z':
  pattern==='Helften'?'M10 4l4-1q4 3 7 3v30H10z':
  pattern==='Diagonaal'?'M10 7V4l3-1 19 21v8z':'';
 return '<span class="sqShirt" aria-label="Rugnummer '+n+'"><svg viewBox="0 0 42 39" aria-hidden="true"><path d="M14 2Q21 9 28 2L35 4 41 13 34 17 32 14V37H10V14L8 17 1 13 7 4Z"/>'+
  (accent?'<path class="sqTrim49" d="'+accent+'"/>':'')+
  '<path d="M12 3Q21 13 30 3M5 10 10 13M37 10 32 13"/></svg><b>'+n+'</b>'+badge+'</span>';
}
function promise(w,r){
 const a=r.p.mood17?.promise20;
 if(!a)return '';
 const {goal,progress,deadline}=r.rel;
 return '<span class="sqAgreement"><b>'+esc((a.hard===false?'Intentie':'Afspraak')+' · '+(goal||room.label[a.kind]||'Speeltijd'))+'</b>'+note([a.season&&a.day14!=null?'Sinds '+when(w,a.season,a.day14):'',progress,deadline,r.rel.canReview?'Opnieuw bespreekbaar':''].filter(Boolean).join(' · '))+'</span>';
}
// Keep the default cards compact. When the user sorts on another field,
// show the comparison next to each player, using only the visible report.
const visible49={
 Contracten:['Looptijd','Weekloon','Rol'],
 Landen:['Land','Interlands'],Waarde:['Waarde','Weekloon'],Groei:['Groei','Potentie','Minuten'],
 Ratings:['Kracht','Precisie','Massa','Conditie','Kracht nu','Precisie nu','Bedenktijd'],
 Fitheid:['Conditie','Ritme','Inspanning'],Rollen:['Rol','Invloed'],Kleedkamer:['Tevredenheid','Invloed'],
 Prestaties:['Basisplaatsen','Invalbeurten','Minuten','Beschikbaar','Aandeel','Doelpunten','Assists','Cijfer']
};
function comparison49(w,r,mode,key){
 if(['Volgorde','Rugnummer','Naam','Rating'].includes(key)||visible49[mode].includes(key))return '';
 if(!['Spelers','Contracten'].includes(mode)&&['Leeftijd','Fitheid'].includes(key))return '';
 const x=r.val[key];
 let title=key,value=fmt(x),money=false;
 switch(key){
  case 'Waarde':case 'Weekloon':
   if(key==='Weekloon')title='Eigen deel per week';
   money=true;break;
  case 'Looptijd':{
   const back=modUiTransferTerms.returnDate42(w,r.p);
   title=back?'Terug op':r.p.loan?'Gehuurd t/m':'Contract t/m';value=back||contract16(w,x);break;
  }
  case 'Land':value=x;break;
  case 'Rol':title='Contractrol';value=r.rel.contract;break;
  case 'Fitheid':case 'Ritme':value=fmt(x)+'%';break;
  case 'Aandeel':title='Aandeel speeltijd';value=pct(x);break;
  case 'Minuten':case 'Beschikbaar':
   title=key==='Minuten'?'Gespeelde minuten':'Beschikbare minuten';value=modCoreMatchStats.minuteText21(x);break;
  case 'Doelpunten':case 'Assists':case 'Cijfer':
   if(x==null)value=r.usage.games?'Onbekend':'Geen duels';
   else if(key==='Cijfer')value=fmt(x,1);
   break;
  case 'Kracht nu':case 'Precisie nu':case 'Inspanning':value=fmt(x,1);break;
  case 'Bedenktijd':value=modUiPlayerProfile.seconds(x);break;
  case 'Potentie':title='Potentie volgens je staf';break;
  case 'Groei':value=signed(x);break;
  case 'Aandacht':value=r.ask||(r.p.mood17?.promise20?'Afspraak':r.p.mood17?.state?'Onvrede':'Geen verzoek');break;
  case 'Leiderschap':return ''; // The underlying personality trait is private.
 }
 return '<span class="sqDatum49"><span>'+esc(title)+'</span><b>'+(money?modUiShared.cashSum49(x):esc(value))+'</b></span>';
}
function card(w,t,r,mode,key){
 const {p,i,a,missing,status,caution,rel,e,ev,usage:u,future,ask,val:v}=r, id=esc(p.id);
 const compare=comparison49(w,r,mode,key);
 const cap=rel.rank?'<b class="sqCaptain" title="'+esc(rel.captain)+'">'+['','C','VC','3e'][rel.rank]+'</b>':'';
 const name='<b class="sqName49">'+esc(p.name)+(cap?' '+cap:'')+'</b>';
 const kit=shirt(v.Rugnummer,t);
 const alert=missing?a.estimate:caution?a.warning||'Staf adviseert rust':'';
 const issue=note(alert,'sqAlert');
 const grade=modUiShared.rating346(v.Rating);
 const rating='<strong class="'+grade+'" aria-label="Rating '+v.Rating+' van 99"><span class="sqWide49">Rating </span>'+v.Rating+'</strong>';
 const condition=missing?' sqOut':caution?' sqWatch':'';
 if(mode==='Contracten'){
  const ends=r.filters['Loopt af'],date=modUiTransferTerms.returnDate42(w,p);
  const deadline=r.forward?leaves14(w,r.forward):date?'Terug op '+date:contract16(w,v.Looptijd);
  const details=p.loan?'Gehuurd van '+employer49(w,p.loan.owner):
   !r.forward&&(modWorldListings.listing49(w,t,p)||p.mood17?.request)?loanTitle(w,p):'';
  const expiry='<small class="sqUntil49">'+(ends?'Loopt af · ':r.forward||date?'':'T/m ')+esc(deadline)+'</small>';
  const body=kit+'<span>'+name+'<small>'+esc(rel.contract)+' <span class="sqRating49 '+grade+'" aria-label="Rating '+v.Rating+'"><span class="sqWide49">Rating </span>'+v.Rating+'</span></small>'+expiry+'</span>';
  const renewable=!r.forward&&modWorldPlayerDialogue.canDiscuss49(w,p);
  const action=renewable?'<button data-act="renew:'+i+'" class="sqRenew49" aria-label="Verlengen met '+esc(p.name)+'">Verlengen <span aria-hidden="true">›</span></button>':'';
  return '<article class="sqCard sqDeal49'+(ends?' sqDue49':'')+'">'+
   btn('player:'+i+':Beheer','<span class="sqTerm49">'+body+'</span>'+compare+(modWorldDeals.signedToday49(w,t,p)?note('Vandaag getekend'):'')+note(details)+(missing?note(status,'sqAlert'):'')+issue,'sqBody')+
   '<span class="sqPay49"><b><span class="sqWide49">Per week </span>'+cash(v.Weekloon)+'</b>'+action+'</span></article>';
 }
 const ident='<span class="sqWho">'+kit+'<span>'+name+'<small>'+flag(p.nat)+' '+p.age+' jaar · '+esc(p.profile)+'</small></span>'+rating+'</span>';
 const state='<span class="sqState'+condition+'"><b>'+esc(status)+'</b>'+meter(p.fit)+'<span>'+modUiShared.fitness49(p.fit)+(a.cleared?'% fit':'% energie')+'</span></span>';
 let content='',link='',section='';
 switch(mode){
  case 'Landen':
   content='<span class="sqCountry">'+flagText(p)+' · '+modUiShared.quantity(v.Interlands,'interland')+'</span>'+
    (p.dual49?note('Ook '+modDataNations.byCode[p.dual49.also].n+' · '+(v.Interlands?'gebonden aan ':'voorlopig ')+modDataNations.byCode[p.dual49.rep].n):'')+
    (modWorldInternationalDuty.awayOnDuty(w,p)?note('Op reis voor '+modDataNations.byCode[modWorldInternational.nation49(p)].n+' · uiterlijk t/m '+modWorldCareer.dateLabel(w,w.nationalCamp.end)):'')+
    note('Geboren op '+modWorldBirthdays.birthLabel(w,p));break;
  case 'Ratings':
   content=facts(['Kracht',p.power],['Precisie',p.aim],['Massa',p.mass],['Conditie',p.stamina])+note('Nu '+overall(e)+' · kracht '+fmt(e.power,1)+' · precisie '+fmt(e.aim,1))+note('Bereik '+modCorePhysics.freeRange(e.speed)+'% · '+modUiPlayerProfile.directions(p)+' richtingen · +'+modUiPlayerProfile.seconds(e.time));
   break;
  case 'Fitheid':
   section='Fitheid';
   content=facts(['Conditie',p.stamina],['Ritme',fmt(a.rhythm)+'%'],['Inspanning',fmt(a.acute,1)])+note(a.cleared?a.phrase+' · '+a.text:'Medisch niet vrijgegeven');break;
  case 'Groei':
   section='Groei';
   content=facts(['Groei',signed(v.Groei)],['Potentie',v.Potentie],['Speeltijd',modCoreMatchStats.minuteText21(u.minutes)+'′'])+note('Vertrouwen in de raming · '+future.confidence+'%');break;
  case 'Waarde':
   section='Beheer';content=facts(['Waarde',cash(v.Waarde)],['Weeklast',cash(v.Weekloon)])+note(loanTitle(w,p))+loanPay(w,p,t);break;
  case 'Prestaties':
   section='Speeltijd';
   content=facts(['Basis',u.starts],['Inval',u.subIn],['Minuten',modCoreMatchStats.minuteText21(u.minutes)],['Beschikbaar',modCoreMatchStats.minuteText21(u.available)],['Aandeel',pct(u.share)])+
    note([v.Doelpunten==null?'Goals –':modUiShared.quantity(v.Doelpunten,'goal'),v.Assists==null?'Assists –':modUiShared.quantity(v.Assists,'assist'),'Cijfer '+fmt(ev.grade,2)].join(' · '));break;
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
 if(r.forward&&['Kleedkamer','Rollen'].includes(mode))content+=note(leaves14(w,r.forward));
 return '<article class="sqCard">'+btn('player:'+i+(section?':'+section:''),ident+state+compare+issue+content,'sqBody')+link+'</article>';
}
// Today's match group and the players likely to qualify on the registration
// date can differ. The office of a separate owner has its own planning card.
function registration49(w,t){
 if(!own(w,t)||w.finished||w.day>17||w.registered42===w.year||t.insolvent22||t.founded21?.wait42===w.year)return null;
 const {low,high,missing,issues}=modWorldCareer.entryOutlook49(w,t);
 const count=low===high?low:low+'–'+high;
 const needs=[];
 if(high<5)needs.push('Regel nog minstens '+modUiShared.quantity(5-high,'speler')+'.');
 else if(low<5)needs.push('Controleer het blessureherstel.');
 if(missing.length){
  const names={stand:'stadion',training:'trainingsveld',medical:'medische zorg'};
  needs.push('Nog nodig · '+missing.map(k=>names[k]).join(', ')+'.');
 }
 const body=note(modWorldCareer.dateLabel(w,17)+' · '+count+' inzetbaar verwacht, minimaal 5. '+
  'De bond controleert automatisch je selectie en voorzieningen. '+(needs.join(' ')||'Geen actie nodig.'),issues?'sqAlert':'');
 return {issues,text:'<details class="sqEntry49"'+(issues?' open':'')+'><summary>Inschrijving</summary>'+body+'</details>'};
}
function quick(w,t,rows,mode){
 const n=rows.length,k=rows.filter(r=>!r.missing).length,bench=Math.max(0,k-5);
 const count=key=>rows.filter(r=>r.filters[key]).length;
 const group=(...links)=>'<div class="sqLinks">'+links.join('')+'</div>';
 
 const heads=()=>rows.filter(r=>r.rel.rank).sort((a,b)=>a.rel.rank-b.rel.rank).map(r=>btn('player:'+r.i+':Groep',label(r.rel.captain,r.p.name))).join('');

 const shortage=k<5?(k===4?'Er ontbreekt één speler voor een volledig vijftal.':'Er ontbreken '+(5-k)+' spelers voor een volledig vijftal.'):bench<2?'Vandaag kun je maximaal '+bench+' keer wisselen.':bench===2?'Bij één uitvaller valt een wisseloptie weg.':'';
 if(mode==='Spelers'){
  const plan=own(w,t)&&n>=5?group(k>=5?btn('suggest14','Basisadvies','primary'):'',btn('lineups','Opstellingen'),btn('tactics','Formatie')):'';
  const lineup=plan?'<details class="sqChoose49"><summary>Opstelling</summary>'+
   note(Math.min(5,k)+' in de basis · '+bench+' op de bank · '+(n-k)+' afwezig')+plan+'</details>':'';
  const train=own(w,t)&&n?btn('training49',w.training?'Trainingsschema · '+esc(w.training.name):'Extra training','trainLink49'):'';
  const entry=registration49(w,t);
  return '<div class="sqActions345">'+lineup+train+(entry?.text||'')+'</div>'+note(shortage,'sqAlert')+
   (k<5?group(n>k?btn('go15:Selectie:Fitheid','Fitheid bekijken'):'',btn('go15:Selectie:Planning','Bekijk de planning','primary'),btn('go15:Transfers:Markt','Spelers zoeken')):plan&&!entry?.issues?'':btn('go15:Selectie:Planning','Bekijk de planning'));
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
  return facts(['Nu per week',cash(b.weekly)],['Dit seizoen',cash(b.payroll)],['Loopt af',count('Loopt af')]);
 }
 if(mode==='Waarde')return facts(['Marktwaarde',cash(sum(rows.map(r=>r.p.loan?0:r.val.Waarde)))],['Te koop',count('Te koop')])+note('Waarde van eigen spelers in de huidige groep, exclusief huur en verhuur.');
 if(mode==='Groei')return facts(['Onder 23',count('Onder 23')],['Jeugd inzetbaar',count('Jeugd')])+note('Groei is de verandering in rating dit seizoen. Potentie is de huidige schatting van je staf. Een speler kan hoger of lager eindigen.');
 if(mode==='Prestaties')return '<div class="perfSeason49"><b>Seizoen '+w.year+'</b><span>Officiële duels · '+esc(t.name)+'</span></div>';
 if(mode==='Landen')return facts(['Landen',new Set(rows.map(r=>r.p.nat)).size],['Op interland',count('Interland')],['Gehuurd',count('Gehuurd')]);
 const avg=arr=>arr.length?fmt(sum(arr)/arr.length,1):'–';
 const eligible=rows.filter(r=>!r.missing).map(r=>r.p);
 const by=(f,g)=>eligible.slice().sort((a,b)=>f(b)-f(a)||g(b)-g(a)).slice(0,5);
 const fit=p=>p.fit,highest=by(overall,fit),best=highest.map(overall);
 const compare=(title,players)=>'<div class="five49"><b>'+title+'</b><span>'+modUiPlayerProfile.fieldLine49(players)+'</span><small>'+players.map(p=>esc(p.name)).join(' · ')+'</small></div>';
 const choices=k<5?note(shortage,'sqAlert'):
  '<details class="sqExpand"><summary>Basis, fitste vijf of hoogste rating?</summary>'+
  compare('Huidige basis',rows.filter(r=>r.filters['Basis nu']).map(r=>r.p))+
  compare('Fitste vijf',by(fit,overall))+compare('Hoogste rating bij volledige fitheid',highest)+
  '<p>Alleen inzetbare spelers. Bij gelijke waarden geeft de andere eigenschap de doorslag. Dit vergelijkt de standaardbasis zonder je opstelling te veranderen. Een keuze voor één duel zie je in de wedstrijdvoorbereiding.</p></details>';
 return facts(['Gem. rating',avg(rows.map(r=>r.val.Rating))],['Beste vijf inzetbaar',best.length===5?avg(best):'–'],['Gem. leeftijd',avg(rows.map(r=>r.p.age))])+
  note('Rating is het afgeronde gemiddelde van de vier kwaliteiten bij volledige fitheid (1–99). Nu houdt rekening met fitheid. Bereik is de afstand zonder botsingen als percentage van de veldlengte.')+choices+
  '<details class="sqExpand"><summary>Wat merk ik op het veld?</summary>'+
  '<p>Met kracht schiet je verder. Precisie geeft je meer richtingen om uit te kiezen. Een zware schijf is lastiger te verplaatsen. Conditie helpt om langer op niveau te blijven.</p>'+
  '<p>Bij elke speler zie je eerst zijn kwaliteiten als hij volledig fit is. Daaronder zie je wat hij op dit moment kan. De seconden geven zijn bijdrage aan de bedenktijd van het vijftal aan. Die hangt af van precisie, spelinzicht en fitheid. Een gemiddelde verbergt specialisten. Kijk voor een verre kaats naar bereik en voor een kleine opening naar het aantal richtingen.</p></details>';
}
function tally(rows,s,selected,mode){
 const opts=[s.filter,s.profile,s.role,s.sort===defaults[mode]&&s.asc===increasing(s.sort)?'':s.sort+(s.asc?' ↑':' ↓')].filter(Boolean);
 if(mode==='Prestaties'&&!s.cards&&columns49.some(([key])=>s.sort===key)&&!s.filter&&!s.profile&&!s.role&&!s.q)return '';
 return s.q||opts.length?[selected.length+' van '+rows.length,...opts].join(' · '):'';
}
// The same season, club and selection feed both views. Do not mix in
// international minutes or award a zero mark to an ungraded appearance.
const columns49=[['Naam','Speler'],['Duels','Duels'],['Minuten','Min.'],['Doelpunten','Goals'],['Cijfer','Gem.']];
function performance49(rows,s){
 const headers=columns49.map(([key,label])=>{
  const order=s.sort===key?s.asc?'ascending':'descending':'none';
  const desc=key==='Cijfer'?'Gemiddeld wedstrijdcijfer':key;
  return '<th scope="col" aria-sort="'+order+'"><button type="button" data-perf49="'+key+'" aria-label="Sorteer op '+desc+'">'+label+'</button></th>';
 }).join('');
 const body=rows.map(({i,p,ev,usage:u,val})=>{
  const mark=ev.grade==null?'–':ev.grade.toFixed(2).replace('.',',');
  const games=u.games,goals=val.Doelpunten;
  return '<tr><th scope="row">'+btn('player:'+i+':Speeltijd',esc(p.name))+'</th>'+
   '<td data-stat="Duels">'+fmt(games)+'</td><td data-stat="Minuten">'+esc(modCoreMatchStats.minuteText21(u.minutes))+'</td>'+
   '<td data-stat="Goals">'+fmt(goals)+'</td><td data-stat="Gemiddeld" aria-label="'+esc(ev.graded?mark+' uit '+ev.graded+' beoordelingen':'Geen cijfer')+'">'+
   (ev.graded?'<b>'+mark+'</b>':'–')+'</td></tr>';
 }).join('');
 return '<table class="perf49" aria-label="Officiële clubduels dit seizoen"><thead><tr>'+headers+'</tr></thead><tbody>'+body+'</tbody></table>'+
  '<details class="sqExpand"><summary>Hoe lees ik deze cijfers?</summary><p>Min. staat voor gespeelde minuten en Gem. voor het gemiddelde wedstrijdcijfer. Alleen duels met een cijfer tellen mee voor dat gemiddelde. Daarvoor moet je minstens 30 minuten spelen. Een streepje betekent dat het cijfer of het volledige aantal ontbreekt.</p><p>Tik op een kolom om te sorteren. Open een speler voor zijn volledige loopbaan.</p></details>';
}
// The phone can enlarge individual font sizes without changing the viewport
// or the root em. Observe the actual labels, including after a filter change.
function fitPerformances49(root){
 const grid=root.querySelector('.sqGrid');
 function fit(){
  const table=grid.querySelector('.perf49');
  if(!table)return;
  const cell=table.querySelector('tbody td'),label=table.querySelector('thead button');
  const units=table.clientWidth/Math.max(parseFloat(getComputedStyle(cell).fontSize),parseFloat(getComputedStyle(label).fontSize));
  table.classList.toggle('stacked49',units<21);
  table.classList.toggle('pairs49',units<14);
 }
 if(window.ResizeObserver){
  const observer=new ResizeObserver(()=>{
   if(!root.isConnected)return observer.disconnect();
   fit();
  });
  observer.observe(grid);
 }
 fit();
 return fit;
}
function list49(w,t,mode,s,selected,empty){
 if(!selected.length)return note(empty);
 return mode==='Prestaties'&&!s.cards?performance49(selected,s):selected.map(r=>card(w,t,r,mode,s.sort)).join('');
}
function view(w,mode){
 const t=w.teams[w.club],rows=data(w,t),s=settings(w,mode);
 pending={w,t,rows};
 const all=rows.length;
 const pick=(key,caption,items)=>'<label>'+esc(caption)+'<select data-sq="'+key+'">'+options(items,s[key])+'</select></label>';
 const keys=(keys,first)=>[...(first?[['',first]]:[]),...keys.map(k=>[k,k])];
 const choices=k=>[...new Set(rows.map(k))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'nl'));
 const loan=modWorldLoans.outgoingLoans(w);
 const offsite=loan.length&&['Spelers','Contracten','Groei','Waarde'].includes(mode)?'<details class="sqExpand"><summary>Verhuurd · '+loan.length+'</summary><div class="sqHeads">'+
  loan.map(({p,t:club})=>btn('loanProgress12:'+esc(p.id),label(p.name,club.name)+(mode==='Waarde'?loanPay(w,p,club):note('Eigen weeklast '+cash(wage(p)*(1-(p.loan.share??1))))))).join('')+'</div></details>':'';
 if(mode==='Spelers'){
  const actions='<div class="sqLead">'+quick(w,t,rows,mode)+forwardList14(w,t)+offsite+'</div>';
  for(const r of rows)if(r.forward)r.move=leaves14(w,r.forward);
  return '<section class="sqRoom own345" data-sq-page="Spelers" style="'+modUiPrestige.theme345(t)+'">'+
   modUiClubSquad.html(w,t,null,{rows,actions})+'</section>';
 }
 const selected=sorted(rows,s);
 const controls=all?'<div class="sqTools"><div class="sqSearch"><label>'+modUiClubSquad.icon('search')+'<input type="search" data-sq="q" maxlength="80" aria-label="Zoek op naam, land, profiel, rugnummer of rol" value="'+esc(s.q)+'" placeholder="Naam of #nr"></label><button type="button" class="sqToggle" aria-expanded="'+s.more+'" aria-controls="sqFilterPanel">'+modUiClubSquad.icon('filter')+'Filter & sorteer</button></div>'+
  '<div class="sqExtras" id="sqFilterPanel"'+(s.more?'':' hidden')+'><div class="sqSort">'+pick('filter','Toon',keys(Object.keys(rows[0].filters),'Iedereen'))+pick('sort','Sorteer op',keys(Object.keys(rows[0].val)))+
  '<button type="button" class="sqOrder" aria-label="Sorteerrichting wisselen, nu '+(s.asc?'oplopend':'aflopend')+'">'+(s.asc?'↑':'↓')+'</button></div>'+
  '<div class="sqSort sqOther">'+pick('profile','Profiel',keys(choices(r=>r.p.profile),'Alle profielen'))+pick('role','Contractrol',keys(choices(r=>r.rel.contract),'Alle rollen'))+
  '<button type="button" aria-label="Wis filters" class="sqReset">Wis</button></div></div></div>':'';
 const headings=all&&mode==='Contracten'?'<div class="sqColumns49"><span>Contract</span><span>Eigen deel per week</span></div>':'';
 return '<section class="sqRoom squadDetail346" data-sq-page="'+mode+'" style="'+modUiPrestige.theme345(t)+'"><div class="sqLead">'+(['Contracten','Prestaties'].includes(mode)?'':'<h2>'+esc(pageNames[mode])+'</h2>')+quick(w,t,rows,mode)+(mode==='Contracten'?forwardList14(w,t):'')+offsite+'</div>'+
  (['Kleedkamer','Contracten'].includes(mode)?modUiPlayerDialogue.list(w):'')+controls+'<div class="sqTally" role="status">'+esc(tally(rows,s,selected,mode))+'</div>'+
  headings+(mode==='Prestaties'&&all?'<div class="gameLinks49 perfStyle49" role="group" aria-label="Weergave van prestaties">'+
   ['Tabel','Spelerskaarten'].map((title,i)=>'<button type="button" data-cards49="'+i+'" aria-pressed="'+(!!s.cards===!!i)+'">'+title+'</button>').join('')+'</div>':'')+
  '<div class="sqGrid grid12">'+list49(w,t,mode,s,selected,all?'Geen spelers voor deze filters.':'Er staan nog geen spelers onder contract.')+'</div></section>';
}
function bind(w){
 const ready=pending;pending=null;
 const root=$('[data-sq-page]');if(!root)return;
 const t=w.teams[w.club],mode=root.dataset.sqPage,s=settings(w,mode);
 if(mode==='Spelers')return modUiClubSquad.bind(w,t,null,null,root);
 // The badge's most common colour can be a decorative border or a shadow.
 root.style.setProperty('--sq-club',modUiPrestige.color(t));
 if(/^#[a-f0-9]{6}$/i.test(t.founded21?.trim))root.style.setProperty('--sq-trim',t.founded21.trim);
 if(!root.querySelector('[data-sq]'))return;
 const find=key=>root.querySelector('[data-sq="'+key+'"]'),extra=root.querySelector('.sqExtras'),toggle=root.querySelector('.sqToggle');
 const rows=ready?.w===w&&ready.t===t?ready.rows:data(w,t);
 const fit=mode==='Prestaties'?fitPerformances49(root):null;
 const draw=()=>{
  const selected=sorted(rows,s);
  const order=root.querySelector('.sqOrder');
  order.textContent=s.asc?'↑':'↓';
  order.setAttribute('aria-label','Sorteerrichting wisselen, nu '+(s.asc?'oplopend':'aflopend'));
  root.querySelector('.sqTally').textContent=tally(rows,s,selected,mode);
  root.querySelector('.sqGrid').innerHTML=list49(w,t,mode,s,selected,'Geen spelers voor deze filters.');
  fit?.();
  for(const button of root.querySelectorAll('[data-cards49]'))button.setAttribute('aria-pressed',String(!!s.cards===!!Number(button.dataset.cards49)));
 };
 if(mode==='Prestaties'){
  for(const b of root.querySelectorAll('[data-cards49]'))b.onclick=()=>{s.cards=!!Number(b.dataset.cards49);draw()};
  root.querySelector('.sqGrid').onclick=e=>{
   const key=e.target.closest('button[data-perf49]')?.dataset.perf49;
   if(!key)return;
   s.asc=key===s.sort?!s.asc:increasing(key);
   s.sort=key;find('sort').value=key;draw();
   root.querySelector('[data-perf49="'+key+'"]')?.focus({preventScroll:true});
  };
 }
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
function participationLine49(u){
 const m=modCoreMatchStats.minuteText21;
 return line('Gespeeld',m(u.minutes)+' / '+m(u.available)+' min · '+pct(u.share))+
  (u.share!=null?meter(100*u.share):u.partial49?note('Beschikbare minuten niet volledig bijgehouden. Het aandeel is onbekend.'):note('Geen beschikbare minuten. Er is geen percentage.'));
}
function seasonBlock(u){
 if(u.partial49)return facts(['Basis',u.starts],['Inval',u.subIn])+participationLine49(u);
 return facts(['Basis',u.starts],['Inval',u.subIn],['Gewisseld',u.subOut],['Volledig',u.full])+
  participationLine49(u)+
  note('Gemiste duels door blessures '+u.injured+' · rust '+u.rest+' · tactische keuze '+u.tactical+' · overig '+u.other)+
  note('Uitgevallen '+u.forced+' · totale inspanning '+fmt(u.load,1)+' fitheidspunten');
}
function participation(w,t,p){
 const u=playing(w,p,t),all=playing(w,p),career=playing(w,p,null,null),ev=perf(w,t,p);
 const comps=x=>Object.entries(x.byCompetition||{}).map(([k,a])=>fold(k+' · '+modCoreMatchStats.minuteText21(a.minutes)+' min',seasonBlock(a))).join('');
 const log=u.recent.slice().reverse().map(x=>'<div class="sqLog">'+line(modWorldCareer.dateLabel(w,x.day)+' · '+x.competition,modCoreMatchStats.minuteText21(x.minutes)+'′')+
  note([(x.reason||(x.start?'Basis':'Ingevallen')),x.load!=null?'Inspanning '+fmt(x.load,1):''].filter(Boolean).join(' · '))+'</div>').join('');
 const perClub=y=>{
  const clubs=new Set([...(p.usage14?.rows||[]).filter(r=>r[2]==='*'),...(p.life20?.years||[])].filter(r=>r[0]===y).map(r=>r[1]));
  return [...clubs].map(id=>{
   const title=w.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||w.defunct22?.[id]?.name||id;
   return fold(title,seasonBlock(playing(w,p,{id},y)));
  }).join('');
 };
 const years=all.years.filter(y=>y!==w.year).map(y=>{
  const z=playing(w,p,null,y);return fold('Seizoen '+y+' · '+modCoreMatchStats.minuteText21(z.minutes)+' min',seasonBlock(z)+perClub(y)+comps(z));
 }).join('');
 const playedAtOthers=all.matches!==u.matches||all.games!==u.games;
 return '<div class="sqDossier"><h3>'+esc(t.name)+' · seizoen '+w.year+'</h3>'+
  (u.partial49?seasonBlock(u):u.matches?seasonBlock(u)+facts(['Basis op rij',u.streak],['Zonder minuten op rij',u.unused]):note('Nog geen inzetgegevens voor officiële clubduels dit seizoen.'))+
  (u.games?facts(['Goals',modUiClubSquad.goals345(p,t.id,w.year,u.games,ev)],['Assists',u.games===ev.games?ev.assists:null],['Cijfer',fmt(ev.grade,2)])+note(ev.graded+' van '+modUiShared.quantity(u.games,'clubduel')+' beoordeeld.'):'')+
  '<h3>Hele loopbaan · alle clubs</h3>'+participationLine49(career)+
  note('We delen alle gespeelde minuten door alle beschikbare minuten in officiële clubduels. Een fitte reserve telt mee. Bij uitval loopt de beschikbare tijd tot de blessure. Schorsingen en interlandreizen leveren geen beschikbare minuten op.')+
  (log?fold('Recente inzet',log):'')+
  (playedAtOthers?fold('Alle clubs dit seizoen',seasonBlock(all)+perClub(w.year)+comps(all)):comps(u))+years+
  (career.partial49?note('Per competitie staan alleen de gemeten wedstrijden.'):'')+'</div>';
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
  note('Valt je vaste aanvoerder uit, dan neemt de viceaanvoerder of de derde aanvoerder over. Zonder vaste aanvoerder kiest de staf een leider uit de groep. Een wijziging kan iemand teleurstellen.')+
  adjust(pick('sqRole','Beoogde rol',[['auto','Automatisch'],...roles.map((name,i)=>[String(i),name])],p.mood17?.plan14??'auto'),'role','Bewaren')+
  note('De staf neemt je voorkeur mee in het basisadvies. Zijn contract blijft gelijk.')+
  adjust(pick('sqKit','Rugnummer',suggestions.map(n=>[String(n),String(n)]),kit[p.id]),'shirt','Bewaren')+note('Het rugnummer blijft bij de speler als je de opstelling verandert.'):'';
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
 if(changed){
  await modWorldStorage.saveWorld(w);render();
  const back=d.querySelector('.sheetbody > [data-roster345]');
  if(back)back.click();else d.close();
  toast(({cap:'Aanvoerders bijgewerkt',role:'Rol bijgewerkt',shirt:'Rugnummer bewaard'})[key]);
 }
 else{
  const area=d.querySelector('.sqDossier [role=status]');
  if(area){area.textContent='Geen wijziging. Kies een andere optie.';area.scrollIntoView({block:'center'})}
 }
 return true;
}
return {pages,view,bind,owner,participation,social,numbers,action,perf,shirt};
})();

