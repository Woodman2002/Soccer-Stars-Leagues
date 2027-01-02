// Device-only bookmarks per save. Club bookmarks share the News preference.
// A player bookmark is independent of the transfer desk and a scout's report.
const pinKey49={club:'following',player:'savedPlayers49',league:'savedLeagues49'};
function pins49(kind){
 const saved=modUiSaves.preferences(w.id)[pinKey49[kind]];
 return new Set(Array.isArray(saved)?saved.filter(x=>typeof x==='string'&&x.length):[]);
}
function leaguePin49(key){
 const [code,type,...extra]=key.split('/');
 const country=modDataNations.byCode[code]?.n;
 if(extra.length||LEAGUE[country]!==code||!/^([0-4]|cup)$/.test(type))return;
 return {country,type,title:country+' · '+(type==='cup'?'Beker':divName(+type))};
}
function star49(kind,id){
 if(w.custom||!w.id||!id)return '';
 const on=pins49(kind).has(id);
 const label=kind==='player'?'speler':'competitie';
 return '<button class="star49" data-act="pin49:'+kind+':'+esc(encodeURIComponent(id))+'" aria-pressed="'+on+'">'+
  '<span aria-hidden="true">'+(on?'★':'☆')+'</span> '+(on?'Uit favorieten halen':'Bewaar '+label+' bij favorieten')+'</button>';
}
const leagueStar49=type=>star49('league',LEAGUE[nation]+'/'+type);
function pinList49(){
 const players=pins49('player'),clubs=pins49('club'),leagues=pins49('league');
 const row=(kind,id,title,detail,action)=>{
  const label='<b>'+esc(title)+'</b><small>'+esc(detail)+'</small>';
  const content=action?btn(esc(action),label):'<div>'+label+'</div>';
  return '<div class="pin49">'+content+'<button data-act="unpin49:'+kind+':'+esc(encodeURIComponent(id))+
   '" aria-label="'+esc(title)+' uit favorieten halen">Verwijder</button></div>';
 };
 // Resolve once when the list is opened. A transfer changes the displayed
 // club, never the ID. A retired player still links to the career archive.
 const current=new Map();
 if(players.size){
  const keep=(p,t)=>{if(players.has(p.id))current.set(p.id,[p.name,t?.name||modUiPlayerProfile.unattached49(w,p,'Zonder club')])};
  for(const t of Object.values(w.teams)){
   for(const p of t.roster)keep(p,t);
   for(const p of t.intake14?.players||[])keep(p,t);
  }
  for(const p of w.free)keep(p);
  for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])keep(p,n.employer42);
  for(const [id,title] of w.globe20?.retired||[])if(players.has(id)&&!current.has(id))current.set(id,[title,'Loopbaan beëindigd']);
 }
 const group=(title,ids,draw)=>ids.size?'<h3>'+title+'</h3>'+Array.from(ids,draw).join(''):'';
 return quiet('Op dit apparaat, binnen deze carrière. Clubs volg je ook in Nieuws. Een favoriete speler komt niet op de scoutinglijst.')+
  group('Clubs',clubs,id=>{
   const t=w.teams[id]||w.defunct22?.[id];
   return row('club',id,t?.name||'Club niet beschikbaar',w.teams[id]?t.country+' · '+divName(t.division):'Archief',t&&'clubview:'+id);
  })+
  group('Spelers',players,id=>{
   const info=current.get(id);
   return row('player',id,info?.[0]||'Speler niet beschikbaar',info?.[1]||'Geen dossier gevonden',info&&'story20:'+id);
  })+
  group('Competities',leagues,id=>{
   const l=leaguePin49(id);
   return row('league',id,l?.title||'Competitie niet beschikbaar',l?'Open competitie':'',l&&'openLeague49:'+encodeURIComponent(id));
  })+
  (!players.size&&!clubs.size&&!leagues.size?quiet('Volg een club in het clubdossier of bewaar een speler bij Loopbaan. Een competitie bewaar je bij de stand, beker of wachtkamer.'):'');
}
function pinMenu49(){
 return '<details id="pins49"><summary>'+ico("star")+'Mijn favorieten</summary><div></div></details>';
}
function refreshPins49(){
 const saved=$('#pins49');
 if(saved?.open)saved.querySelector('div').innerHTML=pinList49();
}
function handlePin49(k,kind,raw,button){
 if(w.custom||!w.id)return;
 let id;
 try{id=decodeURIComponent(raw||'')}catch{return}
 if(!id)return;
 if(k==='openLeague49'){
  const dest=leaguePin49(id);
  if(!dest||!pins49('league').has(id))return;
  nation=dest.country;
  if(dest.type!=='cup')div=+dest.type;
  go15('Competities',dest.type==='cup'?'Beker':dest.type==='4'?'Wachtkamer':'Competitie');
  return;
 }
 if(!Object.hasOwn(pinKey49,kind))return;
 const ids=pins49(kind);
 if(k==='unpin49'||ids.has(id))ids.delete(id);
 else ids.add(id);
 const saved=modUiSaves.change(w.id,{[pinKey49[kind]]:[...ids]});
 if(k==='pin49'&&button){
  const holder=button.parentElement;
  button.outerHTML=star49(kind,id);
  holder.querySelector('.star49')?.focus({preventScroll:true});
  if(saved)toast(ids.has(id)?'Bewaard in Menu › Mijn favorieten':'Uit favorieten verwijderd');
 }
 refreshPins49();
 if(k==='unpin49')$('#pins49 summary')?.focus({preventScroll:true});
}
