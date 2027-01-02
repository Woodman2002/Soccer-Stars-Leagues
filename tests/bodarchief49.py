"""S-044, S-045, S-046 en S-052. Verwerk drie gelijktijdige, verschillende dossiers."""
import json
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
from betalingscontrole49 import slow_submit


def euros(amount):
    return f'{round(amount*1000):,}'.replace(',','.')


def check(b,d):
    with ZipFile(ZIP) as z:
        z.extract('world/game-worker.js',d)
    f=d/'biedingen.json'
    run(['node','tests/bodarchief49.mjs',str(f)],check=True,env={**environ,'SSL_SITE':str(d)})
    before=json.loads(f.read_text())['w']
    counter,=[o for o in before['offers'] if o['id']=='povxux5-1']
    assert counter['state']=='counter' and counter['bid']==90000 and counter['ask']>110000
    upfront=counter['ask']+counter['signing']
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
        expect(article).to_contain_text(euros(counter['ask']))
        expect(article).to_contain_text(euros(upfront))
        expect(article).to_contain_text(euros(before['teams']['c103']['cash']-upfront))
        article.locator('[data-act^="revise:"]').tap()
        p.locator('#revised').fill('110000000')
        slow_submit(p,p.locator('[data-act="finalbid:povxux5-1"]'),counter='Fábio Cruz')
        expect(p.locator('#sheet')).to_be_hidden()
        expect(p.locator('[data-act^="accept:"]')).to_have_count(0)
        # Dit dossier heeft nog een dag bedenktijd. Het spel blijft bij Tegenbod.
        expect(p.locator('.pages15')).to_have_attribute('data-page','Tegenbod')
        tab('Verstuurd')
        expect(article).to_contain_text('110.000.000')
        expect(article).not_to_contain_text(euros(counter['ask']))
        expect(article).not_to_contain_text(euros(upfront))
        expect(article).to_contain_text(euros(110000+counter['signing']))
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
        assert save['offers'][0]['id']==counter['id'] and save['offers'][0]['revised']
        assert save['offers'][0]['due']==1 and save['offers'][0]['expires']==counter['expires']
        assert save['teams']['c103']['cash']==500000 and not save.get('incoming')
        assert sum(o['name']=='Karl Batubinsika' and o['state']=='Afgewezen' for o in save['bidLog'])==1
        archived=next(o for o in save['bidLog'] if o['name']=='Karl Batubinsika')
        assert not archived.get('week17') and 'role17' not in archived
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        role(p,'Transfers','Bodarchief')
        expect(app).to_contain_text('Adam Aouar')
        assert '137.249' not in app.inner_text() and not errors,errors
        tab('Verstuurd')
        expect(article).to_contain_text('110.000.000')
        expect(other).to_have_count(0)
        expect(article.locator('[data-act^="revise:"]')).to_have_count(0)
        print('Ontvangen, tegenbod',euros(counter['ask']),'→ 110.000.000 bij trage opslag, '
              'verstuurd en archief na hervatting',flush=True)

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

    # Dezelfde onderhandeling met de laatste antwoorddag op vandaag.
    # Het spel moet nu wél direct naar Verstuurd en ook de terugweg kennen.
    urgent=json.loads(f.read_text())
    w=urgent['w']
    offer,=[o for o in w['offers'] if o['id']==counter['id']]
    offer['expires']=w['day']
    deadline=d/'laatste-antwoorddag.json'
    deadline.write_text(json.dumps(urgent))
    with install(b,ZIP,touch=True) as p:
        p.set_viewport_size(dict(width=390,height=844))
        p.emulate_media(reduced_motion='reduce')
        p.on('dialog',lambda a:a.accept())
        load(p,deadline,'Real Madrid')
        role(p,'Transfers','Tegenbod')
        article=p.locator('article.bid17').filter(has_text='Fábio Cruz')
        article.locator('[data-act^="revise:"]').tap()
        p.locator('#revised').fill('110000000')
        tap(p,'finalbid:'+counter['id'])
        expect(p.locator('.pages15')).to_have_attribute('data-page','Verstuurd')
        expect(article).to_contain_text('110.000.000')
        tap(p,'back15')
        expect(p.locator('.pages15')).to_have_attribute('data-page','Tegenbod')
        expect(article).to_have_count(0)
        tap(p,'tab:Overzicht')
        end=export(p,d/'herzien.gz')
        sent,=[o for o in end['offers'] if o['id']==counter['id']]
        assert sent['revised'] and sent['state']=='open' and sent['bid']==110000
        assert sent['due']==sent['expires']==w['day'] and 540<sent['at346']<1440
        assert end['teams']['c103']['cash']==w['teams']['c103']['cash']
        print('Laatste antwoorddag · Verstuurd en terug naar Tegenbod · correct bedrag en tijdstip',flush=True)


if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:check(b,Path(temp))
        finally:b.close()
