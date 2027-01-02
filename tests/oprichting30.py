"""Echte oprichting, ontwerp bewaren, annuleren en dubbel tikken in de offline Pages-ZIP."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright,expect
from owner_office import import_fixture,fixtures,fits
from coach_upgrade import install,export,DIST,ZIP
from facilities import tap

def open_form(p):
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    tap(p,'tab:Menu')
    tap(p,'go15:Eigendom:')
    tap(p,'go15:Eigendom:Oprichten')

def fit(p,scale,width):
    p.set_viewport_size(dict(width=width,height=790))
    p.evaluate("scale=>document.documentElement.style.fontSize=scale+'%'",scale)
    fits(p,(width,scale))
    wide=p.locator('#found22 :is(button,b,p,span,select,figure,h2,h3)').evaluate_all("""els=>els.filter(e=>e.scrollWidth>e.clientWidth+2&&e.clientWidth>0).map(e=>[e.outerHTML.substring(0,100),e.clientWidth,e.scrollWidth])""")
    assert not wide,(width,scale,wide[:4])
    covered=p.locator('#found22 :is(input,select):visible').evaluate_all("""els=>els.filter(e=>{
        e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();
        const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return top!==e&&!e.contains(top);
    }).map(e=>e.id)""")
    assert not covered,(width,scale,covered)
    print('Scherm',width,scale,'%',flush=True)

def check(p,folder):
    import_fixture(p,folder,'form',320)
    tap(p,'go15:Eigendom:Oprichten')
    expect(p.locator('.steps30 button')).to_have_count(4)
    def active(number):
        expect(p.locator('#found22>section:visible')).to_have_count(1)
        expect(p.locator('#step30-'+str(number))).to_be_visible()
        expect(p.locator('.steps30 [aria-current=step]')).to_have_attribute('data-step30',str(number))
    def advance(number):
        p.locator('.stepMoves49 [data-step30="'+str(number)+'"]:visible').tap()
        active(number)
    active(1)
    p.locator('.steps30 [data-step30="4"]').tap()
    active(4)
    tap(p,'own21:review22')
    active(1)
    expect(p.locator('#ownPlace21')).to_be_focused()
    name='Voetbalclub de Oranje Kleuren 99'
    assert len(name)==32
    data={'Name':name,'Place':'’s-Hertogenbosch','Short':'FCO99','Stadium':'Stadion van de Toekomst','Capital':'2000000'}
    p.fill('#ownPlace21',data['Place'])
    p.select_option('#ownLand21','Nederland')
    advance(2)
    for key in ['Name','Short']:p.fill('#own'+key+'21',data[key])
    p.select_option('#ownShape21','Ruit')
    p.locator('#ownTrim21').evaluate("""e=>{e.value='#0d5e5a';e.dispatchEvent(new Event('input',{bubbles:true}))}""")
    expect(p.locator('#contrast30')).to_contain_text('leesbaarder')
    p.locator('#ownTrim21').evaluate("""e=>{e.value='#fafafa';e.dispatchEvent(new Event('input',{bubbles:true}))}""")
    expect(p.locator('#contrast30')).to_be_empty()
    advance(3)
    p.fill('#ownStadium21',data['Stadium'])
    p.select_option('#ownWait21','Volgend seizoen')
    advance(2)
    expect(p.locator('#ownName21')).to_have_value(name)
    expect(p.locator('#ownTrim21')).to_have_value('#fafafa')
    advance(3)
    expect(p.locator('#ownStadium21')).to_have_value(data['Stadium'])
    advance(4)
    p.fill('#ownCapital21',data['Capital'])
    p.locator('#step30-4 details summary').tap()
    expect(p.locator('#recurring30')).to_contain_text('eerste loonbetaling')
    for i in [3,1,2,4]:
        p.locator('.steps30 [data-step30="'+str(i)+'"]').tap()
        active(i)
        expect(p.locator('#step30-'+str(i))).to_be_focused()
        expect(p.locator('#ownName21')).to_have_value(name)
        for width,scale in [(320,100),(320,200),(412,100),(812,100),(1366,100),(320,100)]:fit(p,scale,width)
    review=p.locator('[data-act="own21:review22"]')
    for amount,word in [('1000','De club komt'),('8201000','privé'),('512500','veelvoud')]:
        p.fill('#ownCapital21',amount)
        expect(review).to_be_disabled()
        expect(p.locator('#balance22')).to_contain_text(word)
    p.fill('#ownCapital21','2000000')
    p.locator('#draftSave30').tap()
    expect(p.locator('#draftStatus30')).to_contain_text('op dit toestel bewaard')
    tap(p,'own21:review22')
    expect(p.locator('#sheet')).to_contain_text(name)
    expect(p.locator('#sheet')).to_contain_text('Privé na inleg')
    expect(p.locator('#sheet')).to_contain_text('6.200.000')
    expect(p.locator('#sheet [data-act="own21:found"]')).to_contain_text('2.000.000')
    fits(p,'Bevestiging')
    tap(p,'close')
    active(4)
    expect(p.locator('#ownName21')).to_have_value(name)
    tap(p,'tab:Overzicht')
    w=export(p,folder/'voor.gz')
    assert w['private21']['cash']==8200 and len(w['teams'])==272
    # Reopen the local draft in the units used before the euro fields.
    assert p.evaluate("""id=>{
        const key='ssl.backup.'+id,data=JSON.parse(localStorage.getItem(key)),old=data.founder30;
        if(!old.euro49||old.values.ownCapital21!=='2000000')return false;
        delete old.euro49;delete old.step;old.values.ownCapital21='2000';
        localStorage.setItem(key,JSON.stringify(data));return true;
    }""",w['id'])
    open_form(p)
    active(1)
    for key,value in data.items():expect(p.locator('#own'+key+'21')).to_have_value(value)
    expect(p.locator('#ownShape21')).to_have_value('Ruit')
    expect(p.locator('#ownTrim21')).to_have_value('#fafafa')
    expect(p.locator('#ownWait21')).to_have_value('Volgend seizoen')
    crest=p.locator('#preview22 figure img').first.get_attribute('src')
    p.locator('.steps30 [data-step30="4"]').tap()
    active(4)
    tap(p,'own21:review22')
    p.locator('[data-act="own21:found"]').evaluate('e=>{e.click();e.click()}')
    expect(p.locator('#sheet')).to_contain_text('Je club is opgericht',timeout=20000)
    tap(p,'close')
    expect(p.locator('.oaBanner42')).to_contain_text(name)
    fits(p,'Lange clubnaam na oprichting')
    assert p.locator('.oaBanner42 img.crest').first.get_attribute('src')==crest
    tap(p,'tab:Overzicht')
    w=export(p,folder/'na.gz')
    assert w['private21']['cash']==6200 and len(w['teams'])==273
    assert len(w['owner21']['foundings'])==1
    t=w['teams'][w['owner21']['active']]
    assert t['name']==name and t['roster']==[] and t['cash']==2000-sum(t['founded21']['fees'].values())
    assert t['founded21']['shape']=='Ruit' and t['founded21']['trim']=='#fafafa'
    print('Ontwerp, terug, annuleren, offline laden en dubbel bevestigen',t['name'],t['cash'],w['private21']['cash'])

def main():
    with TemporaryDirectory(dir=DIST) as temp:
        folder=Path(temp)
        fixtures(ZIP,folder)
        with sync_playwright() as pw:
            b=pw.chromium.launch(executable_path=which('chromium'))
            try:
                with install(b,ZIP,touch=True) as p:
                    p.on('pageerror',lambda e: print(e,flush=True))
                    check(p,folder)
            finally:b.close()
if __name__=='__main__':main()
