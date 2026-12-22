// ui/opposition.js
const modUiOpposition=(()=>{
const {byId,crest,esc,modal,$,quantity,options}=modUiShared;
const {cutoff,report,limit}=modWorldOpposition;
const {dateLabel,fixtureName}=modWorldCareer;
const pct=(n,d)=>Math.round(n*100/d)+'%';
const decimal=n=>n.toLocaleString('nl-NL',{maximumFractionDigits:2});
const result=r=>r.gf===r.ga?'G':r.gf>r.ga?'W':'V';
function field(points){
 // Half-pitch from our own goal up to halfway, always attacking upwards.
 const spots=points.map(([x,y])=>'<circle cx="'+480*y+'" cy="'+(420-840*x)+'" r="25"/>').join('');
 return '<svg viewBox="-8 -8 496 451" role="img" aria-label="Vijf startposities met het eigen doel onderaan">'+
  '<rect width="480" height="420" fill="#115446"/><path fill="#ffffff0a" d="M0 70h480v70H0zM0 210h480v70H0zM0 350h480v70H0z"/>'+
  '<g fill="none" stroke="#92d1bd" stroke-width="4"><rect width="480" height="420" rx="8"/>'+
  '<path d="M167 0a73 73 0 0 0 146 0M92 420V302h296v118M164 420v16h152v-16"/></g>'+
  '<g fill="#eafff8" stroke="#072c28" stroke-width="6">'+spots+'</g></svg>';
}
function comparison(pair){
 const items=[['Via de band',s=>s.banks/s.turns],['Pogingen',s=>s.shots/s.turns],
  ['Op doel',s=>s.on/s.turns],['Op doel tegen',s=>s.against/s.faced]];
 return '<div class="compare37"><small>Gemiddeld per 100 zetten</small>'+
  items.map(([name,rate])=>{
   const bar=i=>{
    const v=pair[i].summary;
    const value=v?rate(v)*100:0;
    return '<span><b>'+(v?decimal(Math.round(value*10)/10):'–')+'</b><i><em style="width:'+value+'%"></em></i></span>';
   };
   return '<div>'+bar(0)+'<strong>'+name+'</strong>'+bar(1)+'</div>';
  }).join('')+'<small>Bij ‘Op doel tegen’ tellen de zetten van de tegenpartij.</small></div>';
}
function show(w,fixture,rival,actions='',focus=rival){
 const own=fixture.h===rival?fixture.a:fixture.h;
 const f=focus===rival?fixture:{h:own,a:focus};
 const ids=[f.h,f.a],team=id=>w.teams?.[id]||byId[id]||{name:id};
 const when=r=>w.games?'Ronde '+(r.day+1):'S'+r.year+' · '+dateLabel({year:r.year,aug16:r.aug16},r.day);
 const tag=w.games&&f.round!=null?w.title+' · ronde '+(f.round+1):f.day!=null?fixtureName(f)+' · '+dateLabel(w,f.day):'Ploegen vergelijken';
 const pair=ids.map(id=>report(w,id,cutoff(w,f)));
 const tabs=pair.map(({id,rows},s)=>{
  const t=team(id);
  const recent=rows.map(r=>'<i class="outcome'+result(r)+'">'+result(r)+'</i>').join('');
  return '<button data-team37="'+s+'" type="button">'+crest(t)+'<b>'+esc(t.name)+'</b>'+
   '<span>'+(recent||'Nog geen metingen')+'</span></button>';
 }).join('');
 const caption='Beide trainers zien maximaal '+limit+' gemeten duels per ploeg, nieuwste eerst.'+
  (w.finished||w.winner?'':' De huidige '+(w.games?'ronde':'speeldag')+' telt nog niet mee.');
 const pool=w.games?w.groups.flat():w.teams[own]?Object.keys(w.teams):Object.keys(w.elo||{});
 const others=pool.filter(id=>id!==own&&id!==rival).map(id=>[id,team(id).name]).sort((a,b)=>a[1].localeCompare(b[1],'nl'));
 const picker='<label>Vergelijk met<select>'+options([[rival,team(rival).name],...others],focus)+'</select></label>';
 modal('Analysecentrum','<div class="op37"><div class="tag37">'+esc(tag)+'</div><div class="pair37">'+tabs+'</div>'+
  (pair.some(t=>t.summary)?comparison(pair):'')+'<section aria-live="polite"></section><small class="note37">'+caption+'</small>'+picker+
  (actions&&focus===rival?'<div class="actions">'+actions+'</div>':'')+'</div>');
 const root=$('#sheet .op37'),pane=root.querySelector('section');
 root.querySelector('select').onchange=e=>show(w,fixture,rival,actions,e.target.value);
 const switches=root.querySelectorAll('[data-team37]');
 function select(s){
  switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s)));
  const {rows,summary:a,id}=pair[s];
  const title='<h3>'+esc(team(id).name)+'</h3>';
  if(!a){
   pane.innerHTML=title+'<p>Nog geen gespeelde duels met bruikbare metingen. Na de eerste speeldag zie je hier de schoten, het bandspel en de opstellingen.</p>';
   return;
  }
  const scores=rows.map(r=>{
   const names=[team(id).name,team(r.opponent).name];
   if(r.away)names.reverse();
   const goals=r.away?r.ga+'–'+r.gf:r.gf+'–'+r.ga;
   return '<div><b>'+esc(names.join(' – '))+'</b><strong>'+goals+'</strong>'+
    '<small>'+esc(when(r))+' · '+r.banks+'/'+r.turns+' via de band · '+(r.shots?r.on+'/'+r.shots+' op doel':'geen pogingen')+' · '+r.against+' op doel tegen uit '+quantity(r.faced,'zet','zetten')+(r.xg==null?'':' · '+decimal(r.xg/1000)+' xG')+'</small></div>';
  }).join('');
  const sum=k=>rows.reduce((n,r)=>n+r[k],0);
  const starts=rows.filter(r=>r.points);
  const advanced=r=>r.points.filter(([x])=>x>=.37).length;
  const high=starts.filter(r=>advanced(r)>=2).length;
  const trend=starts.length>1?'<p>Bij '+high+' van de '+starts.length+' aftrappen stonden minstens twee schijven voorin.</p>':'';
  pane.innerHTML=title+'<p>'+quantity(a.games,'duel')+' · '+sum('gf')+' voor en '+sum('ga')+' tegen<br>'+
   a.banks+' van '+quantity(a.turns,'zet','zetten')+' via de lange band ('+pct(a.banks,a.turns)+'). '+
   (a.shots?a.on+' van '+quantity(a.shots,'poging','pogingen')+' op doel.':'Geen doelpogingen.')+'</p>'+
   (a.games===1?'<small class="note37">Eén duel geeft nog geen vast beeld van de speelstijl.</small>':'')+trend+
   (starts.length?'<div class="field37"></div>':'<p>Voor deze duels zijn geen startposities bewaard.</p>')+
   '<details class="sources37"><summary>Wedstrijden bekijken · '+a.games+'</summary>'+scores+'</details>';
  function draw(i){
   const r=starts[i],box=pane.querySelector('.field37');
   const width=r.points.map(([,y])=>y);
   const buttons=starts.length<2?'':'<div><button aria-label="Nieuwere opstelling" '+(!i?'disabled':'')+'>‹</button><span>'+(i+1)+' / '+starts.length+'</span><button aria-label="Oudere opstelling" '+(i===starts.length-1?'disabled':'')+'>›</button></div>';
   box.innerHTML=field(r.points)+'<div><small>Aftrap · '+esc(when(r))+'</small><b>tegen '+esc(team(r.opponent).name)+'</b>'+
    '<span>'+pct(Math.max(...width)-Math.min(...width),1)+' veldbreedte</span><span>'+quantity(advanced(r),'schijf','schijven')+' voorin</span>'+buttons+'</div>';
   box.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>draw(j?i+1:i-1));
  }
  if(starts.length)draw(0);
 }
 switches.forEach((b,i)=>b.onclick=()=>select(i));
 select(Number(focus===f.a));
}
return {show};
})();
