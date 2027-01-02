"""Reopen a real 2.46.1, 2.47 or 2.48 competition, with an earlier film and a live match.

python3 tests/oud_duel.py path/to/Soccer-Stars-Leagues-2.46.1-Pages.zip [new-pages.zip]
"""
from argparse import ArgumentParser
from contextlib import contextmanager
from functools import partial
from hashlib import sha256
from http.server import ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import tempfile
from threading import Thread
from time import monotonic
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from browser import Handler, ZIP, VERSION
from mobile import Touch, act, pitch, seed_next_draw

OLD_SHA = "63be6f1f3d55f5e85dd9a0905a82b4320801af27728e0873213401a2ebd973f6"
ZIP_247 = "c913695b06acad60ca40b1d3657cadbf774088eafe429f907a61742906a61cfa"
ZIP_248 = "e9fcf68304bfeded207a97adbd822e9fe3ca0fa96ac6fa0d766d10559562cca1"
RELEASES = {OLD_SHA: "2.46.1", ZIP_247: "2.47", ZIP_248: "2.48"}
SEED = 246147


@contextmanager
def installation(browser, directory, source, tag):
    """Use a fresh host and profile. No patched bundles, routes or saved records."""
    site = directory / tag
    digest = sha256(source.read_bytes()).hexdigest()
    if tag == 'oud':
        assert digest in RELEASES, "Gebruik de gecontroleerde ZIP van 2.46.1, 2.47 of 2.48"
    print(tag, source.name, digest, flush=True)
    with ZipFile(source) as archive:
        archive.extractall(site)
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=site)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        page = browser.new_page(locale='nl-NL', has_touch=True, is_mobile=True,
                                viewport={'width': 390, 'height': 850})
        page.set_default_timeout(15000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            label = RELEASES[digest] if tag == 'oud' else VERSION
            expect(page.locator('.bottomnote')).to_contain_text(label)
            expect(page.locator('#offline')).to_contain_text('Gereed voor offline spelen', timeout=90000)
            page.context.set_offline(True)
            yield page
            assert not errors, errors
        finally:
            page.close()
            server.shutdown()
            thread.join()


def export(page, target):
    act(page, "rulesworld")
    with page.expect_download() as save:
        act(page, "exportworld")
    save.value.save_as(target)
    result = json.loads(target.read_bytes())
    assert result['format'] == 'ssl-backup-1'
    w = result['w']
    assert w['custom'] and w['seed'] == SEED and w['perHalf'] == 6 and w['exact']
    assert len(w['teams']) == 4
    act(page, "close")
    return result


def import_saved(page, path):
    with page.expect_file_chooser() as picker:
        act(page, 'import')
    picker.value.set_files(path)
    expect(page.locator('#saves summary')).to_contain_text('1 carrière')
    # A full reload prevents this check from using the in-memory import.
    assert page.reload().from_service_worker
    page.locator('.hero31 [data-act^="load:"]').tap()
    expect(page.locator('.bar15')).to_contain_text('Eigen competitie')


def played(data):
    return {f['id']: f for f in data['w']['fixtures'] if f.get('sc')}


def packed_reports(page, data):
    """Check that the imported third-party report took the new storage path."""
    world = data['w']
    expected = {f['id']: f['packed23'] for f in world['fixtures'] if f.get('packed23')}
    assert expected and 'reportDays' not in world
    actual = page.evaluate("""async id => {
      const db = await new Promise((ok,no)=>{
        const open = indexedDB.open('soccer-stars-leagues-v1');
        open.onsuccess = () => ok(open.result);
        open.onerror = () => no(open.error);
      });
      const read = key => new Promise((ok,no)=>{
        const req = db.transaction('records','readonly').objectStore('records').get(key);
        req.onsuccess = () => ok(req.result);
        req.onerror = () => no(req.error);
      });
      try {
        const [core,meta] = await Promise.all([read(id),read('meta/'+id)]);
        const result = {};
        if (core.reportDays !== Object.keys(meta.reports).length) throw Error('Onjuist aantal dagen');
        for (const [day,entry] of Object.entries(meta.reports)) {
          const block = await read([id,+day]);
          if (block.size !== entry.size) throw Error('Verkeerde grootte');
          const stream = block.stream().pipeThrough(new DecompressionStream('gzip'));
          const payload = await new Response(stream).json();
          for (const [fid,text] of payload) {
            const f=core.fixtures.find(x=>x.id===fid);
            if (f.day !== +day || f.packed23 !== null || Object.hasOwn(result,fid))
              throw Error('Dagverslag niet afzonderlijk opgeslagen');
            result[fid] = text;
          }
        }
        return result;
      } finally { db.close(); }
    }""", world['id'])
    assert actual == expected
    return len(actual)


def film(page, fixture):
    """Reconstruct every shot via the actual replay control and scrub to its end."""
    tape = fixture['film21']
    assert tape and fixture['stats'] and fixture['expected'] and fixture['analysis21']['actions']
    expect(page.locator('.fixture-pair strong')).to_have_text(' – '.join(map(str, fixture['sc'])))
    button = page.locator('#sheet .a21-film')
    expect(button).to_contain_text('Wedstrijd terugkijken')
    button.tap()
    expect(page.locator('#history20 option')).to_have_count(len(tape))
    # A corrupted physical digest produces the unavailable-replay dialog.
    trace = page.evaluate("""() => {
      const byId = id => document.getElementById(id);
      const n = byId('history20').options.length;
      return Array.from({length:n}, (_,i) => {
        const select = byId('history20');
        select.value=String(i);
        select.dispatchEvent(new Event('change'));
        const range=byId('replaystep');
        if (!range) throw Error('Onleesbare herhaling '+i);
        range.value=range.max;
        range.dispatchEvent(new Event('input'));
        const c=byId('replayboard');
        if (!c.width || !c.height || !+range.value || byId('history20').value!==String(i))
          throw Error('Geen eindbeeld '+i);
        return [document.querySelector('.reviewline b').textContent,
                byId('replaytime').textContent, +range.max];
      });
    }""")
    assert [row[0] for row in trace] == [header['player'] for header, board in tape]
    page.get_by_text('‹ Terug naar verslag', exact=True).tap()
    act(page, 'close')
    return trace


def archive(page, fixtures, from_month=False):
    act(page, 'tab:Kalender')
    if from_month:
        expect(page.locator('[data-act="go15:Kalender:Maand"]')).to_have_attribute('aria-pressed','true')
        act(page, 'go15:Kalender:Agenda')
        expect(page.locator('[data-act="go15:Kalender:Agenda"]')).to_have_attribute('aria-pressed','true')
    act(page, 'agenda:past')
    traces = {}
    for fid, fixture in fixtures.items():
        act(page, f'report:{fid}')
        traces[fid] = film(page, fixture)
    act(page, 'tab:Overzicht')
    return traces


def save_live(page, path):
    act(page, 'pause')
    act(page, 'exitlive')
    result = export(page, path)
    assert result['match']['worldId'] == result['w']['id']
    return result


def shoot(page, saved):
    """Use the last saved screen positions, without touching the runtime state."""
    m = saved['match']['m']
    assert m['phase'] == 'aim' and m['turn'] in saved['match']['controls']
    players = [b for b in m['board'] if b['side'] == m['turn'] and not b.get('off21')]
    p = min(players, key=lambda b: (b['x']-420)**2+(b['y']-240)**2)
    act(page, 'cplay')
    expect(page.locator('body')).to_have_attribute('data-possession', 'human', timeout=25000)
    expect(page.locator('#board')).to_be_visible()
    xy = pitch(page)
    x, y = p['x'], p['y']
    Touch(page).drag(xy(x, y), xy(x+(-105 if x < 420 else 105), y+12))
    expect(page.locator('body')).to_have_attribute('data-possession', 'neutral')
    expect(page.locator('body')).to_have_attribute('data-possession', 'human', timeout=25000)


def original(page, directory):
    # Only the two team draws and the world seed are supplied. No outcomes.
    page.evaluate("""() => {
      let left=2;
      crypto.getRandomValues = values => {
        if (!--left) delete crypto.getRandomValues;
        values[0]=0;
        return values;
      }
    }""")
    act(page, "setup:custom")
    seed_next_draw(page, SEED)
    act(page, "newcustom")
    act(page, "rulesworld")
    page.select_option("#careerlength", "6")
    page.select_option("#exact", "exact")
    act(page, "setworld")
    act(page, "advance")
    act(page, "csim")
    expect(page.locator('#sheet')).to_contain_text('Wedstrijduitslag', timeout=60000)
    act(page, "close")
    act(page, "advance")
    act(page, "cplay")
    expect(page.locator('body')).to_have_attribute('data-possession', 'human', timeout=25000)
    ready = save_live(page, directory / 'before.json')
    shoot(page, ready)
    data = save_live(page, directory / 'old.json')
    m = data['match']['m']
    assert m['clock']['regular'] == 60*120
    assert m['clock']['elapsed'] > 0 and m['shots20'] and m['stats']
    assert any(s['turn'] in data['match']['controls'] for s in m['shots20'])
    before = played(data)
    own = {k:f for k,f in before.items() if data['w']['club'] in (f['h'], f['a'])}
    assert len(own)==1 and data['match']['fid'] not in before
    trace = archive(page, own)
    print("Oud", SEED, "gespeeld", len(before), "films", {k:len(v) for k,v in trace.items()},
          "lopend", data['match']['fid'], "zetten", len(m['shots20']), flush=True)
    return data, trace


def comparison(prior, after):
    assert prior['w']['id'] != after['w']['id']
    assert prior['w']['fixtures'] == after['w']['fixtures']
    assert prior['w']['club'] == after['w']['club'] and prior['w']['day'] == after['w']['day']
    if prior.get('match'):
        assert after['match'] == {**prior['match'], 'worldId':after['w']['id']}
    else:
        assert not after.get('match')


def test(browser, directory, old, new):
    start = monotonic()
    stable = directory / new.name
    shutil.copyfile(new, stable)
    with installation(browser, directory, old, 'oud') as page:
        data, initial = original(page, directory)

    with installation(browser, directory, stable, 'nieuw') as page:
        import_saved(page, directory / 'old.json')
        imported = export(page, directory / 'imported.json')
        comparison(data, imported)
        earlier_reports = packed_reports(page, imported)
        prior = played(data)
        assert archive(page, {k:prior[k] for k in initial}) == initial
        shoot(page, imported)
        page.locator('[data-act=second]').tap(timeout=90000)
        page.locator('[data-act=finish]').tap(timeout=90000)
        expect(page.locator('#sheet')).to_contain_text('Wedstrijduitslag', timeout=60000)
        act(page, 'close')
        done = export(page, directory / 'done.json')
        assert not done.get('match')
        fid = data['match']['fid']
        closed = played(done)
        assert len(closed) == len(prior)+1 and all(closed[k]==f for k,f in prior.items())
        current = closed[fid]
        assert current['human22'] == data['w']['club']
        assert [x['half'] for x in current['periods']] == [1, 2]
        assert current['periods'][-1]['stats'] == current['stats']
        old_shots = data['match']['m']['shots20']
        added = current['film21'][len(old_shots):]
        assert added and added[0][0]['turn'] in data['match']['controls']
        for shot, (header, _) in zip(old_shots, current['film21']):
            assert shot['digest23'] == header['digest23'] and shot['number'] == header['number']
        films = {k:closed[k] for k in [*initial, fid]}
        trace = archive(page, films)
        assert all(trace[k]==v for k,v in initial.items())

    with installation(browser, directory, stable, 'herimport') as page:
        import_saved(page, directory / 'done.json')
        again = export(page, directory / 'again.json')
        comparison(done, again)
        assert packed_reports(page, again) == earlier_reports
        assert archive(page, {k:played(again)[k] for k in films}) == trace
    print(json.dumps(dict(seed=SEED,secondsPerHalf=30,clubs=len(data['w']['teams']),
          played=len(closed),previous=len(prior),films={k:len(v) for k,v in trace.items()},
          packedReports=earlier_reports,resumed=fid,elapsedSeconds=round(monotonic()-start,1)), ensure_ascii=False), flush=True)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('previous',type=Path)
    parser.add_argument('current',type=Path,nargs='?',default=ZIP)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        try:
            test(browser, Path(temp), args.previous, args.current)
        finally:
            browser.close()
