"""Controleer de Web Audio-uitgang in een lokale wedstrijd zonder audio op te nemen.
Gebruik python3 tests/geluidskeuze346.py met de gebouwde Pages-ZIP.
"""
from io import BytesIO
from collections import Counter
from http.server import ThreadingHTTPServer
from zipfile import ZipFile
from shutil import which
from threading import Thread
from hashlib import sha256
from playwright.sync_api import sync_playwright,expect
from clubupgrade49 import Pages,PREFIX
from browser import ZIP
from mobile import act,begin_match,match_record,pitch,Touch

# Observe existing MP3 paths, taps after each effect's gain and after the
# compressor. Analyser nodes have no output. Keep only scalar activity
# counters above the threshold, never export or record audio data.
METER="""(() => {
 const paths=new WeakMap(),amps=new WeakMap(),meters=new Map();
 // Keep timings separate from the frequency counters. Playback alone does
 // not prove that the signal made it through its gain and the compressor.
 const whistle={}, fetchClip=window.fetch, play=AudioBufferSourceNode.prototype.start;
 const sinceRequest=()=>Math.round(performance.now()-whistle.request);
 window.fetch=function(url,...args){
  if(String(url).endsWith('/whistle.mp3'))whistle.request=performance.now();
  return fetchClip.call(this,url,...args);
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  const result=play.apply(this,args);
  if(paths.get(this.buffer)==='whistle'){
   whistle.started=sinceRequest();
   this.addEventListener('ended',()=>{whistle.ended=sinceRequest()},{once:true});
  }
  return result;
 };
 const bytes=Response.prototype.arrayBuffer, decode=BaseAudioContext.prototype.decodeAudioData;
 Response.prototype.arrayBuffer=async function(...args) {
  const b=await bytes.apply(this,args); if(this.url.endsWith(".mp3"))paths.set(b,this.url.split('/').pop().split('.')[0]);return b;
 };
 BaseAudioContext.prototype.decodeAudioData=function(data,...args) {
  const k=paths.get(data), p=decode.call(this,data,...args);
  if(k)p.then(b=>{paths.set(b,k);if(k==='whistle')whistle.decoded=sinceRequest()},()=>{});
  return p;
 };
 const connect=AudioNode.prototype.connect, disconnect=AudioNode.prototype.disconnect;
 let master, totals, ticks, time;
 function reset(){totals={};ticks=0;time=master?.context.currentTime||0}
 reset();
 AudioNode.prototype.connect=function(node,...args) {
  const result=connect.call(this,node,...args);
  if(this instanceof AudioBufferSourceNode&&node instanceof GainNode)amps.set(node,paths.get(this.buffer)||'unknown');
  if(amps.has(this)||node===this.context.destination) {
   if(node===this.context.destination)master=this;
   const name=node===this.context.destination?'MIX':amps.get(this);
   const an=this.context.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=0;
   connect.call(this,an);meters.set(this,{an,name});
  }
  return result;
 };
 AudioNode.prototype.disconnect=function(...args){
  const res=disconnect.apply(this,args);if(!args.length)meters.delete(this);return res;
 };
 const bins=new Float32Array(512);
 setInterval(()=>{
  if(!master)return;
  ticks++;
  for(const {an,name} of meters.values()) {
   an.getFloatFrequencyData(bins);
   if(bins.some(bin=>bin>-90)){
    if(name==='whistle'&&whistle.firstSignal==null)whistle.firstSignal=sinceRequest();
    totals[name]=(totals[name]||0)+1;
   }
  }
 },15);
 window.probe={reset,opening:()=>({decoded:whistle.decoded,started:whistle.started,
  firstSignal:whistle.firstSignal,ended:whistle.ended}),read:()=>({ctx:master?.context.state||'none',
  output:master?.constructor.name||'none',elapsed:Math.round(((master?.context.currentTime||0)-time)*1000),ticks,totals})};
})();"""
beds={'bed','tribune','smallBed','fullBed'}
goals={'goal','thuis','roar','uitbarsting','stadiongoal','localGoal','smallGoal','lateGoal'}

def reset(p):p.evaluate('probe.reset()')
def phase(p,label,active=True):
    data=p.evaluate('probe.read()')
    print(label,data,flush=True)
    assert data['ctx']=='running' and data['output']=='DynamicsCompressorNode'
    assert data['ticks']>=6 and data['elapsed']>=140
    assert (data['totals'].get('MIX',0)>=3 if active else not data['totals'])
    return set(data['totals'])

