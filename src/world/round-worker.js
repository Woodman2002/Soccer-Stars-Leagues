// world/round-worker.js
const modWorldRoundWorker=(()=>{
const {simulate}=modCoreAi;
self.onmessage=({data:request})=>{
 // The Node adapter sends a single unwrapped match to each worker.
 const {roundJob}=request;
 const data=roundJob==null?request:request.match;
 try{
  // Worker messages lose the shape of the bodies created by resetBoard.
  // Restore that layout for the hot collision loop. Keep velocities, flags
  // and restart seeds exactly as sent, including for a match in progress.
  if(data.board)data.board=data.board.map(b=>Object.assign(
   modCorePhysics.body(b.x,b.y,b.r,b.m,b.side,b.slot),b));
  self.postMessage({roundJob,match:simulate(data)})
 }
 catch(error){self.postMessage({roundJob,error:error.message})}
};

return {};
})();
