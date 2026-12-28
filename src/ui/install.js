// ui/install.js
const modUiInstall=(()=>{
const {btn,modal,$,toast}=modUiShared;
let promptEvent,registration,progress='',failure='',reloading=false;
const standalone=()=>window.navigator.standalone||matchMedia('(display-mode: standalone)').matches;
const ios=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const idle=()=>!!$('#offline')&&!document.hidden&&!document.body.hasAttribute('aria-busy')&&!$('#sheet')?.open;
const production=location.hostname.match(/^[a-f0-9]{8}\.([a-z0-9-]+\.pages\.dev)$/i);
const address=production?'https://'+production[1]+'/':new URL(location.pathname.replace(/[^/]*$/, ''),location.origin).href;
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();promptEvent=event;refresh();
});
window.addEventListener('appinstalled',()=>{
 promptEvent=null;$('#installGame')?.remove();toast('Soccer Stars Leagues geïnstalleerd');
});
const mb=bytes=>(bytes/1e6).toLocaleString('nl-NL',{maximumFractionDigits:2})+' MB';
let pack=null;
function songs(){
 const control=$('#sslSongs');
 if(!control||!pack)return;
 control.hidden=false;
 control.disabled=pack.ready||pack.busy;
 control.textContent=pack.ready?'Clubliederen beschikbaar · '+mb(pack.size):
  pack.busy?'Clubliederen laden · '+mb(pack.received||0)+' van '+mb(pack.totalBytes):
  (pack.failed?'Opnieuw proberen':'Clubliederen downloaden')+' · '+mb(pack.totalBytes);
 const explain=$('#songsHint');
 explain.textContent=pack.failed?'Download onderbroken. Je kunt gewoon offline spelen. Controleer je verbinding en vrije ruimte.':
  pack.ready?'Ook offline te horen bij thuiswedstrijden.':'Optioneel. Het spel werkt ook zonder clubliederen.';
}
function inspectSongs(){
 const worker=navigator.serviceWorker?.controller;
 if(worker?.state==='activated')worker.postMessage({kind:'checkSongs'});
}
function refresh(){
 const el=$('#offline');
 if(!el)return;
 const target=$('#installGame');
 if(target)target.textContent=promptEvent?'App installeren':'Op je startscherm';
 if(!('serviceWorker' in navigator))el.textContent='Online spelen · open in je browser voor offline gebruik';
 else if(registration?.waiting)el.textContent='Update klaar · sluit andere spelvensters om bij te werken';
 else if(registration?.active?.state==='activated')el.textContent='Gereed voor offline spelen'+(registration.installing?' · update laden '+progress:'');
 else el.textContent=failure||'Offlinebestanden laden… '+progress;
 songs();
 if(idle())registration?.waiting?.postMessage({kind:'idleHome'});
}
async function install(){
 if(promptEvent){
  const event=promptEvent;promptEvent=null;
  try{await event.prompt();await event.userChoice;refresh();return}catch{refresh()}
 }
 const instructions=ios()?'Tik in Safari op Deel → Zet op beginscherm. Zet Open als webapp aan als je die optie ziet en tik op Voeg toe.':'Kies in Chrome via ⋮ de optie Toevoegen aan startscherm of App installeren.';
 modal('Op je startscherm','<p>'+instructions+'</p><p>In een chatvenster? Kies in het menu Open in browser. Start het nieuwe icoon één keer online en wacht op Gereed voor offline spelen.</p>'+btn('close','Sluiten','primary'));
}
function installArea(){
 const el=$('#offline');
 if(!el)return;
 const box=document.createElement('section');
 box.className='songInstall';
 box.innerHTML='<button hidden id="sslSongs" aria-describedby="songsHint"></button><small id="songsHint" role="status"></small>';
 el.parentElement.after(box);
 $('#sslSongs').onclick=()=>{
  const worker=navigator.serviceWorker?.controller;
  if(!worker||!pack||pack.busy)return;
  pack={...pack,busy:true,failed:false};
  songs();worker.postMessage({kind:'getSongs'});
 };
 inspectSongs();
 if(production){
  const tip=document.createElement('p');tip.className='fixed-tip';
  tip.innerHTML='Dit is een versieadres. Exporteer een bestaande carrière vóór de overstap. <a href="'+address+'">Open het vaste speladres ↗</a>';
  el.parentElement.before(tip);
 }else if(!standalone()){
  const button=document.createElement('button');
  button.id='installGame';button.className='wide';button.onclick=install;
  el.parentElement.before(button);
 }
 if(navigator.share){
  const share=document.createElement('button');
  share.className='wide';share.textContent='Spel delen';
  share.onclick=async()=>{
   try{await navigator.share({title:'Soccer Stars Leagues',url:address})}
   catch(error){if(error.name!=='AbortError')toast('Delen is in dit venster niet beschikbaar.')}
  };
  el.parentElement.before(share);
 }
 setTimeout(refresh,0);
}
let retryTimer,attempts=0;
function retryLater(){
 if(retryTimer||navigator.onLine===false||attempts>=3)return;
 retryTimer=setTimeout(()=>{retryTimer=null;checkAgain()},[5000,20000,60000][attempts++]);
}
let checkAgain;
function watch(reg){
 if(registration===reg){refresh();return}
 registration=reg;failure='';
 function track(){
  const worker=reg.installing;
  worker?.addEventListener('statechange',()=>{
   if(worker.state==='redundant'&&!reg.active){
    failure='Offline laden onderbroken · controleer je verbinding';retryLater();
   }
   if(worker.state==='activated'){inspectSongs();attempts=0;clearTimeout(retryTimer);retryTimer=null}
   setTimeout(refresh,0);
  });
  refresh();
 }
 track();reg.addEventListener('updatefound',track);
}
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker;
 let previous=sw.controller;
 sw.addEventListener('controllerchange',()=>{
  const replace=!!previous&&previous!==sw.controller;
  previous=sw.controller;
  if(replace&&idle()&&!reloading){reloading=true;location.reload()}
  else{refresh();inspectSongs()}
 });
 sw.addEventListener('message',event=>{
  const msg=event.data;
  if(msg?.kind==='songStatus'||msg?.kind==='songProgress'){
   if(event.source!==sw.controller)return;
   pack=msg.kind==='songStatus'?msg:{...msg,busy:true};
   modUiAudio.setClubAudio(!!pack.ready);
   songs();return;
  }
  if(msg?.kind!=='offlineProgress')return;
  progress=msg.totalBytes!=null?mb(msg.received)+' van '+mb(msg.totalBytes):Math.round(100*msg.count/msg.total)+'%';refresh();
 });
 async function check(){
  refresh();
  if(navigator.onLine===false){
   try{
    const local=await sw.getRegistration();
    if(local?.active&&sw.controller)watch(local);
    else{failure='Offline · open het spel één keer met verbinding';refresh()}
   }catch{failure='Geen verbinding';refresh()}
   return;
  }
  try{
   if(!registration||(!registration.active&&!registration.installing)){
    watch(await sw.register('./sw.js',{updateViaCache:'none'}));
   }else if(!registration.installing&&!registration.waiting)await registration.update();
  }catch{failure='Offline laden onderbroken · probeer opnieuw bij verbinding';refresh();retryLater()}
 }
 checkAgain=check;check();
 window.addEventListener('online',()=>{attempts=0;check()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 document.addEventListener('close',()=>setTimeout(refresh,0),true);
 setInterval(()=>{if(!document.hidden)check()},1800000);
}

return {installArea};
})();
