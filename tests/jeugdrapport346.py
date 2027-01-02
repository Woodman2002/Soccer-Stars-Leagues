"""Eigen en ontdekte jeugd, opleidingskeuzes en opdrachten in dezelfde offline carrière."""
from argparse import ArgumentParser
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from coach_upgrade import DIST, ZIP, install, export
from facilities import load, tap
from scouting49 import goto


def fixture(archive, folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js', folder)
    return json.loads(check_output(['node', '--input-type=module', '-e', """
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const {world_career:C,world_market:M,world_deals:D,talent29:T,core_players:P}=await engine();
const w=C.createWorld('c0',23903),team=w.teams.c0;
w.day=1;C.academy14.open(w);
function expected(p,home){
 const read=D.potential12(w,team,p),year=D.outlook44(w,team,p);
 const observed=k=>{
  if(home)return String(k==='rating'?P.overall(p):p[k]);
  const [a,b]=M.guess20(w,p,k);return a===b?String(a):a+'–'+b;
 };
 return [p.id,{name:p.name,age:p.age,home,rating:observed('rating'),
  peak:read.low+'–'+read.high,confidence:read.confidence,first:home?p.school29?.slice(1,3):null,
  skills:Object.keys(P.attributes).map(observed),forecast:year.low+'–'+year.high,mid:year.mid}];
}
const own=Object.fromEntries(T.list(w,team).map(p=>expected(p,true)));
const other=Object.fromEntries(T.prospects(w,team).map(({p})=>expected(p,false)));
writeFileSync(process.argv[1]+'/start.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
console.log(JSON.stringify({own,other,cash:team.cash,base:Math.round(M.scoutingBase49(team).total)+'%',capacity:T.capacity42(team)}));
""",str(folder)],env={**environ,'SSL_SITE':str(folder)}))


def check_row(row, x):
    expect(row.locator('.profile346>b')).to_contain_text(x['name'])
    expect(row.locator('.profile346')).to_contain_text(str(x['age'])+' jr')
    expect(row.locator('.grade346')).to_have_text(x['rating'])
    expect(row.locator('.marks346>span').last.locator('b')).to_have_text(x['peak'])
    if x['first'] and x['first'][1] is not None:
        year, initial=x['first']
        delta=int(x['rating'])-initial
        change=f'{delta:+d}' if delta else 'ongewijzigd'
        expect(row).to_contain_text(f'Rating {change} sinds S{year}')
    else:
        expect(row).not_to_contain_text('sinds S')


def profile(p, row, x):
    check_row(row,x)
    row.tap()
    box=p.locator('#sheet[open] .juniorProfile346')
    expect(box.locator('.passport344')).to_contain_text(x['name'])
    expect(box.locator('.rating344')).to_contain_text(x['rating'])
    expect(box.locator('.stat29').first.locator('b')).to_have_text(x['peak'])
    group=box.locator('details.fold29').filter(has_text='Kwaliteiten en ontwikkeling')
    group.locator('summary').first.tap()
    expect(group.locator('.stat29 b')).to_have_text(x['skills'])
    expect(group).to_contain_text(str(x['confidence'])+'%')
    expect(group).not_to_contain_text('Ontwikkeling in S')
    forecast=group.locator('details.fold12')
    expect(forecast.locator('summary')).to_contain_text(x['forecast'])
    forecast.locator('summary').tap()
    expect(forecast.locator('.line12 b').nth(1)).to_have_text(str(x['mid']))
    expect(forecast).to_contain_text('De scout ziet die aanleg niet rechtstreeks')
    expect(box).to_contain_text('Eerste profcontract')
    if not x['home']:
        expect(box).to_contain_text('Geschat')
        expect(box.locator('#nextSchool49')).to_have_count(0)
    return box


def school(p, folder, data):
    p.set_viewport_size(dict(width=320,height=568))
    goto(p,'Jeugd')
    own=p.locator('.academy346 .discover346')
    expect(own).to_have_count(len(data['own']))
    for row in own.all():
        check_row(row,data['own'][row.get_attribute('data-act').split(':')[-1]])
    key=own.first.get_attribute('data-act').split(':')[-1]
    child=data['own'][key]
    for action,label in [('release','Geen nieuwe opleidingsplek'),('invite','Uitnodiging voor volgend seizoen'),
                         ('reset','Laat de staf beoordelen')]:
        own.first.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        before=p.evaluate('scrollY')
        box=profile(p,own.first,child)
        box.locator('summary').filter(has_text='Verder in opleiding').tap()
        tap(p,'academy14:'+action+':'+key)
        expect(box.locator('#nextSchool49>b')).to_contain_text(label)
        tap(p,'close')
        expect(own.first).to_be_focused()
        expect(own.first).to_be_in_viewport()
        after=p.evaluate('scrollY')
        assert abs(after-before)<=1,(action,before,after)
        if action!='reset':
            expect(own.first).to_contain_text(label)
        else:
            expect(own.first).not_to_contain_text('Uitnodiging voor volgend seizoen')
        tap(p,'tab:Overzicht')
        saved=export(p,folder/(action+'.gz'))
        club=saved['teams']['c0']
        assert club['intake14'].get('plans49',{}).get(key)==(None if action=='reset' else action)
        assert club['cash']==data['cash']
        if action=='release':
            assert p.reload().from_service_worker
            p.locator('.hero31 [data-act^="load:"]').first.tap()
        goto(p,'Jeugd')
        if action!='reset':
            expect(own.first).to_contain_text(label)
    print(child['name'],child['rating'],child['peak'],'· keuzes, focus, scrollpositie en opnieuw laden',flush=True)
    p.set_viewport_size(dict(width=390,height=844))


def stop(p):
    card=p.locator('.ongoing49')
    expect(card).to_have_count(1)
    card.locator('summary').tap()
    messages=[]
    p.once('dialog',lambda d:(messages.append(d.message),d.dismiss()))
    tap(p,'cancelStudy42:0')
    assert len(messages)==1 and 'geen rapport' in messages[0] and 'niet terug' in messages[0]
    expect(card).to_have_count(1)
    p.once('dialog',lambda d:d.accept())
    tap(p,'cancelStudy42:0')
    expect(card).to_have_count(0)


def scouting(p,folder,data):
    row=p.locator('.prospects346 .discover346').first
    key=row.get_attribute('data-act').split(':')[-1]
    player=data['other'][key]
    profile(p,row,player)
    tap(p,'observe20:'+key)
    expect(p.locator('#sheet[open]')).to_contain_text(player['name'])
    tap(p,'sendscout')
    expect(p.locator('.ongoing49')).to_contain_text(player['name'])
    tap(p,'tab:Overzicht')
    sent=export(p,folder/'individueel.gz')
    assert sent['scout']['target20']==key
    cost=sent['scout']['price29']
    assert cost>0 and round(data['cash']-sent['teams']['c0']['cash'],3)==cost
    goto(p,'Rapporten')
    stop(p)
    print(player['name'],player['rating'],player['peak'],'· schattingen en individuele opdracht zonder beheermogelijkheden',flush=True)
    tap(p,'scout')
    p.select_option('#scope','Frankrijk')
    p.select_option('#attr','aim')
    p.select_option('#scope','Nederland')
    p.select_option('#attr','mass')
    p.select_option('#scoutneed','anchor')
    p.fill('#scoutbudget','3000000')
    tap(p,'sendscout')
    expect(p.locator('.ongoing49')).to_contain_text('Nederland · Anker')
    tap(p,'tab:Overzicht')
    changed=export(p,folder/'gewijzigd.gz')
    order=changed['scout']
    assert (order['country'],order['attr'],order['need'],order['maxFee'])==('Nederland','mass','anchor',3000)
    total=round(cost+order['price29'],3)
    goto(p,'Rapporten')
    stop(p)
    for action,selector in [('Transfers:Markt','.market346'),('Transfers:Clubrelaties','.rail15 .on'),
                            ('Transfers:Shortlist','.rail15 .on'),('Scout:Jeugd','.academy346')]:
        p.locator('.reports346 [data-act="go15:'+action+'"]').tap()
        expect(p.locator(selector)).to_be_visible()
        if action=='Transfers:Clubrelaties':
            expect(p.locator(selector)).to_contain_text('Clubrelaties')
        tap(p,'back15')
        expect(p.locator('.reports346')).to_be_visible()
    p.locator('.reports346 summary').filter(has_text='Bereik en kosten').tap()
    tap(p,'go15:Bestuur:Accommodatie')
    tap(p,'site37:view:scouting')
    expect(p.locator('#sheet')).to_contain_text('Basiskennis per speler')
    expect(p.locator('#sheet')).to_contain_text(data['base'])
    expect(p.locator('#sheet')).to_contain_text('Gelijktijdige opdrachten')
    tap(p,'site37:quote:scouting:upgrade')
    expect(p.locator('#sheet')).to_contain_text('Scouting')
    tap(p,'close')
    tap(p,'tab:Overzicht')
    end=export(p,folder/'eind.gz')
    team=end['teams']['c0']
    assert not end.get('scout') and not team.get('scouts42') and not end.get('reports15')
    assert round(team['flows']['missions29'],3)==total==round(data['cash']-team['cash'],3)
    print('Twee annuleringen, beide reiskosten, aangepaste opdracht, koppelingen en netwerk gecontroleerd',flush=True)


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('--zip',type=Path,default=ZIP)
    opt=parser.parse_args()
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        data=fixture(opt.zip,folder)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with install(browser,opt.zip,touch=True) as page:
                page.emulate_media(reduced_motion='reduce')
                page.set_viewport_size(dict(width=390,height=844))
                load(page,folder/'start.gz')
                page.set_default_timeout(20000)
                school(page,folder,data)
                scouting(page,folder,data)
        finally:
            browser.close()
