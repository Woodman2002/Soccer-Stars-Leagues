"""Vergelijk de schijven van de club met de twee routes uit een opgeslagen film."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from browser import Handler,ROOT,DIST

def run(b,url):
    p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,service_workers='block')
    names=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    modules=['world/career','world/deals','ui/career','ui/shared','ui/discs']
    tail='\nwindow.parts49=['+','.join('module'+str(names.index(k+'.js')) for k in modules)+'];'
    p.route('**/ui/game.js',lambda route:route.fulfill(content_type='application/javascript',body=(DIST/'site/ui/game.js').read_text()+tail))
    p.goto(url)
    expect(p.locator('.landing31')).to_be_visible(timeout=30000)
    result=p.evaluate("""async()=>{
      const [C,D,U,S,V]=parts49;
      const base=C.createWorld('c0',23901);
      const worlds=[];
      for(const [name,colour,away] of [['Olympia','#345b81','#fdfdfd'],['Vesta','#990e47','#aaffcc']]){
        const w=structuredClone(base);
        D.payPrivate21(w,4000,'Proeftegoed','c0');
        const q=D.foundOwner21(w,{name,place:'Leiden',short:name.slice(0,3),country:'Nederland',stadium:'Polderpark',capital:2700,
          colour,trim:'#ffefac',away,mark:'Kroon',vision:'Jeugd',shape:'Ruit',pattern:'Helften',awayPattern42:'Dwars',awayTrim42:'#2d173b'});
        if(!q.includes('opgericht'))throw Error(q);
        worlds.push(w);
      }
      const draw=(team,side)=>{
        const cv=document.createElement('canvas');cv.width=cv.height=84;
        V.drawDisc(cv.getContext('2d'),{x:42,y:42,r:27},team,side,false,true,false);
        return cv.toDataURL();
      };
      const rows=[];
      let old,first;
      for(const i of [0,1,0]){
        const w=worlds[i],t=w.teams[w.owner21.active];
        await U.openCareer(w);
        const film=S.byId[t.id];
        // Compare equally loaded images, including the custom SVG over the kit.
        V.watchCrests([t],()=>{})();
        const badge=new Image();badge.src=t.logo;await badge.decode();
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        const intended=[t.founded21.colour,t.founded21.away];
        const observed=[0,1].map(s=>V.supporterColor(film,s));
        const live=[0,1].map(s=>draw(t,s));
        const same=[0,1].map(s=>draw(film,s)===live[s]);
        old??=film;first??=live;
        rows.push({id:t.id,name:t.name,saved:film.name,intended,observed,same,original:[0,1].every(s=>draw(old,s)===first[s])});
      }
      await U.openCareer(base);
      return {rows,orphan:Object.hasOwn(S.byId,old.id)};
    }""")
    print(result,flush=True)
    for row in result['rows']:
        assert row['name']==row['saved'] and row['intended']==row['observed']
        assert all(row['same']) and row['original']
    assert not result['orphan']
    p.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=DIST/'site')) as srv,sync_playwright() as pw:
        Thread(target=srv.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:run(b,'http://127.0.0.1:'+str(srv.server_port)+'/')
        finally:b.close();srv.shutdown()
