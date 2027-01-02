"""Kies iedere club vanaf het startscherm en lees de opdracht voor de ondertekening."""
import argparse,json,re
from pathlib import Path
from subprocess import check_output
from collections import Counter
from http.server import ThreadingHTTPServer
from threading import Thread
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from clubupgrade49 import Pages,PREFIX
from coach_upgrade import ZIP
from mobile import seed_next_draw

def data():
    manifest=json.loads(check_output(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
globalThis.window={addEventListener(){}};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};globalThis.location=new URL('https://localhost/');const {data_clubs:C,data_identity:I}=await engine('ui/game.js','ui/career.js');
console.log(JSON.stringify(C.clubs.map(t=>({...t,primary:I.clubs[t.id][2]}))));
"""]))
    assert len(manifest)==len(set(t['id'] for t in manifest))==272
    return manifest

def trial(p,clubs):
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(10000)
    p.locator('[data-act="setup:career"]').tap()
    sheet=p.locator('#sheet')
    choice=sheet.locator('#careerChoice')
    picked=sheet.locator('.picked')
    seed_next_draw(p,23901)
    for i,club in enumerate(clubs):
        if i:picked.tap()
        name=club['name']
        sheet.locator('.findTeam49').fill(name)
        entry=sheet.locator('[data-act="pickteam:'+club['id']+'"]')
        expect(entry.locator('strong')).to_have_text(str(club['rating']))
        entry.tap()
        expect(picked).to_contain_text(name)
        expect(picked.locator('strong')).to_have_text(str(club['rating']))
        expect(choice.locator('.challengeBrief')).to_have_count(0)
        expect(sheet.locator('#homeclub')).to_have_value(club['id'])
        choice.locator('[data-act="previewClub"]').tap()
        brief=choice.locator('.challengeBrief')
        expect(brief.locator('small').first).to_have_text('Bestuur van '+name)
        brief.locator('summary').first.tap()
        status=choice.evaluate(r"""(e,club)=>{
          const w=e.preview,t=w.teams[club.id],img=document.querySelector('#sheet .picked img');
          const rows=Object.fromEntries(Array.from(e.querySelectorAll('.forecastLine49'),
            r=>[r.querySelector('span').textContent,r.querySelector('b').textContent]));
          const errors=[];
          const text=(k,s)=>{if(rows[k]!==s) errors.push([k,rows[k],s])};
          if(!img.complete||!img.naturalWidth||!img.src.endsWith(club.logo.slice(1)))errors.push('logo');
          if(w.club!==club.id||t.name!==club.name||w.seed!==23901)errors.push('club');
          if(getComputedStyle(e).getPropertyValue('--ssl-club').trim().toLowerCase()!==club.primary.toLowerCase())errors.push('kleur');
          const list=Object.values(w.teams).filter(x=>x.country===t.country&&x.division===t.division);
          const money=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(Math.abs(t.cash*1000)).replace(/,00$/,'');
          text('In kas',(t.cash<0?'−':'')+money);
          text('Inzetbaar',t.roster.length+' van '+t.roster.length);
          const bench=t.roster.length-5;
          text('Reservebank',bench+(bench===1?' speler':' spelers'));
          if(!rows['Rang op sterkte']?.endsWith(' van '+list.length))errors.push('divisionSize');
          if(!rows['Verwacht eindsaldo zonder kaartverkoop']?.includes('€'))errors.push('raming');
          const div=e.closest('dialog');
          if(div.scrollWidth>div.clientWidth+1||e.scrollWidth>e.clientWidth+1)errors.push('breedte');
          if(/undefined|NaN|\[object Object\]/.test(e.innerText))errors.push('ontbreekt');
          return errors
        }""",club)
        assert not status,(i,name,status)
        expect(choice.locator('[data-act="newcareer"]')).to_be_enabled()
        if (i+1)%16==0:print('Bekeken',i+1,name,flush=True)
    sheet.locator('header .close').tap()
    expect(p.locator('.hero31 [data-act^="load:"]')).to_have_count(0)
    print('Alle',len(clubs),'clubvoorstellen gecontroleerd en gesloten zonder ondertekening',flush=True)

def main(args):
    with ZipFile(args.archive) as z,ThreadingHTTPServer(('127.0.0.1',0),Pages) as server,sync_playwright() as pw:
        server.version=(1,z)
        server.hits=Counter()
        Thread(target=server.serve_forever,daemon=True).start()
        b=pw.chromium.launch(executable_path=which('chromium'))
        try:
            with b.new_context(locale='nl-NL',viewport=dict(width=args.width,height=790),is_mobile=True,has_touch=True,service_workers='block') as context:
                page=context.new_page()
                errors=[]
                page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(f'http://127.0.0.1:{server.server_port}'+PREFIX)
                trial(page,data())
                assert not errors,errors[:3]
        finally:
            b.close()
            server.shutdown()

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--width',type=int,default=320)
    args.add_argument('--archive',type=Path,default=ZIP)
    main(args.parse_args())
