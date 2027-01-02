"""S-044, S-045, S-046 en S-052. Verwerk drie gelijktijdige, verschillende dossiers."""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from shutil import which
from os import environ
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load
from voorstel import role
from beslisagenda import layout

def check(b,d):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',d)
    f=d/'biedingen.json'
    run(['node','tests/bodarchief49.mjs',str(f)],check=True,env={**environ,'SSL_SITE':str(d)})
    with install(b,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=320,height=660))
        p.emulate_media(reduced_motion='reduce')
        errors=[]
        p.on('dialog',lambda a:a.accept())
        p.on('pageerror',lambda e:errors.append(str(e)))
        load(p,f,'Real Madrid')
        p.set_default_timeout(30000)
        role(p,'Transfers','Ontvangen')
        app=p.locator('#app')
        def tab(name):
            p.locator('.rail15 [data-act="go15:Transfers:'+name+'"]').tap()
        expect(app).to_contain_text('Karl Batubinsika')
        expect(app).to_contain_text('48.000.000')
        assert '137.249' not in app.inner_text(),app.inner_text()[-720:]
        tap(p,'declineincoming')
        expect(p.locator('[data-act="declineincoming"]')).to_have_count(0)
        tab('Bodarchief')
        expect(app).to_contain_text('Karl Batubinsika')
        expect(app).to_contain_text('kosten van vervanging')
        assert '137.249' not in app.inner_text()
        tab('Tegenbod')
        article=p.locator('article.bid17').filter(has_text='Fábio Cruz')
        expect(article).to_contain_text('156.716.000')
        article.locator('[data-act^="revise:"]').tap()
        p.locator('#revised').fill('110000000')
        tap(p,'finalbid:povxux5-1')
        expect(p.locator('#sheet')).to_be_hidden()
        expect(p.locator('[data-act^="accept:"]')).to_have_count(0)
        tab('Verstuurd')
        expect(article).to_contain_text('110.000.000')
        expect(article).not_to_contain_text('156.716.000')
        other=p.locator('article.bid17').filter(has_text='Adam Aouar')
        expect(other).to_contain_text('624.000')
        other.locator('[data-act^="cancel:"]').tap()
        expect(other).to_have_count(0)
        expect(article).to_be_visible()
        layout(p,None,'Herzien bod','article.bid17')
        tab('Bodarchief')
        expect(app).to_contain_text('Ingetrokken')
        expect(app).to_contain_text('Adam Aouar')
        tap(p,'tab:Overzicht')
        save=export(p,d/'na.gz')
        assert len(save['offers'])==1 and save['offers'][0]['bid']==110000
        assert save['offers'][0]['state']=='open'
        assert save['teams']['c103']['cash']==500000 and not save.get('incoming')
        assert sum(o['name']=='Karl Batubinsika' and o['state']=='Afgewezen' for o in save['bidLog'])==1
        archived=next(o for o in save['bidLog'] if o['name']=='Karl Batubinsika')
        assert not archived.get('week17') and 'role17' not in archived
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        role(p,'Transfers','Bodarchief')
        expect(app).to_contain_text('Adam Aouar')
        assert '137.249' not in app.inner_text() and not errors,errors
        print('Ontvangen, tegenbod, verstuurd en archief na hervatting',flush=True)

    with install(b,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=390,height=844))
        p.on('dialog',lambda a:a.accept())
        load(p,Path(str(f)+'.later.json'),'Real Madrid')
        role(p,'Transfers','Bodarchief')
        app=p.locator('#app')
        expect(app).to_contain_text('Oud voorstel')
        assert '137.249' not in app.inner_text()
        details=p.locator('.futureDeals14')
        details.locator('summary').tap()
        expect(details).to_contain_text('Bilal Rekik')
        expect(details).to_contain_text('90.000.000')
        expect(details).to_contain_text('in depot, al afgeschreven')
        original=details.inner_text()
        details.locator('summary').tap()
        tap(p,'tab:Overzicht')
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        role(p,'Transfers','Bodarchief')
        details.locator('summary').tap()
        assert details.inner_text()==original
        print('Toekomstige aansluiting en oud afgeschermd voorstel',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:check(b,Path(temp))
        finally:b.close()
