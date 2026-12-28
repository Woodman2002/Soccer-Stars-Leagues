// ui/shared.js
const modUiShared=(()=>{
const {clubs}=modDataClubs;
const {nations,byCode,flagUrl}=modDataNations;
const {nationalSpec}=modWorldInternational;
const specs=[...clubs,...nations.map(nationalSpec)];
const byId=Object.fromEntries(specs.map(t=>[t.id,t]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The ledger stores thousands of euros. Only the view formats them.
const euros=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
const cash=n=>euros.format(n*1000||0).replace(/,00$/,'');
// Two significant digits for estimates in the interface only. Signed amounts use cash().
const estimateCash=n=>'≈ '+cash(Number((n||0).toPrecision(2)));
// Abbreviate comparisons only. Forms, confirmation and signed terms keep
// the exact euro value. The sign and unit stay with the number on mobile.
const millions=new Intl.NumberFormat('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
function shortCash(n){
 if(!Number.isFinite(n))return '–';
 if(Math.abs(n)<1000)return cash(n);
 return (n<0?'−':'')+'€\u00a0'+millions.format(Math.abs(n)/1000).replace(/,00$/,'')+'\u00a0mln';
}
const shortEstimate=n=>Math.abs(n)<1000?estimateCash(n):'≈ '+shortCash(n);
const amount42=new Intl.NumberFormat('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const amountText42=n=>amount42.format(n*1000).replace(/,00$/,'');
function readAmount42(text,step=1){
 const s=text.trim().replace(/^€\s*/,'');
 // Never strip a misplaced dot or round an invalid amount into an offer.
 if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0{1,2})?$/.test(s))return NaN;
 const n=Number(s.split(',')[0].replaceAll('.',''));
 return n<=1e12&&n%step===0?n/1000:NaN;
}
const crest=(t,cls='crest')=>t?'<img class="'+cls+'" src="'+esc(typeof t.logo==='string'&&/^data:image\/svg\+xml(?:,|;)/i.test(t.logo)?t.logo:byId[t.id]?.logo||'')+'" alt="">':'';
const flag=c=>byCode[c]?'<img class="flag" alt="'+esc(byCode[c].n)+'" src="'+esc(flagUrl(c))+'">':'';
const $=s=>document.querySelector(s);
const btn=(id,label,cls='')=>'<button data-act="'+id+'" class="'+cls+'">'+label+'</button>';
function options(items,value){return items.map(([id,n])=>'<option value="'+esc(id)+'" '+(id===value?'selected':'')+'>'+esc(n)+'</option>').join('')}
function teamSelect(id,val,national=true){
 const set=national?specs:clubs,groups=Map.groupBy?Map.groupBy(set,t=>t.nat?'Landen':t.country):set.reduce((m,t)=>{const k=t.nat?'Landen':t.country;if(!m.has(k))m.set(k,[]);m.get(k).push(t);return m},new Map());
 return '<select id="'+id+'">'+Array.from(groups,([country,a])=>'<optgroup label="'+esc(country)+'">'+options(a.map(t=>[t.id,t.name+' · '+t.rating]),val)+'</optgroup>').join('')+'</select>';
}
// Keep native number controls for the existing negotiation handlers and
// their validation. Show the formatted value whenever the field is at rest.
function showEuros42(box){
 for(const el of box.querySelectorAll('input[type="number"]:is(#amount,#weekly17,#sign28,[data-price42],[data-bonus34],#revised,#listask,#askprice)')){
  let cell=el.closest('.amountInput42');
  if(!cell){
   cell=document.createElement('span');cell.className='amountInput42';
   el.before(cell);
   const preview=document.createElement('span');
   preview.setAttribute('aria-hidden','true');
   cell.append(el,preview);
   for(const event of ['input','change','blur'])el.addEventListener(event,()=>paint());
  }
  function paint(){
   const value=el.valueAsNumber,ok=Number.isFinite(value)&&el.validity.valid;
   cell.classList.toggle('hasPrice42',ok);
   cell.lastElementChild.textContent=ok?cash(value/1000):'';
  }
  paint();
 }
}
function modal(title,html){
 const d=$('#sheet');if(d.querySelector('#toast'))document.body.append($('#toast'));d.innerHTML='<header><h2>'+esc(title)+'</h2><button class="close" aria-label="Sluiten" data-act="close">×</button></header><div class="sheetbody">'+html+'</div>';showEuros42(d);if(!d.open)d.showModal();d.scrollTop=0;
}
if(typeof document!=='undefined')document.addEventListener('close',e=>{if(e.target.id==='sheet'&&e.target.querySelector('#toast'))document.body.append($('#toast'))},true);
function toast(msg){const el=$('#toast');const sheet=$('#sheet');const root=sheet.open?sheet:document.body;if(el.parentElement!==root)root.append(el);el.textContent=msg;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3200)}
// Counts are used in both HTML and plain text. Unknown totals stay unknown.
function quantity(n,one,many=one+'s'){
 return (Number.isFinite(n)?n.toLocaleString('nl-NL'):'–')+' '+(n===1?one:many);
}
const metric=(n,v)=>'<div class="metric"><small>'+esc(n)+'</small><b>'+esc(v)+'</b></div>';
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];

// Single, measured chances are stored in thousandths. Both extremes are rounded.
const shotChance=n=>n<5?'<0,01':n>=995?'>0,99':(n/1000).toFixed(2).replace('.',',');
return {estimateCash,shortCash,shortEstimate,shotChance,$,btn,byId,cash,showEuros42,amountText42,readAmount42,crest,esc,flag,metric,modal,newSeed,quantity,options,specs,teamSelect,toast};
})();
