// ui/national-squad.js
const modUiNationalSquad=(()=>{
const {eligibleNationals}=modWorldInternational;
const {overall}=modCorePlayers;
const {esc,options,modal,btn,byId}=modUiShared;
function nationalSquad(w,pending){
 const id=w.coach;
 const pool=eligibleNationals(w,id),list=new Map(pool.map(p=>[p.id,p]));
 const ordered=w.nationalCamp?.squads[id]||w.nationalChoices?.[id]||[];
 const defaults=w.nationalCamp?.squads[id]?ordered.filter(k=>list.has(k)):[...new Set([...ordered.filter(k=>list.has(k)),...list.keys()])].slice(0,9);
 const choices=pool.map(p=>[p.id,p.name+' · '+overall(p)+' · '+modUiShared.fitness49(p.fit)+'% · '+p.profile]);
 const locked=!!w.nationalCamp?.squads[id];
 const prepare=pending?.type==='intl'&&[pending.h,pending.a].includes(id)?btn('prep','Kies je vijf','primary'):'';
 const rows=defaults.map((k,i)=>locked?'<p>'+esc(choices.find(x=>x[0]===k)?.[1])+'</p>':'<label>'+((i<5?'Basis ':'Bank ')+(i<5?i+1:i-4))+'<select data-national-slot>'+options(choices,k)+'</select></label>').join('');
 modal('Selectie '+byId[id].name,(locked?'<p>De opgeroepen groep is op interlandreis. Op de wedstrijddag kun je vóór de aftrap je vijf en de formatie kiezen.</p>'+prepare:'<p>Kies je selectie voor de volgende interlandperiode. Er mogen maximaal vier wissels mee. Minder dan vijf inzetbare spelers leidt tot reglementair verlies.</p>')+'<details class="fold12"><summary>Spelkracht bij huidige fitheid</summary><div id="national12">'+modUiPlayerProfile.preview12(defaults.map(k=>list.get(k)))+'</div><small>Spelers herstellen tussen wedstrijden. Inspanningen bij de nationale ploeg tellen ook mee bij hun club.</small></details>'+rows+(locked?'':btn('savenationals','Selectie bevestigen','primary')));
 const inputs=Array.from(document.querySelectorAll('#sheet [data-national-slot]'));
 // Swap slots when selecting someone already in this nine, as in match preparation.
 const selected=inputs.map(n=>n.value);
 for(const [i,input] of inputs.entries())input.addEventListener('change',()=>{
  const duplicate=selected.indexOf(input.value);
  if(duplicate>=0&&duplicate!==i){
   inputs[duplicate].value=selected[i];
   selected[duplicate]=selected[i];
  }
  selected[i]=input.value;
  document.querySelector('#national12').innerHTML=modUiPlayerProfile.preview12(inputs.map(n=>list.get(n.value)).filter(Boolean));
 });
}

return {nationalSquad};
})();
