function cupDraw49(ties){
 const voided=(w.withdrawals22||[]).filter(x=>x.year===w.year).flatMap(x=>x.voided||[]).filter(f=>f.code===nation&&f.type==='cup');
 const draw=ties.concat(voided),opening=new Set(draw.filter(f=>!f.stage&&f.day===18).flatMap(f=>[f.h,f.a]));
 const field=Object.values(w.teams).filter(t=>t.country===nation&&!t.pending22);
 const byes=field.filter(t=>!opening.has(t.id));
 const next=draw.filter(f=>!f.stage&&f.day===20);
 const pending=ties.some(f=>f.stage===0&&!f.sc)||next.length&&w.day<=37&&!draw.some(f=>f.stage===1);
 const rules='Eén wedstrijd per ronde. Bij gelijke stand volgen verlenging en zo nodig strafschoppen. Het eerstgenoemde team speelt thuis.';
 const count=opening.size;
 const qualifying=count?'In de eerste voorronde spelen '+count+' clubs om '+count/2+' '+(count===2?'plaats':'plaatsen')+' in de volgende ronde. De wachtclubs komen eerst in aanmerking. Zo nodig volgen de clubs uit de laagste divisies, per divisie eerst die met de laagste klassering van vorig seizoen.':'';
 const free=opening.size&&byes.length?'<details><summary>Vrij van de eerste voorronde · '+byes.length+'</summary>'+quiet(byes.map(t=>t.name).join(' · '))+'</details>':'';
 const cancel=voided.map(f=>quiet(dateLabel(w,f.day)+' · '+name(f.h)+' – '+name(f.a)+' vervallen. '+name(f.winner)+' gaat zonder wedstrijd door.')).join('');
 const wait=next.length||field.length>64?'Na de extra voorronde volgt de loting op '+dateLabel(w,37)+'.':'De loting voor de laatste 32 is op '+dateLabel(w,18)+'.';
 const drawNote=field.length<2&&!draw.length?'Er zijn geen twee deelnemers voor de beker.':pending||!draw.length&&w.day<=18?wait:'';
 const right=w.winners[nation];
 return '<h3>Nationale beker</h3>'+quiet(rules)+(qualifying?quiet(qualifying):'')+(right?quiet('Winnaar · '+name(right)):drawNote?quiet(drawNote):'')+free+cancel;
}
function competition(){
 if(w.custom)return leaguePanel346('Eigen competitie',leagueView(w.fixtures,roundMode,round,standingsHtml(modWorldCompetitions.decided21(w,'custom',table(w.custom,w.fixtures.filter(f=>f.type==='custom'),w.teams)))+quiet(modUiCompetitionGuide.tieOrder49+' Bij een gedeelde eerste plaats volgt een beslissingsduel om de titel.')+w.fixtures.filter(f=>f.tie21==='custom').map(fixtureRow).join(''),fixtureRow));
 const sub=['Stand','Beker','Europa','Coëfficiënten','Interlands','Historie'];
 let body='';
 if(compTab==='Stand'){
 const rows=div===4?null:standings(w,nation,div);
 const selectors=tiers15();
 const fixtures=w.fixtures.filter(f=>f.type==='league'&&f.code===nation+'/'+div);
 body=selectors+(rows?leagueView(fixtures,roundMode,round,standingsHtml(rows,div)+formGuide31(rows,fixtures)+quiet(modUiCompetitionGuide.tieOrder49+' Een gedeelde eindplaats wordt uitgespeeld, zo nodig met verlenging en strafschoppen.')+w.fixtures.filter(f=>f.tie21==='league:'+nation+'/'+div).map(fixtureRow).join('')+(div===0||rows.some(r=>r.id===w.winners?.[nation])?europeanPlaces(w,nation):'')+disciplinaryList(w,nation),fixtureRow):waitingRoom(w,nation,standingsHtml)+w.fixtures.filter(f=>!f.withdrawn22&&(f.type==='wait'&&f.code===nation||f.tie21==='wait:'+nation)).map(fixtureRow).join(''));
 }else if(compTab==='Coëfficiënten'){
 body=coefficients(w);
 }else if(compTab==='Europa'){
 body=supercupPanel49()+tournamentView(w,standingsHtml,fixtureRow);
 }else if(compTab==='Beker'){
 const ties=w.fixtures.filter(f=>f.type==='cup'&&f.code===nation);
 const latest=Math.max(...ties.map(f=>f.stage));
 const stages=['Voorronde','Laatste 32','Achtste finales','Kwartfinales','Halve finales','Finale'];
 body=supercupPanel49(nation)+cupDraw49(ties)+
  stages.map((label,i)=>{const round=ties.filter(f=>f.stage===i);return round.length?'<details '+(i===latest?'open':'')+'><summary>'+label+'</summary>'+round.map(fixtureRow).join('')+'</details>':''}).reverse().join('');
 }else if(compTab==='Interlands'){
 body=nationalCentre(w,internationalFocus||w.coach||'n'+LEAGUE[me().country],rankingPage,fixtureRow,standingsHtml);
 }else{
 body=archiveView(w,archiveYear,archiveClub||w.club);
 }
 const cup=compTab==='Beker',key=cup?'cup/'+nation:compTab==='Stand'?'league/'+nation+'/'+div:'';
 const tools=contestTools346(key,cup?'cup':compTab==='Stand'?div:null);
 return leaguePanel346(nation,countries15()+body+tools,cup?'Beker':compTab==='Stand'?divName(div):compTab);
}
const paths15={
 target:'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12 22 2 M16 8V5l4-4v3h3l-4 4z',
 deal:'M2 7l4-3 3 2 6-1 7 3-2 8-3 1-4-4 M17 17l-2 2-4-4 M15 19l-3 1-7-5-3-8 M18 14l-5-5-3 2-3-1 4-4',
 coins:'M10 5a6 2.5 0 1 0 12 0 6 2.5 0 1 0-12 0 M10 5v4 M22 5v11q0 3-7 3 M22 9q0 3-7 3 M22 13q0 3-7 3 M2 13a6 2.5 0 1 0 12 0 6 2.5 0 1 0-12 0 M2 13v5c0 4 12 4 12 0v-5',
 school:'M2 9l10-5 10 5-10 5z M6 11v6q6 4 12 0v-6 M22 9v8',
 press:'M5 5h16v13q0 2-2 2H4q-2 0-2-2V8h3v10 M9 9h3v3H9z M15 9h3 M15 12h3 M9 16h9',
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
 filter:'M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 scout:'M3 14l3-9h3v9m6 0V5h3l3 9M9 10h6 M10 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 sort:'M4 5h16M4 11h11M4 17h6M19 11v9l-3-3m3 3 3-3',
 close:'M6 6l12 12M6 18 18 6',
 search:'M17 10a7 7 0 11-14 0 7 7 0 0114 0 M15 15l6 6',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l3 3 5-6',
 list:'M4 5h1 M4 12h1 M4 19h1 M9 5h11 M9 12h11 M9 19h11',
 up:'M3 18l7-7 4 4 7-10 M14 5h7v7',
 clock346:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18 M12 7v5l3 2',
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 mark:'M6 3h12v18l-6-4-6 4z',
 flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
 in:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
 out:'M12 16V3M7 8l5-5 5 5 M4 15v5h16v-5'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths15[k]+'"/></svg>';
const hubs={
 Eigendom:['keys21','Eigendom','Belangen:bank|Mijn clubs:heart|Aandelen:chart|Oprichten:star|Spelers:team|Beleid:shield|Organisatie:team|Staf:coach|Overleg:mail|Wedstrijden:cup|Boekingen:past'],
 Wereld:['world','Wereld','Nieuws:mail|Clubprestige:cup|Clubranglijst:cash|Toezicht:bank|Reputatie:chart|Spelers:team|Trainers:coach|Prijzen:cup|Records:star|Transfers:swap|Archief:past'],
 Scout:['search','Scouting','Zoeken:search|Jeugd:team|Rapporten:file|Shortlist:mark|Vergelijken:chart|Tegenstander:shield'],
 Selectie:['team','Selectie','Spelers:team|Planning:calendar|Vergelijken:chart|Kleedkamer:mail|Rollen:coach|Ratings:star|Waarde:cash|Fitheid:heart|Groei:up|Prestaties:chart|Contracten:file|Landen:flag'],
 Tactiek:['tactics','Tactiek','Opstelling:tactics|Voorbereiding:calendar|Oefenduels:shield'],
 Transfers:['swap','Transfers','Markt:search|Ontvangen:in|Verstuurd:out|Tegenbod:swap|Scouting:world|Rapporten:file|Shortlist:mark|Te koop:list|Huur:team|Clubrelaties:shield|Bodarchief:past|Transacties:cash'],
 Kalender:['calendar','Kalender','Agenda:list|Maand:calendar|Verjaardagen:star'],
 Competities:['cup','Competities','Competitie:list|Beker:cup|Coëfficiënten:chart|Play-offs:up|Wachtkamer:team|Cijfers:chart|Kampioenen:star'],
 Europa:['star','Europa','Poule & KO:cup|Deelnemers:team|Coëfficiënten:chart|Prestaties:flag|Winnaars:star'],
 Interlands:['flag','Interlands','Toernooien:cup|Landen:flag|Selecties:team|Ranglijst:list|Oproepen:mail|Winnaars:star'],
 Bestuur:['bank','Clubbeheer','Bestuur:shield|Overleg:mail|Directie:coach|Supporters:heart|Club:bank|Accommodatie:tactics|Erelijst:cup'],
 Geld:['cash','Financiën','Overzicht:cash|Toezicht:shield|Boekhouding:list|Prognose:up|Contracten:file|Transfers:swap|Premies:star|Verslagen:past|Afspraken:file|Clubs:world'],
 Trainer:['coach','Trainer','Profiel:coach|Contract:file|Opleidingen:coach|Gesprekken:mail|Vacatures:search|Vermogen:cash|Investeringen:chart|Cijfers:chart|Loopbaan:past|Ranglijst:cup|Aanbod:mail'],
 Statistieken:['chart','Statistieken','Team:shield|Spelers:team|Competitie:cup|Interlands:world'],
 Historie:['past','Historie','Seizoenen:calendar|Prijzen:cup|Beoordeling:shield'],
 Inbox:['mail','Inbox','Post:mail']
};
let page15='',trail=[],sort15='',asc=false,filter15='',cup15=0,tour15=0,group15=0,year15=0,bid15='',mail15='Alles',region15='',part15=0;
// Keep older routes and saved navigation keys while displaying a clearer label.
const routeLabel49=(k,p)=>p==='Shortlist'?'Verlanglijst':k==='Europa'&&p==='Poule & KO'?'Groepsfase en finales':p;
function routes(k){
 const list=hubs[k]?.[2].split('|').map(v=>v.split(':'))||[];
 if(k==='Eigendom'){
  if(w?.owner21?.active)list.unshift(['Mijn club','home']);
  if(w?.owner21?.active||w?.owner21?.foundings?.length)list.push(['Clubhistorie','past']);
 }
 if(k==='Selectie'&&isOwnerDesk42())return [['Contracten','file'],['Planning','calendar']];
 if(k==='Kalender'&&w?.unemployed20)return list.filter(([p])=>p!=='Verjaardagen');
 if(k==='Bestuur'&&isOwnerDesk42())return list.filter(([p])=>!['Bestuur','Overleg'].includes(p));
 return list;
}
const jump=(k,p,label,style='tiny')=>btn('go15:'+k+':'+p,label,style);
const quiet=t=>'<p class="muted">'+esc(t)+'</p>';
const empty15=(html,t='Nog geen gegevens voor dit seizoen.')=>html||quiet(t);
const tabs15=(act,items,current)=>'<div class="pills15">'+items.map(([id,text])=>{
 const on=String(current)===String(id);
 return '<button data-act="'+esc(act+':'+id)+'" class="'+(on?'sel':'')+'" aria-pressed="'+on+'">'+text+'</button>';
}).join('')+'</div>';
const line15=(a,b,c='',action='')=>{
 const body='<span>'+a+(c?'<small>'+c+'</small>':'')+'</span><strong>'+b+'</strong>';
 return action?btn(action,body,'item15'):'<div class="item15">'+body+'</div>';
};
const sum15=a=>a.reduce((s,n)=>s+n,0);
const amount15=modUiShared.shortCash;
const stats15=(...pairs)=>'<div class="nums15">'+pairs.map(([label,val])=>'<div><small>'+label+'</small><b>'+val+'</b></div>').join('')+'</div>';
function inboxBadge49(base){
 const actions=modUiSaves.preferences(base.id).inboxActions===true;
 const count=modUiDesk.mailCount49(base,actions);
 const label=actions?'Actie nodig':'Ongelezen dit seizoen';
 return '<i data-mail-count class="badge15" aria-label="'+label+' · '+count+'" title="'+label+'">'+
  (count||'')+'</i>';
}
function badge15(k){
 if(k==='Inbox')return inboxBadge49(w);
 const a=me().roster,counts={Selectie:a.filter(p=>p.injuredUntil>w.day||p.mood17?.state>=2).length,Transfers:modWorldIncoming.all28(w).length+(k==='Transfers'?modWorldLoans.requests49(w).length:0)+w.offers.filter(o=>o.state==='counter').length,Trainer:modWorldCoachTalk.active(w).length,Interlands:a.filter(p=>awayOnDuty(w,p)).length,Geld:a.filter(p=>!p.loan&&p.contract===1).length};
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
// Season lists run from newest to oldest. Do not offer a trip to the
// current selection at either boundary, including the first career season.
function seasonPicker20(labels,index,title){
 if(!labels.length)return '';
 if(labels.length===1)return '<div class="season20"><strong>'+esc(labels[0])+'</strong></div>';
 const turn=(target,text,arrow)=>{
  const available=target>=0&&target<labels.length;
  const hint=available?text+' · '+labels[target]:'Geen '+text.toLowerCase()+' beschikbaar';
  return '<button type="button" class="tiny" aria-label="'+esc(hint)+'" title="'+esc(hint)+'" '+
   (available?'data-act="year20:'+target+'"':'disabled')+'>'+arrow+'</button>'
 };
 const items=labels.map((label,i)=>[String(i),label]);
 return '<div class="season20">'+turn(index+1,'Vorig seizoen','‹')+
  '<label><select aria-label="'+esc(title)+'" id="year20">'+options(items,String(index))+'</select></label>'+
  turn(index-1,'Volgend seizoen','›')+'</div>'
}
function switch20(g){
 return seasonPicker20(g.yearly.map(s=>'Seizoen '+s.year),Math.min(pick20,g.yearly.length-1),'Selecteer seizoen')
}
function slice20(rows,draw){
 const total=Math.ceil(rows.length/16),page=Math.max(0,Math.min(page20,total-1));
 const turn=(target,text)=>target<0||target>=total?'<button class="tiny" disabled>'+text+'</button>':btn('list20:'+target,text,'tiny');
 return (rows.slice(page*16,page*16+16).map((x,i)=>draw(x,i+page*16)).join('')||quiet('Geen resultaten voor deze keuze.'))+(total<2?'':'<div class="season20">'+turn(page-1,'Vorige')+'<small>Pagina '+(page+1)+' van '+total+'</small>'+turn(page+1,'Volgende')+'</div>')
}
const search20=(label='Zoek op naam')=>'<div class="market-search"><input type="search" id="query20" placeholder="'+esc(label)+'" aria-label="'+esc(label)+'" value="'+esc(query20)+'">'+btn('query20','Zoek')+'</div>';
const matchName20=x=>!query20||talent29.searchKey49(x).includes(talent29.searchKey49(query20));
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
