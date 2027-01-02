// The same shirt, figures and routes as on the team and player pages.
// Slot numbers stay internal. Games and marks refer to this season only.
const measurements345={
 rating:'Rating',fit:'Fitheid',mark:'Gem. cijfer',power:'Schotkracht',aim:'Precisie',mass:'Massa',stamina:'Conditie',time:'Actietijd'
};
function pitchStat345(w,t,p,key,national){
 if(!p)return '–';
 if(key==='rating')return overall(p);
 if(key==='fit')return modUiShared.fitness49(p.fit)+'%';
 if(key==='time')return modCorePlayers.timeContribution(p).toFixed(2).replace('.',',')+' s';
 if(key==='mark'){
  if(!national)return squad14.perf(w,t,p).grade?.toFixed(2).replace('.',',')??'–';
  const matches=(p.life20?.detail21||[]).filter(r=>r[0]===w.year&&r[2].startsWith('intl/')&&r[19]>0&&r[3]>(r[24]||0));
  const n=matches.reduce((v,r)=>v+r[3]-(r[24]||0),0);
  return n?(matches.reduce((v,r)=>v+r[19],0)/(10*n)).toFixed(2).replace('.',','):'–';
 }
 return p[key]??'–';
}
function surname345(p){
 if(!p)return 'Vrij';
 const name=p.name.trim().split(/\s+/);
 return (name.length>1?name.slice(1):name).join(' ');
}
const pitchIcon345=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
function editorMarkup345(testable,size){
 const adjust=modUiSubstitutions.tools17('editTools17',{reset:false});
 return '<section class="editor345" aria-label="Opstelling bewerken">'+
  '<div class="tacticBar345"><label>'+pitchIcon345('m12 3 2.8 6 6.7.7-5 4.7 1.3 6.5-5.8-3.3L6.2 21l1.3-6.5-5-4.7 6.7-.7Z')+
   '<select id="display345" aria-label="Statistiek op het veld">'+options(Object.entries(measurements345),'rating')+'</select></label>'+
   '<div><small>Opstelling</small><b id="current31"></b></div>'+
   '<button type="button" id="zoom345" aria-label="Veld vergroten" aria-pressed="false">'+pitchIcon345('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5')+'</button></div>'+
  '<div class="work345">'+
   '<section class="group345" aria-label="Spelers"><h3>Selectie <span>('+size+')</span></h3>'+
    '<div class="roll345" tabindex="0" role="region" aria-label="Basis en wissels"><h4 id="base345">Basis</h4><div id="starter22"></div>'+
    '<div id="subs22"><h4>Wissels</h4><div id="reserves22"></div></div></div></section>'+
   '<div class="board345"><div id="formation" class="formboard tacticalPitch" aria-label="Eigen speelhelft, aanval richting de middenstip"></div></div>'+
   '<div class="controls345">'+
    '<div class="store345"><button id="cancel22" type="button" aria-label="Wijzigingen herstellen">'+pitchIcon345('M4 4v6h6M4 10a8 8 0 1 1 1 7')+'<span>Herstellen</span></button>'+
    '<button id="save22" type="button">'+pitchIcon345('M4 4h13l3 3v13H4z M8 4v6h8V4 M8 20v-6h8v6')+'<span>Opslaan</span></button></div>'+
    adjust+'<div id="pick31"></div>'+
   '</div>'+
  '</div>'+
  '<small id="hint22" role="status"></small><div id="missing49" hidden></div>'+
  '<dialog class="switchDialog345" aria-labelledby="out345"><h3 id="out345"></h3><div></div><button type="button">Annuleren</button></dialog>'+
  '<div class="info345"><details class="profile31"><summary>Ploegklok</summary><div id="focus22" class="stats17"></div>'+
  '<p>Tik op een naam voor het profiel. Sleep een speler naar het veld of tik op twee nummers om te wisselen. Houd de naam even vast om binnen de lijst te slepen.</p></details>'+
  '<details id="diff49"><summary></summary><div></div></details>'+
  (testable?'<details id="drill44"><summary>Testen</summary><p>Je staf vergelijkt je vijf met andere opstellingen bij een gelijke stand, een voorsprong en een achterstand. De oefening kost geen fitheid.</p><button id="review44">Start vergelijking</button><p id="verdict44" role="status"></p><button id="try44" hidden>Probeer het advies</button></details>':'')+
  '</div></section>';
}
// Place captions only in free space, without shifting a real playing position
// to accommodate a name. Begin with the most constrained disc. In a crowded
// corner try a shorter label and retain the full name in the list and profile.
function captions345(board){
 if(!board.isConnected||!board.clientWidth)return;
 const rect=board.getBoundingClientRect(),width=rect.width;
 // The goal and the caption below our last defender have their own strip
 // beyond the byline. This area never changes the scale or hit test.
 board.style.removeProperty('--reserve345');
 const base=board.querySelector('.turf345').getBoundingClientRect().bottom-rect.y;
 let height=base;
 const nodes=[...board.querySelectorAll('.formdot')];
 const labels=[...board.querySelectorAll('.tag345')];
 if(nodes.length!==5||labels.length!==5)return;
 // Reconsider the complete surname after a drag, rotation or enlargement.
 for(const label of labels){
  const n=label.firstElementChild;
  label.style.removeProperty('width');
  if(n.title)n.textContent=n.title;
  else n.title=n.textContent;
 }
 const discs=nodes.map(n=>{
  const box=n.getBoundingClientRect();
  return {x:box.x-rect.x+box.width/2,y:box.y-rect.y+box.height/2,r:box.width/2+1};
 });
 const avoid=(box,{x,y,r})=>Math.hypot(Math.max(box.x-x,0,x-box.x-box.w),Math.max(box.y-y,0,y-box.y-box.h))<r;
 const overlap=(p,q)=>p.x+p.w+1>q.x&&q.x+q.w+1>p.x&&p.y+p.h+1>q.y&&q.y+q.h+1>p.y;
 function plan(limit){
  for(const label of labels)label.style.maxWidth=limit+'px';
  const choices=labels.map((label,i)=>{
   const w=Math.max(label.offsetWidth,label.lastElementChild.offsetWidth),h=label.offsetHeight,{x,y,r}=discs[i],spots=[];
   function offer(left,top,penalty){
    const p={x:Math.min(width-w-2,Math.max(2,left)),y:Math.min(height-h-2,Math.max(2,top)),w,h};
    if(discs.some(d=>avoid(p,d)))return;
    const dx=p.x+w/2,dy=p.y+h/2;
    const len=Math.hypot(dx-x,dy-y);
    const nearest=Math.min(...discs.map(d=>Math.hypot(dx-d.x,dy-d.y)));
    p.cost=len+penalty+Math.max(0,len-nearest)*4;
    spots.push(p);
   }
   for(const shift of [0,-.3,.3,-.5,.5]){
    offer(x-w/2+w*shift,y+r+1,0);
    offer(x-w/2+w*shift,y-r-h-1,14);
    // Stagger the labels when several discs start along one line.
    offer(x-w/2+w*shift,y+r+h+3,6);
    offer(x-w/2+w*shift,y-r-h*2-3,10);
   }
   for(const shift of [0,-.5,.5]){
    offer(x+r+1,y-h/2+h*shift,15);
    offer(x-r-w-1,y-h/2+h*shift,15);
   }
   // A narrow staggered back line can have no immediately adjacent opening.
   if(!spots.length||limit<=48){
    for(let cy=2;cy<height-h+4;cy+=8)for(let cx=2;cx<width-w+4;cx+=8)offer(cx,cy,12);
   }
   const seen=new Set(),places=[];
   for(const box of spots.sort((a,b)=>a.cost-b.cost)){
    const k=Math.round(box.x)+'/'+Math.round(box.y);
    if(!seen.has(k)){seen.add(k);places.push(box)}
    if(limit>38&&places.length===28)break;
   }
   return {i,places,w,h};
  }).sort((a,b)=>a.places.length-b.places.length);
  // Closely packed discs can share all their nearest openings. In the
  // smallest size also consider the entire pitch. As a last resort at
  // high text zoom reserve extra grass for only the captions that need it.
  function overflow(){
   if(limit>38)return null;
   const used=[];
   for(const {i,places,w,h} of choices){
    const spot=places.find(p=>!used.some(other=>overlap(p,other)));
    if(spot){used[i]=spot;continue}
    const x=Math.min(width-w-2,Math.max(2,discs[i].x-w/2));
    used[i]={x,y:height+2,w,h};height+=h+4;
   }
   return used;
  }
  if(!choices[0].places.length)return overflow();
  const out=[];
  const cheapest=choices.map(({places})=>places[0].cost);
  let budget=6000,min=Infinity,best=null;
  function fit(k,cost){
   if(k===choices.length){best=out.slice();min=cost;return}
   const {i,places}=choices[k];
   for(const box of places){
    // Once even the cheapest remainder exceeds the current solution,
    // the other sorted choices at this depth cannot improve it.
    const extra=box.cost-cheapest[k];
    if(--budget<0||cost+extra>=min)break;
    if(out.some(other=>overlap(box,other)))continue;
    out[i]=box;
    fit(k+1,cost+extra);
    delete out[i];
   }
  }
  fit(0,0);
  return best||overflow();
 }
 board.classList.remove('dense345');
 const cap=Math.min(122,width*.48);
 let arrangement=plan(cap);
 if(!arrangement){
  // A dense line may fit at a slightly smaller font without shortening
  // any names. Keep the larger lettering on all other formations.
  board.classList.add('dense345');
  arrangement=plan(cap)||plan(48)||plan(38);
 }
 if(height>base)board.style.setProperty('--reserve345',height-base+'px');
 board.querySelector('.pointers345')?.remove();
 let lines='';
 labels.forEach((label,i)=>{
  const box=arrangement?.[i];
  if(box){
   label.style.left=(box.x+(box.w-label.offsetWidth)/2)+'px';label.style.top=box.y+'px';
   const cx=box.x+box.w/2,cy=box.y+box.h/2,{x,y,r}=discs[i];
   const dist=d=>Math.hypot(cx-d.x,cy-d.y);
   if(dist(discs[i])>r+box.h/2+10||discs.some(d=>dist(d)<dist(discs[i]))){
    lines+='<path d="M'+x+' '+y+' L'+cx+' '+cy+'"/>';
   }
  }
 });
 // An unusually long name in a crowded corner can still need shortening.
 // Keep the solved caption rectangle stable and never cut a letter in half.
 for(const label of labels){
  const n=label.firstElementChild;
  if(n.scrollWidth<=n.clientWidth)continue;
  const chars=Array.from(n.title);
  label.style.width=label.offsetWidth+'px';
  let low=0,high=chars.length;
  while(low+1<high){
   const mid=(low+high)>>1;
   n.textContent=chars.slice(0,mid).join('')+'…';
   if(n.scrollWidth>n.clientWidth)high=mid;
   else low=mid;
  }
  n.textContent=chars.slice(0,low).join('')+'…';
 }
 if(lines)board.insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="pointers345" viewBox="0 0 '+width+' '+height+'" style="height:'+height+'px">'+lines+'</svg>');
}
