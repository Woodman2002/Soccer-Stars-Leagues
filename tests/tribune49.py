"""Vergelijk de echte pixels en aanraakprojectie bij een lege, gedeeltelijke en volle tribune."""
from base64 import b64decode
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
from app38 import serve
from browser import ROOT,DIST,ZIP
from mobile import begin_match,act
import json

def trial(p,site,url):
    # Read-only module references in one disposable page. Pass the turnout
    # directly to the renderer. The same match and canvas are reused throughout.
    files=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    refs=','.join(f'module{files.index("ui/"+name+".js")}' for name in ['live','stadium','pitch'])
    script=(site/'ui/game.js').read_text()+f'\nwindow.tribune49=[{refs}];'
    p.route('**/ui/game.js',lambda r:r.fulfill(content_type='application/javascript',body=script))
    p.goto(url)
    p.emulate_media(reduced_motion='reduce')
    begin_match(p,'training')
    act(p,'pause')
    p.evaluate("""()=>{
     const [L,S,P]=tribune49,m=L.liveState().m;
     const c=document.createElement('canvas');
     c.style.cssText='position:fixed;inset:0;width:984px;height:516px';
     document.body.append(c);
     window.state49=JSON.stringify(m);
     window.preview49=(seats)=>{
       const crowd=S.standPlan49(seats);
       const project=P.draw(c,m,{crowd,occasion:seats.atmosphere36?'Derby':''});
       const box=c.getBoundingClientRect();
       const points=[[0,0],[420,240],[840,480],[475,248]].map(([x,y])=>
        project({clientX:box.left+x+72,clientY:box.top+y+18}));
       if(JSON.stringify(m)!==state49)throw Error('wedstrijd gewijzigd');
       return {url:c.toDataURL(),occupied:crowd.length,away:crowd.filter(f=>f.side).length,points};
     };
    }""")
    pictures={}
    for name,present,away in [('leeg',0,0),('klein',2000,200),('verkoop',23861,161),('vol',33200,0),('derby',33200,8300),('opnieuw',0,0)]:
        row=p.evaluate('preview49',dict(attendance=present,capacity=33200,away=away,atmosphere36=int(name=='derby')))
        path=DIST/f'tribune-{name}.png'
        path.write_bytes(b64decode(row.pop('url').split(',')[1]))
        pixels=Image.open(path).convert('RGB')
        assert pixels.size==(984,516)
        for xy,(x,y) in zip(row.pop('points'),[(0,0),(420,240),(840,480),(475,248)]):
            assert abs(xy['x']-x)<1e-8 and abs(xy['y']-y)<1e-8
        print(name,present,away,row,flush=True)
        if pictures:
            diff=ImageChops.difference(pictures['leeg'],pixels)
            assert not diff.crop((0,18,984,498)).getbbox(),name
            assert bool(diff.getbbox())==bool(present)
        pictures[name]=pixels
    assert ImageChops.difference(pictures['vol'],pictures['derby']).getbbox()

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        site=Path(temp)
        with ZipFile(ZIP) as z:z.extractall(site)
        with serve(site) as url:
            b=pw.chromium.launch(executable_path=which('chromium'))
            try:
                p=b.new_page(viewport=dict(width=1080,height=740),is_mobile=True,has_touch=True,service_workers='block')
                trial(p,site,url)
            finally:b.close()
