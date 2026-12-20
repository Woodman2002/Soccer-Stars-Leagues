// core/aim-guide.js
const modCoreAimGuide=(()=>{
const {aimRange,releaseAngle}=modCorePlayers;

// The only input from the field is the selected disc. The guide cannot
// reveal a ball trajectory or an outgoing collision angle.
function aimGuide(player,disc,angle,power=1){
 const heading=releaseAngle(player,angle),dx=Math.cos(heading),dy=Math.sin(heading);
 const offset=disc.r+3,length=aimRange(player)*Math.max(0,Math.min(1,power));
 return {x:disc.x+dx*offset,y:disc.y+dy*offset,endX:disc.x+dx*(offset+length),endY:disc.y+dy*(offset+length)};
}

return {aimGuide};
})();
