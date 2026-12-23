// ui/market-filters.js
const modUiMarketFilters=(()=>{
const {attributes}=modCorePlayers;
const {esc}=modUiShared;
function minimaForm(filters){
 return '<fieldset class="market-minima"><legend>Minimale schatting per eigenschap</legend>'+Object.entries(attributes).map(([k,label])=>
 '<label>'+esc(label)+'<input inputmode="numeric" id="min-'+k+'" type="number" min="1" max="99" placeholder="Alle" value="'+esc(filters[k]||'')+'"></label>').join('')+'</fieldset>';
}
function readMinima(panel){
 return Object.fromEntries(Object.keys(attributes).map(k=>[k,Math.max(0,Math.min(99,Math.ceil(Number(panel.querySelector('#min-'+k)?.value)||0)))]));
}
function matchesMinima(player,filters,w){
 return Object.entries(filters).every(([key,v])=>!v||(w?modWorldMarket.guess20(w,player,key)[2]:player[key])>=v);
}
function watchedPlayers(w){
 const watched=new Set((w.watchlist||[]).map(row=>row.id));
 if(!watched.size)return [];
 const found=[];
 for(const t of Object.values(w.teams))for(const p of t.roster)if(watched.has(p.id))found.push({owner:t.id,p});
 for(const p of w.free)if(watched.has(p.id))found.push({owner:'free',p});
 return found;
}

const {contractQuote,feeEstimate}=modWorldDeals;
const {loanTerms}=modWorldLoans;
const {wage}=modCorePlayers;
const {btn}=modUiShared;
const priorities=[['creator','Precisie','aim'],['shooter','Kracht','power'],['anchor','Anker','mass'],['talent','Talent','potential']];
function quickNeeds(selected){
 return '<div class="needs" role="group" aria-label="Voorrang bij zoeken">'+priorities.map(([key,title])=>
  '<button aria-pressed="'+(key===selected)+'" data-act="prioritise:'+key+'">'+title+'</button>').join('')+'</div>';
}
function candidateStat(p,need){
 const key=priorities.find(([id])=>need===id)?.[2]||Object.keys(attributes).sort((a,b)=>p[b]-p[a])[0];
 return (key==='potential'?'Potentieel':attributes[key])+' '+p[key];
}
// In the rental view both the listed price and the user's limits refer to
// the deal shown on opening the profile (loan with full wage contribution).
function marketQuote(w,owner,p,rental){
 const report=modWorldRecruitment.report9(w,w.teams[w.club],p);
 if(modWorldMarket.agreement14(w,p))return rental?null:{fee:modCorePlayers.value(report),cost:modCorePlayers.value(report),weekly:modCorePlayers.scale11(modWorldMarket.guess20(w,p,'rating')[2]),tag:'Overstap vastgelegd',safe:false};
 if(rental){
  const terms=loanTerms(w,owner,p.id)||loanTerms(w,owner,p.id,1,false);
  if(!terms)return null;
  const consent=modWorldLoans.loanPermit11(w,w.teams[w.club],p,terms);
  return {fee:terms.fee,cost:terms.fee,weekly:wage(p),safe:consent.ok,tag:consent.ok?(terms.option?'Met koopoptie':'Zonder koopoptie'):'Buiten kaders'};
 }
 const t=w.teams[w.club],seller=w.teams[owner],contract=modWorldDeals.proposal(w,t,p,seller,3),fee=feeEstimate(report,owner);
 const allowed=modWorldMarket.permitBid11(w,t,fee,contract.fee,contract.weekly).ok&&modWorldDeals.withinOwner21(t,fee,contract.weekly,w);
 const lock=modWorldPrices.closed17(w,seller,p),tag=!allowed?'Buiten kaders':lock?(seller&&modWorldDeals.sellerOpen11(w,seller,p)?'Zoekt vervanger':'Club weigert'):!contract.willing?'Geen akkoord':p.mood17?.state===3?'Wil weg':contract.settled?'Zit goed':contract.blocked?'Weinig minuten':'';
 return {fee,cost:fee+contract.fee,weekly:contract.weekly,tag,safe:allowed&&!lock&&contract.willing&&modWorldFinance.sustainableSigning(w,t,{...p,week17:contract.weekly},fee+contract.fee+modWorldDeals.due20(w,t),0,modWorldMarket.deferred14(w,owner)?164:w.day,undefined,contract)};
}
function activeFilters(country,need,fee,pay,stats){
 const list=[country,fee!==''?'Tot € '+(fee*1000).toLocaleString('nl-NL'):'',pay!==''?'Loon tot € '+(pay*1000).toLocaleString('nl-NL'):'',...Object.entries(stats).filter(([,n])=>n).map(([k,n])=>attributes[k]+' ≥ '+n)].filter(Boolean);
 if(!list.length&&!need)return '';
 return '<div class="filter-labels"><small>'+esc([need?'Voorkeur voor '+priorities.find(([id])=>id===need)[1].toLowerCase():'',...list].filter(Boolean).join(' · '))+'</small>'+btn('clearfilters','Wis','tiny')+'</div>';
}

const {options}=modUiShared;
const {nations}=modDataNations;
const {overall,value}=modCorePlayers;
const numeric={minAge:'Leeftijd vanaf',maxAge:'Leeftijd t/m',rating:'Rating vanaf',potential:'Potentieel vanaf',price:'Max. waarde (€)',contract:'Contract t/m (jaar)'};
function detailedFilters(w,f){
 const select=(key,label,items)=>'<label>'+label+'<select data-market="'+key+'">'+options([['','Alle'],...items],f[key]||'')+'</select></label>';
 const clubs=Object.values(w.teams).filter(t=>t.id!==w.club).sort((a,b)=>a.name.localeCompare(b.name)).map(t=>[t.id,t.name]);
 return '<div class="ssl-filter">'+select('nat','Nationaliteit',nations.map(n=>[n.c,n.n]).sort((a,b)=>a[1].localeCompare(b[1])))+
 select('division','Competitieniveau',[0,1,2,3,4].map(d=>[String(d),d===4?'Wachtkamer':'Divisie '+(d+1)]))+
 select('club','Club',clubs)+select('state','Status',[['ready','Beschikbaar'],['hurt','Geblesseerd'],['last','Aflopend contract'],['bid','Lopend bod'],['bench','Reserve'],['starter','Basisplaats']])+
 Object.entries(numeric).map(([k,label])=>'<label>'+label+'<input type="number" min="0" inputmode="numeric" placeholder="Alle" data-market="'+k+'" value="'+esc(k==='price'&&f[k]!=null?Math.round(f[k]*1000):f[k]||'')+'"></label>').join('')+'</div>';
}
function readDetail(root){
 return Object.fromEntries([...root.querySelectorAll('[data-market]')].filter(e=>e.value!=='').map(e=>[e.dataset.market,e.dataset.market==='price'?Number(e.value)/1000:e.value]));
}
function matchesDetail(w,p,owner,f){
 const t=w.teams[owner],i=t?.roster.indexOf(p);
 if(f.club&&f.club!==owner||f.nat&&p.nat!==f.nat||f.division!=null&&f.division!==String(t?.division))return false;
 if(f.minAge&&p.age<+f.minAge||f.maxAge&&p.age>+f.maxAge||f.rating&&modWorldMarket.guess20(w,p,"rating")[2]<+f.rating||f.potential&&modWorldMarket.guess20(w,p,"potential")[2]<+f.potential||f.price!=null&&value(modWorldRecruitment.report9(w,w.teams[w.club],p))>+f.price||f.contract&&p.contract>+f.contract)return false;
 return !f.state||({ready:!(p.injuredUntil>w.day||p.suspended20>w.day)&&!modWorldInternationalDuty.awayOnDuty(w,p),hurt:p.injuredUntil>w.day,last:p.contract===1,bid:w.offers.some(o=>o.id===p.id),bench:i>=5,starter:i>=0&&i<5})[f.state];
}
function followNote(w,owner,p){
 const last=w.watchlist?.find(q=>q.id===p.id);
 if(!last)return '';
 const rating=modUiTransferTerms.grade20(w,p,'rating'),tr=talent29.tracking(w,p);
 return '<small>★ Gevolgd'+(tr.first?' sinds S'+tr.first.year+' · '+modWorldCareer.dateLabel(tr.first,tr.first.day)+' · '+modCoreMatchStats.minuteText21(tr.minutes)+' min gezien':'')+' · rating '+rating+(last.owner!==owner?' · nieuwe club':'')+'</small>';
}

return {activeFilters,candidateStat,detailedFilters,followNote,marketQuote,matchesDetail,matchesMinima,minimaForm,quickNeeds,readDetail,readMinima,watchedPlayers};
})();
