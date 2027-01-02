"""Volg een ontslagen en heraangestelde trainer in een echte opgeslagen carrière."""
import json
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import check_output
from shutil import which
from playwright.sync_api import sync_playwright,expect
from cijfers49 import check
from coach_upgrade import DIST,ZIP,install
from facilities import tap

def trial(browser,source,folder):
    info=json.loads(check_output(['node','--input-type=module','-e',"""
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack,gzipSync as pack} from 'node:zlib';
const saved=deserialize(unpack(read(process.argv[1]))),w=saved.w??saved,h=w.hall32;
const byCoach=Object.groupBy(h.spells,s=>s.id);
const [id,spells]=Object.entries(byCoach).find(([id,v])=>{
 const index=v.findIndex(s=>s.why==='Ontslag');
 return index>=0&&v[index+1]&&w.teams[v[index+1].c]&&w.teams[v[index].c]&&v.at(-1).end==null&&w.teams[v.at(-1).c]
});
const x=spells.findIndex(s=>s.why==='Ontslag'),then=spells[x].c,now=spells.at(-1).c;
const rows=[...w.history.map(r=>r.track32).reverse(),w.track32].flatMap(y=>y.form[id]||[]).filter(r=>r[1]===then);
write(process.argv[2],pack(JSON.stringify({format:'ssl-backup-1',w})));
console.log(JSON.stringify({id,spells,x,name:h.names[id],then,now,club:w.teams[now].name,prior:w.teams[then].name,
 country:w.teams[then].country,games:rows.length,wins:rows.filter(r=>!r[10]&&r[3]>r[4]).length,rows:rows.map(r=>r[3]+'–'+r[4])}));
""",source,folder/'proef.json.gz']))
    print(info,flush=True)
    with install(browser,ZIP,touch=True) as p:
        p.set_default_timeout(18000)
        with p.expect_file_chooser() as picker:
            tap(p,'import')
        picker.value.set_files(folder/'proef.json.gz')
        p.locator('.hero31 [data-act^="load:"]').tap(timeout=90000)
        expect(p.locator('.bar15')).to_be_visible(timeout=90000)
        if p.locator('[data-act="tab:Trainer"]:visible').count():
            tap(p,'tab:Trainer')
        else:
            tap(p,'tab:Menu')
            tap(p,'go15:Trainer:')
        tap(p,'go15:Trainer:Ranglijst')
        root=p.locator('.ranks34')
        select=lambda field,value:root.locator('[data-q32="'+field+'"]').select_option(value)
        select('metric','over')
        check(p,'.ranks34','vergelijking')
        minimum=root.locator('[data-q32="minimum"]')
        minimum.fill('9999')
        minimum.press('Tab')
        expect(root).to_contain_text('Geen gemeten resultaten')
        minimum.fill('3')
        minimum.press('Tab')
        expect(root.locator('.rankRow34').first).to_be_visible()
        minimum.fill('')
        minimum.press('Tab')
        select('season','1')
        select('place',info['country'])
        select('club',info['then'])
        check(p,'.ranks34','filter')
        select('season','')
        select('metric','w')
        row=root.locator('.rankRow34').filter(has_text=info['name'])
        expect(row.locator('.rankPoints34')).to_have_text(str(info['wins']))
        expect(row).to_contain_text(info['club'])
        row.tap()
        card=p.locator('#sheet[open] .staff32')
        expect(card.locator('.hero32')).to_contain_text(info['club'])
        expect(card).to_contain_text('met officiële duels')
        expect(card).not_to_contain_text('per seizoen')
        check(p,'#sheet[open] .staff32','trainer')
        card.locator('[data-bio32="Loopbaan"]').tap()
        expect(card).to_contain_text('Ontslag')
        check(p,'#sheet[open] .staff32','dienstverband')
        for idx in [info['x'],info['x']+1]:
            card.locator('[data-q32="spell"]').select_option(str(idx))
            expect(card.locator('.deal32')).to_have_count(1)
            if idx==info['x']:expect(card).to_contain_text('Ontslag')
        card.locator('[data-bio32="Cijfers"]').tap()
        card.locator('[data-q32="c"]').select_option(info['then'])
        check(p,'#sheet[open] .staff32','uitslagen')
        expect(card).to_contain_text('Uitslagen · '+str(info['games']))
        for i in range(0,info['games'],20):
            if i:card.locator('[data-q32="p"]').select_option(str(i//20))
            actual=card.locator('.results49').inner_text()
            for score in info['rows'][::-1][i:i+20]:
                assert score in actual,(score,actual[:500])
        tap(p,'close')
        tap(p,'tab:Menu')
        tap(p,'go15:Wereld:')
        tap(p,'go15:Wereld:Trainers')
        p.locator('#query20').fill(info['name'])
        tap(p,'query20')
        person=p.locator('.ranks34 .rankRow34').filter(has_text=info['name'])
        expect(person).to_contain_text(info['club'])
        person.tap()
        card.locator('[data-bio32="Loopbaan"]').tap()
        expect(card).to_contain_text(info['prior'])
        expect(card).to_contain_text('Ontslag')
        print('OK',info['games'],'uitslagen per voormalige club, filters, twee aanstellingen, vijf schermformaten')

if __name__=='__main__':
    args=ArgumentParser(description=__doc__)
    args.add_argument('source',type=Path)
    opt=args.parse_args()
    with sync_playwright() as pw,TemporaryDirectory(dir=DIST) as folder:
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:trial(browser,opt.source,Path(folder))
        finally:browser.close()
