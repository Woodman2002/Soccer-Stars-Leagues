 // Keep this editor local to its panel. A one-match plan may itself be
 // opened from another screen. Its draft never enters a career backup.
 const boardView=ui345('.editor345'),roll=ui345('.roll345'),display=ui345('#display345');
 const zoom=ui345('#zoom345'),swapDialog=ui345('.switchDialog345');
 let shirts=national||w.custom?null:squad14.numbers(t);
 const numberOf=p=>p?(shirts?.[p.id]??t.roster.indexOf(p)+1):'–';
 const profileOf=p=>national?'story20:'+p.id:'player:'+t.roster.indexOf(p);
 wrap.style.cssText=modUiPrestige.theme345(t);
 wrap.style.setProperty('--pitch-disc',modUiDiscs.numberedFace(t));
 const tools=ui345('#editTools17');
 for(const [key,text,d] of [
  ['undo','Laatste wijziging ongedaan maken','M9 5 3 11l6 6M4 11h10a6 6 0 0 1 6 6v2'],
  ['mirror','Opstelling spiegelen','M12 2v3m0 4v6m0 4v3M3 19V5l6 14H3Zm18 0V5l-6 14h6Z']
 ]){
  const button=tools.querySelector('[data-edit17='+key+']');
  button.innerHTML=pitchIcon345(d);
  button.title=text;button.setAttribute('aria-label',text);
 }
 function person(p,index){
  const n=numberOf(p),text=p?.name||'Vrije plek';
  const sub=index>=5;
  const action=sub?'Inbrengen voor '+(five[focus]?.name||'de vrije plek'):'Plek kiezen of spelers wisselen';
  return '<div class="candidate345'+(focus===index?' focus345':'')+'" data-assignment="'+index+'">'+
   '<button type="button" class="switch345" aria-label="'+esc(action+' · '+n+' · '+text)+'" aria-pressed="'+(picked===index)+'"><b>'+n+'</b></button>'+
   (p?'<button type="button" class="person345" aria-label="'+esc('Profiel van '+p.name+', nummer '+n+', '+measurements345[display.value]+' '+metric(p))+'" data-act="'+esc(profileOf(p))+'">'+
   '<span title="'+esc(p.name)+'" data-surname345="'+esc(surname345(p))+'">'+esc(surname345(p))+'</span>'+badge(p)+'</button>':'<span>Vrij</span>')+'</div>';
 }
 function metric(p){return pitchStat345(w,t,p,display.value,national)}
 function badge(p){
  const value=metric(p);
  const rating=display.value==='rating'?' '+modUiShared.rating346(value):'';
  return '<strong class="metric345'+rating+'">'+esc(value)+'</strong>';
 }
 // Keep words intact in the two lines available alongside the number
 // and the selected statistic. Refit from the original name after changing
 // the statistic or rotating the phone. The profile always has its full name.
 const measure=document.createElement('canvas').getContext('2d');
 function fitNames345(){
  const labels=[...roll.querySelectorAll('[data-surname345]')];
  if(!labels.length||!roll.clientWidth||!measure)return;
  const text=getComputedStyle(labels[0]);
  measure.font=text.fontWeight+' '+text.fontSize+' '+text.fontFamily;
  const sizes=labels.map(label=>label.getBoundingClientRect().width);
  labels.forEach((label,i)=>{
   const words=label.dataset.surname345.split(' '),last=words.pop();
   const fits=s=>measure.measureText(s).width<=sizes[i]-.5;
   function short(s){
    if(fits(s))return s;
    const chars=Array.from(s);
    while(chars.length&&!fits(chars.join('')+'…'))chars.pop();
    return chars.join('')+'…';
   }
   const name=words.length?short(words.join(' '))+' '+short(last):short(last);
   if(label.textContent!==name)label.textContent=name;
  });
 }
 function scrollCue345(){
  const top=roll.scrollTop>1,bottom=roll.scrollTop+roll.clientHeight<roll.scrollHeight-1;
  roll.previousElementSibling.dataset.more=top&&bottom?'↕':top?'↑':bottom?'↓':'';
 }
 roll.addEventListener('scroll',scrollCue345,{passive:true});
 function draw345(){
  // Project the whole available pool. Reconstruct the bench only when a
  // separate action (staff advice, a preset) has supplied a different five.
  if(bench.length+five.filter(Boolean).length!==pool.length||bench.some(p=>five.includes(p)))bench=pool.filter(x=>!five.includes(x));
  const top=roll.scrollTop;
  ui345('#base345').textContent='Basis ('+five.filter(Boolean).length+')';
  ui345('#subs22 h4').textContent='Wissels ('+bench.length+')';
  list.innerHTML=five.map(person).join('');
  ui345('#reserves22').innerHTML=bench.map((p,i)=>person(p,i+5)).join('');
  if(!bench.length)ui345('#reserves22').innerHTML='<p>Geen wissels</p>';
  roll.scrollTop=top;
  board.innerHTML='<span class="turf345" aria-hidden="true"></span>'+points.map(([x,y],i)=>{
   const p=five[i],number=numberOf(p);
   // Limit the invisible rim to half the nearest centre distance. Pitch
   // units are fractions of a full 840 × 480 field, even when rotated.
   const clearance=50*Math.min(...points.map(([u,v],j)=>i===j?Infinity:Math.hypot((u-x)*840/480,v-y)));
   return '<button type="button" class="formdot'+(i===focus?' on':'')+'" data-slot="'+i+'" style="'+modUiDrag.position(x,y)+';--clearance:'+clearance+'" aria-pressed="'+(picked===i)+'" aria-label="'+
    esc(number+' · '+(p?.name||'Vrij')+' · '+measurements345[display.value]+' '+metric(p))+'">'+number+'</button>';
  }).join('');
  modUiSubstitutions.showLanes(board,points);
  const p=five[focus],n=numberOf(p);
  const tip=picked===null?'Sleep een schijf of tik op twee nummers om te wisselen.':'Tik op het gras om te verplaatsen of op een nummer om te wisselen.';
  ui345('#pick31').innerHTML=p?'<button type="button" data-act="'+esc(profileOf(p))+'">'+
   '<b class="focusDisc345">'+n+'</b><span><b>'+esc(p.name)+'</b><small>'+esc(p.profile)+' · '+modUiShared.fitness49(p.fit)+'% fit</small></span>'+
   '<span class="focusRating345"><small>Rating</small><strong class="'+modUiShared.rating346(overall(p))+'">'+overall(p)+'</strong></span>'+
   pitchIcon345('m9 6 6 6-6 6')+'</button>':'<b>Vrije plek</b>';
  ui345('.pitchTip345').textContent=tip;
  fitNames345();scrollCue345();
 }
 function reveal345(){
  const item=roll.querySelector('.focus345');
  if(!item)return;
  const r=item.getBoundingClientRect(),view=roll.getBoundingClientRect();
  if(r.top<view.top)roll.scrollTop+=r.top-view.top;
  else if(r.bottom>view.bottom)roll.scrollTop+=r.bottom-view.bottom;
  scrollCue345();
 }
 function exchange345(a,b,point){
  if(working||a===b||Math.min(a,b)>=5)return;
  if(a>=5)[a,b]=[b,a];
  const next=points.slice();
  if(point)next[a]=point;
  if(!legal(next))return;
  history.remember();
  if(b<5)[five[a],five[b]]=[five[b],five[a]];
  else [five[a],bench[b-5]]=[bench[b-5],five[a]];
  points=next;focus=a;picked=null;changed();paint();reveal345();
  hint.textContent=b<5?'Spelers omgewisseld.':five[a].name+' op plek '+(a+1)+'.';
 }
 function freeSpot345(index,point){
  if(working||index<5||!bench[index-5])return;
  const name=bench[index-5].name;
  ui345('#out345').textContent='Wie vervangt '+name+'?';
  const menu=swapDialog.querySelector('div');
  menu.innerHTML=five.map((p,i)=>{
   const trial=points.slice();trial[i]=point;
   const valid=legal(trial);
   return '<button type="button" data-out345="'+i+'"'+(valid?'':' disabled')+'><b>'+numberOf(p)+'</b>'+esc(p.name)+(valid?'':' · te weinig ruimte')+'</button>';
  }).join('');
  menu.onclick=e=>{
   const option=e.target.closest('button:not(:disabled)');
   if(!option||!swapDialog.open)return;
   swapDialog.close();exchange345(+option.dataset.out345,index,point);
  };
  swapDialog.querySelector(':scope > button').onclick=()=>swapDialog.close();
  swapDialog.showModal();
 }
 function move345(index,point){
  if(working)return;
  const trial=points.slice();trial[index]=point;
  if(!legal(trial)){hint.textContent='Niet verplaatst. De schijven mogen elkaar niet raken.';return}
  if(same(points,trial))return;
  history.remember();points=trial;focus=index;picked=null;changed();paint();reveal345();
  hint.textContent='Plek '+(index+1)+' gewijzigd · '+(five[index]?.name||'Vrije plek');
 }
 function select345(i){
  if(working)return;
  if(i>=5)return exchange345(focus,i);
  if(picked!==null&&picked!==i)return exchange345(i,picked);
  picked=picked===i?null:i;focus=i;
  hint.textContent=picked===null?'':'Tik op een ander nummer om te wisselen.';
  paint();reveal345();
 }
 gestures345(wrap,board,read,(index,drop)=>{
  if(drop.swap!=null)exchange345(index,drop.swap);
  else if(index>=5)freeSpot345(index,drop.point);
  else move345(index,drop.point);
 });
 function keyboardFocus345(button){
  if(!button)return;
  button.focus({preventScroll:true});
  // The chosen reserve has moved into the starting five. In landscape the
  // list itself can be taller than the viewport, even after reveal345().
  const rect=button.getBoundingClientRect(),nav=$('.nav15')?.getBoundingClientRect();
  const bottom=mount&&nav?.height?Math.min(innerHeight,nav.top):innerHeight;
  if(rect.top<0||rect.bottom>bottom||!mount)button.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
 }
 roll.onclick=e=>{
  const button=e.target.closest('.switch345');if(!button)return;
  const i=+button.closest('[data-assignment]').dataset.assignment;
  select345(i);
  if(!e.detail)keyboardFocus345(ui345('[data-assignment="'+focus+'"] .switch345'));
 };
 board.onclick=e=>{
  // A phone can retarget a tap to another nearby button. Honour the
  // nearest centre for a pointer, and the focused button for a keyboard.
  const dot=e.detail?hit345(e.clientX,e.clientY,board.querySelectorAll('[data-slot]'),22):e.target.closest('[data-slot]');
  if(dot){
   select345(+dot.dataset.slot);
   if(!e.detail)keyboardFocus345(board.querySelector('.on'));
   return;
  }
  if(picked!==null)move345(focus,modUiDrag.point(board.getBoundingClientRect(),e));
 };
 display.onchange=()=>{
  paint();
  hint.textContent=display.value==='mark'?'Gemiddelde van beoordeelde '+(national?'interlands':'clubduels')+' dit seizoen.':display.value==='time'?'Bijdrage aan de ploegklok bij de huidige fitheid.':'';
 };
 zoom.onclick=()=>{
  const large=boardView.classList.toggle('zoom345');
  zoom.setAttribute('aria-pressed',String(large));zoom.setAttribute('aria-label',large?'Veld verkleinen':'Veld vergroten');
  board.scrollIntoView({block:'nearest'});
 };
 if(window.ResizeObserver){
  const observer=new ResizeObserver(()=>{fitNames345();scrollCue345()});
  observer.observe(board);observer.observe(roll);
 }
 document.fonts?.ready.then(fitNames345);
 // A modal editor and the player's profile share #sheet. Restore the actual
 // nodes rather than reconstructing the plan, undo stack and selection.
 boardView.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]');
  if(!button||working)return;
  const sheet=$('#sheet'),body=sheet.querySelector('.sheetbody');
  const before=mount?null:[...sheet.childNodes],y=sheet.scrollTop,bodyY=body?.scrollTop,listY=roll.scrollTop;
  const left=choices.scrollLeft,pageY=window.scrollY;
  const row=button.closest('[data-assignment]')?.dataset.assignment;
  function restore(refresh=false){
   if(before){
    if(sheet.querySelector('#toast'))document.body.append($('#toast'));
    sheet.replaceChildren(...before);modUiShared.sheetPalette346(sheet);sheet.scrollTop=y;
    if(body)body.scrollTop=bodyY;
   }else sheet.close();
   if(refresh){
    if(shirts)shirts=squad14.numbers(t);
    paint();
    const source=row==null?'#pick31 button':'[data-assignment="'+row+'"] .person345';
    ui345(source)?.focus({preventScroll:true});
   }
   roll.scrollTop=listY;choices.scrollLeft=left;
   window.scrollTo({top:pageY,behavior:'instant'});
  }
  const back=modUiShared.return345(button,restore,'Terug naar de opstelling');
  // Saving an individual property does not apply or discard a tactical
  // draft. Only this profile owns the live editor and its undo history.
  back.refreshPlan347=()=>restore(true);
  back.dirtyPlan347=()=>dirty;
 });
