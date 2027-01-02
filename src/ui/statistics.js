// ui/statistics.js
const modUiStatistics=(()=>{
const {validStats,minutes21,minuteText21}=modCoreMatchStats;
const {esc,crest,byId}=modUiShared;
const {supporterColor}=modUiDiscs;
const goalRule42=`<p>De laatste speler van de aanvallende ploeg die de bal raakt krijgt het doelpunt. Een tegenstander die het schot afbuigt verandert dat niet. Raakt niemand van de aanvallende ploeg de bal, dan telt de goal voor de speler die de zet begon.</p>
<p>Schiet nummer 2 via ploeggenoot 1 binnen, dan scoort 1 en krijgt 2 de assist. Kaatst de bal terug op 2 en gaat hij daarna binnen, dan scoort 2 met een assist van 1. Er moeten in dezelfde zet twee verschillende ploeggenoten na elkaar de bal raken. Een tegenstander ertussen onderbreekt de combinatie.</p>
<p>Alleen als de bal tijdens je eigen zet in je eigen doel belandt, krijgt de speler die de zet begon een eigen doelpunt. Dan is er geen assist. Voor de computer geldt dezelfde regel.</p>`;
const goalHelp42='<details class="fold12"><summary>Wie krijgt het doelpunt en de assist?</summary>'+goalRule42+'</details>';
const expectedGoals49='xG is het verwachte aantal doelpunten. We tellen daarvoor de geschatte scoringskansen van alle gemeten zetten op.';
const expectedAssists49='xA telt de scoringskansen op die een speler voor een ploeggenoot voorbereidt, ook bij een misser.';
const expectedAgainst49='xGA is het verwachte aantal tegendoelpunten, de xG van de tegenpartij.';
const effort49='Inspanning telt de fitheidspunten die de speler door acties en botsingen verbruikt, vóór herstel in pauzes.';
const movement49='Een schietlijn is een vrije baan van de bal naar het doel. Zonder de bal te raken kan een speler een lijn vrijmaken voor zijn ploeg of afsluiten voor de tegenstander. Vrijmaken telt als de eigen ploeg daarna het best bij de bal kan. Afsluiten telt als de tegenstander dat voordeel verliest.';
const bank49='Een zet via de band telt als geslaagd bij een doelpunt, een balverovering of meer dan 12% terreinwinst met controle over de bal.';
const credit42=goalRule42+'<p>De poging en de xG horen bij de schutter. '+expectedAssists49+' Eerder gespeelde zetten behouden hun oorspronkelijke cijfers.</p>';
const groups=[[2,'Doelpogingen','Aanval'],[3,'Op doel'],[4,'Buiten kader incl. paal'],[5,'Paal'],[7,'Blokkades','Verdediging'],[0,'Zetten','Samenspel'],[1,'Met balcontact'],[6,'Bal via de band'],[8,'Pogingen via de band'],[9,'Team- en balcontact'],[10,'Wissels','Selectie']];
function statsTable(stats,teams){
 if(!validStats(stats))return '<p>Alleen de uitslag is beschikbaar.</p>';
 return '<table class="match-stats"><tbody>'+groups.filter(([i])=>i<stats[0].length).map(([i,title,category])=>{
  const [a,b]=stats.map(r=>r[i]),sum=a+b||1;
  return '<tr><td>'+a+'</td><th scope="row">'+(category?'<small>'+category+'</small>':'')+title+'<span class="ssl-rail" aria-hidden="true"><i style="width:'+100*a/sum+'%"></i><i style="width:'+100*b/sum+'%"></i></span></th><td>'+b+'</td></tr>';
 }).join('')+'</tbody></table>';
}
function shootoutReport(attempts,teams){
 if(!attempts?.length)return '';
 const score=[0,0];
 for(const k of attempts)if(k.result==='Raak')score[k.side]++;
 return '<details data-kicks49 data-home49="'+esc(teams[0])+'" data-away49="'+esc(teams[1])+'"><summary>Strafschoppenserie · '+score.join('–')+'</summary></details>';
}
function penalties49(attempts,teams){
 const score=[0,0],items=attempts.map((k,i)=>{
  if(k.result==='Raak')score[k.side]++;
  const label=k.name||teams[k.side],result=k.result==='Gered'&&k.keeper?'Gered door '+k.keeper:k.result;
  return '<li><time>'+Math.ceil((i+1)/2)+'</time><span><b>'+esc(label)+'</b><small>'+esc(teams[k.side])+' · '+esc(result)+'</small></span><strong>'+score.join('–')+'</strong></li>';
 }).join('');
 return '<ol class="goal-events">'+items+'</ol>';
}
function matchReport20(m){
 if(!m.actions20?.length||!m.playerEvents)return '';
 const rows=[];
 const maps=m.teams.map((t,s)=>{
  const bins=m.heat20[s],max=Math.max(1,...bins);
  const a=m.actions20.filter(v=>v.s===s);
  const count=k=>a.filter(v=>v[k]).length;
  t.roster.forEach((p,i)=>{
   const v=m.playerEvents[s][i]||{},time=minutes21(m,s,i);
   if(!time&&!v.turns)return;
   const minutes=minuteText21(time),score=(v.goals||0)*6+(v.blocks||0)*2+(v.direct||0)*.35+(v.fires||0)*.7-(v.ownGoals||0)*3-((v.turns||0)-(v.direct||0))*.12;
   rows.push({s,name:p.name,minutes,score,v})
  });
  return '<div><b>'+esc(t.name)+'</b><div class="heat20" aria-label="Bal bij aanvang van de beurt">'+bins.map(v=>'<i style="--hot:'+(.035+.96*v/max)+'" title="'+v+'"></i>').join('')+'</div><p class="note20">'+(m.skips21?.[s]||0)+' keer overgeslagen<br>'+modUiShared.quantity(count('counter'),'counter')+'<br>'+count('miss')+' zonder balcontact<br>'+modUiShared.quantity(a.filter(x=>x.attack&&x.bank).length,'bandpoging','bandpogingen')+'<br>'+m.subs[s]+' / 2 wissels</p></div>'
 }).join('');
 const best=rows.slice().sort((a,b)=>b.score-a.score)[0];
 const motm=best?.score>0?'<div class="hero20"><small>'+(m.phase==='done'?'Speler van de wedstrijd':'Uitblinker tot nu toe')+'</small><h3>'+esc(best.name)+'</h3>'+esc(m.teams[best.s].name)+' · '+best.minutes+' min · '+modUiShared.quantity(best.v.goals||0,'goal')+' · '+modUiShared.quantity(best.v.blocks||0,'blokkade')+'</div>':'';
 const details=m.teams.map((t,s)=>{
  const plan=modCoreStrategy.gamePlan(m,s),r=rows.filter(p=>p.s===s),against=m.actions20.filter(x=>x.s!==s&&x.on);
  return '<details><summary>'+esc(t.name)+' · analyse</summary><p>'+esc(plan.mode)+(plan.reason?' · '+esc(plan.reason):'')+'</p>'+
   '<p class="note20">Tegenstander op doel na een eigen poging · '+against.filter(x=>x.counter).length+' van '+against.length+'</p>'+
   '<div class="overflow"><table><thead><tr><th>Speler</th><th>Min</th><th>Schot</th><th>Band</th><th>Blok</th></tr></thead><tbody>'+r.map(({name,minutes,v})=>'<tr><td>'+esc(name)+'</td><td>'+minutes+'</td><td>'+(v.fires||0)+'</td><td>'+(v.bank||0)+'</td><td>'+(v.blocks||0)+'</td></tr>').join('')+'</tbody></table></div></details>'
 }).join('');
 return motm+'<h3>Balpositie bij eigen beurt</h3><div class="heatrow20">'+maps+'</div>'+details+'<p class="note20">Groener betekent vaker. Een counter is hier een doelpoging direct na een poging van de tegenstander.</p>'
}

const dec21=(n,d=2)=>(+n||0).toFixed(d).replace('.',',');
function value21(n){
 if(!Number.isFinite(n))return '–';
 // An aggregate can exceed one. Preserve the difference at zero and one.
 if(n>0&&n<5||n!==1000&&Math.abs(n-1000)<=5)return dec21(n/1000,3);
 return dec21(Math.round(n/10)/100);
}
// Keep very small and very high *single* probabilities distinguishable from 0 and 1.
const single10=n=>n==null?'–':esc(modUiShared.shotChance(n));
const dot21=(s)=>'<i class="a21dot s'+s+'"></i>';
function zones21(values){
 const bins=Array(48).fill(0);
 for(let j=0;j<values.length;j+=2)bins[values[j]]=values[j+1];
 const peak=Math.max(1,...bins);
 return '<div class="a21heat" role="img" aria-label="Veldbezetting, thuis valt van links naar rechts aan">'+bins.map(k=>'<i style="opacity:'+(.06+.94*k/peak)+'" title="'+k+'"></i>').join('')+'</div>';
}
function compName21(k){
 const [type,code,d]=String(k||'').split('/');
 if(type==='league')return (code||'Competitie')+(/^[0-3]$/.test(d)?' · Divisie '+(Number(d)+1):'');
 if(type==='wait')return 'Wachtcompetitie'+(code?' · '+code:'');
 if(type==='friendly')return 'Oefenwedstrijd';
 if(type==='euro')return ['Champions League','Europa League','Conference League'][Number(code)]||'Europa';
 if(type==='cup')return 'Beker · '+code;
 return type==='playoff'?'Play-offs · '+code:code||k;
}
// Older saves can have xG without event counters, or counters without xG.
// Check each season/competition separately: adding the coverage first would
// turn two disjoint sets of matches into an apparent measured zero.
function bigStats21(rows){
 const result={};
 for(const r of rows){
  const missing=r[23]||0;
  if(!(r[36]>0&&r[3]>missing))continue;
  // In a row spanning a change of format the two sets may only partly
  // overlap. A recorded big chance itself also proves a measurement.
  if(r[36]<=missing&&!(r[26]>0))continue;
  for(const [key,i] of [['big',26],['miss',27]])if(Number.isFinite(r[i]))result[key]=(result[key]||0)+r[i];
 }
 return result;
}
function careerRows21(l){
 const rows=l?.detail21;if(!rows?.length)return '';
 const sum=rows.reduce((a,t)=>a.map((v,i)=>i<3?0:v+(t[i]||0)),Array(37).fill(0));
 const mark=q=>q[3]>(q[24]||0)?dec21(q[19]/(q[3]-(q[24]||0))/10,2):'–';
 const metrics=(q,counts=bigStats21([q]))=>'<div class="a21metrics">'+[
  ...(q[36]?[['Duels met extra cijfers',q[36]],['Eigen goals',q[25]],['Grote kansen',counts.big??'–'],['Grote kansen gemist',counts.miss??'–'],['Balcontacten',q[28]],['Paal',q[29]],['Veroveringen',q[30]],['Balverlies',q[31]],['Geslaagd via de band',q[32]],['Zetten',q[33]],['Schietlijn vrijgemaakt',q[34]],['Schietlijn afgesloten',q[35]]]:[]),
  ['Duels',q[3]],['Basisplaatsen',q[4]],['Invalbeurten',q[3]-q[4]],['Minuten',minuteText21(q[5]/10)],['Goals',q[6]],['Assists',q[7]],['xA',q[23]===q[3]?'–':value21(q[9])],['xG',q[23]===q[3]?'–':value21(q[8])],...(q[23]?[['Duels met xG',q[3]-q[23]]]:[]),['Op doel',q[11]+' / '+q[10]],['Via band',q[12]],['Blokken',q[13]],['Doelreddende blokken¹',q[14]],['Onderschept',q[15]],['Foutsignalen',q[16]],['Positieve acties',q[17]],['Negatieve acties',q[18]],['Uitblinker',q[20]],['Inspanning',dec21(q[21],1)],['Kansen voorbereid',q[22]],['Gemiddeld cijfer',mark(q)],['Goals / 90',q[5]>=900?dec21(q[6]*900/q[5]):'–']
 ].map(([label,v])=>'<span>'+label+'<b>'+v+'</b></span>').join('')+'</div>';
 return '<details class="a21career"><summary>Wedstrijden met statistieken · '+sum[3]+' · gemiddeld cijfer '+mark(sum)+'</summary>'+metrics(sum,bigStats21(rows))+'<p class="note20">¹ Bij oudere duels tellen hier ook blokken dicht bij de doellijn mee. Voor sommige wedstrijden ontbreken de extra cijfers. Vanaf 90 gespeelde minuten tonen we het gemiddelde aantal goals per 90 minuten.</p><details><summary>Wat betekenen deze cijfers?</summary>'+goalRule42+'<p>'+expectedGoals49+' '+expectedAssists49+' Alleen wedstrijden met kansanalyse tellen hiervoor mee. Grote kansen (minstens 0,40 xG) tellen mee als ook de extra cijfers zijn bijgehouden.</p><p>'+movement49+'</p><p>'+bank49+' '+effort49+'</p></details>'+rows.slice().reverse().map(q=>'<details><summary>S'+q[0]+' · '+esc(compName21(q[2]))+'<small>'+esc(byId[q[1]]?.name||q[1])+' · '+modUiShared.quantity(q[3],'duel')+' · '+mark(q)+'</small></summary>'+metrics(q)+'</details>').join('')+'</details>';
}
const panels23=new Map(),savedPanels346=new WeakMap();
// A return route holds the original form. Its handlers must still work
// after more than twelve comparisons, without retaining discarded nodes.
function keepPanels346(dialog){
 for(const root of dialog.querySelectorAll('[data-lab]')){
  const entry=panels23.get(+root.dataset.lab);
  if(entry)savedPanels346.set(root,entry);
 }
}
let number23=0;
function widget23(render,state={}){
 const id=++number23;
 panels23.set(id,{render,state});
 if(panels23.size>12)panels23.delete(panels23.keys().next().value);
 return `<section class="lab23" data-lab="${id}">${render(state)}</section>`;
}
if(typeof document!=='undefined')for(const kind of ['change','click','keydown'])document.addEventListener(kind,e=>{
 if(kind==='keydown'&&!['Enter',' '].includes(e.key))return;
 const control=e.target.closest?.('[data-set23]'),root=control?.closest('[data-lab]')||control?.closest('.ssl-report')?.querySelector('[data-lab]');
 if(!root||control.matches('select')!==(kind==='change')||kind==='keydown'&&control.tagName==='BUTTON')return;
 e.preventDefault();
 const record=savedPanels346.get(root)||panels23.get(+root.dataset.lab);if(!record)return;
 const source=control.dataset.set23,val=control.dataset.v??control.value,state=record.state;
 // Small or overlapping pitch markers always have an equivalent time picker.
 if(source==='graph346'&&!val)return;
 const key=source==='graph346'?'jump':source==='moment346'?'pick':source;
 if(key==='play')return state.film?.(+val);
 if(key!=='contact')delete state.contact;
 if(key==='player346'){state.tab='Spelers'}
 else if(key==='xg346'||key==='shotFilter346'){
  const [player,outcome]=key==='xg346'?['','Met xG']:val.split('|');
  state.tab='Schoten';state.side=player?String(Math.floor(+player/100)):val;
  state.player=player;state.half='';state.outcome=outcome;
  state.include23=false;delete state.pick;
 }
 else if(key==='playerlink'){state.tab='Zones';state.player=val;state.side='';state.half='';state.layer='Positie'}
 else if(key==='pick'||key==='jump'){state.pick=+val;state.tab='Schoten';if(key==='jump'){state.side=state.player=state.half=state.outcome='';state.include23=true}}
 else {state[key]=val;if(['player','side','outcome','half','tab'].includes(key))state.include23=false;if(key==='side')state.player='';if(key==='player'&&val)state.side=String(Math.floor(+val/100));if(key==='comp')state.round=''}
 const old=root.querySelector('.tabs23')?.scrollLeft;
 root.innerHTML=record.render(state);
 const nav=root.querySelector('.tabs23');if(nav)nav.scrollLeft=old||0;
 if(key==='player346'){
  const player=Array.from(root.querySelectorAll('[data-player346]')).find(el=>el.dataset.player346===val);
  if(player){player.open=true;player.querySelector('summary').focus({preventScroll:true});player.scrollIntoView({block:'start'})}
  return;
 }
 const target=[...root.querySelectorAll('[data-set23]')].find(x=>x.dataset.set23===source&&(!x.dataset.v||x.dataset.v===val));
 target?.focus({preventScroll:true});
 if(key==='jump'||key==='xg346'||key==='shotFilter346'||key==='playerlink'||key==='tab'||key==='pick'&&control.tagName==='BUTTON')root.scrollIntoView({block:'start'});
});
const choice23=(key,items,val,caption)=>`<label>${caption}<select data-set23="${key}">${items.map(i=>{const [v,l]=Array.isArray(i)?i:[i,i];return `<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select></label>`;
const click23=(k,v,l,cls='')=>`<button type="button" class="${cls}" data-set23="${k}" data-v="${esc(v)}">${l}</button>`;
const tile23=(label,v)=>`<span>${label}<b>${v}</b></span>`;
function pair23(label,a,b,f=v=>v,source=null){
 const compare=Number.isFinite(a)&&Number.isFinite(b)&&a+b;
 const line=`<b>${f(a,0)}</b><span>${label}</span><b>${f(b,1)}</b><i style="--pct:${compare?100*a/(a+b):50}%;opacity:${compare?1:.18}"></i>`;
 return source==null?`<div class="bar23">${line}</div>`:
  `<details class="proof346" data-source346="${source}"><summary class="bar23">${line}</summary></details>`;
}
function board23(inner){
 return `<svg class="pitch23" viewBox="-70 -15 980 510" aria-label="Thuis naar rechts, uit naar links"><rect width="840" height="480" fill="#14512f"/>${[1,3,5,7].map(i=>`<rect x="${105*i}" width="105" height="480" fill="#a9fa8c17"/>`).join('')}<path fill="none" stroke="#92ceb7" stroke-width="3" d="M0 154V0H840V154M840 326V480H0V326M0 154H-62V326H0M840 154H902V326H840M420 0V480M0 90H125V390H0M840 90H715V390H840"/><circle cx="420" cy="240" r="80" fill="none" stroke="#92ceb7" stroke-width="3"/>${inner}</svg>`;
}
// include statistics/kansduiding.js
// include statistics/bronnen.js
function report23(m,names,r,playerLink,links){
 const sides=[0,1],{rows,actions,extra23,shapes23,opening23}=r,team=s=>esc(names[s]),name=(s,i)=>esc(rows.find(x=>x.s===s&&x.i===i)?.name||names[s]);
 const assists=assisted346(actions,rows);
 const goalRows=actions.filter(a=>a[9]>=0);
 const log=goalRows.length===m.goals?.length&&goalRows.every((a,k)=>a[9]===m.goals[k].side)?m.goals:[];
 const score=m.score||m.sc;
 if(log.length&&links&&log.every((g,i)=>!g.half||g.half===goalRows[i][3])&&
   sides.every(s=>log.filter(g=>g.side===s).length===score?.[s])){
  links.goals=goalRows.map(a=>a[0]);
  links.assists=goalRows.map(a=>assists.get(a[0]));
 }
 let gi=0;
 const A=actions.map(([n,s,i,h,min,x,y,g,f,goal,cover,stop,creator,scorer=i],k)=>{
  const [pre,post,pow,rails,d,hits,path,pack,probes,end,lanes,cut,clock]=extra23[k];
  const event=goal>=0?log[gi++]:null;
  // A missing model value is not a measured zero. Old positive values
  // can still be known, even though no probe data was retained.
  if(d&256||!probes?.length&&!g&&!(m.expected&&n>=r.xgFrom11))g=null;
  const shot=!!(f&1),own=!!(f&256),bar=!!(f&64),block=stop>=0;
  const label=own?'Eigen doelpunt':goal>=0?'Doelpunt':block?'Geblokkeerd':bar?'Paal':f&2?'Op doel':shot?'Naast':g?'Kans zonder schot':d&256?'Aftrap':d&8?'Schietlijn afgesloten':d&4?'Schietlijn vrijgemaakt':d&64?'Verovering':hits.length>=6&&Math.floor(hits[0]/100)===s&&Math.floor(hits[3]/100)===s&&hits[0]!==hits[3]?'Samenspel':'Zet';
  const partner=assists.get(n);
  const tags=[f&4?'via lange band':'',bar&&label!=='Paal'?'paal':'',f&8?'na poging tegenstander':'',f&16?'na risicovolle terugspeelbal':'',f&32?'risicovol terug':'',d&128&&own?'verdediger geduwd':'',d&4&&label!=='Schietlijn vrijgemaakt'?'schietlijn vrijgemaakt':'',d&8&&label!=='Schietlijn afgesloten'?'schietlijn afgesloten':'',g>=400&&goal!==s?'grote kans gemist':'',partner?'assist van '+esc(partner.name):creator>=0&&goal<0?'voorbereid door '+name(s,creator):'',block?'blok van '+name(1-s,stop):'',f&128?'doelbaan onderbroken':'',hits.length>3?'meerdere balcontacten':''].filter(Boolean);
  return {n,s,i,h,min,x,y,g,f,goal,cover,stop,creator,scorer,partner,pre,post,pow,rails,d,hits,path,pack,probes,end,lanes,cut,clock,shot,own,bar,block,label,event,tags};
 });
 const measured=list=>list.filter(a=>!(a.d&256)&&Number.isFinite(a.g));
 const chances=list=>{
  const regular=list.filter(a=>!(a.d&256));
  return regular.length&&regular.every(a=>Number.isFinite(a.g))?sum(regular,'g'):null;
 };
 const has=a=>a.goal>=0||a.g||a.shot||a.bar||a.block;
 const high=a=>a.goal>=0||a.g>=400||a.bar||a.f&128||a.d&16&&a.g>=120||a.f&16&&a.g>=180;
 const sum=(arr,key)=>arr.reduce((v,a)=>v+(a[key]||0),0);
 const total=(s,k)=>rows.filter(p=>p.s===s).reduce((v,p)=>v+(p.v[k]||0),0);
 const last=r.duration||90,top=rows.find(p=>p.motm);
 const phase=h=>['','1e helft','2e helft','1e verlenging','2e verlenging'][h];
 const fmt=n=>Math.floor(n)+':'+String(Math.round(n*10)%10*6).padStart(2,'0');
 const tapes=m.film21?modCoreReplay.load21(m):m,shots=tapes.shots20||[];
 const replay=a=>shots.some(x=>x.number===a.n)?click23('play',a.n,'Bekijk zet '+a.n,'action23'):'';
 const legend=tab=>`<div class="legend23"><b>${team(0)}${tab==='Analyse'?'':' →'}</b><b>${tab==='Analyse'?'':'← '}${team(1)}</b></div>`;
 const detail=a=>`<small>${a.tags.join(' · ')}</small>`;
 const who=a=>a.event?esc(a.event.player||names[a.goal])+' · voor '+team(a.goal):name(a.s,a.scorer);
 const item=(a,key='jump',selected=false)=>click23(key,a.n,`<time class="side23${a.s}">${esc(a.clock||a.event?.time||fmt(a.end))}</time><span>${a.label} · ${who(a)}${detail(a)}</span><b>${single10(a.g)}</b>`,'line23'+(selected?' on23':''));
 function moments346(list,selected){
  if(!list.length||selected&&list.length===1)return '';
  const options=list.map(a=>{
   const player=a.event?.player||rows.find(p=>p.s===a.s&&p.i===a.scorer)?.name||names[a.s];
   return [a.n,(a.clock||a.event?.time||fmt(a.end))+' · '+a.label+' · '+player];
  });
  if(!selected)options.unshift(['','Kies een kans']);
  // choice23 escapes the text, including user-entered names, exactly once.
  return '<div class="moment346">'+choice23(selected?'moment346':'graph346',options,selected?.n??'','Moment')+'</div>';
 }
 function graph(){
  if(!measured(A).length)return '<p>Geen kansmetingen beschikbaar.</p>';
  if(chances(A)==null)return '<p>De grafiek ontbreekt omdat bij enkele zetten de kans niet is gemeten.</p>';
  const upper=Math.max(1000,...sides.map(s=>sum(A.filter(a=>a.s===s),'g'))),span=Math.max(90,Math.round(last)),X=t=>31+260*t/span,Y=g=>102-89*g/upper;
  return `<svg class="graph23" viewBox="0 0 304 125" aria-label="Cumulatieve xG per gespeelde minuut">${[0,.5,1].map(t=>`<text x="0" y="${Y(t*upper)+4}">${value21(t*upper)}</text><path d="M31 ${Y(t*upper)}H291" stroke="#87b3c049"/>`).join('')}${[0,45,90,105,120].filter(x=>x<=span).map(t=>`<text text-anchor="middle" x="${X(t)}" y="120">${t}′</text>`).join('')}${sides.map(s=>{
   let v=0,dots='';
   const path=A.filter(a=>a.s===s&&a.g).map(a=>{v+=a.g;dots+=`<circle cx="${X(a.end)}" cy="${Y(v)}" r="${a.g>=400?4:2.5}" fill="currentColor" tabindex="0" role="button" data-set23="jump" data-v="${a.n}" aria-label="Zet ${a.n}"><title>${esc(a.clock||a.event?.time||fmt(a.end))} · ${single10(a.g)} xG</title></circle>`;return `H${X(a.end)}V${Y(v)}`}).join('');
   return `<g class="side23${s}"><path fill="none" stroke="currentColor" stroke-width="2.25" d="M31 102${path}H${X(last)}"/>${dots}</g>`
  }).join('')}</svg>`+moments346(A.filter(a=>a.g));
 }
 const foot=`<details><summary>Hoe lees je de cijfers?</summary>
 <p>${expectedGoals49} ${expectedAgainst49} Aftrappen en strafschoppen tellen niet mee.</p>
 <p>Balbezit is het aandeel van alle fysieke balcontacten. Controle is het aandeel van alle beginposities waarin jouw ploeg de beste toegang tot de bal heeft. Afstand, haalbaar bereik, vrije aanloop en alternatieven tellen mee. Bij weinig verschil blijft de positie onbeslist. Terrein geeft aan hoe vaak de bal bij de start van een zet op de helft van de tegenpartij lag.</p>
 <p>Een verovering of verlies is een omslag in die toegang na een zet, buiten aftrappen en goals. Een poging, vrijgemaakte schietlijn of meer dan 12% terreinwinst met balcontact telt als aanval. Een verovering, afgesloten schietlijn of zo’n uitbraak vanuit het eigen derde telt als verdediging.</p><p>${movement49} ${effort49}</p><p>Een schot op doel telt positief. Dat geldt ook voor een zet zonder schot met balcontact en meer dan 12% terreinwinst. Naast schieten, een eigen doelpunt en gevaarlijk terugleggen tellen negatief. Andere acties blijven neutraal.</p>
 <p>Een poging vereist een bereikbare baan richting het doelgebied in het laatste derde, paalcontact of een doelpunt van de ploeg aan zet. Op doel omvat ook geblokkeerde doelbanen. Een blok onderbreekt een centrale schotlijn. Voor een doelreddend blok moest de inkomende bal zonder verdere spelerscontacten ook echt binnenrollen. De paal blijft als contact zichtbaar bij een latere goal. Eén zet telt maximaal één poging.</p>
 <p>xG schat de kans op een goal uit de gekozen zet, ook via de tegenstander. Vóór de zet doet het spel vanuit dezelfde positie proeven met kleine verschillen in richting en kracht. Bij 12 treffers uit 40 is dat 0,30 xG. Richtvermogen, fitheid en tijdsdruk bepalen de spreiding. Die is voorlopig geschat. Bij jouw schot is je handbeweging het uitgangspunt. De proeven veranderen je schot nooit. Oude kansen blijven zoals ze waren. Een streepje betekent dat er geen meting is. Een grote kans begint bij 0,40. Een meting met nul treffers staat bij één schot als &lt;0,01. Dat betekent dat geen van de proeven lukte of de kans heel klein was. De schatting blijft onzeker, ook als alle proeven raak waren. ${expectedAgainst49} Aftrappen en strafschoppenseries tellen niet mee.</p>
 ${credit42}
 <p>Een beurt overslaan kost tijd en telt niet als schot. Samenspel gaat over contacten tussen ploeggenoten binnen één zet. Na een wissel begint een aparte actie.</p>
 <p>Bandcontacten geven aan hoe vaak de bal de band raakt. ${bank49} Een risicovolle terugspeelbal eindigt na meer dan 12% achteruitgang in het eigen derde. Alleen bij direct volgend gevaar van minstens 0,10 xG of een goal staat er een foutsignaal. Dit bewijst geen schuld.</p></details>`;
 function overview(q){
  const {main,extra}=teamFigures346(q,{A,rows,team,total,item,subs:r.subs,totals});
  const biggest=measured(A).filter(a=>a.g>0).sort((a,b)=>b.g-a.g).slice(0,3).map(a=>item(a)).join('');
  const star=top?click23('player346',top.s*100+top.i,
   `<span><small>Speler van de wedstrijd</small>${name(top.s,top.i)}<small>${team(top.s)} · ${minuteText21(top.minutes)} min</small></span><strong>${dec21(top.grade/10,1)}</strong>`,'star23'):'';
  return star+main+`<small>Controle onbeslist bij ${A.filter(a=>a.pre<0).length} van ${A.length} zetten. De balk vergelijkt beide ploegen.</small><h4>xG door de wedstrijd</h4>`+graph()+
  (biggest?'<h4>Grootste kansen</h4>'+biggest:measured(A).length?'<p>Alle gemeten zetten kwamen uit op 0,00 xG.</p>':'')+
  `<details><summary>Meer teamcijfers</summary>${extra}</details>`+foot;
 }
 function render(q){
  const {tab,side,half,player,layer,outcome}=q;
  const tabs=['Overzicht','Schoten','Zones','Spelers','Verloop','Analyse'];
  const header=`<div class="tabs23">${tabs.map(k=>click23('tab',k,k,k===tab?'on23':'')).join('')}</div>`+legend(tab);
  if(tab==='Overzicht')return header+overview(q);
  const group=rows.filter(p=>side===''||p.s===+side);
  const scope=A.filter(a=>!half||a.h===+half);
  const accepts=(s,i)=>(side===''||+side===s)&&(player===''||+player===s*100+i);
  const select=`<div class="filters23">${choice23('side',[['','Beide'],...names.map((n,s)=>[s,n])],side,'Ploeg')}${choice23('half',[['','Hele duel'],...[...new Set(A.map(a=>a.h))].map(h=>[h,phase(h)])],half,'Periode')}${choice23('player',[['','Iedereen'],...group.map(p=>[p.s*100+p.i,p.name])],player,'Speler')}`;
  if(tab==='Schoten'){
   const list=scope.filter(a=>accepts(a.s,outcome==='Assist'?a.creator:outcome==='Doelpunt'?a.scorer:a.i)&&(has(a)||outcome==='Met xG'||q.include23&&a.n===q.pick)&&shotFilter346(a,outcome));
   const a=list.find(v=>v.n===q.pick)||[...list].sort((a,b)=>b.g-a.g)[0];
   const options=['Doelpunt','Assist','Eigen doelpunt','Op doel','Naast','Paal','Geblokkeerd','Grote kans','Via band','Kans zonder schot','Poging','Met xG'];
   const pick=select+choice23('outcome',[['','Alle'],...options],outcome,'Uitkomst')+'</div>';
   if(!a)return header+pick+'<p>Geen pogingen of kansen met deze filters.</p>';
   const marker=v=>{
    const d=17+Math.sqrt((v.g||0)/1000)*14;
    return `<g transform="translate(${v.x} ${v.y})" class="side23${v.s}" data-set23="pick" data-v="${v.n}" role="button" tabindex="0" aria-label="Zet ${v.n} · ${v.label}"><circle r="${d}" fill="currentColor" stroke="${a===v?'white':'#09292b'}" stroke-width="${a===v?6:3}"/><text y="8" text-anchor="middle" fill="#11282c" font-size="28" font-weight="800">${v.own?'E':v.goal>=0?'G':v.block?'B':v.bar?'P':v.shot?'×':'·'}</text></g>`;
   };
   const initial=a.pack.map(z=>{
    const key=Math.floor(z/1e9),x=Math.floor(z/1e6)%1000-80,y=Math.floor(z/1000)%1000;
    return `<circle class="side23${Math.floor(key/100)}" cx="${x}" cy="${y}" r="27" stroke="currentColor" fill="currentColor" fill-opacity="${key===a.s*100+a.i?.5:.07}" stroke-opacity=".5" stroke-width="3"/>`
   }).join('');
   const contact=contact06(a,+q.contact,name);
   return header+pick+moments346(list,a)+board23(initial+`<polyline points="${[a.x,a.y,...a.path].join(' ')}" fill="none" stroke="#fff" stroke-dasharray="11 6" stroke-width="5"/>`+list.filter(v=>v!==a).map(marker).join('')+marker(a)+contact.drawing)+
   `<small>G goal · E eigen goal · B blok · P paal · × gemist · stip overige kans. Grootte geeft xG aan. Transparante schijven tonen de start. De stippellijn volgt de bal via de gemeten contacten.</small><div class="pick23"><strong>${single10(a.g)} xG</strong><b>${a.label} · ${esc(a.clock||a.event?.time||fmt(a.end))}</b><p>${who(a)}</p><small>Zet ${a.n} van ${name(a.s,a.i)} · ${a.pow}% kracht · bal op (${a.x}, ${a.y})</small>${detail(a)}${contact.control}${likelihood06(a)}${replay(a)}</div><h4>${modUiShared.quantity(list.length,'moment','momenten')} · ${value21(chances(list))} xG</h4>`+list.map(v=>item(v,'pick',a===v)).join('');
  }
  if(tab==='Zones'){
   const points=[];
   for(const a of scope){
    const own=accepts(a.s,a.i);
    if(layer==='Balcontacten'){for(let i=0;i<a.hits.length;i+=3){let k=a.hits[i];if(accepts(Math.floor(k/100),k%100))points.push([a.hits[i+1],a.hits[i+2]])}}
    else if(layer==='Balpositie'||layer==='Pogingen'){if(own&&(layer==='Balpositie'||a.shot))points.push([a.x,a.y])}
    else for(const z of a.pack){
     const key=Math.floor(z/1e9),s=Math.floor(key/100),i=key%100;
     if(!accepts(s,i))continue;
     const actor=s===a.s&&i===a.i,defence=actor&&a.d&2||s!==a.s&&(i===a.stop||i===a.cut);
     if(layer==='Positie'||layer==='Verdediging'&&defence||actor&&(layer==='Zetten'||layer==='Aanval'&&a.d&1))points.push([Math.floor(z/1e6)%1000-80,Math.floor(z/1000)%1000]);
    }
   }
   const bins=Array(96).fill(0);
   for(const [x,y] of points)bins[Math.min(7,Math.max(0,Math.floor(y/60)))*12+Math.max(0,Math.min(11,Math.floor(x/70)))]++;
   const max=Math.max(1,...bins),mean=i=>Math.round(points.reduce((n,p)=>n+p[i],0)/points.length);
   return header+select+choice23('layer',['Positie','Zetten','Balcontacten','Aanval','Verdediging','Pogingen','Balpositie'],layer,'Laag')+'</div>'+board23(bins.map((n,k)=>n?`<rect x="${k%12*70}" y="${Math.floor(k/12)*60}" width="70" height="60" rx="6" fill="#ffe175" opacity="${.12+.78*Math.sqrt(n/max)}"><title>${n}</title></rect>`:'').join('')+(points.length?`<circle cx="${mean(0)}" cy="${mean(1)}" r="14" stroke="#072530" stroke-width="5" fill="#fff"/>`:''))+`<p>${points.length?modUiShared.quantity(points.length,'meting','metingen')+' · gemiddeld ('+mean(0)+', '+mean(1)+')':'Geen metingen voor deze selectie.'}</p><small>Wit is het gemiddelde. De felste zone bevat ${modUiShared.quantity(Math.max(...bins),'meting','metingen')}. Positie telt elke actieve schijf bij aanvang van elke zet. Balpositie hoort bij de starter. Balcontacten liggen op de botsingsplaats. Aanval en verdediging tonen de beginpositie van de betrokken speler.</small>`;
  }
  if(tab==='Spelers')return header+'<small>'+expectedGoals49+' '+expectedAssists49+'</small>'+sides.map(s=>`<h4 class="side23${s}">${team(s)}</h4>`+rows.filter(p=>p.s===s).map(p=>{
   const v=p.v,key=p.s*100+p.i,fit=A.flatMap(a=>a.pack.filter(z=>Math.floor(z/1e9)===key).map(z=>z%1000));
   const tile=playerTile346(p,A,totals[s]!=null);
   return `<details data-player346="${key}"><summary><span class="mark23">${p.grade==null?'–':dec21(p.grade/10,1)}</span>${p.motm?'★ ':''}${esc(p.name)}<small>${p.start?'Basis':'Ingevallen'} · ${(p.grade==null&&p.minutes===30?'&lt;30':minuteText21(p.minutes))} min · ${v.goals||0} ${v.goals===1?'goal':'goals'} · ${v.blocks||0} ${v.blocks===1?'blok':'blokken'}${p.hurt?' · blessure':''}</small></summary>
   ${playerLink?.(p,'Profiel · '+p.name)||''}<p>${p.grade==null?'Geen beoordeling. Voor nieuwe duels zijn 30 gespeelde minuten per speler nodig.':'Basis 6,0 · '+p.parts.map((v,i)=>['aanval','verdediging','controle en risico'][i]+' '+(v>0?'+':'')+dec21(v)).join(' · ')}</p>
   <div class="tiles23">${tile('xg21','xG')}${tile('xa21','xA')}${Object.entries({goals:'Goals',assists21:'Assists',ownGoals:'Eigen goals',...(v.pushed22?{pushed22:'Daarvan geduwd (oud)'}:{}),turns:'Zetten',direct:'Zelf geraakt',touch23:'Balcontacten',fires:'Pogingen',target21:'Op doel',post23:'Paal',big21:'Grote kansen',miss23:'Grote kansen gemist',created21:'Kansen voorbereid',gain23:'Veroveringen',loss23:'Balverlies',blocks:'Blokken',saves21:'Doelreddend',screen21:'Centrum gedekt',cuts21:'Onderschept',error21:'Foutsignalen',board23:'Geslaagd via de band',att23:'Aanvallend',def23:'Verdedigend',open23:'Schietlijn vrijgemaakt',close23:'Schietlijn afgesloten',contacts12:'Botsingen',positive21:'Positieve acties',negative21:'Negatieve acties'}).map(([k,l])=>tile(k,l)).join('')}${tile23('Inspanning',dec21(p.load,1))}${tile23('Gem. kracht',v.turns?Math.round(v.power/v.turns)+'%':'–')}</div>
   <p>Fitheid · ${p.startFit12}% → ${p.fit}%</p><svg class="graph23" viewBox="0 0 300 44"><path d="M0 22H300" stroke="#698a99" stroke-dasharray="3 4"/><polyline fill="none" stroke="#76e4bf" stroke-width="2.5" points="${[p.startFit12,...fit,p.fit].map((z,j)=>j*300/(fit.length+1)+','+(42-z*.4)).join(' ')}"/></svg><small>Bij aanvang, per gespeelde zet en bij einde · schaal 0–100%</small>${click23('playerlink',key,'Bekijk posities','action23')}${playerLink?.(p)||''}</details>`
  }).join('')).join('')+'<p>Voor het wedstrijdcijfer tellen onder meer goals, voorbereide kansen, blokken, dekking en balverlies mee. xG en xA dienen alleen voor de analyse. Ook zonder eigen zet kan een speler goed verdedigen. Een beurt overslaan of niet scoren geeft op zichzelf geen aftrek op de marktwaarde. Een speler krijgt een cijfer vanaf 30 gespeelde minuten in een duel. De verlenging telt mee. Eerdere beoordelingen blijven bewaard. De speler met het hoogste cijfer krijgt de ster als hij boven 6,0 uitkomt en die eerste plaats met niemand deelt. De cijfers zijn een inschatting.</p>'+foot;
  if(tab==='Verloop'){
   const t=q.events,lines=[],include=a=>t==='Alle zetten'||t==='Hoogtepunten'&&high(a)||t==='Goals'&&a.goal>=0||t==='Grote kansen'&&a.g>=400||t==='Blokken'&&a.block||t==='Paal'&&a.bar;
   for(const a of A)if(include(a))lines.push([a.n,item(a)]);
   function note(n,title,desc){lines.push([n,`<div class="note23"><b>${esc(title)}</b><small>${esc(desc)}</small></div>`])}
   if(['Alle zetten','Hoogtepunten','Teamnieuws'].includes(t)){
    for(const z of m.changes||[])note(z.count21+(z.reason?.includes('Nood')?1.2:.3),z.time+' · '+names[z.side]+' · '+z.reason,z.into.length?z.out.join(', ')+' → '+z.into.join(', '):'Posities gewijzigd');
    for(const z of m.injuries21||[])note(z.count+1.1,z.time+' · Blessure',z.text||z.name);
    for(const z of shapes23)note(z.turn+.4,'Na beurt '+z.turn+' · '+names[z.s],z.name);
    for(const [n,s,h,time,pass] of r.pauses23)note(n,time+' · '+names[s],pass?'Beurt overgeslagen':'Tijd verstreken');
   }
   return header+graph()+(shots.some(x=>A.some(a=>a.n===x.number&&high(a)))?click23('play',-1,'Speel hoogtepunten af','action23'):'')+choice23('events',['Hoogtepunten','Alle zetten','Goals','Grote kansen','Blokken','Paal','Teamnieuws'],t,'Toon')+(lines.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')||'<p>Geen momenten in deze selectie.</p>')+'<small>Kies een zet voor details en beschikbare beelden. Een serie staat apart.</small>';
  }
  function split(list,s){
   const own=list.filter(a=>a.s===s),against=list.filter(a=>a.s!==s);
   return `${own.length} zetten · ${value21(chances(own))} xG · ${value21(chances(against))} xGA`
  }
  const scored=A.filter(a=>a.goal>=0),focus=Number(q.view06||0);
  const contacts=scored.map(a=>goalContact06(a.hits,a.path,a.goal,focus,'Zet '+a.n)).filter(Boolean);
  const maps=choice23('view06',names.map((n,s)=>[s,n]),focus,'Doelpunten voor en tegen'+(contacts.length?' · doel rechts':''))+
   goalMaps06(contacts,[focus,1-focus].map(s=>scored.filter(a=>a.goal===s).length),focus,names);
  return header+maps+sides.map(s=>{
   const own=A.filter(a=>a.s===s),attempts=own.filter(a=>a.shot),via=own.filter(a=>a.f&4&&has(a)),close=own.filter(a=>a.cover>=3&&!(a.d&256)),rest=own.filter(a=>a.cover<3&&!(a.d&256));
   const eff=list=>chances(list)!=null?dec21(chances(list)/1000/list.length,2):'–';
   const scores=own.filter(a=>a.goal===s).length,observed=measured(attempts),sumG=chances(own);
   const goals=scored.filter(a=>a.goal===s),ownGoals=goals.filter(a=>a.own).length,conceded=scored.length-goals.length;
   return `<h4 class="side23${s}">${team(s)} · ${esc(opening23?.[s]||'')}</h4><p>${goals.length} voor en ${conceded} tegen. ${modUiShared.quantity(ownGoals,'eigen doelpunt','eigen doelpunten')} van de tegenstander. ${modUiShared.quantity(scores,'goal')} op eigen zetten uit ${value21(sumG)} xG. ${sumG==null?'':'Verschil '+dec21(scores-sumG/1000)+'. '}${observed.length?observed.filter(a=>a.g<100).length+' van '+modUiShared.quantity(observed.length,'gemeten poging','gemeten pogingen')+' onder 0,10 xG. ':''}Via de lange band ${via.length===1?'ontstond 1 kans of poging':'ontstonden '+via.length+' kansen of pogingen'}${via.length?' met samen '+value21(chances(via))+' xG':''}.</p>
   <p>Met minstens drie tegenstanders in hun eigen derde kwam de ploeg op ${eff(close)} xG per zet (${modUiShared.quantity(close.length,'zet','zetten')}), anders op ${eff(rest)} (${rest.length}). Aftrappen ontbreken in deze vergelijking.</p>
   ${[...new Set(A.map(a=>a.h))].map(h=>`<div class="note23">${phase(h)}<small>${split(A.filter(a=>a.h===h),s)}</small></div>`).join('')}
   ${[...shapes23.filter(z=>z.s===s),...(m.changes||[]).filter(z=>z.side===s).map(z=>({turn:z.count21+Number(z.reason?.includes('Nood')),name:z.into.join(', ')||z.reason}))].map(z=>`<div class="note23">Na beurt ${z.turn} · ${esc(z.name)}<small>Ervoor · ${split(A.filter(a=>a.n<=z.turn).slice(-8),s)}<br>Erna · ${split(A.filter(a=>a.n>z.turn).slice(0,8),s)}</small></div>`).join('')}`;
  }).join('')+'<small>De acht zetten rond een wijziging laten het verloop zien. Ze bewijzen geen oorzakelijk verband.</small><h4>Hoe vielen de goals?</h4>'+ (A.filter(a=>a.goal>=0).map(a=>{
   const prev=A.filter(b=>b.n<a.n&&b.h===a.h&&b.n>=a.n-2&&b.goal<0);
   const last=a.hits.at(-3),touch=last==null?'':'Laatste balcontact · '+name(Math.floor(last/100),last%100)+'.';
   return `<details><summary>${esc(a.clock||a.event?.time||fmt(a.end))} · ${who(a)}</summary>${prev.map(v=>item(v)).join('')}${item(a)}<p>${name(a.s,a.i)} startte de actie op ${a.pow}%. ${a.hits.length/3} balcontacten en ${a.rails} bandcontacten. ${touch}</p>${replay(a)}</details>`;
  }).join('')||'<p>Geen doelpunten.</p>')+foot;
 }
 const state={tab:'Overzicht',side:'',player:'',half:'',outcome:'',layer:'Positie',events:'Hoogtepunten'};
 state.film=n=>{
  const playlist=n===-1?shots.filter(x=>A.some(a=>a.n===x.number&&high(a))):shots;
  const k=n===-1?0:shots.findIndex(x=>x.number===n);if(k<0||!playlist.length)return;
  const film={...tapes,analysis21:r,goals:m.goals,teams:modUiReview.replayTeams49(m,names)};
  if(!document.querySelector('#sheet .sheetbody'))return;
  modUiReview.showReplay(n===-1?{...film,shots20:playlist,penReplays21:[],high23:true}:film,k,n===-1,1,modUiReview.reportReturn49());
 };
 // Both the title and the table use the same complete, measured actions.
 // The score array starts at zero even before a team's first regular turn.
 const totals=sides.map(s=>chances(A.filter(a=>a.s===s)));
 return chanceHeader49(m,totals,true)+widget23(render,state);
}

function players23(w){
 const byPlayer=new Map(),add=(id,name,l)=>{
  if(l?.detail21?.length)byPlayer.set(id,{id,name,rows:l.detail21});
 };
 for(const t of Object.values(w.teams))for(const p of t.roster)add(p.id,p.name,p.life20);
 for(const p of w.free||[])add(p.id,p.name,p.life20);
 for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])add(p.id,p.name,p.life20);
 for(const item of w.globe20?.retired||[]){
  if(typeof item[9]!=='string'||!item[9].includes('"detail21"'))continue;
  try{add(item[0],item[1],JSON.parse(item[9]))}catch(error){console.warn('Onleesbare spelersstatistiek in het archief',error.name)}
 }
 const players=[...byPlayer.values()],teams=new Set(),competitions=new Set(),years=new Set();
 for(const p of players)for(const r of p.rows){teams.add(r[1]);competitions.add(r[2]);years.add(r[0])}
 if(!players.length)return '<p>Er zijn nog geen individuele competitiemetingen in deze carrière.</p>';
 function render(q){
  const pool=players.map(p=>({...p,rows:p.rows.filter(r=>(!q.club||r[1]===q.club)&&(!q.comp||r[2]===q.comp)&&(!q.season||r[0]===+q.season))})).filter(p=>p.rows.length);
  pool.sort((a,b)=>a.name.localeCompare(b.name,'nl'));
  const opts=pool.map(p=>[p.id,p.name+' · '+(byId[p.rows.at(-1)[1]]?.name||p.rows.at(-1)[1])]);
  const first=pool.find(p=>p.id===q.first)||pool[0],second=pool.find(p=>p.id===q.second)||pool.find(p=>p!==first);
  q.first=first?.id;q.second=second?.id;
  const filter=`<div class="filters23">${choice23('season',[['','Loopbaan'],...[...years].sort((a,b)=>b-a).map(y=>[y,'Seizoen '+y])],q.season,'Periode')}${choice23('comp',[['','Alle'],...[...competitions].map(k=>[k,compName21(k)])],q.comp,'Competitie')}</div>${choice23('club',[['','Alle ploegen'],...[...teams].map(id=>[id,byId[id]?.name||id]).sort((a,b)=>a[1].localeCompare(b[1],'nl'))],q.club,'Ploeg tijdens het duel')}`;
  if(!first)return filter+'<p>Geen spelers met deze filters.</p>';
  const list=filter+choice23('first',opts,q.first,'Speler A')+choice23('second',opts,q.second,'Speler B')+
   '<div class="actions">'+modUiShared.btn('story20:'+first.id,'A · Loopbaan','tiny')+(second?modUiShared.btn('story20:'+second.id,'B · Loopbaan','tiny'):'')+'</div>';
  if(!second)return list+'<p>Eén speler gevonden.</p>';
  const totals=p=>Array.from({length:37},(_,i)=>i<3?0:p.rows.reduce((s,r)=>s+(r[i]||0),0));
  const a=totals(first),b=totals(second);
  const mark=x=>x[3]>x[24]?dec21(x[19]/(x[3]-x[24])/10,2):'–';
  const stats=[[3,'Duels'],[5,'Minuten',v=>minuteText21(v/10)],[6,'Goals'],[7,'Assists'],[10,'Pogingen'],[11,'Op doel'],[8,'xG',value21],[9,'xA',value21],[13,'Blokken'],[20,'Uitblinker']];
  const available=(p,k)=>k===8||k===9?p[3]>p[23]?p[k]:null:p[k];
  return list+`<div class="legend23"><b>${esc(first.name)} · ${mark(a)}</b><b>${esc(second.name)} · ${mark(b)}</b></div>`+stats.map(([k,label,fmt])=>pair23(label,available(a,k),available(b,k),fmt)).join('')+
   (a[23]||b[23]?pair23('Duels met xG',a[3]-a[23],b[3]-b[23]):'')+
   (a[5]>=900&&b[5]>=900?pair23('Goals per 90',a[6]*900/a[5],b[6]*900/b[5],dec21safe):'')+
   '<small>De cijfers naast de namen zijn gemiddelden van beoordeelde wedstrijden. Ook na een transfer blijven de cijfers bij de speler. '+expectedGoals49+' '+expectedAssists49+' Bij oude duels kunnen metingen ontbreken.</small>';
 }
 const dec21safe=n=>dec21(n);
 return widget23(render,{club:teams.has(w.club)?w.club:'',season:'',comp:''});
}

function archive23(w){
 const seasons=[w.year,...w.history.map(h=>h.year)],all=[],ids=new Map(),coaches=new Map();
 function add(y,f){
  if(!f.sc||f.forfeit14||f.withdrawn22||f.type==='friendly'||!f.summary23||f.expected?.length!==2||!f.expected.every(row=>Number.isFinite(row?.[1]))||!validStats(f.stats))return;
  const [trainers,forms,star,totals]=f.summary23;
  for(let s=0;s<2;s++){
   const id=s?f.a:f.h,opp=s?f.h:f.a,boss=trainers[s];
   ids.set(id,byId[id]?.name||w.teams[id]?.name||id);
   if(boss[0])coaches.set(boss[0],boss[1]||boss[0]);
   all.push({id,opp,y,s,day:f.day,key:f.type+'/'+(f.source21||f.code||''),round:f.stage,coach:boss[0],style:forms?.[1-s],gf:f.sc[s],ga:f.sc[1-s],own:totals?.[s]?.[2],gift:totals?.[1-s]?.[2],x:f.expected[s][1],a:f.expected[1-s][1],shots:f.stats[s][2],star:star?.[2]===s?star:null});
  }
 }
 for(const f of w.fixtures)add(w.year,f);
 for(const h of w.history){
  for(const f of h.reports||[])add(h.year,f);
  for(const r of h.scores||[])if(r[12])add(h.year,modWorldSeasonRecord.scoreRecord(r));
 }
 if(!all.length)return '<p>Na het eerste gemeten duel verschijnen hier de vergelijkingen. Oude uitslagen zonder meetgegevens blijven in het archief.</p>';
 const list=map=>[...map].sort((a,b)=>a[1].localeCompare(b[1],'nl'));
 const clubs=list(ids),teams=clubs.map(([v,k])=>[v,k]),comp=[...new Set(all.map(a=>a.key))].map(k=>[k,compName21(k)]),styles=[...new Set(all.map(a=>a.style).filter(Boolean))].sort();
 const q={season:String(w.year),club:ids.has(w.club)?w.club:clubs[0][0],comp:'',round:'',versus:'',venue:'',style:'',coach:'',compare:'',sort:'Aanval'};
 const addUp=(arr,k)=>arr.reduce((v,p)=>v+p[k],0);
 function render(q){
  const pool=all.filter(a=>(!q.comp||q.comp===a.key)&&(!q.venue||a.s===+q.venue)&&(!q.versus||a.opp===q.versus)&&(!q.coach||a.coach===q.coach)&&(!q.style||a.style===q.style));
  const rounds=[...new Set(pool.filter(a=>a.round!=null).map(a=>a.round))].sort((a,b)=>a-b);
  const games=pool.filter(a=>(!q.season||a.y===+q.season)&&(!q.round||a.round===+q.round));
  const filter=(id,label,arr,empty)=>choice23(id,empty?[['',empty],...arr]:arr,q[id],label);
  const panel=`<div class="filters23">${filter('season','Seizoen',seasons.map(n=>[n,'Seizoen '+n]),'Alle jaren')}${filter('comp','Competitie',comp,'Alle competities')}${filter('club','Ploeg',teams)}${filter('compare','Vergelijk met',teams,'Geen')}${filter('venue','Locatie',[[0,'Thuis'],[1,'Uit']],'Overal')}${filter('round','Ronde / fase',rounds.map(n=>[n,'Fase '+(Number(n)+1)]),'Alle')}</div><details><summary>Tegenstander en trainer</summary><div class="filters23">${filter('versus','Tegenstander',teams,'Iedereen')}${filter('coach','Trainer',list(coaches),'Iedereen')}${filter('style','Startvorm tegenstander',styles,'Alle vormen')}</div></details>`;
  function card(id){
   const rows=games.filter(a=>a.id===id).sort((a,b)=>b.y-a.y||b.day-a.day),n=rows.length,title=`<h4>${esc(ids.get(id))} · ${modUiShared.quantity(n,'duel')}</h4>`;
   if(!n)return title+'<p>Geen metingen voor deze selectie.</p>';
   const sum=k=>addUp(rows,k),best=rows.reduce((v,p)=>p.gf-p.ga>v.gf-v.ga?p:v);
   const form=rows.slice(0,5).map(a=>a.gf>a.ga?'winst':a.gf<a.ga?'verlies':'gelijk').join(' · ');
   return title+`<div class="tiles23">${tile23('Goals',sum('gf')+'–'+sum('ga'))}${tile23('Goals min xG incl. eigen goals',dec21(sum('gf')-sum('x')/1000))}${tile23('Eigen goals voor / tegen',rows.every(r=>Number.isFinite(r.gift)&&Number.isFinite(r.own))?sum('gift')+' / '+sum('own'):'–')}${tile23('xG',value21(sum('x')))}${tile23('xGA',value21(sum('a')))}${tile23('Pogingen',sum('shots'))}${tile23('Uitblinkers',rows.filter(a=>a.star).length)}</div><p>Vorm, nieuwste eerst · ${form}<br>Beste saldo · ${best.gf}–${best.ga} tegen ${esc(ids.get(best.opp))} in S${best.y}</p><details><summary>xG en xGA per seizoen</summary>${[...new Set(rows.map(a=>a.y))].map(y=>{const a=rows.filter(v=>v.y===y);return pair23('S'+y+' · '+modUiShared.quantity(a.length,'duel'),addUp(a,'x'),addUp(a,'a'),value21)}).join('')}</details>`;
  }
  const ranks=new Map(),stars=[];
  for(const a of games){
   if(!ranks.has(a.id))ranks.set(a.id,{id:a.id,n:0,x:0,a:0,gf:0,ga:0});
   const z=ranks.get(a.id);z.n++;for(const k of ['x','a','gf','ga'])z[k]+=a[k];
   if(a.star)stars.push(a);
  }
  const def=q.sort==='Verdediging',key=def?'a':'x',ranked=[...ranks.values()].sort((a,b)=>(a[key]/a.n-b[key]/b.n)*(def?1:-1));
  return panel+'<small>'+expectedGoals49+' '+expectedAgainst49+'</small>'+card(q.club)+(q.compare?card(q.compare):'')+'<h4>Ranglijst per duel</h4>'+filter('sort','Rangschik op',['Aanval','Verdediging'])+`<small>${def?'Laagste xGA':'Hoogste xG'} eerst · alle ploegen binnen de filters</small>`+ranked.slice(0,10).map((a,i)=>`<div class="note23"><b class="mark23">${value21(a[key]/a.n)}</b>${i+1}. ${esc(ids.get(a.id))}<small>${a.n} duels · ${a.gf}–${a.ga}</small></div>`).join('')+'<h4>Hoogste cijfers onder uitblinkers</h4>'+stars.sort((a,b)=>b.star[3]-a.star[3]).slice(0,5).map(a=>`<div class="note23"><b class="mark23">${dec21(a.star[3]/10,1)}</b>${esc(a.star[1])}<small>${esc(ids.get(a.id))} · S${a.y} · dag ${a.day}</small></div>`).join('')+'<small>Alleen wedstrijden met bewaarde metingen tellen mee. Strafschoppenseries vallen buiten goals en xG. Na het seizoen blijft één wedstrijdfilm bewaard, met voorrang voor knock-outduels. Je eigen wedstrijdrapporten blijven behouden.</small>';
 }
 return widget23(render,q);
}

function chanceHeader49(match,totals=match.expected?.map(r=>r?.[1]),link=false){
 if(!match.expected)return '';
 const training=match.practice?'<p class="note20">Oefenveld · deze zetten blijven buiten je carrière. De proef gaat uit van jouw beweging zonder tijdsdruk.</p>':'';
 const note=totals.some(v=>!Number.isFinite(v))?'<small class="noXg49">– Geen volledige meting. Aftrappen en strafschoppen tellen niet mee.</small>':'';
 return training+'<div class="ssl-x">'+totals.map((v,s)=>'<strong>'+(link&&Number.isFinite(v)?click23('xg346',s,value21(v),'chance346'):value21(v))+'</strong>').join('<span>xG<small>Som van de kansen</small></span>')+'</div>'+note;
}
function reportUI21(m,teams,playerLink,links={}){
 let report;
 try{report=m.analysis21||(m.packed23?modCoreMatchStats.unpackReport23(m.packed23):modCoreMatchStats.report21(m))}
 catch{return chanceHeader49(m)+'<p>Het detailverslag is beschadigd. Alleen de bewaarde teamcijfers zijn beschikbaar.</p>'}
 links.name=matchNames346(report?.rows,playerLink);
 if(report?.version23&&report.extra23.every(Boolean))return report23(m,teams,report,playerLink,links);
 return chanceHeader49(m)+legacyReport49(m,teams,playerLink,report);
}
function legacyReport49(m,teams,playerLink,report){
 if(!report&&m.summary23)return '<p>Seizoensarchief · alleen teamtotalen beschikbaar. Geen actiekaart of spelerscijfers.'+
  (modCoreReplay.hasFilm49(m)?'':m.film21?.length?' Er is geen bruikbare opname.':' Er is geen film opgeslagen.')+'</p>';
 if(!report)return matchReport20(m);
 const {rows,actions,duration}=report;
 const p=(s,i)=>rows.find(x=>x.i===i&&x.s===s);
 const who=(s,i)=>esc(p(s,i)?.name||teams[s]);
 // Older reports have no own-goal bit. Reuse the ordered goal log only
 // when the two lists match, never infer an own goal from whose turn it was.
 const goals=actions.filter(a=>a[9]>=0),events=new Map();
 if(goals.length===m.goals?.length&&goals.every((a,k)=>a[9]===m.goals[k].side))
  goals.forEach((a,k)=>events.set(a,m.goals[k]));
 const own=a=>!!(a[8]&256)||!!events.get(a)?.own;
 const converted=a=>a[9]===a[1]&&!own(a);
 // Historical reports keep their original chance definition. For mixed
 // saves the turn number identifies the first new pre-launch estimate.
 const via11=a=>a[0]>=report.xgFrom11&&a[9]===a[1]&&own(a);
 const won11=a=>converted(a)||via11(a);
 const shot=a=>!!(a[8]&1)||a[7]>0||won11(a);
 const indirect=goals.filter(via11);
 const prior=m.expected||actions.some(a=>a[7]>0);
 const prob=a=>prior?a[7]:null;
 const current=report.xgFrom11!=null;
 const mixed=current&&actions.some(a=>a[0]<report.xgFrom11&&(a[7]||a[9]>=0));
 const definition=current?'Bij elke proef telt elk doelpunt voor de ploeg aan zet mee, ook via de tegenstander. Een kaats die bij veel variaties lukt, levert meer xG op dan een toevallige afwijking.'+(mixed?' Zetten vóór beurt '+report.xgFrom11+' behouden de eerdere berekening.':''):'De kansen in dit verslag zijn opgeslagen met de eerdere berekening.';
 const note=indirect.length?'<div class="xgVia11">'+indirect.map(a=>
  '<div class="s'+a[1]+'"><span>'+Math.floor(a[4])+'′ · '+who(a[1],a[2])+'</span><b>'+single10(prob(a))+' xG</b></div>').join('')+
  '<small>Bij deze eerder gespeelde zetten kreeg de schutter de xG en de tegenstander een eigen doelpunt.</small></div>':'';
 const legend=teams.map((n,s)=>'<span>'+dot21(s)+esc(n)+'</span>').join('');
 const groups=[0,1].map(s=>rows.filter(r=>r.s===s));
 const totals=groups.map((r,s)=>{
  const stat=k=>r.reduce((n,x)=>n+(x.v[k]||0),0),shots=stat('fires');
  const finishes=goals.filter(a=>a[1]===s&&converted(a));
  return [stat('saves21'),stat('cuts21'),stat('created21'),stat('assists21'),prior?value21(stat('xa21')):'–',prior?stat('big21'):'–',shots?Math.round(stat('target21')/shots*100)+'%':'–',shots?Math.round(finishes.filter(a=>a[8]&1).length/shots*100)+'%':'–',prior?dec21(finishes.length-stat('xg21')/1000):'–',goals.filter(a=>own(a)&&a[9]===s).length,goals.filter(a=>own(a)&&a[9]!==s).length,stat('exposed21'),stat('error21'),stat('bankGoals21'),stat('counters21'),stat('positive21'),stat('negative21'),report.skips[s],report.subs[s]];
 });
 const labels=['Blokken bij doel','Onderscheppingen','Kansen voorbereid','Assists','xA','Grote kansen','Op doel','Conversie','Goals min xG','Eigen goals voor','Eigen goals tegen','Teruggelegd in gevaar','Daarna kans tegen','Goals via band','Counters','Positieve acties','Negatieve acties','Overgeslagen beurten','Wissels'];
 if(indirect.length){
  // Separate finishing from team goals on the side's own turns. An own
  // goal on an opponent's turn is never paired with this team's xG.
  const at=labels.indexOf('Goals min xG')+1;
  labels.splice(at,0,'Met eigen goals voor');
  totals.forEach((v,s)=>{
   const scored=goals.filter(a=>a[1]===s&&won11(a)).length;
   const estimated=actions.reduce((sum,a)=>sum+(a[1]===s?a[7]:0),0);
   v.splice(at,0,dec21(scored-estimated/1000));
  });
 }
 const metrics='<table class="match-stats"><tbody>'+labels.map((k,i)=>'<tr><td>'+totals[0][i]+'</td><th>'+k+'</th><td>'+totals[1][i]+'</td></tr>').join('')+'</tbody></table>';
 const upper=Math.max(1000,...[0,1].map(s=>actions.reduce((v,a)=>v+(a[1]===s?a[7]:0),0)));
 const span11=Math.max(90,Math.ceil(duration)),timeX11=minutes=>32+274*minutes/span11;
 const graph=!prior?'<p>Geen kansmetingen beschikbaar.</p>':'<svg class="a21graph" viewBox="-2 0 322 126" role="img" aria-label="Opgetelde verwachte doelpunten per team">'+
 [0,.5,1].map(f=>'<text x="0" y="'+(106-94*f)+'">'+value21(upper*f)+'</text><path d="M32 '+(102-94*f)+'H306" stroke="#7999b24d"/>').join('')+
 [0,45,90,105,120].filter(n=>n<=span11).map(n=>'<text text-anchor="middle" x="'+timeX11(n)+'" y="121">'+n+'′</text>').join('')+
 [0,1].map(s=>{let val=0;return '<path class="s'+s+'" fill="none" stroke="currentColor" stroke-width="2.6" d="M32 102'+actions.filter(a=>a[1]===s&&a[7]).map(a=>'H'+timeX11(a[4])+' V'+(102-94*(val+=a[7])/upper)).join('')+'H'+timeX11(Math.max(duration,actions.at(-1)?.[4]||0))+'"/>'}).join('')+'</svg>';
 const pitch='<svg class="a21field" viewBox="-32 -32 904 544" role="img" aria-label="Bal aan het begin van de kans"><path d="M0 0H840V480H0ZM420 0V480M0 90H125V390H0M840 90H715V390H840" stroke="#8ac1ae" stroke-width="3" fill="none"/><circle cx="420" cy="240" r="80" stroke="#8ac1ae" stroke-width="3" fill="none"/>'+actions.filter(shot).map(a=>'<circle class="s'+a[1]+'" cx="'+a[5]+'" cy="'+a[6]+'" r="'+(8+Math.sqrt(a[7]||0)*.57)+'" fill="currentColor" fill-opacity="0.75" stroke="'+(won11(a)?'white':'#05251d')+'" stroke-width="'+(won11(a)?6:3)+'"><title>'+who(a[1],a[2])+' · '+single10(prob(a))+' xG</title></circle>').join('')+'</svg>';
 const best=actions.filter(a=>a[7]>0).sort((a,b)=>b[7]-a[7]).slice(0,3);
 const highlights=best.length?'<div class="xgMoments10"><h4>Grootste kansen</h4>'+best.map(a=>{
  const [n,s,i,h,min,x,y,xg,flags,goal]=a;
  const outcome=converted(a)?'Doelpunt':events.get(a)?.pushed22?'Via geduwde verdediger':own(a)?(goal===s?'Eigen goal tegenstander':'Eigen goal eigen ploeg'):goal>=0?'Tegengoal':flags&64?'Houtwerk':flags&128?'Blok bij doel':a[11]>=0?'Afgeblokt':flags&2?'Op doel':flags&1?'Naast':'Geen doelpoging';
  return '<button type="button" class="s'+s+'" data-xg10="'+n+'"><time>'+Math.floor(min)+'′</time><span><b>'+who(s,i)+'</b><small>'+outcome+'</small></span><strong>'+single10(xg)+' <small>xG</small></strong></button>';
 }).join('')+'</div>':'';
 const timeline=actions.map((a,j)=>{
  if(!shot(a)&&a[9]<0)return '';
  const [n,s,i,h,min,x,y,xg,flags,goal,cover,stop,creator]=a;
  const previous=actions[j-1],prev=previous?.[3]===h&&previous[0]===n-1?previous:null;
  const detail=[flags&4?'via band':'',flags&8?'counter':'',flags&16?'na een diepe terugspeelbal':'',creator>=0?'combinatie met '+who(s,creator):'',flags&64?'houtwerk':'',x<280?'links':x>560?'rechts':'midden',cover+' in het verdedigingsvak'].filter(Boolean);
  if(prev&&goal>=0)detail.push('vorige zet van '+who(prev[1],prev[2])+(prev[8]&1?' was een doelpoging':''));
  const event=events.get(a),player=event?.player;
  if(event?.pushed22)detail.unshift('via weggeduwde verdediger');
  const outcome=goal>=0?(own(a)?'Eigen doelpunt':'Doelpunt')+(player?' van '+esc(player):'')+' · voor '+esc(teams[goal]):stop>=0?(flags&128?'Blok bij doel':'Blok')+' · '+who(1-s,stop):flags&2?'Op doel':flags&1?'Naast':'Mogelijkheid';
  return '<li tabindex="-1" data-action10="'+n+'">'+dot21(s)+'<div><b>'+Math.floor(min)+'′ · '+who(s,i)+'</b><small>'+outcome+' · '+detail.join(' · ')+'</small></div><strong>'+single10(prob(a))+'</strong></li>';
 }).join('');
 const profile=r=>{
  const v=r.v;
  return '<details class="a21row"><summary><span>'+esc(r.name)+'<small>'+(r.start?'Basis':'Ingevallen')+' · '+(r.grade==null&&r.minutes===30?'&lt;30':minuteText21(r.minutes))+' min'+(r.grade==null?' · geen beoordeling':'')+(r.hurt?' · blessure':'')+'</small></span><b>'+(r.grade==null?'–':dec21(r.grade/10,1))+'</b></summary>'+
  (playerLink?.(r)||'')+'<div class="a21metrics">'+[['Goals',v.goals],['Assists',v.assists21||0],['xA',value21(prior?v.xa21??0:null)],['Eigen goals',v.ownGoals],...(v.pushed22?[['Waarvan geduwd',v.pushed22]]:[]),['xG',value21(prior?v.xg21??0:null)],['Op doel',(v.target21||0)+' / '+(v.fires||0)],['Lijn gedekt',v.screen21],['Blokken',v.blocks],['Blokken bij doel',v.saves21],['Onderschept',v.cuts21],['Foutsignalen',v.error21],['Via band',v.bank],['Kansen voorbereid',v.created21],['Positieve acties',v.positive21],['Negatieve acties',v.negative21],['Counters',v.counters21],['Fit bij start',(r.startFit12??v.fitStart21)==null?'–':(r.startFit12??v.fitStart21)+'%'],[m.phase&&m.phase!=='done'?'Nu fit':'Fit bij einde',r.fit+'%'],['Inspanning',dec21(r.load||0,1)],...(r.contacts12==null?[]:[['Contacten',r.contacts12]])].map(([k,x])=>'<span>'+k+'<b>'+(x||0)+'</b></span>').join('')+'</div>'+zones21(r.zones||[])+'</details>';
 };
 const map=groups.map((r,s)=>'<div>'+legendPart(s)+zones21(r.flatMap(x=>x.zones||[]))+'</div>').join('');
 function legendPart(s){return '<b>'+dot21(s)+esc(teams[s])+'</b>'}
 const top=rows.find(x=>x.motm);
 return '<section class="a21report">'+(top?'<div class="hero20"><small>Speler van de wedstrijd</small><h3>'+esc(top.name)+' · '+dec21(top.grade/10,1)+'</h3>'+legendPart(top.s)+' · '+minuteText21(top.minutes)+' min</div>':'')+
 '<h3>Analyse</h3><div class="a21legend">'+legend+'</div>'+
 '<details><summary>Schotkaart en xG-verloop</summary>'+note+pitch+'<small>Thuis speelt naar rechts. De stip geeft aan waar de bal lag. Groter betekent meer xG. Een witte rand markeert een benutte kans. De tijdlijn toont wanneer de zet begon en wie hem speelde.</small>'+graph+highlights+'<h4>Alle kansen en doelpunten</h4><ol class="a21list">'+timeline+'</ol></details>'+
 '<details><summary>Verdediging en aanval</summary>'+metrics+'<h3>Veldbezetting</h3><div class="heatrow20">'+map+'</div><small>Posities bij de start van iedere zet. Het lichte vak is per kaart de meest bezochte plek.</small></details>'+
 groups.map((r,s)=>'<details><summary>'+legendPart(s)+' · cijfers</summary>'+r.map(profile).join('')+'</details>').join('')+
 (m.injuries21?.length||m.passLog21?.length?'<details><summary>Blessures en overgeslagen beurten</summary>'+(m.injuries21||[]).map(x=>'<p>'+esc(x.time)+' · '+esc(x.text)+'</p>').join('')+(m.passLog21||[]).map(x=>'<p>'+esc(x.at)+' · '+esc(teams[x.s])+' slaat een beurt over</p>').join('')+'</details>':'')+
 '<details><summary>Hoe meten we dit?</summary><p>'+effort49+' Bij een blessure kan de fitheid extra dalen. Contacten tellen de botsingen waarbij de schijf een duw kreeg.</p><p>De xG van een ploeg is de som van de kansen. Een enkele zet met 0,30 xG levert bij ongeveer drie van de tien vergelijkbare pogingen een goal op. Vóór de zet test het spel 40 varianten van richting en kracht. Bij één treffer, bijna alleen treffers of geen treffers maar wel een bal dicht bij het doel volgen 80 extra proeven. Eerder opgeslagen kansen blijven behouden. '+definition+' De echte afloop verandert de schatting niet. Een kleine kans kan tussen de proeven vallen. Aftrappen en strafschoppen tellen niet mee. Een grote kans begint bij 0,40 xG.</p>'+credit42+'<p>Conversie is het aandeel doelpogingen dat een doelpunt van de eigen ploeg opleverde. Goals min xG vergelijkt die afwerking met de kanswaarde.'+(indirect.length?' De regel eronder telt ook eerder geregistreerde eigen doelpunten van de tegenstander tijdens jouw zetten mee.':'')+'</p><p>Lijn gedekt telt hoe vaak een schijf bij de start van een gevaarlijke beurt in de rechte lijn van bal naar doelcentrum staat. Dit oude verslag telt een blok dicht bij de doellijn, een onderschepping een contact met een inkomende bal buiten de directe schotlijn. Een counter is een poging direct na die van de tegenpartij. Een zet zonder doelpoging die de bal meer dan 12% van het veld terugbrengt tot in het eigen derde vak telt als gevaarlijk. Bij een poging direct daarna noteren we een fout.</p><p>Een schot op doel of een andere zet met balcontact en meer dan 12% terreinwinst telt positief. Naast, eigen doel en gevaarlijk terugleggen tellen negatief. Andere acties blijven neutraal. De beoordeling weegt ook afwerking, combinaties en verdedigende ingrepen mee.</p></details></section>';
}

function playerTable49(events,s,links){
 const rows=events.map(v=>{
  return '<tr><th scope="row">'+(links?.name?.(s,v.name)||esc(v.name))+'</th><td>'+v.turns+'</td><td>'+v.direct+'</td><td>'+(v.turns?Math.round(v.power/v.turns)+'%':'–')+'</td><td>'+v.goals+(v.ownGoals?' ('+v.ownGoals+' e.d.)':'')+'</td></tr>';
 }).join('');
 return '<table class="ssl-individual"><thead><tr><th>Speler</th><th>Zet</th><th>Bal</th><th>Kracht</th><th>Goal</th></tr></thead><tbody>'+rows+'</tbody></table><small>Bal telt de eigen zetten waarop de gekozen speler zelf de bal raakte. Kracht is de gemiddelde inzet per zet.</small>';
}
function periods49(m){
 const parts=(m.periods||[]).slice();
 if(m.stats&&['aim','rolling'].includes(m.phase)&&!parts.some(h=>h.half===m.half))parts.push({half:m.half,score:m.score,stats:m.stats});
 return parts;
}
// Use the native toggle event for both keyboard and touch. Keep the table in
// this disclosure across close/reopen and when a replay restores these nodes.
function firstOpen49(box,build){
 if(!box)return;
 box.ontoggle=()=>{
  if(!box.open)return;
  box.querySelector('summary').insertAdjacentHTML('afterend',build());
  box.ontoggle=null;
 };
}
function bindTables49(root,m,links){
 const kicks=root.querySelector('[data-kicks49]');
 if(kicks){
  const attempts=(m.directSeries?m.series?.attempts:m.kicks||m.series?.attempts)?.slice()||[];
  const sides=[kicks.dataset.home49,kicks.dataset.away49];
  firstOpen49(kicks,()=>penalties49(attempts,sides));
 }
 const total=root.querySelector('[data-stats49]');
 if(!total)return;
 // If a live turn finishes, the figures must still refer to the displayed score.
 const snapshot=rows=>validStats(rows)?rows.map(row=>row.slice()):null;
 const stats=snapshot(m.stats),parts=periods49(m).map(h=>snapshot(h.stats));
 firstOpen49(total,()=>statsTable(stats));
 for(const node of total.querySelectorAll('[data-half49]')){
  const index=Number(node.dataset.half49);
  firstOpen49(node,()=>{
   const before=parts[index-1],after=parts[index];
   return statsTable(after?.map((row,i)=>row.map((v,k)=>v-(before?.[i]?.[k]||0))));
  });
 }
 for(const node of total.querySelectorAll('[data-side49]')){
  const s=Number(node.dataset.side49);
  const events=m.performance?.[s]||Object.entries(m.playerEvents[s]).map(([i,v])=>({name:m.teams[s].roster[i].name,...v}));
  firstOpen49(node,()=>playerTable49(events,s,links));
 }
}
function matchDetail(match,teams,playerLink,links={}){
 const analysis=reportUI21(match,teams,playerLink,links);
 const person=(s,name)=>links.name?.(s,name)||esc(name);
 const goals=match.goals||[],score=match.score||match.sc;
 const clubs=match.teams||[byId[match.h],byId[match.a]];
 const colors=clubs.map((t,s)=>t&&typeof document!=='undefined'?supporterColor(t,s):s?'#ffa36e':'#8de6bd');
 const badge=s=>'<div>'+crest(clubs[s])+'<b>'+esc(teams[s])+'</b></div>';
 const hero=match.teams?'<div class="ssl-result">'+badge(0)+'<strong>'+score.join(' – ')+'</strong>'+badge(1)+'</div>':'';
 // Only show running scores when the goal log reconciles with the
 // recorded score. A film can contain just the highlights of a match.
 const counts=[0,0],valid=goals.every(g=>g.side===0||g.side===1);
 const rows=valid?goals.map((g,index)=>{
  counts[g.side]++;
  const n=links.goals?.[index],time=esc(g.time||'–');
  const scorer=g.player?person(g.own?1-g.side:g.side,g.player):esc(teams[g.side]);
  const partner=!g.own&&links.assists?.[index];
  const giver=partner?(playerLink?.(partner,partner.name)||esc(partner.name)):!g.own&&g.assist346?person(g.side,g.assist346):'';
  const assist=giver?'<small class="goalAssist346">Assist · '+giver+'</small>':'';
  return {side:g.side,text:'<time>'+(n!=null&&g.time?click23('jump',n,time,'goalTime346'):time)+'</time><span>'+scorer+
   (g.own?' (eigen doelpunt)':'')+assist+'</span>',score:counts.join('–')};
 }):[];
 const full=counts.every((n,i)=>n===score?.[i]);
 const list=(items,recent=false)=>'<ol class="'+(recent?'previewGoals49':'ssl-goals')+'">'+items.map(g=>'<li class="side'+g.side+'">'+g.text+
  (full?'<b>'+g.score+'</b>':'')+'</li>').join('')+'</ol>';
 const log=!rows.length?'':rows.length<=2?list(rows):
  '<div class="recentGoals49"><small>Laatst gescoord</small>'+list(rows.slice(-2),true)+'</div>'+
  '<details class="allGoals49"><summary>'+(full?'Alle doelpunten':'Bewaarde doelpunten')+' · '+rows.length+'</summary>'+list(rows)+'</details>';
 const performance=match.performance||(match.teams&&match.playerEvents);
 const players=performance?performance.map((events,s)=>Object.keys(events).length?
  '<details data-side49="'+s+'"><summary>'+esc(teams[s])+' · spelers</summary></details>':'').join(''):'';
 const names=(side,list)=>list.map(name=>person(side,name)).join(', ');
 const timeline=match.changes?.length?'<details><summary>Wissels en rustplan</summary>'+match.changes.map(c=>'<p><b>'+esc(c.time)+' · '+esc(teams[c.side])+'</b><small>'+esc(c.free?'Rust · '+c.reason:c.reason)+'</small>'+(c.into.length?names(c.side,c.out)+' → '+names(c.side,c.into):'Posities aangepast')+'</p>').join('')+'</details>':'';
 const parts=periods49(match);
 const halves=parts.map((h,i)=>{
  const sc=h.score.map((n,s)=>n-(parts[i-1]?.score[s]||0));
  const label=['Eerste helft','Tweede helft','Eerste verlenging','Tweede verlenging'][h.half-1];
  return '<details data-half49="'+i+'"><summary>'+label+' · '+sc.join('–')+'</summary></details>';
 }).join('');
 const tables=validStats(match.stats)||halves||players||timeline?
  '<details data-stats49><summary>Wedstrijdtabel en periodes</summary>'+halves+players+timeline+'</details>':
  '<p>Alleen de uitslag is beschikbaar.</p>';
 return '<section class="ssl-report" style="--home:'+colors[0]+';--away:'+colors[1]+'">'+hero+(match.quick13&&!match.expected?'<p class="note20">Oud wedstrijdverslag · geen xG-analyse beschikbaar</p>':'')+log+analysis+shootoutReport(match.kicks||match.series?.attempts,teams)+tables+'</section>';
}

if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-xg10]');if(!button)return;
 const item=button.closest('details')?.querySelector('[data-action10="'+Number(button.dataset.xg10)+'"]');
 if(!item)return;
 item.focus({preventScroll:true});item.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
return {keepPanels346,goalMaps06,value21,goalContact06,goalHelp42,players23,archive23,matchDetail,bindTables49,shootoutReport,statsTable,careerRows21,compName21,bigStats21};
})();
