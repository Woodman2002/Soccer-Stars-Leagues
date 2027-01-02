"""Vergelijk via de echte bediening. Open uitsluitend lege lokale profielen.

Geef de uitgepakte Kaatsvoetbal-ZIP apart mee via --kaatsvoetbal.
De referentie wordt alleen lokaal gelezen. Er wordt geen code van overgenomen.
"""
from argparse import ArgumentParser
from contextlib import contextmanager
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from json import dumps
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,click
from mobile import seed_next_draw
from facilities import export

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

@contextmanager
def local(browser,source):
    assert (source/'index.html').is_file(),source
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=source))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True,is_mobile=True,locale='nl-NL')
        p.set_default_timeout(12000)
        p.on('dialog',lambda a:a.accept())
        p.on('pageerror',lambda e:print('fout',str(e),flush=True))
        url='http://127.0.0.1:'+str(server.server_port)+'/'
        p.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) else route.abort())
        p.goto(url)
        yield p
        p.close()
    finally:
        server.shutdown()
        server.server_close()

def capture(p,name):
    p.evaluate('async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))}')
    p.wait_for_timeout(190)
    body=p.locator('body').inner_text()
    controls=p.locator('button:visible,summary:visible,select:visible,input:visible').evaluate_all("""a=>a.slice(0,164).map(e=>[e.id,e.tagName,e.disabled,e.innerText.slice(0,26),e.dataset,e.value])""")
    if folder:
        (folder/(name+'.txt')).write_text(body+'\n\n'+dumps(controls,ensure_ascii=False))
        p.screenshot(path=folder/(name+'.png'),animations='disabled')
    print(name,len(body),len(controls),body[:76].replace('\n',' '),flush=True)

def touch(p,key):
    p.locator(key+':visible').first.tap()

def go(p,route):
    hub=route.split('/')[0]
    target='[data-k13nav="'+hub+'"]'
    if not p.locator(target+':visible').count():
        touch(p,'[data-k13nav=menu]')
        # In 18 staan de meeste onderwerpen rechtstreeks in Menu.
        direct='[data-k13go="'+route+'"]'
        target='[data-k13go="'+hub+'"]'
        p.locator(direct+':visible,'+target+':visible').first.wait_for()
        if p.locator(direct+':visible').count():
            touch(p,direct)
            return
    touch(p,target)
    touch(p,'[data-k13go="'+route+'"]')

def enter(p,kind='manager',club=None):
    touch(p,'#k75NewCareer')
    expect(p.locator('#mStartFixed')).to_be_checked()
    capture(p,kind+'-keuze')
    if kind=='nul':touch(p,'[data-k14m=nul]')
    if club:
        for key in ('#k14SuPick','[data-pkc=Nederland]','[data-pkd="2"]',f'[data-pkpick="Nederland|{club}"]'):
            touch(p,key)
    touch(p,'#cmNew')
    expect(p.locator('[data-k13nav=menu]').first).to_be_visible(timeout=30000)
    p.wait_for_timeout(650)
    capture(p,kind+'-begin')

def scout(p):
    def cash():return p.evaluate("()=>cmTeam(cm.my).cash")
    before=cash()
    go(p,'transfers/scout')
    capture(p,'scout')
    p.get_by_text('Zoekopdracht starten',exact=True).filter(visible=True).first.tap()
    capture(p,'scout-uit')
    expect(p.locator('body')).to_contain_text('Rapport verwacht',use_inner_text=True)
    bedrag=p.locator('body').inner_text().split('Kosten')[-1].split('€')[1].strip().split()[0]
    print('Kas scouting',before,cash(),'Kosten',bedrag,flush=True)
    assert round((before-cash())*1000)==int(bedrag.replace('.',''))>0

def team(p):
    go(p,'squad/squad')
    capture(p,'selectie')
    go(p,'squad/fit')
    capture(p,'training')
    p.get_by_text('Iedereen Normaal',exact=True).filter(visible=True).first.tap()
    capture(p,'training-na')
    expect(p.locator('body')).to_contain_text('8 spelers')
    plans=p.evaluate("()=>cmTeam(cm.my).players.map(p=>p.k10Plan)")
    assert plans==[1]*8,plans
    go(p,'club/facilities')
    capture(p,'voorzieningen')
    for el in p.locator('summary:visible').filter(has_text='Wat doet het').all():el.tap()
    capture(p,'zorg')
    expect(p.locator('body')).to_contain_text('Minder en kortere blessures')
    go(p,'squad/squad')
    touch(p,'[data-k13prof]')
    capture(p,'profiel')

