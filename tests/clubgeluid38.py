"""Gebruik de audiomodule van de ZIP, echte lokale MP3's en Chromiums Web Audio."""
import json
from zipfile import ZipFile
from browser import ROOT
from coach_upgrade import click
from playwright.sync_api import expect

# The normal page keeps its imports private. Evaluate only the audio module
# from the served ZIP separately in the same offline origin. Observe buffer
# names at source.start, without supplying any replacement audio or clock.
AUDIO="""async()=>{
 const Native=window.AudioContext,bytes=Response.prototype.arrayBuffer;
 const urls=new WeakMap(),started=[],decoded=new Set();
 let context;
 try{
  Response.prototype.arrayBuffer=async function(){
   const data=await bytes.call(this);
   urls.set(data,this.url.split('/').pop());return data
  };
  window.AudioContext=class extends Native{
   constructor(){super();context=this}
   async decodeAudioData(data){
    const value=await super.decodeAudioData(data),key=urls.get(data);
    urls.set(value,key);decoded.add(key);return value
   }
   createBufferSource(){
    const node=super.createBufferSource(),start=node.start.bind(node);
    node.start=(...args)=>{started.push(urls.get(node.buffer));return start(...args)};
    return node
   }
  };
  /* MODULERUIMTE */
  api.setClubAudio(true);
  api.homeCrowd({m:{teams:[{id:'c23'},{id:'c0'}]}},{attendance:20000,capacity:25000});
  api.unlockSound();
  await Promise.all([context.resume(),api.loadSamples(context)]);
  const start=performance.now();
  while(!decoded.has('rodaGoal.mp3')&&performance.now()-start<10000)await new Promise(r=>setTimeout(r,25));
  const open=started.length;
  api.stadium('goal');
  const home=started.slice(open),after=started.length;
  api.stadium('awayGoal');
  const away=started.slice(after);
  api.stopStadium();
  return {home,away,decoded:decoded.size,mode:context.state}
 }finally{
  window.AudioContext=Native;Response.prototype.arrayBuffer=bytes;
  await context?.close();
 }
}"""

def check_audio(page,archive):
    with ZipFile(archive) as z:
        source=z.read('ui/game.js').decode()
    files=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    index=files.index('ui/audio.js')
    key=f'module{index}'
    code=source[source.index('const '+key+'='):source.index('const module'+str(index+1)+'=')]
    code=code.replace('import.meta.url',"new URL('./ui/game.js',location.href).href")
    page.bring_to_front()
    events=page.evaluate(AUDIO.replace('/* MODULERUIMTE */',code+f'\nconst api={key};'))
    print('Offline Roda',events,flush=True)
    assert events['mode']=='running'
    assert events['home'].count('rodaGoal.mp3')==1
    assert len(events['away'])==1 and events['away'][0] in ('awayGoal.mp3','uit.mp3','uitbarsting.mp3','stadiongoal.mp3')
    click(page,'setup:local')
    click(page,'newfree')
    click(page,'pause')
    logos=page.locator('#sheet .pauseScore21 img')
    assert logos.count()>=2
    for img in logos.all():
        assert img.evaluate('async n=>{await n.decode();return n.naturalWidth>0}')
    click(page,'sound')
    expect(page.locator('[data-act=sound]')).to_contain_text('uit')
    click(page,'exitlive')
    assert page.reload().from_service_worker
    click(page,'resumefree')
    click(page,'pause')
    expect(page.locator('[data-act=sound]')).to_contain_text('uit')
    click(page,'sound')
    expect(page.locator('[data-act=sound]')).to_contain_text('aan')
    click(page,'exitlive')
    print('Offline hervatting met beide logo’s en bewaarde geluidskeuze')
