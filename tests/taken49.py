"""Vergelijk de offline voorganger met de kandidaat op exact dezelfde invoer.

Tijden zijn automatische responstijden. Een aanraking is een bedienactie,
een invoer telt eenmaal ongeacht het aantal ingetikte tekens. De meetperiode
eindigt bij de zichtbare terugmelding. Verificatie via export telt apart.
"""
from argparse import ArgumentParser
from pathlib import Path
from os import environ
from shutil import which
from time import perf_counter
from tempfile import TemporaryDirectory
from json import loads,dumps
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from mobile import seed_next_draw
from facilities import load

def fixtures(root):
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync as write} from 'node:fs';
const {world_deals:D}=await engine();
const folder=process.argv[1];
function save(w,key){write(folder+'/'+key+'.json',JSON.stringify({format:'ssl-backup-1',w}))}
const w=oudeBeginstand(23901),t=w.teams.c0;
save(w,'koop');
w.day=86;t.cash=500000;
save(w,'verleng');
const owner=oudeBeginstand(23901),o=owner.teams.c95;
o.owner20='Consortium';const price=D.shareQuote22(owner,o,51).ask;
D.payPrivate21(owner,price+6500,'Loopbaan','c1');
D.tradeOwner21(owner,o,51,price);
o.cash=-200;save(owner,'kapitaal');
const duel=oudeBeginstand(23901),f=duel.fixtures.find(x=>x.type==='league'&&[x.h,x.a].includes('c0'));
duel.day=duel.prepared=f.day;save(duel,'vijf');
""",str(root)],check=True)

class Run:
    def __init__(self,p,version,shots):
        self.p=p;self.version=version;self.shots=shots
        self.start('nieuw')
    def start(self,label):
        self.label=label
        self.taps=0
        self.steps=[];self.t0=perf_counter()
    def one(self):
        return self.p.locator('#sheet[open]') if self.p.locator('#sheet[open]').count() else self.p
    def tap(self,key):
        b=self.one().locator('[data-act="'+key+'"]:visible').first if isinstance(key,str) else key
        self.steps.append(b.get_attribute('data-act') or b.get_attribute('id') or b.inner_text()[:28])
        b.tap()
        self.taps+=1
        expect(self.p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)
    def fill(self,key,n):
        self.steps.append(key+' invullen')
        self.p.locator(key).fill(str(n))
    def select(self,field,n):
        self.steps.append('speler kiezen')
        field.select_option(n)
    def end(self,**results):
        print(dumps(dict(versie=self.version,taak=self.label,ms=round(1000*(perf_counter()-self.t0)),
              acties=len(self.steps),tikken=self.taps,invoer=len(self.steps)-self.taps,route=self.steps,**results),ensure_ascii=False),flush=True)
        self.photo(self.label)
    def detour(self,task):
        # A controlled wrong turn is separate from the direct measurement.
        # Verify the original club, date and entry point on return.
        page=self.p
        before=page.locator('.bar15').inner_text()
        target={'koop':'tab:Transfers','verleng':'tab:Selectie','kapitaal':'tab:Menu','vijf':'prep','aftrap':'cplay'}[task]
        button=page.locator('[data-act="'+target+'"]:visible').first
        expect(button).to_be_visible()
        self.start('omweg-'+task)
        self.tap(page.locator('.bar15 .post15'))
        expect(page.locator('.head15')).to_contain_text('Inbox')
        self.tap('back15')
        expect(button).to_be_visible()
        assert page.locator('.bar15').inner_text()==before
        self.end(vergissingen=1,verloren=0)
    def photo(self,label):
        if self.shots:self.p.screenshot(path=self.shots/(self.version+'-'+label+'.png'),animations='disabled')

def denhaag(r):
    p=r.p
    r.tap('setup:career')
    r.tap(p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland'))
    r.tap(p.locator('#sheet [data-act^="pickdivision:"]').nth(2))
    r.tap('pickteam:c16')
    seed_next_draw(p,23901)
    r.start('contract-lezen')
    r.tap('newcareer')
    expect(p.locator('#app')).to_contain_text('Je eerste contract')
    r.end()
    r.tap('ct34:sign:c16')
    expect(p.locator('.bar15')).to_contain_text('ADO Den Haag')
    if p.locator('[data-act=guideSkip]:visible').count():r.tap('guideSkip')
    r.start('afsluiten')
    r.tap(p.locator('header [data-act="home"]'))
    expect(p.locator('.hero31')).to_contain_text('ADO Den Haag',timeout=30000)
    r.end()
    assert p.reload().from_service_worker
    expect(p.locator('.hero31')).to_contain_text('ADO Den Haag')
    r.photo('ado')
    r.start('hervat')
    r.tap(p.locator('.hero31 [data-act^="load:"]'))
    expect(p.locator('.bar15')).to_contain_text('ADO Den Haag',timeout=45000)
    r.end()
    before=p.locator('.bar15').inner_text()
    r.start('agenda')
    r.tap('tab:Kalender')
    expect(p.locator('.head15')).to_contain_text('Kalender')
    r.end()
    r.start('terug')
    r.tap('back15')
    expect(p.locator('[data-act=nextday]:visible').first).to_be_visible()
    assert p.locator('.bar15').inner_text()==before
    r.end()
    r.start('dag')
    r.tap('nextday')
    expect(p.locator('.bar15')).not_to_have_text(before,timeout=60000)
    assert '6 jul' in p.locator('.bar15').inner_text()
    r.end()

def check(r,root,kind):
    p=r.p
    p.set_viewport_size(dict(width=390,height=844))
    p.emulate_media(reduced_motion='reduce')
    p.on('dialog',lambda dialog:dialog.accept())
    p.set_default_timeout(12000)
    if kind=='ado':return denhaag(r)
    path=root/(kind+'.json')
    before=loads(path.read_text())['w']
    load(p,path)
    expect(p.locator('#toast')).not_to_be_visible(timeout=5000)
    r.detour(kind)
    r.start(kind)
    if kind=='kapitaal':
        r.tap('tab:Menu');r.tap('go15:Eigendom:');r.tap('go15:Eigendom:Organisatie')
        label=p.locator('label').filter(has=p.locator('#ownFunds21')).first.inner_text()
        r.fill('#ownFunds21',200 if '1.000' in label else 200000)
        r.tap('own21:inject')
        expect(p.locator('#sheet')).to_contain_text('200.000')
        r.tap('own21:injectok10:200')
        expect(p.locator('#sheet')).not_to_be_visible()
        r.end()
        r.tap('tab:Overzicht')
        after=export(p,root/'kapitaal.gz')
        assert after['teams']['c95']['cash']==0
        assert before['teams']['c0']['cash']==after['teams']['c0']['cash']
        assert after['private21']['cash']==before['private21']['cash']-200
    elif kind=='verleng':
        r.tap('tab:Selectie');r.tap('go15:Selectie:Contracten')
        r.tap('renew:1')
        r.tap(p.locator('#ask17'))
        r.tap('playerTalk34:offer')
        expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
        r.tap(p.locator('[data-act^="signrenew:"]:visible').first)
        expect(p.locator('#sheet')).not_to_be_visible()
        r.end()
        r.tap('tab:Overzicht')
        after=export(p,root/'contract.gz')
        assert before['teams']['c0']['roster'][1]['contract']==1
        assert after['teams']['c0']['roster'][1]['contract']==2
    elif kind=='koop':
        from betalingscontrole49 import pending_today
        r.tap('tab:Transfers')
        if not p.locator('#markettext:visible').count():r.tap('go15:Transfers:Markt')
        r.fill('#markettext','Wout Kuipers')
        r.tap('findmarket')
        r.tap('bid:c9:pxygpb8-6')
        r.tap(p.locator('#skip17'))
        r.fill('#amount',260000)
        r.tap(p.locator('#focusPay'))
        r.tap(p.locator('#ask17'))
        r.tap(p.locator('#talkJump'))
        r.tap('playerTalk34:offer')
        expect(p.locator('#dialogue34')).to_contain_text('Persoonlijk akkoord')
        r.tap(p.locator('#reviewTerms'))
        r.tap(p.locator('#today14'))
        r.tap(p.locator('[data-act^="makebid:"]:visible').first)
        expect(p.locator('#sheet')).not_to_be_visible()
        if r.version=='na' or p.locator('article.offerReply49').filter(has_text='Wout Kuipers').count():
            pending_today(p,'Wout Kuipers')
            r.tap('nextday')
        r.end()
        r.tap('tab:Overzicht')
        after=export(p,root/'koop.gz')
        assert after['day']==before['day']
        assert round((before['teams']['c0']['cash']-after['teams']['c0']['cash'])*1000)==262000
        assert not after['offers']
        print('Overstap',after['teams']['c0']['cash'],[(o['name'],o['state'],o.get('due')) for o in after['offers']],flush=True)
        assert any(p['id']=='pxygpb8-6' for p in after['teams']['c0']['roster'])
        assert not any(p['id']=='pxygpb8-6' for p in after['teams']['c9']['roster'])
    elif kind=='vijf':
        r.tap('prep')
        if not p.locator('.match-selection').evaluate('n=>n.open'):
            r.tap(p.locator('.match-selection summary'))
        select=p.locator('#sheet select[data-slot]')
        options=select.first.locator('option:not(:disabled)').evaluate_all('a=>a.map(x=>x.value).filter(Boolean)')
        ordered=options[1:6]
        assert len(set(ordered))==5
        for i,uid in enumerate(ordered):r.select(select.nth(i),uid)
        r.tap('readyfive')
        assert select.evaluate_all('a=>a.map(e=>e.value)')==ordered
        r.end()
        r.start('opstelling-sluiten')
        r.tap('close')
        expect(p.locator('#sheet')).not_to_be_visible()
        r.end()
        r.detour('aftrap')
        r.start('opstelling-controleren')
        r.tap('prep')
        if not p.locator('.match-selection').evaluate('n=>n.open'):
            r.tap(p.locator('.match-selection summary'))
        assert select.evaluate_all('a=>a.map(e=>e.value)')==ordered
        r.tap('close')
        r.end()
        r.start('aftrap')
        r.tap('cplay')
        expect(p.locator('#board')).to_be_visible(timeout=30000)
        r.end()
    print('Geverifieerd',r.version,kind,flush=True)

if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--before',type=Path)
    args.add_argument('--shots',type=Path)
    args.add_argument('--only',nargs='+',default=['koop','verleng','kapitaal','vijf','ado'])
    opt=args.parse_args()
    if opt.shots:opt.shots.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            root=Path(temp);fixtures(root)
            for version,archive in [('voor',opt.before),('na',opt.archive)]:
                if not archive:continue
                for kind in opt.only:
                    with install(browser,archive,touch=True) as p:
                        r=Run(p,version,opt.shots)
                        try:check(r,root,kind)
                        except Exception:
                            print('FOUT',kind,version,r.steps,p.locator('#sheet' if p.locator('#sheet[open]').count() else 'body').inner_text()[:1700],flush=True)
                            r.photo(kind+'-fout')
                            raise
        finally:browser.close()
