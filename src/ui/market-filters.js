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
 for(const t of [...Object.values(w.teams),...modWorldAbroad.schools42(w)])for(const p of t.roster)if(!p.young42&&watched.has(p.id))found.push({owner:t.id,p});
 for(const p of w.free)if(watched.has(p.id))found.push({owner:'free',p});
 return found;
}

const {contractQuote}=modWorldDeals;
const {loanTerms}=modWorldLoans;
const {wage}=modCorePlayers;
const {btn}=modUiShared;
const priorities=[['creator','Regisseur','aim','Vooral precisie'],['shooter','Afmaker','power','Kracht en precisie'],['anchor','Anker','mass','Massa en conditie'],['talent','Talent','potential','Leeftijd en groei']];
function quickNeeds(selected){
 return '<div class="staffNeeds49"><span id="needTitle49">Voorrang in het stafadvies</span>'+
  '<div class="needs" id="marketneed" role="group" aria-labelledby="needTitle49">'+priorities.map(([key,title,,detail])=>
  '<button type="button" aria-pressed="'+(key===selected)+'" data-act="prioritise:'+key+'"><b>'+title+'</b><small>'+detail+'</small></button>').join('')+'</div>'+
  '<small>Kies wie bovenaan komt. Stel bij Kwaliteit je minimumeisen in.</small></div>';
}
function candidateStat(p,need){
 const key=priorities.find(([id])=>need===id)?.[2]||Object.keys(attributes).sort((a,b)=>p[b]-p[a])[0];
 return (key==='potential'?'Potentieel':attributes[key])+' '+p[key];
}
// In the rental view both the listed price and the user's limits refer to
// the deal shown on opening the profile (loan with full wage contribution).
function marketQuote(w,owner,p,rental,withOption=true){
 const external=modWorldAbroad.employer42(w,owner);
 // An unavailable purchase has no editable draft. A scout's opinion of
 // the player's ability never substitutes for a wage or asking price.
 if(p.loan||modWorldMarket.agreement14(w,p))return rental?null:{
  fee:null,cost:null,weekly:null,tag:p.loan?'Verhuurd':'Overstap vastgelegd',safe:false};
 if(external&&rental){
  const q=modWorldAbroad.quote42(w,external,p,w.teams[w.club],true);
  if(q.reason)return null;
  if(!q.listed){
   if(!modWorldRecruitment.known42(w,w.teams[w.club],p,external))return null;
   return {fee:null,cost:null,weekly:null,tag:'Zonder koopoptie'};
  }
  const allowed=modWorldMarket.permitBid11(w,w.teams[w.club],q.ask,0,wage(p));
  return {fee:q.ask,cost:q.ask,weekly:wage(p),safe:allowed.ok,tag:allowed.ok?'Zonder koopoptie':allowed.reason};
 }
 if(rental){
  const seller=w.teams[owner],buyer=w.teams[w.club],L=modWorldLoans;
  if(!seller||seller===buyer||seller.withdrawn22===w.year||!L.canLend29(w,seller,p)||
     L.pendingLoan44(w,seller,p)||modWorldDeals.linked21(w,owner,buyer.id))return null;
  if(!modWorldDeals.listedLoan49(w,seller,p)){
   if(!modWorldRecruitment.known42(w,buyer,p,seller))return null;
   // A direct enquiry may still be declined. Do not silently run it
   // just to fill a list, rank by price or satisfy a budget filter.
   return {fee:null,cost:null,weekly:null,tag:p.contract===1?'Alleen korte huur':''};
  }
  const terms=withOption&&p.contract>1&&loanTerms(w,owner,p.id)||loanTerms(w,owner,p.id,1,false);
  if(!terms)return null;
  const consent=modWorldLoans.loanPermit11(w,w.teams[w.club],p,terms);
  const tag=terms.end42?'Korte huur tot '+modWorldCareer.dateLabel(w,terms.end42):terms.option?'Met koopoptie':'Zonder koopoptie';
  return {fee:terms.fee,cost:terms.fee,weekly:wage(p),safe:consent.ok,tag:consent.ok?tag:consent.reason};
 }
 // Apply the budget to the exact editable offer prepared by the staff.
 // A filter must not resolve the private negotiation for every player.
 const report=modWorldRecruitment.report9(w,w.teams[w.club],p);
 const t=w.teams[w.club],seller=external||w.teams[owner],contract=contractQuote(report,3);
 const published=seller?modWorldPrices.publicAsk42(w,seller,p):undefined;
 const worth=value(report),fee=seller?published??worth:0;
 const check=modWorldMarket.permitBid11(w,t,fee,contract.fee,contract.weekly);
 const allowed=check.ok&&modWorldDeals.withinOwner21(t,fee,contract.weekly,w);
 const tag=!allowed?check.reason||'Stafvoorstel boven het bestuursbudget':p.mood17?.state===3?'Wil weg':!modWorldRecruitment.known42(w,t,p,seller)?'Nog niet gevolgd':external?'Internationaal':'';
 return {fee,worth,published,signing:contract.fee,cost:fee+contract.fee,weekly:contract.weekly,tag,safe:allowed};

}
function activeFilters(country,need,fee,pay,stats){
 const list=[country,fee!==''?'Tot '+modUiShared.cash(+fee):'',pay!==''?'Loon tot '+modUiShared.cash(+pay):'',...Object.entries(stats).filter(([,n])=>n).map(([k,n])=>attributes[k]+' ≥ '+n)].filter(Boolean);
 if(!list.length&&!need)return '';
 return '<div class="filter-labels"><small>'+esc([need?'Voorkeur voor '+priorities.find(([id])=>id===need)[1].toLowerCase():'',...list].filter(Boolean).join(' · '))+'</small>'+btn('clearfilters','Wis','tiny')+'</div>';
}

