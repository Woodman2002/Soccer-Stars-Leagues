// core/practice.js
const modCorePractice=(()=>{
const {W,H,R,BALL}=modCorePhysics;
const {createMatch}=modCoreMatch;
const base=[[92,245],[205,85],[202,390],[340,330],[475,248],[770,356],[675,82],[684,404],[605,348],[575,146],[605,248]];
const presets={
 direct:{},
 hoek:{3:[123,374],4:[72,417],8:[31,346],9:[149,448],10:[25,451]},
 schuin:{4:[679,67],5:[749,239],6:[557,72],8:[596,351],9:[590,143],10:[733,101]},
 ruimtes:{1:[164,146],2:[154,329],6:[292,99],8:[278,365],10:[233,244]},
 band:{4:[430,245],5:[758,241],8:[620,197],9:[573,268],10:[558,95]},
 dekking:{3:[255,340],4:[92,309],8:[266,198],9:[265,90],10:[139,242]},
 combinatie:{3:[350,245],4:[245,250],10:[452,238]}
};
function validScene(scene,checkCorner=true){
 const a=scene?.positions;
 if(![0,1].includes(scene?.turn)||!Array.isArray(a)||a.length!==11)return false;
 return a.every((p,i)=>{
  const radius=i===10?BALL:R;
  return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=radius&&p[0]<=W-radius&&p[1]>=radius&&p[1]<=H-radius&&
   (!checkCorner||modCorePhysics.fitsCorner(...p,radius))&&
   !a.slice(0,i).some(([x,y])=>Math.hypot(x-p[0],y-p[1])<radius+R-.01);
 });
}
function readScene(m){return {turn:m.turn,positions:m.board.map(b=>[b.x,b.y])}}
function preset(name){const mod=presets[name];return mod?{turn:0,positions:base.map((p,i)=>[...(mod[i]||p)])}:null}
function resetPractice(m,scene=null){
 if(scene&&!validScene(scene))return false;
 const teams=structuredClone(m.teams);
 teams.forEach(t=>t.roster.forEach(p=>p.fit=100));
 const fresh=createMatch(...teams,{seed:m.seed,first:scene?.turn??0,perHalf:m.perHalf});
 fresh.recordReplays=true;
 if(m.relaxedAim)fresh.relaxedAim=true;
 if(scene){
  scene.positions.forEach(([x,y],i)=>Object.assign(fresh.board[i],{x,y}));
  fresh.kick=false;
 }
 for(const key of Object.keys(m))delete m[key];
 Object.assign(m,fresh);return true;
}

return {preset,readScene,resetPractice,validScene};
})();
