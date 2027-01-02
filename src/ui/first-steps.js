// ui/first-steps.js
const modUiFirstSteps=(()=>{
const {$,byId,esc,cash,modal}=modUiShared;
const {createMatch,substitute,remainingSubs}=modCoreMatch;
const {teamFrom,effective12}=modCorePlayers;
const {bindPad,report}=modUiShotMeasurement;
const {proposal,negotiate20,roles17}=modWorldDeals;
const {offer,settleOffers,resolve28}=modWorldMarket;
const names=['Schot','Wissel','Transfer'];
const exerciseSeed=23901;
const button=(key,label,emphasis='')=>'<button type="button" class="'+emphasis+'" data-learn="'+key+'">'+label+'</button>';
const action=(key,label)=>button(key,label,'primary');
const fmt=n=>n.toFixed(1).replace('.',',');
const feedback=(message,links)=>'<div class="learnOutcome" role="status">'+message+'</div><div class="learnLinks">'+links+'</div>';

// This isolated dressing room uses the match's own eligibility, substitutions,
// player effects and remaining allowance. Nothing is attached to liveState.
function dressingRoom(){
 const t=teamFrom(byId.c0,exerciseSeed);
 t.roster[0].fit=52;
 return createMatch(t,teamFrom(byId.c1,exerciseSeed),{seed:exerciseSeed,first:0});
}
function change(m){
 const {roster}=m.teams[0];
 const row=p=>{
  const v=effective12(p);
  return esc(p.name)+' · '+modUiShared.fitness49(p.fit)+'% fit · precisie '+Math.round(v.aim);
 };
 const choices=indices=>indices.map(i=>'<option value="'+i+'">'+row(roster[i])+'</option>').join('');
 const bench=roster.map((p,i)=>i).filter(i=>!m.on[0].includes(i));
 return '<h3>Breng een frisse speler in</h3><p>Een van je vijf is nog maar 52% fit. Vergelijk ook hun precisie. Je mag wisselen als je aan zet bent.</p>'+
  '<label>Van het veld<select id="learnOut">'+choices(m.on[0])+'</select></label>'+
  '<label>Van de bank<select id="learnIn">'+choices(bench)+'</select></label>'+
  '<p id="learnCompare" aria-live="polite"></p>'+action('replace','Wissel bevestigen');
}

// A local world is created only on the transfer exercise. It has no link to a
// save, worker or clock. Query the same terms the player sees on opening talks.
function applicant(w){
 const t=w.teams[w.club],candidates=w.free.filter(p=>p.age<=23);
 for(const p of candidates){
  const q=negotiate20(w,t,p,proposal(w,t,p,null,3),{});
  if(q?.willing&&q.fee>0&&modWorldMarket.permitBid11(w,t,0,q.fee,q.weekly).ok)return {p,q};
 }
 return null;
}
function transfer(w,{p,q}){
 const t=w.teams[w.club];
 return '<h3>Haal je eerste versterking</h3><p>Op de transfermarkt vind je onder <b>Vrij</b> spelers zonder club. Je betaalt geen transfersom. De speler wil wel loon en tekengeld.</p>'+
  '<div class="learnPlayer"><b>'+esc(p.name)+' · '+p.age+' jaar</b><small>'+esc(modUiClubStart.freeReason(p))+'</small>'+
  '<p>'+esc(roles17[q.role])+' · '+modUiShared.quantity(q.years,'seizoen','seizoenen')+' · '+cash(q.fee)+' tekengeld</p></div>'+
  '<label>Kies je loonbod per week<select id="learnPay">'+[1,.9,1.1].map((factor,i)=>{
   const amount=modWorldDeals.euros17(q.weekly*factor);
   return '<option value="'+amount+'">'+cash(amount)+' · '+['voorstel','10% minder','10% meer'][i]+'</option>';
  }).join('')+'</select></label><p>Clubkas '+cash(t.cash)+'</p><p id="learnCompare" aria-live="polite"></p>'+
  action('bid','Bod uitbrengen')+'<small>We vragen vandaag antwoord. De speler beslist zelf.</small>';
}
function bid(w,{p,q},weekly){
 const t=w.teams[w.club],cashBefore=t.cash;
 if(!offer(w,'free',p.id,0,q.years,0,q.role,weekly,{today14:true,sign28:q.fee}))return {signed:false,reason:'Dit bod kan niet worden uitgebracht. Controleer het loon en de voorwaarden.'};
 settleOffers(w);resolve28(w);resolve28(w,true);
 const counter=w.offers.find(o=>o.id===p.id)?.personal17;
 if(!t.roster.some(x=>x.id===p.id))return {signed:false,reason:counter?'Tegenbod ontvangen. Hij vraagt '+cash(counter)+' per week. In je carrière vind je dit onder Transfers → Tegenbod.':
  w.offers.some(o=>o.id===p.id)?'Je bod ligt bij de speler. Een verzoek om vandaag te beslissen garandeert geen handtekening.':'De speler tekent niet. Je hebt geen tekengeld betaald.'};
 return {signed:true,spent:cashBefore-t.cash,left:t.cash};
}

const chapters=[[0,'Het spel'],[3,'De wedstrijd'],[4,'Je carrière'],[5,'Andere spelmodi']];
const progressKey='ssl.lessons.v1';
function readProgress(){
 try{
  const {done,page}=JSON.parse(localStorage.getItem(progressKey)||'{}');
  if(Array.isArray(done)&&Number.isInteger(page)&&page>=0&&page<=5)
   return {page,done:new Set(done.filter(i=>Number.isInteger(i)&&i>=0&&i<=5))};
 }catch{}
 return {page:0,done:new Set()};
}
function plan(w,{p,q}){
 const t=w.teams[w.club];
 return '<h3>Wat kun je vandaag betalen?</h3><p>'+esc(p.name)+' vraagt '+cash(q.fee)+' tekengeld en '+cash(q.weekly)+' per week. In de kas zit '+cash(t.cash)+'.</p>'+
  '<label>Probeer een bedrag aan tekengeld in euro<input id="learnSign" inputmode="numeric" value="'+modUiShared.amountText42(q.fee)+'"></label>'+
  '<p>Tel het loon voor 52 weken apart mee. Controleer ook een hoger bedrag om te zien wat de club kan dragen.</p>'+
  action('check','Controleer de betaling')+'<div role="status" id="learnBudget"></div>'+button('restore','Gevraagd bedrag terugzetten');
}
function open(finished){
 const d=$('#sheet');
 const parent=d.open?[...d.childNodes]:null,scroll=d.scrollTop;
 const saved=readProgress(),done=saved.done,history=[];
 modal('Zelf proberen','<section id="learn"><div class="learnTop"><select aria-label="Kies een les" id="learnChapter">'+
  chapters.map(([i,title])=>'<option value="'+i+'">'+title+'</option>').join('')+'</select>'+button('skip','Overslaan')+
  '</div><nav aria-label="Kies een oefening">'+names.map((n,i)=>button(i,'<span>'+(done.has(i)?'✓':i+1)+'</span>'+n)).join('')+'</nav><div id="learnStage"></div>'+
  '<div class="learnFoot">'+button('back','← Terug')+'<small id="learnNote"></small></div></section>');
 const root=$('#learn'),stage=$('#learnStage'),chapter=$('#learnChapter'),note=$('#learnNote');
 let pad,match,world,deal,page,attempt,sequence=0;
 function save(){
  note.textContent=page<3?'± 3 min · los van je carrière':'Je oefent los van je carrière';
  for(const [i,opt] of [...chapter.options].entries()){
   const key=chapters[i][0];
   opt.textContent=chapters[i][1]+((key===0?[0,1,2]:[key]).every(n=>done.has(n))?' ✓':'');
  }
  try{localStorage.setItem(progressKey,JSON.stringify({page,done:[...done]}))}
  catch{note.textContent='Lesvoortgang kan op dit apparaat niet worden bewaard.'}
 }
 chapter.onchange=()=>show(+chapter.value);
 function cancel(){
  sequence++;pad?.dispose();pad=null;world=match=deal=null;
  d.removeEventListener('close',cancel);
 }
 function leave(){
  cancel();
  if(parent){d.replaceChildren(...parent);modUiShared.sheetPalette346(d);d.scrollTop=scroll}else d.close();
  finished?.();
 }
 function mark(){
  done.add(page);save();if(page<3)root.querySelector('[data-learn="'+page+'"] span').textContent='✓';
 }
 function taps(node){for(const b of node.querySelectorAll('button[data-learn]'))modUiShotInput.bindActionTap(b)}
 taps(root);
 function screen(html){
  stage.innerHTML=html;taps(stage);d.scrollTop=0;
 }
 function show(index,back=false){
  if(page!=null&&page!==index&&!back)history.push(page);
  const request=++sequence;
  chapter.value=String(index<3?0:index);
  root.querySelector('nav').hidden=index>=3;
  pad?.dispose();pad=null;world=match=deal=attempt=null;page=index;save();
  for(const [i,tab] of root.querySelectorAll('nav button').entries())tab.setAttribute('aria-current',i===page?'step':'false');
  if(index===0){
   const goal=modUiShotMeasurement.target(0);
   screen('<div id="learnHow"><h3>Richt je eerste schot</h3><p>Trek de schijf omlaag tot 30% kracht. Laat los om naar de groene ring te schieten.</p></div>'+
    '<output id="learnPower">Gevraagd · 30%</output><canvas aria-label="Trek de schijf in het midden omlaag" width="516" height="516"></canvas><div id="learnReply"></div>');
   const power=$('#learnPower'),reply=$('#learnReply');
   pad=bindPad(stage.querySelector('canvas'),{
    goal:()=>goal,
    preview:a=>{if(a)power.textContent='Gevraagd 30% · jij '+Math.round(a.power*100)+'%';else if(!attempt)power.textContent='Gevraagd · 30%'},
    submit:s=>{attempt=report([s]).schoten[0];power.textContent='Je schot · '+Math.round(s.power*100)+'%'},
    ready:()=>{
     if(!attempt)return;
     mark();
     const miss=attempt.schijfFoutGraden;
     const line=Math.abs(miss)<.05?'Recht omhoog':fmt(Math.abs(miss))+'° '+(miss<0?'linksom':'rechtsom')+' van het doel';
     const hint=Math.abs(attempt.foutProcentpunt)<2?'Je zat dicht bij 30%.':attempt.foutProcentpunt>0?'Trek iets minder ver voor minder kracht.':'Trek verder voor meer kracht.';
     reply.innerHTML=feedback('<b>'+line+'</b>. '+hint,button(0,'Nog eens')+action(1,'Naar wissel')+button(3,'Kaats oefenen'));
     taps(reply);$('#learnHow').hidden=true;d.scrollTop=0;reply.scrollIntoView({block:'nearest'});
    }
   });
  }else if(index===3){
   screen(modUiLessonPitch.html+'<div class="learnLinks">'+button(3,'Opnieuw')+action(1,'Naar wissel')+'</div>');
   pad=modUiLessonPitch.run(stage,dressingRoom(),mark);
  }else if(index===5){
   screen('<h3>Welke spelmodus kies je?</h3><p>Je bent met vier vrienden en wilt op één telefoon spelen. Iedereen wil de beker kunnen winnen.</p>'+
    button('single','Los duel')+button('together','Vriendenbeker')+button('training','Oefenveld')+
    '<div id="learnChoice" role="status"></div><p>Met Samen spelen geef je het toestel na elke beurt door. In Eigen competitie kies je zelf de clubs. In het Landentoernooi vertegenwoordig je een land.</p>');
  }else if(index===1){
   match=dressingRoom();
   screen(change(match));
   const compare=()=>{
    const [out,sub]=[$('#learnOut'),$('#learnIn')].map(field=>match.teams[0].roster[+field.value]);
    $('#learnCompare').textContent='Fitheid '+out.fit+'% → '+sub.fit+'%. Na een wissel kan de speler die eruit gaat niet meer terugkomen.';
   };
   $('#learnOut').onchange=$('#learnIn').onchange=compare;compare();
  }else{
   screen('<p role="status">Oefenclub en transfermarkt voorbereiden…</p>');
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(sequence!==request||!d.open||!root.isConnected||world)return;
    world=modWorldCareer.createWorld('c0',exerciseSeed);
    deal=applicant(world);
    if(!deal){screen('<p>Geen passend voorstel beschikbaar.</p>'+button('skip','Terug'));return}
    if(index===4){screen(plan(world,deal));return}
    screen(transfer(world,deal));
    const input=$('#learnPay');
    const compare=()=>$('#learnCompare').textContent='Na ondertekening blijft '+cash(world.teams[world.club].cash-deal.q.fee)+' in kas. Eerste jaar · '+cash(deal.q.fee+52*Number(input.value))+' aan tekengeld en 52 weken loon.';
    input.onchange=compare;compare();
   }));
  }
 }
 root.onclick=e=>{
  const selected=e.target.closest('button[data-learn]')?.dataset.learn;
  if(!selected)return;
  if(selected==='skip')leave();
  else if(selected==='back')history.length?show(history.pop(),true):page?show(page-1,true):leave();
  else if(['0','1','2','3','4','5'].includes(selected))show(+selected);
  else if(page===5){
   if(selected==='together'){
    mark();
    $('#learnChoice').textContent='Goed gekozen. In de Vriendenbeker spelen twee tot zes mensen op hetzelfde toestel. Kies die tegel in het hoofdmenu.';
   }else $('#learnChoice').textContent=selected==='single'?'In een los duel speel je tegen één tegenstander. Zoek een toernooi voor meerdere spelers.':'Op het oefenveld herhaal je een positie. Zoek een toernooi voor meerdere spelers.';
  }else if(page===4&&deal){
   const {q}=deal,field=$('#learnSign'),out=$('#learnBudget');
   if(selected==='restore'){
    field.value=modUiShared.amountText42(q.fee);out.textContent='Het gevraagde bedrag staat weer klaar.';return;
   }
   const fee=modUiShared.readAmount42(field.value,1000),t=world.teams[world.club];
   if(!Number.isFinite(fee)){out.textContent='Vul een bedrag in hele duizenden euro’s in.';return}
   const allow=modWorldMarket.permitBid11(world,t,0,fee,q.weekly);
   if(!allow.ok){out.textContent=allow.reason+' Verlaag het tekengeld of zet het gevraagde bedrag terug.';return}
   mark();
   out.innerHTML=feedback('De betaling is gedekt. De kas zou nog '+cash(t.cash-fee)+' bevatten. Reken voor 52 weken op '+cash(q.weekly*52)+' loon. De speler moet nog akkoord gaan.',action(2,'Naar oorspronkelijk aanbod'));
   taps(out);
  }
  else if(selected==='replace'&&match){
   const slot=match.on[0].indexOf(+$('#learnOut').value),sub=+$('#learnIn').value;
   if(!substitute(match,0,slot,sub))return;
   mark();
   const p=match.teams[0].roster[sub];
   screen('<h3>Wissel gelukt</h3>'+feedback('<b>'+esc(p.name)+'</b> speelt nu mee. Je hebt nog '+modUiShared.quantity(remainingSubs(match,0),'wissel')+'. In een wedstrijd vind je de wisselknop bij je team.',button(1,'Nog eens')+action(2,'Naar transfer')));
  }else if(selected==='bid'&&deal){
   const answer=bid(world,deal,+$('#learnPay').value);
   mark();
   const title=answer.signed?'Contract getekend':'Bod beoordeeld';
   const message=answer.signed?'<b>'+esc(deal.p.name)+'</b> hoort nu bij je selectie. Na '+cash(answer.spent)+' tekengeld is er '+cash(answer.left)+' in kas. Zijn loon komt daar later nog af.':esc(answer.reason);
   const next=names.findIndex((_,i)=>!done.has(i));
   screen('<h3>'+title+'</h3>'+feedback(message,button(2,'Opnieuw bieden')+(next===-1?action('skip','Klaar')+button(3,'Verder naar de wedstrijd'):action(next,'Naar '+names[next].toLowerCase())))+
    '<p>Je eigen carrière en schotmeting zijn ongewijzigd. Je kunt later opnieuw oefenen via het hoofdmenu.</p>');
   world=deal=null;
  }
 };
 d.addEventListener('close',cancel);show(saved.page);
}
return {open,dressingRoom,applicant,bid};
})();
