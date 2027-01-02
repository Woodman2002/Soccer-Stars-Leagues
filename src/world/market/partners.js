// A club agreement opens a contact. The only history of sporting trust is
// the ordinary record of completed loans. No rights attach to a player.
const partners49=(()=>{
 const D=modWorldDeals,L=modWorldLoans;
 const pair=(a,b)=>a<b?a+'/'+b:b+'/'+a;
 const entries=w=>Object.entries(w.partners49?.pairs||{});
 const club=(w,id)=>typeof id==='string'&&Object.hasOwn(w.teams,id)?w.teams[id]:null;
 const playable=(w,t)=>t&&!t.outside42&&!t.insolvent22&&t.withdrawn22!==w.year;
 const live=(w,x)=>!!x?.start&&x.until>=w.year;
 const open=(w,x)=>x?.invite?.year===w.year&&x.invite.expires>=w.day&&
  (!x.invite.user||D.controls42(w,x.invite.from));
 const book=w=>w.partners49??={pairs:{}};
 function remove(w,id){
  for(const [key] of entries(w))if(key.split('/').includes(id))delete w.partners49.pairs[key];
 }
 function office(w){
  if(!w||w.custom||!marketDesk49(w))return null;
  const t=club(w,w.club);
  return t&&D.controls42(D.world42(w),t)?t:null;
 }
 function barrier(w,t,u){
  if(!t)return 'Alleen de huidige trainer of een bevoegd eigenaarskantoor kan dit regelen.';
  if(!u||t===u||t.outside42||u.outside42)return 'Kies een andere club in deze carrière.';
  if(!playable(w,t)||!playable(w,u))return 'Een van de clubs is uit de competitie genomen.';
  if(D.linked21(w,t.id,u.id)||D.controls42(w,t)&&D.controls42(w,u))return 'De clubs moeten onafhankelijk van elkaar kunnen beslissen.';
  return '';
 }
 function other(key,id){
  const [a,b]=key.split('/');
  return a===id?b:b===id?a:null;
 }
 // Reopening talks requires a real change, even across a season boundary.
 // Keep one fingerprint per pair. Reordering the lineup and changing day
 // or desk do not constitute a new proposal.
 function context(w,t,u){
  const facts=(a,b)=>[a.id,a.board20?.year,a.board20?.day,a.board20?.name,a.division,
   a.academy,a.loanLinks27?.[b.id]?.[3],a.trades28?.[b.id],a.roster.filter(p=>p.contract>0&&p.coverSlot==null).map(p=>p.id).sort()];
  return hash(JSON.stringify(t.id<u.id?[facts(t,u),facts(u,t)]:[facts(u,t),facts(t,u)]));
 }
 function actions(w,t,u){
  const blocked=barrier(w,t,u);
  if(blocked)return {actions:[],blocked};
  if(w.finished)return {actions:[],blocked:'Bij de start van het nieuwe seizoen kun je weer overleggen.'};
  const x=w.partners49?.pairs[pair(t.id,u.id)],active=live(w,x);
  const a=active?['end']:[];
  let reason='';
  if(open(w,x)){
   if(x.invite.from===t.id)a.unshift('withdraw');
   else a.unshift('accept','decline');
  }else if(x?.invite)reason='Het voorstel is niet meer geldig.';
  else if(active&&x.until>w.year)reason='Verlengen kan in het laatste seizoen van de afspraak.';
  else if(x?.closed!=null&&x.closed===context(w,t,u))reason='De clubs hebben dit al besproken. Een andere selectie, nieuwe huurervaring of bestuurswissel kan aanleiding geven tot nieuw overleg.';
  else if(w.day>=end16(w))reason='Er is dit seizoen geen tijd meer voor een antwoord.';
  else a.unshift(active?'renew':'propose');
  return {actions:a,blocked:reason};
 }
 function change(w,t,u,action){
  const {actions:allowed,blocked}=actions(w,t,u);
  if(!allowed.includes(action))return {ok:false,message:blocked||'Dit voorstel is niet meer beschikbaar.'};
  const key=pair(t.id,u.id),rows=book(w).pairs;
  const x=rows[key]??={},active=live(w,x);
  let message;
  if(action==='propose'||action==='renew'){
   if(!active){delete x.start;delete x.until}
   delete x.closed;
   x.invite={from:t.id,year:w.year,day:w.day,expires:Math.min(end16(w),w.day+7),user:D.controls42(w,t)};
   message='Voorstel voor '+(active?'verlenging':'talentontwikkeling')+' naar '+u.name+' verstuurd. Antwoord mogelijk tot en met '+modWorldCareer.dateLabel(w,x.invite.expires)+'.';
  }else{
   delete x.invite;
   if(action==='accept'){
    if(!active)x.start=w.year;
    x.until=w.year+1;
    message='Samenwerking met '+u.name+' '+(active?'verlengd':'gestart')+' tot en met seizoen '+x.until+'.';
   }else{
    x.closed=context(w,t,u);
    if(action==='end'){
     delete x.start;delete x.until;
     message='Samenwerking met '+u.name+' beëindigd. Bestaande huurafspraken blijven geldig.';
    }else message='Voorstel '+(action==='withdraw'?'ingetrokken.':'afgewezen.')+(active?' De huidige afspraak loopt door tot en met seizoen '+x.until+'.':'');
   }
  }
  return {ok:true,message};
 }
 function reason(answer){
  return answer.link<0?'De onderlinge relatie weegt mee.':
   !answer.place&&!answer.receive?'De club ziet nu te weinig mogelijkheden voor jonge spelers.':
   'De club geeft voorrang aan andere plannen voor haar selectie.';
 }
 // The answering desk and the automatic round account for the same
 // existing partnerships and outgoing invitations. Neither charges this
 // particular conversation twice, including a proposed renewal.
 function workload(w){
  const load=new Map();
  function add(id,n){load.set(id,(load.get(id)||0)+n)}
  function include(a,b,x){
   if(live(w,x)){add(a,1);add(b,1)}
   else if(open(w,x))add(x.invite.from,.5);
  }
  function weigh(t,u,x){
   const active=Number(live(w,x));
   const busy=id=>Math.max(0,(load.get(id)||0)-active-Number(x?.invite?.from===id&&!active)*.5);
   return interest(w,t,u,busy(t.id)+busy(u.id)*.5);
  }
  return {weigh,include,add};
 }
 function act(w,id,action){
  const t=office(w);
  if(!t)return {ok:false,message:barrier(w,null,null)};
  const world=D.world42(w),u=club(world,id);
  if(action==='accept'&&actions(world,t,u).actions.includes(action)){
   const {weigh,include}=workload(world);
   for(const [key,x] of entries(world)){
    const [a,b]=key.split('/');
    if(!barrier(world,club(world,a),club(world,b)))include(a,b,x);
   }
   // The user has just chosen for t. Only the independent sender can
   // reconsider. A withdrawal is a completed decision and must be saved.
   const x=world.partners49.pairs[pair(t.id,u.id)],sender=weigh(u,t,x);
   if(!(sender.score>0)){
    const result=change(world,u,t,'withdraw');
    if(!result.ok)return result;
    const message=u.name+' trekt het voorstel in. '+reason(sender)+
     (live(world,x)?' De huidige afspraak loopt door tot en met seizoen '+x.until+'.':'');
    note(world,'Clubpartners · '+message,t.id);
    return {ok:true,withdrawn:true,message};
   }
  }
  return change(world,t,u,action);
 }
 const prospect=p=>p.age<=22&&p.contract>0&&!p.loan&&p.coverSlot==null&&!p.young42;
 const stage=(w,t)=>w.strength?.[t.country]?.[t.division]??t.prestige;
 // Estimate the chance of a loan from public appearances and roster size.
 // The other club's private ranking and the player's demands stay private.
 function opening(w,t,p){
  if(p.available20===w.year)return 1;
  const recent=p.mood17?.recent;
  if(recent?.length)return 1-recent.reduce((s,n)=>s+n,0)/recent.length;
  return Math.max(0,1-5/Math.max(1,t.roster.length));
 }
 function fit(gap){
  return 1/(1+(gap/15)**2)/(1+Math.exp(-(gap+3)/5));
 }
 // Compare the quality of our own bench against the other competition.
 // Their prospective players are known by public track record alone.
 function interest(w,t,u,load){
  const staff=D.staff20(t),board=t.board20||{};
  const youth=((board.youth??.5)+staff.youth/100)/2;
  const own=t.roster.filter(p=>p.contract>0&&p.coverSlot==null).sort((a,b)=>overall(b)-overall(a));
  const edge=own[4]?overall(own[4]):stage(w,t);
  const develop=(modWorldFacilities.effective(u,'training')/10+(u.manager??50)/100)/2;
  const there=stage(w,u);
  const room=Math.min(1,Math.max(0,own.length-5)/2);
  const need=1+Math.max(0,7-own.length)/5+(board.immediate??.5);
  const pupils=t.intake14?.year===w.year?t.intake14.players.length:0;
  const competition=own.slice(5).filter(prospect).length+pupils;
  const crowded=1+Math.max(0,own.length-6)*.18+competition*youth/4;
  let place=0,receive=0;
  if(!banned(u,w.year))for(const [i,p] of own.entries()){
   if(!prospect(p)||p.contract<=1||agreement14(w,p))continue;
   const gap=overall(p)-there;
   const current=p.mood17?.recent?.length?D.rate17(p):i<5?1:0;
   // A good academy elsewhere does not create extra match time for
   // someone who already plays more at home.
   const extra=Math.max(0,fit(gap)-current);
   place=Math.max(place,extra*room*(.5+develop)*(.5+youth));
  }
  if(!banned(t,w.year))for(const p of u.roster){
   if(!prospect(p))continue;
   const gap=modWorldRecruitment.signal42(w,p,u)-edge;
   // A good fit matters more than a famous badge. A club with a full
   // group and its own youngsters has less room for borrowed players.
   receive=Math.max(receive,fit(gap)*opening(w,u,p)*need/crowded);
  }
  const link=modWorldPrices.bond28(w,t,u);
  const cost=(1+load)*(.24+.20*(1-staff.social/100))+(t.country===u.country?0:.07);
  // Each direction must be useful on its own. Two clubs looking only
  // to borrow cannot offer each other a development opportunity.
  const lend=place*(1+link)-cost,borrow=receive*(1+link)-cost;
  return {score:Math.max(lend,borrow),lend,borrow,place,receive,link};
 }
 // A nomination replaces a contact on the existing loan desk. It is
 // never a new dossier, a scouting report or a promise to negotiate.
 function candidate(w,buyer,offers,seen,reader){
  if(!windowOpen(w)||banned(buyer,w.year)||L.availablePlaces(w,buyer)<=0||!L.hasLoanFixtures14(w,buyer))return;
  let best,score=0;
  const level=stage(w,buyer);
  for(const row of offers){
   const {p,t}=row;
   if(!prospect(p)||seen?.has(p.id)||!L.canLend29(w,t,p)||(!reader||reader===t)&&L.pendingLoan44(w,t,p)||
      p.contract===1&&!L.hasLoanFixtures14(w,buyer,w.day,L.halfLoanEnd42(w)))continue;
   // Ordinary contacts already cover known names. A human looking at
   // their own players may not consult the opponent's private watchlist.
   // Saving the suggestion for later is not a new conversation.
   if((!reader||reader===buyer)&&modWorldRecruitment.known42(w,buyer,p,t,false))continue;
   const gap=modWorldRecruitment.signal42(w,p,t)-level;
   const rank=fit(gap)*opening(w,t,p)*(1+(22-p.age)/10);
   if(!rank)continue;
   if(rank>score||rank===score&&p.id<best.p.id){best=row;score=rank}
  }
  return best;
 }
 function mutual49(w,a,b){
  return live(w,w.partners49?.pairs[pair(a.id,b.id)])&&!barrier(w,a,b);
 }
 function tip(w,buyer,offers,seen){
  if(!w.partners49||w.custom||w.finished||!D.validOffice49(w)||!buyer||club(w,buyer.id)!==buyer)return;
  w=D.world42(w);
  const partners=new Set();
  for(const [key,x] of entries(w)){
   if(!live(w,x))continue;
   const id=other(key,buyer.id);
   if(id&&!barrier(w,buyer,club(w,id)))partners.add(id);
  }
  if(!partners.size)return;
  return candidate(w,buyer,offers.filter(x=>partners.has(x.t.id)&&club(w,x.t.id)===x.t),seen);
 }
 function idea(w,t,u){
  // A user can start a normal loan enquiry in either direction. A name
  // is public. Do not reveal willingness, potential, fees or secret bids.
  const directions=[[u,t],[t,u]];
  directions.sort(([a,b],[c,d])=>fit(stage(w,c)-stage(w,d))-fit(stage(w,a)-stage(w,b)));
  for(const [from,to] of directions){
   const suggestion=candidate(w,to,from.roster.map(p=>({p,t:from})),undefined,t);
   if(suggestion){
    const {id,name,age}=suggestion.p;
    return {id,name,age,from:from.id,to:to.id};
   }
  }
  return null;
 }
 function view(w,id){
  const t=office(w);
  w=D.world42(w);
  const u=club(w,id),access=actions(w,t,u);
  const result={clubId:t?.id??null,id,active:false,start:null,until:null,from:null,expires:null,
   renewal:false,reason:'',history:{trust:0,n:0},tip:null,...access};
  if(barrier(w,t,u))return result;
  const x=w.partners49?.pairs[pair(t.id,u.id)],active=live(w,x);
  const reason=active?'De clubs kunnen elkaar jonge profs voorstellen. Voor elke huur beslissen beide clubs en de speler opnieuw.':
   'De clubs kunnen samen zoeken naar wedstrijdminuten voor jonge profs. Een voorstel kan van beide kanten komen.';
  if(active)Object.assign(result,{active,start:x.start,until:x.until,tip:w.finished?null:idea(w,t,u)});
  if(!w.finished&&open(w,x))Object.assign(result,{from:x.invite.from,expires:x.invite.expires,renewal:active});
  return {...result,history:L.memory27(w,t,u),reason};
 }
 function list(w){
  const t=office(w);
  if(!t)return [];
  return entries(w).filter(([,x])=>live(w,x)||open(w,x)).map(([key])=>other(key,t.id))
   .filter(Boolean).map(id=>view(w,id)).filter(row=>row.active||row.from);
 }
 // A deadline belongs to the invitation itself, even when the recipient
 // no longer has the original news item. Do not compute player tips here.
 function replies49(w){
  if(w.custom||w.finished||!D.validOffice49(w))return [];
  w=D.world42(w);
  const due=[];
  for(const [key,x] of entries(w)){
   if(!open(w,x)||x.invite.day>w.day)continue;
   const sender=x.invite.from,id=other(key,sender);
   if(!D.controls42(w,id))continue;
   const u=club(w,sender);
   if(!barrier(w,club(w,id),u))
    due.push({kind:'partner',club:id,sender,name:u.name,day:x.invite.expires,renewal:live(w,x)});
  }
  return due;
 }
 function invitation(w,t,x){
  return t.name+(x.start?' wil de samenwerking verlengen.':' wil samenwerken aan talentontwikkeling.')+
   ' Reageer uiterlijk '+modWorldCareer.dateLabel(w,x.invite.expires)+'.';
 }
 // The inbox retains the original recipient, season and sending day. A
 // later invitation from the same club never reopens an earlier letter.
 function deadline(w,n){
  if(w.custom||w.finished||n.year!==w.year||n.day>w.day||n.day+7<w.day||!D.controls42(w,n.office32))return null;
  w=D.world42(w);
  const receiver=club(w,n.office32);
  for(const [key,x] of entries(w)){
   const q=x.invite;
   if(!q||q.day!==n.day||other(key,n.office32)!==q.from||!open(w,x))continue;
   const sender=club(w,q.from);
   if(barrier(w,receiver,sender)||n.msg!=='Clubpartners · '+invitation(w,sender,x))continue;
   return {type:'partner',id:q.from,office32:n.office32,until:q.expires};
  }
  return null;
 }
 // A club reviews contacts when planning the early window and again
 // after short loans return. Its existing network consumes attention.
 // Keep this draw separate from the transfer and match random streams.
 function day(w){
  if(!w||w.custom||w.finished||!w.globe20||D.world42(w)!==w)return [];
  const state=book(w),rows=state.pairs,messages=[];
  if(state.year===w.year&&state.day===w.day)return [];
  state.year=w.year;state.day=w.day;
  const tell=(id,text)=>{
   if(D.controls42(w,id))messages.push({office32:id,msg:'Clubpartners · '+text});
  };
  const {weigh,include,add}=workload(w);
  const replies=[];
  for(const [key,x] of entries(w)){
   const [a,b]=key.split('/'),t=club(w,a),u=club(w,b);
   if(barrier(w,t,u)){
    if(t&&u&&(x.start||x.invite)){
     tell(a,'Het overleg met '+u.name+' stopt omdat de clubs niet meer onafhankelijk kunnen deelnemen.');
     tell(b,'Het overleg met '+t.name+' stopt omdat de clubs niet meer onafhankelijk kunnen deelnemen.');
    }
    delete rows[key];continue;
   }
   if(x.start&&!live(w,x)){
    tell(a,'De afspraak met '+u.name+' is afgelopen.');
    tell(b,'De afspraak met '+t.name+' is afgelopen.');
    delete x.start;delete x.until;
    if(x.closed==null&&!x.invite){delete rows[key];continue}
   }
   if(x.invite&&!open(w,x)){
    tell(a,'Het voorstel tussen '+t.name+' en '+u.name+' is verlopen.');
    tell(b,'Het voorstel tussen '+t.name+' en '+u.name+' is verlopen.');
    delete x.invite;x.closed=context(w,t,u);
   }
   // Recheck the facts before any new proposal. Discard obsolete records
   // at the opening of a season instead of rechecking all squads daily.
   if(w.day===0&&x.closed!=null&&x.closed!==context(w,t,u)){
    delete x.closed;
    if(!x.start){delete rows[key];continue}
   }
   include(a,b,x);
   if(!x.invite)continue;
   const sender=x.invite.from,receiver=other(key,sender);
   if(x.invite.day<w.day&&!D.controls42(w,receiver))
    replies.push({t:club(w,receiver),u:club(w,sender),x});
  }
  // An incoming message by itself never occupies the recipient's staff.
  // Compare simultaneous invitations before accepting any of them.
  for(const item of replies)item.value=weigh(item.t,item.u,item.x).score;
  replies.sort((a,b)=>b.value-a.value||a.t.id.localeCompare(b.t.id)||a.u.id.localeCompare(b.u.id));
  for(const {t,u,x} of replies){
   const active=live(w,x),answer=weigh(t,u,x);
   // A human's invitation is their own judgement. For two autonomous
   // desks compare their stated needs, including changes since yesterday.
   const sender=D.controls42(w,u)?null:weigh(u,t,x);
   const accept=sender?answer.lend>0&&sender.borrow>0||answer.borrow>0&&sender.lend>0:answer.score>0;
   if(!change(w,t,u,accept?'accept':'decline').ok)continue;
   if(!active){
    add(u.id,-.5);
    if(accept){add(t.id,1);add(u.id,1)}
   }
   tell(u.id,t.name+(accept?(active?' verlengt de samenwerking':' gaat akkoord met de samenwerking')+' tot en met seizoen '+x.until+'.':
    ' wijst het voorstel af. '+reason(answer)+(active?' De huidige afspraak loopt door.':'')));
  }
  const clubs=Object.values(w.teams).filter(t=>playable(w,t)).sort((a,b)=>a.id.localeCompare(b.id));
  for(const t of clubs){
   if(D.controls42(w,t)||w.day>=end16(w))continue;
   const seed=w.seed+'/'+w.year+'/'+t.id+'/partners';
   if(w.day!==hash(seed)%20&&w.day!==L.halfLoanEnd42(w)+hash(seed+'/return')%60)continue;
   const known=new Set([...Object.keys(t.loanLinks27||{}),...Object.keys(t.trades28||{})]);
   for(const [key,x] of entries(w)){
    if(!live(w,x))continue;
    const id=other(key,t.id);
    if(!id)continue;
    const u=club(w,id),rating=weigh(t,u,x);
    if(rating.link<0&&rating.score<0){
     change(w,t,u,'end');add(t.id,-1);add(id,-1);
     tell(id,t.name+' stopt de samenwerking. De onderlinge relatie weegt mee. Lopende huurcontracten blijven geldig.');
    }else known.add(id);
   }
   const index=random(hash(seed+'/'+w.day)),reach=2+Math.floor(D.staff20(t).market/34);
   const local=clubs.filter(u=>u.country===t.country&&u!==t);
   for(let i=0;i<reach;i++){
    const network=local.length&&index()>D.staff20(t).market/100?local:clubs;
    known.add(network[Math.floor(index()*network.length)].id);
   }
   let best;
   for(const id of known){
    const u=club(w,id);
    if(!u||t===u)continue;
    const x=rows[pair(t.id,id)],active=live(w,x),action=active?'renew':'propose';
    if(!actions(w,t,u).actions.includes(action))continue;
    const rating=weigh(t,u,x);
    if(rating.score>0&&(!best||rating.score>best.score))best={u,action,score:rating.score};
   }
   if(!best||!change(w,t,best.u,best.action).ok)continue;
   const x=rows[pair(t.id,best.u.id)];
   if(!x.start)add(t.id,.5);
   tell(best.u.id,invitation(w,t,x));
  }
  return messages;
 }
 function valid(w){
  const s=w.partners49;
  if(s===undefined)return true;
  const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const number=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  if(w.custom||!object(s)||!object(s.pairs))return false;
  if(s.year!==undefined||s.day!==undefined){
   if(!number(s.year,1,w.year)||!number(s.day,0,s.year===w.year?w.day:320))return false;
  }
  for(const [key,x] of Object.entries(s.pairs)){
   const [a,b]=key.split('/');
   if(!club(w,a)||!club(w,b)||a===b||key!==pair(a,b)||!object(x))return false;
   if(x.start!==undefined||x.until!==undefined){
    if(!number(x.start,1,w.year)||!number(x.until,x.start+1,w.year+1))return false;
   }
   if(x.invite!==undefined){
    const q=x.invite;
    if(!object(q)||q.from!==a&&q.from!==b||typeof q.user!=='boolean'||!number(q.year,1,w.year)||
       !number(q.day,0,q.year===w.year?w.day:319)||!number(q.expires,q.day+1,Math.min(320,q.day+7))||
       q.year===w.year&&q.expires!==Math.min(end16(w),q.day+7)||x.start&&x.until!==q.year)return false;
   }
   if(x.closed!==undefined&&(!number(x.closed,0,4294967295)||x.invite))return false;
   if(!x.start&&!x.invite&&x.closed===undefined)return false;
  }
  return true;
 }
 return {day,view,list,act,tip,mutual49,valid,remove,deadline,replies49,opening};
})();
