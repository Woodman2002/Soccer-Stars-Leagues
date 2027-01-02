// ui/news.js
// Reading, following and filtering use local preferences. Only an explicit
// interview answer enters the archive, never the transfer or match logic.
const modUiNews=(()=>{
const {esc,btn,options}=modUiShared;
const {dateLabel,fixtureName}=modWorldCareer;
const {divName}=modWorldCompetitions;
const myClub=w=>w.unemployed20?w.owner21?.active:w.club;
const sources=['Clubcorrespondent','Marktredactie'];
const loan=type=>type==='Huur'||type==='Verhuur';
const choices=['Mijn club','Divisie','Land','Wereld','Gevolgd'];
const topics=['Transfers','Contract','Competitie','Trainers','Bestuur','Financiën','Toezicht','Interlands','Loopbaan','Interview'];
const day=(w,y,d)=>dateLabel({year:y,aug16:y===w.year?w.aug16:y<=w.lastAug16},d);
const club=(w,id)=>w.teams[id]||w.defunct22?.[id];
const clubName=(w,id)=>club(w,id)?.name||(typeof id==='string'&&id.startsWith('ext')&&
 w.globe20.nations?.['n'+id.slice(3)]?.employer42?.name)||'';
function follows(w){
 const ids=modUiSaves.preferences(w.id).following;
 return new Set(Array.isArray(ids)?ids.filter(id=>typeof id==='string'&&Object.hasOwn(w.teams,id)):[]);
}
function followButton(w,id){
 const on=follows(w).has(id);
 return '<button class="newsFollow" data-act="followClub:'+esc(id)+'" aria-pressed="'+on+'">'+
  modUiClubDossier.icon('bell')+(on?'Gevolgd · stoppen met volgen':'Volg club in Nieuws')+'</button>';
}
function toggle(w,id){
 if(!Object.hasOwn(w.teams,id))return;
 const ids=follows(w);
 if(ids.has(id))ids.delete(id);else ids.add(id);
 modUiSaves.change(w.id,{following:[...ids]});
}

// An explicit bid is already visible on the reader's own desk. The market
// correspondent can only repeat a name visible via the agent at this instant.
// Never read another club's desk, search scores, scouting file or bid terms.
function leads(w){
 if(w.finished||w.custom||w.unemployed20)return [];
 const me=w.teams[w.club];
 const players=new Map(me.roster.map(p=>[p.id,p]));
 const deals=w.globe20.transfers||[],claims=[];
 function add(p,from,to,source){
  if(!p||p.loan||!w.teams[to]||from===to||!modWorldMarket.windowOpen(w,from)||
     modWorldMarket.agreement14(w,p))return;
  // A published claim always refers to a definitive registration within
  // a week, or by the closing day if earlier. Never predict a past event.
  const due=Math.min(w.day+7,from!=='free'&&w.day<=26?26:end16(w));
  claims.push({year:w.year,day:w.day,due,source,from,to,id:p.id,name:p.name,seen:deals.length});
 }
 for(const o of modWorldIncoming.all28(w))add(players.get(o.id),w.club,o.buyer,0);
 for(const o of w.offers)if((o.state==='open'||o.state==='counter')&&o.expires>=w.day){
  const p=o.owner==='free'?w.free.find(a=>a.id===o.id):w.teams[o.owner]?.roster.find(a=>a.id===o.id);
  add(p,o.owner,w.club,0);
 }
 // The agent for a free player can hide names when offers are pending.
 // Only the reader's own squad has a public list in 'Interesse en contracten'.
 if(!modWorldMarket.windowOpen(w))return claims;
 for(const [id,p] of players){
  const visits=w.follow28?.[id];
  if(!visits)continue;
  // The transfer desk shows at most three names.
  // Limit the view before removing foreign employers so a fourth cannot leak.
  const visible=Object.entries(visits).filter(([c,d])=>c!==w.club&&d>=w.day).slice(0,3)
   .filter(([c])=>Object.hasOwn(w.teams,c));
  if(!visible.length)continue;
  const view={teams:w.teams,day:w.day,year:w.year,follow28:{[id]:Object.fromEntries(visible)}};
  for(const buyer of modWorldDeals.liveInterest42(view,me,p))
   add(p,w.club,buyer,1);
 }
 return claims;
}
function reports(w){
 const pref=modUiSaves.preferences(w.id),saved=Array.isArray(pref.rumours)?pref.rumours:[];
 const deals=w.globe20.transfers||[];
 const usable=saved.filter(r=>r&&[0,1].includes(r.source)&&typeof r.name==='string'&&
  typeof r.id==='string'&&typeof r.to==='string'&&typeof r.from==='string'&&
  [r.year,r.day,r.due,r.seen].every(Number.isSafeInteger)&&r.seen>=0&&r.due>=r.day);
 const later=r=>r.year>w.year||r.year===w.year&&r.day>w.day||r.seen>deals.length;
 // Never overwrite tomorrow's observations from a stale browser tab.
 let rows=usable.filter(r=>!later(r));
 if(rows.length===usable.length){
  const fresh=[],ids=new Set(rows.filter(a=>a.year===w.year&&a.due>=w.day).map(a=>a.id));
  // One live story per player. Use the desk order, with actual bids first.
  // A new bid is stronger evidence than an earlier rumour. Continuing
  // interest alone cannot reissue an expired bid as a fresh prediction.
  for(const r of leads(w)){
   if(ids.has(r.id)||rows.some(a=>a.year===r.year&&a.id===r.id&&a.from===r.from&&a.to===r.to&&a.source<=r.source))continue;
   ids.add(r.id);fresh.push(r);
  }
  if(fresh.length||rows.length>100){
   // Keep all still-live claims, plus the 100 latest older ones. A visit
   // cannot reroll a claim or add another source for the same prediction.
   let old=0;
   rows=fresh.concat(rows).filter(r=>r.year===w.year&&r.due>=w.day||++old<=100);
   if(fresh.length||rows.length<usable.length)modUiSaves.change(w.id,{rumours:rows});
  }
 }
 return rows.map(r=>{
  // The transfer history is newest first, including its archived tail.
  // Compare player IDs and both employers. A loan or a pre-contract
  // is not a permanent move. Ignore even same-day deals known at issue.
  let signed;
  for(let i=0;i<deals.length-r.seen;i++){
   const [year,date,id,,from,to,,type]=deals[i];
   if(year===r.year&&date>=r.day&&date<=r.due&&id===r.id&&from===r.from&&to===r.to&&!loan(type)){
    signed=date;break;
   }
  }
  const done=r.year<w.year||w.finished||w.day>r.due;
  return {...r,signed,status:signed!=null?'Klopte':done?'Klopte niet':'Onbevestigd'};
 });
}
function score(rows,source){
 const known=rows.filter(r=>r.source===source&&r.status!=='Onbevestigd');
 const right=known.filter(r=>r.status==='Klopte').length;
 return known.length?right+' van '+known.length+' juist · '+Math.round(100*right/known.length)+'%':'Nog geen uitslag';
}

// Headlines use only the completed score and its own ordered goal log.
// The original minute is a match clock (including added time), not a tick.
function details32(f){
 if(!f.sc||f.forfeit14||!Array.isArray(f.goals)||!f.goals.length||
    f.goals.length!==f.sc[0]+f.sc[1])return '';
 const score=[0,0],behind=[0,0],facts=[];
 for(const goal of f.goals){
  if(![0,1].includes(goal?.side))return '';
  score[goal.side]++;
  for(const s of [0,1])behind[s]=Math.max(behind[s],score[1-s]-score[s]);
 }
 if(score.some((n,i)=>n!==f.sc[i]))return '';
 const last=f.goals.at(-1),s=last.side,diff=score[s]-score[1-s];
 const winner=score[0]>score[1]?0:score[1]>score[0]?1:null;
 if(winner!=null&&behind[winner])facts.push('ommekeer na '+behind[winner]+(behind[winner]===1?' goal':' goals')+' achterstand');
 const minute=typeof last.time==='string'&&last.time.match(/^(\d+)(?::\d\d|\+\d+′)$/);
 if(minute&&+minute[1]>=80&&(diff===0||diff===1)){
  const scorer=!last.own&&last.player?' van '+last.player:'';
  facts.push((diff?'winnende goal':'gelijkmaker')+scorer+(f.type==='wait'&&f.leg?' in de return':'')+' op '+last.time);
 }
 const own=f.goals.filter(g=>g.own).length;
 if(own)facts.push(own===1?'eigen doelpunt':own+' eigen doelpunten');
 return facts.length?' · '+facts.join(' · '):'';
}
// Only the manager who coached the actual derby can answer. A published
// quote is a personal choice, separate from a private player conversation.
// Store that one statement once. Never rerun match or squad consequences.
function question32(w){
 if(w.finished||w.custom||w.unemployed20||w.teams[w.club]?.boss20?.id!=='me')return null;
 const played=(w.track32?.form?.me||[]).findLast(r=>r[1]===w.club&&r[0]<=w.day);
 if(!played||w.jobHistory?.some(x=>x.year===w.year&&x.day>played[0]&&x.from===w.club))return null;
 const [date,id,,,,,,,,other]=played,duel=modUiRivalry.duel(id,other);
 if(!duel)return null;
 const f=w.fixtures.find(x=>x.sc&&x.day===date&&
  (x.h===id&&x.a===other||x.a===id&&x.h===other));
 if(!f||f.forfeit14||w.globe20.interviews32?.some(q=>q[0]===w.year&&q[2]===f.id))return null;
 const home=id===f.h,diff=f.sc[home?0:1]-f.sc[home?1:0];
 const subject=clubName(w,id)+' na '+clubName(w,f.h)+' '+f.sc.join('–')+' '+clubName(w,f.a);
 const text=diff>0?'Ik wil dat we dit vasthouden.':diff<0?'De verantwoordelijkheid voor deze nederlaag ligt bij mij.':'Ik had hier graag gewonnen.';
 const quote=diff>0?'De spelers verdienen de eer voor deze overwinning.':diff<0?'Ik blijf achter mijn spelers staan.':'Ik zie ruimte om meer uit deze ploeg te halen.';
 const choices=[text,quote,'Ik wil onze supporters bedanken voor hun steun.'];
 const support=w.teams[id].support20;
 const fans=Number.isFinite(support)?'Supportersvertrouwen bij dit gesprek · '+Math.round(support)+'/100':'';
 return {f,subject,duel,choices,fans};
}
function publish32(w,key,index){
 const q=question32(w);
 if(!q||String(q.f.id)!==key||!Number.isInteger(index)||!q.choices[index])return false;
 const {f,subject,choices,fans}=q;
 (w.globe20.interviews32??=[]).unshift([w.year,w.day,f.id,f.day,f.h,f.a,w.club,subject+(fans?' · '+fans:'')+' · “'+choices[index]+'”']);
 return true;
}
function press32(w){
 const q=question32(w);
 if(!q)return '';
 return '<details class="newsSource"><summary>Interview na '+esc(q.duel.label)+'</summary>'+
  '<p>'+esc(q.subject)+'. Wat wil je kwijt over dit duel?</p>'+
  (q.fans?'<p>'+esc(q.fans)+'</p>':'')+
  '<p>Kies één uitspraak voor het wereldnieuws. Je kunt de vraag ook overslaan. Dit is geen afspraak met je ploeg.</p>'+
  '<div class="newsList">'+q.choices.map((answer,i)=>btn('publish32:'+esc(q.f.id)+':'+i,
   '<small>Publiceer</small>'+esc(answer),'newsItem')).join('')+'</div></details>';
}
function archived32(h,home,away,played){
 if(!h)return '';
 const ri=h.reports?.findIndex(f=>f.day===played&&f.h===home&&f.a===away);
 if(ri>=0)return 'oldreport:'+h.year+':'+ri;
 const si=h.scores?.findIndex(r=>r[4]===played&&r[0]===home&&r[1]===away);
 return si>=0?'archscore:'+h.year+':'+si:'';
}

function occasion32(f){
 const name=fixtureName(f)||'Wedstrijd';
 return f.ko&&f.stage===5&&['cup','euro'].includes(f.type)?'Finale · '+name:name;
}
function fixtureHeadline49(f,name){
 const score=name(f.h)+' '+f.sc.join('–')+' '+name(f.a);
 const withdrawn=f.type==='league'&&f.withdrawn22?' · telt niet mee voor de stand':'';
 if(f.forfeit14)return score+' · reglementair'+withdrawn;
 const detail=f.leg&&modWorldCareer.waitDecision49(f,f.winner&&name(f.winner));
 return score+(detail||(f.pens?' · strafschoppen '+f.pens.join('–'):''))+details32(f)+withdrawn;
}
// An archived result headline stores the winner. Recover the opponent
// and the report only when the old names, date and score agree. A later
// stadium move, rivalry or club of the reader must not rewrite this.
function archivedResult49(w,h,item){
 const winner=item.teams[0],day=item.date;
 const played=f=>f.day===day&&(f.h===winner||f.a===winner)&&f.sc&&!f.forfeit14;
 let f=h.reports?.find(played);
 if(!f){
  const row=h.scores?.find(r=>r[4]===day&&(r[0]===winner||r[1]===winner)&&!r[10]);
  if(row)f=modWorldSeasonRecord.scoreRecord(row);
 }
 if(!f)return;
 const name=id=>h.track32?.clubs?.[id]?.[2]||clubName(w,id);
 const i=f.h===winner?0:1,other=i?f.h:f.a;
 if(f.sc[i]<=f.sc[1-i]||!name(other)||!item.title.endsWith('van '+name(other)+' met '+f.sc[i]+'–'+f.sc[1-i]+'.'))return;
 item.teams=[f.h,f.a];
 item.title=fixtureHeadline49(f,name);
 item.source=['Jaarboek',modUiRivalry.rivalry(f.h,f.a)].filter(Boolean).join(' · ');
 item.link=archived32(h,f.h,f.a,day);
}
// The national cup is stored under the country name. Trust the winner
// register, including for a shoot-out. Do not infer a title from a score.
function trophy346(item,f,winners,name){
 if(f.stage!==5||!['cup','euro','supercup'].includes(f.type))return;
 const key=f.type==='euro'?modWorldCompetitions.euros[f.code]:f.code;
 const winner=winners?.[key];
 if(!winner||![f.h,f.a].includes(winner)||f.winner&&f.winner!==winner||!name(winner))return;
 item.highlight='Prijs';
 item.title+=' · '+(f.type==='cup'?'Bekerwinnaar':'Winnaar')+' · '+name(winner);
}
// Keep the actual day and both teams of an archived final, even after
// the short news feed has rolled over. Do not duplicate its existing link.
function finals346(w,history,items){
 const links=new Map(items.filter(r=>r.link&&r.kind==='Competitie').map(r=>[r.link,r]));
 for(const [year,h] of history){
  if(year>=w.year)continue;
  const name=id=>h.track32?.clubs?.[id]?.[2]||clubName(w,id);
  for(const [key,winner] of Object.entries(h.winners||{})){
   if(!winner||!h.clubs?.[winner])continue;
   const result=modUiTournamentPanels.final33(h,key);
   if(!result)continue;
   const {f,action}=result;
   if(!f.sc||!Number.isInteger(f.day)||!name(f.h)||!name(f.a))continue;
   const prior=links.get(action);
   const item=prior||{year,date:f.day,teams:[f.h,f.a],kind:'Competitie',link:action,
    title:fixtureHeadline49(f,name),source:'Jaarboek · Finale · '+(f.type==='cup'?'Beker van ':'')+key};
   trophy346(item,f,h.winners,name);
   if(!prior&&item.highlight){items.push(item);links.set(action,item)}
  }
 }
}
function highlight346(r){
 if(r.highlight)return r.highlight;
 if(r.kind==='Competitie'){
  if(r.title.includes(' · Landskampioen')||r.title.includes(' en Landskampioen'))return 'Prijs';
  if(r.title.includes(' · Promotie naar '))return 'Promotie';
  if(r.title.includes(' · Degradatie naar '))return 'Degradatie';
 }
 if(r.kind==='Transfers'&&r.source!=='Transferregister')return 'Uitgelicht';
 if(r.kind==='Trainers'&&/\b(ontslaat|ontslagen|ontslag)\b/i.test(r.title))return 'Ontslag';
 if(['Bestuur','Toezicht'].includes(r.kind)&&/ · (?:Failliet(?:\.| verklaard\b)|Faillissement(?: · |$))/.test(r.title))return 'Faillissement';
 return '';
}
function events(w){
 const items=[],recorded=new Map(),future=new Map(),seen=new Set();
 const history=new Map((w.history||[]).map(h=>[h.year,h]));
 let first=w.year;
 // The yearbook retains a selection of older headlines. Reuse these after
 // they leave the live feed. Never count the same headline twice.
 const addNews=([year,date,kind,title,team='',id='',minute346],register=false)=>{
  const key=JSON.stringify([year,date,kind,title,team,id]);
  if(typeof title!=='string'||!title.trim()||!Number.isInteger(year)||!Number.isInteger(date)||
   year>w.year||year===w.year&&date>w.day||seen.has(key))return;
  seen.add(key);
  const old=history.get(year),link=id?'story20:'+id:
    old?.clubs?.[team]?'old20:'+year+':'+team:w.teams[team]?'clubview:'+team:
    kind==='Interlands'?'go15:Interlands:Toernooien':'';
  // A double used to read, for example, “Duitsland en Landskampioen”.
  if(old&&kind==='Competitie'&&team){
   const country=old.track32?.clubs?.[team]?.[0]||club(w,team)?.country;
   if(country&&old.winners?.[country]===team){
    const labels=title.split(' · '),awards=labels.at(-1).split(' en ');
    if(labels.length>1&&awards.includes(country)){
     labels[labels.length-1]=awards.map(k=>k===country?'Beker van '+k:k).join(' en ');
     title=labels.join(' · ');
    }
   }
  }
  const item={year,date,kind,title,...(Number.isInteger(minute346)?{minute346}:{}),teams:team?[team]:[],source:old?'Jaarboek':'Wereldnieuws',link};
  // Finance is a second view of a public source, never a copy in the
  // save. Retain the original board and licensing filters as well.
  if(kind==='Toezicht'||kind==='Bestuur'&&/€|aandeelhouder|aandelen|overgenomen|herstartkrediet/i.test(title)){
   item.financial=true;
   const source=kind==='Toezicht'&&!title.includes('aandelenuitgifte')?'Licentiecommissie':'Bestuur';
   item.source=(register?'Register · ':old?'Jaarboek · ':'')+source;
   if(kind==='Toezicht'&&w.teams[team])item.link='toezicht11:club:'+team;
  }
  if(old&&kind==='Competitie'&&team&&title.includes(' wint '))archivedResult49(w,old,item);
  items.push(item);
  if(kind==='Transfers'&&id){
   first=Math.min(first,year);
   recorded.set([year,date,id,team].join('/'),item);
  }
 };
 for(const row of w.globe20.news)addNews(row);
 for(const past of w.globe20.yearly||[])for(const row of past.news||[])addNews(row);
 // The short feed may have rolled over. Each published ruling can still
 // be read from the public register, with the original date and name.
 // Do not infer a past reason from the club's current financial outlook.
 for(let i=(w.decisions11?.length||0)-1;i>=0;i--){
  const q=w.decisions11[i];
  if(!q?.name||!q.title||!q.id)continue;
  const title=q.name+' · '+q.title+(q.points?' (−'+q.points+' pt)':'')+(q.reason?' · '+q.reason:'');
  addNews([q.year,q.day,'Toezicht',title,q.id],true);
 }
 for(const [year,date,key,played,h,a,id,title] of w.globe20.interviews32||[]){
  if(year>w.year||year===w.year&&date>w.day)continue;
  const link=year===w.year?'report:'+key:archived32(history.get(year),h,a,played);
  items.push({year,date,kind:'Interview',title,teams:[h,a],source:'Interview · trainer van '+
   (history.get(year)?.track32?.clubs?.[id]?.[2]||clubName(w,id)),link});
 }
 // Also show ordinary transfers, not just the large deals in the headlines.
 for(const [year,date,id,name,from,to,fee,type,rating,minute346] of w.globe20.transfers||[]){
  if(year<first)break;
  if(year>w.year||year===w.year&&date>w.day)continue;
  const reported=recorded.get([year,date,id,to].join('/'));
  // A headline can survive the year boundary. Keep the seller in its
  // filters after the archive has been packed and reloaded as well.
  if(reported){
   reported.teams.push(from);
   if(loan(type))reported.source+=' · Huur';
   continue;
  }
  if(year<w.year)continue;
  const dest=clubName(w,to),origin=clubName(w,from);
  if(!dest)continue;
  // A transfer can outlive the short news queue. Reconstruct only its
  // public details, never the scouting value or a guessed historic fee.
  const major=modWorldDeals.majorDeal346(fee,rating);
  const price=major&&Number.isFinite(fee)&&fee>0?' · '+modWorldMarket.cash(fee):'';
  items.push({year,date,...(Number.isInteger(minute346)?{minute346}:{}),...(major?{highlight:'Uitgelicht'}:{}),
   kind:'Transfers',title:name+(loan(type)?' op huurbasis naar ':' naar ')+dest+
    (origin?' · van '+origin:from==='free'?' · transfervrij':'')+price,
   teams:[from,to],source:'Transferregister',link:'story20:'+id});
 }
 const headlines=new Map(),name=id=>clubName(w,id);
 for(const r of items)if(r.kind==='Competitie'&&r.year===w.year&&r.teams.length&&r.title.includes(' wint '))
  headlines.set([r.date,r.teams[0]].join('/'),r);
 for(const f of w.fixtures){
  if(!club(w,f.h)||!club(w,f.a))continue;
  if(!f.sc){
   if(!f.withdrawn22&&!w.finished&&f.day>=w.day)for(const id of [f.h,f.a])
    if(!future.has(id)||future.get(id).day>f.day)future.set(id,f);
   continue;
  }
  if(f.day>w.day)continue;
  const label=modUiRivalry.label(w,f);
  const winner=f.sc[0]===f.sc[1]?null:f.sc[0]>f.sc[1]?f.h:f.a;
  const prior=winner&&headlines.get([f.day,winner].join('/'));
  const merge=prior&&prior.title.includes('van '+clubName(w,winner===f.h?f.a:f.h)+' met ');
  const row=merge?prior:{year:w.year,date:f.day,kind:'Competitie'};
  row.teams=[f.h,f.a];
  row.title=fixtureHeadline49(f,name);
  trophy346(row,f,w.winners,name);
  row.source=[occasion32(f),label].filter(Boolean).join(' · ');
  row.link='report:'+f.id;
  if(!merge)items.push(row);
 }
 finals346(w,history,items);
 // One scheduled match per club is enough to give a fresh career a real
 // fixture list. Keep the date of the game separate from reported results.
 const schedule=[...new Set(future.values())].sort((a,b)=>a.day-b.day).map(f=>({
  year:w.year,date:f.day,kind:'Competitie',teams:[f.h,f.a],source:(f.postponedFor?'Verplaatst':'Gepland')+' · '+[occasion32(f),modUiRivalry.label(w,f)].filter(Boolean).join(' · '),
  title:clubName(w,f.h)+' – '+clubName(w,f.a),link:'clubpage:'+(f.a===myClub(w)||!w.teams[f.h]?f.a:f.h)+':schedule'}));
 for(const row of items){
  const label=highlight346(row);
  if(label)row.highlight=label;
 }
 // Highlight is a tie-breaker, not permission to hide a later event behind
 // an older one. Undated times stay blank on screen, also in old seasons.
 return items.sort((a,b)=>b.year-a.year||b.date-a.date||
  (b.minute346??0)-(a.minute346??0)||Number(!!b.highlight)-Number(!!a.highlight)).concat(schedule);
}

function year32(w,club){
 const h=w.history?.[0],t=h?.clubs?.[club];
 if(!h||!club)return '';
 const facts=t?[]:modUiCompetitionGuide.archiveLines49(w,h,club);
 if(!t&&!facts.length)return '';
 const name=h.track32?.clubs?.[club]?.[2]||clubName(w,club);
 if(t?.unregistered49)facts.push('Niet ingeschreven · failliet op dag '+t.withdrawn11);
 else if(t?.withdrawn11)facts.push('Teruggetrokken');
 else if(t?.uncontested22)facts.push('Geen tegenstander in de wachtcompetitie');
 else if(t?.place&&t.division!=null)facts.push(divName(t.division)+' · plaats '+t.place);
 if(t?.staff20?.[0])facts.push('Trainer bij afsluiting · '+t.staff20[0]);
 if(Number.isFinite(t?.staff20?.[2]))facts.push('Supportersvertrouwen · '+t.staff20[2]+'/100');
 const board=h.club===club&&!h.unemployed20&&h.board;
 if(Number.isFinite(board?.trust))facts.push('Bestuursvertrouwen · '+board.trust+'/100');
 if(board)for(const g of board.goals||[])facts.push(g.label+' · '+(g.met?'behaald':g.final?'gemist':'lopend'));
 if(!facts.length)return '';
 return '<details class="newsSource"><summary>Terugblik · S'+h.year+' · '+esc(name)+'</summary>'+
  facts.map(text=>'<small>'+esc(text)+'</small>').join('')+
  btn('old20:'+h.year+':'+esc(club),'Jaarboek en wedstrijden','newsItem')+'</details>';
}
// Articles use the same event object as the headline. Reading the home
// feed must never generate rumours or make decisions on a club's behalf.
function cover346(r){
 return r.highlight==='Prijs'?'trophy':r.kind==='Transfers'||r.kind==='Contract'?'contract':r.financial?'money':
  r.kind==='Bestuur'||r.kind==='Trainers'?'office':r.kind==='Competitie'?'field':'ball';
}
// Older reports only store a club and a headline. A name match alone
// cannot identify a coach. Require a recorded spell on the reported day.
function coaches346(w,r){
 if(r.kind!=='Trainers'||!w.hall32?.spells||!Number.isInteger(r.date))return [];
 const at=hall32.stamp({year:r.year,aug16:r.year===w.year?w.aug16:r.year<=w.lastAug16},r.date);
 const names=new Map();
 for(const spell of w.hall32.spells){
  if(spell.national||spell.owner||!r.teams.includes(spell.c)||spell.start>at||(spell.end??Infinity)<at)continue;
  const name=w.hall32.names[spell.id];
  if(!name||!w.hall32.people[spell.id]||!r.title.includes(name))continue;
  const [before,after]=r.title.split(name);
  if(/[\p{L}\p{N}]$/u.test(before)||/^[\p{L}\p{N}]/u.test(after))continue;
  if(!names.has(name))names.set(name,new Set());
  names.get(name).add(spell.id);
 }
 return [...names].flatMap(([name,ids])=>ids.size===1?[{name,id:[...ids][0]}]:[]);
}
function read346(w,r){
 const ids=[...new Set(r.teams)].filter(id=>w.teams[id]||w.defunct22?.[id]);
 const related=ids.filter(id=>r.link!=='clubview:'+id).map(id=>btn('clubview:'+esc(id),
  modUiShared.crest(club(w,id))+esc(clubName(w,id)),'club346')).join('');
 const staff=coaches346(w,r).map(({name,id})=>btn('bio32:'+esc(encodeURIComponent(id))+':Profiel',
  'Trainer · '+esc(name)+' ›','club346')).join('');
 const route=r.link?.split(':')[0];
 const action={clubview:'Clubprofiel',story20:'Speler en loopbaan',report:'Wedstrijdverslag',clubpage:'Bekijk programma',toezicht11:'Financieel toezicht',old20:'Clubhistorie'}[route]||'Bekijk details';
 const content='<article class="story346"><div class="cover346 '+cover346(r)+'"><strong>'+esc(r.kind)+'</strong></div>'+
  '<small>S'+r.year+' · '+esc(day(w,r.year,r.date)+modWorldMarket.clock346.stamp(r))+' · '+esc(r.source)+'</small><h3>'+esc(r.title)+'</h3>'+
  (r.link?btn(esc(r.link),action+' ›','primary wide') : '')+staff+related+'</article>';
 modUiShared.modal('Clubnieuws',content);
 const d=document.getElementById('sheet');
 for(const b of d.querySelectorAll('.story346 button'))b.onclick=()=>{
  if(!/^(go15|old20):/.test(b.dataset.act))modUiShared.return345(null,()=>read346(w,r),'Nieuwsbericht');
 };
}
function digest346(w,t,digest){
 // Exclude the archive from the dashboard. Use scheduled games only
 // when there are no recent headlines, and label them as fixtures.
 const items=events({...w,history:[],globe20:{...w.globe20,yearly:[]}}).filter(r=>r.year===w.year);
 const local=r=>r.teams.some(id=>w.teams[id]?.country===t.country&&w.teams[id]?.division===t.division);
 const today=items.filter(r=>r.date<=w.day&&!/^(Gepland|Verplaatst)/.test(r.source));
 const pick=[...new Set([today.find(r=>r.teams.includes(t.id)),today.find(local),...today,...items.filter(local)])].filter(Boolean).slice(0,3);
 digest.innerHTML=pick.map((r,i)=>{
  const planned=/^(Gepland|Verplaatst)/.test(r.source);
  const own=r.teams.includes(t.id);
  const tag=planned?'Programma':own?'Mijn club':local(r)?divName(t.division):r.kind;
  const clubId=own?t.id:r.teams.find(id=>w.teams[id]);
  const image=clubId?modUiShared.crest(w.teams[clubId]):'';
  // Use a compact headline on the narrow home card. The article, search
  // and archive keep the full announcement from the ownership transaction.
  const headline=r.title.replace(/ krijgt een nieuwe meerderheidsaandeelhouder\.$/,' · Meerderheid in nieuwe handen');
  return '<button type="button" class="headline346" data-read346="'+i+'"><i class="cover346 '+cover346(r)+'">'+image+'</i>'+
   '<span><small><em>'+esc(tag)+'</em> '+esc(day(w,r.year,r.date)+modWorldMarket.clock346.stamp(r))+'</small><b>'+esc(headline)+'</b></span></button>';
 }).join('')||'<p class="muted">Nog geen berichten dit seizoen.</p>';
 for(const button of digest.querySelectorAll('[data-read346]'))button.onclick=()=>read346(w,pick[+button.dataset.read346]);
}
function screen(){
 return '<section id="worldNews" aria-label="Nieuwsfilters"><div id="front346"></div><input id="findNews346" type="search" aria-label="Zoek in het nieuws" placeholder="Zoek in het nieuws…" maxlength="80"><div id="list346"></div></section>';
}
// The reader's filters survive opening a dossier or changing offices.
// A different career starts with its own defaults.
let view32;
function bind(w){
 const digest=document.querySelector('.feed346');
 if(digest)digest346(w,w.teams[w.club],digest);
 const container=document.getElementById('worldNews');if(!container)return;
 const items=events(w),rumours=reports(w),teams=Object.values(w.teams);
 const own=w.teams[myClub(w)],countries=[...new Set(teams.map(t=>t.country))].sort();
 let scope=own?'Mijn club':'Wereld',country=own?.country||countries[0],tier=own?.division??0;
 let topic='',rumourView=false,page=0,date='',search='';
 const stamp=r=>r.year+'/'+(r.date??r.day);
 const dates=Array.from(new Map([...items,...rumours].map(r=>[stamp(r),[r.year,r.date??r.day]])).entries())
  .sort(([,a],[,b])=>b[0]-a[0]||b[1]-a[1]);
 if(view32?.id===w.id){
  ({scope,country,tier,topic,rumourView,page,date,search=''}=view32);
  if(!dates.some(([d])=>d===date))date='';
  if(!countries.includes(country))country=own?.country||countries[0];
 }
 const choose=(key,label,list,value)=>'<label>'+label+'<select data-news="'+key+'">'+options(list,String(value))+'</select></label>';
 const tab=(key,label,yes)=>'<button data-front="'+esc(key)+'" aria-pressed="'+yes+'">'+esc(label)+'</button>';
 function draw(){
  const watched=follows(w);
  const yearbooks=new Map((w.history||[]).map(h=>[h.year,h]));
  const normal=s=>s.toLocaleLowerCase('nl').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const words=normal(search.trim()).split(/\s+/).filter(Boolean);
  const matches=(ids,r)=>!words.length||words.every(q=>normal([r.name,r.kind,r.title,r.status,...ids.map(id=>club(w,id)?.name)].join(' ')).includes(q));
  const allow=(ids,r)=>matches(ids,r)&&(!date||stamp(r)===date)&&(scope==='Wereld'||ids.some(id=>{
   if(scope==='Gevolgd')return watched.has(id);
   if(scope==='Mijn club')return own&&id===own.id;
   const old=yearbooks.get(r.year)?.track32?.clubs?.[id];
   const t=club(w,id);
   return (old?.[0]||t?.country)===country&&(scope==='Land'||(old?.[1]??t?.division)===tier);
  }));
  const relevant=rumours.filter(r=>allow([r.from,r.to],r));
  const result=rumourView?relevant:items.filter(i=>allow(i.teams,i)&&(!topic||i.kind===topic||topic==='Financiën'&&i.financial));
  const size=12,last=Math.max(0,Math.ceil(result.length/size)-1);
  page=Math.min(last,Math.max(0,page));
  view32={id:w.id,scope,country,tier,topic,rumourView,page,date,search};
  const press=rumourView?'<details class="newsSource"><summary>Hoe vaak kloppen de bronnen?</summary>'+
   sources.map((s,i)=>'<p><b>'+s+'</b> · '+score(rumours,i)+'</p>').join('')+
   '<p>Bij je bezoek aan Nieuws leest de clubcorrespondent je open biedingen. De marktredactie ziet wie je eigen spelers volgt. Per speler loopt één bericht. Een bod gaat bij publicatie voor op losse interesse. Alleen een definitieve transfer naar de genoemde club binnen de aangegeven termijn telt. Huur en voorcontracten vallen erbuiten. De uitslag beoordeelt alleen de voorspelling. Een eerder bod of blijk van belangstelling kan echt zijn, ook als de speler niet tekent.</p>'+
   '<p>De score telt afgeronde berichten uit alle landen op dit toestel. Naast lopende berichten blijven de 100 recentste oudere berichten bewaard.</p></details>':'';
  const empty=scope==='Gevolgd'&&!watched.size?'Open een club via Clubprestige en kies ‘Volg club in Nieuws’.':
   scope==='Mijn club'&&!own?'Je hebt nu geen club. Kies een land of volg een club.':
    rumourView?'Voor deze keuze zijn nog geen geruchten vastgelegd.':'Geen berichten in deze selectie.';
  const followed=scope==='Gevolgd'&&watched.size?'<div class="newsFollowed">'+[...watched].map(id=>
   btn('clubview:'+esc(id),esc(w.teams[id].name))).join('')+'</div>':'';
  function article(r){
   if(rumourView){
    const status=r.status,where=clubName(w,r.to)||'de beoogde club';
    return '<article><small>'+sources[r.source]+' · S'+r.year+' · '+day(w,r.year,r.day)+'</small>'+
     '<b>Verwachting · '+esc(r.name)+' naar '+esc(where)+' uiterlijk '+day(w,r.year,r.due)+'</b>'+
     '<small>'+(r.source===0?'Signaal · open bod':'Signaal · belangstelling')+' · '+esc(score(rumours,r.source))+'</small>'+
     '<strong class="newsVerdict">'+status+(r.signed!=null?' · ingeschreven '+day(w,r.year,r.signed):'')+'</strong><div class="actions">'+btn('story20:'+esc(r.id),esc(r.name)+' · Loopbaan','tiny')+
     [...new Set([r.from,r.to])].filter(id=>w.teams[id]).map(id=>btn('clubview:'+esc(id),
       modUiShared.crest(w.teams[id])+esc(clubName(w,id)),'club346')).join('')+'</div></article>';
   }
   const badge=r.highlight?'<span class="newsBadge346">'+esc(r.highlight)+'</span> ':'';
   const text='<small>'+badge+esc(r.source)+' · S'+r.year+' · '+day(w,r.year,r.date)+modWorldMarket.clock346.stamp(r)+'</small><b>'+esc(r.title)+'</b>';
   return '<div class="edition346"><button type="button" class="open346" data-read346="'+part.indexOf(r)+'" aria-label="Lees bericht · '+esc(r.title)+'"><i class="cover346 '+cover346(r)+'"></i></button>'+
    (r.link?btn(esc(r.link),text,'newsItem'):'<button type="button" data-read346="'+part.indexOf(r)+'">'+text+'</button>')+'</div>';
  }
  // Keep pagination in units of messages. Group only completed events
  // on the current page. Scheduled pairings remain individually visible.
  const part=result.slice(size*page,size*(page+1)),groups=new Map();
  // Identical financial headlines may be separate rulings on different
  // dates. Keep the latest one prominent and let readers open each date.
  const editions=new Map(),also=new Map();
  for(const r of part){
   if(r.financial){
    const same=JSON.stringify([r.kind,r.title,r.teams]),first=editions.get(same);
    if(first){
     if(!also.has(first))also.set(first,[]);
     also.get(first).push(r);
     continue;
    }
    editions.set(same,r);
   }
   const key=!rumourView&&r.date<=(r.year<w.year?Infinity:w.day)?stamp(r)+'/'+(r.minute346??'')+'/'+r.kind:r;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(r);
  }
  const rows=[...groups.values()].map(list=>{
   const r=list[0],all=list.map(item=>{
    const others=also.get(item);
    return article(item)+(others?'<details><summary>Dezelfde kop op '+others.length+
     (others.length===1?' eerdere datum':' eerdere datums')+'</summary>'+others.map(article).join('')+'</details>':'');
   }).join('');
   return list.length<3?all:'<details open><summary>'+esc(r.kind)+' · '+day(w,r.year,r.date)+
    ' · '+list.length+' op deze pagina</summary><div class="newsList">'+all+'</div></details>';
  }).join('');
  const pagination=last?'<div class="newsPages">'+(page?tab('back','Vorige',false):'<span></span>')+
   '<small>'+(page+1)+' / '+(last+1)+'</small>'+(page<last?tab('next','Volgende',false):'')+'</div>':'';
  const lead=part[0];
  const front=!rumourView&&lead?'<button type="button" class="lead346 '+cover346(lead)+'" data-read346="0"><small>'+esc(lead.highlight||lead.kind)+' · '+esc(day(w,lead.year,lead.date)+modWorldMarket.clock346.stamp(lead))+'</small><b>'+esc(lead.title)+'</b><span>'+esc(lead.source)+' ›</span></button>':'';
  container.querySelector('#front346').innerHTML=front;
  container.querySelector('#list346').innerHTML='<div class="newsTabs">'+tab('stories','Nieuws',!rumourView)+tab('claims','Geruchten · '+relevant.length,rumourView)+'</div>'+
   '<div class="newsScope">'+choices.map(s=>tab(s,s,s===scope)).join('')+'</div>'+
   '<div class="newsSelect">'+(['Land','Divisie'].includes(scope)?choose('country','Land',countries.map(c=>[c,c]),country):'')+
   (scope==='Divisie'?choose('tier','Divisie',[0,1,2,3,4].map(d=>[String(d),divName(d)]),tier):'')+
   (rumourView?'':choose('topic','Onderwerp',[['','Alles'],...topics.map(t=>[t,t])],topic))+
   choose('date','Datum',[['','Alle datums'],...dates.map(([key,[y,d]])=>[key,'S'+y+' · '+day(w,y,d)])],date)+'</div>'+
   followed+(!rumourView&&scope==='Mijn club'&&!date&&!topic&&own?press32(w)+year32(w,own.id):'')+press+'<small class="newsCount" role="status">'+(scope==='Mijn club'&&own?esc(own.name)+' · ':'')+
   result.length+(result.length===1?' bericht':' berichten')+'</small>'+
   '<div class="newsList">'+(rows||'<p>'+empty+'</p>')+'</div>'+pagination+
   '<small>Gevolgde clubs en geruchten blijven op dit apparaat bij deze carrière.</small>';
  for(const button of container.querySelectorAll('[data-read346]'))button.onclick=()=>read346(w,part[+button.dataset.read346]);
 }
 container.querySelector('#findNews346').value=search;
 container.oninput=e=>{
  if(e.target.id!=='findNews346')return;
  const input=e.target;search=input.value;page=0;
  // Keep the search field mounted while typing, including on Android.
  draw();

 };
 container.onchange=e=>{
  if(!e.target.dataset.news)return;
  const field=e.target;
  if(field.dataset.news==='country')country=field.value;
  if(field.dataset.news==='tier')tier=+field.value;
  if(field.dataset.news==='topic')topic=field.value;
  if(field.dataset.news==='date')date=field.value;
  page=0;draw();
  container.querySelector('[data-news="'+field.dataset.news+'"]')?.focus({preventScroll:true});
 };
 container.onclick=e=>{
  const key=e.target.closest('button[data-front]')?.dataset.front;if(!key)return;
  if(key==='next'||key==='back'){
   page+=key==='next'?1:-1;draw();
   container.querySelector('.newsCount').scrollIntoView({block:'start'});return;
  }
  if(choices.includes(key))scope=key;
  else rumourView=key==='claims';
  page=0;draw();
  container.querySelector('[data-front="'+key+'"]')?.focus({preventScroll:true});
 };
 container.refreshNews=draw;
 draw();
}
return {day,followButton,toggle,coaches346,events,reports,score,screen,bind,details32,question32,publish32,year32};
})();
