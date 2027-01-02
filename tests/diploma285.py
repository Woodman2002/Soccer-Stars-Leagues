"""Sollicitatie en opleidingsafspraak in de offline mobiele Pages-uitgave."""
from os import environ
from pathlib import Path
from shutil import which
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import install,export,click,DIST,ZIP
from facilities import tap,load
from sys import argv

def prepare(folder):
    with ZipFile(ZIP) as z:z.extract('world/game-worker.js',folder)
    run(['node','--input-type=module','-e',"""
import {engine} from './tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const {world_career:C,world_deals:D,world_jobs:J,world_coach_talk:T,world_education:E,hall32:H,world_market:M}=await engine();
const sample=C.createWorld(null,23901);
const save=(name,w)=>writeFileSync(process.argv[1]+'/'+name+'.gz',gzipSync(JSON.stringify({format:'ssl-backup-1',w})));
const initial=C.createWorld('c0',23901);
assert.ok(T.first(initial));save('eerste',initial);
const extension=C.createWorld('c0',23901);
extension.day=40;
extension.private21.contract.until=extension.year;
extension.private21.contract.years=1;
save('verlenging',extension);
for(const study of ['zonder','met','alle']){
 const w=structuredClone(sample);
 D.payPrivate21(w,10,'Spaargeld voor de proef','c1');
 const keys=study==='met'?['social']:study==='alle'?Object.keys(E.courses):[];
 for(const key of keys){
  const q=E.offer(w,'me',key);assert.ok(E.enrol(w,q).ok);
 }
 while(E.current(w).length){
  for(const p of E.current(w))if(p.state==='resit')assert.ok(E.action(w,'me',p.key,'resit').ok);
  const due=Math.min(...E.current(w).map(p=>p.due));
  assert.ok(due>w.day&&due<95);
  w.day=due;E.day(w);E.closeDay(w);
 }
 assert.deepEqual(E.diplomas(w),keys);assert.ok(E.valid(w));
 w.day=95;
 for(const id of ['c0','c102','c23'])J.cover(w,w.teams[id]);
 H.sync(w);
 const plan={freedom:1,policy:'evenwicht',style:'flexibel',plan:'balans',horizon:'ontwikkeling',target:'volgens plan'};
 for(const id of ['c0','c102'])assert.ok(T.apply(w,id,plan));
 w.day+=4;const duty=[];J.coachInterest(w,duty);
 for(const d of duty)M.note(w,d.msg,null).application49=d.application49;
 assert.equal(T.current(w,'c0').state,'Uitnodiging');
 const denied=w.applications.find(r=>r.id==='c102');
 assert.equal(denied.state,'Afgewezen');
 console.log('Archief',study,denied.message);
 save(study,w);
}
""",str(folder)],env={**environ,'SSL_SITE':str(folder)},check=True)

def setup(p,folder,case):
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=390,height=844))
    if case!='eerste':
        load(p,folder/(case+'.gz'),'PSV' if case=='verlenging' else 'Zonder club')
    else:
        with p.expect_file_chooser() as picker:
            click(p,'import')
        picker.value.set_files(folder/'eerste.gz')
        p.locator('.hero31 [data-act^="load:"]').first.tap()
        expect(p.locator('#app')).to_contain_text('Je eerste contract')
    p.set_default_timeout(10000)

