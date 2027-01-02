// One gesture owns the list and the pitch until release. Previews never
// change either the draft or its undo stack, even on a lost pointer.
function gestures345(wrap,board,read,done){
 const rail=wrap.querySelector('.roll345'),hint=wrap.querySelector('#hint22');
 const parent=wrap.closest('dialog')||document.body;
 const scroll=wrap.closest('.sheetbody')||document.scrollingElement;
 const page=()=>scroll.clientHeight<scroll.scrollHeight?scroll:parent===document.body?document.scrollingElement:parent;
 const point=(rect,x,y)=>modUiDrag.point(rect,{clientX:x,clientY:y});
 const inside=(rect,x,y)=>x>=rect.left&&x<rect.right&&y>=rect.top&&y<rect.bottom;
 const discs=()=>[...board.querySelectorAll('[data-slot]')];
 let gesture=null,suppress=false;
 function hit(x,y,nodes,radius=14){
  let nearest=null,best=Infinity;
  for(const node of nodes){
   const b=node.getBoundingClientRect();
   const d=Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2);
   if(d<best&&d<=Math.max(radius,b.width/2+3)){best=d;nearest=node}
  }
  return nearest;
 }
 function preview(g){
  const {clientX:x,clientY:y}=g;
  const r=board.getBoundingClientRect();
  if(Math.abs(r.width-g.rect.width)>.5||Math.abs(r.height-g.rect.height)>.5||!g.source.isConnected){cancel();return}
  g.pick=null;
  const pos=document.elementFromPoint(x,y),row=pos?.closest('[data-assignment]');
  let text=g.who+' · buiten het veld',mark=null,pointOnPitch;
  if(row&&rail.contains(row)){
   const index=+row.dataset.assignment;
   if(g.index!==index&&(index<5||g.index<5)){
    mark=row;
    g.pick={swap:index};text=g.who+' ↔ '+(g.people[index]?.name||'vrije plek');
   }else text=g.index===index?g.who:'Kies een basisspeler';
  }else if(pos&&board.contains(pos)&&inside(r,x,y)){
   const dest=!g.onField&&hit(x,y,g.discs);
   if(dest){
    const index=+dest.dataset.slot;
    if(index!==g.index){
     mark=dest;g.pick={swap:index};text=g.who+' ↔ '+(g.people[index]?.name||'vrije plek');
    }else text=g.who;
   }else{
    const p=point(r,x-g.shiftX,y-g.shiftY);
    const trial=g.points.slice();
    pointOnPitch=p;
    if(g.index<5){
     trial[g.index]=p;
     if(modCoreFormations.legal(trial)){
      g.pick={point:p};text=g.who+' · verplaatsen';
     }else text='De schijven mogen elkaar niet raken.';
    }else if(g.points.some((_,i)=>modCoreFormations.fits(p,g.points.filter((_,k)=>k!==i)))){
     g.pick={point:p};text=g.who+' · kies wie eruit gaat';
    }else text='Te weinig ruimte voor deze speler.';
   }
  }
  if(g.mark!==mark){
   g.mark?.classList.remove('landing345');mark?.classList.add('landing345');g.mark=mark;
  }
  if(pointOnPitch){
   g.marker.hidden=false;
   g.marker.style.cssText=modUiDrag.position(...pointOnPitch);
   g.marker.classList.toggle('bad345',!g.pick);
   const preview=g.points.slice();
   if(g.index<5&&g.pick)preview[g.index]=pointOnPitch;
   modUiSubstitutions.showLanes(board,preview);
  }else{
   g.marker.hidden=true;
   modUiSubstitutions.showLanes(board,g.points);
  }
  g.ghost.textContent=text;
  g.ghost.classList.toggle('bad345',!g.pick);
  const x1=Math.max(6,Math.min(innerWidth-g.ghost.offsetWidth-6,x-g.ghost.offsetWidth/2));
  g.ghost.style.left=x1+'px';
  g.ghost.style.top=(y<70?y+22:y-g.ghost.offsetHeight-25)+'px';
 }
 function arm(g){
  if(g!==gesture||g.mode)return;
  g.mode='drag';
  g.ghost=document.createElement('span');g.ghost.className='drag345';
  g.ghost.style.setProperty('--pitch-accent',getComputedStyle(wrap).getPropertyValue('--accent'));
  parent.append(g.ghost);
  g.marker=document.createElement('i');g.marker.className='marker345';g.marker.textContent=g.number;
  g.marker.hidden=true;board.append(g.marker);
  g.source.classList.add('moving345');
  board.classList.add('dragging345');
  preview(g);
 }
 function move(e){
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.moved&&Math.hypot(dx,dy)<(g.touch?7:4))return;
  if(e.cancelable)e.preventDefault();
  g.clientX=e.clientX;g.clientY=e.clientY;g.moved=true;
  // A swipe on a name scrolls. A short hold, a sideways movement or
  // starting on a shirt always picks up the player, also on touch.
  if(!g.mode&&g.canScroll&&Math.abs(dy)>Math.abs(dx)*3&&Math.abs(dx)<9&&e.timeStamp-g.stamp<190)g.mode='scroll';
  if(g.mode==='scroll'){
   const diff=g.lastY-e.clientY,old=rail.scrollTop;
   rail.scrollTop+=diff;g.lastY=e.clientY;
   page().scrollTop+=diff-(rail.scrollTop-old);
   return;
  }
  if(!g.mode)arm(g);else preview(g);
  if(g!==gesture)return;
  // While dragging from a long bench the user can reveal the first five.
  if(!g.frame){
   function pan(){
    g.frame=0;if(g!==gesture)return;
    const r=rail.getBoundingClientRect(),edge=24;
    const {clientX:x,clientY:y}=g;
    let target=rail,dy=0;
    if(inside(r,x,y))dy=y<r.top+edge?-6:y>r.bottom-edge?6:0;
    // In landscape and in the magnified editor the playing surface can
    // extend past the viewport. Only scroll while that edge is obscured.
    const pitch=board.getBoundingClientRect();
    if(x>=pitch.left&&x<pitch.right){
     const full=parent===document.body;
     const nav=full?document.querySelector('.nav15')?.getBoundingClientRect():null;
     const top=full?(nav?.top<=1?Math.max(0,nav.bottom):0):parent.querySelector('header').getBoundingClientRect().bottom;
     const bottom=full?(nav?.bottom>=innerHeight-1?Math.min(innerHeight,nav.top):innerHeight):parent.getBoundingClientRect().bottom;
     if(y>=top&&y<bottom){
      target=page();
      dy=y<top+edge&&pitch.top<top?-6:y>bottom-edge&&pitch.bottom>bottom?6:0;
     }
    }
    const old=target.scrollTop;target.scrollTop+=dy;
    if(old!==target.scrollTop){preview(g);g.frame=requestAnimationFrame(pan)}
   }
   g.frame=requestAnimationFrame(pan);
  }
 }
 function end(e){
  const g=gesture;
  if(!g||e.pointerId!==g.id)return;
  const release=e.type==='pointerup';
  if(release&&(g.moved||Math.hypot(e.clientX-g.x,e.clientY-g.y)>=(g.touch?7:4)))move(e);
  if(g!==gesture)return;
  gesture=null;
  clearTimeout(g.timer);cancelAnimationFrame(g.frame);
  g.events.abort();
  g.source.classList.remove('moving345');g.mark?.classList.remove('landing345');
  g.ghost?.remove();g.marker?.remove();board.classList.remove('dragging345');
  suppress=!!g.mode||!release;
  if(g.button.hasPointerCapture?.(g.id))g.button.releasePointerCapture(g.id);
  if(g.mode!=='drag'||!wrap.isConnected)return;
  modUiSubstitutions.showLanes(board,g.points);
  if(!release||!g.moved){
   hint.textContent='Verplaatsing afgebroken. De oude plek blijft staan.';return;
  }
  if(!g.pick){
   hint.textContent=inside(g.rect,g.clientX,g.clientY)?'Niet verplaatst. De schijven mogen elkaar niet raken.':'Verplaatsing afgebroken. De oude plek blijft staan.';return;
  }
  done(g.index,g.pick);
 }
 function cancel(){if(gesture)end({type:'cancel',pointerId:gesture.id})}
 wrap.addEventListener('pointerdown',e=>{
  if(gesture||e.isPrimary===false||e.button!==0)return;
  suppress=false;
  const row=e.target.closest('[data-assignment]'),field=board.contains(e.target);
  if(!row&&!field||e.target.closest('[data-person345]'))return;
  const nodes=discs();
  // Pick up the nearest disc within the extended touch area. Keep
  // the existing precision for the drop and all pitch coordinates.
  const source=row||hit(e.clientX,e.clientY,nodes,22);
  if(!source)return;
  const index=+(row?source.dataset.assignment:source.dataset.slot),{points,five,bench}=read();
  const people=five.concat(bench),p=people[index];
  if(row&&!p)return;
  const button=row?e.target.closest('button')||row:source;
  try{button.setPointerCapture(e.pointerId)}catch{return}
  const touch=e.pointerType==='touch';
  const b=source.getBoundingClientRect();
  const events=new AbortController(),settings={signal:events.signal};
  const g=gesture={button,source,id:e.pointerId,x:e.clientX,y:e.clientY,lastY:e.clientY,stamp:e.timeStamp,
   clientX:e.clientX,clientY:e.clientY,rect:board.getBoundingClientRect(),index,people,points,discs:nodes,
   shiftX:field?e.clientX-b.left-b.width/2:0,shiftY:field?e.clientY-b.top-b.height/2:0,
   touch,canScroll:row&&touch&&!e.target.closest('.switch345'),events,onField:field,
   who:p?.name||'Vrije plek',number:source.querySelector('b')?.textContent||source.textContent};
  if(touch&&row)g.timer=setTimeout(()=>arm(g),220);
  for(const key of ['blur','pagehide','resize'])window.addEventListener(key,cancel,settings);
  window.addEventListener('pointerdown',ev=>{if(ev.pointerId!==g.id)cancel()},{...settings,capture:true});
  window.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();cancel()}},settings);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},settings);
  window.addEventListener('pointermove',move,{...settings,passive:false});
  for(const kind of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(kind,end,settings);
 });
 wrap.addEventListener('contextmenu',e=>{if(gesture)e.preventDefault()});
 wrap.addEventListener('click',e=>{
  if(suppress&&e.detail!==0){suppress=false;e.stopImmediatePropagation();e.preventDefault()}
 },true);
}
