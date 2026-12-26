// Exacte vrije spelers uit de opening van 2.42O, seed 23901, bron 8aab343449de.
// Alleen de genoemde personen horen bij de historische proef. Overige vrije
// spelers, werkgevers en alle beslissingen blijven die van de huidige versie.
import assert from 'node:assert/strict';
const cases=[
 {"id":"p2hqvqz-0","name":"Bradley Laurent","nat":"FRA","age":33,"fit":100,"contract":0,"starts":0,"power":42,"aim":63,"mass":53,"stamina":56,"profile":"Regisseur","potential":54,"free20":0,"prior20":{"club":"c198","wage":1.084,"year":0,"played42":58.625,"openingRole42":0.49026848561458036},"birth":{"key":729,"year":1992},"exposure42":11674},
 {"id":"pumjo0n-0","name":"Levi van den Broek","nat":"NED","age":30,"fit":100,"contract":0,"starts":0,"power":62,"aim":68,"mass":51,"stamina":59,"profile":"Regisseur","potential":61,"free20":0,"prior20":{"club":"c18","wage":2.345,"year":0,"played42":54.875,"openingRole42":0.9450512844921579},"birth":{"key":504,"year":1996},"exposure42":14549},
 {"id":"p1dve6s6-0","name":"Maxime Gauthier","nat":"BEL","age":27,"fit":100,"contract":0,"starts":0,"power":70,"aim":70,"mass":70,"stamina":71,"profile":"Allrounder","potential":71,"free20":0,"prior20":{"club":"c1","wage":5.945,"year":0,"played42":71.125,"openingRole42":0.3608179173703439},"birth":{"key":826,"year":1998},"exposure42":5139},
 {"id":"p12pll9j-0","name":"Martín Méndez","nat":"ESP","age":36,"fit":100,"contract":0,"starts":0,"power":65,"aim":67,"mass":64,"stamina":65,"profile":"Allrounder","potential":65,"free20":0,"prior20":{"club":"c4","wage":2.914,"year":0,"played42":71.125,"openingRole42":0.376298757613885},"birth":{"key":217,"year":1990},"exposure42":16073},
 {"id":"pulvodp-0","name":"David Gutiérrez","nat":"ESP","age":23,"fit":100,"contract":0,"starts":0,"power":59,"aim":67,"mass":62,"stamina":69,"profile":"Veelzijdig","potential":66,"free20":0,"prior20":{"club":"c131","wage":2.603,"year":0,"played42":64.125,"openingRole42":0.8010641293982534},"birth":{"key":524,"year":2003},"exposure42":5946},
 {"id":"p1xgjdmm-0","name":"Simone Longo","nat":"ITA","age":18,"fit":100,"contract":0,"starts":0,"power":55,"aim":59,"mass":51,"stamina":56,"profile":"Regisseur","potential":61,"free20":0,"prior20":{"club":"c160","wage":1.034,"year":0,"played42":59.875,"openingRole42":0.17692674238828277},"birth":{"key":813,"year":2007},"exposure42":12}
];
export function openingO42(w,...ids){
 assert.equal(w.seed,23901);
 assert.equal(new Set(ids).size,ids.length);
 return ids.map(id=>{
  const sample=cases.find(x=>x.id===id);
  assert.ok(sample,'Ontbrekende historische kandidaat '+id);
  const p=structuredClone(sample);
  const index=w.free.findIndex(x=>x.id===id);
  if(index<0)w.free.push(p);
  else w.free[index]=p;
  return p;
 });
}
