// Named events have no persistent ID in old recordings. Only use the
// players in this exact match, on the recorded side, and skip namesakes.
function matchNames346(rows,profile){
 if(!profile||!rows?.length)return;
 const players=[new Map(),new Map()];
 for(const p of rows){
  const side=players[p.s];
  if(side&&p.name)side.set(p.name,side.has(p.name)?null:p);
 }
 return (s,name)=>{
  const row=players[s]?.get(name);
  return row&&profile(row,name)||esc(name);
 };
}

// An action may also have a creator when a chance was missed. Only
// attach a name to an assisted goal when both the turn and the player's
// recorded count agree. Never infer a pass from the final deflection.
function assisted346(actions,rows){
 const recorded=new Map(rows.filter(p=>p.v?.assists21>0).map(p=>[p.s*100+p.i,p]));
 const counts=new Map(),partners=new Map();
 for(const a of actions){
  const [n,s,i,,,,,,flags,goal,,,creator,scorer=i]=a;
  if(goal!==s||flags&256||!Number.isInteger(creator)||creator<0||creator===scorer)continue;
  const row=recorded.get(s*100+creator);
  if(!row)continue;
  counts.set(row,(counts.get(row)||0)+1);
  partners.set(n,row);
 }
 for(const [n,p] of partners)if(counts.get(p)!==p.v.assists21)partners.delete(n);
 return partners;
}

// Resolve the contribution only on first opening. Hundreds of turns can
// feed a single percentage and shouldn't need hundreds of hidden controls.
if(typeof document!=='undefined')document.addEventListener('toggle',e=>{
 const box=e.target;
 if(!box.open||box.dataset?.source346==null||box.childElementCount>1)return;
 const root=box.closest('[data-lab]'),render=panels23.get(+root?.dataset.lab)?.state.sources346?.[box.dataset.source346];
 if(render)box.insertAdjacentHTML('beforeend','<div class="sources346">'+render()+'</div>');
},true);
// A big chance is defined by its xG. No complete measurement means
// the count is unknown, even when the sparse event counters are empty.
const bigChance346=key=>key==='big21'||key==='miss23';
function teamFigures346(q,{A,rows,team,total,item,subs,totals}){
 const sides=[0,1],sources=q.sources346=[];
 function bar(label,values,fmt,source){
  const id=source?sources.push(source)-1:null;
  return pair23(label,values[0],values[1],fmt,id);
 }
 const heading=(s,text)=>'<h5 class="side23'+s+'">'+team(s)+' · '+text+'</h5>';
 const byPlayer=(label,key,share=false)=>{
  const values=sides.map(s=>bigChance346(key)&&totals[s]==null?null:total(s,key));
  const all=values.reduce((sum,n)=>sum+(n??0),0);
  return bar(label,values,share?v=>percentage(v,all):v=>v??'–',all?()=>sides.map(s=>
   values[s]==null?heading(s,'–'):heading(s,share?values[s]+' van '+all:values[s])+rows.filter(p=>p.s===s&&p.v[key]>0)
    .sort((a,b)=>b.v[key]-a.v[key]).map(p=>click23('player346',p.s*100+p.i,
     '<span>'+esc(p.name)+'</span><b>'+p.v[key]+'</b>','contribution346')).join('')
  ).join(''):null);
 };
 const percentage=(v,all)=>all?Math.round(v*100/all)+'%':'–';
 const byTurn=(label,filter,share=false)=>{
  const groups=sides.map(s=>A.filter(a=>filter(a,s))),values=groups.map(list=>list.length);
  return bar(label,values,share?v=>percentage(v,A.length):undefined,groups.some(list=>list.length)?
   ()=>groups.map((list,s)=>heading(s,share?list.length+' van '+A.length:list.length)+list.map(a=>item(a)).join('')).join(''):null);
 };
 const xg=against=>{
  const values=sides.map(s=>totals[against?1-s:s]);
  return bar(against?'xGA':'xG',values,value21,values.some(Number.isFinite)?()=>sides.map(s=>{
   const playerSide=against?1-s:s;
   return !Number.isFinite(values[s])?heading(s,'–'):heading(s,value21(values[s]))+
    click23('xg346',playerSide,'Kansen van '+team(playerSide),'action23');
  }).join(''):null);
 };
 const other={
  touch23:'Balcontacten',turns:'Zetten',att23:'Aanvallend',def23:'Verdedigend',rails23:'Bandcontacten',board23:'Geslaagd via de band',
  gain23:'Veroveringen',loss23:'Balverlies',ownGoals:'Eigen doelpunten',
  ...(rows.some(p=>p.v.pushed22)?{pushed22:'Daarvan geduwd (oud)'}:{}),created21:'Kansen voorbereid',assists21:'Assists',
  error21:'Foutsignalen',cuts21:'Onderscheppingen',counters21:'Directe tegenpogingen',bankGoals21:'Goals via lange band'
 };
 const fit=sides.map(s=>{
  const values=A.flatMap(a=>a.pack.filter(x=>Math.floor(x/1e11)===s).map(x=>x%1000));
  return values.length?Math.round(values.reduce((a,b)=>a+b)/values.length):null;
 });
 const main=byPlayer('Pogingen','fires')+byPlayer('Op doel','target21')+
  byTurn('Buiten kader incl. paal',(a,s)=>a.s===s&&a.shot&&!(a.f&2))+
  byTurn('Paalcontact bij poging',(a,s)=>a.s===s&&a.bar&&a.shot)+
  byPlayer('Blokken','blocks')+byPlayer('Doelreddende blokken','saves21')+
  byPlayer('Grote kansen','big21')+byPlayer('Grote kansen gemist','miss23')+
  byPlayer('Balbezit','touch23',true)+byTurn('Controle',(a,s)=>a.pre===s,true)+byTurn('Terrein',(a,s)=>s?a.x<420:a.x>420,true);
 const extra=xg(false)+xg(true)+
  byTurn('Controle eigen helft',(a,s)=>a.pre===s&&(s?a.x>420:a.x<420))+
  byTurn('Controle andere helft',(a,s)=>a.pre===s&&(s?a.x<420:a.x>420))+
  Object.entries(other).map(([key,label])=>byPlayer(label,key)).join('')+
  bar('Wissels',subs)+bar('Gem. fit bij zetten',fit,v=>v==null?'–':v+'%');
 return {main,extra};
}

