// The scout's order, his returned observation and a public shortlist are
// independent. Reading a dossier never books a journey or copies the player.
const scoutSort49={score:'Advies',r:'Rating',talent:'Piek',age:'Leeftijd',worth:'Marktwaarde',price:'Transfersom',weekly:'Weekloon',contract:'Contractduur',n:'Informatie',name:'Naam',...attributes};
// Older careers have neither optional field. Ignore malformed references
// and never allow a filter to become a club-visit command on import.
function filters49(t){
 const raw=t.find49?.filters;
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
 const keys=['text','aim29','region','place49','minage','age','rating','maxrating','potential','contract','value','price','wage','budget','min','profile','role','nat','country','div','status','interest','trait',...Object.keys(attributes).map(k=>'min_'+k)];
 if(Object.hasOwn(attributes,raw.attr))keys.push('attr');
 return Object.fromEntries(keys.filter(k=>typeof raw[k]==='string'&&raw[k]).map(k=>[k,raw[k]]));
}
function queued49(t){
 return Array.isArray(t.waitScout49)?t.waitScout49.filter(x=>typeof x?.id==='string'&&typeof x.rival==='string'&&!!x.id!==!!x.rival):[];
}
function sortFind49(found,sort){
 const key=Object.hasOwn(scoutSort49,sort?.key)?sort.key:'score',up=!!sort?.up;
 const value=x=>key==='age'||key==='contract'||key==='name'?x.p[key]:Object.hasOwn(attributes,key)?x.g[key]:x[key];
 const compare=(a,b)=>typeof a==='string'?a.localeCompare(b,'nl'):a-b;
 found.sort((a,b)=>(value(a)==null)-(value(b)==null)||(up?1:-1)*compare(value(a),value(b))||a.p.name.localeCompare(b.p.name,'nl')||a.p.id.localeCompare(b.p.id));
 if(found.length<2)return '';
 return '<details class="sortMenu49"><summary aria-label="Sortering aanpassen">'+ico('sort')+'<span>'+esc(scoutSort49[key])+'</span><span aria-hidden="true">'+(up?'↑':'↓')+'</span></summary><div class="orderScout49">'+label('Sorteer op','<select id="sortScout49">'+options(Object.entries(scoutSort49),key)+'</select>')+
  label('Volgorde','<select id="direction49">'+options([['down','Aflopend'],['up','Oplopend']],up?'up':'down')+'</select>')+btn('orderScout49','Sorteer','primary')+'</div></details>';
}
// A search can also start from the sort, page and assignment controls.
// Read the visible form once, including edits made with Filters closed.
async function applySearch49(sort){
 const form=$('.searchHub49');
 if(!form)return {changed:false};
 const fields=[...form.querySelectorAll('[data-find20]')];
 const picks=Object.fromEntries(fields.map(e=>[e.dataset.find20,e.dataset.euros&&e.value?String(readEuros49(e)):e.value.trim()]));
 let bad=fields.find(e=>!e.checkValidity());
 let message='Vul een heel getal van 0 of hoger in.';
 if(!bad){
  for(const [low,high] of [['minage','age'],['rating','maxrating']]){
   if(picks[high]&&+picks[low]>+picks[high]){
    bad=fields.find(e=>e.dataset.find20===high);
    message=high==='age'?'De maximumleeftijd ligt onder de minimumleeftijd.':'De hoogste rating ligt onder de laagste rating.';
    break;
   }
  }
 }
 if(bad){
  const details=bad.closest('details');
  if(details)details.open=true;
  bad.focus();toast(message);return null;
 }
 return {changed:await rememberFind49(picks,sort)};
}
async function rememberFind49(a,sort=me().find49){
 const t=me();
 if(w.unemployed20||!modWorldDeals.controls42(w,t)||w.custom)return;
 const filters=Object.fromEntries(Object.entries(a).filter(([,v])=>v!==''));
 const old=t.find49,previous=old?.filters||{};
 if(old?.key===sort?.key&&!!old?.up===!!sort?.up&&
   Object.keys(previous).length===Object.keys(filters).length&&Object.keys(filters).every(k=>filters[k]===previous[k]))return false;
 if(Object.keys(filters).length||sort?.key)t.find49={filters,key:sort?.key,up:sort?.up};
 else delete t.find49;
 try{await saveWorld(w)}catch(e){if(old)t.find49=old;else delete t.find49;throw e}
 scout20=filters;return true;
}
// A rejected save must not silently charge the trip or remove a
// reservation from a later emergency export.
async function saveStudy49(change){
 const t=me();
 talent29.orders42(w);
 const scout=w.scout,news=w.news.slice();
 const before={cash:t.cash,flows:t.flows&&{...t.flows},waitScout49:t.waitScout49,scouts42:t.scouts42?.slice()};
 try{
  if(!change())return false;
  await saveWorld(w);
  return true;
 }catch(error){
  if(scout===undefined)delete w.scout;
  else w.scout=scout;
  w.news=news;
  for(const [key,value] of Object.entries(before)){
   if(value===undefined)delete t[key];
   else t[key]=value;
  }
  throw error;
 }
}
function sample49(played,minutes){
 return Number.isFinite(played)&&Number.isFinite(minutes)?quantity(played,'clubduel')+' · '+modCoreMatchStats.minuteText21(minutes)+' min':'Niet bijgehouden';
}
// A report keeps the two intervals that were actually shown. An older
// save without one of them cannot support a before/after comparison.
function datedRating49(row){
 const range=x=>Array.isArray(x)&&x.length===2&&x.every(k=>Number.isInteger(k)&&k>=1&&k<=99)&&x[0]<=x[1]?x.join('–'):'';
 return {before:range(row?.first49),after:range(row?.range49)}
}
function readingChange49(row){
 const {before,after}=datedRating49(row);
 if(!before||!after)return '';
 return '<div class="judgment49"><span>Vooraf <b>'+before+'</b></span><i aria-hidden="true">→</i><span>Na scouting <b>'+after+'</b></span></div>'
}
function observation49(p){
 const rows=[];
 for(const report of w.reports15||[]){
  if(report.club!==w.club)continue;
  const r=report.rows.find(row=>row.id===p.id);
  if(r)rows.push({report,r});
 }
 const tracked=talent29.tracking(w,p),survey=modWorldMarket.survey21(w,p);
 const active=talent29.orders42(w).find(o=>o.target20===p.id);
 const visible=modWorldMarket.scouting20(w,p);
 const employer=id=>id==='free'?'Vrij':name(id);
 const stamp=x=>'S'+x.year+' · '+dateLabel(x,x.day);
 const source=x=>x.rival49?'Clubbezoek':x.focused21?'Persoonlijk gevolgd':'Zoekgebied';
 const headline=active?'Scout onderweg tot '+dateLabel(w,active.due):survey.latest?source(survey.latest)+' · '+stamp(survey.latest):
  survey.gain>tracked.gain?'Oud onderzoek · geen bewaard rapport':tracked.gain?'Gevolgd op je verlanglijst':rows.length?'Oud rapport telt niet meer mee':'Eerste indruk';
 const share=(n,count)=>count?statRow29('Gespeeld bij inzetbaarheid',n+'% · '+quantity(count,'duel')):'';
 const history=rows.map(({report:x,r})=>{
  const seen=Array.isArray(r.seen49)?r.seen49:null;
  return '<section><b>'+esc(source(x)+' · '+stamp(x))+'</b>'+
   (x.sent49!=null?statRow29('Scout vertrokken op',dateLabel(x,x.sent49)):'')+
   (x.price29!=null?statRow29('Opdracht totaal',cash(x.price29)):'')+
   statRow29('Toen bij',employer(r.owner))+
   statRow29('Informatie toen',r.basis29!=null?r.basis29+'%':'Onbekend')+
   statRow29('Geschatte rating',datedRating49(r).after||(r.rating==null?'Onbekend':'Rond '+r.rating))+
   (datedRating49(r).before?statRow29('Rating vóór de opdracht',datedRating49(r).before):'')+
   (r.outlook29?statRow29('Mogelijke piek',r.outlook29.join('–')):'')+
   (seen?Object.values(attributes).map((label,i)=>statRow29(label+' · schatting',seen[i])).join('')+
    statRow29('Clubervaring',sample49(seen[4],seen[5]))+share(seen[8],seen[9])+
    statRow29('Geblesseerd',seen[6]?'Ja':'Nee')+
    statRow29('Contract',seen[7]?quantity(seen[7],'seizoen','seizoenen'):'Geen profcontract'):quiet('Verdere details zijn toen niet bewaard.'))+'</section>';
 }).join('');
 const ratings=modWorldDeals.evidence24(p);
 const fresh=rows[0]?.report.year===w.year&&!active;
 const change=fresh?readingChange49(rows[0]?.r):'';
 const first=!active&&!history&&survey.gain===tracked.gain;
 const info=Math.round(visible)+'% informatie';
 return '<div class="scoutSource49"><b>'+esc(headline)+'</b><span>'+(first?'Geen rapport':info)+'</span></div>'+change+
  '<details class="fold29 observed49"><summary>'+(history?'Rapport en eerdere schattingen':'Waarop is dit gebaseerd?')+'</summary>'+
  (first?statRow29('Bekend bij je staf',info)+quiet('Voor een bod heb je geen scoutrapport nodig.'):'')+
  quiet(modUiTransferTerms.knowledgeBasis49(me(),visible))+
  quiet('Het echte niveau kan buiten de marge liggen. De scout schat de piek en de huidige rating apart.')+
  statRow29('Clubervaring nu',sample49(p.life20?.gp||0,p.life20?.min||0))+
  share(Math.round(100*modWorldDeals.rate17(p)),p.mood17?.recent?.length)+
  statRow29('Recente beoordelingen',ratings.n||'Nog geen')+
  (tracked.first?statRow29('Op verlanglijst sinds',stamp(tracked.first)):'')+
  quiet('De clubervaring telt alle geregistreerde duels en minuten. Het speelaandeel gaat over de laatste tien duels waarin hij inzetbaar was, of minder als hij pas begonnen is. Alleen volgen kost niets.')+
  (history?quiet('De schatting bovenaan is actueel. Een oud rapport verliest elk seizoen 18 informatiepunten. Alleen het best geïnformeerde rapport weegt mee.')+history:'')+'</details>';
}
function scoutLine49(p,label='Laat scouten'){
 const running=talent29.orders42(w).find(o=>o.target20===p.id);
 const waiting=queued49(me()).some(a=>a.id===p.id);
 if(running)return jump('Scout','Rapporten','Scout onderweg · '+dateLabel(w,running.due),'tiny');
 if(waiting)return jump('Scout','Rapporten','In wachtrij','tiny');
 if(modWorldMarket.survey21(w,p).full)return jump('Scout','Rapporten','Alle rapporten','tiny');
 return w.finished||w.unemployed20?'':btn('observe20:'+esc(p.id),label,'tiny');
}
// An unpaid planning list. Recheck the current employer, term, return date
// and funding when the manager chooses an assignment. A paid order always
// has an explicit approval, even after a staff or employer change.
function waitingScout49(t){
 const waiting=queued49(t);
 if(!waiting.length)return '';
 const open=talent29.orders42(w).length<talent29.capacity42(t);
 return '<div class="waiting49"><h3>Wachtrij · '+waiting.length+'</h3>'+
  quiet('Je betaalt pas bij bevestiging. Er start niets automatisch.'+(open?' Er is plaats voor een nieuwe opdracht.':''))+
  waiting.map(({id,rival},i)=>{
   const target=rival?(Object.hasOwn(w.teams,rival)&&w.teams[rival]):comparisonSource29(id).p;
   return '<div><b>'+esc((i+1)+' · '+(target?.name||'Niet meer beschikbaar'))+'</b><div class="actions">'+
    (target?btn('reviewScout49:'+i,'Opdracht bekijken','tiny'):'')+
    (i?btn('firstScout49:'+i,'Vooraan zetten','tiny'):'')+btn('dropScout49:'+i,'Verwijderen','tiny')+'</div></div>';
  }).join('')+'</div>';
}
async function manageScout49(k,v){
 const t=me(),active=queued49(t),list=active.slice(),ref=list[+v];
 if(!modWorldDeals.controls42(w,t)||w.unemployed20||w.custom)return true;
 if(k==='queueScout49'){
  if(!draft29||!$('#quote29')||draft29.club!==t.id)return true;
  const {id,rival}=draft29;
  if(!id&&!rival||active.some(x=>x.id===id&&x.rival===rival))return true;
  list.push({id,rival});
 }else if(!ref)return true;
 else if(k==='reviewScout49')return assignment29(ref.id,ref.rival);
 else if(k==='firstScout49')list.unshift(...list.splice(+v,1));
 else list.splice(+v,1);
 if(list.length)t.waitScout49=list;
 else delete t.waitScout49;
 try{await saveWorld(w)}catch(e){if(active.length)t.waitScout49=active;else delete t.waitScout49;throw e}
 if(k==='queueScout49'){
  draft29=null;$('#sheet').close();goDetail347('Scout','Rapporten');
  toast('In de wachtrij gezet. Er is niets betaald.');
 }else render();
 return true;
}
