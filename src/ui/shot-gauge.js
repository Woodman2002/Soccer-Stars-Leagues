// ui/shot-gauge.js
const modUiShotGauge=(()=>{
const {freeRange}=modCorePhysics;
const {powerLimit}=modCorePlayers;
const gauge='<div class="ssl-gauge"><div>Inzet <b id="pvalue">–</b></div><span class="powertrack"><i id="pfill"></i></span><div><span class="rangeLabel22">Vrij bereik</span><b id="travel">–</b></div></div>';
function updateGauge(container,player,power){
 const percent=Math.round(100*power)+'%';
 container.querySelector('#pvalue').textContent=power?percent:'–';
 container.querySelector('#pfill').style.width=percent;
 container.querySelector('.rangeLabel22').textContent=player&&!power?'Max. bereik':'Vrij bereik';
 container.querySelector('#travel').textContent=player?freeRange(powerLimit(player)*(power||1))+'%':'–';
}
return {gauge,updateGauge};
})();
