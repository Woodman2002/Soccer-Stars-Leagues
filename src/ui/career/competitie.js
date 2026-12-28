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
