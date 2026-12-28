'use strict';
const by=id=>document.getElementById(id);
const {checks,priorities,topics,groups,tables}=JSON.parse(by('numbers').textContent);
const nf=n=>n.toLocaleString('nl-NL');
const lower=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const text=x=>esc(x).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
const num=x=>!x&&x!==0?NaN:Number(String(x).replace(',','.'));
const cmp=(a,b)=>Number.isFinite(num(a))&&Number.isFinite(num(b))?num(a)-num(b):String(a).localeCompare(String(b),'nl',{numeric:true});
const options=(items,first)=> (first?'<option value="">'+esc(first)+'</option>':'')+items.map(x=>'<option value="'+esc(x[0])+'">'+esc(x[1])+'</option>').join('');
const unique=items=>Array.from(new Set(items.filter(x=>x!=null&&x!==''))).sort(cmp).map(x=>[x,x]);
const select=(id,label,pairs,first,wide=false)=>'<label class="'+(wide?'wide':'')+'">'+label+'<select id="'+id+'">'+options(pairs,first)+'</select></label>';
const find=(id,hint)=>'<label class="wide">Zoeken<input type="search" autocomplete="off" id="'+id+'" placeholder="'+hint+'"></label>';
const button=(id,name,alt='')=>'<button type="button" class="'+alt+'" id="'+id+'">'+name+'</button>';
function download(name,data){
 const protect=x=>{let s=String(x??'');if(/^\s*[=+@-]/.test(s)&&!Number.isFinite(num(s)))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const blob=new Blob(['\ufeff',...data.map(row=>row.map(protect).join(';')+'\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='SSL-244-'+name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
const nav=[['overzicht','Overzicht'],...(topics.beleid?[['beleid','Clubbeleid']]:[]),['controles','223 controles'],['prioriteiten','72 extra'],['clubs','Clubs'],['tabellen','Meetgegevens'],['zoeken','Zoeken'],...Object.entries(topics).filter(x=>x[0]!=='beleid')];
const wide=matchMedia('(min-width:960px)'),mid=matchMedia('(min-width:590px)');
function navigation(){
 const primary=['overzicht',...(mid.matches?['beleid']:[]),'clubs',...(wide.matches?['controles','prioriteiten','tabellen']:[]),'zoeken'];
 const links=items=>items.map(([key,title])=>'<a href="#'+key+'">'+esc(title)+'</a>').join('');
 const group=(title,subset)=>subset.length?'<div><strong>'+esc(title)+'</strong>'+links(subset)+'</div>':'';
 const rest=nav.filter(([key])=>!primary.includes(key));
 by('nav').innerHTML=links(nav.filter(([key])=>primary.includes(key)))+
  '<button type="button" aria-controls="sections44" aria-expanded="false" id="browse44">Menu</button>'+
  '<div hidden id="sections44">'+
  group('Naar',rest.filter(([key])=>!topics[key]))+
  group('Het spel',rest.filter(([key])=>topics[key]&&!['grenzen','historie','methode'].includes(key)))+
  group('Onderzoek',rest.filter(([key])=>['grenzen','historie','methode'].includes(key)))+'</div>';
 by('browse44').onclick=()=>toggleMenu(by('sections44').hidden);
 setCurrent(document.querySelector('main>section:not([hidden])')?.id);
}
function setCurrent(id){
 for(const a of by('nav').querySelectorAll('a')){
  if(a.hash==='#'+id)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 by('browse44').classList.toggle('inside',!!by('sections44').querySelector('[aria-current]'));
}
function toggleMenu(visible){
 by('sections44').hidden=!visible;
 by('browse44').setAttribute('aria-expanded',String(visible));
 if(visible){
  const menu=by('sections44');
  menu.scrollTop=0;
  if(menu.getBoundingClientRect().bottom>innerHeight)window.scrollBy(0,by('nav').getBoundingClientRect().top);
 }
}
navigation();
for(const q of [wide,mid])q.addEventListener('change',navigation);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!by('sections44').hidden){toggleMenu(false);by('browse44').focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('#nav'))toggleMenu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('#nav'))toggleMenu(false)});
for(const t of document.querySelectorAll('article table')){
 const wrap=document.createElement('div');wrap.className='wrap';wrap.tabIndex=0;
 t.before(wrap);wrap.append(t);
 for(const td of t.querySelectorAll('td'))if(td.textContent.length>62)td.className='prose';
}
const searchItems=[];
for(const [key,title] of nav){
 const anchor=by(key),hs=anchor.querySelectorAll('article h2,article h3,article h4');
 const contents=[];
 for(const h of hs){
  h.id=key+'-'+contents.length;
  contents.push(h);
 }
 if(key!=='overzicht'&&contents.length>4){
  const widget=document.createElement('div');widget.className='jump';
  widget.innerHTML=select(key+'-toc','Ga naar',contents.map(h=>[h.id,h.textContent]),'Kies een paragraaf',true);
  anchor.prepend(widget);
  by(key+'-toc').onchange=e=>{if(e.target.value)location.hash=e.target.value;e.target.value=''};
 }
 let para=0;
 for(const el of anchor.querySelectorAll('article :is(p,li,tr,h2,h3,h4)')){
  const raw=el.textContent.replace(/\s+/g,' ').trim();if(!raw)continue;
  if(!el.id)el.id=key+'-alinea-'+(++para);
  searchItems.push({key:el.id,title,raw,index:lower(raw)});
 }
}
function filterText(rec,query){return query.split(/\s+/).every(word=>rec.includes(word))}
function checkArea(id,items,fields,headings,isCheck){
 const g=x=>isCheck?(/^[A-Z]/.test(x.code)?x.code[0]:'0'):x.code[0];
 by(id+'Tools').innerHTML='<div class="tools">'+find(id+'Q','Nummer, naam of term')+select(id+'G','Onderdeel',Object.entries(headings),'Alle onderdelen')+
 (isCheck?select(id+'V','Eindoordeel',[['open','Alle open punten'],['shift','Oordeel veranderd'],...unique(items.map(x=>x.eind))],'Alle oordelen'):'')+
 button(id+'Reset','Wis filters','alt')+button(id+'Csv','Exporteer CSV')+'</div><div class="count" id="'+id+'Count" role="status"></div><div id="'+id+'List"></div>';
 const make=(key,i)=>'<dt>'+esc(fields[key])+'</dt><dd>'+text(i[key])+'</dd>';
 const entries=items.map(x=>{
  const raw=x.code+' · '+x.eis+' '+Object.keys(fields).filter(k=>!['eis','code'].includes(k)).map(k=>x[k]).join(' ');
  const key='punt-'+x.code, index=lower(raw), title=x.code+' · '+headings[g(x)];
  searchItems.push({key,raw,index,title});
  const el=document.createElement('details');el.id=key;
  const badge=x.eind?'<span class="badge '+(x.eind==='Goed'?'':x.eind==='Onvoldoende'?'risk':'open')+'">'+esc(x.eind)+'</span>':'';
  el.innerHTML='<summary><span class="num">'+x.code+'</span>'+badge+text(x.eis)+'</summary><dl>'+
   Object.keys(fields).filter(k=>k!=='code'&&k!=='eis'&&x[k]).map(k=>make(k,x)).join('')+'</dl><div class="jump"><a href="#'+key+'">Link naar dit punt</a></div>';
  by(id+'List').append(el);
  return {x,el,index};
 });
 let shown=[];
 function apply(){
  const q=lower(by(id+'Q').value.trim()),v=by(id+'V')?.value,h=by(id+'G').value;
  shown=[];
  for(const {x,el,index} of entries){
   el.hidden=!(filterText(index,q)&&(!h||g(x)===h)&&(!v||v===x.eind||v==='open'&&!['Goed','Niet van toepassing'].includes(x.eind)||v==='shift'&&x.voor!==x.eind));
   if(!el.hidden)shown.push(x);
  }
  by(id+'Count').textContent=shown.length+' van '+items.length+(isCheck?' · '+shown.filter(x=>!['Goed','Niet van toepassing'].includes(x.eind)).length+' open':'')+' · Open een regel voor het bewijs.';
  by(id+'Csv').disabled=!shown.length;
 }
 by(id+'Tools').oninput=apply;
 by(id+'Reset').onclick=()=>{for(const t of by(id+'Tools').querySelectorAll('input,select'))t.value='';apply()};
 by(id+'Csv').onclick=()=>download(id,[Object.values(fields),...shown.map(x=>Object.keys(fields).map(k=>x[k]))]);
 apply();
}
checkArea('check',checks,{code:'Nummer',eis:'Eis',oud:'Status in 2.43',voor:'Eigen nulmeting',grond:'Grond bij aanvang of eerdere rapportage',aanpak:'Behouden of aangepakt en waarom',proef:'Gerichte hercontrole vóór de start',eind:'Eindoordeel',resultaat:'Werking en gevolgen',bewijs:'Verificatie en uitkomst',actie:'Resterende actie en urgentie'},groups[0],true);
checkArea('priority',priorities,{code:'Nummer',eis:'Eis',goed:'Al goed',probleem:'Deels of onvoldoende',actie:'Uitgevoerd',toets:'Gericht gecontroleerd',grens:'Resterende onzekerheid',meting:'In de carrière'},groups[1],false);
by('shift').textContent=checks.filter(x=>x.eind!==x.voor).length+' oordelen zijn veranderd sinds de nulmeting. '+checks.filter(x=>!['Goed','Niet van toepassing'].includes(x.eind)).length+' punten staan open. Selecteer een oordeel om de redenen, het bewijs en de resterende actie te lezen.';
const dataCache=new Map();
let cases=null,loadingCases=null;
async function dataFor(name){
 if(!dataCache.has(name)){
  const item=tables[name],bytes=Uint8Array.from(atob(item.body),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const [headers,...rows]=await new Response(stream).json();
  const data={headers,rows,keys:rows.map(r=>lower(r.join(' ')))};
  if(dataCache.size>2)for(const k of dataCache.keys())if(k!=='register44')dataCache.delete(k);
  dataCache.set(name,data);
 }
 return dataCache.get(name);
}
function grid(id,name,data,predicate){
 const {headers,rows}=data,where=by(id+'Table');
 const selected=rows.filter(predicate);let page=0,sort=-1,dir=1;
 const size=40,last=Math.max(0,Math.ceil(selected.length/size)-1);
 function draw(){
  const p=page*size,visible=selected.slice(p,p+size);
  const pager=last?'<div class="pager">'+button(id+'Back','Vorige','alt')+'<span>Pagina '+(page+1)+' van '+(last+1)+'</span>'+button(id+'Next','Volgende','alt')+'</div>':'';
  const position=where.querySelector('.wrap')?.scrollLeft||0;
  where.innerHTML='<div class="count" role="status" id="'+id+'Count">'+nf(selected.length)+' van '+nf(rows.length)+' regels'+
   (visible.length?' · getoond '+nf(p+1)+'–'+nf(p+visible.length):' · wis een filter om meer te zien')+'</div>'+pager+
   (visible.length?'<div class="wrap" tabindex="0"><table><thead><tr>'+headers.map((h,i)=>'<th tabindex="0" aria-sort="'+(i===sort?dir>0?'ascending':'descending':'none')+'">'+esc(h.replaceAll('_',' '))+(i===sort?dir>0?' ↑':' ↓':'')+'</th>').join('')+
   '</tr></thead><tbody>'+visible.map(r=>'<tr>'+r.map((v,i)=>'<td'+(v.length>42?' class="long"':'')+'>'+ (id==='club'&&i===1?'<a href="#loopbaan-'+esc(r[headers.indexOf('id')])+'">'+esc(v)+'</a>':esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'');
  if(visible.length)where.querySelector('.wrap').scrollLeft=position;
  where.querySelectorAll('th').forEach((el,i)=>{
   el.onclick=()=>{dir=sort===i?-dir:1;sort=i;selected.sort((a,b)=>dir*cmp(a[i],b[i]));page=0;draw()};
   el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}};
  });
  if(last){
   by(id+'Back').disabled=page===0;by(id+'Next').disabled=page===last;
   by(id+'Back').onclick=()=>{page--;draw()};by(id+'Next').onclick=()=>{page++;draw()};
  }
 }
 by(id+'Csv').disabled=!selected.length;
 by(id+'Csv').onclick=()=>download(name,[headers,...selected]);
 draw();
}
function graph(name,rows,keys){
 const vals=(key,last)=>[...rows.map(r=>num(r[keys.indexOf(key)])),num(rows.at(-1)[keys.indexOf(last)])];
 const series=[['Sterkste vijf in eigendom',vals('eigen5','volgende5'),'#006b5d',''],['Banksaldo in miljoenen euro’s',vals('kas','na').map(v=>v/1e6),'#a34e28','']];
 const plot=([title,values,color])=>{
  const real=values.filter(Number.isFinite);
  if(!real.length)return '<p>'+esc(title)+' · geen meting</p>';
  const bot=Math.min(...real),top=Math.max(...real),gap=top-bot||1;
  const x=i=>30+320*i/(values.length-1||1), y=v=>top===bot?80:132-99*(v-bot)/gap;
  const labels=values.map(v=>Number.isFinite(v)?nf(Math.round(v*100)/100):'—');
  const points=values.map((v,i)=>!Number.isFinite(v)?'':(i&&Number.isFinite(values[i-1])?'<path stroke="'+color+'" stroke-width="2.8" d="M'+x(i-1)+' '+y(values[i-1])+'L'+x(i)+' '+y(v)+'"/>':'')+
   '<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="'+color+'"><title>Opening S'+(i+1)+' · '+labels[i]+'</title></circle>'+
   ([0,5,10].includes(i)?'<text x="'+x(i)+'" y="'+(y(v)-11)+'" text-anchor="middle" fill="'+color+'" font-size="15" font-weight="650">'+labels[i]+'</text>':'')).join('');
  return '<div><b>'+esc(title)+'</b><svg viewBox="-12 0 405 167" role="img" aria-label="'+esc(title+' '+labels.join(' / '))+'">'+
   [33,82,132].map(v=>'<path stroke="#dae1df" d="M30 '+v+'H350"/>').join('')+
   (bot<0&&top>0?'<path stroke="#6b7976" stroke-dasharray="3 4" d="M30 '+y(0)+'H350"/>':'')+points+
   values.map((v,i)=>'<text x="'+x(i)+'" y="158" font-size="13" text-anchor="middle" fill="#344e53">'+(i+1)+'</text>').join('')+'</svg><div class="sub">Opening per seizoen · '+labels.join(' / ')+'</div></div>';
 };
 by('chart').innerHTML='<h3>'+esc(name)+' · hele loopbaan</h3><span class="sub">Beide grafieken volgen alle openingen van S1 tot S11. De filters gelden uitsluitend voor de tabel. Een onderbreking betekent dat er geen compleet vijftal was.</span><div class="cols">'+series.map(plot).join('')+'</div>';
}
function reviewClub(id){
 if(!cases)return;
 const year=by('policyYear').value;
 const clean=n=>Number.isFinite(n)?nf(Math.round(n*100)/100):'—';
 const money=v=>Number.isFinite(num(v))?'€ '+nf(Math.round(num(v))):'—';
 const amount=v=>clean(num(v)), pct=v=>v?amount(v)+'%':'—';
 function profile(c){
  if(!c)return '';
  const [r,f,m,g,a,h]=cases.map(s=>s.get(year+'/'+c));
  if(!r||!f||!m||!g)return '<p>Geen gekoppelde jaarregel.</p>';
  const line=(k,v)=>'<div class="statline"><span>'+esc(k)+'</span><b>'+esc(v||'—')+'</b></div>';
  const day=(name,d)=>name+(d?' · dag '+d:'');
  return '<section class="panel"><h3>'+esc(r.club)+'</h3>'+line('Niveau en plaats',r.gespeeld+(r.plaats?' · '+r.plaats:'')+' → '+r.volgend)+
   line('Beste vijf in eigendom',amount(r.eigen5)+' → '+amount(r.volgende5))+
   '<h4>Bij de opening</h4>'+line('Bestuur',f.bestuur)+line('Trainer',g.trainer)+line('Kas',money(f.kas))+line('Schuld',money(f.schuld))+
   line('Na reserveringen',money(f.vrij))+line('Vaste verplichtingen en risico',f.risico_open)+line('Verwacht saldo aan het eind',money(f.raming))+line('Bij tegenvallers',money(f.tegenval))+
   '<h4>Keuzes op de markt</h4>'+line('Onderzochte spelers',amount(m.personen_onderzocht))+
   line('Aflopend bij verwachte vijf',amount(m.ervan_aflopend))+line('Vastgelegd vóór dag 86',amount(m.vastgelegd_voor_d86))+
   line('Nieuwe voorcontracten',amount(m.voorcontract_getekend))+line('Gekocht · vrij · gehuurd',[m.gekocht,m.vrij,m.gehuurd].map(amount).join(' · '))+
   line('Aankopen',money(f.aankopen))+line('Contractkosten',money(f.contractkosten))+line('Verkoop',money(f.verkoop))+
   (f.grootste_aanwinst?line(day('Grootste aankoop',f.dag_aanwinst),f.grootste_aanwinst+' · '+money(f.prijs)):'')+
   (m.naam_sleutel?line('Lopend contract · '+m.naam_sleutel,m.uitkomst_sleutel||m.contractdaad):'')+
   (m.naam_alternatief&&m.reden?line(day('Afgevallen · '+m.naam_alternatief,m.afgewezen_dag),m.reden):'')+
   (f.grootste_project?line(day('Project',f.dag_project),f.grootste_project):'')+
   (h?'<h4>Verhuur aan scholen</h4>'+line('Geleverde uren',amount(h.geleverde_uren))+line('Huur na veldkosten',money(h.veld_netto)):'')+
   (a?'<h4>Mediarechten</h4>'+line('Bruto · netto dit seizoen',money(a.bruto_rechten)+' · '+money(a.netto_rechten))+
      (a.afgedragen_aan?line('Aan fonds uit '+a.afgedragen_aan,money(a.afdracht_dit_jaar)):'')+
      (a.fondsland?line('Aanbod uit '+a.fondsland,money(a.gereserveerd_d2)+' voor '+pct(a.aandeel_pct))+
        line(day('Besluit',a.besluitdag),a.bod_eind)+line('Overweging',a.bestuursreden)+
        (num(a.voorschot_ontvangen)>0?line('Nu ontvangen',money(a.voorschot_ontvangen))+
         line('Later afgestaan',a.afrekening_bod_S?money(a.werkelijke_opbrengst_fonds)+' in S'+a.afrekening_bod_S:'Nog niet afgerekend'):''):
        line('Nieuw aanbod','Geen')):'')+
   '<h4>Op het veld</h4>'+line('Gemiddelde sterkte bij aftrap',num(g.duels)>0?amount(g.aftrap)+' tegen '+amount(g.tegenstander):'Geen gespeeld duel')+
   line('Aanwinsten met een basisplek',amount(m.met_basisplaats))+
   (num(m.na_laatste_duel)>0?line('Na het laatste duel gekomen',amount(m.na_laatste_duel))+
    line('Van hen in de basis in S'+(+year+1),m.later_basis?amount(m.later_basis):'Buiten de meting'):'')+
   line('Aandeel minuten onder 21',pct(g.U21_pct))+
   line('Duels zonder reserve',amount(g.zonder_reserve))+line('Ontslagen trainers',amount(g.ontslagen))+
   '<h4>Financieel gevolg</h4>'+line('Geleend',money(f.lening))+line('Afgelost',money(f.aflossing))+
   (f.maatregel?line(day('Eerste waargenomen maatregel',f.maatregeldag),f.maatregel):'')+
   (f.alternatief?line(day('Ook beschikbaar',f.alternatiefdag),f.alternatief):'')+
   line('Jaarresultaat',money(f.resultaat))+line('Licentiebesluit',r.oordeel||f.besluit)+
   line('Kas volgende opening',money(f.volgende_kas))+line('Nog te betalen bij opening',money(f.open_loon_volgend))+'</section>';
 }
 by('decide').innerHTML=profile(id)+profile(by('policyOther').value);
}
function policyView(clubNames){
 if(!loadingCases)loadingCases=loadProfiles(clubNames);
 return loadingCases;
}
async function loadProfiles(clubNames){
 if(!tables['clubbeleid-geld44']||cases)return;
 const names=['register44','clubbeleid-geld44','clubbeleid-markt44','clubbeleid-veld44','investeerders44','veldverhuur44'].filter(n=>tables[n]);
 const profiles=[];
 for(const n of names){
  const {headers,rows}=await dataFor(n);
  const lookup=new Map();
  for(const row of rows){
   const item=Object.fromEntries(headers.map((h,i)=>[h,row[i]]));
   lookup.set((item.S||item.seizoen)+'/'+(item.id||item.club),item);
  }
  profiles.push(lookup);
 }
 const second=Array.from(clubNames).sort((a,b)=>cmp(a[1],b[1]));
 by('decisions').innerHTML='<div class="panel playbook"><h3>Een seizoen onder dit bestuur</h3><div class="tools">'+select('policyYear','Beleidsjaar',Array.from({length:10},(_,i)=>[i+1,'Seizoen '+(i+1)]))+
  select('policyOther','Vergelijk met een tweede club',second,'Geen vergelijking',true)+'</div><p class="sub">Kies hierboven de hoofdclub. De vergelijking heeft een eigen jaarkeuze. Een raming geldt voor de opening. De werkelijke bedragen en spelersminuten volgen uit het seizoen. Een verschil tussen clubs kan ook aan de tegenstand of omstandigheden liggen.</p><div id="decide" class="compare"></div></div>';
 cases=profiles;
 by('decisions').oninput=()=>reviewClub(by('clubFocus').value);
}
let clubInit=false;
async function clubs(id){
 const data=await dataFor('register44'), {headers:h,rows}=data,idx=k=>h.indexOf(k);
 const vals=k=>unique(rows.map(r=>r[idx(k)])),clubNames=new Map(rows.map(r=>[r[idx('id')],r[idx('club')]]));
 await policyView(clubNames);
 if(!clubInit){
  by('clubTools').innerHTML='<div class="tools">'+select('clubFocus','Club voor grafieken',Array.from(clubNames).sort((a,b)=>cmp(a[1],b[1])),null,true)+
   find('clubQ','Zoek in alle kolommen')+select('clubS','Seizoen',vals('S'),'Alle jaren')+select('clubLand','Land',vals('land'),'Alle landen')+
   select('clubN','Opening',vals('niveau'),'Alle niveaus')+select('clubO','Vaste startgroep',vals('start'),'Alle groepen')+
   '<label class="ticks"><input type="checkbox" id="clubOne">Alleen deze club</label>'+button('clubReset','Wis filters','alt')+button('clubCsv','Exporteer CSV')+'</div>';
  if(clubNames.has('c0'))by('clubFocus').value='c0';
  by('clubTools').oninput=update;
  by('clubReset').onclick=()=>{for(const t of by('clubTools').querySelectorAll('input,select:not(#clubFocus)'))if(t.type==='checkbox')t.checked=false;else t.value='';update()};
  clubInit=true;
 }
 function update(){
  const club=by('clubFocus').value,q=lower(by('clubQ').value.trim()),rules=[['S','S'],['Land','land'],['N','niveau'],['O','start']].map(([f,k])=>[idx(k),by('club'+f).value]);
  const match=r=>r[idx('id')]===club;
  graph(clubNames.get(club),rows.filter(match),h);
  reviewClub(club);
  grid('club','register44',data,(r,i)=> (!by('clubOne').checked||match(r))&&rules.every(([k,v])=>!v||r[k]===v)&&filterText(data.keys[i],q));
 }
 if(id&&clubNames.has(id)){by('clubFocus').value=id;by('clubReset').click();by('clubOne').checked=true}
 update();
}
let tableToken=0;
async function showTable(name){
 const token=++tableToken;
 if(!by('dataName')){
  by('dataTools').innerHTML='<div class="tools">'+select('dataName','Tabel',Object.entries(tables).map(([k,t])=>[k,t.label+' ('+nf(t.n)+')']),null,true)+
   find('dataQ','Zoek in alle kolommen')+select('dataCol','Filterkolom',[],'Geen filter')+'<label>Exacte waarde<input id="dataVal" list="suggest" disabled><datalist id="suggest"></datalist></label>'+
   button('dataReset','Wis filters','alt')+button('dataCsv','Exporteer CSV')+'</div><p class="sub" id="tableNote"></p>';
  by('dataName').onchange=e=>showTable(e.target.value);
 }
 if(!tables[name])name=by('dataName').value;
 if(name===by('dataName').dataset.ready)return;
 by('dataName').dataset.ready='';by('dataName').value=name;
 by('dataTable').textContent='Bezig met inlezen…';by('dataCsv').disabled=true;
 const data=await dataFor(name);
 if(token!==tableToken)return;
 const {headers,rows,keys}=data;
 by('tableNote').textContent=tables[name].note+' · '+name+'.csv';
 by('dataCol').innerHTML=options(headers.map(h=>[h,h.replaceAll('_',' ')]),'Geen filter');
 const reset=()=>{by('dataQ').value=by('dataCol').value=by('dataVal').value='';by('dataVal').disabled=true;update()};
 function update(){
  const q=lower(by('dataQ').value.trim()),j=headers.indexOf(by('dataCol').value),v=lower(by('dataVal').value.trim());
  grid('data',name,data,(r,i)=>(j<0||!v||lower(r[j])===v)&&filterText(keys[i],q));
 }
 by('dataCol').onchange=()=>{
  const col=headers.indexOf(by('dataCol').value);
  by('dataVal').disabled=col===-1;by('dataVal').value='';
  by('suggest').innerHTML=col<0?'':options(unique(rows.map(r=>r[col])).slice(0,800));update();
 };
 by('dataQ').oninput=by('dataVal').oninput=update;by('dataReset').onclick=reset;
 reset();by('dataName').dataset.ready=name;
}
function search(){
 const term=lower(by('global').value.trim());
 const items=term?searchItems.filter(e=>filterText(e.index,term)):[];
 by('hits').textContent=term?nf(items.length)+' resultaten':'';
 by('results').replaceChildren();
 let begin=0;
 function more(){
  by('more')?.remove();
  for(const item of items.slice(begin,begin+40)){
   const loc=Math.max(0,item.index.indexOf(term.split(/\s/)[0])-85);
   const p=document.createElement('p');p.className='panel';
   p.innerHTML='<a href="#'+item.key+'"><strong>'+esc(item.title)+'</strong></a><br>'+(loc?'…':'')+esc(item.raw.slice(loc,loc+270))+(item.raw.length>loc+270?'…':'');
   by('results').append(p);
  }
  begin+=40;
  if(begin<items.length){by('results').insertAdjacentHTML('beforeend',button('more','Meer resultaten'));by('more').onclick=more}
 }
 more();
}
by('global').oninput=search;
async function navigate(){
 const link=location.hash.slice(1),selected=by(link);
 const id=link.startsWith('loopbaan-')?'clubs':link.startsWith('tabel-')?'tabellen':selected?.closest('main>section')?.id||'overzicht';
 for(const section of document.querySelectorAll('main>section'))section.hidden=section.id!==id;
 toggleMenu(false);
 setCurrent(id);
 if(id==='clubs')await clubs(link.startsWith('loopbaan-')?link.slice(9):'');
 if(id==='tabellen')await showTable(link.startsWith('tabel-')?link.slice(6):null);
 if(location.hash.slice(1)!==link)return;
 if(selected&&link!==id){
  if(selected.tagName==='DETAILS'){
   if(selected.hidden)by(id==='controles'?'checkReset':'priorityReset').click();
   selected.open=true;
  }
  selected.scrollIntoView({block:'start'});
 }else window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&a.hash===location.hash&&location.hash){e.preventDefault();navigate()}
});
navigate();
