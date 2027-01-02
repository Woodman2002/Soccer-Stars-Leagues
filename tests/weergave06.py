"""Controleer oude en nieuwe kansmetingen en het analysecentrum in de echte bundel.

Alleen in de tijdelijke browserpagina komen de modules beschikbaar. De grenzen
van duizendsten zijn geconstrueerde testdata, geen kalibratieresultaten.
"""
from functools import partial
from http.server import ThreadingHTTPServer
import json
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from browser import Handler,ROOT,DIST
from vooraf06 import value,fitted
from decimal import Decimal, ROUND_HALF_UP

def summary_value(n):
    digits='0.001' if 0<n<5 or 995<=n<=1005 and n!=1000 else '0.01'
    return str((Decimal(n)/1000).quantize(Decimal(digits),rounding=ROUND_HALF_UP)).replace('.',',')


# Play a real shot and inject the listed boundary cases in a separate
# disposable test copy of the forecast. All subsequent storage, packing,
# field rendering and playback use the actual game modules.
SETUP="""board => {
 const [M,C,R,V,U,S,D,O,Q,W,A]=test06;
 const w=C.createWorld('c0',23903,['c0','c1','c2','c3']);
 const game=()=>M.createMatch(w.teams.c0,w.teams.c1,{seed:123,perHalf:6,first:0});
 function trial(x,layout){
  const m=game();
  m.kick=layout==='kick';m.recordReplays=true;
  m.board.forEach((v,i)=>{const [x,y,r,mass]=board.board[i];Object.assign(v,{x,y,r,m:mass})});
  Object.assign(M.active(m,0),board.player);
  const estimate=Q.estimateChance;
  if(x==null)delete m.expected;
  else if(layout!=='kick')Q.estimateChance=(...args)=>{
   const q=estimate(...args);
   q.xg=x;
   q.test23=layout===16?[2,3,1,7,5,...q.test23.slice(5,13),2,1]:
    layout===14?[4,6,2,12,12,...q.test23.slice(5,13),2]:
    layout===12?[1,1,0,2,2,...q.test23.slice(5,13)]:
    [40,120].includes(layout)?[Math.round(x*layout/1000),0,0,layout,layout,...q.test23.slice(5,13),layout]:q.test23;
   return q;
  };
  try{if(!M.shoot(m,board.action))throw Error('Geen zet');}
  finally{Q.estimateChance=estimate}
  while(m.phase==='rolling')M.tick(m);
  return m;
 }
 const record=(m,day=3)=>({day,type:'cup',h:'c0',a:'c1',code:'Nederland',
  sc:m.score,film21:R.pack21(m),goals:m.goals,expected:m.expected,stats:m.stats,
  packed23:S.packReport23(S.report21(m)),summary23:[[['',''],['','']],null,null,[[0,0,0,0],[0,0,0,0]],m.openingGrid]});
 window.inspect06=async([x,layout])=>{
  const data=record(trial(x,layout));
  const blob=await W.backupFile({format:'ssl-backup-1',w:{...w,fixtures:[data]}});
  const copy=await W.readBackupFile(blob), f=copy.w.fixtures[0];
  const r=S.unpackReport23(f.packed23);
  window.draw06=()=>{
   U.modal('Verslag',D.matchDetail(f,['PSV','Ajax']));
   V.bindFilm21(f);
  };
  window.draw06();
  return {xg:f.expected?.[0][1]??null,shot:f.film21[0][0].xg21??null,
   hits:r.extra23[0][5],value:r.actions[0][7],probe:r.extra23[0][8]};
 };
 window.firstTurns06=()=>{
  const m=game(),values=[];
  for(let i=0;i<3;i++){
   if(!M.shoot(m,{slot:m.turn*5,power:.035,angle:0}))throw Error('Geen zet');
   while(m.phase==='rolling')M.tick(m);
   const root=document.createElement('div');
   const scores=game=>{
    root.innerHTML=D.matchDetail(game,['PSV','Ajax']);
    if(!!root.querySelector('.noXg49')!==(i<2))throw Error('Toelichting bij een ontbrekende xG-meting');
    return [...root.querySelectorAll('.ssl-x strong')].map(e=>e.innerText);
   };
   values.push([scores(m),scores(record(m))]);
  }
  return values;
 };
 window.distribution06=async()=>{
  const m=game();
  m.recordReplays=true;A.simulate(m);
  const f=record(m);
  const blob=await W.backupFile({format:'ssl-backup-1',w:{...w,fixtures:[f]}});
  const data=await W.readBackupFile(blob);
  const copy=data.w.fixtures[0], r=S.unpackReport23(copy.packed23);
  if(JSON.stringify(r.actions)!==JSON.stringify(S.report21(m).actions))throw Error('Zetten ongelijk');
  U.modal('Verslag',D.matchDetail(copy,['PSV','Ajax']));
  V.bindFilm21(copy);
  window.sample06=copy;
  return {n:r.actions.length,events:r.actions.map((a,i)=>[a[7],copy.film21[i][0].xg21,a[1]]),sum:copy.expected,score:copy.sc};
 };
 window.select06=()=>{
  const f=sample06,d={...f};
  delete d.packed23;delete d.film21;
  d.summary23=structuredClone(f.summary23);
  d.summary23[2]=['p-test','Arjan Proef',1,73];
  U.modal('Archief',D.matchDetail(d,['PSV','Ajax']));
  V.bindFilm21(d);
  const state={...w,year:2,day:20,fixtures:[{...f,day:20},{...f,day:5,gate:9999,prizes:[8888,7777]},
   {...d,day:4,type:'league'},{...d,h:'c2',day:2},{...d,h:'c2',day:1}],
   history:[{year:1,aug16:true,track32:{clubs:{c0:[0,0,'Oude ploeg']}},reports:[{...d,day:69}]}]};
  const frozen=JSON.stringify(state);
  window.unchanged06=()=>JSON.stringify(state)===frozen;
  window.round06=()=>{
   const games=[{...f,round:0},{...f,round:1}];
   O.show({...w,games,round:1,groups:[['c0','c1','c2']],title:'Proeftoernooi'},games[1],'c1');
  };
  window.opponent06=()=>O.show(state,state.fixtures[0],'c1');
  window.teams06=()=>{
   const withCounts={...state,fixtures:[{...f,day:9},{...f,type:'friendly'},
     {...f,forfeit14:{}},{...f,withdrawn22:true},{...f,expected:null}],history:[]};
   U.modal('Statistieken',D.archive23(withCounts));
  };
 };
}"""

