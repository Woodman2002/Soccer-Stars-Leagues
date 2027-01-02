// ui/rivalry.js
const modUiRivalry=(()=>{
 const {esc,btn,crest}=modUiShared;
 const {games:activeGames,formerGames,primary}=modDataIdentity;
 const games=activeGames.concat(formerGames);
 const key=(a,b)=>[a,b].sort().join('/');
 const pairs=new Map(games.map(([a,b,label,kind,reason])=>[key(a,b),{a,b,label,kind,reason}]));
 const duel=(a,b)=>pairs.get(key(a,b));
 const rivalry=(a,b)=>duel(a,b)?.label||'';
 const near=(h,a,b)=>{
  const x=h.clubs?.[a],y=h.clubs?.[b];
  return x&&y&&!x.withdrawn11&&!y.withdrawn11&&x.division===y.division&&x.division<4&&
   x.place+y.place===3&&x.place!==y.place;
 };
 function contenders(w,a,b){
  return w.teams[a]?.country===w.teams[b]?.country&&w.history.slice(0,3).filter(h=>near(h,a,b)).length>=2;
 }
 function label(w,f){
  if(w.custom||!f||!w.teams[f.h]||!w.teams[f.a])return '';
  return rivalry(f.h,f.a)||(contenders(w,f.h,f.a)?'Sportieve concurrenten':'');
 }
 // A shootout decides who progresses. The score on the pitch stays
 // level. Count both archive formats and never include a walkover.
 function balance49(w,a,b){
  const balance=[0,0,0],seen=new Set();
  function add(year,h,v,x,y,day,type,forfeit){
   if(!(a===h&&b===v||a===v&&b===h)||forfeit||
      !['league','cup','euro','wait','playoff','supercup'].includes(type))return;
   const stamp=year+'/'+day+'/'+h;
   if(Number.isFinite(day)){
    if(seen.has(stamp))return;
    seen.add(stamp);
   }
   balance[1-Math.sign(a===h?x-y:y-x)]++;
  }
  for(const f of w.fixtures||[])if(f.sc)add(w.year,f.h,f.a,...f.sc,f.day,f.type,f.forfeit14);
  for(const y of w.history){
   for(const f of y.reports||[])if(f.sc)add(y.year,f.h,f.a,...f.sc,f.day,f.type,f.forfeit14);
   for(const r of y.scores||[])if(r[0]===a||r[0]===b)add(y.year,r[0],r[1],r[2],r[3],r[4],r[5],r[10]);
  }
  return balance;
 }
 function record49(w,a,b){
  const [won,drawn,lost]=balance49(w,a,b);
  return won+drawn+lost?won+' gewonnen · '+drawn+' gelijk · '+lost+' verloren':'Nog geen officiële duels';
 }
 function links(w,t){
  const id=t.id,ids=primary[id]||[];
  const card=(other,caption)=>{
   const team=w.teams[other];
   return team?btn('clubpage:'+other+':identity',crest(team)+'<span><b>'+esc(team.name)+'</b><small>'+esc(caption)+'</small><small>'+record49(w,id,other)+'</small></span>›','prLink'):'';
  };
  const main=ids.map(x=>card(x,duel(id,x).label+' · '+duel(id,x).reason)).join('');
  // Keep the club's own shortlist. The other end of every historical
  // pairing must remain accessible even if its own shortlist is full.
  const other=games.filter(([a,b])=>id===a||id===b).map(([a,b,n,,why])=>{
   const opp=id===a?b:a;
   return ids.includes(opp)?'':card(opp,n+' · '+why);
  }).join('');
  const current=Object.keys(w.teams).filter(x=>x!==id&&!duel(id,x)&&contenders(w,id,x)).map(x=>card(x,'Meermalen samen eerste en tweede in de laatste drie seizoenen')).join('');
  return (main?'<h3>Historische rivalen</h3>'+main:'')+(other?'<details><summary>Andere historische duels</summary>'+other+'</details>':'')+
   (current?'<h3>Sportieve concurrentie</h3>'+current:'');
 }
 function banner(w,f){
  const name=label(w,f);if(!name)return '';
  const a=w.teams[f.h],b=w.teams[f.a],event=duel(f.h,f.a);
  const c=modUiPrestige.color;
  return '<aside class="prDerby" style="--home:'+c(a)+';--away:'+c(b)+'"><small>'+'<span aria-hidden="true">⚔︎</span> '+esc(event?.kind||'In deze carrière')+'</small><strong>'+esc(name)+'</strong><p>'+
   esc(event?.reason||'Deze clubs eindigden minstens tweemaal samen bovenaan als nummers één en twee in de laatste drie seizoenen.')+'</p><p>'+esc(a.name)+' in deze carrière<br><b>'+record49(w,a.id,b.id)+'</b></p></aside>';
 }
 return {rivalry,label,banner,links,contenders,duel,balance49};
})();
