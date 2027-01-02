// world/browser-pool.js
const modWorldBrowserPool=(()=>{
const {simulate}=modCoreAi;
const {advanceInBatches}=modWorldCareer;

// A blocked nested worker or an unsupported browser falls back to the same
// deterministic simulation, starting from the untouched input for that match.
async function playDays(w,options={},progress=()=>{},pause){
 const lanes=Math.max(1,Math.min(3,Math.floor((globalThis.navigator?.hardwareConcurrency||2)/2)));
 const workers=[];
 let serial=0;
 // A lane can finish several fixtures. A delayed or repeated message
 // belongs to the job that sent it, never to the current callback.
 async function play(worker,match){
  const roundJob=++serial;
  let timer;
  try{
   return await new Promise((resolve,reject)=>{
    timer=setTimeout(()=>reject(Error('Werkproces reageert niet')),30000);
    worker.onmessage=({data})=>{
     if(!Number.isSafeInteger(data?.roundJob))return reject(Error('Onbekend wedstrijdantwoord'));
     if(data.roundJob!==roundJob)return;
     if(data.error||!data.match)reject(Error(data.error||'Ontbrekend wedstrijdresultaat'));
     else resolve(data.match);
    };
    worker.onmessageerror=worker.onerror=e=>{e.preventDefault?.();reject(Error('Werkproces gestopt'))};
    worker.postMessage({roundJob,match});
   });
  }finally{clearTimeout(timer)}
 }
 async function batch(matches,day){
  let next=0,completed=0;
  const results=new Array(matches.length);
  const notify=()=>progress({day,completed,total:matches.length});
  notify();
  async function lane(k){
   if(workers[k]===undefined&&typeof Worker==='function'&&lanes>1){
    try{workers[k]=new Worker(new URL('../world/game-round.js',import.meta.url),{type:'module'})}
    catch{workers[k]=null}
   }
   while(next<matches.length){
    const i=next++,job=matches[i],worker=workers[k];
    if(worker){
     try{results[i]=await play(worker,job)}
     catch{
      // Stop retrying an unavailable lane on every day of this request.
      worker.terminate();workers[k]=null;
      progress({day,completed,total:matches.length,fallback:true});
     }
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
