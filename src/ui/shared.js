// ui/shared.js
const modUiShared=(()=>{
const {clubs}=modDataClubs;
const {nations,byCode,flagUrl}=modDataNations;
const {nationalSpec}=modWorldInternational;
const specs=[...clubs,...nations.map(nationalSpec)];
const byId=Object.fromEntries(specs.map(t=>[t.id,t]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const crest=(t,cls='crest')=>t?'<img class="'+cls+'" src="'+esc(typeof t.logo==='string'&&/^data:image\/svg\+xml(?:,|;)/i.test(t.logo)?t.logo:byId[t.id]?.logo||'')+'" alt="">':'';
const flag=c=>byCode[c]?'<img class="flag" alt="'+esc(byCode[c].n)+'" src="'+esc(flagUrl(c))+'">':'';
const $=s=>document.querySelector(s);
const btn=(id,label,cls='')=>'<button data-act="'+id+'" class="'+cls+'">'+label+'</button>';
function options(items,value){return items.map(([id,n])=>'<option value="'+esc(id)+'" '+(id===value?'selected':'')+'>'+esc(n)+'</option>').join('')}
function teamSelect(id,val,national=true){
 const set=national?specs:clubs,groups=Map.groupBy?Map.groupBy(set,t=>t.nat?'Landen':t.country):set.reduce((m,t)=>{const k=t.nat?'Landen':t.country;if(!m.has(k))m.set(k,[]);m.get(k).push(t);return m},new Map());
 return '<select id="'+id+'">'+Array.from(groups,([country,a])=>'<optgroup label="'+esc(country)+'">'+options(a.map(t=>[t.id,t.name+' · '+t.rating]),val)+'</optgroup>').join('')+'</select>';
}
function modal(title,html){
 const d=$('#sheet');if(d.querySelector('#toast'))document.body.append($('#toast'));d.innerHTML='<header><h2>'+esc(title)+'</h2><button class="close" aria-label="Sluiten" data-act="close">×</button></header><div class="sheetbody">'+html+'</div>';if(!d.open)d.showModal();d.scrollTop=0;
}
if(typeof document!=='undefined')document.addEventListener('close',e=>{if(e.target.id==='sheet'&&e.target.querySelector('#toast'))document.body.append($('#toast'))},true);
function toast(msg){const el=$('#toast');const sheet=$('#sheet');const root=sheet.open?sheet:document.body;if(el.parentElement!==root)root.append(el);el.textContent=msg;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3200)}
// Counts are used in both HTML and plain text. Unknown totals stay unknown.
function quantity(n,one,many=one+'s'){
 return (Number.isFinite(n)?n.toLocaleString('nl-NL'):'–')+' '+(n===1?one:many);
}
const metric=(n,v)=>'<div class="metric"><small>'+esc(n)+'</small><b>'+esc(v)+'</b></div>';
const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];

return {$,btn,byId,crest,esc,flag,metric,modal,newSeed,quantity,options,specs,teamSelect,toast};
})();
