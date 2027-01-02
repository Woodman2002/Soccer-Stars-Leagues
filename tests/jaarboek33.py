"""Jaarboek, archief, transferfilter en prijsdetails van een echte meerjarige export."""
import argparse
import gzip
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
from playwright.sync_api import sync_playwright,expect
from browser import DIST,ZIP
from coach_upgrade import install,click
from historie49 import open_file

def fitted(p,label):
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),label

def transfers(p,w):
    click(p,'go15:Wereld:Transfers')
    g=w['globe20']
    for ix in [0,len(g['yearly'])-1]:
        year=g['yearly'][ix]['year']
        p.select_option('#year20',str(ix+1))
        h=next(h for h in w['history'] if h['year']==year)
        def nation(r):
            return h.get('track32',{}).get('clubs',{}).get(r[5],[None])[0] or w['teams'].get(r[5],{}).get('country') or g['nations'].get('n'+r[5][3:],{}).get('employer42',{}).get('country')
        for country in ['Engeland','Nederland']:
            p.select_option('#location20',country)
            items=[r for r in g['transfers'] if r[0]==year and nation(r)==country]
            def group(r):
                return 'Huur' if r[7] in ('Huur','Verhuur') else 'Vrij' if r[4]=='free' else 'Koop'
            counts=[]
            for kind in ['Koop','Vrij','Huur','Duurste']:
                click(p,'filter20:'+kind)
                expected=[r for r in items if group(r)==kind] if kind!='Duurste' else sorted(
                    (r for r in items if group(r)=='Koop' and r[6]>0),key=lambda x:-x[6])
                counts.append(len(expected))
                rows=p.locator('.pages15 [data-act^="story20:"]')
                assert rows.count()==min(16,len(expected)),(rows.count(),len(expected),kind)
                for i,x in enumerate(expected[:16]):
                    assert rows.nth(i).get_attribute('data-act')=='story20:'+x[2]
                    expect(rows.nth(i)).to_contain_text(x[3])
                fitted(p,kind)
            assert all(counts[:3]),counts
            print('Overstappen',year,country,'koop, vrij, huur, duurste',counts,flush=True)

def series(p,w):
    # De wedstrijdbron bepaalt welke twee reeksen we volgen. Deze controle
    # verlangt een echte titelreeks en een terugval in een ander land.
    years=sorted(w['history'],key=lambda h:h['year'])
    if len(years)<4:return
    clubs=[id for id in years[0]['champions'].values() if id in years[1]['champions'].values()]
    series=next(id for id in clubs if id in years[2]['champions'].values())
    fall=next(id for id in clubs if years[2]['clubs'][id]['place']>=4)
    for id in (series,fall):
        p.select_option('#archiveclub',id)
        for h in years:
            y=h['year']
            t=h['clubs'][id]
            name=h['track32']['clubs'][id][2]
            p.select_option('#archiveyear',str(y))
            expect(p.locator('#archiveclub')).to_have_value(id)
            card=p.locator('.summary33')
            expect(card).to_contain_text(name)
            expect(card).to_contain_text('Trainer bij afsluiting · '+t['staff20'][0])
            expect(card).to_contain_text('Plaats '+str(t['place'])+' ·')
            if t['place']==1 and t['division']==0:expect(card).to_contain_text('Landskampioen')
            else:expect(card).not_to_contain_text('Landskampioen')
            card.locator('summary').filter(has_text='Jaarcijfers').tap()
            purchases=card.locator('.item15').filter(has_text='Aankoop en huur').locator('strong')
            money=purchases.inner_text().replace('\xa0',' ')
            a=t['money'][4]
            n=float(money.replace('€','').replace('mln','').replace(' ','').replace('.','').replace(',','.'))
            if 'mln' in money:assert abs(n*1000-a)<=5+1e-8,(a,money)
            else:assert abs(n/1000-a)<.00001,(a,money)
            members=h.get('heritage42',{}).get(id,{}).get('squad',[])
            assert card.locator('.squad33 [data-act^="story20:"]').count()==len(members)
            for pid in members:
                expect(card.locator('.squad33 [data-act="story20:'+pid+'"]')).to_have_text(w['hall32']['names'].get(pid,pid))
            key='league/'+h['track32']['clubs'][id][0]+'/'+str(t['division'])
            field={entry[2]:0 for entry in h['track32']['prizes'] if entry[0]==key and entry[1]=='B' and entry[3]==id}
            if t['place']==1:assert len(field)>=5
            for league,month,pid,club,goals in h['track32']['goals']:
                if club==id and league==key:field[pid]=field.get(pid,0)+goals
            assert field
            panel=card.locator('.leaguePlayers33')
            panel.locator('summary').tap()
            links=panel.locator('[data-act^="story20:"]')
            assert links.count()==len(field)
            for tag in links.all():
                pid=tag.get_attribute('data-act').split(':')[1]
                expect(tag).to_contain_text(w['hall32']['names'][pid])
                assert tag.locator('strong').inner_text().split()[0]==str(field[pid])
            if y in [1,3]:
                pid=links.first.get_attribute('data-act').split(':')[1]
                links.first.tap()
                expect(p.locator('#sheet')).to_contain_text(w['hall32']['names'][pid])
                click(p,'close')
            print('Spelers uit de competitie',name,y,len(field),sum(field.values()),flush=True)
            if y>1:
                before=years[y-2]['clubs'][id]
                if before['money'][4]!=a:
                    card.locator('summary').filter(has_text='Veranderingen').tap()
                    expect(card).to_contain_text('Spelersaankopen')
                    if before['staff20'][0]!=t['staff20'][0]:
                        expect(card).to_contain_text(before['staff20'][0]+' → '+t['staff20'][0])
            print(y,name,'plaats',t['place'],'trainer',t['staff20'][0],'aankopen',a,money,'selectiearchief',len(members),flush=True)
            fitted(p,'titels en terugval')

