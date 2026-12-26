// ui/discs.js
const modUiDiscs=(()=>{
const {byId}=modUiShared;
const images=new Map(),skins=new Map();
const metal=[['#c5f8e5','#679990','#244d4e'],['#ffe9d0','#bb7953','#573c37']];
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,Math.PI*2)}
function crest(t){
 // The same team id can identify a different founding club in another save.
 const custom=typeof t.logo==='string'&&/^data:image\/svg\+xml(?:,|;)/i.test(t.logo)?t.logo:null;
 const path=custom||byId[t.id]?.logo;if(!path)return null;
 if(images.size>128&&!images.has(path))images.clear();
 if(!images.has(path)){const im=new Image();im.src=path;images.set(path,im)}
 return images.get(path);
}
function enamel(im,defaultColor){
 if(!im)return defaultColor;
 const sample=document.createElement('canvas');sample.width=sample.height=20;
 const ctx=sample.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,20,20);
 const pixels=ctx.getImageData(0,0,20,20).data,groups=new Map();
 for(let i=0;i<pixels.length;i+=4){
  const [r,g,b,a]=pixels.subarray(i,i+4),hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  if(a<200||hi<60||hi-lo<48)continue;
  const key=[r>>6,g>>6,b>>6].join('/'),acc=groups.get(key)||[0,0,0,0];
  acc[0]++;acc[1]+=r;acc[2]+=g;acc[3]+=b;groups.set(key,acc);
 }
 const top=[...groups.values()].sort((a,b)=>b[0]-a[0])[0];
 return top?'rgb('+top.slice(1).map(x=>Math.round(x/top[0])).join(',')+')':defaultColor;
}
function apparel42(t,s){
 const f=t.founded21;
 if(!f)return null;
 const shirt=s?f.away:f.colour,accent=s?f.awayTrim42||f.colour:f.trim;
 const design=s?f.awayPattern42||f.pattern:f.pattern;
 if(![shirt,accent].every(c=>/^#[0-9a-f]{6}$/i.test(c)))return null;
 return {shirt,accent,design};
}
function kitFace42(c,kit,r){
 c.save();circle(c,0,-1,r-4.1);c.clip();c.translate(0,-1);
 c.fillStyle=kit.shirt;c.fillRect(-r,-r,r*2,r*2);
 c.fillStyle=kit.accent;c.globalAlpha=.85;
 if(kit.design==='Helften')c.fillRect(-r,-r,r,r*2);
 if(kit.design==='Diagonaal'){
  c.rotate(Math.PI/4);c.fillRect(-r*.15,-r,r*.3,r*2);
 }
 if(kit.design==='Banen'||kit.design==='Dwars'){
  if(kit.design==='Dwars')c.rotate(Math.PI/2);
  const stripes=kit.design==='Banen'?[-.56,0,.56]:[-.34,.34];
  for(const x of stripes)c.fillRect((x-.12)*r,-r,r*.24,r*2);
 }
 c.restore();
}
const clubPalette=new Map();
function supporterColor(t,s){
 const kit=apparel42(t,s);if(kit)return kit.shirt;
 const im=crest(t),ready=!!(im?.complete&&im.naturalWidth),key=(im?.src||t.id||t.name)+'/'+s+'/'+ready;
 if(clubPalette.size>192)clubPalette.clear();
 if(!clubPalette.has(key))clubPalette.set(key,enamel(ready?im:null,metal[s][1]));
 return clubPalette.get(key);
}
function skin(t,s,r,im){
 const size=r*2+16,scale=3,canvas=document.createElement('canvas');
 canvas.width=canvas.height=Math.ceil(size*scale);
 const c=canvas.getContext('2d');c.scale(scale,scale);c.translate(size/2,size/2);
 const kit=apparel42(t,s),[light,mid,dark]=metal[s],club=kit?.shirt||enamel(im,mid);
 c.shadowColor='#06181c99';c.shadowBlur=3*scale;c.shadowOffsetY=2*scale;
 circle(c,0,1.8,r);c.fillStyle='#13292b';c.fill();c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0;
 const ring=c.createLinearGradient(-r,-r,r*.55,r);ring.addColorStop(0,'#fffdf4');ring.addColorStop(.21,light);ring.addColorStop(.47,mid);ring.addColorStop(.62,'#eff0d9');ring.addColorStop(1,dark);
 circle(c,0,0,r-.5);c.fillStyle=ring;c.fill();
 circle(c,0,-.8,r-3);c.fillStyle=dark;c.fill();
 circle(c,0,-1,r-4.1);c.fillStyle=club;c.fill();
 circle(c,0,-1,r-6.3);const face=c.createLinearGradient(0,-r,0,r);
 face.addColorStop(0,'#fffdf4');face.addColorStop(.62,'#f1efe1');face.addColorStop(1,'#c7cbbd');c.fillStyle=face;c.fill();
 if(kit)kitFace42(c,kit,r);
 if(im){
  const w=r*(kit?1.26:1.58)/Math.max(im.naturalWidth,im.naturalHeight);
  c.save();circle(c,0,-1,r-5.8);c.clip();c.drawImage(im,-im.naturalWidth*w/2,-1-im.naturalHeight*w/2,im.naturalWidth*w,im.naturalHeight*w);c.restore();
 }else{
  c.fillStyle='#1b3035';c.textAlign='center';c.font='bold '+r*.6+'px sans-serif';c.fillText(t.name.slice(0,2).toUpperCase(),0,r*.18);
 }
 c.beginPath();c.arc(0,-1,r-1.6,3.55,5.25);c.strokeStyle='#ffffffdb';c.lineWidth=1.1;c.stroke();
 if(s){c.strokeStyle='#fff3d4';c.lineWidth=1.5;for(let j=0;j<3;j++){c.beginPath();c.arc(0,-.5,r-2,1.30+j*.19,1.39+j*.19);c.stroke()}}
 return canvas;
}
function drawDisc(c,p,t,s,selected,turn,rotate){
 const im=crest(t),ready=im?.complete&&im.naturalWidth,kit=apparel42(t,s);
 const key=[im?.src||t.id||t.name,s,p.r,ready?1:0,kit?.shirt,kit?.accent,kit?.design].join('/');
 if(!skins.has(key)){
  if(skins.size>96)skins.clear();
  const layer=skin(t,s,p.r,ready?im:null);
  layer.addEventListener('contextlost',()=>{
   if(skins.get(key)===layer)skins.delete(key);
  },{once:true});
  skins.set(key,layer);
 }
 const size=p.r*2+16;c.save();c.translate(p.x,p.y);if(rotate)c.rotate(rotate*Math.PI/2);
 if(selected){circle(c,0,0,p.r+4.5);c.strokeStyle=turn?'#fff08c':'#f3f8f2';c.lineWidth=turn?3.8:2.6;c.stroke()}
 c.drawImage(skins.get(key),-size/2,-size/2,size,size);c.restore();
}

return {drawDisc,supporterColor};
})();
