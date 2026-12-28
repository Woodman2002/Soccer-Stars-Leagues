function finance31(t,b,f,closed){
 const year=closed?t.ledger:null,snap=year?.balance9||modWorldFinance.snapshot9(w,t);
 const forecast=closed?year.closing:b?.closing;
 const q=modWorldLicence.report11(w,t),cap=modWorldFinance.credit9(w,t);
 const flows=[];
 modUiAccounts.movements(f,(_,n)=>{if(Number.isFinite(n))flows.push(n);return ''});
 if(closed)flows.push(f.income,f.merit,f.transition,-f.payroll,-f.operating,-f.maintenance,-f.interest,-f.fine,f.other);
 const total=sign=>flows.filter(n=>Number.isFinite(n)&&n*sign>0).reduce((a,n)=>a+n*sign,0);
 const incoming=total(1),outgoing=total(-1),diff=t.cash-(closed?year.opening:t.opening??t.cash);
 const reconcile=Number.isFinite(diff)&&Math.abs(incoming-outgoing-diff)<.002;
 const item=(act,title,n)=>btn('go15:Geld:'+act,'<small>'+title+'</small><b class="'+(n<0?'minus21':'')+'">'+(Number.isFinite(n)?cash(n):'–')+'</b>','stat31');
 const data=(t.period9?.year===w.year?t.period9.balances:[]).filter(v=>v&&Number.isFinite(v[1])&&v[0]<w.day).map(x=>[x[0],x[1]]);
 if(!data.length&&w.day>0&&Number.isFinite(t.opening))data.push([0,t.opening]);
 data.push([w.day,t.cash]);
 const values=data.map(x=>x[1]),min=Math.min(...values),max=Math.max(...values);
 const y=n=>max===min?31:57-50*(n-min)/(max-min);
 const points=data.map(([day,n])=>[6+(day-data[0][0])*308/Math.max(1,w.day-data[0][0]),y(n)]);
 const chart=data.length>1?'<svg class="trend31" viewBox="0 0 320 66" role="img" aria-label="Clubkas van '+cash(values[0])+' naar '+cash(t.cash)+'">'+
 (min<0&&max>0?'<path stroke="#ffb57d" stroke-dasharray="4 5" d="M0 '+y(0)+'h320"/>':'')+
 '<path d="M'+points.join(' L')+' V65 H6Z" fill="#70f1ce18"/><polyline fill="none" stroke="#7cf5cd" stroke-width="2.8" points="'+points.join(' ')+'"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#c6ffeb"><title>'+dateLabel(w,data[i][0])+' · '+cash(values[i])+'</title></circle>').join('')+'</svg><div class="legend31"><small>'+dateLabel(w,data[0][0])+' · '+cash(values[0])+'</small><small>'+dateLabel(w)+' · '+cash(t.cash)+'</small></div>':'';
 const bars=[['Ontvangsten',incoming],['Uitgaven',outgoing]].map(([k,n])=>'<div class="bar31"><span>'+k+'</span><b>'+cash(n)+'</b><i style="width:'+100*n/Math.max(1,incoming,outgoing)+'%"></i></div>').join('');
 const own=modWorldFinance.human9(w,t);
 return '<section class="vault31"><small>Clubkas · '+dateLabel(w)+'</small><h2>'+amount15(t.cash)+'</h2>'+chart+
 '<div class="legend31"><b>'+ (closed?'Boekjaar afgesloten':'Verwacht saldo aan het eind van dit seizoen')+'</b><strong'+(forecast<0?' class="loss44"':'')+'>'+(Number.isFinite(forecast)?(closed?cash(forecast):modUiShared.shortEstimate(forecast)):'–')+'</strong></div>'+(closed?'':'<small>Zonder toekomstige kaartverkoop.</small>')+'</section>'+
 (closed?'':modUiClubStart.money(w,t,b,q))+modUiLicensing.riskPanel(w,t)+'<section class="pulse31">'+
 ((t.media44?.status==='held'||own&&cap)?'<div>'+
  (t.media44?.status==='held'?'<button data-money44="media44">Bod bekijken</button>':'')+
  (own&&cap?'<button data-money44="loanEntry44">Lening bekijken</button>':'')+'</div>':'')+
 item('Boekhouding','Saldo veranderd met',diff)+item('Boekhouding',closed?'Jaarresultaat':'Resultaat tot nu toe',snap.profit)+
 item('Contracten','Spelersloon per week',b?.weekly)+item('Toezicht','Openstaande lening',snap.debt)+
 item('Toezicht','Mogelijk leenbedrag',cap)+item('Toezicht','Nog te betalen',snap.due)+
 '<div>'+jump('Geld','Prognose','Begroting')+jump('Geld','Boekhouding','Boekhouding')+'</div>'+
 (own&&!closed?'<div>'+(!t.insolvent22&&w.strength?.[t.country]&&modWorldDeals.controls42(w,t)?'<button data-money44="planCash42">Vooruitkijken</button>':'')+
 '<button data-money44="sponsors42">Sponsor</button><button data-money44="commercial42">Prijzen</button></div>':'')+'</section>'+
 topics('accounting',[['Inkomsten en uitgaven',panel('Inkomsten en uitgaven · S'+w.year,(reconcile?bars+quiet('Hier tellen ook leningen en aflossingen mee.'):quiet('De posten sluiten niet volledig aan op de kasmutatie. Controleer de boekhouding.'))+
 quiet('Geld dat je leent of als eigenaar inlegt, telt niet als winst.')+
 (q.maxFee!=null||q.maxWage!=null?stats15(['Transferruimte',q.maxFee==null?'–':cash(q.maxFee)],['Extra jaarloon',q.maxWage==null?'–':cash(q.maxWage)]):'')+
 (own?jump('Eigendom','Beleid','Als eigenaar budgetten instellen'):quiet('Als trainer onderhandel je over spelers. Het bestuur beoordeelt extra ruimte en financiering.')+jump('Bestuur','Overleg','Naar bestuursoverleg'))+
 '')],
 ['Resterende begroting',closed?'':moneyDesk(w,t)]]);
}
function finance15(){
 const t=me(),b=budgetForecast(w,t),year=t.ledger?.preEntry11?null:t.ledger;
 const closed=year?.year===w.year,f=closed?year:t.flows||{};
 const {row,report,movements}=modUiAccounts;
 const current={...f,prizes:t.prize||0,gate:t.gateIncome||0,europe:(f.entry||0)+(f.result||0)+(f.title||0)};
 const downloadBtn=btn('financial14',ico('file')+' Financieel verslag','download15');
 if(page15==='Toezicht')return modUiLicensing.clubReport11(w,t);
 if(page15==='Overzicht'){
  const detail=modUiAccounts.business9(w,t);
  const own=modWorldFinance.human9(w,t);
  return finance31(t,b,closed?year:current,closed)+
   (own||t.media44?.status==='held'?detail:topics('business',[['Jaarplan, sponsors en publiek',detail]]))+
   (own?jump('Eigendom','Beleid','Budgetten bepalen'):jump('Bestuur','Overleg','Overleg met het bestuur'))+
   btn('financial14','Financieel verslag','tiny');
 }
 if(page15==='Contracten')return isOwnerDesk42()?ownerContracts42(t):roster15('Contracten');
 if(page15==='Clubs'){
 const all=Object.values(w.teams),clubs=all.filter(x=>x.country===nation),red=all.filter(x=>x.cash<0);
 return panel('Clubkassen',countries15()+stats15([[nation],amount15(sum15(clubs.map(x=>x.cash)))],['In het rood',clubs.filter(x=>x.cash<0).length+' / '+clubs.length])+
 tabs15('part15',[0,1,2,3,4].map(d=>[d,d===4?'Wacht':'D'+(d+1)]),part15)+clubs.filter(x=>x.division===part15).sort((a,b)=>b.cash-a.cash).map(x=>line15(crest(x)+esc(x.name),amount15(x.cash),x.debt20?'Lening '+cash(x.debt20):'','clubpage:'+x.id+':money')).join('')+
 quiet('Wereldwijd '+cash(sum15(all.map(x=>x.cash)))+' · '+red.length+' clubs met een tekort van samen '+cash(-sum15(red.map(x=>x.cash)))+'. '+modUiAccounts.licenceHistory11(w)));
 }
 if(page15==='Verslagen'){
 const list=[year,...w.history.filter(h=>h.club===w.club&&h.finance&&h.year!==year?.year).map(h=>h.finance)].filter(Boolean);
 const raw=modUiDesk.reportHTML(w,t);
 const content=raw.slice(raw.indexOf('<header>'),raw.indexOf('</html>')).replace('<header>','<div class="cap16">').replace('</header>','</div>');
 return panel('Financieel verslag','<div class="report16">'+content+'</div><div class="actions">'+btn('boardroom','Contracten bekijken')+btn('export16','Kopie opslaan','tiny')+'</div>')+
 (list.length?panel('Archief',tabs15('year15',list.map((h,i)=>[i,'S'+h.year]),year15)+report(list[year15]||list[0])):'');
 }
 if(page15==='Premies')return panel('Prijzengeld',row('Nationale beker',f.cup,true)+row('Europese start- en rondegelden',f.entry,true)+row('Wedstrijdpremies',f.result,true)+row('Europese titel',f.title,true)+row('Totaal',closed?f.prizes:t.prize,true)+'<h3>Europese premies</h3>'+tabs15('cup15',euros.map((n,i)=>[i,['Champions','Europa','Conference'][i]]),cup15)+
 [[4300,'Startgeld'],[550,'Per zege'],[180,'Per gelijkspel'],[5200,'Halve finale'],[6800,'Finale'],[5000,'Titelbonus']].map(([n,k])=>row(k,Math.round(n*modWorldFinance.europeanRates[cup15]),true)).join('')+quiet('De wedstrijdpremies gelden tot en met de halve finale. Bij de finale komt de titelbonus bovenop het finalegeld.')+jump('Europa','','Bekijk de toernooien'));
 if(page15==='Transfers')return panel('Transfers en contracten',row('Verkoop en verhuur',f.sales,true)+row('Aankoop en huur',-(f.signings||0),true)+row('Contractkosten',-(f.fees||0),true)+row('Gereserveerd in depot',f.depot14)+row('Netto',(f.sales||0)-(f.signings||0)-(f.fees||0)+(f.depot14||0),true)+jump('Transfers','Transacties','Bekijk transacties'));
 if(closed&&(page15==='Prognose'||page15==='Boekhouding'))return panel('Afgesloten boekjaar · S'+w.year,report(year)+downloadBtn);
 if(page15==='Prognose')return panel('Jaarprognose',stats15(['Verwachte kas',amount15(b.closing)],['Mutatie',amount15(b.closing-t.cash)])+
 row('Clubkas nu',t.cash,true)+row('Vaste inkomsten die je nog krijgt',b.income-(b.fixed11||0),true)+row('Premie eindstand',b.merit)+(b.bonuses45?row('Verdiende premies voor spelers en trainer',-b.bonuses45):'')+modUiAccounts.seasonTickets45(b)+row('Spelerslonen nog te betalen',-b.remaining11,true)+row('Bondslicentie',-b.licence)+row('Exploitatie',-b.operations+(b.planned37||0),true)+row('Na oplevering',-b.planned37)+row('Onderhoud',-b.maintenance,true)+row('Roodstandsrente',-b.interest)+row('Restant sponsoring min personeel',b.commercial)+row('Aflossing en leenrente',b.financing)+row('Termijnen',b.instalments)+(b.purchases?row('Verplichte overnames na aanbetaling',-b.purchases):'')+(b.proceeds?row('Uit depot bij overstap',b.proceeds):'')+row('Verwacht saldo aan het eind van het seizoen',b.closing,true)+quiet(w.finance30From>w.year?'Voor dit lopende seizoen blijven de oude tarieven gelden. Vanaf volgend seizoen veranderen de vaste inkomsten en de kosten voor publieksdiensten en grote thuiswedstrijden.':'In de exploitatie zit '+cash(modWorldFinance.settlement(w,t).medical35)+' voor medische begeleiding en '+cash(modWorldFinance.settlement(w,t).school29)+' voor de jeugdopleiding. Ook competitie, selectie, stadioncapaciteit en scouting tellen mee. '+(modWorldFinance.settlement(w,t).services30?'In dit bedrag zit '+amount15(modWorldFinance.settlement(w,t).services30)+' voor administratie, media en supporters. ':'')+'De organisatie van thuiswedstrijden betaal je per duel. Bij grote opkomsten stijgen de kosten per bezoeker.')+quiet('De eindstand telt mee zodra die vaststaat. Nieuwe premies, licenties en divisiewissels kunnen het saldo aan het eind van het seizoen nog veranderen.')+downloadBtn)+modUiAccounts.debtCard10(w,t);
 return panel('Boekhouding · S'+w.year,stats15(['Saldo aan het begin van het seizoen',amount15(t.opening??t.cash)],['Mutatie',amount15(t.cash-(t.opening??t.cash))])+empty15(movements(current),'Nog geen kasbewegingen.')+row('Clubkas nu',t.cash,true)+downloadBtn);
}
function transfer15(){
 const t=me();
 if(page15==='Rapporten')return reports21();
 if(page15==='Shortlist')return watchedYouth29()+transfer();
 if(page15==='Huur'){
 const players=t.roster.filter(p=>p.loan),out=outgoingLoans(w);
 const terms=p=>(p.loan.end42?'Terug op '+dateLabel(w,p.loan.end42)+' · ':'')+Math.round((p.loan.share??1)*100)+'% loon voor de huurclub · '+(p.loan.option?(p.loan.must28?'koopverplichting ':p.loan.purchase42?'voorwaardelijke koop ':'koopoptie ')+cash(p.loan.option)+' vanaf '+dateLabel(w,modWorldLoans.optionDay14(w))+(p.loan.agreed17?' · '+modWorldDeals.roles17[p.loan.agreed17.role]+' · '+cash(p.loan.agreed17.weekly)+'/week':''):'geen koopoptie');
 return panel('Huur en koopopties',marketClock14()+'<div class="actions">'+btn('rent15','Huurmarkt','primary')+jump('Selectie','','Verhuur via spelersprofiel')+'</div>'+quiet('Tik op een huurspeler voor afspraken, contact of beëindiging.')+'<h3>Gehuurd</h3>'+empty15(players.map(p=>line15(esc(p.name),esc(name(p.loan.owner)),terms(p)+'<br>'+message27(t,p),'contract27:'+p.id+':'+t.id)+btn('player:'+t.roster.indexOf(p)+':Beheer',p.loan.option!=null?'Speler en koopoptie':'Spelersprofiel','tiny')).join(''),'Geen huurspelers.')+'<h3>Verhuurd</h3>'+empty15(out.map(({p,t:borrower})=>line15(esc(p.name),esc(borrower.name),terms(p)+'<br>'+message27(borrower,p),'contract27:'+p.id+':'+t.id)+btn('loanProgress12:'+p.id,'Ontwikkeling','tiny')).join(''),'Geen uitgaande huur.')+history27(t));
 }
 if(page15==='Bodarchief')return futureDeals14(me())+panel('Afgehandelde biedingen',tabs15('bid15',['','Afgerond','Vastgelegd','Afgewezen','Ander aanbod','Verlopen','Ingetrokken'].map(x=>[x,x||'Alles']),bid15)+empty15((w.bidLog||[]).filter(x=>x.club===w.club&&(!bid15||x.state===bid15)).map(x=>line15(esc(x.name),esc(x.state),'S'+x.year+' · '+dateLabel(x,x.day)+' · '+(x.incoming?'Van ':'Aan ')+esc(x.other==='free'?'Vrije markt':name(x.other))+' · '+cash(x.amount)+(x.week17?' · '+modWorldDeals.roles17[x.role17]+' · '+cash(x.week17)+'/wk':'')+(x.reason17?' · '+esc(x.reason17):''))).join('')));
 return transfer();
}
function summary15(ff,id){
 const games=ff.filter(f=>f.sc&&!f.forfeit14&&(!id||[f.h,f.a].includes(id))),n=games.length;
 if(!n)return quiet('Nog geen wedstrijden gespeeld.');
 const scores=games.map(f=>id&&id===f.a?f.sc.slice().reverse():f.sc);
 const a=sum15(scores.map(x=>x[0])),b=sum15(scores.map(x=>x[1])),d=scores.filter(([x,y])=>x===y).length,v=scores.filter(([x,y])=>x>y).length;
 return stats15(['Duels',n],['Goals',id?a+' – '+b:a+b],['Per duel',((a+b)/n).toFixed(2).replace('.',',')],...(id?[['W – G – V',v+' – '+d+' – '+(n-d-v)],['De nul',scores.filter(x=>!x[1]).length]]:[['Gelijk',d],['0 – 0',scores.filter(x=>!x[0]&&!x[1]).length]]));
}
function honours15(kind){
 const seasons=[{year:w.year,winners:w.winners},...w.history];
 return empty15(seasons.map(h=>{
 const rows=Object.entries(h.winners||{}).filter(([title,id])=>kind==='eu'?euros.includes(title):kind==='nat'?id?.startsWith('n'):id===w.club);
 const c=h.clubs?.[w.club];
 if(kind==='club'&&c?.place===1&&c.division<4)rows.unshift([divName(c.division),w.club]);
 if(kind==='club'&&h.year===w.year&&w.finished&&me().division<4&&w.pyramid[me().country][me().division][0]===w.club)rows.unshift([divName(me().division),w.club]);
 return rows.length?'<h3>Seizoen '+h.year+'</h3>'+rows.map(([title,id])=>line15(esc(LEAGUE[title]?'Beker '+title:title),crest(byId[id])+esc(name(id)),'',id.startsWith('n')?'focus15:'+id:'clubview:'+id)).join(''):'';
 }).join(''),'Er zijn nog geen prijzen uitgereikt.');
}