def measure(p,scope,tag,focus=None):
    target=p.locator(scope).first
    expect(target).to_be_visible()
    for width,height in [(320,568),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        p.evaluate('document.fonts.ready')
        bad=target.evaluate("""box=>{
          const nodes=[document.documentElement,box,...box.querySelectorAll('p,button,summary,small,b,span,strong,select')];
          return nodes.filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).visibility!=='hidden')
            .map(x=>[x.tagName,x.className,x.innerText.slice(0,40),x.clientWidth,x.scrollWidth]).slice(0,5);
        }""")
        assert not bad,(tag,width,bad)
        if focus and width==390:
            p.locator(focus).first.evaluate("n=>n.scrollIntoView({block:'center'})")
            p.screenshot(path=DIST/('diploma285-'+tag+'.png'),animations='disabled')
    print(tag,'past op 320, 844 en 390 pixels',flush=True)

def study(p,case):
    tap(p,'studyTalk49:c0')
    if case=='met':
        expect(p.locator('#sheet [data-act="study49:choose:social:c0"]')).to_have_count(0)
    tap(p,'study49:choose:tactics:c0')
    p.locator('#educationShare49').select_option('50')
    tap(p,'study49:check:tactics:c0')
    expect(p.locator('#studyOffer49')).to_contain_text('club €')
    measure(p,'#studyOffer49',case+'-bijdrage','#studyOffer49 h3')
    if case=='met':
        tap(p,'study49:choose:tactics:c0')
        expect(p.locator('#educationShare49')).to_have_value('50')
        tap(p,'study49:check:tactics:c0')
    proposal=p.locator('#studyOffer49').inner_text()
    tap(p,'study49:confirm:tactics:c0')
    box='#app' if case=='eerste' else '#sheet'
    expect(p.locator(box)).to_contain_text('Tactiek ·')
    expect(p.locator(box+' [data-act="studyTalk49:c0"]')).to_contain_text('Opleidingsafspraak bekijken')
    measure(p,box+' .coachDialogue',case+'-gesprek',box+' [data-act="studyTalk49:c0"]')
    return proposal

def verify(p,folder,case,proposal=None):
    expect(p.locator('.bar15')).to_contain_text('PSV')
    tap(p,'tab:Overzicht')
    data=export(p,folder/'signed.gz')
    student=data['education49']['people']['me']
    if case=='verlenging':
        assert not student['plans']
        plan=student['future']
        assert plan['start']==data['private21']['next']['start']==2
    else:
        courses=student['plans']
        if case=='met':
            assert courses[0]['key']=='social' and courses[0]['state']=='passed'
            assert len(courses)==2
            assert data['private21']['contract']['pay']==254
        else:
            assert len(courses)==1
        plan=courses[-1]
        assert plan['state']=='active' and plan['done']==0
        assert plan['selfPaid']==plan['clubPaid']==0
    assert plan['key']=='tactics' and plan['club']=='c0' and 0<plan['share']<=50
    if case in ('met','zonder') and plan['leave']:
        deputy=data['teams']['c0']['assistant40']
        assert deputy['name'] in proposal, (deputy['name'],proposal)
        print('De voorgestelde vervanger keert terug in de staf',deputy['name'],flush=True)
    signed=next(r for r in data['applications'] if r['state']=='Getekend')
    assert 'study49' not in signed and 'Opleiding bij dit contract' in signed['message']
    print(case,plan['key'],plan['start'],plan['until'],plan['share'],signed['message'],flush=True)

def start(p,folder):
    study(p,'eerste')
    expect(p.locator('#sheet[open]')).to_have_count(0)
    expect(p.locator('#app .coachDialogue')).to_contain_text('Tactiek ·')
    tap(p,'ct34:sign:c0')
    verify(p,folder,'eerste')

def extension(p,folder):
    tap(p,'tab:Menu')
    tap(p,'go15:Trainer:')
    tap(p,'go15:Trainer:Contract')
    tap(p,'ct34:invite:c0')
    tap(p,'ct34:bargain:c0')
    study(p,'verlenging')
    tap(p,'close')
    tap(p,'go15:Trainer:Contract')
    tap(p,'ct34:invite:c0')
    expect(p.locator('#sheet .coachDialogue')).to_contain_text('Tactiek ·')
    tap(p,'ct34:edit:c0')
    p.locator('#ct-pay').fill('140000')
    p.locator('#ct-years').select_option('1')
    tap(p,'ct34:propose:c0')
    expect(p.locator('#sheet .coachDialogue')).to_contain_text('Bespreek de opleiding opnieuw')
    expect(p.locator('#sheet [data-act="ct34:accept:c0"]')).to_have_count(0)
    expect(p.locator('#sheet [data-act="ct34:sign:c0"]')).to_have_count(0)
    expect(p.locator('#sheet [data-act="studyTalk49:c0"]')).to_contain_text('herstellen')
    measure(p,'#sheet .coachDialogue','herstellen','#sheet [data-act="studyTalk49:c0"]')
    tap(p,'studyTalk49:c0')
    tap(p,'study49:clear::c0')
    expect(p.locator('#sheet .coachDialogue')).not_to_contain_text('Tactiek ·')
    study(p,'verlenging')
    tap(p,'ct34:accept:c0')
    tap(p,'ct34:sign:c0')
    verify(p,folder,'verlenging')

def completed(p):
    tap(p,'tab:Trainer')
    tap(p,'go15:Trainer:Vacatures')
    need=p.locator('details').filter(has=p.locator('[data-act="ct34:apply:c23"]')).first
    need.locator('summary').first.tap()
    tap(p,'ct34:apply:c23')
    for subject in ['Tactiek','Talentontwikkeling','Leiderschap','Scouting']:
        expect(p.locator('#sheet .ctRow')).to_contain_text(subject)
    measure(p,'#sheet .coachDraft','alle-diplomas','#sheet .ctRow')
    tap(p,'close')
    tap(p,'ct34:open:c0')
    tap(p,'ct34:bargain:c0')
    expect(p.locator('#sheet .ctStatus')).to_contain_text('Concept')
    expect(p.locator('#sheet [data-act="studyTalk49:c0"]')).to_have_count(0)
    expect(p.locator('#sheet [data-act="ct34:edit:c0"]')).to_be_visible()
    print('Alle diploma’s op cv, geen lege opleidingslijst bij onderhandeling.',flush=True)

def dialogue(p,folder,case):
    tap(p,'tab:Trainer')
    tap(p,'go15:Trainer:Gesprekken')
    denied=p.locator('details').filter(has=p.locator('summary',has_text='Barcelona · Afgewezen')).first
    denied.locator('summary').first.tap()
    line=denied.locator('.ctSpeech p').last
    expect(line).to_be_visible()
    phrase='Je diploma Leiderschap telde mee' if case=='met' else 'geen diploma meegewogen'
    expect(line).to_contain_text(phrase)
    print(case,'afwijzing',line.inner_text(),flush=True)
    measure(p,'details[open]',case+'-afwijzing','details[open] .ctSpeech:last-of-type')
    tap(p,'go15:Trainer:Vacatures')
    need=p.locator('details').filter(has=p.locator('[data-act="ct34:apply:c23"]')).first
    need.locator('summary').first.tap()
    tap(p,'ct34:apply:c23')
    expect(p.locator('#sheet')).to_contain_text('Geen enkel diploma is verplicht')
    if case=='met':
        expect(p.locator('#sheet .ctRow')).to_contain_text('Diploma op je cv')
        expect(p.locator('#sheet .ctRow')).to_contain_text('Leiderschap')
    else:
        expect(p.locator('#sheet')).not_to_contain_text('Diploma op je cv')
    measure(p,'#sheet .coachDraft',case+'-solliciteren','#sheet .coachDraft')
    tap(p,'close')
    tap(p,'ct34:open:c0')
    expect(p.locator('#sheet .ctSpeech p').last).to_contain_text(phrase)
    tap(p,'ct34:bargain:c0')
    tap(p,'ct34:edit:c0')
    if case=='met':
        expect(p.locator('#sheet')).to_contain_text('Je diploma Leiderschap telt al mee')
    p.locator('#ct-pay').fill('254000')
    tap(p,'ct34:propose:c0')
    expected='Aanbod' if case=='met' else 'Tegenvoorstel'
    expect(p.locator('#sheet .ctStatus')).to_contain_text(expected)
    verdict=p.locator('#sheet .ctSpeech p').first
    expect(verdict).to_be_visible()
    expect(verdict).to_contain_text('Leiderschap gaf de doorslag' if case=='met' else 'geen diploma meegewogen')
    print(case,expected,verdict.inner_text(),flush=True)
    measure(p,'#sheet .coachDialogue',case+'-aanbod','#sheet .ctStatus')
    proposal=study(p,case)
    tap(p,'close')
    tap(p,'go15:Trainer:Vacatures')
    tap(p,'ct34:open:c0')
    expect(p.locator('#sheet .coachDialogue')).to_contain_text('Tactiek ·')
    tap(p,'ct34:pause:c0')
    expect(p.locator('#sheet [data-act="studyTalk49:c0"]')).to_have_count(0)
    tap(p,'ct34:resume:c0')
    tap(p,'ct34:accept:c0')
    tap(p,'close')
    assert p.reload().from_service_worker
    p.locator('.hero31 [data-act^="load:"]').first.tap()
    expect(p.locator('.bar15')).to_contain_text('Zonder club')
    tap(p,'tab:Trainer')
    tap(p,'go15:Trainer:Gesprekken')
    tap(p,'ct34:open:c0')
    expect(p.locator('#sheet .coachDialogue')).to_contain_text('Tactiek ·')
    tap(p,'ct34:sign:c0')
    verify(p,folder,case,proposal)

def main():
    with TemporaryDirectory(dir=DIST) as temp,sync_playwright() as pw:
        d=Path(temp);prepare(d)
        browser=pw.chromium.launch(executable_path=which('chromium'))
        try:
            for case in argv[1:] or ['alle','met','zonder','eerste','verlenging']:
                with install(browser,ZIP,touch=True) as p:
                    setup(p,d,case)
                    try:
                        if case=='eerste':start(p,d)
                        elif case=='verlenging':extension(p,d)
                        elif case=='alle':completed(p)
                        else:dialogue(p,d,case)
                    except Exception:
                        p.screenshot(path=DIST/'diploma285-stop.png')
                        raise
        finally:browser.close()

if __name__=='__main__':main()
