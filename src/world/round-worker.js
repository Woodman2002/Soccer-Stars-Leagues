// world/round-worker.js
const modWorldRoundWorker=(()=>{
const {simulate}=modCoreAi;
self.onmessage=({data})=>{
 try{self.postMessage({match:simulate(data)})}
 catch(error){self.postMessage({error:error.message})}
};

return {};
})();
