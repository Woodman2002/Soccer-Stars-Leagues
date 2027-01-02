const PREFIX='ssl-table-v1:'+self.registration.scope+':';
// GENERATED OFFLINE MANIFEST
const home='./index.html';
const optional=new Set(songs),core=ASSETS.filter(key=>!optional.has(key));
const bytes=new Map(ASSETS.map((key,i)=>[key,sizes[i]]));
const sum=keys=>keys.reduce((total,k)=>total+bytes.get(k),0);
async function verified(key,response){
 if(response?.status!==200||response.redirected)return false;
 const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===integrity[key];
}
const files=new Set(ASSETS);
const scope=self.registration.scope;

async function download(key,reuse=false){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),15000);
 try{
  // Pages redirects /index.html. Never cache a followed redirect for navigation.
  const url=new URL(key===home?'./':key,scope);
  const response=await fetch(new Request(url.href,{cache:reuse?'force-cache':'reload',signal:controller.signal,redirect:'error'}));
  if(response.status!==200||response.redirected)throw Error(key);
  if(key!==home&&response.headers.get('content-type')?.includes('text/html'))throw Error(key);
  if(!await verified(key,response))throw Error('Versieverschil '+key);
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
async function announce(message){
 const pages=await self.clients.matchAll({includeUncontrolled:true,type:'window'});
 for(const page of pages)if(page.url.startsWith(scope))page.postMessage(message);
}
async function batches(keys,operation){
 for(let i=0;i<keys.length;i+=8){
  const done=await Promise.allSettled(keys.slice(i,i+8).map(operation));
  const failed=done.find(row=>row.status==='rejected');
  if(failed)throw failed.reason;
 }
}
async function copyVerified(key,cache,previous){
 for(const other of previous){
  try{
   const hit=await other.match(key);
   if(await verified(key,hit)){
    if(other!==cache)await cache.put(key,hit);
    return true;
   }
  }catch(error){
   // Downloading the same bytes again cannot solve a full cache.
   if(error.name==='QuotaExceededError')throw error;
  }
 }
 return false;
}
async function populate(cache,keys,previous,kind){
 const missing=[];
 await batches(keys,async key=>{
  if(!await copyVerified(key,cache,previous))missing.push(key);
 });
 const totalBytes=sum(missing);
 let received=0,last=0;
 const status=()=>announce({kind,received,totalBytes,count:keys.length-missing.length+last,total:keys.length});
 await status();
 await batches(missing,async key=>{
  for(let attempt=1;attempt<=3;attempt++){
   try{
    // On first install the browser may already have the exact bytes
    // of the boot page, styles, fonts and script in its HTTP cache.
    // Always check the manifest and bypass that cache on every retry.
    const reuse=attempt===1&&kind==='offlineProgress'&&previous.length===1;
    await cache.put(key,await download(key,reuse));
    received+=bytes.get(key);last++;
    if(last%8===0||last===missing.length)await status();
    return;
   }catch(error){
    if(attempt===3||error.name==='QuotaExceededError')throw error;
    await new Promise(resolve=>setTimeout(resolve,350*attempt));
   }
  }
 });
}
async function install(){
 try{await repairLegacy()}catch{/* A legacy cache must never block a clean install. */}
 const previous=await Promise.all((await caches.keys()).filter(n=>n.startsWith(PREFIX)&&n!==CACHE).reverse().map(n=>caches.open(n)));
 const cache=await caches.open(CACHE);
 try{
  await populate(cache,core,[cache,...previous],'offlineProgress');
  const present=await cache.keys();
  const urls=new Set(present.map(r=>r.url));
  if(core.some(k=>!urls.has(new URL(k,scope).href)))throw Error('Onvolledige installatie');
 }catch(error){
  console.warn('Offline-installatie afgebroken',error.name,error.message);
  await caches.delete(CACHE);throw error;
 }
 // Carry forward existing club audio if possible. Never fetch it on install.
 if(previous.length)try{await batches(songs,key=>copyVerified(key,cache,previous))}
 catch(error){console.warn('Clubliederen onvolledig overgezet',error.name)}
}
async function audioStatus(){
 const cache=await caches.open(CACHE);
 const present=new Set((await cache.keys()).map(request=>request.url));
 const remaining=songs.filter(key=>!present.has(new URL(key,scope).href));
 return {kind:'songStatus',ready:remaining.length===0,totalBytes:sum(remaining),size:sum(songs)};
}
let audioJob;
async function handleAudio(event){
 if(event.data.kind==='checkSongs'){
  event.source?.postMessage({...await audioStatus(),busy:!!audioJob});
  return;
 }
 if(audioJob)return audioJob;
 audioJob=(async()=>{
  let failed=false;
  try{
   const cache=await caches.open(CACHE);
   await populate(cache,songs,[cache],'songProgress');
  }catch(error){failed=true;console.warn('Clubliederen onderbroken',error.name,error.message)}
  finally{audioJob=null}
  await announce({...await audioStatus(),failed});
 })();
 return audioJob;
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
// Auto-activate only for a single idle home screen. With multiple clients
// leave activation to the normal browser lifecycle.
self.addEventListener('message',event=>{
 if(['checkSongs','getSongs'].includes(event.data?.kind)){
  event.waitUntil(handleAudio(event));return;
 }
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
async function loadFile(key,boot=false){
 let cache;
 try{
  cache=await caches.open(CACHE);
  const hit=await cache.match(key);
  if(hit){
   // Validate the entry page and main script together on navigation.
   // Check a club song only on playback, never the entire pack at boot.
   // A transient read exception is not evidence of a bad checksum.
   if(hit.status===200&&!hit.redirected&&!boot&&!optional.has(key))return hit;
   if(await verified(key,hit))return hit;
   await cache.delete(key);
   console.warn('Beschadigd spelbestand verwijderd',key);
   if(optional.has(key))await announce({...await audioStatus(),failed:true});
  }
 }catch{/* Online-only operation if the browser blocks storage. */}
 if(optional.has(key))return new Response(null,{status:404});
 let fresh;
 try{fresh=await download(key)}
 catch(error){console.warn('Spelbestand niet beschikbaar',key,error.name);throw error}
 if(cache)try{await cache.put(key,fresh.clone())}
 catch(error){console.warn('Spelbestand alleen online beschikbaar',key,error.name)}
 return fresh;
}
async function serve(key){
 if(key!==home)return loadFile(key);
 try{
  // Boot cannot run its update check without the main bundle.
  const [html]=await Promise.all([loadFile(home,true),loadFile('./ui/game.js',true)]);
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
