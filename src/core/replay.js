// core/replay.js
const modCoreReplay=(()=>{
const {cloneBoard,step,HZ}=modCorePhysics;

// Store only launch conditions. Frames are reconstructed on demand, from
// the same integrator as the live shot, including its final goal-line step.
// Match and replay feed all physical ticks through the same fingerprint.
const scratch23=new Float64Array(4),bits23=new Uint32Array(scratch23.buffer);
function digest23(board,hash=2166136261){
 for(const b of board){
  scratch23[0]=b.x;scratch23[1]=b.y;scratch23[2]=b.vx;scratch23[3]=b.vy;
  for(let j=0;j<8;j++)hash=Math.imul(hash^(scratch23[j>>1]===0?0:bits23[j]),16777619);
 }
 return hash>>>0;
}
function mark23(board,n,result){return [n,result,digest23(board)]}
function verify23(record,board,n,result,digest){
 if(record.rules>modCorePhysics.RULES||record.digest23!=null&&record.digest23!==digest||
    record.check23&&String(record.check23)!==String(mark23(board,n,result))||
    record.goalie==null&&record.goal!=null&&record.goal!==result)throw Error('Herhaling wijkt af van het opgeslagen duel');
}
function recordShot(board,slot,player,action,turn,kick){
 return {rules:modCorePhysics.RULES,board:cloneBoard(board),slot,player:player.name,power:action.power,turn,kick};
}
function pack21(m){
 const shots=(m.shots20||[]).concat(m.penReplays21||[]);
 return shots.map(x=>{
  const {board,fitness,on,intent,...header}=x;
  return [header,board.map(b=>[b.x,b.y,b.vx,b.vy,b.r,b.m,b.restartSeed??null,b.returns||0,+!!b.off21])];
 });
}
// Menus can check a recording without unpacking every position in it.
// Partly damaged legacy recordings may still contain usable turns.
function savedTurn49(entry){
 if(!Array.isArray(entry)||!entry[0]||typeof entry[0]!=='object')return false;
 const raw=entry[1];
 if(!Array.isArray(raw)||raw.length!==11)return false;
 for(let i=0;i<11;i++){
  const b=raw[i];
  if(!Array.isArray(b)||b.length<6)return false;
  for(let k=0;k<6;k++)if(!Number.isFinite(b[k]))return false;
 }
 return true;
}
const hasFilm49=f=>Array.isArray(f.film21)&&f.film21.some(savedTurn49);
function load21(f){
 const shots20=[],penReplays21=[];
 for(const entry of Array.isArray(f.film21)?f.film21:[]){
  if(!savedTurn49(entry))continue;
  const [h,raw]=entry;
  const board=raw.map(([x,y,vx,vy,r,m,seed,returns,off],i)=>({x,y,vx,vy,r,m,slot:i<10?i%5:i,side:i<10?Math.floor(i/5):-1,...(seed!=null?{restartSeed:seed}:{}),...(returns?{returns}:{}),...(off?{off21:true}:{})}));
  (h.goalie==null?shots20:penReplays21).push({...h,board});
 }
 return {shots20,penReplays21,changes:f.changes,injuries21:f.injuries21};
}
// Keep the exact contact tick only for the viewer. The normal four-tick
// sampling, checksums and stored films stay unchanged. Multiple impacts in
// one tick share its final frame but remain individually selectable.
function contactRecorder(board,contacts){
 if(!contacts)return null;
 return (kind,a,b)=>{
  if(kind==='return')return;
  contacts.push({kind,a:board.indexOf(a),b:b?board.indexOf(b):null});
 };
}
function recordFrame(frames,board,n,sample,contacts){
 const last=contacts?.at(-1);
 const contact=last&&!last.step;
 if(!sample&&!contact)return;
 if(contact)for(let i=contacts.length-1;i>=0&&!contacts[i].step;i--){
  Object.assign(contacts[i],{step:n,index:frames.length});
 }
 frames.push({step:n,board:cloneBoard(board)});
}
function penaltyReplay21(record,contacts){
 const board=cloneBoard(record.board),frames=[{step:0,board:cloneBoard(board)}];
 if(!Number.isInteger(record.ticks)||record.ticks<1||record.ticks>5*HZ)throw Error('Ongeldige strafschop');
 const g=board[record.goalie],t=board[record.slot],b=board[10];
 const listen=contactRecorder(board,contacts);
 let digest;for(let i=0;i<record.ticks;i++){
  if(i===record.delay&&record.delay)g.vy=record.velocity;
  step([t,g,b],listen,record.rules??4);digest=digest23(board,digest);
  recordFrame(frames,board,i+1,(i+1)%4===0||i+1===record.ticks,contacts);
 }
 verify23(record,board,record.ticks,null,digest);
 return {frames,seconds:record.ticks/HZ};
}

function replayFrames(record,contacts=null){
 if(record.goalie!=null)return penaltyReplay21(record,contacts);
 const board=cloneBoard(record.board),frames=[{step:0,board:cloneBoard(board)}];
 const listen=contactRecorder(board,contacts);
 let digest;for(let n=1;n<=1200;n++){
  const result=step(board,listen,n<=(record.previousSteps||0)?1:(record.rules??1));
  digest=digest23(board,digest);if(result!==-2)verify23(record,board,n,result,digest);
  recordFrame(frames,board,n,n%4===0||result!==-2,contacts);
  if(result!==-2)return {frames,seconds:n/HZ,goal:result};
 }
 throw Error('Onvolledige schotherhaling');
}

return {digest23,mark23,pack21,load21,recordShot,replayFrames,hasFilm49};
})();