const {options}=modUiShared;
const {nations}=modDataNations;
const {overall,value}=modCorePlayers;
const numeric={minAge:'Leeftijd vanaf',maxAge:'Leeftijd t/m',rating:'Rating vanaf',potential:'Potentieel vanaf',price:'Max. marktwaarde (€)',contract:'Contract t/m (jaar)'};
function detailedFilters(w,f){
 const select=(key,label,items)=>'<label>'+label+'<select data-market="'+key+'">'+options([['','Alle'],...items],f[key]||'')+'</select></label>';
 const clubs=[...Object.values(w.teams),...modWorldAbroad.schools42(w)].filter(t=>t.id!==w.club).sort((a,b)=>a.name.localeCompare(b.name)).map(t=>[t.id,t.name]);
 return '<div class="ssl-filter">'+select('nat','Nationaliteit',nations.map(n=>[n.c,n.n]).sort((a,b)=>a[1].localeCompare(b[1])))+
 select('division','Competitieniveau',[0,1,2,3,4].map(d=>[String(d),d===4?'Wachtkamer':'Divisie '+(d+1)]))+
 select('club','Club',clubs)+select('state','Status',[['ready','Beschikbaar'],['hurt','Geblesseerd'],['loan','Verhuurd'],['signed','Onder contract'],['free','Zonder contract'],['last','Aflopend contract'],['bid','Lopend bod'],['bench','Geschatte reserve'],['starter','Geschatte basis']])+
 Object.entries(numeric).map(([k,label])=>'<label>'+label+'<input '+(k==='price'?'type="text" data-euros="1"':'type="number" min="0"')+' inputmode="numeric" placeholder="Alle" data-market="'+k+'" value="'+esc(k==='price'&&f[k]!=null?Math.round(f[k]*1000):f[k]||'')+'"></label>').join('')+'</div>';
}
function readDetail(root){
 return Object.fromEntries([...root.querySelectorAll('[data-market]')].filter(e=>e.value!=='').map(e=>[e.dataset.market,e.dataset.market==='price'?modUiShared.readEuros49(e)/1000:e.value]));
}
function matchesDetail(w,p,owner,f){
 const t=w.teams[owner]||modWorldAbroad.employer42(w,owner);
 if(f.club&&f.club!==owner||f.nat&&p.nat!==f.nat||f.division!=null&&f.division!==String(t?.division))return false;
 if(f.minAge&&p.age<+f.minAge||f.maxAge&&p.age>+f.maxAge||f.rating&&modWorldMarket.guess20(w,p,"rating")[2]<+f.rating||f.potential&&modWorldMarket.guess20(w,p,"potential")[2]<+f.potential||f.price!=null&&value(modWorldRecruitment.report9(w,w.teams[w.club],p))>+f.price||f.contract&&p.contract>+f.contract)return false;
 if(f.state==='bench'||f.state==='starter'){
  // A new arrival is appended to the roster. Rank professional players
  // by the same reported rating displayed in this search, not by storage
  // order, actual hidden skills or another employer's private promises.
  if(!t||p.young42||!t.roster.includes(p))return false;
  const level=modWorldMarket.guess20(w,p,'rating')[2];
  let ahead=0;
  for(const x of t.roster){
   if(x===p||x.young42)continue;
   const other=modWorldMarket.guess20(w,x,'rating')[2];
   if(other>level||other===level&&x.id.localeCompare(p.id)<0)ahead++;
   if(ahead===5)break;
  }
  return (ahead<5)===(f.state==='starter');
 }
 return !f.state||({ready:!(p.injuredUntil>w.day||p.suspended20>w.day)&&!modWorldInternationalDuty.awayOnDuty(w,p),hurt:p.injuredUntil>w.day,loan:!!p.loan,signed:!!t&&!p.loan,free:owner==='free',last:!!t&&p.contract===1&&!p.loan&&!p.young42&&p.coverSlot==null,bid:w.preBids42?.some(o=>o.id===p.id&&o.to===w.club&&o.year===w.year)||w.offers.some(o=>o.id===p.id)||w.crossBids42?.some(o=>o.id===p.id&&o.to===w.club)})[f.state];
}
function followNote(w,owner,p){
 const last=w.watchlist?.find(q=>q.id===p.id);
 if(!last)return '';
 const rating=modUiTransferTerms.grade20(w,p,'rating'),tr=talent29.tracking(w,p);
 return '<small>★ Gevolgd'+(tr.first?' sinds S'+tr.first.year+' · '+modWorldCareer.dateLabel(tr.first,tr.first.day)+' · '+modCoreMatchStats.minuteText21(tr.minutes)+' min gezien':'')+' · rating '+rating+(last.owner!==owner?' · nieuwe club':'')+'</small>';
}

return {activeFilters,candidateStat,detailedFilters,followNote,marketQuote,matchesDetail,matchesMinima,minimaForm,quickNeeds,readDetail,readMinima,watchedPlayers};
})();
