// ui/shot-gauge.js
const modUiShotGauge=(()=>{
const {freeRange}=modCorePhysics;
const {powerLimit}=modCorePlayers;
// One scale for all players. At full pull the fill meets this player's
// marker. The percentage is effort, the distance uses the real rolling law.
const scale=powerLimit({power:99,fit:100});
const gauge='<div class="ssl-gauge"><div>Inzet <b id="pvalue">–</b></div><span class="powertrack" aria-hidden="true"><i id="pfill"></i><span id="pmax" hidden></span></span><div><span class="rangeLabel22">Vrij bereik</span><b id="travel">–</b></div></div>';
// A whole percent obscures the minimum and small changes on a soft tap.
function effortLabel(power){
 const n=power<.1||power>.99?Math.round(power*1000)/10:Math.round(power*100);
 return String(n).replace('.',',')+'%';
}
function rangeLabel(speed){
 const range=freeRange(speed);
 return speed>0&&range===0?'<1%':range+'%';
}
function updateGauge(container,player,power){
 const active=!!(player&&power),speed=player?powerLimit(player):0;
 const mark=container.querySelector('#pmax');
 mark.hidden=!player;
 mark.style.left=100*speed/scale+'%';
 container.querySelector('#pvalue').textContent=active?effortLabel(power):'–';
 container.querySelector('#pfill').style.width=(active?100*power*speed/scale:0)+'%';
 container.querySelector('.rangeLabel22').textContent=player&&!active?'Max. bereik':'Vrij bereik';
 container.querySelector('#travel').textContent=player?rangeLabel(speed*(active?power:1)):'–';
}
return {gauge,updateGauge,rangeLabel,effortLabel};
})();
