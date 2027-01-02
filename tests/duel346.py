"""Echte aanraakbediening en wedstrijdregistratie op de offline Pages-ZIP."""
from argparse import ArgumentParser
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect
from coach_upgrade import ZIP, install
from mobile import act, begin_match, expect_fit, match_record, monitor_audio, pitch, seed_next_draw, Touch
from scorebord49 import geometry, stable


def capture(p, folder, name):
    if folder:
        folder.mkdir(exist_ok=True, parents=True)
        p.screenshot(path=folder/(name+'.png'))


def bounds(p, title):
    geometry(p, title)
    field = pitch(p)
    # Met de werkelijke projectie controleren. Buiten de witte lijnen
    # liggen de twee netten, niet de volledige achterzijde van het veld.
    rects = [[field(x, y), field(x+w, y+h)] for x, y, w, h in (
        (0, 0, 840, 480), (-62, 154, 62, 172), (840, 154, 62, 172))]
    collisions = p.evaluate("""rects=>{
      const errors=[];
      for(const node of document.querySelectorAll('#arena22 :is(.top22,button,.matchmeta)')){
        const box=node.getBoundingClientRect();
        if(!box.width||!box.height)continue;
        for(const [[a,b],[c,d]] of rects){
          const x=Math.min(box.right,Math.max(a,c))-Math.max(box.left,Math.min(a,c));
          const y=Math.min(box.bottom,Math.max(b,d))-Math.max(box.top,Math.min(b,d));
          if(x>1&&y>1)errors.push([node.id||node.dataset.act||node.className,x,y]);
        }
      }
      return errors;
    }""", rects)
    assert not collisions, (title, p.viewport_size, collisions)


def practice(p, folder):
    act(p, 'setup:training')
    for field, query, club in [('homeclub', 'Roda JC', 'c23'), ('awayclub', 'ADO Den Haag', 'c16')]:
        box = p.locator('.picker[data-field="'+field+'"]')
        box.locator('[data-act=pickroot]').tap()
        box.locator('.findTeam49').fill(query)
        act(p, 'pickteam:'+club)
    p.select_option('#length', '6')
    seed_next_draw(p, 123)
    act(p, 'newfree')
    act(p, 'scenario:direct')
    stable(p)
    expect(p.locator('.top22 img.crest')).to_have_count(2)
    palette = p.evaluate("""()=>['home-shirt','home-accent','away-shirt','away-accent'].map(k=>
      document.body.style.getPropertyValue('--'+k+'346'))""")
    assert palette == ['#faca13', '#11151b', '#109160', '#faca13'], palette
    act(p, 'pause')
    original = match_record(p, key='match/training')
    act(p, 'close')
    touch = Touch(p)
    for width, height in ((320, 568), (412, 915), (568, 320), (844, 390), (1024, 768)):
        p.set_viewport_size(dict(width=width, height=height))
        bounds(p, 'Oefening')
        xy = pitch(p)
        touch.send('Start', xy(475, 248))
        touch.send('Move', xy(295, 248))
        expect(p.locator('#pvalue')).to_have_text('100%')
        bounds(p, 'Richten')
        capture(p, folder, 'duel-'+str(width))
        touch.send('Cancel')
        expect(p.locator('#pvalue')).to_have_text('–')
    act(p, 'pause')
    after = match_record(p, key='match/training')
    for key in ('board', 'score', 'on', 'subs', 'turn', 'phase'):
        assert after[key] == original[key], (key, after[key])
    print('Vijf schermmaten, clubkleuren, veld en netten vrij, mikken en annuleren zonder positieverschil.')


