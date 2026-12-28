// ui/drag.js
const modUiDrag=(()=>{
const {legal,clampPoint}=modCoreFormations;
// The stored coordinates always refer to the attacking half running left to right.
// Project the same half pitch as the arena and invert only the input transform.
const vertical=()=>matchMedia('(orientation: portrait)').matches;
const position=(x,y)=>'left:'+200*x+'%;top:'+100*y+'%;--forward:'+200*x+'%;--across:'+100*y+'%';
const fromScreen=(u,v)=>vertical()?[(1-v)/2,u]:[u/2,v];
const point=(r,e)=>clampPoint(...fromScreen((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height));
function dragLineup(board,read,finish,preview){
 board.classList.add("tacticalPitch");
 board.setAttribute("aria-label","Eigen speelhelft, aanval richting de middenstip");
 let drag=null,suppress=false;
 const caption=board.id==='formation'?document.querySelector('#coach22 .pitch-dir b'):null;
 const bounds=()=>board.getBoundingClientRect();
 function move(e){
  const g=drag;if(!g||g.id!==e.pointerId)return;
  const r=bounds(),dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.trial&&Math.hypot(dx,dy)<3)return;
  if(!g.node.isConnected||Math.abs(r.width-g.r.width)>.5||Math.abs(r.height-g.r.height)>.5){g.abort=true;return}
  e.preventDefault();
  const {node,slot,initial}=g;
  const u=(dx+g.r.left-r.left)/r.width,v=(dy+g.r.top-r.top)/r.height;
  const tx=initial[slot][0]+(vertical()?-v:u)/2,ty=initial[slot][1]+(vertical()?u:v);
  const [x,y]=clampPoint(tx,ty),edge=x!==tx||y!==ty;
  g.trial=initial.map((p,i)=>i===slot?[x,y]:p);
  const bad=!legal(g.trial);
  node.classList.add('moving');node.classList.toggle('illegal',bad);node.classList.toggle('edge17',edge);
  if(!bad)preview?.(g.trial);
  node.style.cssText=position(x,y);
  const signal=board.dataset.signal31=bad?'Te dicht bij een speler':edge?'Veldgrens':node.getAttribute('aria-label')||String(slot+1);if(caption)caption.textContent=signal;
 }
 board.onpointerdown=e=>{
  if(drag||e.button!==0||e.isPrimary===false)return;
  suppress=false;
  const r=bounds(),initial=read().map(p=>p.slice());
  let node=e.target.closest('[data-slot],[data-pos]');
  // Pick nearest centre when the enlarged touch targets overlap.
  let best=Infinity;
  for(const n of board.querySelectorAll('[data-slot],[data-pos]')){
   if(n.disabled)continue;
   const i=+(n.dataset.slot??n.dataset.pos),p=initial[i];if(!p)continue;
   const [u,v]=vertical()?[p[1],1-2*p[0]]:[2*p[0],p[1]];
   const d=Math.hypot(e.clientX-r.left-u*r.width,e.clientY-r.top-v*r.height);
   if(d<best&&d<=Math.max(23,r.width*.065)){best=d;node=n}
  }
  if(!node||node.disabled)return;
  const slot=+(node.dataset.slot??node.dataset.pos);
  try{node.setPointerCapture(e.pointerId)}catch{return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,node,slot,r,initial};
 };
 board.onpointermove=move;
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(e.type==='pointerup')move(e);
  const {slot,trial,node,abort}=drag;drag=null;delete board.dataset.signal31;
  node.classList.remove('moving','illegal','edge17');if(caption)caption.textContent='Aanval';
  if(!trial&&!abort)return;
  suppress=true;
  const released=!abort&&e.type==='pointerup',valid=released&&legal(trial);
  if(node.isConnected)finish(slot,valid?trial:null,released&&!valid);
 };
 board.addEventListener('click',e=>{
  if(suppress&&e.detail!==0){suppress=false;e.stopImmediatePropagation();e.preventDefault()}
 },true);
}
return {dragLineup,position,point};
})();
