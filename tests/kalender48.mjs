// Historical fixture pairs, recorded from commit b4d956af with the named seeds.
// Reuse in tests that require the same opponents on the same dates.
// Never used in the generator. Check the original game shape on every load.
import assert from 'node:assert/strict';
const pairings={
 23718: [
  [["c2","c7"],["c0","c3"],["c6","c1"],["c5","c4"]],
  [["c7","c3"],["c6","c2"],["c0","c4"],["c5","c1"]],
  [["c6","c7"],["c3","c4"],["c5","c2"],["c0","c1"]],
  [["c7","c4"],["c5","c6"],["c3","c1"],["c0","c2"]],
  [["c5","c7"],["c4","c1"],["c0","c6"],["c3","c2"]],
  [["c7","c1"],["c0","c5"],["c4","c2"],["c3","c6"]],
  [["c0","c7"],["c1","c2"],["c3","c5"],["c4","c6"]],
  [["c7","c2"],["c3","c0"],["c1","c6"],["c4","c5"]],
  [["c3","c7"],["c2","c6"],["c4","c0"],["c1","c5"]],
  [["c7","c6"],["c4","c3"],["c2","c5"],["c1","c0"]],
  [["c4","c7"],["c6","c5"],["c1","c3"],["c2","c0"]],
  [["c7","c5"],["c1","c4"],["c6","c0"],["c2","c3"]],
  [["c1","c7"],["c5","c0"],["c2","c4"],["c6","c3"]],
  [["c7","c0"],["c2","c1"],["c5","c3"],["c6","c4"]]
 ],
 23901: [
  [["c248","c247"],["c253","c246"],["c249","c251"],["c250","c252"]],
  [["c247","c246"],["c249","c248"],["c253","c252"],["c250","c251"]],
  [["c249","c247"],["c246","c252"],["c250","c248"],["c253","c251"]],
  [["c247","c252"],["c250","c249"],["c246","c251"],["c253","c248"]],
  [["c250","c247"],["c252","c251"],["c253","c249"],["c246","c248"]],
  [["c247","c251"],["c253","c250"],["c252","c248"],["c246","c249"]],
  [["c253","c247"],["c251","c248"],["c246","c250"],["c252","c249"]],
  [["c247","c248"],["c246","c253"],["c251","c249"],["c252","c250"]],
  [["c246","c247"],["c248","c249"],["c252","c253"],["c251","c250"]],
  [["c247","c249"],["c252","c246"],["c248","c250"],["c251","c253"]],
  [["c252","c247"],["c249","c250"],["c251","c246"],["c248","c253"]],
  [["c247","c250"],["c251","c252"],["c249","c253"],["c248","c246"]],
  [["c251","c247"],["c250","c253"],["c248","c252"],["c249","c246"]],
  [["c247","c253"],["c248","c251"],["c250","c246"],["c249","c252"]]
 ],
 123: [
  [["c3","c0"],["c1","c2"]],
  [["c0","c2"],["c1","c3"]],
  [["c1","c0"],["c2","c3"]],
  [["c0","c3"],["c2","c1"]],
  [["c2","c0"],["c3","c1"]],
  [["c0","c1"],["c3","c2"]]
 ]
};
export function calendar48(w,id){
 const key=w.fixtures.find(f=>(w.custom||f.type==='league')&&[f.h,f.a].includes(id)).code;
 const games=w.fixtures.filter(f=>w.custom||f.type==='league'&&f.code===key);
 const rounds=Object.values(Object.groupBy(games,g=>g.day)),saved=pairings[w.seed];
 assert.equal(rounds.length,saved.length);
 const pairs=()=>new Set(games.map(f=>f.h+'/'+f.a));
 const current=pairs();
 for(const [i,rr] of rounds.entries()){
  assert.equal(rr.length,saved[i].length);
  for(const [j,g] of rr.entries())[g.h,g.a]=saved[i][j];
 }
 assert.deepEqual(pairs(),current);
}
