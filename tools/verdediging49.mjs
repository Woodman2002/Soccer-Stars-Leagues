// Meet uitsluitend buiten de partij. Vijf zichtbare richtpunten, met de
// actuele speler en diens echte richtstap. Dit is een ondergrens, geen xG.
export function meting({core_match:M,core_players:P,core_physics:F,core_execution:E}){
 const {W,H,BALL,R,GOAL}=F;
 function vrij(m){
  if(m.kick||m.phase!=='aim')return false;
  const s=m.turn,b=m.board,v=b[10],gx=s?-BALL:W+BALL;
  // Pad van het middelpunt vrij van alle levende schijven, incl. de eigen.
  function leeg(a,z,r,skip=-1){
   const dx=z.x-a.x,dy=z.y-a.y,len=dx*dx+dy*dy||1;
   for(let i=0;i<10;i++){
    const d=b[i];
    if(i===skip||d.off21)continue;
    const t=Math.max(0,Math.min(1,((d.x-a.x)*dx+(d.y-a.y)*dy)/len));
    if((a.x+t*dx-d.x)**2+(a.y+t*dy-d.y)**2<r*r-1e-8)return false;
   }
   return true;
  }
  for(const f of [0,-.4,.4,-.78,.78]){
   const dst={x:gx,y:H/2+GOAL*f},dx=gx-v.x,dy=dst.y-v.y,len=Math.hypot(dx,dy);
   if(!leeg(v,dst,R+BALL)||len===0)continue;
   const ghost={x:v.x-dx*(R+BALL)/len,y:v.y-dy*(R+BALL)/len};
   for(let i=s*5;i<(s+1)*5;i++){
    const d=b[i],p=M.active(m,i);
    if(d.off21||p.out21||!p.fit||!leeg(d,ghost,2*R,i))continue;
    const u=ghost.x-d.x,t=ghost.y-d.y;
    if(u*dx+t*dy<=0)continue;
    const ray={slot:i,angle:P.releaseAngle(p,Math.atan2(t,u)),power:1};
    const copy=F.cloneBoard(b);
    F.launch(copy,ray,P.powerLimit(p));
    if(F.settle(copy).goal===s)return true;
   }
  }
  return false;
 }
 function vooraf(m){
  const copy=structuredClone(m);
  return {copy,open:vrij(copy)};
 }
 function daarna(m,previous,trace,t,row){
  const {open,copy}=previous;
  function tel(field,yes){t[field]=(t[field]||0)+Number(!!yes)}
  const goal=m.score[copy.turn]>copy.score[copy.turn];
  tel('field',!copy.kick);
  tel('free',open);tel('used',open&&goal);
  tel('loss',row.exposed);tel('afterLoss',row.afterLoss);
  tel('lossGoal',row.afterLoss&&goal);
  tel('full',row.full);tel('soft',trace.chosen.power<.5);
  const allow=m.turn!==copy.turn&&vrij(m);
  tel('allow',allow);
  if(!allow)return;
  // Score only a choice the trainer actually made. Release noise must
  // never be an input to that choice. Test nominal execution afterwards.
  const nominal=structuredClone(copy),intent=trace.chosen;
  if(!M.shoot(nominal,intent))throw Error('Ongeldig voornemen');
  while(nominal.phase==='rolling')M.tick(nominal);
  const known=nominal.turn===m.turn&&vrij(nominal);
  const chose=trace.finalists.find(a=>a.slot===intent.slot&&a.angle===intent.angle&&a.power===intent.power);
  tel('intentOpen',known);
  tel('intentGoal',nominal.score[copy.turn]>copy.score[copy.turn]);
  tel('pointed',known&&chose?.reply?.goal===m.turn);
  tel('looked',known&&chose?.reply!=null);
  tel('testedRisk',!!chose?.risk);
  tel('counterRisk',chose?.risk?.concede>0||chose?.counter321>0);
  tel('notListed',!chose);
  // Was er een werkelijk overwogen alternatief dat het vrije schot
  // wegnam? Dezelfde uitvoeringsvariatie en spelregels. Geen informatie
  // uit die tweede afwikkeling stroomt terug naar de gekozen zet.
  for(const {slot,angle,power} of trace.finalists){
   if(slot==null||trace.chosen.slot===slot&&trace.chosen.angle===angle&&trace.chosen.power===power)continue;
   const variant=structuredClone(copy),a=E.release(variant,{slot,angle,power},M.active(variant,slot));
   if(!M.shoot(variant,a))throw Error('Ongeldig alternatief');
   while(variant.phase==='rolling')M.tick(variant);
   // Geen goal, tijdwinst tot de rust of gedwongen aftrap als blokkade meetellen.
   if(variant.phase==='aim'&&variant.turn===m.turn&&!variant.kick&&variant.half===m.half&&
      variant.score.every((v,i)=>v===copy.score[i])&&!vrij(variant)){
    tel('alternative',true);break;
   }
  }
 }
 return {vooraf,daarna};
}
