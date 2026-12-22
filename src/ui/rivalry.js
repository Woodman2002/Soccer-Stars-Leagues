// ui/rivalry.js
const modUiRivalry=(()=>{
 const {esc,btn,crest}=modUiShared;
 const {games,primary}=modDataIdentity;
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
 function links(w,t){
  const id=t.id,ids=primary[id]||[];
  const card=(other,caption)=>{
   const team=w.teams[other];
   return team?btn('clubpage:'+other+':identity',crest(team)+'<span><b>'+esc(team.name)+'</b><small>'+esc(caption)+'</small></span>›','prLink'):'';
  };
  const main=ids.map(x=>card(x,duel(id,x).label+' · '+duel(id,x).reason)).join('');
  const derby=games.filter(([a,b,,kind])=>(id===a||id===b)&&kind.includes('derby')).map(([a,b,n])=>{
   const other=id===a?b:a;
   return ids.includes(other)?'':card(other,n);
  }).join('');
  const current=Object.keys(w.teams).filter(x=>x!==id&&contenders(w,id,x)).map(x=>card(x,'Meermalen samen eerste en tweede in de laatste drie seizoenen')).join('');
  return (main?'<h3>Historische rivalen</h3>'+main:'')+(derby?'<h3>Andere derby’s</h3>'+derby:'')+
   (current?'<h3>Sportieve concurrentie</h3>'+current:'');
 }
 function banner(w,f){
  const name=label(w,f);if(!name)return '';
  const a=w.teams[f.h],b=w.teams[f.a],event=duel(f.h,f.a);
  const c=modUiPrestige.color;
  return '<aside class="prDerby" style="--home:'+c(a)+';--away:'+c(b)+'"><small>'+esc(event?.kind||'In deze carrière')+'</small><strong>'+esc(name)+'</strong><p>'+
   esc(event?.reason||'Deze clubs eindigden minstens tweemaal samen bovenaan als nummers één en twee in de laatste drie seizoenen.')+'</p></aside>';
 }
 return {rivalry,label,banner,links,contenders,duel};
})();
