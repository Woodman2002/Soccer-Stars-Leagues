// Most recent public accounts and current cash are separate rankings.
// Exact individual pay is restricted to the active employer's own sheet.
function accounts33(){
 const choices=['Clubkas','Boekwaarde','Jaarlonen'];
 if(!w.unemployed20&&modWorldDeals.controls42(w,me()))choices.push('Eigen lonen');
 const pick=choices.includes(filter20)?filter20:'Clubkas';
 const top=nav20('filter20',choices,pick)+search20();
 if(pick==='Eigen lonen'){
  const group=me().roster.filter(p=>p.coverSlot==null&&!p.loan).map(p=>[p,modCorePlayers.wage(p)]).sort((a,b)=>b[1]-a[1]);
  return panel('Eigen weeklonen',top+quiet(me().name+' · S'+w.year+' · lopende vaste contracten, zonder huurspelers en premies.')+
   slice20(group.filter(([p])=>matchName20(p.name)),([p,n])=>line15(esc(p.name),cash(n),'Per week','story20:'+p.id)));
 }
 const closing=w.history[0];
 const previous=closing?.year;
 const wages=pick==='Jaarlonen',book=pick==='Boekwaarde';
 const income=t=>(closing?.clubs?.[t.id]?.money||closing?.unrankedMoney22?.[t.id])?.[1];
 const data=list20().map(t=>[t,book?modWorldFinance.balance9(w,t).equity:wages?income(t):t.cash]).filter(([,n])=>Number.isFinite(n));
 data.sort((a,b)=>b[1]-a[1]);
 let position=0;
 const rows=data.map(([t,n],i)=>{
  if(!i||n!==data[i-1][1])position=i+1;
  return {t,n,position};
 });
 const explanation=wages?previous?'Spelerslonen per club over boekjaar S'+previous+'. De lijst toont alleen gepubliceerde totalen.':'De loonsommen zijn beschikbaar na het eerste boekjaar.':
  'S'+w.year+' · '+dateLabel(w)+' · '+(book?'Bezittingen op de balans min schulden. Een koper kan ook voor spelersrechten en de naam van een club betalen.':'De clubkas is het actuele saldo. Openstaande bedragen zijn hier nog niet verrekend.');
 return panel(pick,top+quiet(explanation)+slice20(rows.filter(({t})=>matchName20(t.name+' '+t.country)),({t,n,position})=>
  line15('#'+position+' · '+esc(t.name),amount15(n),esc(t.country)+(wages?' · S'+previous:''),wages?'old20:'+previous+':'+t.id:'clubview:'+t.id)));
}
function recordList33(records){
 return Object.entries(records).filter(([,row])=>row.value).map(([label,row])=>{
  const amount=label==='Duurste transfer'?amount15(row.value):value20(Math.abs(row.value));
  const person=([id,who,club,y])=>{
   const h=w.history.find(v=>v.year===y);
   const name33=h?modUiTournamentPanels.title33(w,h,club):name(club);
   const route=id===club?w.teams[id]?'clubview:'+id:h?'old20:'+y+':'+id:'':w.hall32?.people?.[id]?cabinet32.route(id):'story20:'+id;
   return line15(esc(who),amount,'S'+y+(id!==club?' · '+esc(name33):''),esc(route));
  };
  const shared=Array.isArray(row.ties33)?row.ties33.filter(r=>Array.isArray(r)&&r.length===4):[];
  // The stored career record uses life20.goals. International goals are separate.
  const title=label==='Meeste goals'?'Meeste clubgoals':label;
  return '<h3>'+esc(title)+'</h3>'+person([row.id,row.name,row.club,row.year])+
   (shared.length?'<details><summary>Gedeeld met '+shared.length+' '+(shared.length===1?'ander':'anderen')+'</summary>'+shared.map(person).join('')+'</details>':'');
 }).join('');
}
function yearbook33(g,h,stamp){
 const title=id=>modUiTournamentPanels.title33(w,h,id);
 const action=id=>'old20:'+h.year+':'+esc(id);
 const finals=euros.map(trophy=>{
  const result=modUiTournamentPanels.final33(h,trophy);
  if(!result)return '';
  const {f,action}=result;
  return line15(esc(title(f.h))+' – '+esc(title(f.a)),f.sc.join('–'),esc(trophy)+' · '+esc(title(h.winners[trophy])),action);
 }).join('');
 const crowns=Object.entries(h.champions||{}).map(([country,id])=>{
  const winner=h.winners?.[country],final=winner&&modUiTournamentPanels.final33(h,country);
  return '<details><summary>'+esc(country)+' · '+esc(title(id))+'</summary>'+
   line15('Kampioen',esc(title(id)),'Eindstand en seizoen',action(id))+
   (winner?line15('Beker',esc(title(winner)),final?'Finale · '+final.f.sc.join('–'):'',final?.action||action(winner)):'')+'</details>';
 }).join('');
 const deals=(g.transfers||[]).filter(r=>r[0]===h.year&&r[6]>0&&!loans26.has(r[7])).sort((a,b)=>b[6]-a[6]);
 const record=deals[0]?.[6];
 const domestic=Object.entries(h.clubs||{}).filter(([,v])=>v.division===0&&v.next>0&&!v.withdrawn11);
 const relegation=domestic.map(([id,x])=>line15(esc(title(id)),esc(divName(x.next)),esc(h.track32?.clubs?.[id]?.[0]||archivedClub11(id)?.country)+' · plaats '+x.place,action(id))).join('');
 // A sequence is counted only if consecutive archived seasons agree.
 // Describe the movement, without attributing it to a coach or a purchase.
 const runs=[];
 for(const [country] of Object.entries(h.champions||{})){
  let previous,streak=0,leader,run=0,end;
  const years=w.history.filter(x=>x.year<=h.year).slice().reverse();
  for(const entry of years){
   const id=entry.champions?.[country];
   streak=id&&previous?.id===id&&previous.year===entry.year-1?streak+1:id?1:0;
   previous={id,year:entry.year};
   if(streak>run){run=streak;leader=id;end=entry.year}
  }
  if(run>1)runs.push(line15(esc(title(leader)),run+' titels op rij',esc(country)+' · S'+(end-run+1)+'–S'+end,action(leader)));
  const last=years.at(-2),id=last?.champions?.[country],place=h.clubs?.[id];
  if(id&&last.year===h.year-1&&place&&(place.division!==0||place.place>1))
   runs.push(line15(esc(title(id)),'Plaats '+place.place,esc(country)+' · kampioen in S'+last.year+' · nu '+esc(divName(place.division)),action(id)));
 }
 const others=Object.entries(h.winners||{}).filter(([,id])=>id?.startsWith('n')).map(([label,id])=>
  line15(esc(label),esc(title(id)),'Toernooi van S'+h.year,action(id))).join('');
 const highlights=record?deals.filter(x=>x[6]===record).map(x=>line15(esc(x[3]),amount15(x[6]),
  esc(title(x[4]))+' → '+esc(title(x[5])),'story20:'+esc(x[2]))).join(''):'';
 return panel('Seizoenarchief',switch20(g)+'<h3>Jaarboek · S'+h.year+'</h3>'+
  '<div class="actions">'+(!h.unemployed20&&h.club?btn(action(h.club),'Mijn club · '+esc(title(h.club)),'primary'):'')+btn(action(h.club||w.club),'Alle wedstrijden','tiny')+'</div>'+
  '<h3>Europese finales</h3>'+empty15(finals,'Geen Europese finale vastgelegd.')+
  '<h3>Kampioenen en bekerwinnaars</h3>'+empty15(crowns)+
  (runs.length?'<details><summary>Titelreeksen en oud-kampioenen</summary>'+runs.join('')+'</details>':'')+
  (relegation?'<details><summary>Gedegradeerd uit de hoogste divisie</summary>'+relegation+'</details>':'')+
  (highlights?'<h3>Duurste aankoop · S'+h.year+'</h3>'+highlights:'')+
  (others?'<h3>Landen</h3>'+others:'')+'<h3>Nieuws</h3>'+empty15((stamp.news||[]).slice(0,5).map(x=>quiet(x[3])).join('')));
}
