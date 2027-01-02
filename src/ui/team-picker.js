// ui/team-picker.js
const modUiTeamPicker=(()=>{
const clubs=modDataClubs.clubs.slice().sort(modUiShared.byStrength49);
const {LEAGUE}=modDataNations;
const {$,esc,btn,byId,crest,flag,specs}=modUiShared;
const division=d=>d===4?'Wachtkamer':'Divisie '+(d+1);
const groups=Object.keys(LEAGUE);
const nationals=specs.filter(t=>t.nat).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
// Only a reference exists before a squad is created. The career preview
// can separately show the top five from the exact world that will start.
function strength49(label='Team'){
 return '<details class="pickLabels49"><summary><span>'+label+'</span><span>Basissterkte</span></summary>'+
  '<p>De basissterkte is het uitgangspunt bij het maken van de selectie. In een duel tellen de vijf spelers op het veld.</p></details>';
}
function pickTeam(field,title,id,nations=true){
 return '<div class="picker" data-field="'+field+'" data-int="'+Number(nations)+'" data-label="'+esc(title)+'"><input type="hidden" id="'+field+'" value="'+(id||'')+'"><div class="pickbody">'+(id?tile(byId[id],title):countries(false,false))+'</div></div>';
}
// An optional break keeps the compound title intact in the accessibility tree.
function titleBreak49(word,title=$('#sheetTitle49')){
 if(!title.textContent.startsWith(word))return;
 title.setAttribute('aria-label',title.textContent);
 title.firstChild.splitText(word.length).before(document.createElement('wbr'));
}
const home49=t=>t.nat?'Nationaal team':esc(t.country)+' · '+division(t.division);
const score49=t=>'<strong class="'+modUiShared.rating346(t.rating)+'" aria-label="Basissterkte '+t.rating+'">'+t.rating+'</strong>';
const tile=(t,title)=>btn('pickroot',crest(t)+'<span><small>'+esc(title)+' · '+home49(t)+'</small>'+esc(t.name)+'</span>'+score49(t),'picked');
function search49(national){
 const label=national?'Zoek een land':'Zoek een club';
 return '<input type="search" class="findTeam49" placeholder="'+label+'" aria-label="'+label+'" autocomplete="off" enterkeyhint="search">';
}
const badge49=code=>'<i aria-hidden="true">'+flag(code)+'</i>';
function countries(int,cancel,title){
 return (int?'<div class="pick-head"><b>'+esc(title)+'</b>'+btn('picknational','Nationale teams ›')+'</div>':'')+
  search49(false)+'<div class="pickResults49"><h3>Clubs per land</h3><div class="pick-grid">'+
  groups.map((c,i)=>btn('pickleague:'+i,badge49(LEAGUE[c])+esc(c))).join('')+'</div></div>'+
  (cancel?btn('pickcancel','Annuleren','pickBack49'):'');
}
function choices(a,showLeague=false){
 if(!a.length)return '<p role="status">Geen team gevonden. Probeer een deel van de naam.</p>';
 return strength49(a[0].nat?'Land':'Club')+'<div class="pick-list">'+a.map(t=>btn('pickteam:'+t.id,crest(t)+'<span>'+esc(t.name)+
  (showLeague?'<small>'+home49(t)+'</small>':'')+'</span>'+score49(t))).join('')+'</div>';
}
const normalized49=s=>talent29.searchKey49(s).replace(/[\p{M}\p{P}\s]/gu,'');
function bindSearch49(box){
 const input=box.querySelector('.findTeam49');
 if(!input)return;
 const results=box.querySelector('.pickResults49'),national=results.id==='national-results';
 const original=results.innerHTML;
 input.oninput=()=>{
  const text=normalized49(input.value);
  if(!text){results.innerHTML=original;return}
  const hits=(national?nationals:clubs).filter(t=>normalized49(t.name).includes(text));
  if(!national)hits.sort((a,b)=>b.rating-a.rating);
  results.innerHTML=choices(hits,!national);
 };
}
// Keep the native touch and keyboard selector. Its closed, single-line
// face cannot wrap a country name or a large type size.
function showChoice49(select,team=false){
 const value=select.value;
 let wrap=select.parentElement;
 if(wrap.classList.contains('pickSelect49')&&wrap.dataset.current===value)return;
 if(!wrap.classList.contains('pickSelect49')){
  wrap=document.createElement('span');wrap.className='pickSelect49';
  select.before(wrap);wrap.append(select);
  const face=document.createElement('span');
  face.setAttribute('aria-hidden','true');wrap.append(face);
  select.addEventListener('change',()=>showChoice49(select,team));
 }
 wrap.dataset.current=value;
 const t=team&&byId[value];
 wrap.lastElementChild.innerHTML=t?crest(t)+'<span>'+esc(t.name)+'</span>'+score49(t):'<span>'+esc(select.selectedOptions[0]?.text)+'</span>';
}
function pickerAction(b,k,v,z){
 const box=b.closest('.picker');
 if(!box)return false;
 const body=box.querySelector('.pickbody'),field=box.querySelector('input'),int=box.dataset.int==='1',country=groups[v];
 const set=(html,editing=true)=>{
  // Only restore siblings hidden by this picker. The duel type can
  // intentionally hide formations, the timer or relaxed aim.
  if(editing){
   box.peers??=Array.from(box.parentElement.children).filter(item=>item!==box&&!item.hidden);
   for(const item of box.peers)item.hidden=true;
  }else{
   for(const item of box.peers||[])item.hidden=false;
   delete box.peers;
  }
  body.innerHTML=html;bindSearch49(body);
  box.closest('.sheetbody').scrollTop=0;$('#sheet').scrollTop=0;
  // Do not open the mobile keyboard on every change of country.
  const focus=body.querySelector('button');
  focus?.focus({preventScroll:true});
  if(!editing)focus?.scrollIntoView({block:'nearest'});
 };
 if(k==='pickroot')set(countries(int,!!field.value,box.dataset.label));
 if(k==='pickleague'){
  set('<div class="pick-head">'+btn('pickroot','‹ Land','pickBack49')+badge49(LEAGUE[country])+esc(country)+'</div><div class="pick-list">'+[0,1,2,3,4].map(d=>{
   const list=clubs.filter(c=>c.country===country&&c.division===d);
   return btn('pickdivision:'+v+':'+d,'<span>'+division(d)+'</span><i aria-hidden="true">'+list.slice(0,3).map(c=>crest(c)).join('')+' ›</i>');
  }).join('')+'</div>');
 }
 if(k==='pickdivision')set('<div class="pick-head">'+btn('pickleague:'+v,'‹ '+country,'pickBack49')+division(+z)+'</div>'+choices(clubs.filter(c=>c.country===country&&c.division===+z)));
 if(k==='picknational')set('<div class="pick-head">'+btn('pickroot','‹ Clubs','pickBack49')+'Nationale teams</div>'+search49(true)+'<div id="national-results" class="pickResults49">'+choices(nationals)+'</div>');
 if(k==='pickteam'||k==='pickcancel'){
  if(k==='pickteam'){
   const other=box.parentElement.querySelector('.picker:not([data-field="'+box.dataset.field+'"])');
   if(other&&other.querySelector('input').value===v&&field.value){
    other.querySelector('input').value=field.value;
    other.querySelector('.pickbody').innerHTML=tile(byId[field.value],other.dataset.label);
   }
   field.value=v;
  }
  if(field.value)set((field.id==='homeclub'&&!int?strength49('Club'):'')+tile(byId[field.value],box.dataset.label),false);
 }
 return true;
}

return {pickTeam,pickerAction,bindSearch49,showChoice49,strength49,titleBreak49};
})();
