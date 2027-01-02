// The same shirt, figures and routes as on the team and player pages.
// Slot numbers stay internal. Games and marks refer to this season only.
const measurements345={
 rating:'Rating',fit:'Fitheid',mark:'Gem. cijfer',power:'Schotkracht',aim:'Precisie',mass:'Massa',stamina:'Conditie',time:'Actietijd'
};
function pitchStat345(w,t,p,key,national){
 if(!p)return '–';
 if(key==='rating')return overall(p);
 if(key==='fit')return modUiShared.fitness49(p.fit)+'%';
 if(key==='time')return modCorePlayers.timeContribution(p).toFixed(2).replace('.',',')+' s';
 if(key==='mark'){
  if(!national)return squad14.perf(w,t,p).grade?.toFixed(2).replace('.',',')??'–';
  const matches=(p.life20?.detail21||[]).filter(r=>r[0]===w.year&&r[2].startsWith('intl/')&&r[19]>0&&r[3]>(r[24]||0));
  const n=matches.reduce((v,r)=>v+r[3]-(r[24]||0),0);
  return n?(matches.reduce((v,r)=>v+r[19],0)/(10*n)).toFixed(2).replace('.',','):'–';
 }
 return p[key]??'–';
}
function surname345(p){
 if(!p)return 'Vrij';
 const name=p.name.trim().split(/\s+/);
 return (name.length>1?name.slice(1):name).join(' ');
}
const pitchIcon345=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
function editorMarkup345(testable,size){
 const adjust=modUiSubstitutions.tools17('editTools17',{reset:false});
 return '<section class="editor345" aria-label="Opstelling bewerken">'+
  '<div class="tacticBar345"><label>'+pitchIcon345('m12 3 2.8 6 6.7.7-5 4.7 1.3 6.5-5.8-3.3L6.2 21l1.3-6.5-5-4.7 6.7-.7Z')+
   '<select id="display345" aria-label="Statistiek in de selectie">'+options(Object.entries(measurements345),'rating')+'</select></label>'+
   '<div><small>Opstelling</small><b id="current31"></b></div>'+
   '<button type="button" id="zoom345" aria-label="Veld vergroten" aria-pressed="false">'+pitchIcon345('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5')+'</button></div>'+
  '<div id="pick31" aria-live="polite"></div>'+
  '<div class="work345">'+
   '<section class="group345" aria-label="Spelers"><h3>Selectie <span>('+size+')</span></h3>'+
    '<div class="roll345" tabindex="0" role="region" aria-label="Basis en wissels"><h4 id="base345">Basis</h4><div id="starter22"></div>'+
    '<div id="subs22"><h4>Wissels</h4><div id="reserves22"></div></div></div></section>'+
   '<div class="board345"><div id="formation" class="formboard tacticalPitch" aria-label="Eigen speelhelft, aanval richting de middenstip"></div></div>'+
   '<div class="controls345">'+
    '<div class="store345"><button id="cancel22" type="button" aria-label="Wijzigingen herstellen">'+pitchIcon345('M4 4v6h6M4 10a8 8 0 1 1 1 7')+'<span>Herstellen</span></button>'+
    '<button id="save22" type="button">'+pitchIcon345('M4 4h13l3 3v13H4z M8 4v6h8V4 M8 20v-6h8v6')+'<span>Opslaan</span></button></div>'+
    adjust+'<small class="pitchTip345"></small>'+
   '</div>'+
  '</div>'+
  '<small id="hint22" role="status"></small><div id="missing49" hidden></div>'+
  '<dialog class="switchDialog345" aria-labelledby="out345"><h3 id="out345"></h3><div></div><button type="button">Annuleren</button></dialog>'+
  '<div class="info345"><details class="profile31"><summary>Ploegklok</summary><div id="focus22" class="stats17"></div>'+
  '<p>Tik op een naam voor het profiel. Sleep een schijf om hem te verplaatsen. Tik op twee basisnummers om ze te wisselen. Tik op een banknummer om de gemarkeerde speler te vervangen. Je kunt ook een naam even vasthouden en naar de juiste plek slepen.</p></details>'+
  '<details id="diff49"><summary></summary><div></div></details>'+
  (testable?'<details id="drill44"><summary>Testen</summary><p>Je staf vergelijkt je vijf met andere opstellingen bij een gelijke stand, een voorsprong en een achterstand. De oefening kost geen fitheid.</p><button id="review44">Start vergelijking</button><p id="verdict44" role="status"></p><button id="try44" hidden>Probeer het advies</button></details>':'')+
  '</div></section>';
}
