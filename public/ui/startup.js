// Tracking parameters are irrelevant to the game. Keep the same origin and path.
try {
 if(location.search)history.replaceState(history.state,'',location.pathname+location.hash);
} catch {}
function bootHelp(){
 const el=document.querySelector('#startup, #app > .busy');if(!el)return;
 el.innerHTML='<p>Het laden duurt langer dan verwacht. Controleer je verbinding en open de vaste link van het spel.</p><button id="restart">Opnieuw laden</button>';
 document.getElementById('restart').onclick=async()=>{try{const reg=await navigator.serviceWorker?.getRegistration();if(reg)await reg.update()}catch{}location.reload()};
}
function bootFailed(){
 if(!document.getElementById('startup'))return;
 try{
  const key='ssl-retry:'+location.pathname;
  if(navigator.onLine && Date.now()-Number(sessionStorage.getItem(key))>60000){
   sessionStorage.setItem(key,String(Date.now()));
   location.reload();return;
  }
 }catch{}
 bootHelp();
}
window.addEventListener('online',()=>{if(document.getElementById('startup'))location.reload()});
window.bootTimer=setTimeout(bootHelp,12000);
window.addEventListener('error',event=>{
 if(event.target?.id==='gameScript')bootFailed();
},true);
