"""Controleer een huur met verplichte koop, getekende latere transfer en verdiende premies."""
from pathlib import Path
from tempfile import TemporaryDirectory
from shutil import which
import json
from subprocess import run
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,ZIP,DIST
from facilities import tap
from beslisagenda import layout,view

def euro(n):
    return '€ '+f'{n*1000:,}'.replace(',','.')

def panel(p,root,trial,section='Transfers'):
    view(p,root,trial)
    tap(p,'tab:Menu')
    tap(p,'go15:Geld:')
    tap(p,'go15:Geld:'+section)

def expectRows(p,q):
    for name,value in q.items():
        row=p.locator('.moneyrow').filter(has_text=name).first
        expect(row).to_contain_text(euro(value))

def check(browser,root):
    run(['node','tests/uitbetaling49.mjs',root],check=True)
    loan=json.loads((root/'borg.json').read_text())
    transfer=json.loads((root/'latergeld.json').read_text())
    with install(browser,ZIP,touch=True)as p:
        panel(p,root,'koop')
        p.locator('summary').filter(has_text=loan['speler']).tap()
        expectRows(p,{'Huursom':loan['huur'],'Koopsom':loan['prijs'],'In depot':loan['depot'],
                      'Te betalen bij overname':loan['overname'],'Termijn op 6 jul 2027':loan['termijn'],'Tekengeld':0})
        p.locator('.transferBreakdown49 summary').tap()
        expect(p.locator('.transferBreakdown49')).to_contain_text('Spelers gehuurd')
        expect(p.locator('.transferBreakdown49')).not_to_contain_text('Spelers gekocht')
        p.locator('.loanShares49 summary').tap()
        expect(p.locator('.loanShares49')).to_contain_text(loan['speler']+' · gehuurd · 75%')
        expect(p.locator('.loanShares49')).to_contain_text(loan['loon'])
        layout(p,None,'Koopplicht','.budget-sheet')
        tap(p,'go15:Geld:Premies')
        expectRows(p,{'Totaal':0,'Nationale beker':0,'Europese titel':0,'Wedstrijdpremies':0})
    with install(browser,ZIP,touch=True)as p:
        panel(p,root,'aangesloten')
        expectRows(p,{'Aankoop en huur':loan['prijs']+loan['huur'],'Gereserveerd in depot':0,
                      'Termijncorrecties':loan['termijn'],'Netto':loan['prijs']+loan['huur']-loan['termijn']})
        expect(p.locator('.loanShares49')).to_have_count(0)
        p.locator('.transferBreakdown49 summary').tap()
        expectRows(p,{'Spelers gekocht':loan['prijs'],'Spelers gehuurd':loan['huur']})
        layout(p,None,'Overname','.transferBreakdown49')
        tap(p,'go15:Geld:Afspraken')
        expect(p.locator('body')).to_contain_text(loan['speler'])
        expect(p.locator('body')).to_contain_text(euro(loan['termijn']))
        print('Overname en resterende termijn',loan,flush=True)
    with install(browser,ZIP,touch=True)as p:
        panel(p,root,'later')
        p.locator('.futureDeals14 summary').tap()
        detail=p.locator('.futureDeals14')
        expect(detail).to_contain_text(transfer['speler'])
        for key in ['prijs','tekenen','depot']:
            expect(detail).to_contain_text(euro(transfer[key]))
        layout(p,None,'Toegezegde transfer','.futureDeals14')
    with install(browser,ZIP,touch=True)as p:
        panel(p,root,'premies','Premies')
        p.locator('summary').filter(has_text='Geboekt per wedstrijd').tap()
        expectRows(p,{'Nationale beker':120,'Europese start- en rondegelden':9500,'Wedstrijdpremies':1280,'Europese titel':0,'Totaal':10900})
        lines=p.locator('.budget-sheet .moneyrow')
        expect(lines).to_have_count(5)
        for i,value in enumerate([4850,180,120,550,5200]):
            expect(lines.nth(i)).to_contain_text(euro(value))
        expect(lines.last).to_contain_text('Halve finale heen')
        layout(p,None,'Premies','.budget-sheet')
        print('Premies per ronde sluiten aan op de vijf geboekte bedragen',flush=True)

if __name__=='__main__':
    with TemporaryDirectory(dir=DIST) as root,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:check(browser,Path(root))
        finally:browser.close()
