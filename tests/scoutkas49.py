"""Controleer twee jeugdreizen en hun bevestiging vanuit een offline Pages-ZIP."""
from argparse import ArgumentParser
from hashlib import sha256
import json
from os import environ
from pathlib import Path
from shutil import which
from subprocess import check_output
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,DIST,ZIP,export
from facilities import tap,load
from scouting49 import goto


def fixtures(archive,folder):
    with ZipFile(archive) as source:
        source.extract('world/game-worker.js',folder)
    return json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_loans:L,world_finance:F,talent29:T}=await engine();
const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
t.cash=8766.396;p.contract=3;p.available20=w.year;t.roster.splice(4);
assert.ok(L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42:'half',split42:true}));
w.day=1;C.academy14.open(w);
const [{p:lead,t:school}]=T.prospects(w,t),held=F.reserved44(w,t),rows=[];
assert.equal(held,p.loan.option-p.loan.purchase42.deposit);
for(const [type,amount] of [['gedekt',held],['tekort',1000]]){
 t.cash=amount;
 const q=T.quote(w,t,school.country,true),late=q.later49;
 assert.ok(!q.reason&&!q.payday44&&q.afterClose43>0&&late.drawing);
 assert.equal(!!late.peak,type==='tekort');
 const raw=gzipSync(JSON.stringify({format:'ssl-backup-1',w}),{level:1});
 writeFileSync(process.argv[1]+'/'+type+'.json.gz',raw);
 rows.push({type,amount,held,name:lead.name,id:lead.id,price:q.price,due:q.due,loan:p.id,
  today:F.cash(amount),tomorrow:F.cash(F.round9(amount-q.price)),reserve:F.cash(held),fee:F.cash(q.price),
  peak:late.peak&&F.cash(late.peak),extra:late.extra&&F.cash(late.extra),year:late.year,date:late.peak&&C.dateLabel({year:late.year},late.day)});
}
console.log(JSON.stringify(rows));
""",str(folder)],text=True,env={**environ,'SSL_SITE':str(folder)}))


def measure(p,key,root,shots,place=None):
    for width,height in [(320,568),(360,740)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('document.fonts.ready')
        if place:
            p.locator(place).first.evaluate("n=>n.scrollIntoView({block:'center',behavior:'instant'})")
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        area=p.locator(root)
        expect(area).to_be_visible()
        bad=area.evaluate(r"""box=>{
          const issues=[],sel='button,summary,b,strong,.stat29,.tripPlan49,.tripCash49,.tripPlayer49,#quote29,.sheetbody,p';
          for(const node of [document.documentElement,box,...box.querySelectorAll(sel)]){
            if(!node.clientWidth||!node.clientHeight)continue;
            const r=node.getBoundingClientRect();
            const error=kind=>issues.push([kind,node.tagName,node.innerText.slice(0,40),r.left,r.right,node.clientWidth,node.scrollWidth]);
            if(node.scrollWidth>node.clientWidth+1||r.left< -1||r.right>innerWidth+1)error('horizontaal');
            if(node.matches('button,summary')&&Math.min(r.width,r.height)<40)error('aanraakvlak');
            if(node.matches('b,strong,p')){
              const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
              for(let n; n=walker.nextNode();){
                for(const match of n.textContent.matchAll(/−?€\s*[\d.]+(?:,\d+)?/gu)){
                  const t=document.createRange();
                  t.setStart(n,match.index);t.setEnd(n,match.index+match[0].length);
                  const spans=[...t.getClientRects()].filter(a=>a.width>0);
                  if(new Set(spans.map(a=>a.top)).size>1)error('bedrag afgebroken');
                }
              }
            }
          }
          return issues
        }""")
        if shots:
            p.screenshot(path=shots/f'{key}-{width}.png',animations='disabled')
        assert not bad,(key,width,bad)
        print(key,width,'px',flush=True)


def trial(browser,archive,folder,row,shots):
    key=row['type']
    with install(browser,archive,touch=True) as p:
        p.emulate_media(reduced_motion='reduce')
        p.set_viewport_size(dict(width=320,height=568))
        load(p,folder/(key+'.json.gz'))
        p.set_default_timeout(30000)
        goto(p,'Jeugd')
        tap(p,'academy14:inspect:'+row['id'])
        tap(p,'observe20:'+row['id'])
        sheet=p.locator('#sheet[open]')
        expect(sheet).to_contain_text(row['name'])
        box=p.locator('#quote29')
        confirm=box.locator('button[data-act="sendscout"]')
        expect(confirm).to_have_accessible_name('Scout sturen '+row['fee'])
        expect(box).to_contain_text('Je betaalt nu. Bij annulering krijg je geen geld terug.')
        if key=='tekort':
            warning=(f"Op {row['date']} in seizoen {row['year']} kom je naar verwachting {row['peak']} tekort. "
                     f"Deze reis vergroot dat tekort met {row['extra']}.")
            expect(box).to_contain_text(warning)
            expect(box).to_contain_text('Je kunt de opdracht ook uitstellen.')
            expect(box).not_to_contain_text('op tijd betalen')
        else:
            expect(box).to_contain_text('Je gebruikt gereserveerd geld. Volgens de begroting kun je op tijd betalen.')
            expect(box).not_to_contain_text('tekort')
            expect(box).not_to_contain_text('uitstellen')
        measure(p,key+'-voorstel','#sheet[open]',shots,'#sheet h2')
        details=box.locator('.tripCash49')
        details.locator('summary').tap()
        for title,amount in [('Nu in kas',row['today']),('Kas na vertrek',row['tomorrow']),('Gereserveerd',row['reserve'])]:
            expect(details.locator('.stat29').filter(has_text=title).locator('b')).to_have_text(amount)
        expect(details).to_contain_text('Vrij na reserveringen en betaling')
        measure(p,key+'-balans','#sheet[open]',shots,'.tripCash49')
        if key=='gedekt':p.set_viewport_size(dict(width=320,height=568))
        confirm.scroll_into_view_if_needed()
        tap(p,'sendscout')
        expect(sheet).to_have_count(0)
        order=p.locator('.ongoing49')
        expect(order).to_have_count(1)
        expect(order.locator('summary')).to_contain_text(row['name'])
        order.locator('summary').tap()
        expect(order.locator('.stat29').filter(has_text='Betaald').locator('b')).to_have_text(row['fee'])
        measure(p,key+'-bevestigd','.ongoing49',shots,'.ongoing49')
        check,stop=order.locator('button').evaluate_all('nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON())')
        assert min(check['height'],stop['height'])>=44 and max(stop['top']-check['bottom'],stop['left']-check['right'])>=8,(check,stop)
        declined=[]
        p.once('dialog',lambda d:(declined.append(d.message),d.dismiss()))
        tap(p,'cancelStudy42:0')
        assert len(declined)==1 and row['fee'].replace('\xa0',' ') in declined[0].replace('\xa0',' '),declined
        expect(order).to_have_count(1)
        tap(p,'tab:Overzicht')
        world=export(p,folder/(key+'-na.json.gz'),download_timeout=60000)
        club=world['teams']['c0']
        assert world['scout']['target20']==row['id'] and world['scout']['due']==row['due']
        assert abs(club['cash']-(row['amount']-row['price']))<1e-8
        assert club['flows']['missions29']==club['flows']['projects']==row['price']
        loan=next(x['loan'] for x in club['roster'] if x['id']==row['loan'])
        assert loan['option']-loan['purchase42']['deposit']==row['held']
        print(key,'één afschrijving en ongewijzigde huurkoop',flush=True)


if __name__=='__main__':
    parser=ArgumentParser()
    parser.add_argument('archive',nargs='?',type=Path,default=ZIP)
    parser.add_argument('--beelden',type=Path)
    args=parser.parse_args()
    if args.beelden:args.beelden.mkdir(parents=True,exist_ok=True)
    print('ZIP',sha256(args.archive.read_bytes()).hexdigest(),flush=True)
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        folder=Path(temp)
        rows=fixtures(args.archive,folder)
        browser=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
        try:
            for row in rows:trial(browser,args.archive,folder,row,args.beelden)
        finally:
            browser.close()
