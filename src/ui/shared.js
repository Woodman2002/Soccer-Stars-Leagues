// ui/shared.js
const modUiShared=(()=>{
const {clubs}=modDataClubs;
const {nations,byCode,flagUrl}=modDataNations;
const {nationalSpec}=modWorldInternational;
const specs=[...clubs,...nations.map(nationalSpec)];
const byId=Object.fromEntries([...specs,...modDataClubs.former].map(t=>[t.id,t]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// A colour belongs to the displayed 0–99 rating. Never classify a hidden
// player using his true ability underneath a public scouting interval.
function rating346(value){
 const n=typeof value==='number'?value:typeof value==='string'&&/^\d{1,2}(?:[.,]\d+)?$/.test(value.trim())?Number(value.trim().replace(',','.')):NaN;
 const band=!(n>=0&&n<=99)?'unknown':n>=83?'mint':n>=73?'green':n>=65?'gold':n>=55?'orange':'coral';
 return 'ssl-rating346 ssl-'+band+'346';
}
const {cash,euroValue}=modWorldFinance;
// Exact booked amounts stay in one readable unit even at large text sizes.
function cashSum49(n,change=false){
 const label=change===true?changeCash49(n):cash(n);
 return '<span class="cashSum49" style="--digits49:'+label.length+'"><span>'+esc(label)+'</span></span>';
}
// Keep the sign attached to the same amount, with the same rounding
// threshold as the ordinary cash formatter, also for legacy cents.
const changeCash49=n=>(Number.isFinite(n)&&euroValue(n)>0?'+':'')+cash(n);
// A short label must denote exactly the same booked amount. Only
// use millions when the original amount survives that conversion.
const millions=new Intl.NumberFormat('nl-NL',{maximumFractionDigits:2});
function shortCash(n){
 if(!Number.isFinite(n))return '–';
 const euros=euroValue(n);
 if(Math.abs(euros)<1000000||euros%10000!==0)return cash(n);
 return (euros<0?'−':'')+'€\u00a0'+millions.format(Math.abs(euros)/1000000)+'\u00a0mln';
}
// A forecast is identified by its heading. Display its complete result
// so it can be checked against the individual items in the same budget.
const estimateCash=cash,shortEstimate=shortCash;
const amount42=new Intl.NumberFormat('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
const amountText42=n=>amount42.format(euroValue(n)).replace(/,00$/,'');
function wholeEuros49(text,step=1){
 const s=text.trim().replace(/^€\s*/,'');
 // Never strip a misplaced dot or round an invalid amount into an offer.
 if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0{1,2})?$/.test(s))return NaN;
 const n=Number(s.split(',')[0].replaceAll('.',''));
 return n<=1e12&&n%step===0?n:NaN;
}
const readAmount42=(text,step=1)=>wholeEuros49(text,step)/1000;
// Parse integer euros once, before converting to the game's thousands.
// Empty optional fields are handled by the caller, never as a zero bid.
function readEuros49(input){
 const n=wholeEuros49(input.value,Number(input.dataset.euros||1));
 return n>=Number(input.dataset.min||0)?n:NaN;
}
const groups49=new Intl.NumberFormat('nl-NL');
const composing49=new WeakMap();
function groupInput49(el,before){
 const text=el.value,end=el.selectionStart;
 // Never replace a composing string. Some keyboards commit it again
 // if a live quote has already reformatted the field during composition.
 if(text===''||composing49.has(el)||text.includes(',')&&!before?.paste)return;
 let digits=text;
 // Only remove separators belonging to the previous, valid string.
 // A pasted dot, sign or decimal must pass the ordinary Dutch parser.
 if(before&&before.grouped&&text.startsWith(before.left)&&text.endsWith(before.right)&&
    before.left.length+before.right.length<=text.length&&
    /^\d*$/.test(text.slice(before.left.length,text.length-before.right.length))){
  digits=text.replaceAll('.','');
 }
 const n=wholeEuros49(digits);
 if(!Number.isFinite(n))return;
 const next=groups49.format(n);
 if(next===text)return;
 // Count digits to the right, so a period appearing or disappearing
 // anywhere in the prefix cannot move the caret past an adjacent digit.
 const right=text.split(',')[0].slice(end).replace(/\D/g,'').length;
 let pos=next.length;
 for(let i=0;i<right&&pos>0;)if(next[--pos]!=='.')i++;
 if(next[pos-1]==='.'&&text[end-1]!=='.')pos--;
 el.value=next;
 el.setSelectionRange(pos,pos);
}
function revealEuros49(){
 const el=document.activeElement;
 if(!el?.matches('input[data-euros]'))return;
 const view=window.visualViewport,sheet=el.closest('dialog');
 const top=Math.max(view?.offsetTop||0,sheet?.querySelector(':scope > header')?.getBoundingClientRect().bottom||0);
 const bottom=Math.min(view?view.offsetTop+view.height:innerHeight,sheet?.getBoundingClientRect().bottom??innerHeight);
 const rect=el.getBoundingClientRect();
 if(rect.top>=top&&rect.bottom<=bottom)return;
 el.scrollIntoView({block:'center',behavior:'instant'});
 // On mobile the keyboard can shrink only the visual viewport.
 const now=el.getBoundingClientRect();
 if(sheet&&(now.bottom>bottom||now.top<top))sheet.scrollTop+=(now.top+now.bottom-top-bottom)/2;
}
if(typeof window!=='undefined')
 (window.visualViewport||window).addEventListener('resize',()=>requestAnimationFrame(revealEuros49));
function bindEuros49(el,paint){
 let before;
 el.autocomplete='off';
 el.spellcheck=false;
 el.addEventListener('focus',()=>requestAnimationFrame(revealEuros49));
 const capture=(a,b)=>({left:el.value.slice(0,a),right:el.value.slice(b),grouped:/^\d{1,3}(?:\.\d{3})+$/.test(el.value)});
 el.addEventListener('compositionstart',()=>composing49.set(el,capture(el.selectionStart,el.selectionEnd)));
 el.addEventListener('compositionend',()=>{
  const start=composing49.get(el),raw=el.value;
  composing49.delete(el);
  groupInput49(el,start);
  if(el.value!==raw)el.dispatchEvent(new Event('input',{bubbles:true}));
 });
 el.addEventListener('beforeinput',event=>{
  before=null;
  if(event.isComposing)return;
  const text=el.value;
  let a=el.selectionStart,b=el.selectionEnd;
  const grouped=capture(a,b).grouped;
  if(a===b&&grouped){
   // A separator is not a digit. Delete it and its neighbouring digit
   // in a single native edit so Backspace/Delete cannot get stuck.
   if(event.inputType==='deleteContentBackward'){
    if(text[a-1]==='.')el.setSelectionRange(a-=2,b);
    else a=Math.max(0,a-1);
   }else if(event.inputType==='deleteContentForward'){
    if(text[b]==='.')el.setSelectionRange(a,b+=2);
    else b++;
   }
  }
  before={...capture(a,b),paste:event.inputType==='insertFromPaste'||event.inputType==='insertFromDrop'};
 });
 el.addEventListener('input',event=>{
  if(!event.isComposing)groupInput49(el,before);
  before=null;
  paint();
 },true);
}
// Retry bundled crests only. Never fetch a new URL from a career file.
// A broken object can outlive a network interruption, including in the
// off-screen texture cache. Stop timers on success or removal.
const pendingCrests=new WeakSet();
function retryCrest(im,stillNeeded=()=>im.isConnected,alreadyFailed=false){
 if(pendingCrests.has(im))return;
 pendingCrests.add(im);
 let timer,attempt=0;
 function stop(){
  clearTimeout(timer);
  im.removeEventListener('error',failed);im.removeEventListener('load',stop);
  window.removeEventListener('online',retry);
  pendingCrests.delete(im);
 }
 function retry(){
  clearTimeout(timer);
  if(!stillNeeded()||im.naturalWidth)return stop();
  im.src=im.getAttribute('src');
 }
 function failed(){
  clearTimeout(timer);
  if(attempt>=4)return stop();
  window.addEventListener('online',retry);
  timer=setTimeout(retry,500*4**attempt++);
 }
 im.addEventListener('error',failed);im.addEventListener('load',stop);
 if(alreadyFailed)failed();
}
// Once the timed retries have run out, only an actual network event
// should try the still-visible emblems again. Detached DOM and canvas
// images must not be kept alive by permanent per-image listeners.
function reconnectCrest49(im,needed){
 if(!im.complete||im.naturalWidth||pendingCrests.has(im))return;
 const path=im.getAttribute('src');
 if(!/^\.\/(logos|flags)\//.test(path))return;
 retryCrest(im,needed);
 im.src=path;
}
globalThis.window?.addEventListener?.('online',()=>{
 for(const im of document.querySelectorAll('img[data-crest]'))reconnectCrest49(im);
});
if(typeof document!=='undefined')document.addEventListener('error',e=>{
 const im=e.target;
 if(im.matches?.('img[data-crest]')&&im.dataset.mark&&!im.alt){
  im.alt=im.dataset.mark;
  im.addEventListener('load',()=>{im.alt=''}, {once:true});
 }
 if(im.matches?.('img[data-crest]')&&/^\.\/(logos|flags)\//.test(im.getAttribute('src')))
  retryCrest(im,()=>im.isConnected,true);
},true);
// The same crest is used in the editor, the club directory and by the canvas.
function emblem22(f,kit=''){
 const primary=/^#[0-9a-f]{6}$/i.test(f.colour)?f.colour:'#136d62',accent=/^#[0-9a-f]{6}$/i.test(f.trim)?f.trim:'#ffdc95';
 const shirt=kit==='uit'&&/^#[0-9a-f]{6}$/i.test(f.away)?f.away:primary;
 const ink=kit==='uit'&&/^#[0-9a-f]{6}$/i.test(f.awayTrim42)?f.awayTrim42:kit==='uit'?primary:accent;
 const design=kit==='uit'&&f.awayPattern42?f.awayPattern42:f.pattern;
 const shape=kit?'M25 10Q40 26 55 10L64 13 79 32 67 43 61 36 61 74H19V36L13 43 1 32 16 13Z':
  f.shape==='Rond'?'M40 3a37 37 0 1 0 .01 0Z':f.shape==='Ruit'?'M40 2L76 40 40 78 4 40Z':'M8 8Q40 4 72 8V36Q70 63 40 77Q10 63 8 36Z';
 const icon=({Ster:'M40 30L45 40 57 41 48 49 50 61 40 55 30 61 32 49 23 41 35 40Z',Ruit:'M40 29L54 46 40 63 26 46Z',Bal:'M40 31A15 15 0 1 0 40.1 31ZM40 38L49 44 45 53H35L31 44Z',Kroon:'M23 36L33 44 40 31 47 44 57 36 52 55H28ZM29 58H51V61H29Z'})[f.mark]||'M22 48L52 28 58 39 28 60Z';
 const pattern=({Banen:'M16 0V80M40 0V80M64 0V80',Dwars:'M0 26H80M0 54H80',Diagonaal:'M0 76L80 4',Helften:'M20 0V80'})[design]||'';
 const letters=Array.from(String(f.short||'FC').replace(/[^\p{L}0-9]/gu,'').toUpperCase()).slice(0,5).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80"><defs><clipPath id="b"><path d="'+shape+'"/></clipPath></defs><path fill="'+shirt+'" d="'+shape+'" stroke="#f8ffff" stroke-width="3"/><g clip-path="url(#b)"><path d="'+pattern+'" stroke="'+ink+'" stroke-width="'+(design==='Helften'?40:12)+'" opacity="'+(kit?.85:.32)+'"/><path d="'+shape+'" fill="none" stroke="'+ink+'" stroke-width="6"/>'+
 (kit?'<circle cx="50" cy="27" r="5" fill="'+primary+'" stroke="'+accent+'" stroke-width="2"/>':'<g transform="'+(f.shape==='Ruit'?'translate(9 11) scale(.77)':'translate(0 0)')+'"><rect x="14" y="13" width="52" height="16" rx="4" fill="'+primary+'"/><text x="40" y="26" text-anchor="middle" fill="'+accent+'" font-family="sans-serif" font-weight="900" font-size="'+(letters.length>4?11:14)+'">'+letters+'</text><path d="'+icon+'" fill-rule="evenodd" stroke="'+primary+'" stroke-width="1" fill="'+accent+'"/></g>')+'</g></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
// The founder's chosen abbreviation travels with the club. For older
// teams derive it from their name, independent of the current ranking.
function short49(t){
 const saved=t.founded21?.short||t.short||t.abbr;
 if(saved)return String(saved);
 const name=String(t.name||'').trim();
 const initials=name.match(/[\p{Lu}0-9]/gu)||[];
 const chars=initials.length>1?initials:name.match(/[\p{L}0-9]/gu)||[];
 return chars.slice(0,3).join('').toUpperCase()||'FC';
}
const crest=(t,cls='crest')=>t?'<img class="'+cls+'" src="'+esc(typeof t.logo==='string'&&/^data:image\/svg\+xml(?:,|;)/i.test(t.logo)?t.logo:byId[t.id]?.logo||'')+'" data-crest data-mark="'+esc(short49(t))+'" alt="">':'';
const flag=c=>byCode[c]?'<img class="flag" alt="'+esc(byCode[c].n)+'" src="'+esc(flagUrl(c))+'">':'';
const $=s=>document.querySelector(s);
const btn=(id,label,cls='')=>'<button data-act="'+id+'" class="'+cls+'">'+label+'</button>';
function options(items,value){return items.map(([id,n])=>'<option value="'+esc(id)+'" '+(id===value?'selected':'')+'>'+esc(n)+'</option>').join('')}
// Sort presentation copies only. Never change the seed order in a world or draw.
const byStrength49=(a,b)=>a.division-b.division||b.rating-a.rating;
function teamSelect(id,val,national=true){
 const set=national?specs:clubs,groups=Map.groupBy?Map.groupBy(set,t=>t.nat?'Landen':t.country):set.reduce((m,t)=>{const k=t.nat?'Landen':t.country;if(!m.has(k))m.set(k,[]);m.get(k).push(t);return m},new Map());
 for(const [,rows] of groups)if(!rows[0].nat)rows.sort(byStrength49);
 return '<select id="'+id+'">'+Array.from(groups,([country,a])=>'<optgroup label="'+esc(country)+'">'+options(a.map(t=>[t.id,t.name+' · '+t.rating]),val)+'</optgroup>').join('')+'</select>';
}
const euroFields49=new WeakMap();
function showEuros42(box,selector='input[data-euros]'){
 for(const el of box.querySelectorAll(selector)){
  const update=euroFields49.get(el);
  if(update){update();continue}
  const editable=el.dataset.euros!=null;
  let cell;
  if(!el.closest('.euros42')){
   cell=document.createElement('span');cell.className='amountInput42';
   el.before(cell);
   const preview=document.createElement('span');
   preview.setAttribute('aria-hidden','true');
   cell.append(el,preview);
  }
  function paint(){
   const value=editable?readEuros49(el):el.valueAsNumber;
   if(editable){
    const invalid=el.value!==''&&!Number.isFinite(value);
    el.setCustomValidity(invalid?'Controleer het bedrag en de toegestane stappen.':'');
    el.setAttribute('aria-invalid',String(invalid||el.validity.valueMissing));
   }
   if(!cell)return;
   const ok=Number.isFinite(value)&&el.validity.valid;
   cell.classList.toggle('hasPrice42',ok);
   cell.lastElementChild.textContent=ok?cash(value/1000):'';
  }
  if(editable)bindEuros49(el,paint);
  else el.addEventListener('input',paint);
  for(const event of ['change','blur'])el.addEventListener(event,paint);
  // A staff proposal or a restored contract sets .value without an input event.
  const sync=()=>{if(editable)groupInput49(el);paint()};
  euroFields49.set(el,sync);sync();
 }
}
// A return address lives on the actual dialog content. Nested profiles can
// preserve that content via linkBack26, without a second dossier or save.
let pendingReturn345;
const hasReturn345=()=>!!pendingReturn345;
function return345(button,restore,label='Terug'){
 const back=document.createElement('button');
 back.type='button';back.className='prBack49 return345';
 back.textContent='‹ '+label;
 back.onclick=()=>{
  if(!back.isConnected)return;
  restore();
  if(button?.isConnected)button.focus({preventScroll:true});
 };
 pendingReturn345=back;
 // An ignored action must never attach its return link to the next click.
 setTimeout(()=>{if(pendingReturn345===back)pendingReturn345=null},0);
 return back;
}
function profileReturn345(d){
 return d?.querySelector('header .backClub345, .sheetbody > .return345, .sheetbody .back26:not([hidden])');
}
if(typeof document!=='undefined'){
 // Chromium can make the third consecutive native cancel non-cancelable
 // on a reused dialog. Handle plain Escape before it attempts to close.
 // Preserve native editors, nested dialogs and handlers on profile menus.
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||e.key!=='Escape'||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return;
  const d=e.target.closest?.('dialog[open]');
  if(d?.id!=='sheet'||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  const back=d.querySelector('.sheetbody > .return345');
  if(!back)return;
  e.preventDefault();
  if(!e.repeat)back.click();
 });
 document.addEventListener('cancel',e=>{
  if(e.target.id!=='sheet'||e.defaultPrevented)return;
  const back=profileReturn345(e.target);
  if(back){e.preventDefault();back.click()}
 },true);
 document.addEventListener('click',e=>{
  const close=e.target.closest?.('#sheet > header > .close[data-act="close"], #sheet .sheetbody:has(> .result346) > [data-act="close"]');
  if(!close)return;
  const back=close.closest('dialog')?.querySelector('.sheetbody > .return345');
  if(back){e.preventDefault();e.stopPropagation();back.click()}
 },true);
}
function sheetPalette346(d){
 // Resolve again when restoring a saved dialog. Free agents use the current office.
 const context=d.querySelector('.coach346,:is(.dossier345,.identity344,.story26,.project37,.ct34,.cmWrap22,.identity22)[style*="--ssl-club:"]')||$('.pages15');
 for(const key of ['club','trim','accent','ink','shade','stadium']){
  const token='--ssl-'+key;
  const value=context?.style?.getPropertyValue(token);
  if(value)d.style?.setProperty?.(token,value);
  else d.style?.removeProperty?.(token);
 }
}
function modal(title,html){
 const d=$('#sheet');
 const back=pendingReturn345;
 pendingReturn345=null;
 const active=d.open&&d.contains(document.activeElement)?document.activeElement:null;
 const choice=active?.matches('button[aria-pressed][data-act]')&&active.dataset.act;
 if(d.querySelector('#toast'))document.body.append($('#toast'));
 d.setAttribute('aria-labelledby','sheetTitle49');
 d.innerHTML='<header><h2 id="sheetTitle49">'+esc(title)+'</h2><button class="close" aria-label="Sluiten" data-act="close">×</button></header><div class="sheetbody">'+html+'</div>';
 sheetPalette346(d);
 if(back)d.querySelector('.sheetbody').prepend(back);
 showEuros42(d);
 // A hidden dialog has no scroll box. Chromium can restore its previous
 // offset during showModal(), even when the sticky close button has focus.
 if(!d.open){d.showModal();d.scrollTop=0;return}
 d.scrollTop=0;
 // Replacing an open dialog removes the focused node. Keep the chosen
 // tab where possible. New content is announced from its own title.
 const tab=choice&&Array.from(d.querySelectorAll('button[aria-pressed][data-act]'))
  .find(el=>el.dataset.act===choice&&!el.disabled&&el.offsetWidth);
 if(tab){tab.focus();return}
 const heading=d.querySelector('#sheetTitle49');
 heading.tabIndex=-1;
 heading.focus({preventScroll:true});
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
const shotChance=n=>n<5?'<0,01':n>=995?'>0,99':'0,'+String(Math.round(n/10)).padStart(2,'0');
function shotLabel(n){
 if(!Number.isFinite(n))return 'geen kansmeting';
 if(n===0)return 'xG <0,01 · geen treffers in de proef';
 if(n===1000)return 'xG >0,99 · alle proeven raak';
 const percent=(n/10).toLocaleString('nl-NL');
 return 'xG '+shotChance(n)+' · geschatte scoringskans '+percent+'%';
}
// Figures belong to the played fixture. Never infer earlier sales from today's ground.
function crowdReport(f){
 const x=f?.sales9;
 if(!x)return '';
 const {holders,served,single,away,closed}=x;
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 if(![holders,served,single,f.capacity].every(valid)||served>holders||
    single+holders>f.capacity||served+single!==f.attendance)return '';
 const row=(name,n)=>'<div class="moneyrow"><span>'+name+'</span><b>'+n.toLocaleString('nl-NL')+'</b></div>';
 return '<div class="crowdReport">'+
  (valid(away)&&away<=single?row('Thuispubliek',f.attendance-away)+row('Uitvak',away):'')+
  row('Abonnement niet gebruikt',holders-served)+row('Niet verkocht',f.capacity-holders-single)+
  (valid(closed)?row('Tijdelijk gesloten',closed):'')+'</div>';
}
function simulationHint49(resuming,watch=false){
 const lead=watch?'Je kijkt mee. De trainer beslist. ':'';
 return '<p class="simNote49 muted">'+lead+(resuming?
  'Simuleren speelt vanaf de bewaarde stand door tot het einde. Je kunt dan niet meer ingrijpen.':
  'Bij simuleren speelt de computer het duel uit. Je kunt niet ingrijpen.')+'</p>';
}
// Use the displayed amount for the unit. Do not lose the special labels
// for values just below or above a playing-time threshold.
// A tiny forecast is different from no opportunity. Never suggest all
// minutes are available just because the displayed share rounded up.
// The profile changes its layout at full fitness. A rounded 100 on any
// roster, bench or match screen must therefore mean fully recovered.
function fitness49(n){
 if(!Number.isFinite(n))return '–';
 if(n>99&&n<100)return '>99';
 if(n>0&&n<1)return '<1';
 return String(Math.round(n));
}
function minuteShare49(share){
 if(!Number.isFinite(share)||share<0||share>1+1e-10)return '–';
 if(share>0&&share<.01)return '<1%';
 if(share>.99&&share<1-1e-10)return '>99%';
 return Math.round(share*100)+'%';
}
function minuteEstimate49(n){
 if(!Number.isFinite(n)||n<0)return '–';
 return n>0&&n<1?'<1':Math.round(n).toLocaleString('nl-NL');
}
function minuteLabel49(n,limit){
 const label=modCoreMatchStats.minuteText21(n,limit);
 return label+(label==='1'?' minuut':' minuten');
}
const fieldKey49='<p>De pijlen naast de clubnamen wijzen naar het doel van de tegenstander. De ploeg met de gele pijl is aan zet. De thuisschijven hebben een metalen rand. Je herkent de uitploeg aan de lichte, effen ring.</p>'+
 '<p>Bij de wisselknop zie je hoeveel wissels je nog hebt. Staan er twee aantallen? Dan staat de thuisploeg links en de uitploeg rechts. Op de spelerskaart staan K voor kracht en P voor precisie. Het percentage geeft de fitheid aan.</p>';
// A separate club register keeps shirts independent from both saved formations
// and player objects, which change clubs during a loan. Old saves need no migration.
function shirtNumbers(t){
 const used=new Set(),entries=[];
 for(const p of t.roster){
  const n=t.shirts14?.[p.id];
  if(Number.isSafeInteger(n)&&n>0&&n<=Math.max(99,t.roster.length)&&!used.has(n)){entries.push([p.id,n]);used.add(n)}
 }
 const seen=new Set(entries.map(([id])=>id));
 let next=1;
 for(const p of t.roster){
  if(seen.has(p.id))continue;
  while(used.has(next))next++;
  entries.push([p.id,next]);used.add(next);
 }
 if(seen.size!==t.roster.length||Object.keys(t.shirts14||{}).length!==t.roster.length)return Object.fromEntries(entries);
 return t.shirts14||{};
}
return {shirtNumbers,sheetPalette346,rating346,hasReturn345,return345,fitness49,cashSum49,emblem22,byStrength49,reconnectCrest49,fieldKey49,minuteLabel49,minuteEstimate49,minuteShare49,simulationHint49,changeCash49,crowdReport,short49,retryCrest,estimateCash,shortCash,shortEstimate,shotChance,shotLabel,$,btn,byId,cash,showEuros42,amountText42,readAmount42,readEuros49,crest,esc,flag,metric,modal,newSeed,quantity,options,specs,teamSelect,toast};
})();
