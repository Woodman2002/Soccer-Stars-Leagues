// Node adapter for the browser's own match worker. The career engine still
// decides which fixtures are independent and commits results in calendar order.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

if(!isMainThread&&workerData?.roundSource){
  globalThis.self={postMessage:result=>parentPort.postMessage(result)};
  await import('data:text/javascript;base64,'+workerData.roundSource);
  parentPort.on('message',data=>self.onmessage({data}));
}

export function roundPool(count,folder='dist/site'){
  if(!Number.isSafeInteger(count)||count<=0)throw Error('Ongeldig aantal wedstrijdworkers');
  const source=readFileSync(folder+'/world/game-round.js');
  const hash=createHash('sha256').update(source).digest('hex');
  const data={roundSource:source.toString('base64')};
  const lanes=[],size=Math.min(count,availableParallelism());
  let stopped=false;
  function lane(){
    const worker=new Worker(new URL(import.meta.url),{workerData:data});
    const state={worker};
    const fail=error=>{
      state.error=error;
      state.reject?.(error);
    };
    worker.on('error',fail);
    worker.on('exit',code=>{if(!stopped)fail(Error('Wedstrijdworker gestopt ('+code+')'))});
    worker.on('message',({match,error})=>{
      if(error||!match)fail(Error(error||'Ontbrekend wedstrijdresultaat'));
      else state.resolve(match);
      state.resolve=state.reject=null;
    });
    state.play=match=>new Promise((resolve,reject)=>{
      if(state.error)return reject(state.error);
      state.resolve=resolve;state.reject=reject;
      worker.postMessage(match);
    });
    return state;
  }
  async function batch(matches){
    if(stopped)throw Error('Wedstrijdworkers zijn al gestopt');
    const results=new Array(matches.length);
    let next=0;
    async function run(k){
      const worker=lanes[k]??=lane();
      while(next<matches.length){
        const i=next++;
        results[i]=await worker.play(matches[i]);
      }
    }
    await Promise.all(Array.from({length:Math.min(size,matches.length)},(_,k)=>run(k)));
    return results;
  }
  async function close(){
    stopped=true;
    await Promise.all(lanes.map(s=>s.worker.terminate()));
  }
  return {size,hash,batch,close};
}
