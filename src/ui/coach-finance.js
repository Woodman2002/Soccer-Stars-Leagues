// ui/coach-finance.js
const modUiCoachFinance=(()=>{
const {btn,esc,crest,toast}=modUiShared;
const {dateLabel}=modWorldCareer;
const {cash}=modUiShared;
const q=modWorldDeals,finance=modWorldCoachFinance;
const row=(text,value,hint='',tone='')=>'<div class="item15"><span>'+esc(text)+(hint?'<small>'+esc(hint)+'</small>':'')+'</span><strong'+(tone?' class="'+tone+'"':'')+'>'+esc(value)+'</strong></div>';
const desc=text=>'<p class="muted">'+esc(text)+'</p>';
const panel=(title,body)=>'<section class="panel cf34"><h2>'+esc(title)+'</h2>'+body+'</section>';
const resultTone=amount=>amount>0?'gain34':amount<0?'loss34':'';
const resultLine=(text,amount,hint)=>row(text,cash(amount),hint,resultTone(amount));
const change=amount=>'<b class="'+resultTone(amount)+'">'+(amount>0?'+':'')+cash(amount)+'</b>';
const stat=(key,amount)=>'<div><small>'+esc(key)+'</small>'+change(amount)+'</div>';
function settlements(w){
 if(!w.private21?.settlementDue34)return [];
 return Object.values(w.teams).flatMap(t=>(t.unpaid22||[]).flatMap(bill=>bill.user&&bill.settlement34&&!finance.expired(w,bill.settlement34)?[{t,bill,s:bill.settlement34}]:[]));
}
const token=(t,b,s)=>[t.id,b.year,b.day,b.amount,s.offer].join('/');
function settlementCard(w,{t,bill,s}){
 const expiry='S'+s.dueYear+' · '+dateLabel({year:s.dueYear},s.dueDay);
 const action=(key,label)=>'<button data-act="cf34-'+key+'" data-quote="'+esc(token(t,bill,s))+'">'+esc(label)+'</button>';
 const proposal=Math.round((bill.amount+s.offer)*500);
 return '<article class="cf34 cfExit34"><div class="privateHead10"><span>AFKOOPSOM</span><strong>t/m '+esc(expiry)+'</strong></div>'+
  '<h3>'+esc(t.name)+'</h3>'+row('Contractueel recht',cash(bill.amount),'Nog te ontvangen')+
  row('Schikkingsvoorstel',cash(s.offer),'Je levert '+cash(bill.amount-s.offer)+' in')+
  desc('Het bestuur vraagt om een korting. Een akkoord helpt de club en kan de relatie verbeteren. De club betaalt zodra de kas dat toelaat.')+
  (s.counter?row('Jouw laatste vraag',cash(s.counter),s.reply):'')+
  (bill.amount-s.offer>.001?'<label>Eigen voorstel in euro’s<input type="number" step="1" min="'+(Math.round(s.offer*1000)+1)+'" max="'+(Math.round(bill.amount*1000)-1)+'" inputmode="numeric" value="'+proposal+'"></label><div class="actions">'+action('counter','Tegenvoorstel doen')+'</div>':'')+
  '<details><summary>Lagere vergoeding aanvaarden</summary>'+
  desc('Na bevestiging vervangt '+cash(s.offer)+' je oorspronkelijke recht op '+cash(bill.amount)+'.')+
  action('accept','Schikking van '+cash(s.offer)+' bevestigen')+'</details><div class="actions">'+action('reject','Weigeren en volledig bedrag opeisen')+'</div>'+
  desc('Ook zonder antwoord behoud je de volledige vordering.')+'</article>';
}
function act(w,button){
 const record=settlements(w).find(({t,bill,s})=>button.dataset.quote===token(t,bill,s));
 if(!record){toast('Dit voorstel is niet meer geldig.');return}
 const {t,bill,s}=record,key=button.dataset.act.slice(5);
 const amount=key==='counter'?Number(button.closest('.cfExit34')?.querySelector('input')?.value)/1000:s.offer;
 if(!finance.decide(w,t,bill,key,amount)){toast('Kies een heel eurobedrag tussen het voorstel en de vergoeding.');return}
 toast(key==='counter'?s.reply:key==='accept'?'Schikking vastgelegd.':'De oorspronkelijke vergoeding blijft gelden.');
}
function money(w){
 const a=w.private21,c=a.contract,next=a.next;
 const claims=(w.estates22||[]).flatMap(e=>(e.creditors11||[]).filter(x=>x.user&&x.amount>x.paid).map(x=>row(e.name,cash(x.amount-x.paid),x.text+' · bij de curator')));
 const estate=claims.length?'<div class="payCard10"><h3>Onzekere vorderingen</h3>'+claims.join('')+desc('Bij faillissement hangt betaling af van wat de curator nog ontvangt. Dit bedrag zit niet in je saldo of vermogen.')+'</div>':'';
 const future=next?'<details class="salaryGuide10 cf34"><summary>Ondertekend voor S'+next.start+' · '+esc(w.teams[next.club].name)+'</summary>'+
  row('Vast loon over de hele looptijd',cash(finance.remaining(w,next)),cash(next.pay)+' per seizoen t/m S'+next.until)+
  row('Tekengeld',cash(next.sign),'Verschuldigd op de ingangsdatum')+
  desc('Dit zijn toekomstige bedragen. Ze tellen pas mee voor je saldo zodra je betaald bent.')+'</details>':'';
 let terms='';
 if(c){
  const until=next||a.resign?Math.min(c.until,w.year):c.until;
  const goal=modWorldBoard.currentGoal45(w,w.teams[c.club])?.label;
  const rewards=[[goal||'Primair bestuursdoel',c.bonus],['Promotie naar een hogere divisie',c.promote],['In dezelfde divisie blijven',c.stay34],['Kampioen van de divisie',c.title],['Nationale beker winnen',c.cup34],['Europees ticket behalen',c.europe]].filter(x=>x[1]>0);
  terms='<details class="salaryGuide10 cf34"><summary>Toekomstig loon en mogelijke premies</summary>'+
   row('Resterend vast loon',cash(finance.remaining(w,{...c,until})),'Lopend contract bij huidig loon tot en met S'+until)+
   desc('Zolang je in dienst bent. Een loonswijziging, nieuwe aanstelling of eerder vertrek kan dit bedrag veranderen.')+
   (rewards.length?'<h3>Premies per seizoen bij '+esc(w.teams[c.club].name)+'</h3>'+rewards.map(([label,amount])=>row(label,cash(amount))).join('')+
    desc('De club betaalt alle behaalde premies samen bij de jaarafsluiting na het licentiebesluit. Bij eerder vertrek vervallen ze. Handhaving en kampioenschap gelden voor divisies 1 t/m 4.'):desc('Geen prestatiepremies afgesproken.'))+'</details>';
 }
 return settlements(w).map(x=>settlementCard(w,x)).join('')+estate+terms+future;
}
function shares(w){
 const z=w.owner21,hold=q.netOwner21(w),pnl=q.equityResult21(w,hold);
 const stakes=Object.keys(z?.portfolio||{}).map(id=>{
  const t=w.teams[id],h=q.stake22(w,t),v=q.ownerValue21(w,t),buyer=finance.investors(w,t,v);
  const recent=z.book.filter(x=>x.id===id);
  const bought=recent.reduce((n,x)=>n+Math.max(0,-x.amount),0);
  const terms=!buyer.unlocked?'Verkoop kan een vol seizoen na je laatste aankoop.':!buyer.max?'Geen uitvoerbaar bod.':buyer.name+' wil maximaal '+buyer.max+'% kopen voor '+cash(buyer.per)+' per procentpunt.';
  return panel(t.name,'<div class="cfHolding34">'+crest(t)+'<div><small>'+esc(t.country)+' · '+h.pct+'% in bezit</small><b>'+cash(h.value)+' geschat</b></div></div>'+
   row('Totale inleg',cash(bought),'Resterende kostprijs '+cash(h.basis))+
   '<div class="privateSplit10">'+stat('Ongerealiseerd',h.unrealised)+stat('Gerealiseerd',h.realised)+'</div>'+
   row('Bod voor '+(buyer.max||h.pct)+'%',buyer.max?cash(buyer.per*buyer.max):'Geen bod',terms)+
   '<details><summary>Transacties en dividend</summary>'+recent.map(x=>row(x.what,cash(x.amount),'S'+x.year+' · '+dateLabel(x,x.day))).join('')+'</details>'+
   '<div class="actions">'+btn('own21:show:'+id,'Bekijk belang en biedingen','primary')+'</div>');
 }).join('');
 const offers=Object.values(w.teams).filter(t=>!t.pending22&&!t.insolvent22&&t.owner20!=='Ledenvereniging'&&!z?.portfolio?.[t.id]).flatMap(t=>{
  const v=q.ownerValue21(w,t);
  if(!v.max)return [];
  return [{id:t.id,name:t.name,country:t.country,ask:q.sharePrice49(v,t.board20,1,v.held)}];
 }).sort((a,b)=>a.ask-b.ask).slice(0,5);
 const cashNow=w.private21.cash;
 return panel('Mijn investeringen','<div class="private10"><div class="privateHead10"><span>GESCHATTE WAARDE</span><strong>Seizoen '+w.year+'</strong></div><b>'+cash(hold.value)+'</b><small>Op de bank · '+cash(cashNow)+'</small>'+
  '<div class="privateSplit10">'+stat('Gerealiseerd',pnl.realised)+stat('Ongerealiseerd',pnl.unrealised)+'</div></div>'+
  row('Resterende kostprijs',cash(pnl.basis))+row('Dividend ontvangen',cash(hold.dividends))+resultLine('Totaal resultaat',hold.result,'Inclusief dividend en afgeschreven belangen')+
  desc('Een waardestijging komt pas op je rekening bij verkoop. Bij faillissement kun je je hele inleg verliezen.')+
  '<div class="actions">'+btn('go15:Eigendom:Aandelen','Aandelenmarkt','primary')+btn('go15:Eigendom:Boekingen','Alle boekingen')+btn('go15:Trainer:Vermogen','Privérekening')+'</div>')+
  stakes+panel('Kleine belangen',desc('De laagste vraagprijzen voor 1% in een andere club. De verkoper ontvangt je geld. Het geeft je geen trainersbaan of toegang tot de clubkas.')+
   (offers.map(o=>btn('own21:show:'+o.id,'<span>'+esc(o.name)+'<small>'+esc(o.country)+' · '+(o.ask<=cashNow?'Binnen je saldo':'Nog '+cash(o.ask-cashNow)+' nodig')+'</small></span><strong>'+cash(o.ask)+'</strong>','item15')).join('')||desc('Geen nieuwe belangen beschikbaar.')));
}
function render(w,tab){return tab==='shares'?shares(w):money(w)}
return {render,act,settlements,resultLine};
})();
