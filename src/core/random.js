// core/random.js
const modCoreRandom=(()=>{
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function hash(value) {
  let h = 2166136261;
  // Same units as for…of + charCodeAt(0), including isolated surrogates.
  // Read ASCII identifiers directly without allocating iterator entries.
  const text = String(value);
  for (let i=0; i<text.length; i++) {
    const unit = text.charCodeAt(i);
    h = Math.imul(h ^ unit, 16777619);
    if (unit>=0xd800 && unit<=0xdbff) {
      const next = text.charCodeAt(i+1);
      if (next>=0xdc00 && next<=0xdfff) i++;
    }
  }
  return h >>> 0;
}
function random(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n + 0x6d2b79f5) >>> 0;
    let t = Math.imul(n ^ n >>> 15, n | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function shuffle(items, rng) {
  const a = items.slice();
  for (let i=a.length-1;i>0;i--) {
    const j = Math.floor(rng()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

return {clamp,hash,random,shuffle};
})();
