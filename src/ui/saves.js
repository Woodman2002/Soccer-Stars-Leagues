// ui/saves.js
const modUiSaves=(()=>{
const {$,btn,esc,modal,toast}=modUiShared;
const S=modWorldStorage;
const key=id=>'ssl.backup.'+id;
const memory=new Map();
function preferences(id){
 if(memory.has(id))return memory.get(id);
 try{return JSON.parse(localStorage.getItem(key(id)))||{}}catch{return {}}
}
function change(id,values){
 const data={...preferences(id),...values};
 try{localStorage.setItem(key(id),JSON.stringify(data));memory.delete(id);return true}
 catch{memory.set(id,data);toast('Deze voorkeur geldt alleen zolang dit venster open blijft.')}
}
// Opening a career need not write the world. Keep this preference
// separate from savedAt, which must describe an actual commit.
function remember(id){
 change('active',{id,at:Date.now()});
}
function sortCareers(rows){
 const last=preferences('active');
 const rank=row=>Math.max(row.savedAt??row.updated??0,last.id===row.id?last.at||0:0);
 rows.sort((a,b)=>rank(b)-rank(a)||Number(b.id===last.id)-Number(a.id===last.id));
}
function forget(id){
 if(preferences('active').id===id)change('active',{id:null,at:0});
 memory.delete(id);
 try{localStorage.removeItem(key(id))}catch(error){console.warn('Lokale herinnering niet gewist',error.name)}
}
function reminder(w){
 const pref=preferences(w.id);
 if(w.custom||w.year<2||pref.off||pref.year>=w.year||pref.dismissed===w.year)return '';
 return '<aside class="backupNudge"><div><b>Seizoen '+(w.year-1)+' zit erop</b><p>Bewaar je carrière ook buiten deze browser.</p></div>'+
 btn('backupNow','Back-up maken')+btn('backupLater','Dit seizoen overslaan')+'</aside>';
}
const dateText=stamp=>stamp?new Date(stamp).toLocaleString('nl-NL',{dateStyle:'medium',timeStyle:'short'}):'Nog niet op dit apparaat';
function panel(w){
 const pref=preferences(w.id);
 return '<section class="saveStatus" aria-labelledby="saveTitle"><h3 id="saveTitle">Opslag en back-up</h3>'+
 '<dl><div><dt>Grootte carrière</dt><dd id="saveSize">Berekenen…</dd></div>'+
 '<div><dt>Spel bewaard</dt><dd id="saveTime">Controleren…</dd></div>'+
 '<div><dt>Browseropslag</dt><dd id="saveProtection" role="status">Controleren…</dd></div>'+
 '<div><dt>Export gemaakt</dt><dd id="saveDate">'+esc(dateText(pref.at))+'</dd></div></dl>'+
 '<p id="protectionHelp"></p><button id="protectSave" hidden>Opslag beschermen</button>'+
 btn('exportworld','Exporteer back-up','primary')+
 (w.custom?'':'<label><input id="backupNotice" type="checkbox"'+(pref.off?'':' checked')+'> Herinner me na elk seizoen</label>')+
 '<small id="saveResult" role="status">De browser meldt niet of je export is opgeslagen. Controleer je downloads.</small></section>';
}
function attach(w){
 const field=$('#saveSize'),time=$('#saveTime'),status=$('#saveProtection'),help=$('#protectionHelp'),button=$('#protectSave'),toggle=$('#backupNotice');
 if(toggle)toggle.onchange=()=>{
  change(w.id,{off:!toggle.checked,dismissed:0});
  if(!toggle.checked)document.querySelector('.backupNudge')?.remove();
 };
 S.careerInfo(w.id).then(({bytes,savedAt})=>{
  time.textContent=savedAt?dateText(savedAt):'Onbekend';
  const mb=bytes>=1e6;
  field.textContent='Ongeveer '+(bytes/(mb?1e6:1000)).toLocaleString('nl-NL',{maximumFractionDigits:mb?1:0})+(mb?' MB':' kB');
 }).catch(()=>{field.textContent=time.textContent='Onbekend'});
 function show(secure,canAsk,attempt=false){
  status.dataset.state=secure?'safe':secure===false||attempt?'warning':'unknown';
  status.textContent=secure?'Beschermd':attempt?'Geen toestemming':secure===false?'Niet beschermd':'Onbekend';
  help.textContent=secure?'Je browser beschermt je spel bij ruimtegebrek. Als je de sitegegevens wist, verdwijnt je carrière.':
   canAsk?'Bij ruimtegebrek kan je browser je spel wissen. Vraag de browser je spel te bewaren.':
   'Deze browser biedt hier geen opslagbescherming. Maak regelmatig een back-up.';
  button.hidden=!!secure||!canAsk;
  button.disabled=false;
 }
 button.onclick=async()=>{
  button.disabled=true;
  try{show(await navigator.storage.persist(),true,true)}
  catch{show(null,false)}
 };
 (async()=>{
  try{
   const manager=navigator.storage;
   const state=await manager?.persisted?.();
   show(state,typeof manager?.persist==='function');
  }catch{show(null,false)}
 })();
}
// Browsers report the download request, never whether a file was kept.
async function exportCareer(w,match,stale=false){
 const feedback=$('#saveResult');
 function report(text){
  if(feedback)feedback.textContent=text;
  toast(text);
 }
 let created=false;
 try{
  if(match===undefined)({match,stale}=await S.exportMatch(w.id));
  if(match&&(match.year!==w.year||match.worldId!==w.id||!w.fixtures.some(f=>f.id===match.fid&&!f.sc)))match=null;
  await S.download({format:'ssl-backup-1',w,match},'soccer-stars-carriere.json',()=>{
   created=true;
   const at=Date.now();
   if(!stale)change(w.id,{at});
   if(!stale&&$('#saveDate'))$('#saveDate').textContent=dateText(at);
   if(feedback)feedback.textContent='Bestand gemaakt.';
  });
 }catch(error){
  report(created?'Bestand gemaakt. De download kon niet starten. Probeer opnieuw.':'Export mislukt. Houd het spel open en probeer opnieuw.');
  if($('#rescueSave'))throw error;
  return;
 }
 if(stale){
  report('Bestand gemaakt van dit venster. Een duel uit een ander venster blijft apart. Controleer je downloads.');
  return;
 }
 change(w.id,{year:w.year});
 $('.backupNudge')?.remove();
 report('Bestand gemaakt. Download aangevraagd. Controleer je downloads.');
}
function dismiss(w){
 change(w.id,{dismissed:w.year});
 $('.backupNudge')?.remove();
}
function recovery(error){
 const reports=error?.message?.includes('wedstrijdverslagen');
 const reason=reports?'Een deel van de wedstrijdverslagen ontbreekt of is beschadigd.':
  'De opgeslagen gegevens zijn onvolledig of tijdelijk niet leesbaar.';
 modal('Carrière niet geopend','<div class="saveStatus" role="alert"><p>'+reason+
  ' De opgeslagen stand is niet gewijzigd.</p><p>Staat deze carrière nog open in een ander venster? Houd dat open en maak daar een back-up. Je kunt ook een eerder bestand gebruiken.</p>'+
  '<p>Een geïmporteerde back-up komt naast je andere carrières te staan.</p>'+
  btn('import','Back-up importeren','primary')+btn('close','Terug naar het hoofdmenu')+'</div>');
}
function failure(error,w,match){
 console.warn('Carrière niet bewaard',w.year,w.day,error?.name,error?.message);
 if(error&&Object.isExtensible(error))error.saveHandled=true;
 // Let the calling editor finish rolling back an invalid change before
 // replacing its dialog. Keep a worker's failed result available here.
 setTimeout(()=>{
  if($('#sheet[open] #rescueSave'))return;
  const full=error?.name==='QuotaExceededError',stale=error?.message?.includes('ander venster');
  const cause=full?'Je browser heeft te weinig vrije ruimte.':stale?'Een ander venster heeft deze carrière gewijzigd of verwijderd.':'Je browser kon de voortgang niet bewaren.';
  modal('Opslaan mislukt','<div class="saveStatus" role="alert"><p>'+cause+'</p><b>Houd dit venster open.</b><p>Maak nu een back-up van de stand in dit venster. Je kunt die via het hoofdmenu als aparte carrière openen.'+
   (full?' Maak eerst ruimte vrij zonder de gegevens van dit spel te wissen.':'')+'</p>'+
   '<button class="primary" id="rescueSave">Back-up downloaden</button><small id="rescueResult" role="status"></small></div>');
  const button=$('#rescueSave'),result=$('#rescueResult');
  button.onclick=async()=>{
   button.disabled=true;
   try{
    let current=match;
    let different=stale;
    if(current===undefined){
     try{({match:current,stale:different}=await S.exportMatch(w.id))}
     catch{current=null;result.textContent='Het lopende duel kon niet worden opgehaald. Alleen de carrière is meegenomen. '}
    }
    await exportCareer(w,current,different);
    result.textContent+='Controleer het bestand in je downloads voordat je afsluit.';
   }catch{result.textContent='Download mislukt. Houd dit venster open, maak ruimte vrij en probeer opnieuw.'}
   finally{button.disabled=false}
  };
 },0);
}
return {preferences,change,remember,sortCareers,recovery,attach,dismiss,exportCareer,failure,forget,panel,reminder};
})();
