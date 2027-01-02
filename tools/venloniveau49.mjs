// Meetmodule. Verander alleen de aanroep in de loonbegroting in een private
// proefkopie. Steun de oorspronkelijke schrijfwijze en hergebruik van de rang.
import assert from 'node:assert/strict';

export function zonderNiveau49(source,club=""){
 const start='function wagePlan10(w,t,pending41){\n const ';
 const opties=[
  ['level=', 'sportingLevel49(w,t)'],
  ['range=rankRange45(w,t),level=', 'sportingLevel49(w,t,range)']
 ];
 const gevonden=opties.filter(([prefix,call])=>source.includes(start+prefix+call+';'));
 assert.equal(gevonden.length,1);
 const [[prefix,call]]=gevonden;
 const before=start+prefix+call+';';
 assert.equal(source.split(before).length,2);
 if(club)assert.match(club,/^c[0-9]+$/);
 const value=club?"t.id==='"+club+"'?undefined:"+call:'undefined';
 return source.replace(before,start+prefix+value+';');
}
