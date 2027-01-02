// ui/desk.js
const modUiDesk=(()=>{
const {btn,esc,crest,byId}=modUiShared;
const {dateLabel}=modWorldCareer;
const {cash}=modUiShared;
const {overall,value,wage}=modCorePlayers;
const {budgetForecast}=modWorldFinance;

const name=id=>byId[id]?.name||id;
const trainerInvite=msg=>/ nodigt je uit voor een (trainersgesprek|contractverlenging)\./.test(msg);
// Calendar, overview, inbox and last-day warning all refer to the same invitation.
function invitation49(w,inv){
 const when=(inv.away?'Uit':'Thuis')+' op '+dateLabel(w,inv.day)+' · € 0 vergoeding · geen kaartverkoop';
 const links=[['invite:yes','Inplannen'],['sparCounter:'+esc(inv.club),'Tegenvoorstel'],['invite:no','Afwijzen']];
 return {when,links,buttons:()=>links.map(([route,title],i)=>btn(route,title,i?'':'primary')).join('')};
}
function contractOffer(w){
 const job=w.jobOffer;
 const open=modWorldCoachTalk.active(w);
 if(open.length)return '<section class="ct34 ctInbox">'+modUiCoachTalk.compact(w,open[0])+
   (open.length>1?btn('go15:Trainer:Gesprekken','Alle trainersgesprekken ('+open.length+')','tiny'):'')+'</section>';
 if(!job||(!job.signed&&job.until<w.day))return '';
 const team=w.teams[job.id];
 return '<section class="offer14">'+crest(team)+'<div><small>'+(job.signed?'Volgende werkgever':'Trainersaanbod · t/m '+dateLabel(w,job.until))+'</small><b>'+esc(team.name)+'</b><small>'+esc(team.country)+' · '+(team.division===4?'Wachtkamer':'Divisie '+(team.division+1))+'<br>Clubkas '+cash(team.cash)+'</small></div>'+
 (!job.signed?'<div class="actions">'+btn('readjob','Voorcontract bekijken','primary')+btn('jobno','Afwijzen')+'</div>':'')+'</section>';
}
function offered49(w,n){
 if(w.unemployed20&&!w.owner21?.active)return null;
 const offers=modWorldIncoming.both42(w);
 if(Array.isArray(n.bid49)){
  const [club,buyer,id,price,until,countered]=n.bid49;
  return offers.find(o=>o.owner===club&&o.buyer===buyer&&o.id===id&&o.price===price&&o.until===until&&!!o.countered===countered);
 }
 // Old saves only have the letter. Never open an arbitrary one of several
 // identical candidates, or treat an old price as the current counteroffer.
 const text=n.msg.replace(/\. Bekijk alle biedingen bij Transfers\.$/,'');
 const matches=offers.filter(o=>{
  const buyer=w.teams[o.buyer]?.name;
  if(!buyer||n.day<o.until-7||!text.startsWith(buyer+' '))return false;
  return o.countered?text.includes('accepteert je tegenvoorstel')&&text.endsWith(cash(o.price)):
   text.includes(' biedt ')&&text.endsWith(' voor '+o.name);
 });
 return matches.length===1?matches[0]:null;
}
// Prefer the original desk. Even in old saves a dated job transfer proves
// that an earlier report must not open the new employer's scouting file.
function origin32(w,n){
 if(!Object.hasOwn(n,'office32')&&n.msg.endsWith(oldOwnerIntake49))return 'Eigenaar · '+n.msg.slice(0,-oldOwnerIntake49.length);
 const explicit=n.bid49?.[0]||n.loan27?.[1]||n.office32;
 const previous=!Object.hasOwn(n,'office32')&&!explicit&&w.jobHistory?.find(x=>
  x.year>n.year||x.year===n.year&&x.day>=n.day);
 const id=explicit||previous?.from;
 if(!id)return Object.hasOwn(n,'office32')?'Persoonlijk':'';
 const team=w.history?.find(h=>h.year===n.year)?.track32?.clubs?.[id]?.[2]||
   w.teams[id]?.name||w.defunct22?.[id]?.name;
 return team?(n.owner32?'Eigenaar · ':'')+team:'';
}
function secondOffice49(w,n){
 const owner=w.owner21?.active;
 return owner&&owner!==w.club&&!w.unemployed20&&n.office32?origin32(w,n):'';
}
function local32(w,n){
 if(n.year!==w.year||w.unemployed20)return false;
 if(Object.hasOwn(n,'office32'))return n.office32===w.club&&(!n.owner32||w.owner21?.active===n.office32);
 return !w.jobHistory?.some(x=>x.year===n.year&&x.day>=n.day);
}
// A public transfer and a private offer on broadcasting rights can
// both use the word 'bod'. Only the current owner can sign the latter.
function financeMail32(w,n){
 const media=n.msg.includes(' · Bod op mediarechten uit ');
 const sponsor=n.msg.includes(' · nog geen hoofdsponsor.');
 if(!media&&!sponsor)return null;
 const t=w.teams[n.office32],current=t&&n.year===w.year&&!t.insolvent22&&
  modWorldFinance.human9(w,t)&&w.day>=n.day;
 if(sponsor){
  if(current&&w.day<=17&&t.commerce9?.year!==w.year&&!t.pending22&&t.policy21?.sponsorMandate!==true&&
     !(t.sponsor42?.year===w.year&&t.sponsor42.signed)&&modWorldFinance.sponsors42(w,t).some(x=>x.reply!=null))
   return {type:'sponsor',id:t.id,until:17,text:n.msg};
  const intro=n.msg.split(' · nog geen hoofdsponsor.')[0]+' · Herinnering over de hoofdsponsor';
  const signed=t?.sponsor42?.year===n.year&&t.sponsor42.signed;
  return {text:intro+'. '+(signed?'Vastgelegd op '+dateLabel({year:n.year,aug16:n.aug16},signed.day)+' · '+signed.name+'.':
   current&&t.policy21?.sponsorMandate===true&&w.day<=17?'Het bestuur beslist over de sponsor.':'Er is geen actie meer nodig.')};
 }
 const a=t?.media44;
 if(!a||a.year!==n.year||a.club!==t.id||!n.msg.startsWith(t.name+' · Bod op mediarechten uit '+a.country+'.'))
  return {text:n.msg.split('. Je kunt nu al tekenen')[0].replace(/\.$/,'')+'. Deze brief is niet meer aan een actueel bod te koppelen.'};
 if(current&&a.status==='held'&&w.day<=a.until)return {type:'media',id:t.id,until:a.until,text:n.msg};
 const state=a.status==='signed'||a.status==='settled'?'Aanvaard':
  a.status==='refused'?'Afgewezen':a.status==='held'&&a.year===w.year&&w.day<=a.until&&!w.finished?
   'Je kunt hierover niet meer beslissen':'Aanbod gesloten';
 return {text:t.name+' · Bod op mediarechten uit '+a.country+'. '+state+
  (a.day!=null&&['signed','refused','settled'].includes(a.status)?' op '+dateLabel({year:n.year,aug16:n.aug16},a.day):'')+'.'};
}
const partnerMail49=text=>text.startsWith('Clubpartners · ');
// Identify a particular proposal, also when the same clubs meet again.
function rentRoute49(x){
 return 'rentRequest49:'+esc(x.owner)+':'+esc(x.buyer)+':'+esc(x.id)+':'+x.year+':'+x.day;
}
function rentLetter49(w,n){
 if(!Array.isArray(n.rentRequest49)||n.rentRequest49.length!==2)return null;
 const office=n.office32,[other,id]=n.rentRequest49;
 if(!office||!modWorldDeals.controls42(w,office))return null;
 const row=modWorldLoans.requests49(w,true).find(x=>modWorldLoans.recipient49(x)===office&&
  (x.named49?x.owner:x.buyer)===other&&x.id===id&&x.year===n.year&&x.day===n.day);
 return row?{type:'rentRequest',id:other,until:row.until,route:rentRoute49(row)}:null;
}
function decision21(w,n){
 if(n.year!==w.year)return null;
 const txt=n.msg,invite=w.invitation,job=w.jobOffer;
 if(n.rentRequest49)return rentLetter49(w,n);
 if(partnerMail49(txt))return modWorldMarket.partners49.deadline(w,n);
 const offer=financeMail32(w,n);
 if(offer)return offer.type?offer:null;
 if(n.application49){
  const r=modWorldCoachTalk.response49(w,n.application49,n.year,n.day);
  return r&&modWorldCoachTalk.active(w).includes(r)?{type:'conversation',id:r.id,until:r.until}:null
 }
 const clubName=id=>w.teams[id]?.name||name(id);
 if(n.loan27?.[4]){
  const [id,club,start,tenant,by]=n.loan27,t=w.teams[tenant];
  const p=t?.roster.find(x=>x.id===id&&x.loan?.start===start);
  const proposal=p&&modWorldLoans.invitation44(w,t,p,3-by);
  if(proposal&&proposal.day===n.day&&club===(by===1?t.id:p.loan.owner))
   return {type:'loan',id:by===1?p.loan.owner:t.id,until:proposal.until};
 }
 if(trainerInvite(txt)){
  const r=modWorldCoachTalk.active(w).find(x=>!['Interesse','In behandeling'].includes(x.state)&&x.due===n.day&&
   (txt.startsWith(clubName(x.id)+' nodigt je uit')||x.id===w.club&&txt.startsWith('Het bestuur nodigt je uit')));
  if(r)return {type:'conversation',id:r.id,until:r.until}
 }
 if(invite&&local32(w,n)&&invite.until>=w.day&&txt.startsWith(clubName(invite.club)+' nodigt je uit voor een oefenduel')&&txt.endsWith(dateLabel(w,invite.day)))return {id:invite.club,until:invite.until,type:'invite'};
 if(n.bid49||txt.includes(' biedt ')||txt.includes('accepteert je tegenvoorstel')){
  const offer=offered49(w,n);
  if(offer)return {id:offer.buyer,until:offer.until,offer,type:'bid'};
 }
 if(job&&!job.signed&&job.until>=w.day&&n.day>=job.until-5&&txt.startsWith(clubName(job.id)+' ')&&/biedt je een voorcontract|wil je volgend seizoen als trainer/.test(txt))return {id:job.id,until:job.until,type:'job'};
 return null;
}
// The first cohort predates desk identifiers. Match only the two exact
// messages sent by 2.48. An ordinary scouting report is still a report.
const oldOwnerIntake49=' · De lichting is bekend. Ga bij Eigendom naar Selectie en markt › Jeugd.';
function intakeRole49(text,n){
 if(n?.intake49)return n.intake49;
 if(text==='De lichting is bekend. Bekijk je spelers in Scouting › Jeugd.')return 'trainer';
 return text.endsWith(oldOwnerIntake49)?'owner':'';
}
function mailText49(w,n,showOffice=false){
 // The due label is rendered by the inbox from a live invitation only.
 if(partnerMail49(n.msg))return n.msg.split(' Reageer uiterlijk ')[0];
 if(intakeRole49(n.msg,n)){
  const office=showOffice&&origin32(w,n);
  return (office?office+' · ':'')+'De nieuwe jeugdlichting is bekend.';
 }
 // An earlier save can still contain a call to act "today". Keep the
 // dated message without repeating that prompt on later mornings.
 if(n.youth29&&n.msg.endsWith(' Bekijk vandaag bij Scouting › Jeugd opnieuw of je een voorstel wilt doen.'))
  return n.msg.replace('Bekijk vandaag bij Scouting › Jeugd opnieuw of je een voorstel wilt doen.','Zijn zaakwaarnemer heeft opnieuw contact opgenomen via Scouting › Jeugd.');
 return financeMail32(w,n)?.text||n.msg;
}
function noted21(w,n){
 const d=decision21(w,n),date=dateLabel({year:n.year,aug16:n.aug16??w.aug16},n.day)+modWorldMarket.clock346.stamp(n);
 let by='',detail='',body=mailText49(w,n);
 if(d){
  const t=w.teams[d.id]||byId[d.id];
  by=crest(t)+'<b>'+esc(t?.name||name(d.id))+'</b>';
  detail='<span class="due21">'+(d.until===w.day?'Reageer vandaag':'Reageer uiterlijk '+dateLabel(w,d.until))+'</span>';
  if(d.type==='bid')body=(w.teams[d.offer.owner]?.name||'Club')+' heeft een bod van '+cash(d.offer.price)+' op '+d.offer.name+'.';
  if(d.type==='invite')body='Oefenduel · '+invitation49(w,w.invitation).when;
 }else if(n.rentRequest49)detail='<span class="due21">Dit huurvoorstel staat niet meer open.</span>';
 else if(n.bid49){
  const [from,to,id]=n.bid49;
  const deal=w.globe20?.transfers?.find(x=>x[0]===n.year&&x[1]>=n.day&&x[2]===id&&x[4]===from&&x[5]===to&&!['Huur','Verhuur'].includes(x[7]));
  detail='<span class="due21">'+(deal?'Overstap geregistreerd op '+dateLabel({year:n.year,aug16:n.aug16},deal[1]):'Dit bod staat niet meer open.')+'</span>';
 }else if(official11(n.msg))by='<b>Licentiecommissie</b>';
 else if(n.msg.startsWith('Welkom bij '))by='<b>Directie</b>';
 if(!by&&category(n.msg)==='Financiën')by='<b>Boekhouding</b>';
 const desk=origin32(w,n);
 const where=desk?'<p>'+esc(desk)+'</p>':'';
 return '<div class="notice21"><div>'+by+'<time>'+(n.year===w.year?'':'S'+n.year+' · ')+date+'</time></div>'+where+'<p>'+esc(body)+'</p>'+detail+'</div>';
}

const official11=text=>/ · (?:S\d+ · )?(Officiële waarschuwing|Verplicht herstelplan|Verscherpt toezicht|Uitgavenbeperking|Transferverbod|Puntenaftrek|Hogere licentie geweigerd|Verplichte degradatie|Faillissement|Toezicht beëindigd|Betalingsregeling)(?: \(−\d+ pt\))?(?: · |$)/i.test(text);
// Older saves contain the text without the player ID. Never derive the
// subject from a name, even if a single free agent seems to match today.
const cancelledTransfer49=text=>text.startsWith('De overstap van ')&&text.includes(' vervalt door ')&&text.includes('. Het depot van ');
const scoutMail346=text=>text.startsWith('Scoutingrapport')||text.startsWith('Geen spelers gevonden.')||text.startsWith('De gevolgde speler is niet meer beschikbaar.');
function category(text,n){
 if(n?.youth29||intakeRole49(text,n))return 'Jeugd';
 if(n?.rentRequest49||partnerMail49(text)||cancelledTransfer49(text)||scoutMail346(text))return 'Transfers';
 if(official11(text)||/ · (?:Bod op mediarechten uit |(?:nog geen |.*\b)hoofdsponsor\b|noodverkoop |Jaarafrekening na |defecte installatie hersteld voor |Na degradatie en contractclausules |.*aan trainersvergoedingen staat nog open)| staakt de bouw bij /i.test(text))return 'Financiën';
 if(trainerInvite(text)||text.includes(' · Sollicitatie ')||/biedt je een voorcontract|wil je volgend seizoen als trainer|sollicitatie afgewezen|trainersaanbod/i.test(text))return 'Trainer';
 if(/accepteert je tegenvoorstel/.test(text))return 'Transfers';
 if(/^Welkom bij /i.test(text))return 'Bestuur';
 if(/^Bestuur|^Trainer ·/i.test(text))return 'Bestuur';
 if(/speeltijd|vraagt om een transfer|ontevreden over zijn rol|% afgesproken/i.test(text))return 'Selectie';
 if(/boarding|fanshop|rente|omzet|boekhouding|prijzengeld/i.test(text))return 'Financiën';
 if(/geblesseerd|blessure|hersteld/i.test(text))return 'Medisch';
 if(/contract/i.test(text)&&!/trainer/i.test(text))return 'Contracten';
 if(/interland|oproep|internationals|selectiewijziging/i.test(text))return 'Interlands';
 if(/oefen|[0-9]–[0-9]/i.test(text))return 'Wedstrijden';
 if(/biedt|bod|huur|scout|teken|transfer|verkoop|contract/i.test(text))return 'Transfers';
 if(/bestuur|trainer|clubkas|stadion|investeerder|licentie/i.test(text))return 'Bestuur';
 return 'Selectie';
}
const colors={'Jeugd':'#8de7bf','Trainer':'#f4b783','Financiën':'#7ce4bc','Medisch':'#ffb0ac','Contracten':'#9ed0ff','Interlands':'#87c6ff','Wedstrijden':'#84ecd3','Transfers':'#ffce87','Bestuur':'#c6acff','Selectie':'#ade09a'};
function uniqueDeadline49(w,item,decisions){
  const response=decision21(w,item);
  let until=null;
  if(response?.until>=w.day){
   const key=JSON.stringify([response.type,response.id,response.until,item.bid49||item.loan27||response.route||response.office32]);
   if(!decisions.has(key)){decisions.add(key);until=response.until}
  }
  return until;
}
function mailCount49(w,actions){
 const decisions=new Set();
 let count=0;
 for(const item of w.news)if(item.year===w.year&&
   (actions?uniqueDeadline49(w,item,decisions)!=null:!item.read))count++;
 return count;
}
let mailView32;
function mailbox(w,filter='Alles',compact=false){
 const groups=['Alles','Ongelezen','Archief','Actie nodig','Gesprekken',...Object.keys(colors)];
 const state=compact?{page:0,sort:'due',search:''}:
  mailView32?.id===w.id&&mailView32.filter===filter?mailView32:
   (mailView32={id:w.id,filter,page:0,sort:'due',search:''});
 const normal=s=>s.toLocaleLowerCase('nl').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const terms=normal(state.search.trim()).split(/\s+/).filter(Boolean);
 const rows=[],decisions=new Set();
 let unread=0;
 for(let index=0;index<w.news.length;index++){
  const item=w.news[index],present=item.year===w.year;
  if(present&&!item.read)unread++;
  if((filter==='Archief')===present)continue;
  const until=uniqueDeadline49(w,item,decisions);
  if(filter==='Actie nodig'&&until==null||filter==='Ongelezen'&&item.read)continue;
  const kind=item.medical32?'Medisch':item.bid49?'Transfers':category(item.msg,item);
  if(filter==='Gesprekken'){
   if(!item.application49&&!item.player17&&!item.loan27&&!item.offerTalk21&&!trainerInvite(item.msg)&&!/gesprek|overleg|afspraak|belofte/i.test(item.msg))continue;
  // Keep individual player messages in their original topic as well.
  }else if(!['Alles','Ongelezen','Archief','Actie nodig'].includes(filter)&&kind!==filter&&
   !(item.youth29&&category(item.msg)===filter))continue;
  if(terms.length){
   const text=normal([mailText49(w,item),origin32(w,item),kind,'S'+item.year].join(' '));
   if(!terms.every(q=>text.includes(q)))continue;
  }
  rows.push({item,index,kind,until});
 }
 const newest=(a,b)=>b.item.year-a.item.year||b.item.day-a.item.day||a.index-b.index;
 rows.sort(state.sort==='new'?newest:state.sort==='old'?(a,b)=>newest(b,a):
  (a,b)=>(a.until??Infinity)-(b.until??Infinity)||newest(a,b));
 const count=compact?3:12,last=Math.max(0,Math.ceil(rows.length/count)-1);
 state.page=Math.max(0,Math.min(last,state.page));
 const tabs=groups.map(label=>'<button data-act="mailbox:'+label+'" aria-pressed="'+(filter===label)+'" class="'+(filter===label?'sel':'')+'">'+
  label+(label==='Ongelezen'&&unread?' ('+unread+')':'')+'</button>');
 const letters=rows.slice(count*state.page,count*(state.page+1)).map(({item,index,kind,until})=>{
  const date=dateLabel({year:item.year,aug16:item.aug16??w.aug16},item.day)+modWorldMarket.clock346.stamp(item);
  const origin=official11(item.msg)?'Licentiecommissie':{'Bestuur':'Directie','Medisch':'Medische staf','Financiën':'Boekhouding','Transfers':'Transfers','Contracten':'Contracten','Selectie':'Kleedkamer','Wedstrijden':'Wedstrijdzaken','Interlands':'Interlands'}[kind]||kind;
  const where=compact&&kind!=='Jeugd'?secondOffice49(w,item):origin32(w,item);
  const when=until!=null?'<em>'+(until===w.day?'Reageer vandaag':'Reageer t/m '+dateLabel(w,until))+'</em>':'';
  const sender=where?'<span class="office32">'+esc(where)+'</span>':'';
  return btn('letter:'+index,'<span class="sender49"><span class="origin21" style="color:'+colors[kind]+'">'+(item.read?'':'<i aria-label="Ongelezen"></i>')+origin+'</span>'+sender+'</span><time>'+(item.year===w.year?'':'S'+item.year+' · ')+date+'</time>'
   +'<b>'+esc(mailText49(w,item))+'</b>'+when,'letter14'+(item.read?' read14':'')+(when?' decision21':''));
 });
 const count31=decisions.size;
 const tools='<div class="mailTools32"><label class="findMail49"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>'+
  '<input type="search" aria-label="Zoek in '+esc(filter)+'" id="mailFind32" placeholder="Zoek bericht" value="'+esc(state.search)+'"></label>'+
  '<select aria-label="Volgorde" id="mailSort32">'+modUiShared.options([['due','Urgent eerst'],['new','Nieuwste eerst'],['old','Oudste eerst']],state.sort)+'</select></div>';
 const more=compact?'':'<div class="newsPages">'+(state.page?'<button data-mail-page="-1">Vorige</button>':'<span></span>')+
  '<small role="status">'+rows.length+(rows.length===1?' bericht':' berichten')+(last?' · '+(state.page+1)+'/'+(last+1):'')+'</small>'+
  (state.page<last?'<button data-mail-page="1">Volgende</button>':'')+'</div>';
 const list=letters.join('')||'<p class="muted">'+(terms.length?'Geen berichten gevonden.':filter==='Ongelezen'?'Je bent bij. Alle berichten zijn gelezen.':'Geen berichten in deze map.')+'</p>';
 const selected=groups.indexOf(filter)>=3?esc(filter):'';
 const topic='<button data-act="topics21" class="topicToggle21'+(selected?' sel':'')+'" aria-label="Filter op onderwerp'+(selected?' · '+selected:'')+'" aria-controls="topics21" aria-expanded="false">'+
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h8m4 0h6M3 17h3m5 0h10"/><circle cx="13" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>'+(selected?'<span>'+selected+'</span>':'')+'</button>';
 const head='<div class="mailTop21">'+tabs.slice(0,3).join('')+topic+'</div><div class="tabs mail16" id="topics21" hidden>'+tabs.slice(3).join('')+'</div>';
 return (compact?'':head+(count31&&filter!=='Actie nodig'?btn('mailbox:Actie nodig',count31+' met antwoordtermijn ›','wide tasksMail31'):'')+(filter==='Archief'?'':contractOffer(w))+tools)+'<div class="letters14">'+list+more+'</div>'+
 (compact?btn('mailbox','Naar inbox'+(unread?' · '+unread+' ongelezen':''),'wide'):(unread&&['Ongelezen','Alles'].includes(filter)?btn('readall','Dit seizoen als gelezen markeren','tiny readAll21'):''));
}
function bindMail32(w,filter){
 const root=document.querySelector('.postvak21'),state=mailView32;
 if(!root||!state)return;
 const topics=root.querySelector('#topics21'),toggle=root.querySelector('.topicToggle21');
 toggle.onkeydown=topics.onkeydown=e=>{
  if(!topics.hidden&&e.key==='Escape'){
   e.preventDefault();toggle.click();toggle.focus();
  }
 };
 const input=root.querySelector('#mailFind32'),sort=root.querySelector('#mailSort32');
 if(!input||!sort)return;
 function draw(page=0){
  state.page=page;
  const next=document.createElement('template');
  next.innerHTML=mailbox(w,filter);
  // Preserve the actual text input so an on-screen keyboard stays open.
  root.querySelector('.letters14').replaceWith(next.content.querySelector('.letters14'));
 }
 input.oninput=()=>{state.search=input.value;draw()};
 sort.onchange=()=>{state.sort=sort.value;draw()};
 root.onclick=e=>{
  const button=e.target.closest('button[data-mail-page]');
  if(!button)return;
  draw(state.page+Number(button.dataset.mailPage));
  const first=root.querySelector('.letters14 button');
  first?.focus({preventScroll:true});first?.scrollIntoView({block:'center'});
 };
}
function youthOffice49(w,n,p){
 if(Object.hasOwn(n,'office32'))return n.office32;
 // In 2.48 a return message identified the player but not the desk.
 // Only an unambiguous live call can identify a second office.
 if(n.year===w.year&&n.day===w.day&&p?.contact45?.after&&n.msg.includes('Champions League')){
  const offices=p.contact45.clubs.filter(id=>modWorldDeals.controls42(w,id)&&talent29.returning45(w,p,w.teams[id]));
  return offices.length===1?offices[0]:null;
 }
 return local32(w,n)?w.club:null;
}
function academyLetter49(w,n){
 const z=talent29.locate(w,n.youth29);
 const id=youthOffice49(w,n,z.p),t=w.teams[id],owner=id===w.owner21?.active;
 if(!t||!owner&&(id!==w.club||n.owner32)||!modWorldDeals.controls42(w,t))return '';
 // A foreign academy can contact exactly the same desk as the home
 // school. Recheck access before offering a shortcut to a private file.
 if(z.p&&(z.t===t||talent29.returning45(w,z.p,t)||z.p.race29?.offers.some(o=>o.club===id)))
  return btn((owner?'office42:Jeugd:':'academy14:inspect:')+esc(n.youth29),'Bekijk jeugdspeler'+(owner?' · '+esc(t.name):''),'primary');
 return btn((owner?'office42:':'go15:')+'Scout:Jeugd','Naar de jeugdopleiding');
}
function intakeLink49(w,n,role){
 const D=modWorldDeals;
 if(w!==D.world42(w)||n.year!==w.year||n.day>w.day)return '';
 const owner=role==='owner',id=owner?w.owner21?.active:w.club,t=w.teams[id];
 if(!t||t.insolvent22||t.intake14?.year!==w.year||!D.controls42(w,t))return '';
 if(owner){
  if(!(w.owner21.portfolio?.[id]?.pct>50))return '';
  if(Object.hasOwn(n,'office32')){
   if(n.office32!==id||!n.owner32)return '';
  }else{
   // Old owner letters name the original club. A later purchase must
   // never turn that message into a shortcut to another academy.
   if(n.intake49||n.msg!==t.name+oldOwnerIntake49)return '';
   if(Object.values(w.teams).some(other=>other!==t&&other.name===t.name))return '';
  }
 }else if(!local32(w,n)||n.intake49&&!n.office32)return '';
 return btn((owner?'office42:':'go15:')+'Scout:Jeugd','Bekijk de jeugdlichting','primary');
}
function studyLink346(w,n){
 // A number is unique within one club only. Never look up a report from
 // another desk, even if it was delivered at exactly the same time.
 const id=n.office32,owner=id&&id===w.owner21?.active;
 const local=id&&id===w.club&&!w.unemployed20&&(!n.owner32||owner);
 if(!local&&!owner)return '';
 const desk=local?w:w.teams[id]?.desk42;
 const found=desk?.reports15?.filter(x=>x.club===id&&x.study346===n.study346&&x.year===n.year&&x.day===n.day);
 if(found?.length!==1)return '<small>Dit rapport staat niet meer in het clubarchief.</small>';
 const route=(local?'go15:':'office42:')+'Scout:Rapporten';
 return '<button data-act="'+route+'" data-study346="'+n.study346+'" class="primary">Bekijk rapport</button>';
}
function letter(w,n){
 const current=n.year===w.year,active=decision21(w,n),local=local32(w,n);
 let action='';
 const intake=intakeRole49(n.msg,n);
 if(intake)action=intakeLink49(w,n,intake);
 else if(n.rentRequest49)action=active?btn(active.route,'Huurvoorstel bekijken','primary'):'';
 else if(n.application49&&!active){
  const r=modWorldCoachTalk.response49(w,n.application49,n.year,n.day);
  if(r)action=btn('ct34:review:'+esc(r.id)+'/'+r.year+'/'+r.review49.day,'Reactie op sollicitatie','primary');
 }else if(n.career29)action=btn('story20:'+esc(n.career29),'Loopbaan bekijken','primary');
 else if(n.depot49){
  const [id,buyer]=n.depot49;
  const p=local&&buyer===w.club&&n.office32===buyer&&!w.teams[buyer]?.insolvent22&&
   modWorldMarket.canBuy14(w,'free')&&w.free.find(a=>a.id===id);
  action=p&&!modWorldMarket.agreement14(w,p)?
   btn('bid:free:'+esc(id),'Bekijk vrije speler','primary'):
   btn('story20:'+esc(id),'Bekijk de loopbaan');
 }
 else if(partnerMail49(n.msg)){
  // An owner can sell the club and remain its coach. Never forward a
  // letter to a different club acquired since this invitation.
  const home=!w.unemployed20&&n.office32===w.club;
  if(current&&!w.finished&&!w.custom&&n.office32&&(home||n.office32===w.owner21?.active)&&modWorldDeals.controls42(w,n.office32))
   action=btn((home?'go15:':'office42:')+'Transfers:Clubrelaties','Bekijk clubrelaties','primary');
 }
 else if(n.bid49&&!active)action=btn('story20:'+esc(n.bid49[2]),'Bekijk de loopbaan');
 else if(n.match32&&current&&w.fixtures.some(f=>f.id===n.match32&&f.sc))action=btn('report:'+esc(n.match32),'Bekijk wedstrijd','primary');
 else if(current&&n.youth29)action=academyLetter49(w,n);
 else if(active?.type==='sponsor')action=btn('office42:Geld:Overzicht:sponsors42','Bekijk de sponsorvoorstellen','primary');
 else if(active?.type==='media')action=btn((local?'go15:':'office42:')+'Geld:Overzicht:media44','Bekijk het bod op mediarechten','primary');
 else if(Number.isSafeInteger(n.study346)&&n.study346>0&&scoutMail346(n.msg))action=studyLink346(w,n);
 else if(!local&&!active&&!n.loan27&&!official11(n.msg)&&!trainerInvite(n.msg)){
  if(n.player17)action=btn('story20:'+esc(n.player17),'Bekijk de loopbaan');
  else if(current&&n.office32&&n.office32===w.owner21?.active)action=category(n.msg)==='Financiën'?
   btn('office42:Geld:Overzicht','Geld · '+esc(w.teams[n.office32].name)):btn('go15:Eigendom:Mijn club','Naar eigenaarscentrum');
  else if(current&&category(n.msg)==='Trainer')action=btn('go15:Trainer:Gesprekken','Trainersgesprekken');
 }
 else if(local&&n.msg.startsWith('Bestuur · ')&&
   (n.msg.endsWith(' Bekijk Bestuur › Overleg.')||n.msg.endsWith(' Ga naar Overleg in de bestuurskamer.')||
    Object.values(modWorldDeals.topics21).some(k=>n.msg.startsWith('Bestuur · '+k+' · '))))
  action=btn('go15:Bestuur:Overleg','Naar overleg','primary');
 else if(current&&n.msg.startsWith('Trainingsrapport · '))action=btn('go15:Selectie:Groei','Ontwikkeling bekijken');
 // Legacy mail has no stable assignment ID. Offer only the report list.
 else if(current&&scoutMail346(n.msg))action=btn('go15:Scout:Rapporten','Bekijk rapporten');
 else if(current&&n.loan27){
  const [id,club,start]=n.loan27;
  if(active?.type==='loan')action=btn('contract27:'+esc(id)+':'+esc(club),'Voorstel bekijken','primary');
  else if(!n.loan27[4]&&modWorldLoans.controlled27(w,club)&&w.teams[club]?.roster.some(p=>p.id===id&&p.loan?.start===start)){
   const a=w.teams[club].roster.find(p=>p.id===id).loan.pact27;
   const pending=a?.warning!=null&&a.answered!==a.warning;
   action=btn('contract27:'+esc(id)+':'+esc(club),pending?'Reageer op de verhuurder':'Bekijk het huurgesprek','primary');
  }
  else action=btn('story20:'+esc(id),'Bekijk de loopbaan');
 }
 else if(n.player17)action=!w.unemployed20&&w.teams[w.club].roster.some(x=>x.id===n.player17)?btn('talk20:'+esc(n.player17),'Gesprek openen','primary'):btn('go15:Selectie:Rollen','Bekijk de speeltijd');
 else if(active?.type==='invite')action=invitation49(w,w.invitation).buttons();
 else if(active?.type==='conversation')action=btn('ct34:open:'+esc(active.id),'Gesprek openen','primary');
 else if(trainerInvite(n.msg))action=btn('go15:Trainer:Gesprekken','Trainersgesprekken');
 else if(active?.type==='job')action=contractOffer(w);
 else if(active?.type==='bid'){
  const o=active.offer,local=o.owner===w.club&&!w.unemployed20;
  action=btn((local?'focus28:':'ownerOffer49:')+esc(o.id)+':'+esc(o.buyer),'Naar bod · '+esc(w.teams[o.owner].name),'primary')+
   (local&&n.offerTalk21?btn('talk20:'+esc(n.offerTalk21),'Bespreek het bod'):'');
 }
 else if(!current&&n.loan27)action=btn('story20:'+esc(n.loan27[0]),'Bekijk de loopbaan');
 else if(n.msg.startsWith('Prijzengeld'))action=btn('go15:Geld:Premies','Premies');
 else if(category(n.msg)==='Trainer')action=btn('go15:Trainer:Aanbod','Mijn aanbiedingen');
 else if(n.msg.startsWith('Welkom bij '))action=btn('go15:Selectie:Spelers','Mijn selectie','primary')+btn('go15:Kalender:Agenda','Kalender');
 else if(official11(n.msg)){
  const q=w.decisions11?.findLast(x=>x.year===n.year&&x.day===n.day&&n.msg.startsWith(x.name+' · '));
  action=(w.teams[q?.id]?btn('toezicht11:club:'+esc(q.id),'Huidig clubrapport','primary'):'')+btn('toezicht11:register:mine','Licentieregister');
 }
 else if(cancelledTransfer49(n.msg)||category(n.msg)==='Financiën')action=btn('go15:Geld:Boekhouding','Boekhouding');
 else if(category(n.msg)==='Medisch')action=btn('go15:Selectie:Fitheid','Fitheid bekijken');
 else if(category(n.msg)==='Contracten')action=btn('boardroom','Contracten');
 else if(category(n.msg)==='Transfers')action=btn('openbids','Biedingen');
 else if(category(n.msg)==='Bestuur')action=btn('office:Bestuur','Bestuurskamer');
 else if(category(n.msg)==='Interlands')action=btn('intl14','Interlandcentrum');
 else if(category(n.msg)==='Wedstrijden')action=btn('hub14:Kalender','Kalender');
 else action=btn('hub14:Selectie','Selectie');
 const highlight=n.birthday346?'Verjaardag':n.career29?'Loopbaan':/kampioen\b|promoveert|gepromoveerd|bekerwinnaar/i.test(n.msg)?'Seizoensnieuws':/ontslag|ontslagen|gedegradeerd/i.test(n.msg)?'Clubbericht':/ondertekend|contract verlengd|overstap afgerond/i.test(n.msg)?'Contractnieuws':'';
 return (highlight?'<div class="news31">'+(local?crest(w.teams[w.club]):'')+'<strong>'+esc(highlight)+'</strong></div>':'')+noted21(w,n)+'<div class="actions">'+action+btn('close','Terug')+'</div>';
}
// The club that keeps the calendar running for a manager without a job
// grants no access to its staff, scouting reports or wage book.
const publicEye49=w=>w.unemployed20?{seed:w.seed,club:'',observer14:'public'}:w;
function squadEstimate49(w,t){
 if(w.custom||!w.unemployed20&&t.id===w.club)return modCorePlayers.quality(t);
 const eye=publicEye49(w);
 const five=t.roster.map(p=>modWorldMarket.guess20(eye,p,'rating',w.unemployed20?0:undefined)[2]).sort((a,b)=>b-a).slice(0,5);
 return five.length?five.reduce((s,n)=>s+n,0)/five.length:null;
}
function squadTable(w,t,sort='rating',dir='down',dossier=false){
 const columns={rating:'Rating',age:'Leeftijd',worth:'Waarde',salary:'Weekloon',contract:'Contract',fit:'Fitheid',games:'Duels',goals:'Goals',potential:'Prognose'};
 const internal=t.id===w.club&&!w.unemployed20;
 if(!internal){
  delete columns.fit;
  columns.worth='Vraagprijs';
  columns.salary='Eigen loonbod';
  if(w.unemployed20)delete columns.salary;
 }
 if(!Object.hasOwn(columns,sort))sort='rating';
 const eye=publicEye49(w),money=cash;
 const range=(a,b)=>a===b?String(a):a+'–'+b;
 const players=t.roster.map((p,index)=>{
  const stat=p.seasonStats?.year===w.year?p.seasonStats:null;
  const [lo,hi,rating]=modWorldMarket.guess20(eye,p,'rating',w.unemployed20?0:undefined);
  const projection=modWorldDeals.potential12(w,w.unemployed20?null:w.teams[w.club],p);
  const price=internal?value(p):modWorldPrices.publicAsk42(w,t,p);
  const ownBid=internal||w.unemployed20?null:w.offers?.find(x=>x.owner===t.id&&x.id===p.id&&x.state!=='done'&&x.expires>=w.day)||
   w.preBids42?.find(x=>x.to===w.club&&x.id===p.id&&x.year===w.year);
  return {p,index,rating,shown:range(lo,hi),age:p.age,worth:price,salary:internal?wage(p):ownBid?.week17??ownBid?.weekly,contract:p.contract,
   fit:internal?p.fit:null,games:stat?.games??(p.starts?null:0),goals:stat?.measured?stat.goals:null,
   potential:projection.estimate,outlook:internal?projection.estimate:range(projection.low,projection.high)};
 });
 // Never resolve ties through another club's internal squad order.
 const compare=(a,b)=>a[sort]==null?Number(b[sort]!=null):b[sort]==null?-1:(a[sort]-b[sort])*(dir==='down'?-1:1);
 players.sort((a,b)=>compare(a,b)||(internal?a.index-b.index:a.p.name.localeCompare(b.p.name,'nl')||a.p.id.localeCompare(b.p.id)));
 const prefix='sort14:'+t.id+':';
 const head=Object.entries(columns).map(([k,label])=>btn(prefix+k+':'+(sort===k&&dir==='down'?'up':'down'),label+(sort===k?dir==='down'?' ↓':' ↑':''),sort===k?'sel':'')).join('');
 const rows=players.map(a=>{
  const p=a.p;
  const route=internal?'player:'+a.index:w.unemployed20?'story20:'+p.id:'bid:'+t.id+':'+p.id;
  const status=w.nationalCamp?.members?.[p.id]?'Interland':p.injuredUntil>w.day?'Geblesseerd':p.loan?'Huur':internal?(a.index<5?'Basis':'Bank'):'';
  const display={rating:'',potential:a.outlook,worth:money(a.worth),salary:money(a.salary),contract:a.contract+' jr',fit:modUiShared.fitness49(a.fit)+'%',games:a.games??'–',goals:a.goals??'–'};
  if(dossier){
   const end=p.loan?.end42;
   const date=Number.isInteger(end)?'Terug op '+fullDay49(w,w.year,end):
    p.loan?'Gehuurd t/m '+contract16(w,1):p.contract?'Contract t/m '+contract16(w,p.contract):'Geen contract';
   const price=sort==='worth'||a.worth==null?'':(internal?'Waarde ':'Vraagprijs ')+money(a.worth);
   const facts=[date,price].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('');
   const country=modDataNations.byCode[p.nat]?.n;
   const details=[p.age+' jaar',country,status,internal?modUiShared.fitness49(a.fit)+'% fit':''].filter(Boolean).join(' · ');
   const filters=[!p.loan&&p.contract===1?'ending':'',p.loan?'loan':'',p.age<=21?'young':'',
    !internal&&a.worth!=null?'priced':'',p.injuredUntil>w.day?'injured':''].filter(Boolean);
   const value=sort==='rating'||sort==='age'||sort==='contract'||sort==='fit'?'':display[sort];
   return btn(route,'<span class="grade14" aria-label="'+(internal?'Rating ':'Schatting ')+a.shown+'">'+a.shown+'</span>'+
    '<span class="prWho49"><b>'+esc(p.name)+'</b><small>'+esc(details)+'</small></span>'+
    (value?'<strong>'+esc(value)+'</strong>':'')+'<span class="facts14">'+facts+'</span>'+
    '<span aria-hidden="true" class="prArrow49">›</span>','player14 '+filters.join(' '));
  }
  const facts=[sort==='worth'||a.worth==null?'':(internal?'':'Vraagprijs ')+money(a.worth),sort==='contract'?'':a.contract+' jr contract',
   modUiShared.quantity(a.games??'–','duel'),modUiShared.quantity(a.goals??'–','goal')].filter(Boolean).join(' · ');
  return btn(route,'<span class="grade14">'+a.shown+'</span><span><b>'+esc(p.name)+'</b><small>'+(status?status+' · ':'')+p.age+' jr'+(a.fit!=null?' · '+modUiShared.fitness49(a.fit)+'% fit':'')+'</small></span><strong>'+(display[sort]??a[sort])+'</strong><span class="facts14">'+facts+'</span>','player14');
 }).join('');
 const note=internal?'':(w.unemployed20?'Openbare schattingen zonder clubrapport. ':'Schattingen van je eigen scouts. ')+
  'Het contractloon is privé. Je ziet alleen openbare vraagprijzen.'+(!internal&&!w.unemployed20?' Onder Eigen loonbod zie je het bedrag dat je zelf hebt aangeboden.':'');
 if(dossier){
  return '<details class="prOrder49"><summary>Sorteren · '+columns[sort]+(dir==='up'?' ↑':' ↓')+'</summary>'+
   '<div class="tabs sort14">'+head+'</div><small>'+(dir==='up'?'Oplopend':'Aflopend')+' · Tik nogmaals om te keren.</small></details>'+
   '<div class="prResults49" role="status"></div>'+rows+
   '<details class="prNotes49"><summary>'+(internal?'Over de cijfers':'Schattingen en vraagprijzen')+'</summary>'+
   (note?'<p>'+note+'</p>':'')+'<p>Duels en goals tellen dit seizoen mee in officiële clubwedstrijden. Een streepje betekent dat het cijfer ontbreekt.</p></details>';
 }
 return '<div class="tabs sort14">'+head+'</div><small>'+columns[sort]+' · '+(dir==='up'?'oplopend':'aflopend')+'</small>'+
  (note?'<p class="muted">'+note+'</p>':'')+rows+'<p class="muted">Officiële clubduels dit seizoen. Ook compact opgeslagen wedstrijden tellen mee. Een streepje betekent dat de meting ontbreekt.</p>';
}
function forecastRows(w,t){
 const b=budgetForecast(w,t);
 if(!b||t.ledger?.year===w.year)return [];
 return [['Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0)],...(b.licence?[['Bondslicentie',-b.licence]]:[]),['Premie eindstand',b.merit],...(b.bonuses45?[['Verdiende premies voor spelers en trainer',-b.bonuses45]]:[]),...(b.refund45?[[b.passes45?.risk45?'Verwachte terugbetaling seizoenkaarten':'Terug te betalen seizoenkaarten',-b.refund45]]:[]),...(b.purchases?[['Verplichte overnames na aanbetaling',-b.purchases]]:[]),['Spelersloon nog te betalen',-b.remaining11],['Exploitatie',-b.operations],['Onderhoud',-b.maintenance],['Roodstandsrente',-b.interest],['Restant sponsoring min personeel',b.commercial],['Aflossing en leenrente',b.financing],['Termijnen dit jaar',b.instalments],...modUiAccounts.transferReceipts49(b)];
}
function departmentNote35(b){
 return b.medical35==null?'':'<p>In de exploitatie zit '+cash(b.medical35)+' voor de medische staf en '+cash(b.school29)+' voor de jeugdopleiding inclusief begeleiding.</p>';
}
function moneyDesk(w,t){
 const b=budgetForecast(w,t);
 if(!b)return '';
 if(t.ledger?.year===w.year)return '<section class="wallet14"><small>Afgesloten boekjaar · S'+w.year+'</small><h2>'+cash(t.ledger.closing)+'</h2><div><span>Beginkas<b>'+cash(t.ledger.opening)+'</b></span><span>Kasmutatie<b>'+cash(t.ledger.net)+'</b></span></div></section>'+btn('financial14','Financieel verslag ›');
 const rows=forecastRows(w,t);
 const change=b.closing-t.cash;
 const sum=rows.reduce((s,[,n])=>s+Math.abs(n),0)||1;
 return '<section class="wallet14"><small>Clubkas op '+dateLabel(w)+'</small><h2>'+cash(t.cash)+'</h2><div><span>Verwacht saldo aan het eind van het seizoen<b>'+cash(b.closing)+'</b></span><span>Weekloon<b>'+cash(b.weekly)+'</b></span></div></section>'+
 '<div class="plan14"><small>Resterende begroting</small><h3>'+(change>0?'+':'')+cash(change)+'</h3>'+rows.map(([label,n])=>'<div class="line14 '+(n<0?'minus':'')+'"><span>'+label+'</span><b>'+cash(n)+'</b><i style="width:'+100*Math.abs(n)/sum+'%"></i></div>').join('')+departmentNote35(modWorldFinance.settlement(w,t))+'</div>'+
 '<div class="actions">'+btn('financial14','Financieel verslag ›')+btn('boardroom','Contracten en loonlasten')+'</div>';
}
function books49(w,t){
 const books=new Map();
 function keep(b){
  if(Number.isInteger(b?.year)&&!b.preEntry11&&!books.has(b.year))books.set(b.year,b);
 }
 keep(t.ledger);
 for(const h of w.history||[]){
  if(h.club===t.id)keep(h.finance);
  keep(h.heritage42?.[t.id]?.ledger);
 }
 return [...books.values()].sort((a,b)=>b.year-a.year);
}
// The agreed price stays visible even when a loan is ended early. A
// refund reverses the corresponding book entry. Penalties use term20.
// Only the club's own transfers need access to individual loan terms.
function transferLines49(w,t,items){
 const personal=items.filter(d=>[d.from,d.to,d.beneficiary].includes(t.id));
 const loans=personal.filter(d=>d.type==='Huur'||d.type==='Verhuur').sort((a,b)=>a.year-b.year||a.day-b.day);
 const returned=new Map();
 if(loans.length){
  const wanted=new Set(loans.map(d=>d.id)),events=new Map();
  function add(p){
   if(wanted.has(p.id))events.set(p.id,p.life20?.events||[]);
  }
  for(const club of Object.values(w.teams))for(const p of club.roster||[])add(p);
  for(const p of w.free||[])add(p);
  for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])add(p);
  for(const row of w.globe20?.retired||[]){
   if(wanted.has(row[0])&&!events.has(row[0])){
    try{events.set(row[0],JSON.parse(row[9]).events||[])}catch{/* No events in this legacy record. */}
   }
  }
  for(const d of loans){
   const log=events.get(d.id)||[];
   const end=log.find(e=>e[0]===d.year&&e[1]>=d.day&&e[2]==='Terug na huur'&&e[3]===d.from&&e[5]===d.to&&!returned.has(e));
   if(end){returned.set(d,end);returned.set(end,d)}
  }
 }
 const when=(d,day)=>dateLabel({year:d.year,aug16:d.year===w.year?w.aug16:d.year<=w.lastAug16},day);
 return new Map(personal.map(d=>{
  const parts=[],seller=d.from===t.id,share=d.share||0;
  // A buy-back can put one club on two different ledger lines. The
  // full fee stays under purchases and the profit share under sales.
  if(seller)parts.push(['Verkoop en verhuur',d.fee-share+(d.beneficiary===t.id?share:0)]);
  else{
   if(d.to===t.id)parts.push(['Aankoop en huur',-d.fee]);
   if(d.beneficiary===t.id)parts.push(['Verkoop en verhuur',share]);
  }
  const end=returned.get(d),q=end?.[6];
  let refund=0;
  if(Number.isFinite(q?.[7])){
   refund=q[7]-(q[4]==='return'?-1:1)*(q[8]||0);
   const name=when(d,end[1])+' · ';
   if(refund)parts.push([name+'Terugbetaling huur',seller?-refund:refund]);
   if(q[8])parts.push([name+'Vergoeding via termijncorrecties',(q[7]-refund)*(seller?-1:1)]);
  }
  return [d,{day:when(d,d.day),parts,refund}];
 }));
}
// Money booked at transfer time. The ledger also carries separate timing
// adjustments for deferred payments, deposits and early termination fees.
// A new manager can inherit an incomplete list. Reconcile each side first.
function transferSummary49(w,t,book,links=transferLines49(w,t,(w.deals||[]).filter(d=>d.year===w.year))){
 let sold=0,bought=0,lent=0,hired=0,paid=0,earned=0,returned=0,recovered=0;
 for(const [d,line] of links){
  const loan=d.type==='Huur'||d.type==='Verhuur';
  if(d.from===t.id){
   if(loan){lent+=d.fee;returned-=line.refund}
   else{sold+=d.fee;paid-=d.share??0}
  }
  if(d.to===t.id){
   if(loan){hired-=d.fee;recovered+=line.refund}
   else bought-=d.fee;
  }
  if(d.beneficiary===t.id)earned+=d.share??0;
 }
 function check(total,rows){
  const sum=rows.reduce((n,[,v])=>n+v,0);
  return Number.isFinite(sum)&&Math.abs(sum-total)<.000005?rows.filter(([,v])=>v):null;
 }
 return {
  sales:check(book.sales??0,[['Spelers verkocht',sold],['Winstdeel afgedragen',paid],['Winstdeel ontvangen',earned],
   ['Spelers verhuurd',lent],['Huursom terugbetaald',returned]]),
  signings:check(-(book.signings??0),[['Spelers gekocht',bought],['Spelers gehuurd',hired],['Huursom teruggekregen',recovered]])
 };
}
function reportHTML(w,t,selected=null){
 const table=items=>'<table>'+items.map(([a,b,,change])=>'<tr><td>'+esc(a)+'</td><td>'+esc(Number.isFinite(b)?change?modUiShared.changeCash49(b):cash(b):'Onbekend')+'</td></tr>').join('')+'</table>';
 const head='<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Financieel verslag</title><style>body{overflow-wrap:anywhere;margin:5% auto;padding:16px;max-width:740px;font:16px system-ui;color:#162338}header{background:#122938;color:#f5fff9;padding:20px;border-bottom:5px solid #21b993}h1{font-size:23px}h2{font-size:17px;margin-top:30px}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}td{padding:9px 3px;border-bottom:1px solid #d5e0e6}td+td{white-space:nowrap;text-align:right;font-weight:650}tr:last-child{background:#dcfaf1}section{break-inside:avoid}@media(max-width:390px){table,tbody{display:block}tr{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 9px;padding:9px 3px;border-bottom:1px solid #d5e0e6}td{padding:0;border:0}td:first-child{flex:1 1 7.5em;min-width:0}td+td{flex:none;margin-inline-start:auto}}</style>';
 function annual(ledger){
  return '<section><h2>Afgesloten boekjaar · S'+ledger.year+'</h2>'+table(modUiAccounts.yearRows49(ledger))+departmentNote35(ledger)+'</section>'+
   (ledger.balance9?'<section><h2>Balans en resultaat</h2>'+table(modUiAccounts.balance49(ledger.balance9))+'</section>':'<p>Voor dit boekjaar is geen balans bewaard.</p>');
 }
 if(selected)return head+'<header>Seizoen '+selected.year+'<h1>'+esc(t.name)+'</h1>Afgesloten jaarrekening</header>'+annual(selected)+'</html>';
 const rows=forecastRows(w,t);
 const ledger=t.ledger?.preEntry11?null:t.ledger;
 const prior=ledger?annual(ledger):'';
 const wages=t.roster.map(p=>[p.name,wage(p)*(p.loan?.share??1)]);
 for(const p of modWorldLoans.onLoan22(w,t)){
  wages.push([p.name+' · uitgeleend',wage(p)*(1-(p.loan.share??1))]);
 }
 const d=modWorldFinance.debt10(w,t);
 const credit=d.principal||d.overdraft||d.service||d.overdraftInterest?'<section><h2>Clubkrediet</h2>'+table([['Lening nu',d.principal],['Roodstand nu',d.overdraft],['Roodstandsrente dit jaar',d.overdraftInterest],...d.schedule.map(x=>['S'+x.year+' · '+cash(x.due)+' aflossing + '+cash(x.interest)+' rente',x.due+x.interest]),['Totale leenrente bij dit schema',d.schedule.reduce((s,x)=>s+x.interest,0)]])+'<p>Raming zonder extra aflossingen. De kasprognose bevat al de rente en aflossing van dit seizoen.</p></section>':'';
 const r=w.custom?null:modWorldLicence.report11(w,t),book=ledger?.year===w.year?ledger:t.flows;
 const licence=r?'<section><h2>Financieel toezicht · '+esc(modUiLicensing.status46(t,r))+'</h2>'+modUiLicensing.licenceLine347(w,t)+'<p>'+esc(r.reason)+'</p>'+table([['Vaste inkomsten al ontvangen',book?.fixed11||0],['Sponsorgeld ontvangen',book?.sponsor20||0],['Betaald trainersloon',book?.coachPaid11||0],['Achterstallig trainersloon',r.coachDue],...(r.settlement45?[['Ontslagvergoeding in overleg',r.settlement45]]:[]),['Betaald spelersloon',book?.playerPaid11||0],['Achterstallig spelersloon',r.playerDue],['Opeisbaar tekort',r.shortfall],['Ongedekt na vorderingen en kredietruimte',r.uncovered],['Vrije kas na lonen',r.available]])+'</section>':'';
 const estimate=rows.length?modUiAccounts.resultForecast347(w,t):null;
 const result=estimate?'<section><h2>Verwacht resultaat · S'+w.year+'</h2>'+
  (estimate.profit==null?'':table([...estimate.rows,['Verwacht resultaat',estimate.profit]]))+
  '<p>'+esc(estimate.note)+'</p></section>':'';
 const current=ledger?.year===w.year?'':'<section><h2>Ontvangsten en uitgaven · S'+w.year+'</h2>'+table([
  ['Saldo aan het begin van het seizoen',t.opening],...modUiAccounts.cashRows49(modUiAccounts.current49(t,w.year)).map(([k,n])=>[k,n,true,true]),['Clubkas nu',t.cash]
 ])+'</section>';
 const periods=modUiAccounts.months49(w,t).map(({label,rows})=>'<section><h2>Vierwekenoverzicht · '+label+'</h2>'+table(rows)+'</section>').join('');
 const transfers=transferLines49(w,t,(w.deals||[]).filter(d=>d.year===w.year));
 const deals=Array.from(transfers,([d,{day,parts}])=>parts.map(([kind,n],i)=>[
  d.name+' · '+(i===0?day+' · '+d.type+' · ':'')+kind,n,true,true])).flat();
 const html=head+'<header>Seizoen '+w.year+' · '+dateLabel(w)+'<h1>'+esc(t.name)+'</h1>Huidige kas · '+cash(t.cash)+'</header>'+(rows.length?'<section><h2>Prognose tot de seizoensafsluiting</h2>'+table([['Kas nu',t.cash],...rows,['Verwacht saldo aan het eind van het seizoen',budgetForecast(w,t).closing]])+departmentNote35(modWorldFinance.settlement(w,t))+'</section>':'')+result+current+periods+licence+credit+prior+
 (deals.length?'<h2>Transfers dit seizoen</h2><p>Boekingen per speler, vóór uitgestelde termijnen. Contractkosten, depot en termijncorrecties staan apart in het kasboek.</p>'+table(deals):'')+
 '<h2>Weekloon van de selectie</h2>'+table([...wages,['Totaal inclusief uitgeleende spelers',budgetForecast(w,t).weekly]])+'</html>';
 return html;
}
function downloadReport(w,t,selected=null){
 const html=reportHTML(w,t,selected);
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 a.download='Financien-'+t.id+'-S'+(selected?.year||w.year)+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

return {rentRoute49,invitation49,mailText49,secondOffice49,youthOffice49,mailCount49,transferLines49,transferSummary49,books49,bindMail32,category,contractOffer,downloadReport,forecastRows,letter,mailbox,moneyDesk,reportHTML,squadEstimate49,squadTable};
})();
