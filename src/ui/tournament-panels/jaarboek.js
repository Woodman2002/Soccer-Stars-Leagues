// Look up an earlier identity before consulting today's club list.
// A historical participant can have closed, changed name or come from a
// competition that has no entry in the static database.
function title33(w,h,id){
 return h.track32?.clubs?.[id]?.[2]||w.defunct22?.[id]?.name||w.teams[id]?.name||modWorldAbroad.employer42(w,id)?.name||name(id)||'Onbekend';
}
function historical33(w,h,id){
 const t=w.teams[id]||w.defunct22?.[id]||byId[id];
 const then=title33(w,h,id),today=t?.name;
 return crest(t)+esc(then)+(today&&then!==today?'<small>Nu '+esc(today)+'</small>':'');
}
function final33(h,title){
 const cup=modWorldCompetitions.euros.indexOf(title),winner=h.winners?.[title];
 function final(type,code,stage,a,b){
  if(!winner||a!==winner&&b!==winner)return false;
  if(type==='intl'&&code===title){
   // The round of 32/16/8/4 starts at 6. A group fixture or semi-final
   // of the same champion cannot stand in for an absent final report.
   const last=title==='Wereldkampioenschap'?10:title==='Europees kampioenschap'?9:
    ['Afrika Cup','Azië Cup'].includes(title)?8:
    ['Copa América','Gold Cup','Nations League A','Nations League B','Nations League C'].includes(title)?7:null;
   return last!=null&&stage===last;
  }
  return cup>=0?type==='euro'&&+code===cup&&stage===5:
   (type==='cup'||type==='supercup')&&code===title&&stage===5;
 }
 const ri=h.reports?.findIndex(f=>final(f.type,f.code,f.stage,f.h,f.a));
 if(ri>=0)return {f:h.reports[ri],action:'oldreport:'+h.year+':'+ri};
 const i=h.scores?.findIndex(r=>final(r[5],r[6],r[7],r[0],r[1]));
 if(i>=0)return {f:scoreRecord(h.scores[i]),action:'archscore:'+h.year+':'+i};
}
// One button per season is a real focus target even on a narrow phone.
// The 0–100 scale is fixed for all years and clubs. Missing measurements
// get no bar. Use the actual season as id, also for non-contiguous saves.
function trend33(w,id,selected){
 const rows=w.history.slice().reverse().map(h=>[h.year,h.clubs?.[id]?.staff20?.[1]]);
 if(!rows.some(([,n])=>Number.isFinite(n)))return '';
 const v=selected.clubs?.[id]?.staff20?.[1];
 const text=n=>Number.isFinite(n)?n+' van 100':'onbekend';
 return '<div class="historyTrend33"><b>Sportieve reputatie</b><p>Seizoen '+selected.year+' · '+text(v)+'</p>'+
  '<div class="values33" role="group" aria-label="Kies een seizoen op de schaal van 0 tot 100">'+rows.map(([y,n])=>
   '<button type="button" aria-label="Seizoen '+y+' · '+text(n)+'" aria-pressed="'+(y===selected.year)+'" data-history33="'+y+'">'+
   '<strong>'+(Number.isFinite(n)?n:'–')+'</strong><span>'+(Number.isFinite(n)?'<i style="height:'+Math.max(0,Math.min(100,n))+'%"></i>':'')+'</span>S'+y+'</button>').join('')+
  '</div><small>De schaal loopt van 0 tot 100. Een streepje betekent dat de meting ontbreekt.</small></div>';
}
function change33(w,id,selected){
 const key=y=>y.clubs?.[id];
 const previous=w.history.find(y=>y.year===selected.year-1);
 const before=previous&&key(previous),now=key(selected);
 if(!before||!now)return '';
 const comparison=[];
 for(const [label,i] of [['Trainer',0],['Sportieve reputatie',1],['Supportersvertrouwen',2]]){
  const a=before.staff20?.[i],b=now.staff20?.[i];
  if(a!=null&&b!=null&&a!==b)comparison.push(label+' · '+a+' → '+b);
 }
 const money=modUiShared.shortCash;
 const a=before.money?.[4],b=now.money?.[4];
 if(Number.isFinite(a)&&Number.isFinite(b)&&a!==b)comparison.push('Spelersaankopen · '+money(a)+' → '+money(b));
 return comparison.length?'<details><summary>Veranderingen van S'+previous.year+' naar S'+selected.year+'</summary>'+
  comparison.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>':'';
}
// The championship roster includes anyone who actually appeared before
// moving on. For other years the compact record retains goals by club,
// but it cannot say who was still under contract on the closing day.
function leaguePlayers33(w,h,id){
 const t=h.clubs?.[id],record=h.track32,country=record?.clubs?.[id]?.[0];
 if(!country||!t||t.division==null||t.division>=4)return '';
 const competition='league/'+country+'/'+t.division;
 const totals=new Map(),members=new Set();
 if(t.place===1)for(const p of record.prizes||[]){
  if(p?.[0]===competition&&p[1]==='B'&&p[3]===id&&p[2])members.add(p[2]);
 }
 for(const r of record.goals||[])if(r?.[0]===competition&&r[3]===id&&r[2]&&Number.isFinite(r[4]))
  totals.set(r[2],(totals.get(r[2])||0)+r[4]);
 const list=[...new Set([...members,...totals.keys()])];
 if(!list.length)return '';
 const label=members.size?'Spelers in het kampioensjaar':'Doelpuntenmakers in de competitie';
 const available=new Set(),g=w.globe20;
 if(g){
  for(const t of Object.values(w.teams))for(const p of t.roster||[])available.add(p.id);
  for(const p of w.free||[])available.add(p.id);
  for(const t of Object.values(g.nations||{}))for(const p of t.depth21||[])available.add(p.id);
  for(const r of g.retired||[])available.add(r[0]);
 }
 const names=w.hall32?.names||{};
 const rows=list.sort((a,b)=>(totals.get(b)||0)-(totals.get(a)||0)).map(pid=>{
  const name=esc(names[pid]||'Speler onbekend');
  const value=totals.get(pid),number=value??(record.goals?0:null);
  const text='<span>'+name+'</span><strong>'+(number==null?'–':modUiShared.quantity(number,'goal'))+'</strong>';
  return available.has(pid)?btn('story20:'+esc(pid),text,'item15'):'<div class="item15">'+text+'</div>';
 }).join('');
 return '<details class="leaguePlayers33"><summary>'+label+' · '+list.length+'</summary><small>Alleen in de competitie voor deze club in S'+h.year+'. Ook een speler die later vertrok kan hier staan.</small>'+rows+'</details>';
}
function clubYear33(w,h,id){
 const t=h.clubs?.[id],year=h.year;
 const lines=modUiCompetitionGuide.archiveLines49(w,h,id);
 const money=t?.money||h.unrankedMoney22?.[id];
 const accounts=['Eindkas','Spelerslonen','Europa','Verkoop en verhuur','Aankoop en huur','Noodsteun',modUiAccounts.historicFunding346(w,h,id,money?.[6]),'Jaarresultaat'].map((label,i)=>{
  const n=i===7?h.profit44?.[id]:money?.[i];
  return Number.isFinite(n)?'<div class="item15"><span>'+label+'</span><strong>'+esc(modUiShared.shortCash(n))+'</strong></div>':'';
 }).join('');
 const staff=t?.staff20,team=h.heritage42?.[id]?.squad;
 if(staff?.[0])lines.push('Trainer bij afsluiting · '+staff[0]);
 if(Number.isFinite(staff?.[2]))lines.push('Supportersvertrouwen · '+staff[2]+' van 100');
 const winner=Object.entries(h.winners||{}).filter(([,c])=>c===id).map(([k])=>k===h.track32?.clubs?.[id]?.[0]?'Beker '+k:k);
 const titles=t?.place===1&&t.division<4?[t.division===0?'Landskampioen':'Kampioen '+modWorldCompetitions.divName(t.division),...winner]:winner;
 if(titles.length)lines.push('Prijzen · '+titles.join(' · '));
 const actions=team?.map(pid=>btn('story20:'+esc(pid),esc(w.hall32?.names?.[pid]||pid),'tiny')).join('');
 const facts=lines.filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('');
 const label=historical33(w,h,id)+' · S'+year;
 const destination=w.teams[id]||w.defunct22?.[id]?'clubview:'+id:w.elo?.[id]!=null?'focus15:'+id:'';
 return '<section class="summary33"><h3>'+(destination?btn(destination,label,'archiveLink346'):label)+'</h3>'+
  (facts?'<ul class="archiveFacts49">'+facts+'</ul>':'')+(accounts?'<details><summary>Jaarcijfers · S'+year+'</summary>'+accounts+'</details>':'')+
  (actions?'<details class="squad33"><summary>Selectie bij afsluiting</summary>'+actions+'</details>':'')+leaguePlayers33(w,h,id)+change33(w,id,h)+trend33(w,id,h)+'</section>';
}
function fixtureRows33(w,h,focus){
 const matches=[];
 (h.reports||[]).forEach((f,i)=>{if([f.h,f.a].includes(focus))matches.push([f,'oldreport:'+h.year+':'+i])});
 (h.scores||[]).forEach((r,i)=>{if(r[0]===focus||r[1]===focus)matches.push([scoreRecord(r),'archscore:'+h.year+':'+i])});
 const games=matches.sort(([a],[b])=>a.day-b.day);
 const rivals=new Set(),form=[];
 const rows=games.map(([f,key])=>{
  const rival=f.h===focus?f.a:f.h;
  rivals.add(rival);
  if(!f.forfeit14&&f.type!=='friendly'){
   const diff=f.sc[0]-f.sc[1];
   form.push(!diff?'gelijk':diff*(f.h===focus?1:-1)>0?'winst':'verlies');
  }
  const team=id=>'<span>'+crest(w.teams[id]||w.defunct22?.[id]||byId[id])+esc(title33(w,h,id))+'</span>';
  const context=dateLabel(h,f.day)+' · '+fixtureName(f)+(f.forfeit14?' · reglementair':'');
  const body='<span class="archiveTeams346">'+team(f.h)+team(f.a)+'<small>'+esc(context)+'</small></span>'+
   '<span class="archiveScore346"><b>'+f.sc.join('–')+'</b><small>'+(f.stats?'Cijfers':'Uitslag')+'</small></span>';
  return '<div class="row" data-rival33="'+esc(rival)+'">'+btn(key,body,'archiveGame346')+'</div>';
 }).join('');
 const select=[...rivals].map(id=>[id,title33(w,h,id)]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
 return '<h3>Wedstrijden · '+esc(title33(w,h,focus))+'</h3>'+
  (form.length?'<p>Vorm in officiële wedstrijden · '+form.slice(-5).join(' · ')+(form.length>1?' (nieuwste rechts)':'')+'</p>':'')+
  (select.length?'<label>Tegenstander<select id="rival33">'+options([['','Alle tegenstanders'],...select],'')+'</select></label><small id="rivalCount33" role="status">'+modUiShared.quantity(matches.length,'duel')+'</small>':'')+
  '<div class="list">'+(rows||'<p>Geen duels voor deze ploeg vastgelegd.</p>')+'</div>';
}
function standing33(w,h,focus,country){
 const div=h.clubs?.[focus]?.division;
 if(div==null||!country||h.clubs[focus].unregistered49)return '';
 const rows=Object.entries(h.clubs).filter(([id,row])=>!row.unregistered49&&row.division===div&&
  (h.track32?.clubs?.[id]?.[0]||w.teams[id]?.country||w.defunct22?.[id]?.country)===country)
  .sort((a,b)=>(a[1].place??Infinity)-(b[1].place??Infinity));
 const entries=rows.map(([id])=>{
  const r=modUiCompetitionGuide.admission49(w,h,id);
  const status=r.withdrawn11?'Teruggetrokken':r.uncontested22?'Geen tegenstander':r.place?'#'+r.place:'Plaats onbekend';
  const move=r.withdrawn11?'':r.provisional49?'Inschrijving nog open':r.rejoined49?'Alsnog ingeschreven':r.admitted42===false?'Geen inschrijving':r.next<div?'Promotie':r.next>div?'Degradatie':'';
  const score=r.points42;
  const note=[status,move,score?.deducted?score.deducted+' strafpunten':''].filter(Boolean).join(' · ');
  return btn('old20:'+h.year+':'+esc(id),'<span>'+esc(title33(w,h,id))+'<small>'+note+'</small></span><strong>'+
   (score&&Number.isFinite(score.total)?score.total+' pt':'›')+'</strong>','item15');
 }).join('');
 return '<details class="standing33"><summary>Eindstand · '+esc(country)+' · '+esc(modWorldCompetitions.divName(div))+'</summary>'+entries+'</details>';
}
function archiveView(w,year,focus){
 const h=w.history.find(y=>y.year===year)||w.history[0];
 if(!h)return '<p>Het archief opent na het eerste seizoen.</p>';
 const season='<label>Seizoen<select id="archiveyear">'+options(w.history.map(x=>[String(x.year),String(x.year)]),String(h.year))+'</select></label>';
 const participants=new Set([...Object.keys(w.teams),...Object.keys(w.elo||{}),...Object.keys(h.clubs||{}),...Object.keys(h.unrankedMoney22||{})]);
 for(const e of w.estates22||[])if(e.year===h.year)participants.add(e.id);
 for(const f of h.reports||[]){participants.add(f.h);participants.add(f.a)}
 for(const [a,b] of h.scores||[]){participants.add(a);participants.add(b)}
 if(!participants.has(focus))focus=h.club||w.club;
 const clubs='<label>Club of land<select id="archiveclub">'+options([...participants].map(id=>[id,title33(w,h,id)]).sort((a,b)=>a[1].localeCompare(b[1],'nl')),focus)+'</select></label>';
 const titles=[...Object.entries(h.champions||{}).map(([c,id])=>['Landskampioen '+c,id]),...Object.entries(h.winners||{})];
 const country=h.track32?.clubs?.[focus]?.[0]||w.teams[focus]?.country||w.defunct22?.[focus]?.country;
 return '<div class="archivePick49">'+season+clubs+'</div>'+clubYear33(w,h,focus)+standing33(w,h,focus,country)+modUiCompetitionGuide.finalRanks44(h,country)+
  fixtureRows33(w,h,focus)+'<details><summary>Prijswinnaars</summary>'+titles.map(([t,id])=>
   btn('old20:'+h.year+':'+esc(id),'<span>'+esc(t)+'</span><strong>'+esc(title33(w,h,id))+'</strong>','item15')).join('')+'</details>';
}
