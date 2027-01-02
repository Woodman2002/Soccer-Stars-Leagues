import {readFileSync as read} from 'node:fs';

export function scenarios(P,U,E){
 const table=JSON.parse(read(new URL('./beginstanden/kansborden06.json',import.meta.url)));
 const player={aim:75,power:75,mass:70,stamina:72,fit:95};
 const xs=[535,145,250,355,460,565,670,775,710,620];
 function card(type,angle,power,adapt=null){
  const board=xs.map((x,i)=>[x,i?i<8?90:410:240,P.R,U.bodyMass(player),+(i>=5),i%5]);
  board.push([620,240,P.BALL,.68,-1,10]);
  if(adapt)adapt(board);
  const a={slot:0,angle,power};
  return {type,board,turn:0,plan:a,player,sigma:E.spread(player),action:a};
 }
 return [
  card('open',0,.78),card('schuin',.432,.78),card('voorbereiding',0,.18),
  card('gedekt',0,.78,b=>{for(let i=0;i<5;i++){b[i+5][0]=760;b[i+5][1]=240+(i-2)*56}}),
  card('eigen doel',Math.PI,.78,b=>{b[0][0]=295;b[10][0]=210}),
  ...table].map(c=>({...c,board:c.board.map(a=>P.body(...a))}));
}