// A player total may come from an older recording or an incomplete action log.
// Offer a filter only when its saved actions account for that precise figure.
function shotFilter346(a,outcome){
 switch(outcome){
 case 'Assist':return !!a.partner;
 case 'Met xG':return Number.isFinite(a.g);
 case 'Poging':return a.shot;
 case 'Op doel':return !!(a.f&2);
 case 'Paal':return a.bar;
 case 'Geblokkeerd':return a.block;
 case 'Grote kans':return a.g>=400;
 case 'Via band':return !!(a.f&4);
 default:return !outcome||a.label===outcome;
 }
}
function playerTile346(p,actions,measured){
 const list=actions.filter(a=>a.s===p.s&&a.i===p.i);
 const filters={assists21:'Assist',xg21:'Met xG',fires:'Poging',target21:'Op doel',goals:'Doelpunt',ownGoals:'Eigen doelpunt',big21:'Grote kans',post23:'Paal'};
 return (key,label)=>{
  if(bigChance346(key)&&!measured)return tile23(label,'–');
  const raw=key==='contacts12'?p.contacts12??'–':p.v[key]||0;
  const value=key==='xg21'||key==='xa21'?value21(measured?raw:null):raw;
  const filter=filters[key];
  const plain=()=>tile23(label,value);
  if(!filter||!raw&&key!=='xg21')return plain();
  const matches=key==='assists21'?actions.filter(a=>a.partner===p):
   key==='goals'?actions.filter(a=>a.s===p.s&&a.scorer===p.i&&shotFilter346(a,filter)):list.filter(a=>shotFilter346(a,filter));
  if(!matches.length)return plain();
  if(key==='xg21'){
   if(!measured||matches.reduce((v,a)=>v+a.g,0)!==raw)return plain();
  }else if(matches.length!==raw)return plain();
  return click23('shotFilter346',p.s*100+p.i+'|'+filter,label+'<b>'+value+'</b>','shotTile346');
 };
}
