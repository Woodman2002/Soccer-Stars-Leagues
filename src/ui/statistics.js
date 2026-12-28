// ui/statistics.js
const modUiStatistics=(()=>{
const {validStats,minutes21,minuteText21}=modCoreMatchStats;
const {esc,crest,byId}=modUiShared;
const {supporterColor}=modUiDiscs;
const goalRule42=`<p>De schutter is de speler die de zet begint. Hij krijgt het doelpunt, ook als de bal via een ploeggenoot of tegenstander binnengaat of als hij een verdediger tegen de bal duwt. Alleen als de bal tijdens zijn beurt in het eigen net belandt, krijgt de schutter een eigen doelpunt. Dit geldt voor jou en de computer.</p>
<p>Een ploeggenoot krijgt een assist als hij de bal direct terugspeelt naar de schutter en de schutter als laatste van zijn ploeg de bal raakt. Een afbuiging via de tegenstander daarna mag. Bij een eigen doelpunt is er geen assist.</p>`;
const goalHelp42='<details class="fold12"><summary>Wie krijgt het doelpunt en de assist?</summary>'+goalRule42+'</details>';
const credit42=goalRule42+'<p>De poging en de xG horen bij de schutter. xA meet de waarde van voorbereide kansen, ook als er geen doelpunt valt. Eerder gespeelde zetten behouden hun oorspronkelijke cijfers.</p>';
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
 const score=[0,0],items=attempts.map((k,i)=>{
  if(k.result==='Raak')score[k.side]++;
  const label=k.name||teams[k.side],result=k.result==='Gered'&&k.keeper?'Gered door '+k.keeper:k.result;
  return '<li><time>'+Math.ceil((i+1)/2)+'</time><span><b>'+esc(label)+'</b><small>'+esc(teams[k.side])+' · '+esc(result)+'</small></span><strong>'+score.join('–')+'</strong></li>';
 }).join('');
 return '<details><summary>Strafschoppenserie · '+score.join('–')+'</summary><ol class="goal-events">'+items+'</ol></details>';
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
const value21=n=>dec21(n/1000);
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
 const [type,code,d]=k.split('/');
 if(type==='league')return code+' · Divisie '+(Number(d)+1);
 if(type==='euro')return ['Champions League','Europa League','Conference League'][Number(code)]||'Europa';
 if(type==='cup')return 'Beker · '+code;
 return type==='playoff'?'Play-offs · '+code:code||k;
}
function careerRows21(l){
 const rows=l?.detail21;if(!rows?.length)return '';
 const sum=rows.reduce((a,t)=>a.map((v,i)=>i<3?0:v+(t[i]||0)),Array(37).fill(0));
 const mark=q=>q[3]>(q[24]||0)?dec21(q[19]/(q[3]-(q[24]||0))/10,2):'–';
 const metrics=q=>'<div class="a21metrics">'+[
  ...(q[36]?[['Duels met detail',q[36]],['Eigen goals',q[25]],['Grote kansen',q[26]],['Groot gemist',q[27]],['Balcontacten',q[28]],['Paal',q[29]],['Veroverd',q[30]],['Verlies',q[31]],['Effectieve band',q[32]],['Zetten',q[33]],['Lijn geopend',q[34]],['Lijn gesloten',q[35]]]:[]),
  ['Duels',q[3]],['Basis',q[4]],['Inval',q[3]-q[4]],['Minuten',minuteText21(q[5]/10)],['Goals',q[6]],['Assists',q[7]],['xG',q[23]===q[3]?'–':value21(q[8])],['xA',q[23]===q[3]?'–':value21(q[9])],...(q[23]?[['Duels met xG',q[3]-q[23]]]:[]),['Op doel',q[11]+' / '+q[10]],['Via band',q[12]],['Blokken',q[13]],['Doelreddende blokken¹',q[14]],['Onderschept',q[15]],['Fouten',q[16]],['Geslaagd',q[17]],['Mislukt',q[18]],['Uitblinker',q[20]],['Belasting',q[21]],['Gecreëerd',q[22]],['Cijfer',mark(q)],['Goals / 90',q[5]>=900?dec21(q[6]*900/q[5]):'–']
 ].map(([label,v])=>'<span>'+label+'<b>'+v+'</b></span>').join('')+'</div>';
 return '<details class="a21career"><summary>Fysieke duels · '+sum[3]+' · cijfer '+mark(sum)+'</summary>'+metrics(sum)+'<p class="note20">¹ Oudere duels tellen hier blokken dicht bij de lijn. De extra details en hun dekking beginnen bij testbouw 21. xG en xA gelden uitsluitend voor duels met kansanalyse. Vanaf 90 gespeelde minuten tonen we het gemiddelde aantal goals per 90 minuten.</p>'+rows.slice().reverse().map(q=>'<details><summary>S'+q[0]+' · '+esc(compName21(q[2]))+'<small>'+esc(byId[q[1]]?.name||q[1])+' · '+modUiShared.quantity(q[3],'duel')+' · '+mark(q)+'</small></summary>'+metrics(q)+'</details>').join('')+'</details>';
}
const panels23=new Map();
let number23=0;
function widget23(render,state={}){
 const id=++number23;
 panels23.set(id,{render,state});
 if(panels23.size>12)panels23.delete(panels23.keys().next().value);
 return `<section class="lab23" data-lab="${id}">${render(state)}</section>`;
}
if(typeof document!=='undefined')for(const kind of ['change','click','keydown'])document.addEventListener(kind,e=>{
 if(kind==='keydown'&&!['Enter',' '].includes(e.key))return;
 const control=e.target.closest?.('[data-set23]'),root=control?.closest('[data-lab]');
 if(!root||control.matches('select')!==(kind==='change')||kind==='keydown'&&control.tagName==='BUTTON')return;
 e.preventDefault();
 const record=panels23.get(+root.dataset.lab);if(!record)return;
 const key=control.dataset.set23,val=control.dataset.v??control.value,state=record.state;
 if(key==='play')return state.film?.(+val);
 if(key==='playerlink'){state.tab='Zones';state.player=val;state.side='';state.half='';state.layer='Positie'}
 else if(key==='pick'||key==='jump'){state.pick=+val;state.tab='Schoten';if(key==='jump'){state.side=state.player=state.half=state.outcome='';state.include23=true}}
 else {state[key]=val;if(['player','side','outcome','half','tab'].includes(key))state.include23=false;if(key==='side')state.player='';if(key==='player'&&val)state.side=String(Math.floor(+val/100));if(key==='comp')state.round=''}
 const old=root.querySelector('.tabs23')?.scrollLeft;
 root.innerHTML=record.render(state);
 const nav=root.querySelector('.tabs23');if(nav)nav.scrollLeft=old||0;
 const target=[...root.querySelectorAll('[data-set23]')].find(x=>x.dataset.set23===key&&(!x.dataset.v||x.dataset.v===val));
 target?.focus({preventScroll:true});
 if(key==='jump'||key==='playerlink'||key==='tab'||key==='pick'&&control.tagName==='BUTTON')root.scrollIntoView({block:'start'});
});
const choice23=(key,items,val,caption)=>`<label>${caption}<select data-set23="${key}">${items.map(i=>{const [v,l]=Array.isArray(i)?i:[i,i];return `<option value="${esc(v)}" ${String(val)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select></label>`;
const click23=(k,v,l,cls='')=>`<button type="button" class="${cls}" data-set23="${k}" data-v="${esc(v)}">${l}</button>`;
const tile23=(label,v)=>`<span>${label}<b>${v}</b></span>`;
const pair23=(label,a,b,f=v=>v)=>`<div class="bar23"><b>${f(a,0)}</b><span>${label}</span><b>${f(b,1)}</b><i style="--pct:${a+b?100*a/(a+b):50}%;opacity:${a+b?1:.18}"></i></div>`;
function board23(inner){
 return `<svg class="pitch23" viewBox="-70 -15 980 510" aria-label="Thuis naar rechts, uit naar links"><rect width="840" height="480" fill="#125346"/>${[1,3,5,7].map(i=>`<rect x="${105*i}" width="105" height="480" fill="#ffffff08"/>`).join('')}<path fill="none" stroke="#92ceb7" stroke-width="3" d="M0 154V0H840V154M840 326V480H0V326M0 154H-62V326H0M840 154H902V326H840M420 0V480M0 90H125V390H0M840 90H715V390H840"/><circle cx="420" cy="240" r="80" fill="none" stroke="#92ceb7" stroke-width="3"/>${inner}</svg>`;
}
function report23(m,names,r){
 const sides=[0,1],{rows,actions,extra23,shapes23,opening23}=r,team=s=>esc(names[s]),name=(s,i)=>esc(rows.find(x=>x.s===s&&x.i===i)?.name||names[s]);
 let gi=0;
 const A=actions.map(([n,s,i,h,min,x,y,g,f,goal,cover,stop,creator],k)=>{
  const [pre,post,pow,rails,d,hits,path,pack,probes,end,lanes,cut,clock]=extra23[k];
  const event=goal>=0?m.goals?.[gi++]:null;
  const shot=!!(f&1),own=!!(f&256),bar=!!(f&64),block=stop>=0;
  const label=own?'Eigen doelpunt':goal>=0?'Doelpunt':block?'Geblokkeerd':bar?'Paal':f&2?'Op doel':shot?'Naast':g?'Kans zonder schot':d&256?'Aftrap':d&8?'Lijn gesloten':d&4?'Ruimte geopend':d&64?'Verovering':hits.length>=6&&Math.floor(hits[0]/100)===s&&Math.floor(hits[3]/100)===s&&hits[0]!==hits[3]?'Samenspel':'Zet';
  const tags=[f&4?'via lange band':'',bar&&label!=='Paal'?'paal':'',f&8?'na poging tegenstander':'',f&16?'na risicovolle terugspeelbal':'',f&32?'risicovol terug':'',d&128&&own?'verdediger geduwd':'',d&4?'ruimte geopend':'',d&8?'lijn gesloten':'',g>=400&&goal!==s?'grote kans gemist':'',creator>=0?'voorbereid door '+name(s,creator):'',block?'blok van '+name(1-s,stop):'',f&128?'doelbaan onderbroken':'',hits.length>3?'meerdere balcontacten':''].filter(Boolean);
  return {n,s,i,h,min,x,y,g,f,goal,cover,stop,creator,pre,post,pow,rails,d,hits,path,pack,probes,end,lanes,cut,clock,shot,own,bar,block,label,event,tags};
 });
 const has=a=>a.goal>=0||a.g||a.shot||a.bar||a.block;
 const high=a=>a.goal>=0||a.g>=400||a.bar||a.f&128||a.d&16&&a.g>=120||a.f&16&&a.g>=180;
 const sum=(arr,key)=>arr.reduce((v,a)=>v+(a[key]||0),0);
 const total=(s,k)=>rows.filter(p=>p.s===s).reduce((v,p)=>v+(p.v[k]||0),0);
 const last=r.duration||90,top=rows.find(p=>p.motm);
 const phase=h=>['','1e helft','2e helft','1e verlenging','2e verlenging'][h];
 const fmt=n=>Math.floor(n)+':'+String(Math.round(n*10)%10*6).padStart(2,'0');
 const tapes=m.film21?modCoreReplay.load21(m):m,shots=tapes.shots20||[];
 const film={...tapes,goals:m.goals,teams:m.teams||[m.h,m.a].map((id,s)=>modUiShared.byId[id]||{id,name:names[s]})};
 const replay=a=>shots.some(x=>x.number===a.n)?click23('play',a.n,'▶ Bekijk zet '+a.n,'action23'):'';
 const legend=`<div class="legend23"><b>${team(0)} →</b><b>← ${team(1)}</b></div>`;
 const detail=a=>`<small>${a.tags.join(' · ')}</small>`;
 const who=a=>a.event?esc(a.event.player||names[a.goal])+' · voor '+team(a.goal):name(a.s,a.i);
 const item=(a,key='jump',selected=false)=>click23(key,a.n,`<time class="side23${a.s}">${esc(a.clock||a.event?.time||fmt(a.end))}</time><span>${a.label} · ${who(a)}${detail(a)}</span><b>${single10(a.probes.length||a.g?a.g:null)}</b>`,'line23'+(selected?' on23':''));
 function graph(){
  const upper=Math.max(1000,...sides.map(s=>sum(A.filter(a=>a.s===s),'g'))),span=Math.max(90,Math.round(last)),X=t=>31+260*t/span,Y=g=>102-89*g/upper;
  return `<svg class="graph23" viewBox="0 0 304 125" aria-label="Cumulatieve xG per gespeelde minuut">${[0,.5,1].map(t=>`<text x="0" y="${Y(t*upper)+4}">${value21(t*upper)}</text><path d="M31 ${Y(t*upper)}H291" stroke="#87b3c049"/>`).join('')}${[0,45,90,105,120].filter(x=>x<=span).map(t=>`<text text-anchor="middle" x="${X(t)}" y="120">${t}′</text>`).join('')}${sides.map(s=>{
   let v=0,dots='';
   const path=A.filter(a=>a.s===s&&a.g).map(a=>{v+=a.g;dots+=`<circle cx="${X(a.end)}" cy="${Y(v)}" r="${a.g>=400?4:2.5}" fill="currentColor" tabindex="0" role="button" data-set23="jump" data-v="${a.n}" aria-label="Zet ${a.n}"><title>${esc(a.clock||a.event?.time||fmt(a.end))} · ${single10(a.probes.length||a.g?a.g:null)} xG</title></circle>`;return `H${X(a.end)}V${Y(v)}`}).join('');
   return `<g class="side23${s}"><path fill="none" stroke="currentColor" stroke-width="2.25" d="M31 102${path}H${X(last)}"/>${dots}</g>`
  }).join('')}</svg>`;
 }
 const foot=`<details><summary>Hoe lees je de cijfers?</summary>
 <p>Balbezit is het aandeel van alle fysieke balcontacten. Controle is het aandeel van alle beginposities waarin jouw ploeg de beste toegang tot de bal heeft. Afstand, haalbaar bereik, vrije aanloop en alternatieven tellen mee. Bij weinig verschil blijft de positie onbeslist. Terrein geeft aan hoe vaak de bal bij de start van een zet op de helft van de tegenpartij lag.</p>
 <p>Een verovering of verlies is een omslag in die toegang na een zet, buiten aftrappen en goals. Aanvallend telt een poging, geopende lijn of meer dan 12% terreinwinst met balcontact. Verdedigend telt een verovering, gesloten lijn of zo’n uitbraak vanuit het eigen derde. Bij een zet zonder balcontact moet ook de toegang gunstig zijn veranderd of gebleven.</p>
 <p>Een poging vereist een bereikbare baan richting het doelgebied in het laatste derde, paalcontact of een doelpunt van de ploeg aan zet. Op doel omvat ook geblokkeerde doelbanen. Een blok onderbreekt een centrale schotlijn. Voor een doelreddend blok moest de inkomende bal zonder verdere spelerscontacten ook echt binnenrollen. De paal blijft als contact zichtbaar bij een latere goal. Eén zet telt maximaal één poging.</p>
 <p>xG schat de kans dat de gekozen zet een doelpunt oplevert, ook via de tegenstander. Het gaat om de gekozen richting en kracht. Een open doel helpt weinig als je ernaast richt. Ook een moeilijke kaats kan bij kleine afwijkingen vaak raak zijn. De cijfers zijn afgerond. Een streepje betekent dat er geen meting is. Twaalf varianten gebruiken de echte fysica. Bij dreiging volgen twee extra tests met een klein krachtverschil. Bij één treffer volgen twee fijnere proeven. Bij bijna maximale kracht controleert het spel ook twee treffers of twee missers als een variant dicht bij het doel kwam. De werkelijke zet blijft buiten de schatting. De schatting combineert die uitkomsten met afstand, precisie, fitheid, massa en kracht. Getoetst met AI-duels en gesimuleerde invoer. De waarde is onzekerder bij menselijke acties en zeldzame tussenwaarden. Een grote kans begint bij 0,40. xGA is de xG van de tegenpartij. Aftrappen en series tellen niet mee.</p>
 ${credit42}
 <p>Bandcontacten tellen fysieke balbotsingen met de boarding per zet. Effectief betekent een doelpunt, verovering of terreinwinst van meer dan 12% met controle. Een risicovolle terugspeelbal eindigt na meer dan 12% achteruitgang in het eigen derde. Alleen bij direct volgend gevaar van minstens 0,10 xG of een goal staat er een foutsignaal. Dit bewijst geen schuld.</p></details>`;
 function overview(){
  const count=(s,test)=>A.filter(a=>a.s===s&&test(a)).length;
  const pct=(v,n)=>n?Math.round(v*100/n)+'%':'–';
  const territory=s=>A.filter(a=>s?a.x<420:a.x>420).length;
  const ctrl=(s,half)=>A.filter(a=>a.pre===s&&(half==null||((s?840-a.x:a.x)<420?0:1)===half&&a.x!==420)).length;
  const pairs=[['xG',s=>sum(A.filter(a=>a.s===s),'g'),value21],['xGA',s=>sum(A.filter(a=>a.s!==s),'g'),value21],['Pogingen',s=>total(s,'fires')],['Op doel',s=>total(s,'target21')],['Naast',s=>count(s,a=>a.label==='Naast')],['Paalcontact bij poging',s=>count(s,a=>a.bar&&a.shot)],['Blokken',s=>total(s,'blocks')],['Doelreddende blokken',s=>total(s,'saves21')],['Grote kansen',s=>total(s,'big21')],['Grote kansen gemist',s=>total(s,'miss23')],['Balbezit',s=>total(s,'touch23'),v=>pct(v,total(0,'touch23')+total(1,'touch23'))],['Controle',s=>ctrl(s),v=>pct(v,A.length)],['Terrein',territory,v=>pct(v,A.length)]];
  const bars=list=>list.map(([l,f,fmt])=>pair23(l,f(0),f(1),fmt)).join('');
  return (top?`<div class="star23"><span><small>Speler van de wedstrijd</small>${name(top.s,top.i)}<small>${team(top.s)} · ${minuteText21(top.minutes)} min</small></span><strong>${dec21(top.grade/10,1)}</strong></div>`:'')+bars(pairs)+`<small>Controle onbeslist bij ${A.filter(a=>a.pre<0).length} van ${A.length} zetten. De balk vergelijkt beide ploegen.</small><h4>xG door de wedstrijd</h4>`+graph()+`<h4>Grootste kansen</h4>`+(A.filter(a=>a.g).sort((a,b)=>b.g-a.g).slice(0,3).map(a=>item(a)).join('')||'<p>Geen gemeten kansen.</p>')+
  `<details><summary>Meer teamcijfers</summary>${bars([['Controle eigen helft',s=>ctrl(s,0)],['Controle andere helft',s=>ctrl(s,1)],...Object.entries({touch23:'Balcontacten',turns:'Zetten',att23:'Aanvallend',def23:'Verdedigend',rails23:'Bandcontacten',board23:'Effectief via band',gain23:'Veroveringen',loss23:'Balverlies',assists21:'Assists',ownGoals:'Eigen doelpunten',...(rows.some(p=>p.v.pushed22)?{pushed22:'Daarvan geduwd (oud)'}:{}),created21:'Kansen gemaakt',error21:'Foutsignalen',cuts21:'Onderscheppingen',counters21:'Directe tegenpogingen',bankGoals21:'Goals via lange band'}).map(([k,l])=>[l,s=>total(s,k)]),['Wissels',s=>r.subs[s]],['Gem. fit bij zetten',s=>{const v=A.flatMap(a=>a.pack.filter(x=>Math.floor(x/1e11)===s).map(x=>x%1000));return v.length?Math.round(v.reduce((a,b)=>a+b)/v.length):0},v=>A.length?v+'%':'–']])}</details>`+foot;
 }
 function render(q){
  const {tab,side,half,player,layer,outcome}=q;
  const tabs=['Overzicht','Schoten','Zones','Spelers','Verloop','Analyse'];
  const header=`<div class="tabs23">${tabs.map(k=>click23('tab',k,k,k===tab?'on23':'')).join('')}</div>`+legend;
  if(tab==='Overzicht')return header+overview();
  const group=rows.filter(p=>side===''||p.s===+side);
  const scope=A.filter(a=>!half||a.h===+half);
  const accepts=(s,i)=>(side===''||+side===s)&&(player===''||+player===s*100+i);
  const select=`<div class="filters23">${choice23('side',[['','Beide'],...names.map((n,s)=>[s,n])],side,'Ploeg')}${choice23('half',[['','Hele duel'],...[...new Set(A.map(a=>a.h))].map(h=>[h,phase(h)])],half,'Periode')}${choice23('player',[['','Iedereen'],...group.map(p=>[p.s*100+p.i,p.name])],player,'Speler')}`;
  if(tab==='Schoten'){
   const list=scope.filter(a=>accepts(a.s,a.i)&&(has(a)||q.include23&&a.n===q.pick)&&(!outcome||(outcome==='Op doel'?a.f&2:outcome==='Paal'?a.bar:outcome==='Geblokkeerd'?a.block:outcome==='Grote kans'?a.g>=400:outcome==='Via band'?a.f&4:a.label===outcome)));
   const a=list.find(v=>v.n===q.pick)||[...list].sort((a,b)=>b.g-a.g)[0];
   const options=['Doelpunt','Eigen doelpunt','Op doel','Naast','Paal','Geblokkeerd','Grote kans','Via band','Kans zonder schot'];
   const pick=select+choice23('outcome',[['','Alle'],...options],outcome,'Uitkomst')+'</div>';
   if(!a)return header+pick+'<p>Geen pogingen of kansen met deze filters.</p>';
   const marker=v=>{
    const d=17+Math.sqrt(v.g/1000)*14;
    return `<g transform="translate(${v.x} ${v.y})" class="side23${v.s}" data-set23="pick" data-v="${v.n}" role="button" tabindex="0" aria-label="Zet ${v.n} · ${v.label}"><circle r="${d}" fill="currentColor" stroke="${a===v?'white':'#09292b'}" stroke-width="${a===v?6:3}"/><text y="8" text-anchor="middle" fill="#11282c" font-size="28" font-weight="800">${v.own?'E':v.goal>=0?'G':v.block?'B':v.bar?'P':v.shot?'×':'·'}</text></g>`;
   };
   const initial=a.pack.map(z=>{
    const key=Math.floor(z/1e9),x=Math.floor(z/1e6)%1000-80,y=Math.floor(z/1000)%1000;
    return `<circle class="side23${Math.floor(key/100)}" cx="${x}" cy="${y}" r="27" stroke="currentColor" fill="currentColor" fill-opacity="${key===a.s*100+a.i?.5:.07}" stroke-opacity=".5" stroke-width="3"/>`
   }).join('');
   return header+pick+board23(initial+`<polyline points="${[a.x,a.y,...a.path].join(' ')}" fill="none" stroke="#fff" stroke-dasharray="11 6" stroke-width="5"/>`+list.filter(v=>v!==a).map(marker).join('')+marker(a))+
   `<small>G goal · E eigen goal · B blok · P paal · × gemist · stip overige kans. Grootte geeft xG aan. Transparante schijven tonen de start. De stippellijn volgt de bal via de gemeten contacten.</small><div class="pick23"><strong>${single10(a.probes.length||a.g?a.g:null)} xG</strong><b>${a.label} · ${esc(a.clock||a.event?.time||fmt(a.end))}</b><p>${who(a)}</p><small>Zet ${a.n} van ${name(a.s,a.i)} · ${a.pow}% kracht · bal op (${a.x}, ${a.y})</small>${detail(a)}<p>${a.probes.length?sumProbes(a)+' van '+(a.probes.length>6?16:a.probes.length>5?14:12)+' varianten binnen · '+a.lanes+' van 5 rechte lijnen vrij bij de start.':'Geen kansmeting voor deze zet.'}</p>${a.probes.length?`<details><summary>Waarom deze xG?</summary><p>Het gaat om je gekozen schot. Hoe vaak zou dat bij een kleine afwijking nog lukken? We wegen de proeven vóór het schot. Daarbij telt de echte afloop nooit mee.</p><p>Dezelfde richting met andere kracht · ${a.probes[0]}/4 raak${a.probes.length>5?"<br>Kleine krachtfout · "+a.probes[5]+"/2 raak":""}${a.probes.length>6?"<br>Fijnere krachtproef · "+a.probes[6]+"/2 raak":""}<br>Eén richtstap ernaast · ${a.probes[1]}/6 raak<br>Twee stappen ernaast · ${a.probes[2]}/2 raak</p><p>Fit bij de zet · ${a.pack.find(z=>Math.floor(z/1e9)===100*a.s+a.i)%1000}%. De richtstap hangt af van precisie en fitheid. De varianten zijn verschillend gewogen. Ook een bijna zekere kans kan misgaan.</p></details>`:''}${replay(a)}</div><h4>${list.length} momenten · ${value21(sum(list,'g'))} xG</h4>`+list.map(v=>item(v,'pick',a===v)).join('');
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
   return header+select+choice23('layer',['Positie','Zetten','Balcontacten','Aanval','Verdediging','Pogingen','Balpositie'],layer,'Laag')+'</div>'+board23(bins.map((n,k)=>n?`<rect x="${k%12*70}" y="${Math.floor(k/12)*60}" width="70" height="60" rx="6" fill="#ffe175" opacity="${.12+.78*Math.sqrt(n/max)}"><title>${n}</title></rect>`:'').join('')+(points.length?`<circle cx="${mean(0)}" cy="${mean(1)}" r="14" stroke="#072530" stroke-width="5" fill="#fff"/>`:''))+`<p>${points.length?points.length+' metingen · gemiddeld ('+mean(0)+', '+mean(1)+')':'Geen metingen voor deze selectie.'}</p><small>Wit is het gemiddelde. De felste zone bevat ${Math.max(...bins)} metingen. Positie telt elke actieve schijf bij aanvang van elke zet. Balpositie hoort bij de starter. Balcontacten liggen op de botsingsplaats. Aanval en verdediging tonen de beginpositie van de betrokken speler.</small>`;
  }
  if(tab==='Spelers')return header+sides.map(s=>`<h4 class="side23${s}">${team(s)}</h4>`+rows.filter(p=>p.s===s).map(p=>{
   const v=p.v,key=p.s*100+p.i,fit=A.flatMap(a=>a.pack.filter(z=>Math.floor(z/1e9)===key).map(z=>z%1000));
   return `<details><summary><span class="mark23">${p.grade==null?'–':dec21(p.grade/10,1)}</span>${p.motm?'★ ':''}${esc(p.name)}<small>${p.start?'Basis':'Ingevallen'} · ${(p.grade==null&&p.minutes===30?'&lt;30':minuteText21(p.minutes))} min · ${v.goals||0} ${v.goals===1?'goal':'goals'} · ${v.blocks||0} ${v.blocks===1?'blok':'blokken'}${p.hurt?' · blessure':''}</small></summary>
   <p>${p.grade==null?'Geen beoordeling. Voor nieuwe duels zijn 30 gespeelde minuten per speler nodig.':'Basis 6,0 · '+p.parts.map((v,i)=>['aanval','verdediging','controle en risico'][i]+' '+(v>0?'+':'')+dec21(v)).join(' · ')}</p>
   <div class="tiles23">${tile23('xG',value21(v.xg21||0))}${tile23('xA',value21(v.xa21||0))}${Object.entries({goals:'Goals',assists21:'Assists',ownGoals:'Eigen goals',...(v.pushed22?{pushed22:'Daarvan geduwd (oud)'}:{}),turns:'Zetten',direct:'Zelf geraakt',touch23:'Balcontacten',fires:'Pogingen',target21:'Op doel',post23:'Paal',big21:'Grote kansen',miss23:'Groot gemist',created21:'Gecreëerd',gain23:'Veroveringen',loss23:'Balverlies',blocks:'Blokken',saves21:'Doelreddend',screen21:'Centrum gedekt',cuts21:'Onderschept',error21:'Foutsignalen',board23:'Band effectief',att23:'Aanvallend',def23:'Verdedigend',open23:'Ruimte geopend',close23:'Lijn gesloten',contacts12:'Botsingen',positive21:'Positief',negative21:'Negatief'}).map(([k,l])=>tile23(l,k==='contacts12'?p.contacts12:v[k]||0)).join('')}${tile23('Verbruik',dec21(p.load,1))}${tile23('Gem. kracht',v.turns?Math.round(v.power/v.turns)+'%':'–')}</div>
   <p>Fitheid · ${p.startFit12}% → ${p.fit}%</p><svg class="graph23" viewBox="0 0 300 44"><path d="M0 22H300" stroke="#698a99" stroke-dasharray="3 4"/><polyline fill="none" stroke="#76e4bf" stroke-width="2.5" points="${[p.startFit12,...fit,p.fit].map((z,j)=>j*300/(fit.length+1)+','+(42-z*.4)).join(' ')}"/></svg><small>Bij aanvang, per gespeelde zet en bij einde · schaal 0–100%</small>${click23('playerlink',key,'Bekijk posities','action23')}</details>`
  }).join('')).join('')+'<p>In testbouw 32.2 tellen onder meer goals, voorbereiding, blokken, dekking en balverlies mee. xG en xA dienen alleen voor de analyse. Ook zonder eigen zet kan een speler goed verdedigen. Een beurt overslaan of niet scoren geeft op zichzelf geen aftrek op de marktwaarde. Vanaf testbouw 24 krijgt een speler een cijfer na 30 zelf gespeelde minuten in een duel. Verlenging telt mee. Eerdere beoordelingen blijven bewaard. Alleen een unieke hoogste score boven 6,0 krijgt de ster. De cijfers zijn een inschatting.</p>'+foot;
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
   return header+graph()+(shots.some(x=>A.some(a=>a.n===x.number&&high(a)))?click23('play',-1,'▶ Speel hoogtepunten af','action23'):'')+choice23('events',['Hoogtepunten','Alle zetten','Goals','Grote kansen','Blokken','Paal','Teamnieuws'],t,'Toon')+(lines.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')||'<p>Geen momenten in deze selectie.</p>')+'<small>Kies een zet voor details en beschikbare beelden. Een serie staat apart.</small>';
  }
  function split(list,s){
   const own=list.filter(a=>a.s===s),against=list.filter(a=>a.s!==s);
   return `${own.length} zetten · ${value21(sum(own,'g'))} xG · ${value21(sum(against,'g'))} xGA`
  }
  return header+sides.map(s=>{
   const own=A.filter(a=>a.s===s),attempts=own.filter(a=>a.shot),via=own.filter(a=>a.f&4&&has(a)),close=own.filter(a=>a.cover>=3&&!(a.d&256)),rest=own.filter(a=>a.cover<3&&!(a.d&256));
   const eff=list=>list.length?dec21(sum(list,'g')/1000/list.length,3):'–';
   const scores=own.filter(a=>a.goal===s).length;
   return `<h4 class="side23${s}">${team(s)} · ${esc(opening23?.[s]||'')}</h4><p>${scores} goals op eigen zetten uit ${value21(sum(own,'g'))} xG. Verschil ${dec21(scores-sum(own,'g')/1000)}. ${attempts.filter(a=>a.g<100).length} van ${attempts.length} pogingen bleven onder 0,10 xG. Via de lange band ontstonden ${via.length} kansen of pogingen met samen ${value21(sum(via,'g'))} xG.</p>
   <p>Met minstens drie tegenstanders in hun eigen derde kwam de ploeg op ${eff(close)} xG per zet (${close.length} zetten), anders op ${eff(rest)} (${rest.length}). Aftrappen ontbreken in deze vergelijking.</p>
   ${[...new Set(A.map(a=>a.h))].map(h=>`<div class="note23">${phase(h)}<small>${split(A.filter(a=>a.h===h),s)}</small></div>`).join('')}
   ${[...shapes23.filter(z=>z.s===s),...(m.changes||[]).filter(z=>z.side===s).map(z=>({turn:z.count21+Number(z.reason?.includes('Nood')),name:z.into.join(', ')||z.reason}))].map(z=>`<div class="note23">Na beurt ${z.turn} · ${esc(z.name)}<small>Ervoor · ${split(A.filter(a=>a.n<=z.turn).slice(-8),s)}<br>Erna · ${split(A.filter(a=>a.n>z.turn).slice(0,8),s)}</small></div>`).join('')}`;
  }).join('')+'<small>De acht zetten rond een wijziging laten het verloop zien. Ze bewijzen geen oorzakelijk verband.</small><h4>Hoe vielen de goals?</h4>'+ (A.filter(a=>a.goal>=0).map(a=>{
   const prev=A.filter(b=>b.n<a.n&&b.h===a.h&&b.n>=a.n-2&&b.goal<0);
   return `<details><summary>${esc(a.clock||a.event?.time||fmt(a.end))} · ${who(a)}</summary>${prev.map(v=>item(v)).join('')}${item(a)}<p>${name(a.s,a.i)} startte de actie op ${a.pow}%. ${a.hits.length/3} balcontacten en ${a.rails} bandcontacten. ${a.own?'De beslissende aanraking kwam van de verdedigende ploeg.':''}</p>${replay(a)}</details>`;
  }).join('')||'<p>Geen doelpunten.</p>')+foot;
 }
 function sumProbes(a){return a.probes[0]+a.probes[1]+a.probes[2]+(a.probes[5]||0)+(a.probes[6]||0)}
 const state={tab:'Overzicht',side:'',player:'',half:'',outcome:'',layer:'Positie',events:'Hoogtepunten'};
 state.film=n=>{
  const playlist=n===-1?shots.filter(x=>A.some(a=>a.n===x.number&&high(a))):shots;
  const k=n===-1?0:shots.findIndex(x=>x.number===n);if(k<0||!playlist.length)return;
  const body=document.querySelector('#sheet .sheetbody'),title=document.querySelector('#sheet header h2')?.textContent;
  if(!body)return;
  const nodes=[...body.childNodes],scroll=document.querySelector('#sheet').scrollTop;
  modUiReview.showReplay(n===-1?{...film,shots20:playlist,penReplays21:[],high23:true}:film,k,n===-1,1,()=>{modUiShared.modal(title,'');document.querySelector('#sheet .sheetbody').replaceChildren(...nodes);document.querySelector('#sheet').scrollTop=scroll});
 };
 return widget23(render,state);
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
  try{add(item[0],item[1],JSON.parse(item[9]))}catch{}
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
  return list+`<div class="legend23"><b>${esc(first.name)} · ${mark(a)}</b><b>${esc(second.name)} · ${mark(b)}</b></div>`+stats.map(([k,label,fmt])=>pair23(label,a[k],b[k],(v,i)=>k===8||k===9?v===0&&[a,b][i][23]===[a,b][i][3]?'–':value21(v):fmt?fmt(v):v)).join('')+
   (a[5]>=900&&b[5]>=900?pair23('Goals per 90',a[6]*900/a[5],b[6]*900/b[5],dec21safe):'')+
   '<small>De cijfers naast de namen zijn gemiddelden van beoordeelde wedstrijden. Metingen volgen het spelersnummer in de database, ook na een transfer. Bij oude duels kan de xG-dekking onvolledig zijn.</small>';
 }
 const dec21safe=n=>dec21(n);
 return widget23(render,{club:teams.has(w.club)?w.club:'',season:'',comp:''});
}

function archive23(w){
 const seasons=[w.year,...w.history.map(h=>h.year)],all=[],ids=new Map(),coaches=new Map();
 function add(y,f){
  if(!f.sc||!f.summary23||!f.expected)return;
  const [trainers,forms,star]=f.summary23;
  for(let s=0;s<2;s++){
   const id=s?f.a:f.h,opp=s?f.h:f.a,boss=trainers[s];
   ids.set(id,byId[id]?.name||w.teams[id]?.name||id);
   if(boss[0])coaches.set(boss[0],boss[1]||boss[0]);
   all.push({id,opp,y,s,day:f.day,key:f.type+'/'+(f.source21||f.code||''),round:f.stage,coach:boss[0],style:forms?.[1-s],gf:f.sc[s],ga:f.sc[1-s],x:f.expected[s][1],a:f.expected[1-s][1],shots:f.stats[s][2],star:star?.[2]===s?star:null});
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
   const form=rows.slice(0,5).map(a=>a.gf>a.ga?'W':a.gf<a.ga?'V':'G').join(' · ');
   return title+`<div class="tiles23">${tile23('Goals',sum('gf')+'–'+sum('ga'))}${tile23('Goals min xG',dec21(sum('gf')-sum('x')/1000))}${tile23('xG',value21(sum('x')))}${tile23('xGA',value21(sum('a')))}${tile23('Pogingen',sum('shots'))}${tile23('Uitblinkers',rows.filter(a=>a.star).length)}</div><p>Laatste eerst · ${form}<br>Beste saldo · ${best.gf}–${best.ga} tegen ${esc(ids.get(best.opp))} in S${best.y}</p><details><summary>xG en xGA per seizoen</summary>${[...new Set(rows.map(a=>a.y))].map(y=>{const a=rows.filter(v=>v.y===y);return pair23('S'+y+' · '+modUiShared.quantity(a.length,'duel'),addUp(a,'x'),addUp(a,'a'),value21)}).join('')}</details>`;
  }
  const ranks=new Map(),stars=[];
  for(const a of games){
   if(!ranks.has(a.id))ranks.set(a.id,{id:a.id,n:0,x:0,a:0,gf:0,ga:0});
   const z=ranks.get(a.id);z.n++;for(const k of ['x','a','gf','ga'])z[k]+=a[k];
   if(a.star)stars.push(a);
  }
  const def=q.sort==='Verdediging',key=def?'a':'x',ranked=[...ranks.values()].sort((a,b)=>(a[key]/a.n-b[key]/b.n)*(def?1:-1));
  return panel+card(q.club)+(q.compare?card(q.compare):'')+'<h4>Ranglijst per duel</h4>'+filter('sort','Rangschik op',['Aanval','Verdediging'])+`<small>${def?'Laagste xGA':'Hoogste xG'} eerst · alle ploegen binnen de filters</small>`+ranked.slice(0,10).map((a,i)=>`<div class="note23"><b class="mark23">${value21(a[key]/a.n)}</b>${i+1}. ${esc(ids.get(a.id))}<small>${a.n} duels · ${a.gf}–${a.ga}</small></div>`).join('')+'<h4>Hoogste cijfers onder uitblinkers</h4>'+stars.sort((a,b)=>b.star[3]-a.star[3]).slice(0,5).map(a=>`<div class="note23"><b class="mark23">${dec21(a.star[3]/10,1)}</b>${esc(a.star[1])}<small>${esc(ids.get(a.id))} · S${a.y} · dag ${a.day}</small></div>`).join('')+'<small>Alleen duels met opgeslagen metingen uit testbouw 21. Strafschoppenseries vallen buiten goals en xG. Na het seizoen blijft één wedstrijdfilm bewaard, met voorrang voor knock-outduels. Je eigen wedstrijdrapporten blijven behouden.</small>';
 }
 return widget23(render,q);
}

function reportUI21(m,teams){
 let report;
 try{report=m.analysis21||(m.packed23?modCoreMatchStats.unpackReport23(m.packed23):modCoreMatchStats.report21(m))}
 catch{return '<p>Het detailverslag is beschadigd. De opgeslagen teamcijfers staan hieronder.</p>'}
 if(report?.version23&&report.extra23.every(Boolean))return report23(m,teams,report);
 if(!report&&m.summary23)return '<p>Seizoensarchief · alleen teamtotalen beschikbaar.</p>';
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
 const current=report.xgFrom11!=null;
 const mixed=current&&actions.some(a=>a[0]<report.xgFrom11&&(a[7]||a[9]>=0));
 const definition=current?'Bij elke proef telt elk doelpunt voor de ploeg aan zet mee, ook via de tegenstander. Een kaats die bij veel variaties lukt, levert meer xG op dan een toevallige afwijking.'+(mixed?' Zetten vóór beurt '+report.xgFrom11+' behouden de eerdere berekening.':''):'De kansen in dit verslag zijn opgeslagen met de eerdere berekening.';
 const note=indirect.length?'<div class="xgVia11">'+indirect.map(a=>
  '<div class="s'+a[1]+'"><span>'+Math.floor(a[4])+'′ · '+who(a[1],a[2])+'</span><b>'+single10(a[7])+' xG</b></div>').join('')+
  '<small>Bij deze eerder gespeelde zetten kreeg de schutter de xG en de tegenstander een eigen doelpunt.</small></div>':'';
 const legend=teams.map((n,s)=>'<span>'+dot21(s)+esc(n)+'</span>').join('');
 const groups=[0,1].map(s=>rows.filter(r=>r.s===s));
 const totals=groups.map((r,s)=>{
  const stat=k=>r.reduce((n,x)=>n+(x.v[k]||0),0),shots=stat('fires');
  const finishes=goals.filter(a=>a[1]===s&&converted(a));
  return [stat('saves21'),stat('cuts21'),stat('created21'),value21(stat('xa21')),stat('big21'),shots?Math.round(stat('target21')/shots*100)+'%':'–',shots?Math.round(finishes.filter(a=>a[8]&1).length/shots*100)+'%':'–',dec21(finishes.length-stat('xg21')/1000),goals.filter(a=>own(a)&&a[9]===s).length,goals.filter(a=>own(a)&&a[9]!==s).length,stat('exposed21'),stat('error21'),stat('bankGoals21'),stat('counters21'),stat('positive21'),stat('negative21'),report.skips[s],report.subs[s]];
 });
 const labels=['Blokken bij doel','Onderscheppingen','Kansen gemaakt','xA','Grote kansen','Op doel','Conversie','Goals min xG','Eigen goals voor','Eigen goals tegen','Teruggelegd in gevaar','Daarna kans tegen','Goals via band','Counters','Geslaagde acties','Mislukte acties','Beurt gepast','Wissels'];
 if(indirect.length){
  // Separate finishing from team goals on the side's own turns. An own
  // goal on an opponent's turn is never paired with this team's xG.
  labels.splice(8,0,'Met eigen goals voor');
  totals.forEach((v,s)=>{
   const scored=goals.filter(a=>a[1]===s&&won11(a)).length;
   const estimated=actions.reduce((sum,a)=>sum+(a[1]===s?a[7]:0),0);
   v.splice(8,0,dec21(scored-estimated/1000));
  });
 }
 const metrics='<table class="match-stats"><tbody>'+labels.map((k,i)=>'<tr><td>'+totals[0][i]+'</td><th>'+k+'</th><td>'+totals[1][i]+'</td></tr>').join('')+'</tbody></table>';
 const upper=Math.max(1000,...[0,1].map(s=>actions.reduce((v,a)=>v+(a[1]===s?a[7]:0),0)));
 const span11=Math.max(90,Math.ceil(duration)),timeX11=minutes=>32+274*minutes/span11;
 const graph='<svg class="a21graph" viewBox="-2 0 322 126" role="img" aria-label="Opgetelde verwachte doelpunten per team">'+
 [0,.5,1].map(f=>'<text x="0" y="'+(106-94*f)+'">'+value21(upper*f)+'</text><path d="M32 '+(102-94*f)+'H306" stroke="#7999b24d"/>').join('')+
 [0,45,90,105,120].filter(n=>n<=span11).map(n=>'<text text-anchor="middle" x="'+timeX11(n)+'" y="121">'+n+'′</text>').join('')+
 [0,1].map(s=>{let val=0;return '<path class="s'+s+'" fill="none" stroke="currentColor" stroke-width="2.6" d="M32 102'+actions.filter(a=>a[1]===s&&a[7]).map(a=>'H'+timeX11(a[4])+' V'+(102-94*(val+=a[7])/upper)).join('')+'H'+timeX11(Math.max(duration,actions.at(-1)?.[4]||0))+'"/>'}).join('')+'</svg>';
 const pitch='<svg class="a21field" viewBox="-32 -32 904 544" role="img" aria-label="Bal aan het begin van de kans"><path d="M0 0H840V480H0ZM420 0V480M0 90H125V390H0M840 90H715V390H840" stroke="#8ac1ae" stroke-width="3" fill="none"/><circle cx="420" cy="240" r="80" stroke="#8ac1ae" stroke-width="3" fill="none"/>'+actions.filter(shot).map(a=>'<circle class="s'+a[1]+'" cx="'+a[5]+'" cy="'+a[6]+'" r="'+(8+Math.sqrt(a[7])*.57)+'" fill="currentColor" fill-opacity="0.75" stroke="'+(won11(a)?'white':'#05251d')+'" stroke-width="'+(won11(a)?6:3)+'"><title>'+who(a[1],a[2])+' · '+single10(a[7])+' xG</title></circle>').join('')+'</svg>';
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
  return '<li tabindex="-1" data-action10="'+n+'">'+dot21(s)+'<div><b>'+Math.floor(min)+'′ · '+who(s,i)+'</b><small>'+outcome+' · '+detail.join(' · ')+'</small></div><strong>'+single10(xg)+'</strong></li>';
 }).join('');
 const profile=r=>{
  const v=r.v;
  return '<details class="a21row"><summary><span>'+esc(r.name)+'<small>'+(r.start?'Basis':'Ingevallen')+' · '+(r.grade==null&&r.minutes===30?'&lt;30':minuteText21(r.minutes))+' min'+(r.grade==null?' · geen beoordeling':'')+(r.hurt?' · blessure':'')+'</small></span><b>'+(r.grade==null?'–':dec21(r.grade/10,1))+'</b></summary>'+
  '<div class="a21metrics">'+[['Goals',v.goals],['Assists',v.assists21],['Eigen goals',v.ownGoals],...(v.pushed22?[['Waarvan geduwd',v.pushed22]]:[]),['xG',value21(v.xg21)],['xA',value21(v.xa21)],['Op doel',(v.target21||0)+' / '+(v.fires||0)],['Lijn gedekt',v.screen21],['Blokken',v.blocks],['Blokken bij doel',v.saves21],['Onderschept',v.cuts21],['Fouten',v.error21],['Via band',v.bank],['Gecreëerd',v.created21],['Geslaagd',v.positive21],['Mislukt',v.negative21],['Counters',v.counters21],['Fit bij start',(r.startFit12??v.fitStart21)==null?'–':(r.startFit12??v.fitStart21)+'%'],[m.phase&&m.phase!=='done'?'Nu fit':'Fit bij einde',r.fit+'%'],['Inspanning',dec21(r.load||0,1)],...(r.contacts12==null?[]:[['Contacten',r.contacts12]])].map(([k,x])=>'<span>'+k+'<b>'+(x||0)+'</b></span>').join('')+'</div>'+zones21(r.zones||[])+'</details>';
 };
 const map=groups.map((r,s)=>'<div>'+legendPart(s)+zones21(r.flatMap(x=>x.zones||[]))+'</div>').join('');
 function legendPart(s){return '<b>'+dot21(s)+esc(teams[s])+'</b>'}
 const top=rows.find(x=>x.motm);
 return '<section class="a21report">'+(top?'<div class="hero20"><small>Speler van de wedstrijd</small><h3>'+esc(top.name)+' · '+dec21(top.grade/10,1)+'</h3>'+legendPart(top.s)+' · '+minuteText21(top.minutes)+' min</div>':'')+
 '<h3>Analyse</h3><div class="a21legend">'+legend+'</div>'+
 '<details><summary>Schotkaart en xG-verloop</summary>'+note+pitch+'<small>Thuis speelt naar rechts. De stip geeft aan waar de bal lag. Groter betekent meer xG. Een witte rand markeert een benutte kans. De tijdlijn toont wanneer de zet begon en wie hem speelde.</small>'+graph+highlights+'<h4>Alle kansen en doelpunten</h4><ol class="a21list">'+timeline+'</ol></details>'+
 '<details><summary>Verdediging en aanval</summary>'+metrics+'<h3>Veldbezetting</h3><div class="heatrow20">'+map+'</div><small>Posities bij de start van iedere zet. Het lichte vak is per kaart de meest bezochte plek.</small></details>'+
 groups.map((r,s)=>'<details><summary>'+legendPart(s)+' · cijfers</summary>'+r.map(profile).join('')+'</details>').join('')+
 (m.injuries21?.length||m.passLog21?.length?'<details><summary>Blessures en gepaste beurten</summary>'+(m.injuries21||[]).map(x=>'<p>'+esc(x.time)+' · '+esc(x.text)+'</p>').join('')+(m.passLog21||[]).map(x=>'<p>'+esc(x.at)+' · '+esc(teams[x.s])+' past</p>').join('')+'</details>':'')+
 '<details><summary>Hoe meten we dit?</summary><p>Inspanning telt het verbruik aan fitheidspunten door acties en botsingen, vóór herstel in pauzes. Bij een blessure kan de fitheid extra dalen. Contacten tellen de botsingen waarbij de schijf een duw kreeg.</p><p>xG is de som van de kansen. Bij 0,30 xG leveren ongeveer drie van de tien vergelijkbare zetten een doelpunt op. Het spel test vóór de zet twaalf tot zestien variaties in richting en kracht. '+definition+' De echte afloop verandert de schatting niet. Ook bij 0,00 xG kan een zeldzame kaats binnenvallen. Aftrappen en strafschoppen tellen niet mee. Een grote kans begint bij 0,40 xG.</p>'+credit42+'<p>Conversie is het aandeel doelpogingen dat een doelpunt van de eigen ploeg opleverde. Goals min xG vergelijkt die afwerking met de kanswaarde.'+(indirect.length?' De regel eronder telt ook eerder geregistreerde eigen doelpunten van de tegenstander tijdens jouw zetten mee.':'')+'</p><p>Lijn gedekt telt hoe vaak een schijf bij de start van een gevaarlijke beurt in de rechte lijn van bal naar doelcentrum staat. Dit oude verslag telt een blok dicht bij de doellijn, een onderschepping een contact met een inkomende bal buiten de directe schotlijn. Een counter is een poging direct na die van de tegenpartij. Een zet zonder doelpoging die de bal meer dan 12% van het veld terugbrengt tot in het eigen derde vak telt als gevaarlijk. Bij een poging direct daarna noteren we een fout.</p><p>Een schot op doel of een andere zet met balcontact en meer dan 12% terreinwinst telt positief. Naast, eigen doel en gevaarlijk terugleggen tellen negatief. Andere acties blijven neutraal. De beoordeling weegt ook afwerking, combinaties en verdedigende ingrepen mee. Belasting meet verbruikte fitheidspunten vóór herstel.</p></details></section>';
}

function matchDetail(match,teams){
 const goals=match.goals||[],periods=match.periods||[],score=match.score||match.sc;
 const clubs=match.teams||[byId[match.h],byId[match.a]];
 const colors=clubs.map((t,s)=>t&&typeof document!=='undefined'?supporterColor(t,s):s?'#ffa36e':'#8de6bd');
 const badge=s=>'<div>'+crest(clubs[s])+'<b>'+esc(teams[s])+'</b></div>';
 const hero=match.teams?'<div class="ssl-result">'+badge(0)+'<strong>'+score.join(' – ')+'</strong>'+badge(1)+'</div>':'';
 let line=[0,0];
 const log=goals.length?'<ol class="ssl-goals">'+goals.map(g=>{
  line[g.side]++;
  return '<li class="side'+g.side+'"><time>'+esc(g.time)+'</time><span>'+esc(g.player||teams[g.side])+(g.own?' (e.d.)':'')+'</span><b>'+line.join('–')+'</b></li>';
 }).join('')+'</ol>':'';
 const performance=match.performance||(match.teams&&match.playerEvents?match.playerEvents.map((side,s)=>Object.entries(side).map(([i,v])=>({name:match.teams[s].roster[i].name,...v}))):null);
 const players=performance?performance.map((events,s)=>{
  const rows=events.map(v=>{
   return '<tr><th scope="row">'+esc(v.name)+'</th><td>'+v.turns+'</td><td>'+v.direct+'</td><td>'+(v.turns?Math.round(v.power/v.turns)+'%':'–')+'</td><td>'+v.goals+(v.ownGoals?' ('+v.ownGoals+' e.d.)':'')+'</td></tr>';
  }).join('');
  return rows?'<details><summary>'+esc(teams[s])+' · spelers</summary><table class="ssl-individual"><thead><tr><th>Speler</th><th>Zet</th><th>Bal</th><th>Kracht</th><th>Goal</th></tr></thead><tbody>'+rows+'</tbody></table><small>Bal telt de eigen zetten waarop de gekozen speler zelf de bal raakte. Kracht is de gemiddelde inzet per zet.</small></details>':'';
 }).join(''):'';
 const timeline=match.changes?.length?'<details><summary>Wissels en rustplan</summary>'+match.changes.map(c=>'<p><b>'+esc(c.time)+' · '+esc(teams[c.side])+'</b><small>'+esc(c.free?'Rust · '+c.reason:c.reason)+'</small>'+esc(c.into.length?c.out.join(', ')+' → '+c.into.join(', '):'Posities aangepast')+'</p>').join('')+'</details>':'';
 let previous=null;
 const parts=periods.slice();
 if(match.stats&&['aim','rolling'].includes(match.phase)&&!parts.some(h=>h.half===match.half))parts.push({half:match.half,score:match.score,stats:match.stats});
 const halves=parts.map(h=>{
  const delta=h.stats.map((row,i)=>row.map((v,k)=>v-(previous?.stats[i][k]||0)));
  const sc=h.score.map((n,s)=>n-(previous?.score[s]||0));
  previous=h;
  const label=['Eerste helft','Tweede helft','Eerste verlenging','Tweede verlenging'][h.half-1];
  return '<details><summary>'+label+' · '+sc.join('–')+'</summary>'+statsTable(delta,teams)+'</details>';
 }).join('');
 const x=match.expected;
 const chance=x?'<div class="ssl-x">'+x.map(r=>'<strong>'+(r[1]/1000).toFixed(2).replace('.',',')+'</strong>').join('<span>xG<small>Kanskwaliteit</small></span>')+'</div>':'';
 return '<section class="ssl-report" style="--home:'+colors[0]+';--away:'+colors[1]+'">'+hero+(match.quick13&&!match.expected?'<p class="note20">Oud wedstrijdverslag · geen xG-analyse beschikbaar</p>':'')+chance+reportUI21(match,teams)+(log?'<details><summary>Scoreverloop · '+modUiShared.quantity(goals.length,'goal')+'</summary>'+log+'</details>':'')+shootoutReport(match.kicks||match.series?.attempts,teams)+'<details><summary>Wedstrijdtabel en periodes</summary>'+statsTable(match.stats,teams)+halves+players+timeline+'</details></section>';
}

if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-xg10]');if(!button)return;
 const item=button.closest('details')?.querySelector('[data-action10="'+Number(button.dataset.xg10)+'"]');
 if(!item)return;
 item.focus({preventScroll:true});item.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
return {goalHelp42,players23,archive23,matchDetail,shootoutReport,statsTable,careerRows21,compName21};
})();
