// The short probe array has two layouts. In 2.48+ its sixth number is
// the number of draws, not a count of successful extra power trials.
function likelihood06(a){
 const data=a.probes||[];
 if(data.length<5)return a.g!=null?'<p>Alleen de eerdere kanswaarde is opgeslagen.</p>':'<p>Geen kansmeting voor deze zet.</p>';
 const [same,one,two,,,last=0,fine=0]=data;
 const model=last>2,n=model?last:12+2*(data.length-5);
 const scored=same+one+two+(model?0:last+fine);
 const initial=a.pack.find(z=>Math.floor(z/1e9)===100*a.s+a.i);
 const fit=initial!=null?'Fit bij de zet · '+initial%1000+'%. ':'';
 const legend=model?
  '<p>Treffers in de gekozen richting · '+same+'<br>Één richtstap ernaast · '+one+'<br>Verder opzij · '+two+'</p>'+
  '<p>Elke proef telt even zwaar. Volle kracht en vaste richtstappen kunnen meerdere keren dezelfde lancering geven. Een smalle opening kan tussen twee proeven vallen. Ook '+n+' uit '+n+' biedt geen garantie.</p>':
  '<p>Oud model met verschillende gewichten. De kans is geen eenvoudig gemiddelde van de treffers.</p>'+
  '<p>Dezelfde richting met andere kracht · '+same+'/4 raak'+(data.length>5?'<br>Kleine krachtfout · '+last+'/2 raak':'')+
   (data.length>6?'<br>Fijnere krachtproef · '+fine+'/2 raak':'')+'<br>Één richtstap ernaast · '+one+'/6 raak<br>Twee stappen ernaast · '+two+'/2 raak</p>';
 const nuance=!model?'':scored===0?' De proef kan een kleine kans missen.':scored===n?' De proef geeft geen garantie.':'';
 return '<p>'+scored+' van '+n+' varianten binnen.'+nuance+'</p>'+
  '<details><summary>Waarom deze xG?</summary><p>We schatten de kans vóór de zet. Bij een open doel kan de rechte poging vaak lukken en de bal vanuit dezelfde positie bijna altijd naast gaan als je hem te schuin raakt. De uitslag telt niet mee.</p>'+
  legend+'<p>'+a.lanes+' van 5 rechte lijnen vrij bij de start. '+fit+'De richtstap hangt af van precisie en fitheid. De spreiding is een schatting.</p></details>';
}
function contact06(a,choice,name){
 const labels=[];
 for(let i=0;i<a.hits.length;i+=3){
  const key=a.hits[i],side=Math.floor(key/100),index=key%100;
  labels.push({side,index,x:a.hits[i+1],y:a.hits[i+2],player:name(side,index)});
 }
 if(!labels.length)return {drawing:'',control:'<p>Geen balcontact met een schijf in deze zet.</p>'};
 const selected=Number.isInteger(choice)&&labels[choice]?choice:labels.length-1;
 const {x,y,player,side}=labels[selected];
 const picker=labels.length>1?choice23('contact',labels.map((v,j)=>[j,String(j+1)+(j===labels.length-1?' · laatste':'')]),selected,'Balcontact'):'';
 return {drawing:'<g pointer-events="none"><circle cx="'+x+'" cy="'+y+'" r="20" fill="#192633" stroke="#fff" stroke-width="5"/><circle class="side23'+side+'" cx="'+x+'" cy="'+y+'" r="10" fill="currentColor"/></g>',
  control:picker+'<p class="side23'+side+'">'+(selected===labels.length-1?'Laatste balcontact':'Balcontact '+(selected+1))+' · '+player+' · ('+x+', '+y+')</p>'};
}
function danger06(list,forGoals,total,side,club){
 const entries=list.filter(g=>g.forGoals===forGoals),n=entries.length;
 const title=forGoals?'Voor':'Tegen';
 const label=club?' · <span class="side23'+side+'">'+esc(club)+'</span>':'';
 const arrows=entries.map(e=>{
  const [x,y]=e.points,dx=e.points.at(-2)-e.points.at(-4),dy=e.points.at(-1)-e.points.at(-3);
  const direction=Math.atan2(dy,dx)*180/Math.PI;
  return '<polyline points="'+e.points.join(' ')+'" stroke="currentColor" fill="none" stroke-width="4"/>'+
   '<g transform="translate('+e.points.at(-2)+' '+e.points.at(-1)+') rotate('+direction+')">'+
   '<path d="M-25 -12L0 0L-25 12" fill="none" stroke-width="5" stroke="currentColor"/></g>'+
   '<circle cx="'+x+'" cy="'+y+'" r="12" stroke="#09292b" stroke-width="3" fill="currentColor"><title>'+esc(e.title)+'</title></circle>';
 }).join('');
 const near=entries.filter(e=>e.points[0]>=560).length;
 return '<div class="danger06"><strong>'+title+' · '+modUiShared.quantity(total,'goal')+label+'</strong>'+(n?
   board23('<g class="side23'+side+'">'+arrows+'</g>').replace('Thuis naar rechts, uit naar links','Doel steeds rechts. Laatste balcontact en richting naar het doel')+
   '<small>Laatste contact in het laatste derde · '+near+' van '+modUiShared.quantity(n,'gemeten goal')+'.</small>':'')+
   (n<total?'<small>Geen contactpositie bij '+(total-n)+' van '+total+'.</small>':'')+'</div>';
}
// Normalize both coordinates, including the final crossing, before
// comparing goals for and against. No contact is inferred from a score.
function goalContact06(hits,path,side,focus,title){
 if(!hits||!path||hits.length<3||path.length<2)return null;
 // The last disc can still be followed by one or more rail/post impacts.
 // Retain these observed segments. Do not invent a direct shot.
 const x=hits.at(-2),y=hits.at(-1);
 let start=path.length-4;
 while(start>=0&&(path[start]!==x||path[start+1]!==y))start-=2;
 if(start<0)return null;
 const points=path.slice(start);
 if(side)for(let k=0;k<points.length;k++)points[k]=(k%2?480:840)-points[k];
 return {forGoals:side===focus,title,points};
}
function goalMaps06(list,totals,focus=0,names){
 if(!totals.some(Boolean))return '<p>Geen doelpunten.</p>';
 // In a match only the order of the maps changes, never the team colours.
 // Multi-match scouting has no fixed home and away sides.
 const maps=[focus,1-focus].map((s,i)=>danger06(list,i===0,totals[i],s,names?.[s]));
 return '<div class="goals06">'+maps.join('')+'</div>'+
  (list.length?'<small>Het doel staat steeds rechts. De stip markeert het laatste schijfcontact. De pijl volgt de gemeten baan via eventuele band- en paalcontacten tot de bal helemaal over de lijn is.</small>':'');
}
