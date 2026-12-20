const PREFIX='ssl-table-v1:'+self.registration.scope+':';
// GENERATED OFFLINE MANIFEST
const home='./index.html';
const isArt=key=>key.startsWith('./logos/')||key.startsWith('./flags/');
const files=new Set(ASSETS);
const scope=self.registration.scope;

async function download(key){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),15000);
 try{
  // Pages redirects /index.html. Never cache a followed redirect for navigation.
  const url=new URL(key===home?'./':key,scope);
  const response=await fetch(new Request(url.href,{cache:'reload',signal:controller.signal,redirect:'error'}));
  if(response.status!==200||response.redirected)throw Error(key);
  if(key!==home&&response.headers.get('content-type')?.includes('text/html'))throw Error(key);
  if(integrity[key]){
   const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
   const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
   if(hex!==integrity[key])throw Error('Versieverschil '+key);
  }
  return response;
 }finally{clearTimeout(timeout)}
}
// A legacy worker can reject every navigation before the update UI runs.
// Preserve the old document and remove only the redirect metadata.
async function repairLegacy(){
 for(const name of await caches.keys()){
  if(!name.startsWith(PREFIX)||name===CACHE)continue;
  const previous=await caches.open(name);
  const old=await previous.match(home);
  if(!old?.redirected||old.status!==200||old.url!==scope||
     !old.headers.get('content-type')?.includes('text/html'))continue;
  const html=await old.arrayBuffer();
  if(!html.byteLength)continue;
  const headers=new Headers(old.headers);
  for(const key of ['content-length','content-encoding','transfer-encoding'])headers.delete(key);
  await previous.put(home,new Response(html,{headers}));
 }
}
async function install(){
 try{await repairLegacy()}catch{/* A legacy cache must never block a clean install. */}
 const cache=await caches.open(CACHE);
 const ordered=[...ASSETS.filter(k=>!isArt(k)),...ASSETS.filter(isArt)];
 const load=async key=>{
  for(let attempt=1;attempt<=3;attempt++){
   try{
    await cache.put(key,await download(key));
    return;
   }catch(error){
    if(isArt(key))return;
    if(attempt===3)throw error;
    await new Promise(resolve=>setTimeout(resolve,350*attempt));
   }
  }
 };
 try{
  for(let i=0;i<ordered.length;i+=8){
   await Promise.all(ordered.slice(i,i+8).map(load));
   const pages=await self.clients.matchAll({includeUncontrolled:true,type:'window'});
   for(const page of pages)if(page.url.startsWith(scope))page.postMessage({
    kind:'offlineProgress',count:Math.min(i+8,ordered.length),total:ordered.length
   });
  }
 }catch(error){await caches.delete(CACHE);throw error}
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
// Auto-activate only for a single idle home screen. With multiple clients
// leave activation to the normal browser lifecycle.
self.addEventListener('message',event=>{
 if(event.data?.kind!=='idleHome')return;
 event.waitUntil((async()=>{
  const windows=(await self.clients.matchAll({includeUncontrolled:true,type:'window'})).filter(c=>c.url.startsWith(scope));
  if(windows.length===1&&windows[0].id===event.source?.id)await self.skipWaiting();
 })());
});
function recovery(){
 return new Response(`<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Soccer Stars Leagues</title>
 <style>body{background:#101b23;color:white;font:18px/1.5 system-ui;margin:12vh auto;padding:24px;max-width:28rem}h1{font-size:24px;color:#80f4cb}button{background:#80f4cb;color:#101b23;font:inherit;font-weight:bold;border:0;border-radius:12px;padding:12px 20px}</style>
 <h1>Soccer Stars Leagues</h1><p id="status" role="status">Niet alle spelbestanden zijn bereikbaar. We proberen het opnieuw zodra je verbinding hebt.</p>
 <button onclick="location.reload()">Opnieuw proberen</button>
 <script>
 const sw=navigator.serviceWorker;
 let leaving=false;
 function retry(){if(!leaving){leaving=true;location.reload()}}
 async function repair(){
  if(!sw||!navigator.onLine)return;
  try{
   const reg=await sw.getRegistration();
   if(!reg)return;
   function activate(){
    if(!reg.waiting||document.hidden)return;
    document.getElementById('status').textContent='Update klaar. Sluit eventuele andere vensters van het spel.';
    reg.waiting.postMessage({kind:'idleHome'});
   }
   function track(){
    reg.installing?.addEventListener('statechange',()=>setTimeout(activate,0));
    activate();
   }
   reg.addEventListener('updatefound',track);track();
   if(!reg.waiting&&!reg.installing)await reg.update();
   track();
   document.addEventListener('visibilitychange',activate);
   setInterval(activate,10000);
  }catch{}
 }
 sw?.addEventListener('controllerchange',retry);
 window.addEventListener('online',retry);
 repair();
 // One automatic retry per minute at most, even if the server is still down.
 try{
  const key='ssl-recovery:'+location.pathname;
  if(navigator.onLine && Date.now()-Number(sessionStorage.getItem(key))>60000){
   sessionStorage.setItem(key,String(Date.now()));setTimeout(retry,8000);
  }
 }catch{}
 </script></html>`,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}});
}
async function loadFile(key){
 let cache;
 try{
  cache=await caches.open(CACHE);
  const hit=await cache.match(key);
  if(hit?.status===200&&!hit.redirected)return hit;
 }catch{/* Online-only operation if the browser blocks storage. */}
 const fresh=await download(key);
 if(cache)try{await cache.put(key,fresh.clone())}catch{}
 return fresh;
}
async function serve(key){
 if(key!==home)return loadFile(key);
 try{
  // Boot cannot run its update check without the main bundle.
  const [html]=await Promise.all([loadFile(home),loadFile('./ui/game.js')]);
  return html;
 }catch{return recovery()}
}
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 const url=new URL(request.url);
 url.search='';url.hash='';
 let key='./'+url.href.slice(scope.length);
 if(key==='./'||key==='./index')key=home;
 if(files.has(key))event.respondWith(serve(key));
});
