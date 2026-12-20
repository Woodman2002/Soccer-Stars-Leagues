// ui/team-picker.js
const modUiTeamPicker=(()=>{
const {clubs}=modDataClubs;
const {LEAGUE}=modDataNations;
const {$,esc,btn,byId,crest,flag,specs}=modUiShared;
const division=d=>d===4?'Wachtkamer':'Divisie '+(d+1);
const groups=Object.keys(LEAGUE);
const nationals=specs.filter(t=>t.nat).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
function pickTeam(field,title,id,nations=true){
 return '<div class="picker" data-field="'+field+'" data-int="'+Number(nations)+'" data-label="'+title+'"><input type="hidden" id="'+field+'" value="'+(id||'')+'"><div class="pickbody">'+(id?tile(byId[id],title):countries(false))+'</div></div>';
}
const tile=(t,title)=>btn('pickroot',crest(t)+'<span><small>'+esc(title)+' · '+(t.nat?'Interland':esc(t.country)+' · '+division(t.division))+'</small>'+esc(t.name)+'</span><strong>'+t.rating+'</strong> ›','picked');
function countries(int){
 return '<h3>Kies een land</h3><div class="pick-grid">'+groups.map((c,i)=>btn('pickleague:'+i,flag(LEAGUE[c])+esc(c))).join('')+'</div>'+(int?btn('picknational','Nationale teams ›','wide')+btn('pickcancel','Terug','tiny'):'');
}
function choices(a){
 return '<div class="pick-list">'+a.map(t=>btn('pickteam:'+t.id,crest(t)+'<span>'+esc(t.name)+'</span><strong>'+t.rating+'</strong>')).join('')+'</div>';
}
function pickerAction(b,k,v,z){
 const box=b.closest('.picker');
 if(!box)return false;
 const body=box.querySelector('.pickbody'),field=box.querySelector('input'),int=box.dataset.int==='1',country=groups[v];
 const set=(html,editing=true)=>{
  for(const item of box.parentElement.children)if(item!==box)item.hidden=editing;
  body.innerHTML=html;box.closest('.sheetbody').scrollTop=0;$('#sheet').scrollTop=0;
 };
 if(k==='pickroot')set(countries(int)+(field.value&&!int?btn('pickcancel','Terug','tiny'):''));
 if(k==='pickleague'){
  set('<div class="pick-head">'+btn('pickroot','‹ Land','tiny')+flag(LEAGUE[country])+esc(country)+'</div><div class="pick-list">'+[0,1,2,3,4].map(d=>{
   const list=clubs.filter(c=>c.country===country&&c.division===d);
   return btn('pickdivision:'+v+':'+d,'<span>'+division(d)+'</span>'+list.slice(0,3).map(c=>crest(c)).join('')+' ›');
  }).join('')+'</div>');
 }
 if(k==='pickdivision')set('<div class="pick-head">'+btn('pickleague:'+v,'‹ '+country,'tiny')+division(+z)+'</div>'+choices(clubs.filter(c=>c.country===country&&c.division===+z)));
 if(k==='picknational'){
  set(btn('pickroot','‹ Clubs','tiny')+'<input type="search" placeholder="Zoek een land" aria-label="Zoek een land"><div id="national-results">'+choices(nationals)+'</div>');
  body.querySelector('input').oninput=e=>$('#national-results').innerHTML=choices(nationals.filter(n=>n.name.toLowerCase().includes(e.target.value.toLowerCase())));
 }
 if(k==='pickteam'||k==='pickcancel'){
  if(k==='pickteam'){
   const other=box.parentElement.querySelector('.picker:not([data-field="'+box.dataset.field+'"])');
   if(other&&other.querySelector('input').value===v&&field.value){
    other.querySelector('input').value=field.value;
    other.querySelector('.pickbody').innerHTML=tile(byId[field.value],other.dataset.label);
   }
   field.value=v;
  }
  if(field.value)set(tile(byId[field.value],box.dataset.label),false);
 }
 return true;
}

return {pickTeam,pickerAction};
})();