def live(p, folder):
    # Dezelfde directe schietoefening als in tests/mobile.py, nu zonder
    # vooraf gewisselde spelers. Een formatie mag geen wissel verbruiken.
    monitor_audio(p)
    begin_match(p, 'local')
    act(p, 'pause')
    act(p, 'exitlive')
    expect(p.locator('.landing31')).to_be_visible()
    original = match_record(p, 'direct')
    act(p, 'resumefree')
    expect(p.locator('#turn')).to_have_text('Thuis aan zet')
    bounds(p, 'Voor schot')
    xy = pitch(p)
    Touch(p).drag(xy(475, 248), xy(295, 248))
    banner = p.locator('#goalbanner')
    expect(banner).to_be_visible(timeout=5000)
    expect(banner).to_have_attribute('data-side', '0')
    expect(p.locator('#score')).to_have_text('1 – 0')
    expect(p.locator('#goalscorer23')).to_contain_text('Groot')
    capture(p, folder, 'doelpunt')
    act(p, 'goalShape17')
    p.locator('#options21 [data-layout="Breed"]').tap()
    expect(p.locator('#next17')).to_have_text('Breed')
    p.locator('#commit21').tap()
    expect(banner).not_to_be_visible(timeout=6000)
    act(p, 'pause')
    after = match_record(p)
    assert after['on'] == original['on'] and after['subs'] == [0, 0]
    assert after['active21'][1]['name'] == 'Breed'
    act(p, 'close')
    expect(p.locator('#turn')).to_have_text('Rust', timeout=17000)
    bounds(p, 'Rust')
    capture(p, folder, 'rust')
    act(p, 'lineups')
    act(p, 'team:0')
    p.locator('[data-source21="halfForm"] [data-layout="Ruit"]').tap()
    p.locator('[data-active21="3"]').tap()
    p.locator('[data-replace21="7"]').tap()
    expect(p.locator('#halfHint')).to_contain_text('Controleer de wissel')
    capture(p, folder, 'rustwissel')
    p.locator('#setFive').tap()
    act(p, 'second')
    expect(p.locator('#clock')).to_contain_text('H2')
    act(p, 'pause')
    act(p, 'exitlive')
    expect(p.locator('.landing31')).to_be_visible()
    saved = match_record(p)
    assert saved['on'][0][3] == 7 and saved['active21'][0]['name'] == 'Ruit'
    assert saved['subs'] == [1, 0] and saved['half'] == 2
    sounds = set(p.evaluate('window.samples.played'))
    assert {'shot', 'ball', 'whistle'} <= sounds, sounds
    assert sounds & {'bed', 'tribune', 'fullBed', 'smallBed'}, sounds
    assert sounds & {'goal', 'thuis', 'roar', 'uitbarsting', 'stadiongoal', 'localGoal'}, sounds
    assert p.reload().from_service_worker
    act(p, 'resumefree')
    expect(p.locator('#clock')).to_contain_text('H2')
    act(p, 'pause')
    now = match_record(p)
    for key in ('board', 'score', 'on', 'subs', 'turn', 'active21', 'half'):
        assert now[key] == saved[key], (key, now[key])
    p.set_viewport_size(dict(width=320, height=568))
    p.locator('#sheet [data-act="matchstats"]').tap()
    for tab in ('Overzicht', 'Schoten', 'Zones', 'Spelers', 'Verloop', 'Analyse'):
        p.locator('#sheet .tabs23 [data-v="'+tab+'"]').tap()
        expect(p.locator('#sheet .tabs23 .on23')).to_have_text(tab)
        fit = expect_fit(p, tab)
        assert not fit['grammar'] and not fit['clipped'] and not fit['under24'], fit
        capture(p, folder, 'rapport-'+tab)
    print('Touchgoal, publiek, aftrapformatie zonder wissel, rustwissel, offline hervatten en verslag gecontroleerd.')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path, default=ZIP)
    parser.add_argument('--shots', type=Path)
    opt = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which('chromium'))
        for test in (practice, live):
            with install(browser, opt.archive, touch=True) as page:
                page.set_default_timeout(12000)
                test(page, opt.shots)
        browser.close()


if __name__ == '__main__':
    main()
