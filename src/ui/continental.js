// ui/continental.js
const modUiContinental=(()=>{
const {euros,table}=modWorldCompetitions;
const {europeanRates}=modWorldFinance;
const {cash}=modUiShared;
const {esc,crest}=modUiShared;

function tournamentView(w,standings,fixtureRow,only){
 const season=w.euroGroups.length;
 const intro=season?'':'<p>In seizoen één verdien je tickets. De drie Europese toernooien starten in seizoen twee.</p>';
 return intro+euros.map((name,k)=>{if(only!=null&&only!==k)return '';
  const groups=w.euroGroups[k]||[],fixtures=w.fixtures.filter(f=>f.type==='euro'&&f.code===String(k));
  const amount=x=>cash(Math.round(x*europeanRates[k]));
  const earnings=new Map();
  for(const f of fixtures)if(f.sc&&f.prizes)for(const [i,id] of [f.h,f.a].entries()){
   earnings.set(id,(earnings.get(id)||0)+(f.prizes[i]||0));
  }
  const ladder=[...earnings].sort((a,b)=>b[1]-a[1]).map(([id,total])=>{
   const t=w.teams[id];
   return '<button class="cash-rank'+(id===w.club?' own-club':'')+'" data-act="clubpage:'+esc(id)+':money">'+crest(t)+'<span>'+esc(t.name)+'</span><b>'+cash(total)+'</b></button>';
  }).join('');
  const guide='<details><summary>Prijzengeld'+(ladder?' per club':'')+'</summary><p>Startgeld '+amount(4300)+' · winst '+amount(550)+' · gelijk '+amount(180)+'</p><p>Halve finale '+amount(5200)+' · finale '+amount(6800)+'. De winnaar krijgt in de finale de titelbonus van '+amount(5000)+' in plaats van een wedstrijdpremie.</p>'+ladder+'</details>';
  const won=w.teams[w.winners[name]];
  const title='<div class="euro-cap"><small>'+(won?'Winnaar · '+esc(won.name):'Startgeld · '+amount(4300))+'</small><h3>'+name+'</h3>'+
   (earnings.has(w.club)?'<b>Al verdiend · '+cash(earnings.get(w.club))+'</b>':'')+'</div>';
  const rule=groups.length?'<p>'+(groups.length===4?'De vier groepswinnaars gaan':'De eerste twee van beide groepen gaan')+' naar de halve finales.</p><details><summary>Bij gelijke stand</summary><p>'+modUiCompetitionGuide.tieOrder49+
   ' Is de laatste plaats voor de halve finales nog onbeslist? Dan volgt een beslissingsduel.</p></details>':'';
  const poules=groups.map((g,gi)=>{
   const matches=fixtures.filter(f=>f.group===gi&&f.stage<3);
   return '<details'+(g.includes(w.club)?' open':'')+'><summary>Poule '+String.fromCharCode(65+gi)+(g.includes(w.club)?' · jouw club':'')+'</summary>'+
    standings(modWorldCompetitions.decided21(w,'euro:'+k+':'+gi,table(g.filter(id=>!w.teams[id].pending22),matches,w.teams)),null,false,matches)+
    g.filter(id=>w.teams[id].pending22).map(id=>'<p>'+esc(w.teams[id].name)+' · teruggetrokken</p>').join('')+matches.map(fixtureRow).join('')+w.fixtures.filter(f=>f.tie21==='euro:'+k+':'+gi).map(fixtureRow).join('')+'</details>';
  }).join('');
  const knockout=[3,4,5].map((stage,i)=>{
   const games=fixtures.filter(f=>f.stage===stage);
   return games.length?'<h4>'+['Halve finales · heen','Halve finales · terug','Finale'][i]+'</h4>'+games.map(fixtureRow).join(''):'';
  }).join('');
  return '<section class="europa cup-'+k+'">'+title+rule+guide+poules+knockout+'</section>';
 }).join('');
}

return {tournamentView};
})();