def yearbook(p,w):
    g=w['globe20']
    season=next(h for h in w['history'][::-1] if h.get('winners',{}).get('Champions League'))
    year=season['year']
    ix=next(i for i,s in enumerate(g['yearly']) if s['year']==year)
    p.select_option('#year20',str(ix))
    expect(p.locator('.pages15')).to_contain_text('Jaarboek · S'+str(year))
    fitted(p,'jaarboek')
    index,f=next((i,f) for i,f in enumerate(season['reports']) if f['type']=='euro' and int(f['code'])==0 and f['stage']==5)
    key='oldreport:'+str(year)+':'+str(index)
    names=[season['track32']['clubs'][f[side]][2] for side in ['h','a']]
    def check():
        click(p,key)
        expect(p.locator('#sheet .fixture-pair b')).to_have_text(names)
        expect(p.locator('#sheet .fixture-pair strong')).to_have_text(' – '.join(map(str,f['sc'])))
        click(p,'close')
    check()
    click(p,'go15:Wereld:Prijzen')
    p.select_option('#year20',str(ix))
    award=next(a for a in g['awards'] if a['year']==year)
    winner=award['stars'][0]
    runner=award['nominees'][1]
    p.locator('.a21-awards details summary').first.click()
    for entry in [runner,winner]:
        row=p.locator('.a21-awards [data-act="story20:'+entry[2]+'"]:visible').first
        expect(row).to_contain_text('S'+str(year)+' · ')
        row.click()
        expect(p.locator('#sheet')).to_contain_text(entry[0])
        click(p,'close')
    print('Nominatie en prijs',year,runner[:3],winner[:3],flush=True)
    for i,stamp in enumerate(g['yearly']):
        y=stamp['year']
        p.select_option('#year20',str(i))
        h=next(h for h in w['history'] if h['year']==y)
        a=next(a for a in g['awards'] if a['year']==y)
        for t,x,title in [('P',a['stars'][0],'Wereldvoetballer'),('Y',a.get('talent'),'Talent')]:
            if not x:continue
            winner_key=next(r for r in h['track32']['prizes'] if r[:3]==['@wereld',t,x[2]] and not r[4])
            tag=p.locator('.a21-awards > [data-act="story20:'+x[2]+'"]').filter(has_text=title).first
            club=h['track32']['clubs'].get(winner_key[3])
            if not club:continue
            expect(tag).to_contain_text('S'+str(y)+' · '+club[2]+' ·')
            print('Prijsclub',y,title,x[0],club[2],'lijst',x[1],'prijs',winner_key[3],flush=True)
    click(p,'go15:Wereld:Spelers')
    click(p,'filter20:Talent')
    expect(p.locator('.pages15')).to_contain_text('Openbare schatting')
    bands=p.locator('.pages15 [data-act^="story20:"] strong').all_text_contents()
    assert len(bands)==16 and all('–' in r for r in bands),bands
    click(p,'go15:Wereld:Trainers')
    expect(p.locator('.pages15')).to_contain_text('Trainersrecords')
    click(p,'go15:Wereld:Clubranglijst')
    expect(p.locator('[data-act="filter20:Eigen lonen"]')).to_have_count(0)
    for k in ['Boekwaarde','Jaarlonen','Clubkas']:
        click(p,'filter20:'+k)
        assert p.locator('.pages15 .item15').count()>=10
        fitted(p,k)
    transfers(p,w)
    click(p,'tab:Menu')
    click(p,'go15:Europa:')
    click(p,'go15:Europa:Winnaars')
    check()
    print('Finale op twee routes',year,names,f['sc'],flush=True)
    click(p,'tab:Menu')
    click(p,'go15:Competities:')
    click(p,'go15:Competities:Kampioenen')
    click(p,'country:Nederland')
    click(p,'tier15:0')
    league=season['champions']['Nederland']
    cup=season['winners']['Nederland']
    labels=season['track32']['clubs']
    champion=p.locator(f'.pages15 [data-act="old20:{year}:{league}"]')
    expect(champion).to_contain_text(labels[league][2])
    ix,final=next((i,f) for i,f in enumerate(season['reports']) if f['type']=='cup' and f['stage']==5 and f['code']=='Nederland')
    match=f'oldreport:{year}:{ix}'
    expect(p.locator(f'.pages15 [data-act="{match}"]')).to_contain_text(labels[cup][2])
    click(p,match)
    expect(p.locator('#sheet .fixture-pair strong')).to_have_text(' – '.join(map(str,final['sc'])))
    click(p,'close')
    print('Kampioen en beker in Nederland',year,labels[league][2],labels[cup][2],final['sc'],flush=True)
    click(p,'tab:Menu')
    click(p,'go15:Historie:')
    p.select_option('#archiveyear',str(year))
    p.select_option('#archiveclub',f['h'])
    check()
    book=p.locator('.summary33')
    expect(book).to_contain_text(names[0])
    expect(book).to_contain_text(season['clubs'][f['h']]['staff20'][0])
    p.locator('.standing33 summary').click()
    expect(p.locator('.standing33')).to_contain_text(names[0])
    p.select_option('#rival33',f['a'])
    visible=p.locator('[data-rival33]:visible')
    assert visible.count()>0
    assert all(n==f['a'] for n in visible.evaluate_all('ns=>ns.map(n=>n.dataset.rival33)'))
    chart=p.locator('[data-history33]')
    assert chart.count()==len(w['history'])
    assert min(chart.evaluate_all('ns=>ns.map(n=>n.getBoundingClientRect().width)'))>=40
    chart.first.tap()
    expect(p.locator('#archiveyear')).to_have_value('1')
    chart.last.focus()
    p.keyboard.press('Enter')
    expect(p.locator('#archiveyear')).to_have_value(str(w['history'][0]['year']))
    chart.first.click()
    expect(p.locator('#archiveyear')).to_have_value('1')
    fitted(p,'grafiek')
    series(p,w)
    print('Jaarboek en club geopend met aanraakscherm, toetsenbord en muis',flush=True)

def run(browser,source):
    raw=source.read_bytes()
    w=json.loads(gzip.decompress(raw) if raw[0]==31 else raw)['w']
    assert len(w['history'])>=2 and w['unemployed20']
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(120000)
        p.set_viewport_size(dict(width=360,height=768))
        p.on('console',lambda msg:print(msg.text[:240],flush=True) if msg.type=='error' else None)
        open_file(p,source)
        p.set_default_timeout(18000)
        click(p,'tab:Wereld')
        click(p,'go15:Wereld:Archief')
        try:yearbook(p,w)
        except Exception:
            print('Scherm na fout',p.locator('body').inner_text()[:750],flush=True)
            p.screenshot(path=DIST/'jaarboek-fout.png')
            raise
        assert p.reload().from_service_worker
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        click(p,'tab:Wereld')
        click(p,'go15:Wereld:Prijzen')
        expect(p.locator('.a21-awards')).to_contain_text(w['globe20']['awards'][0]['stars'][0][0])
        assert source.read_bytes()==raw

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('bron',type=Path)
    opt=args.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:run(browser,opt.bron)
        finally:browser.close()