def silent(p):
    data=p.evaluate('probe.read()')
    assert data['output']=='none' and not data['totals'],data


def run(p,switch):
    expect(p.locator('.landing31')).to_be_visible()
    if switch:
        act(p,'device')
        act(p,switch)
        assert p.evaluate("k=>localStorage.getItem('ssl-'+k)",switch)==('off' if switch=='sound' else '0')
        act(p,'close')
    begin_match(p,'local')
    p.wait_for_timeout(1450)
    times=p.evaluate('probe.opening()')
    print('Whistle ms from request',switch or 'normal',times,flush=True)
    if switch=='sound':
        silent(p)
    else:
        opening=phase(p,'kickoff')
        assert times['decoded'] is not None, times
        assert (times['started'] is not None)==(switch!='effects'), times
        assert bool(opening & beds)==(switch!='terrace'), opening
        assert ('whistle' in opening)==(switch!='effects'), opening
    act(p,'pause')
    if not switch:
        p.wait_for_timeout(280)
        reset(p)
        p.wait_for_timeout(490)
        phase(p,'paused',False)
    act(p,'exitlive')
    expect(p.locator('.landing31')).to_be_visible()
    match_record(p,'direct')
    reset(p)
    act(p,'resumefree')
    expect(p.locator('#turn')).to_have_text('Thuis aan zet')
    p.wait_for_timeout(500)
    if not switch:
        assert phase(p,'resumed') & beds
    reset(p)
    xy=pitch(p)
    Touch(p).drag(xy(475,248),xy(295,248))
    banner=p.locator('#goalbanner')
    expect(banner).to_be_visible(timeout=5000)
    expect(banner).to_have_attribute('data-side','0')
    expect(p.locator('#score')).to_have_text('1 – 0')
    p.wait_for_timeout(1050)
    if switch=='sound':
        return silent(p)
    shot=phase(p,'home goal 1:0')
    if switch=='terrace':
        assert {'shot','ball'}<=shot and not shot & beds and not shot & goals
        return
    if switch=='effects':
        assert not {'shot','ball','whistle'} & shot and shot & beds and shot & goals
        return
    assert {'shot','ball'}<=shot and shot & beds and shot & goals
    expect(banner).not_to_be_visible(timeout=6000)
    act(p,'pause')
    act(p,'sound')
    assert p.evaluate("localStorage.getItem('ssl-sound')")=='off'
    act(p,'close')
    expect(p.locator('#sheet')).not_to_be_visible()
    p.wait_for_timeout(200)
    reset(p)
    p.wait_for_timeout(540)
    phase(p,'muted, playing',False)
    act(p,'pause')
    act(p,'sound')
    assert p.evaluate("localStorage.getItem('ssl-sound')")=='on'
    reset(p)
    act(p,'close')
    expect(p.locator('#sheet')).not_to_be_visible()
    p.wait_for_timeout(750)
    assert phase(p,'unmuted, playing') & beds

blob=ZIP.read_bytes()
print(ZIP,sha256(blob).hexdigest())
with ZipFile(BytesIO(blob)) as archive,ThreadingHTTPServer(('127.0.0.1',0),Pages) as srv,sync_playwright() as pw:
    srv.version=(1,archive)
    srv.hits=Counter()
    Thread(target=srv.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--mute-audio','--disk-cache-size=1024'])
    print('Chromium',browser.version,'390x844 touch; frequency threshold -90 dB, polls at 15ms intervals')
    try:
        for switch in (None,"effects","terrace","sound"):
            with browser.new_context(locale='nl-NL',is_mobile=True,has_touch=True,viewport={'width':390,'height':844},service_workers='block') as context:
                p=context.new_page()
                p.set_default_timeout(5000)
                errors=[]
                p.on('pageerror',lambda e: errors.append(str(e)))
                p.add_init_script(METER)
                p.goto('http://127.0.0.1:'+str(srv.server_port)+PREFIX)
                run(p,switch)
                assert not errors,errors
                print('Geslaagd',switch or 'pauze en hervatting')
    finally:
        browser.close()
        srv.shutdown()
