const row=(key,label,value)=>'<div class="fact345">'+icon(key)+'<span>'+esc(label)+'</span><b>'+esc(value)+'</b></div>';
const fold=(k,name,html,open=false)=>html?'<details class="fold345"'+(open?' open':'')+'><summary>'+icon(k)+esc(name)+'</summary><div>'+html+'</div></details>':'';
function directors345(w,t){
 const b=t.board20;
 if(!b)return '';
 return '<h3>'+esc(b.name)+'</h3><p>'+esc(t.owner20)+' · '+esc(modWorldDeals.vision20(b))+'</p>'+
  (modWorldDeals.controls42(w,t)?'<div class="board11"><h3>Koers van het bestuur</h3><div class="policy20">'+
   [['Risico','risk'],['Ambitie','ambition'],['Financieel inzicht','finance'],['Snel resultaat','immediate']].map(([label,key])=>
    '<div><small>'+label+'</small><b>'+Math.round(b[key]*100)+'/100</b><meter min="0" max="1" value="'+Number(b[key])+'"></meter></div>').join('')+
   '</div>'+boardDecision11(w,t.id)+'</div>':'');
}
function transfers345(w,t){
 // The news feed retains only the last 120 deals outside the user's
 // clubs. Prefer the career ledger and supplement legacy gaps from the feed.
 const list=[],seen=new Set();
 const key=d=>JSON.stringify([d.year,d.day,d.id,d.from,d.to,d.type,d.fee]);
 for(const [year,day,id,name,from,to,fee,type] of w.globe20?.transfers||[]){
  if(from!==t.id&&to!==t.id)continue;
  const item={year,day,id,name,from,to,fee,type};
  list.push(item);seen.add(key(item));
 }
 for(const d of w.deals||[])if((d.to===t.id||d.from===t.id)&&!seen.has(key(d)))list.push(d);
 list.sort((a,b)=>b.year-a.year||(b.day??-1)-(a.day??-1));
 if(!list.length)return '';
 const transfer=d=>{
  const incoming=d.to===t.id,other=incoming?d.from:d.to;
  const club=other==='free'?'Vrije markt':title(w,other);
  const partner=w.teams[other]||w.defunct22?.[other]?btn('clubview:'+esc(other),esc(club),'inlineClub345'):esc(club);
  const name=d.id&&w.globe20?btn('clubplayer345:'+esc(d.id),esc(d.name),'inlineClub345'):esc(d.name);
  const kind=['Huur','Verhuur'].includes(d.type)?incoming?'Gehuurd':'Verhuurd':d.type;
  return '<div class="trade345"><strong>'+name+'</strong><span>S'+d.year+(kind?' · '+esc(kind):'')+' · '+(incoming?'Van ':'Naar ')+partner+'</span><b>'+
   (Number.isFinite(d.fee)?modUiShared.cashSum49(d.fee):'–')+'</b></div>';
 };
 return list.slice(0,8).map(transfer).join('')+(list.length>8?'<details><summary>Oudere transfers</summary>'+list.slice(8).map(transfer).join('')+'</details>':'');
}
function club345(w,t,tab,rank){
 const P=modUiPrestige,id=esc(t.id),info=modDataIdentity.clubs[t.id]||modDataIdentity.former[t.id];
 const current=t.boss20||t.coachAppointment;
 const coach=current?.name||'Geen trainer bekend';
 const staff=(t.boss20&&w.globe20?btn('boss20:'+id,icon('staff')+'<span><small>Trainer</small><b>'+esc(coach)+'</b></span>'+icon('next'),'coach345'):
  current?.name?row('staff','Trainer',coach):'');
 const hiring=(t.coachingHistory||[]).map(h=>'<p>Seizoen '+h.year+' · '+esc(h.name)+' · '+esc(h.reason)+' · '+esc(styleName(h.style))+
  (Number.isFinite(h.fee)?' · aanstellingskosten '+cash(h.fee):'')+'</p>').join('');
 const facts=row('ground','Stadion',modWorldInvestment.name(t)||'Onbekend')+
  (!w.custom&&t.site37?row('seats','Capaciteit',modWorldFacilities.seats(t).toLocaleString('nl-NL')+' plaatsen'):'');
 const standing=(rank?'<button class="rank345" data-act="clubpage:'+id+':prestige">'+row('prestige','Clubprestige','#'+rank.rank+' · '+fmt(rank.total)+' pt')+'</button>':'')+
  (Number.isFinite(t.prestige)?row('badge','Spelreputatie',fmt(t.prestige)):'');
 const fans=!w.custom?P.supporters(w,t):'';
 const prev=info?.[4]||info?.[5]?'<h3>Vóór deze carrière</h3>'+[info[4],info[5]].filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join(''):'';
 const relation=id!==w.club&&!w.custom&&modWorldMarket.marketDesk49(w)?btn('clubpair49:'+id,'Clubrelatie','relation345'):'';
 return '<div class="prBody home345"><div class="pair345 facts345"><div>'+facts+'</div><div>'+standing+fans+'</div></div>'+
  '<div class="pair345 lead345">'+staff+form345(w,t)+'</div>'+ribbon345(w,t)+
  '<div class="more345">'+P.coaches(w,t,true,tab==='staff',hiring)+
  fold('work','Stadion en faciliteiten',P.facilities345(w,t)+P.kit49())+
  fold('badge','Clubkoers en bestuur',P.identity(w,t)+directors345(w,t),tab==='directie')+
  fold('book','Clubhistorie en rivalen',prev+(!w.custom?modUiRivalry.links(w,t):''))+
  fold('transfers','Transfers',transfers345(w,t))+'</div>'+
  (!w.custom?'<div class="watch345">'+modUiNews.followButton(w,t.id)+relation+'</div>':'')+'</div>';
}
