// ui/round.js
const modUiRound=(()=>{
const {btn}=modUiShared;
function leagueView(fixtures,mode,round,stand,fixtureRow){
 const stages=[...new Set(fixtures.map(f=>f.stage))].sort((a,b)=>a-b);
 const tabs='<div class="seg">'+['Stand','Programma','Uitslagen'].map(key=>btn('roundtab:'+key,key,key===mode?'sel':'')).join('')+'</div>';
 if(mode==='Stand')return tabs+stand;
 const list=fixtures.filter(f=>mode==='Uitslagen'?f.sc:!f.sc).sort((a,b)=>a.day-b.day);
 if(!list.length)return tabs+'<p class="muted">'+(mode==='Uitslagen'?'Nog geen duels gespeeld.':'Geen resterende duels.')+'</p>';
 const groups=stages.filter(x=>list.some(f=>f.stage===x));
 const i=groups.includes(round)?groups.indexOf(round):mode==='Uitslagen'?groups.length-1:0;
 const move=(j,arrow)=>'<button data-act="round:'+groups[j]+'" '+(groups[j]==null?'disabled':'')+'>'+arrow+'</button>';
 return tabs+'<div class="roundbar">'+move(i-1,'‹')+'<b>Speelronde '+(groups[i]+1)+'</b>'+move(i+1,'›')+'</div>'+list.filter(f=>f.stage===groups[i]).map(fixtureRow).join('');
}

return {leagueView};
})();
