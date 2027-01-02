// core/player-events.js
const modCorePlayerEvents=(()=>{
// Counters are indexed by team and roster index, never by shirt colour or name.
// Field slots can change occupant at a substitution.
const empty=()=>({turns:0,direct:0,power:0,goals:0,ownGoals:0});
function row(m,side,player){return m.playerEvents[side][player]??=empty()}
function selectedPlayer(m,slot,power){
 if(!m.playerEvents||!m.tracking)return;
 const side=m.turn,player=m.on[side][slot%5],r=row(m,side,player);
 // Freeze the roster index at launch. A disc slot can later be occupied
 // by a substitute. Deflections do not start a new action.
 m.tracking.shooter42=[side,player];
 // Version the shot, not the career. A saved shot already in motion
 // must finish with its original rule, including earlier direct deflections.
 m.tracking.credit346=true;
 m.tracking.selected=slot;m.tracking.direct=false;r.turns++;r.power+=Math.round(power*100);
}
function playerTouchedBall(m,disc){
 if(!m.playerEvents||!m.tracking||!disc||disc.side<0)return;
 const t=m.tracking,side=disc.side,slot=disc.slot%5,index=m.on[side][slot];
 t.lastTouch=[side,index];
 if(t.credit346&&side===m.turn)t.finish346=t.lastTouch;
 if(!t.direct&&t.selected===side*5+slot){row(m,side,index).direct++;t.direct=true}
}
function scorer21(m,scoredBy){
 const t=m.tracking;
 // The last attacking player to touch the ball finishes the move.
 // Opponents cannot take the goal away. A shot into the other net is
 // always an own goal for the initiator, even after several contacts.
 if(t?.credit346&&scoredBy===m.turn&&t.finish346)return t.finish346;
 // A shot already rolling in a pre-2.42 save has no shooter42. Finish
 // that one under its original attribution, like the archived goals.
 if(t?.shooter42)return t.shooter42;
 return t?.goalCredit21?.[0]===scoredBy?t.goalCredit21:t?.lastTouch;
}
function ownGoal22(m,scoredBy){
 const last=scorer21(m,scoredBy);
 return !!last&&(scoredBy===0||scoredBy===1)&&last[0]!==scoredBy;
}
function creditGoal(m,scoredBy){
 const last=scorer21(m,scoredBy);if(!m.playerEvents||!last)return;
 const [side,index]=last,r=row(m,side,index);
 if(side===scoredBy)r.goals++;
 else{
  r.ownGoals++;
  if(m.tracking.pushed22&&m.turn===scoredBy)r.pushed22=(r.pushed22||0)+1;
 }
}
function addAppearance(player,events,scope){
 player.measured??={};
 const totals=player.measured[scope]??={games:0,...empty()};
 totals.games++;
 if(events?.pushed22)totals.pushed22??=0;
 if(events)for(const key of Object.keys(events))if(Object.hasOwn(totals,key)&&key!=='games')totals[key]+=events[key];
}

return {row,addAppearance,scorer21,ownGoal22,creditGoal,playerTouchedBall,selectedPlayer};
})();
