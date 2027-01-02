// Two rejected sensing experiments. Replace only the private in-memory
// copy of executionRisk. Neither formula is included in the export.
import {strict as assert} from 'node:assert';
export function probe(code,variant){
 const start=code.indexOf('function executionRisk('),end=code.indexOf('\n}',start)+2;
 assert.ok(start>=0&&end>start);
 const original=code.slice(start,end);
 const offset=original.indexOf(' let goals=');
 const launch=original.indexOf('  launch(trial');
 assert.ok(offset>0&&launch>offset);
 const [name]=original.match(/module[0-9]+(?=\.vary\()/);
 const combined=variant==='samen';
 assert.ok(combined||variant==='gedraaid');
 // Orthogonal columns with balanced signs. The first pair represents
 // execution. Four other columns perturb ball and player positions.
 const joint=` const s=spread/Math.SQRT2;
 let goals=0,own=0;
 for(const u of [-1,1])for(const v of [-1,1])for(const w of [-1,1]){
  const trial=cloneBoard(board);
  trial[10].x+=s*w;
  trial[10].y+=s*u*v;
  trial[a.slot].x+=s*u*w;
  trial[a.slot].y+=s*v*w;
  const shot=${name}.vary(a,p,sigma,u,v);
`;
 // The four original probes after rotation by 22.5 degrees. Both
 // components retain unit variance, centred with zero covariance.
 const rotated=` const low=Math.sqrt(1-Math.SQRT1_2),high=Math.sqrt(1+Math.SQRT1_2);
 let goals=0,own=0;
 for(const sign of [-1,1])for(const axis of [0,1]){
  const trial=cloneBoard(board);
  const shot=${name}.vary(a,p,sigma,sign*(axis?-low:high),sign*(axis?high:low));
`;
 const change=original.slice(0,offset).replace('pressure,side)','pressure,side,spread)')+
  (combined?joint:rotated)+original.slice(launch).replace('tries:4',combined?'tries:8':'tries:4');
 const result=(code.slice(0,start)+change+code.slice(end))
  .replace(/executionRisk\(board,a,(player|p),rush,side\);/g,'executionRisk(board,a,$1,rush,side,contactSpread);');
 assert.equal(result.split(',rush,side,contactSpread);').length,3);
 return result;
}
