// world/browser-pool.js
const modWorldBrowserPool=(()=>{
const {simulate}=modCoreAi;
const {advanceInBatches}=modWorldCareer;

// A blocked nested worker or an unsupported browser falls back to the same
// deterministic simulation, starting from the untouched input for that match.
async function playDays(w,options={},progress=()=>{},pause){
 const lanes=Math.max(1,Math.min(3,Math.floor((globalThis.navigator?.hardwareConcurrency||2)/2)));
 const workers=[];
 async function batch(matches,day){
  let next=0,completed=0;
  const results=new Array(matches.length);
  const notify=()=>progress({day,completed,total:matches.length});
  notify();
  async function lane(k){
   if(!workers[k]&&typeof Worker==='function'&&lanes>1){
    try{workers[k]=new Worker(new URL('../world/game-round.js',import.meta.url),{type:'module'})}
    catch{workers[k]=null}
   }
   while(next<matches.length){
    const i=next++,job=matches[i],worker=workers[k];
    if(worker){
     try{
      results[i]=await new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>reject(Error('Werkproces reageert niet')),30000);
       worker.onmessage=e=>{clearTimeout(timer);e.data.error?reject(Error(e.data.error)):resolve(e.data.match)};
       worker.onmessageerror=worker.onerror=e=>{e.preventDefault?.();clearTimeout(timer);reject(Error('Werkproces gestopt'))};
       worker.postMessage(job);
      });
     }catch{worker.terminate();workers[k]=null}
    }
    if(!results[i]){
     if(typeof document!=='undefined')await new Promise(done=>setTimeout(done,0));
     results[i]=simulate(job);
    }
    completed++;notify();
   }
  }
  await Promise.all(Array.from({length:Math.min(lanes,matches.length)},(_,k)=>lane(k)));
  return results;
 }
 // Yield to input between stages in the main-thread fallback. A worker
 // with a pause control waits only at completed calendar days.
 async function stage(info){
  progress(info);
  if(typeof document!=='undefined')await new Promise(done=>setTimeout(done,0));
  if(info.dayDone&&pause)return pause(info.day);
 }
 try{await advanceInBatches(w,options,batch,null,stage)}
 finally{for(const worker of workers)worker?.terminate()}
}

return {playDays};
})();
