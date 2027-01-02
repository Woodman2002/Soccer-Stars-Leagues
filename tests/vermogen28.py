"""Privésaldo, veranderlijke spaardoelen, loonachterstand en eigen kapitaal in de offline ZIP."""
from pathlib import Path
from os import environ
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP
from facilities import load,tap
from mobile import expect_fit

SETUP="""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
for(const kind of ['loon','inleg']){
 const w=structuredClone(sample),t=w.teams.c1,me=w.teams[w.club];
 if(kind==='loon')me.cash=.129;
 else{
  t.owner20='Lokale aandeelhouders';
  const ask=D.shareQuote22(w,t,51).ask;
  D.payPrivate21(w,ask,'Eerder salaris',me.id);
  D.tradeOwner21(w,t,51,ask);
  w.year++;t.ledger={year:1,balance9:{profit:200}};t.cash+=5000;
  if(D.ownerValue21(w,t).due)throw Error('Kies voor deze proef een schuldvrije club.');
 }
 w.day=3;
 D.payroll21(w,1/52,me);
 writeFileSync(process.argv[1]+'/'+kind+'.json',JSON.stringify({format:'ssl-backup-1',w}));
}
"""

def read(p):
    expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=90000)
    return p.evaluate("""async()=>{
      const open=indexedDB.open('soccer-stars-leagues-v1');
      const db=await new Promise(resolve=>open.onsuccess=()=>resolve(open.result));
      const all=db.transaction('records').objectStore('records').getAll();
      const rows=await new Promise(resolve=>all.onsuccess=()=>resolve(all.result));db.close();
      const w=rows.find(x=>x.private21),a=w.private21;
      return {total:Math.round(a.cash*1000),goal:a.goal10,entries:a.entries,company:Math.round(w.teams.c1.cash*1000),
         due:w.teams.c0.salaryDue22,pct:w.owner21?.portfolio?.c1?.pct,employer:w.teams.c0.cash,book:w.owner21?.book||[]};
    }""")

def private(p):
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Vermogen')
    expect(p.locator('[data-act="save10:compare"]')).to_be_visible()

def layouts(p):
    for w,h in [(320,568),(390,844),(844,390),(1280,800)]:
        p.set_viewport_size(dict(width=w,height=h))
        expect_fit(p,'Privérekening '+str(w))
        bad=p.locator('.compareSavings49,.compareSavings49 button,.saveEditor10 button,.saveCard10 button,.compare49 button,.ownWrap21 input').evaluate_all("""aa=>aa.filter(a=>a.offsetWidth&&
         (a.scrollWidth>a.clientWidth+2||a.matches('input,button')&&Math.min(a.offsetHeight,a.offsetWidth)<44)).map(a=>[a.id||a.innerText.slice(0,30),a.scrollWidth,a.clientWidth,a.offsetHeight])""")
        assert not bad,bad
    p.set_viewport_size(dict(width=320,height=568))

def wage(p):
    private(p)
    before=read(p)
    assert before['total']==129 and round(before['due']*1000)==4525
    expect(p.locator('.unpaid10')).to_contain_text('4.525')
    expect(p.locator('.payCard10').first).to_contain_text('129')
    p.get_by_text('Ontvangen per werkgever',exact=True).first.tap()
    expect(p.locator('.year22').first).to_contain_text('PSV')
    layouts(p)
    tap(p,'save10:compare')
    sheet=p.locator('#sheet')
    for item in ['Helmond Sport','51%','Alleen de oprichting','vaste lasten','spelers']:
        expect(sheet).to_contain_text(item)
    layouts(p)
    tap(p,'save10:peek-c33-1')
    expect(p.locator('#ownClub21')).to_have_value('c33')
    expect(p.locator('#ownQty21')).to_have_value('1')
    tap(p,'save10:stake')
    assert read(p)['goal']==dict(kind='stake',id='c33',pct=1)
    private(p)
    expect(p.locator('.saveCard10')).to_contain_text('Helmond Sport')
    tap(p,'save10:edit')
    p.fill('#extra10','24000')
    tap(p,'save10:club')
    expect(p.locator('.saveCard10')).to_contain_text('230.000')
    assert read(p)['goal']==dict(kind='club',extra=24)
    tap(p,'save10:edit')
    p.fill('#euros10','129')
    tap(p,'save10:cash')
    expect(p.locator('.saveCard10')).to_contain_text('Doelbedrag beschikbaar')
    tap(p,'save10:edit')
    tap(p,'save10:clear')
    assert read(p)==before,(before,read(p))
    print('Loon en spaardoelen',before['total'],before['due'],flush=True)

def capital(p):
    private(p)
    before=read(p)
    assert before['pct']==51
    tap(p,'save10:compare')
    tap(p,'save10:deposit')
    p.fill('#ownFunds21','2351')
    tap(p,'own21:inject')
    expect(p.locator('#sheet')).to_contain_text('2.351')
    tap(p,'close')
    assert read(p)==before,(before,read(p))
    tap(p,'own21:inject')
    tap(p,'own21:injectok10:2.351')
    paid=read(p)
    assert paid['total']==before['total']-2351 and paid['company']==before['company']+2351
    assert paid['book'][0]['amount']==-2.351
    tap(p,'go15:Eigendom:Beleid')
    expected = f"Beschikbare kas na verplichtingen € {paid['company']:,}".replace(',','.')
    assert paid['company'] % 1000
    expect(p.locator('#app')).to_contain_text(expected)
    tap(p,'go15:Eigendom:Aandelen')
    p.select_option('#ownClub21','c1')
    p.fill('#ownPayout21','100000')
    tap(p,'own21:payout')
    tap(p,'own21:dividend')
    final=read(p)
    assert final['company']==paid['company']-100000 and final['total']==paid['total']+51000
    assert final['employer']==before['employer'] and final['pct']==51
    tap(p,'go15:Eigendom:Boekingen')
    ledger=p.locator('.ownWrap21')
    for word in ['Dividend','Kapitaalstorting','Aankoop 51%','2.351','51.000']:
        expect(ledger).to_contain_text(word)
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    private(p)
    assert read(p)==final
    for word in ['Salaris','Dividend','Kapitaalstorting','2.351','51.000']:
        expect(p.locator('body')).to_contain_text(word)
    print('Privé en eigen club',[(s['total'],s['company']) for s in [before,paid,final]],flush=True)

if __name__=='__main__':
    with TemporaryDirectory() as temp,sync_playwright() as pw:
        d=Path(temp)
        with ZipFile(ZIP) as z:z.extract('world/game-worker.js',d)
        run(['node','--input-type=module','-e',SETUP,temp],env={**environ,'SSL_SITE':temp},check=True)
        br=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for fn,kind in [(wage,'loon'),(capital,'inleg')]:
                with install(br,ZIP,touch=True) as page:
                    errors=[]
                    page.on('pageerror',lambda e: errors.append(str(e)))
                    page.set_viewport_size(dict(width=320,height=568))
                    load(page,d/(kind+'.json'))
                    fn(page)
                    assert not errors,errors
        finally:br.close()