def start06(p,url,site):
    modules=json.loads((ROOT/'src/bundles.json').read_text())['ui/game.js']
    rows=['core/match.js','world/career.js','core/replay.js','ui/review.js','ui/shared.js',
        'core/match-stats.js','ui/statistics.js','ui/opposition.js','core/chance.js','world/storage.js','core/ai.js']
    aliases=[f'module{modules.index(r)}' for r in rows]
    script=(site/'ui/game.js').read_text()+'\nwindow.test06=['+','.join(aliases)+'];'
    p.route('**/ui/game.js',lambda r:r.fulfill(content_type='application/javascript',body=script))
    p.goto(url)
    expect(p.locator('.landing31')).to_be_visible()
    samples=json.loads((ROOT/'tests/beginstanden/kansborden06.json').read_text())
    p.evaluate(SETUP,next(c for c in samples if c['type']=='terugkaats'))

def run(p,url):
    start06(p,url,DIST/'site')
    sheet=p.locator('#sheet')
    tab=lambda name:sheet.locator('[data-set23=tab][data-v="'+name+'"]').tap()
    zeroes=[['–','–'],['–','0,00'],['0,00','0,00']]
    assert p.evaluate('firstTurns06()')==[[v,v] for v in zeroes]
    for x,layout,did in [(None,None,None),(0,40,0),(1,12,2),(4,16,9),(995,14,14),(999,16,9),(1000,40,40),
                         (0,120,0),(17,120,2),(992,120,119),(1000,120,120),(0,'kick',None)]:
        data=p.evaluate('v=>inspect06(v)',[x,layout])
        assert data['xg']==x
        if layout=='kick':
            assert data['shot'] is None
            expect(sheet.locator('.ssl-x strong')).to_have_text(['–','–'])
            sheet.locator('.a21-film').tap()
            expect(sheet.locator('.hint21')).to_contain_text('Aftrap')
            continue
        assert data['shot']==x
        if x is not None:
            assert data['value']==x
            expected=summary_value(x)
            expect(sheet.locator('.ssl-x strong')).to_have_text([expected,'–'])
        else:
            expect(sheet.locator('.ssl-x')).to_have_count(0)
            expect(sheet).to_contain_text('Geen kansmetingen beschikbaar')
        tab('Schoten')
        card=sheet.locator('.pick23')
        expect(card.locator('strong')).to_have_text(('–' if x is None else value(x))+' xG')
        if did is not None:
            expect(card).to_contain_text(f'{did} van {layout} varianten binnen')
            if layout>=40 and did==0:expect(card).to_contain_text('De proef kan een kleine kans missen')
            if layout>=40 and did==layout:expect(card).to_contain_text('De proef geeft geen garantie')
            expect(card).not_to_contain_text('40/2')
        else:expect(card).to_contain_text('Geen kansmeting')
        assert len(data['hits'])>=6
        card.locator('[data-set23=contact]').select_option('0')
        expect(card).to_contain_text(str(tuple(data['hits'][1:3])))
        sheet.locator('[data-set23=half]').select_option('1')
        sheet.locator('[data-set23=player]').select_option('0')
        expect(card).to_be_visible()
        fitted(p,layout)
        card.locator('[data-set23=play]').tap()
        expect(sheet.locator('.hint21')).to_contain_text('geen kansmeting' if x is None else 'xG '+value(x))
        print('export en weergave',x,data['probe'],flush=True)
    total=p.evaluate('distribution06()')
    by_side=[0,0]
    for x,film,s in total['events']:
        assert x==film or film is None and not x
        by_side[s]+=x
    assert [r[1] for r in total['sum']]==by_side and max(by_side)>1000
    assert sheet.locator('.ssl-x strong').all_text_contents()==[summary_value(x) for x in by_side]
    print('hele duel',total['n'],total['score'],by_side,flush=True)
    tab('Verloop')
    sheet.locator('[data-set23=play][data-v="-1"]').tap()
    expect(sheet.locator('#from21')).to_have_text('Eerste hoogtepunt')
    p.evaluate('select06()')
    expect(sheet).to_contain_text('alleen teamtotalen')
    expect(sheet.locator('.a21-film,.lab23')).to_have_count(0)
    p.evaluate('teams06()')
    expect(sheet.locator('h4').first).to_contain_text('1 duel')
    p.evaluate('opponent06()')
    centre=sheet.locator('.op37')
    choice=lambda what:centre.locator('[data-op06="'+what+'"]').tap()
    count=lambda n:expect(centre.locator('.sources37 summary')).to_contain_text('· '+str(n))
    count(5)
    expect(centre).to_contain_text('1 van 5 met spelersverslag, 1 met film')
    centre.locator('details > summary').first.tap()
    choice('recent')
    count(3)
    choice('year')
    count(4)
    choice('duels')
    count(2)
    choice('same')
    count(1)
    centre.locator('.danger37 summary').tap()
    expect(centre.locator('.danger37 polyline')).to_have_count(sum(total['score']))
    expect(centre.locator('.danger37 .danger06 strong').first).to_contain_text('Voor · '+str(total['score'][1]))
    for xy in centre.locator('.danger37 polyline').evaluate_all("nodes=>nodes.map(n=>n.getAttribute('points'))"):
        assert float(xy.split()[-2])>=840
    fitted(p,'tegenstander')
    sources=centre.locator('.sources37')
    sources.locator('summary').tap()
    link=sources.locator('button')
    expect(link).to_have_count(1)
    expect(link).to_contain_text('Verslag en film')
    expect(link).to_contain_text('10 jul 2027')
    link.scroll_into_view_if_needed()
    pos=sheet.evaluate('n=>n.scrollTop')
    link.tap()
    expect(sheet.locator('.fixture-pair strong')).to_have_text(' – '.join(map(str,total['score'])))
    expect(sheet).not_to_contain_text('€')
    expect(sheet.locator('.a21-film')).to_be_visible()
    expect(sheet.locator('.lab23')).to_be_visible()
    sheet.locator('.a21-film').tap()
    expect(sheet.locator('#history20 option')).to_have_count(total['n'])
    sheet.get_by_role('button',name='Terug naar verslag').tap()
    sheet.get_by_role('button',name='Terug naar analyse').tap()
    expect(link).to_be_focused()
    assert abs(pos-sheet.evaluate('n=>n.scrollTop'))<=1
    for key in ('year','duels','same'):
        expect(centre.locator('[data-op06="'+key+'"]')).to_have_attribute('aria-pressed','true')
    expect(centre.locator('.danger37 .danger06 strong').first).to_be_visible()
    expect(centre.locator('[data-team37="1"]')).to_have_attribute('aria-pressed','true')
    assert p.evaluate('unchanged06()')
    choice('last')
    count(1)
    centre.locator('.danger37 summary').tap()
    expect(centre).to_contain_text('Arjan Proef · 1×')
    expect(centre).to_contain_text('Geen contactpositie')
    expect(centre.locator('.danger37 polyline')).to_have_count(0)
    sources.locator('summary').tap()
    expect(link).to_contain_text('Teamcijfers')
    expect(link).to_contain_text('Oude ploeg')
    expect(link).to_contain_text('13 okt 2026')
    link.tap()
    expect(sheet.locator('.fixture-pair')).to_contain_text('Oude ploeg')
    expect(sheet).to_contain_text('alleen teamtotalen')
    expect(sheet.locator('.a21-film,.lab23')).to_have_count(0)
    sheet.locator('[data-stats49] > summary').tap()
    expect(sheet.locator('[data-stats49] table').first).to_be_visible()
    sheet.get_by_role('button',name='Terug naar analyse').tap()
    expect(link).to_be_focused()
    assert p.evaluate('unchanged06()')
    choice('all')
    count(2)
    centre.locator('select').select_option('c2')
    expect(centre).to_contain_text('Nog geen gespeelde duels')
    fitted(p,'geen metingen')
    p.evaluate('round06()')
    count(1)
    sources.locator('summary').tap()
    expect(link).to_contain_text('Ronde 1')
    link.tap()
    expect(sheet).to_contain_text('Ronde 1')
    expect(sheet).not_to_contain_text('jul 2026')
    expect(sheet.locator('.a21-film')).to_be_visible()
    sheet.get_by_role('button',name='Terug naar analyse').tap()
    expect(link).to_be_focused()
    print('filters en samenvatting in orde')

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=DIST/'site')) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            p=browser.new_page(locale='nl-NL',viewport=dict(width=320,height=700),has_touch=True,is_mobile=True,service_workers='block')
            p.set_default_timeout(12000)
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            try:
                run(p,f'http://127.0.0.1:{server.server_port}/')
                assert not errors,errors
            except Exception:
                print(errors,p.locator('body').inner_text()[-360:])
                p.screenshot(path=DIST/'weergave-fout.png')
                raise
        finally:
            browser.close()
            server.shutdown()