def academy(p,source,other=None):
    go(p,'club/youth')
    capture(p,'school-andere-club' if other else 'school')
    roster=p.evaluate('()=>cmTeam(cm.my).youth.map(y=>[y.id,y.name,y.age])')
    print('Jeugd in deze start',p.evaluate('()=>cmTeam(cm.my).name'),roster,flush=True)
    if not roster:
        expect(p.locator('body')).to_contain_text('geen talenten in je opleiding')
        # In 18 begint ADO met een lege academie. Volg een echte leerling bij
        # een andere derdeklasser met evenveel profs in een eigen loopbaan.
        assert not other and p.evaluate('KAATS_VERSION')=='18.0'
        club=p.evaluate("""()=>cm.divs[2].find(k=>cmTeam(k).youth?.length &&
                cmTeam(k).players.length===cmTeam(cm.my).players.length)""")
        assert club
        with local(p.context.browser,source) as q:
            enter(q,'jeugd',club)
            assert q.evaluate('()=>cm.my')==club
            academy(q,source,club)
        return
    launch=p.get_by_text('Naar eerste selectie',exact=True).filter(visible=True).first
    before=p.evaluate("()=>cmTeam(cm.my).players.map(p=>p.id)")
    expect(launch).to_be_visible()
    launch.tap()
    capture(p,'opleiding')
    after=p.evaluate("()=>cmTeam(cm.my).players.map(p=>p.id)")
    assert len(after)==len(before)+1 and set(before)<=set(after)
    assert set(after)-set(before)=={roster[0][0]}
    assert roster[0][0] not in p.evaluate('()=>cmTeam(cm.my).youth.map(y=>y.id)')
    go(p,'squad/squad')
    capture(p,'doorgestroomd')
    expect(p.locator('body')).to_contain_text('9 spelers')

def roles(p):
    for topic in ['mij/finance','mij/clubs','mij/found','intl/bc','world/manager']:
        go(p,topic)
        capture(p,topic.split('/')[1])

    first=p.evaluate("()=>cm.my")
    touch(p,'#k17t-ct')
    capture(p,'contract')
    touch(p,'[data-k17t=stop]')
    expect(p.locator('dialog[open]')).to_contain_text('interim')
    capture(p,'opzegging')
    p.wait_for_timeout(300)
    touch(p,'dialog[open] [data-n]')
    assert p.evaluate("()=>cm.my") == first
    touch(p,'[data-k17t=stop]')
    p.wait_for_timeout(350)
    touch(p,'dialog[open] [data-j]')
    p.wait_for_timeout(400)
    capture(p,'vertrokken')
    expect(p.locator('body')).to_contain_text('Zonder club')

def empty(p):
    go(p,'world/manager')
    capture(p,'vrij')
    expect(p.locator('body')).to_contain_text('Zonder club')

def ssl(p):
    p.set_viewport_size(dict(width=390,height=844))
    click(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').nth(2).tap()
    click(p,'pickteam:c16')
    seed_next_draw(p,23901)
    click(p,'newcareer')
    click(p,'ct34:sign:c16')
    expect(p.locator('.bar15')).to_contain_text('ADO Den Haag')
    if p.locator('[data-act=guideSkip]:visible').count():click(p,'guideSkip')
    capture(p,'ssl-ado')
    opening=export(p,folder/'ssl-begin.json.gz')
    assert not opening.get('training')
    click(p,'tab:Selectie')
    capture(p,'ssl-selectie')
    for key in ['Fitheid','Groei']:
        click(p,'go15:Selectie:'+key)
        capture(p,'ssl-'+key)
        click(p,'player:0:'+key)
        capture(p,'ssl-speler-'+key)
        if key=='Groei':
            expect(p.locator('#sheet')).to_contain_text('7 sessies gepland')
            click(p,'train:0')
        else:click(p,'close')
    for hub,topics in [('Bestuur',['Accommodatie']),('Scout',['Zoeken','Jeugd']),('Trainer',['Contract','Vacatures']),('Eigendom',['Aandelen','Oprichten']),('Interlands',['Landen'])]:
        click(p,'tab:Menu')
        click(p,'go15:'+hub+':')
        for action in topics:
            click(p,'go15:'+hub+':'+action)
            capture(p,'ssl-'+action)
            if action=='Accommodatie':
                click(p,'support35:medical')
                capture(p,'ssl-medisch')
                click(p,'close')
    click(p,'tab:Overzicht')
    w=export(p,folder/'ssl-training.json.gz')
    print('Boeking',w.get('training'),w['teams']['c16']['cash'],flush=True)
    plan=w['training']
    assert [plan[k] for k in ('name','club','attr','slots49','paid49')]==['Nico Koch','c16','aim','+++++++',8]
    before,after=(round(z['teams']['c16']['cash']*1000) for z in (opening,w))
    assert before-after==8000,(before,after)
    print('ADO voor en na de boeking',before,after,flush=True)
    click(p,'tab:Menu')
    click(p,'go15:Trainer:')
    click(p,'go15:Trainer:Contract')
    click(p,'ct34:resign:c16')
    capture(p,'ssl-opzegging')
    click(p,'ct34:leave:c16')
    expect(p.locator('.bar15')).to_contain_text('Zonder club')
    capture(p,'ssl-vertrokken')

if __name__=='__main__':
    routes=dict(team=team,scout=scout,academy=academy,roles=roles,empty=empty,ssl=ssl)
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--kaatsvoetbal',type=Path,required=True)
    args.add_argument('--shots',type=Path,default=DIST/'kvrollen')
    args.add_argument('--only',nargs='+',default=list(routes),choices=tuple(routes))
    opt=args.parse_args()
    folder=opt.shots
    folder.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            failed=[]
            for route in opt.only:
                ctx=install(browser,opt.archive,touch=True) if route=='ssl' else local(browser,opt.kaatsvoetbal)
                with ctx as p:
                    try:
                        if route!='ssl':enter(p,'nul' if route=='empty' else 'manager')
                        if route=='academy':academy(p,opt.kaatsvoetbal)
                        else:routes[route](p)
                    except Exception as e:
                        capture(p,route+'-fout')
                        print('Fout',route,str(e)[:390],flush=True)
                        failed.append(route)
            assert not failed,failed
        finally:browser.close()
