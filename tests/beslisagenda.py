"""Mobiele taken in een offline Pages-archief. Alleen lokale testcarrières."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,ZIP,DIST
from facilities import tap,load

SIZES=[(320,568),(360,740),(390,844),(412,915),(844,390),(820,1180),(1440,900)]
def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract("world/game-worker.js",folder)
    run(["node","--input-type=module","-e",r"""
import {engine} from './tests/bundle.mjs';
import {oudeBeginstand} from './tests/beginstand.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_deals:D,world_incoming:I,world_listings:L,world_market:M,world_recruitment:R,core_players:Q}=await engine();
const write=(k,data)=>writeFileSync(process.argv[1]+'/'+k+'.json',JSON.stringify(data));
const save=(k,w)=>write(k,{format:'ssl-backup-1',w});
const w=oudeBeginstand(23901,'c23'),t=w.teams.c23,b=w.teams.c0;
b.cash=500000;
const p=t.roster.find(x=>x.id==='p13kc1bu-6');
const deal=D.aiDeal(w,b,p,t,100,0,{},100,R.report9(w,b,p));
I.submit28(w,b,{seller:t,p,fee:100,deal});
if(M.saleQuote(w,p.id)?.price!==100)throw Error('Geen uitvoerbaar bod');
save('sale',w);
if(L?.putOnMarket(w,p.id,832))save('listed',w);
const a=oudeBeginstand(23901),c=a.teams.c0;
a.year=3;a.day=a.prepared=5;
const expected=[];
for(const [i,x] of c.roster.entries()){
 x.fit=94-i*2;
 if(i===2)x.name='Álvaro van der Sterrenbergen-Dumont de Figueirêdo';
 const games=(5*i)%11,goals=(i*2)%7;
 x.usage14={rows:[[3,c.id,'*',games,0,0,games,games*90,14*90,14,games,0,0,0,0,0,0,0,0]],recent:[]};
 const incomplete=i===1;
 if(games&&!incomplete){
  const row=Array(25).fill(0);row.splice(0,7,3,c.id,'Competitie',games,games,games*900,goals);
  (x.life20??={}).detail21=[row];
 }
 expected.push({Waarde:Q.value(x),Looptijd:x.contract,Fitheid:x.fit,Duels:games,Doelpunten:incomplete?null:games?goals:0});
}
write('expected',expected);save('sort',a);
const owner=oudeBeginstand(23901),o=owner.teams.c95;
o.owner20='Consortium';const price=D.shareQuote22(owner,o,51).ask;
D.payPrivate21(owner,price+6500,'Loopbaan','c1');
D.tradeOwner21(owner,o,51,price);
const buyer=owner.teams.c83,y=o.roster.at(-1);
I.submit28(owner,buyer,{p:y,seller:o,deal:D.proposal(owner,buyer,y,o,2),fee:114});
save('owner',owner);
const day=oudeBeginstand(23901),team=day.teams.c0;
const f=day.fixtures.find(x=>x.type==='league'&&[x.h,x.a].includes(day.club));
f.day=day.prepared=day.day;team.cash=-12345678;team.playerDue11=100;
team.name="Sportvereniging Lüttich-aan-de-Maas en omstreken";
save('pressure',day);
const late=oudeBeginstand(23901),club=late.teams.c0;
late.day=late.prepared=17;club.roster.length=4;
save('late',late);late.registered42=late.year;save('closed',late);
""",str(folder)],env={**environ,"SSL_SITE":str(folder)},check=True)


def view(p,folder,case):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    data=json.loads((folder/(case+'.json')).read_text())['w']
    load(p,folder/(case+'.json'),data['teams'][data['club']]['name'])
    p.set_default_timeout(20000)
    expect(p.locator('#toast')).to_be_hidden()
    return data


def metric(p,scope):
    # The squad uses the actual measured labels to choose its layout.
    # Wait until ResizeObserver has seen both viewport and font changes.
    p.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
    return p.evaluate("""root=>{
      const nodes=Array.from(document.querySelectorAll(root)).flatMap(e=>[e,...e.querySelectorAll('button,summary,input,select,b,small,p,h2,h3')]);
      const shown=nodes.filter(e=>e.getClientRects().length&&e.offsetWidth&&getComputedStyle(e).visibility!=='hidden');
      const clipped=shown.filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth&&e.tagName!=='SELECT'&&e.tagName!=='INPUT');
      const small=shown.filter(e=>e.matches('button,summary')&&Math.min(e.offsetHeight,e.offsetWidth)<40);
      // A word can break between letters with no horizontal overflow.
      // Measure the label itself, separate from the value on the next line.
      for (const root of nodes.filter(n=>n.matches('.border42'))) {
        for(const e of root.querySelectorAll('.abilities16>span')){
          const r=document.createRange();r.selectNodeContents(e.firstChild);
          if(new Set([...r.getClientRects()].map(x=>x.top)).size>1)clipped.push(e);
        }
      }
      const short=e=>[e.className,e.textContent.slice(0,32),e.clientWidth,e.scrollWidth,e.offsetHeight];
      return {page:document.documentElement.scrollWidth-innerWidth,clipped:clipped.map(short).slice(0,6),small:small.map(short).slice(0,6)};
    }""",scope)


def layout(p,shots,key,scope,baseline=False):
    for width,height in SIZES:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate("document.fonts.ready")
        q=metric(p,scope)
        if width in (320,390,820,844,1440) and shots:
            p.screenshot(path=shots/f'{key}-{width}.png',animations='disabled')
        if not baseline:
            assert q==dict(page=0,clipped=[],small=[]),(key,width,q)
    p.set_viewport_size(dict(width=320,height=660))
    # Emulate doubled type without also doubling CSS widths.
    p.evaluate("""scope=>{
      const all=[...new Set(Array.from(document.querySelectorAll(scope)).flatMap(e=>[e,...e.querySelectorAll('*')]))];
      const sizes=all.map(e=>parseFloat(getComputedStyle(e).fontSize)*2);
      all.forEach((e,i)=>{e.dataset.oldSize=e.style.fontSize;e.style.setProperty('font-size',sizes[i]+'px','important')});
    }""",scope)
    q=metric(p,scope)
    if shots:p.screenshot(path=shots/f'{key}-200.png',animations='disabled')
    p.evaluate("""()=>document.querySelectorAll('[data-old-size]').forEach(e=>{e.style.fontSize=e.dataset.oldSize;delete e.dataset.oldSize})""")
    if not baseline:assert q==dict(page=0,clipped=[],small=[]),(key,'200%',q)
    p.set_viewport_size(dict(width=390,height=844))
    print(key,'zeven schermformaten en dubbele tekst',flush=True)


def back(p):
    p.evaluate('history.back()')
    p.wait_for_function('history.state?.ssl16')


def pressure(p,shots,baseline):
    p.evaluate('scrollTo(0,0)')
    layout(p,shots,'spoed','.turnDesk,.bar15,.upcoming21,.pulse31',baseline)
    if baseline:return
    first=p.locator('.turnDesk li').first
    expect(first).to_contain_text('Loon nog niet betaald')
    expect(first).to_contain_text('Loonachterstand · € 100.000')
    expect(first).to_contain_text('Controleer de betaalregeling')
    button=p.locator('.turnDesk [data-act="seeMatch"]')
    button.focus()
    p.keyboard.press('Tab')
    p.keyboard.press('Shift+Tab')
    expect(button).to_be_focused()
    assert button.evaluate("b=>getComputedStyle(b).outlineStyle!=='none'")
    button.tap()
    expect(p.locator('[data-act="cplay"]').first).to_be_focused()
    tap(p,'tab:Menu')
    tap(p,'guideAgain')
    expect(p.locator('.careerGuide')).to_be_visible()
    assert p.evaluate("""()=>['.turnDesk','.upcoming21','.careerGuide'].every((s,i,a)=>i===0||document.querySelector(s).getBoundingClientRect().top>document.querySelector(a[i-1]).getBoundingClientRect().top)""")
    p.locator('.turnDesk .notice11').tap()
    expect(p.locator('.head15')).to_contain_text('Financiën')
    back(p)
    expect(p.locator('.turnDesk')).to_be_visible()


def sale(p,folder,shots,baseline,raw):
    layout(p,shots,'verkoop-start','.turnDesk,.bar15',baseline)
    if baseline:return
    t=raw['teams'][raw['club']]
    tap(p,'go15:Inbox:')
    tap(p,'mailbox:Actie nodig')
    letter=p.locator('.letters14 .decision21').filter(has_text=raw['incoming']['name'])
    expect(letter).to_have_count(1)
    letter.tap()
    expect(p.locator('#sheet')).to_contain_text(raw['incoming']['name'])
    p.locator('#sheet [data-act^="focus28:"]').tap()
    expect(p.locator("#sheet")).to_be_hidden()
    tap(p,'acceptincoming')
    expect(p.locator('.reviewSale49')).to_contain_text(t['name'])
    layout(p,shots,'verkoop','.reviewSale49',baseline)
    tap(p,'close')
    expect(p.locator('[data-act=acceptincoming]')).to_be_enabled()
    back(p)
    expect(letter).to_have_count(1)
    tap(p,'tab:Kalender')
    tap(p,'agenda:actions')
    p.locator('.entry28 [data-act^="focus28:"]').tap()
    tap(p,'acceptincoming')
    tap(p,'approveSale49')
    expect(p.locator('#sheet')).to_be_hidden()
    back(p)
    expect(p.locator('[data-act="agenda:actions"]')).to_have_attribute('aria-pressed','true')
    expect(p.locator('.entry28 [data-act^="focus28:"]')).to_have_count(0)
    tap(p,'go15:Inbox:')
    expect(letter).to_have_count(0)
    invite=p.locator('.letters14 .decision21').filter(has_text='oefenduel')
    expect(invite).to_have_count(1)
    invite.tap()
    tap(p,'invite:no')
    expect(invite).to_have_count(0)
    tap(p,'tab:Overzicht')
    expect(p.locator('.turnDesk [data-act^="focus28:"]')).to_have_count(0)
    saved=export(p,folder/'sale-done.gz')
    assert saved['teams'][raw['club']]['cash']==t['cash']+100
    assert len(saved['teams'][raw['club']]['roster'])==len(t['roster'])-1
    assert len(saved['teams']['c0']['roster'])==len(raw['teams']['c0']['roster'])+1
    assert saved['moves']==raw['moves']+1
    print('Inbox, annuleren, agenda, één verkoop en terugkeer zonder dubbele betaling',flush=True)


def owner(p,raw):
    name=raw['teams']['c95']['name']
    offer=p.locator('.turnDesk [data-act^="ownerOffer49:"]')
    expect(offer).to_contain_text(name)
    offer.tap()
    expect(p.locator('.bar15')).to_contain_text(name)
    expect(p.locator('.bar15')).to_contain_text('Eigenaar')
    expect(p.locator('.nav15 [data-act="tab:Tactiek"]')).to_have_count(0)
    back(p)
    expect(p.locator('.bar15')).to_contain_text('PSV')
    expect(offer).to_have_count(1)
    tap(p,'tab:Kalender')
    tap(p,'agenda:actions')
    p.locator('.entry28 [data-act^="ownerOffer49:"]').tap()
    expect(p.locator('.bar15')).to_contain_text(name)
    tap(p,'back15')
    expect(p.locator('[data-act="agenda:actions"]')).to_have_attribute('aria-pressed','true')
    print('Twee clubs, alleen de juiste eigenaarstafel, terug naar oorspronkelijke trainer en agenda',flush=True)


def sort(p,folder,shots):
    expected=json.loads((folder/'expected.json').read_text())
    def shown(key,value):
        if key=='Fitheid':return f'{value}%'
        if key=='Waarde':
            n=round(value*1000)
            if n>=1000000 and n%10000==0:return '€ '+f'{n/1000000:.2f}'.rstrip('0').rstrip('.').replace('.',',')+' mln'
            return '€ '+f'{n:,}'.replace(',','.')
        if key=='Looptijd':return '24 dec '+str(2027+value)
        if value is None:return '–'
        return str(value)
    tap(p,'tab:Selectie')
    rows=p.locator('.line345')
    for key,column in [('Waarde','worth'),('Looptijd','end'),('Fitheid','fit'),('Duels','games'),('Doelpunten','goals')]:
        p.locator('[data-pick345=first]').select_option(column)
        order=p.locator('[data-sort345='+column+']')
        if order.get_attribute('aria-pressed')!='true':order.tap()
        directions=set()
        for _ in range(2):
            asc='oplopend' in order.get_attribute('aria-label')
            directions.add(asc)
            ids=rows.evaluate_all("els=>els.map(e=>Number(e.dataset.act.split(':')[1]))")
            assert sorted(ids)==list(range(len(expected)))
            nums=[expected[i][key] for i in ids]
            known=[x for x in nums if x is not None]
            assert nums==sorted(known,reverse=not asc)+[None]*(len(nums)-len(known)),(key,asc,nums)
            field='[data-value345='+column+'] strong'
            def rendered():
                labels=rows.locator(field).all_inner_texts()
                return [' '.join(x.split()) for x in labels]
            values=[shown(key,x) for x in nums]
            assert rendered()==values,(key,rendered(),values)
            rows.last.tap()
            expect(p.locator('#sheet')).to_be_visible()
            back(p)
            expect(p.locator('#sheet')).to_be_hidden()
            assert ids==rows.evaluate_all("els=>els.map(e=>Number(e.dataset.act.split(':')[1]))")
            assert rendered()==values
            order.tap()
        assert directions=={True,False}
        if key in ['Waarde','Looptijd']:
            layout(p,shots,key.lower(),'.sqRoom')
    p.locator('[data-find345]').fill('alvaro')
    expect(rows).to_have_count(1)
    layout(p,shots,'selectie','.sqRoom')
    p.locator('[data-find345]').fill('tamelijk-onvindbaar')
    expect(rows).to_have_count(0)
    p.locator('.count345 [data-reset345]').tap()
    expect(rows).to_have_count(len(expected))
    expect(p.locator('[data-pick345=first]')).to_have_value('goals')
    p.locator('[data-toggle345]').tap()
    p.locator('[data-lineup345]').tap()
    assert rows.evaluate_all("els=>els.map(e=>Number(e.dataset.act.split(':')[1]))")==list(range(len(expected)))
    tap(p,'go15:Selectie:Planning')
    panes=p.locator('[data-topics=planning] .topicChoices button')
    expect(p.locator('#plTest')).to_have_count(0)
    for i in [0,2,3,4,1]:
        panes.nth(i).tap()
        expect(p.locator('#planning-'+str(i))).to_be_visible()
    p.locator('#plTest summary').first.tap()
    p.locator('[data-pl-id]').first.check()
    expect(p.locator('#plCount')).to_have_text('1')
    tap(p,'tab:Transfers')
    p.locator('#marketfilter').select_option('free')
    p.locator('#markettext').fill('x')
    p.locator('#markettext').press('Enter')
    tap(p,'tab:Selectie')
    expect(panes.nth(1)).to_have_attribute('aria-pressed','true')
    expect(p.locator('#plCount')).to_have_text('1')
    tap(p,'tab:Transfers')
    expect(p.locator('#marketfilter')).to_have_value('free')
    expect(p.locator('#markettext')).to_have_value('x')
    tap(p,'tab:Kalender')
    tap(p,'agenda:games')
    p.locator('.game28').first.tap()
    expect(p.locator('.stepDay49')).to_be_visible()
    day=p.locator('.when28 b').first.inner_text()
    p.locator('.stepDay49 button').last.tap()
    assert day!=p.locator('.when28 b').first.inner_text()
    back(p)
    expect(p.locator('[data-act="agenda:games"]')).to_have_attribute('aria-pressed','true')
    tap(p,'tab:Menu')
    search=p.locator('#route49')
    p.set_viewport_size(dict(width=320,height=360))
    search.fill('financien prognose')
    expect(p.locator('#routes49 button')).to_have_count(1)
    search.press('Enter')
    expect(p.locator('#routes49 button')).to_be_focused()
    p.keyboard.press('Enter')
    expect(p.locator('.rail15 .on')).to_contain_text('Prognose')
    back(p)
    expect(search).to_have_value('financien prognose')
    search.press('Escape')
    expect(search).to_have_value('')
    p.set_viewport_size(dict(width=390,height=844))
    tap(p,'go15:Competities:')
    tap(p,'country:Duitsland')
    tap(p,'tier15:2')
    tap(p,'roundtab:Programma')
    p.locator('[data-act^="round:"]:enabled').last.tap()
    before=p.locator('.pages15').inner_text()
    tap(p,'tab:Kalender')
    back(p)
    assert before==p.locator('.pages15').inner_text()
    print('Tien sorteerrichtingen, accenten, leeg filter, open planning, vrije spelers, dagkeuze en Duitse speelronde',flush=True)


def late(p,closed):
    if closed:
        expect(p.locator('.turnDesk')).not_to_contain_text('Inschrijving S1')
        expect(p.locator('.turnDesk')).to_contain_text('Inschrijving S2')
    else:
        expect(p.locator('.turnDesk')).to_contain_text('Inschrijving S1')
        tap(p,'nextday')
        expect(p.locator('#sheet')).to_contain_text('Deelname in gevaar')
        tap(p,'close')
        tap(p,'nextday')
        tap(p,'go15:Selectie:Planning')
        expect(p.locator('.entry43')).to_contain_text('S1')
    print('Dag 17 na controle' if closed else 'Dag 17 vóór controle, annuleren en planning',flush=True)


def checks(browser,archive,folder,shots,baseline=False,only=None):
    if shots:shots.mkdir(exist_ok=True,parents=True)
    for case in (['pressure','sale'] if baseline else ['pressure','sale','owner','sort','late','closed']):
        if only and case not in only:continue
        with install(browser,archive,touch=True) as p:
            try:
                raw=view(p,folder,case)
                if case=='pressure':pressure(p,shots,baseline)
                elif case=='sale':sale(p,folder,shots,baseline,raw)
                elif case=='owner':owner(p,raw)
                elif case=='sort':sort(p,folder,shots)
                else:late(p,case=='closed')
            except Exception:
                print(case,p.locator('body').inner_text()[:460],flush=True)
                if shots:p.screenshot(path=shots/(case+'-fout.png'))
                raise


if __name__=='__main__':
    args=ArgumentParser()
    args.add_argument('--archive',type=Path,default=ZIP)
    args.add_argument('--shots',type=Path)
    args.add_argument('--before',type=Path)
    args.add_argument('--only',nargs='*')
    opts=args.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        folder=Path(temp)
        fixtures(opts.archive,folder)
        if opts.before:checks(browser,opts.before,folder,opts.shots/'voor' if opts.shots else None,True,opts.only)
        checks(browser,opts.archive,folder,opts.shots,False,opts.only)
        browser.close()
