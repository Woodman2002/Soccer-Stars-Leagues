"""Bedien de inventaris van bediening346.py in tijdelijke offline carrières.

Bewijs van een echte browsergebeurtenis en de eerste reactie. De proeven per
onderwerp controleren vervolgstappen, kosten en opslag. De normale tabwissels
staan in tabparen346.py. Acties die na een eerdere verandering niet meer
aanwezig zijn krijgen een nieuwe proef vanaf de originele import.
"""
import argparse
from collections import Counter
import json
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright, expect
from coach_upgrade import install, ZIP
from owner_office import fixtures, import_fixture


def inventory(source, width):
    result = {}
    for line in source.read_text().splitlines():
        record = json.loads(line)
        if record['width'] != width:
            continue
        page = record['page']
        # Mijn club en de gedeelde volglijst hebben geen gewone tabbalk.
        prefix = 'go15:' + page.split(':')[1] + ':'
        special = page in ('go15:Eigendom:Mijn club', 'go15:Scout:Shortlist')
        keys = {}
        for element in record['controls']:
            tag, key = element['tag'], element['act']
            if element.get('disabled') or (not special and key.startswith(prefix)):
                continue
            keys[tag, key] = None
        result[page] = list(keys)
    assert len(result) == 114, (width, len(result))
    return result


# Vergelijk met de sleutel uit HIT_TEST in bediening346. Meet op het element
# zelf in de capturefase, ook als het spel de inhoud meteen opnieuw tekent.
LOCATE = """(root,[tag,key,index]) => [...root.querySelectorAll(tag)].filter(e =>
    e.getClientRects().length && e.offsetWidth && e.offsetHeight &&
    !e.closest('details:not([open]) > :not(summary)') &&
    !e.matches(':disabled,[aria-disabled=true]') &&
    (e.dataset.act || e.id || e.getAttribute('aria-label') ||
     e.innerText.trim().slice(0,55)) === key)[index]"""
OBSERVE = """e => {
    e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
    window.__controlEvent = false;
    for (const type of ['click','change','input','keydown']) {
        e.addEventListener(type, ev => {
            if (ev.isTrusted) window.__controlEvent = ev.type;
        }, {capture:true,once:true});
    }
    return [e.type,e.value];
}"""
STATE = """() => {
    const modal = document.querySelector('dialog[open]');
    const page = document.querySelector('.pages15');
    const root = modal || page || document.querySelector('#app');
    const markup = root?.innerHTML || '';
    let h = 0;
    for (let i=0; i<markup.length; i++) h = (Math.imul(31,h)+markup.charCodeAt(i))|0;
    return {
        view:[document.querySelector('#app')?.dataset.hub,page?.dataset.page,!!modal],
        text:document.querySelector('#toast')?.innerText,
        controls:[h,...[...root.querySelectorAll('input,textarea,select')].map(e=>[e.value,e.checked])],
        width:modal?.scrollWidth>modal?.clientWidth+2 || document.documentElement.scrollWidth>innerWidth+2,
        event:window.__controlEvent
    };
}"""


def close(p):
    for _ in range(5):
        if not p.locator('dialog[open]').count():
            return
        p.keyboard.press('Escape')


def move(p, route):
    close(p)
    if p.locator('#app .zoom345:visible').count():
        p.locator('#zoom345').tap()
    office = p.locator('.bar15 [data-act="go15:Eigendom:Mijn club"]:visible')
    if office.count():
        office.first.tap()
    if not p.locator('.hub15 .tile15:visible').count():
        p.locator('[data-act="tab:Menu"]:visible').first.tap()
        # De proef maakt wegwerpconcepten. Bevestig alleen deze specifieke
        # vraag bij het verlaten van de editor, nooit een aanbod of betaling.
        discard = p.locator('#yes22:visible').filter(has_text='Wijzigingen weggooien')
        if discard.count():
            discard.tap()
    hub = route.split(':')[1]
    p.locator(f'.hub15 [data-act="go15:{hub}:"]').first.tap()
    if route not in ('go15:Eigendom:Mijn club', 'go15:Inbox:Post'):
        if hub == 'Eigendom':
            p.locator('[data-act="go15:Eigendom:Belangen"]:visible').first.tap()
        p.locator(f'.rail15 [data-act="{route}"]').first.tap()
    expect(p.locator('.pages15')).to_be_visible(timeout=25000)
    actual = ':'.join(p.evaluate(STATE)['view'][:2])
    assert actual == route[5:].replace('Scout:Shortlist','Transfers:Shortlist'), (route, actual)


def priority(item):
    tag, key = item
    if key in ('advance','nextday','zoom345','invite:no'):
        return 3
    if tag in ('input','select'):
        return 2
    if tag == 'summary' or key.startswith(('bid:','watch:','desk22:open:','coach22:compare:')):
        return 0
    return 1


def trial(p, route, tag, key, notices, index=0):
    el = p.locator('.pages15').evaluate_handle(LOCATE,[tag,key,index]).as_element()
    if not el:
        return None
    kind, value = el.evaluate(OBSERVE)
    before = p.evaluate(STATE)
    single = False
    notices.clear()
    if tag == 'input' and kind not in ('checkbox','radio'):
        if kind == 'range':
            el.press('ArrowRight')
        else:
            el.fill('5' if key == 'ownQty21' else '1000' if kind == 'number' or key.startswith('own') else 'PSV')
            el.press('Tab')
    elif tag == 'select':
        single = not el.evaluate('e=>[...e.options].some(o=>!o.disabled&&!o.selected)')
        if single:
            el.tap()
            p.keyboard.press('Escape')
        else:
            down = el.evaluate('e=>[...e.options].some(o=>!o.disabled&&o.index>e.selectedIndex)')
            el.press('ArrowDown' if down else 'ArrowUp')
    else:
        el.tap()
    if p.locator('body[aria-busy=true]').count():
        expect(p.locator('body')).not_to_have_attribute('aria-busy','true',timeout=120000)
    p.wait_for_timeout(65)
    after = p.evaluate(STATE)
    event = after['event']
    if not event:
        return None
    changed = any(before[k] != after[k] for k in ('view','text','controls'))
    result = 'één keuze' if single else notices[-1] if notices else 'bediend' if changed else 'controle'
    if after['width']:
        result = 'breedte'
    if after['view'][2]:
        close(p)
    elif tag == 'summary' and el.is_visible():
        el.tap()
    elif tag == 'select' and el.is_visible() and not single:
        el.select_option(value=value)
    elif tag == 'input' and el.is_visible() and kind not in ('checkbox','radio','range'):
        el.fill(value)
        el.press('Tab')
    return [route,tag,key,result,event,after['view']]


def run(args):
    groups = inventory(args.folder/'bereik.jsonl', args.width)
    # Houd toetsen uit verschillende delen van de inventaris onafhankelijk.
    partitions = [[] for _ in range(args.parts)]
    for route in sorted(groups,key=lambda k:-len(groups[k])):
        min(partitions,key=len).extend((route,*item) for item in sorted(groups[route],key=priority))
    # Een datumwijziging kan de inhoud van vrijwel alle pagina's veranderen.
    pending = sorted(partitions[args.part-1],key=lambda item:item[0].startswith('go15:Kalender:'))
    assert pending
    counts = Counter()
    path = args.folder/f'tikken-{args.width}-{args.part}-{args.parts}.jsonl'
    with TemporaryDirectory() as tmp, sync_playwright() as pw, path.open('w') as log:
        folder = Path(tmp)
        fixtures(ZIP,folder)
        browser = pw.chromium.launch(executable_path=which('chromium'))
        try:
            for attempt in range(3):
                if not pending:
                    break
                print('Ronde',attempt+1,len(pending),'acties',flush=True)
                batches = {}
                for item in pending:
                    bucket = 'alles' if not attempt else item[0] if attempt == 1 else item
                    batches.setdefault(bucket,[]).append(item)
                pending = []
                for batch in batches.values():
                    with install(browser,ZIP,touch=True) as page:
                        page.emulate_media(reduced_motion='reduce')
                        import_fixture(page,folder,'office',args.width)
                        expect(page.locator('#toast')).to_be_hidden(timeout=12000)
                        page.set_default_timeout(6500)
                        notices = []
                        page.on('download',lambda _:notices.append('bestand'))
                        page.on('dialog',lambda a:(notices.append('dialoog'),a.dismiss()))
                        current = None
                        for index,(route,tag,key) in enumerate(batch):
                            result = None
                            try:
                                if route != current:
                                    move(page,route)
                                    current = route
                                result = trial(page,route,tag,key,notices)
                            except Exception as error:
                                print(route,key,str(error)[:135],flush=True)
                                # A changed role, plan or blocking decision can
                                # invalidate every remaining target in this
                                # career. Retry them in fresh imports instead.
                                if current != route:
                                    pending.extend(batch[index:])
                                    break
                            if result is None:
                                current = None
                                pending.append((route,tag,key))
                            else:
                                counts[result[3]] += 1
                                print(json.dumps(result,ensure_ascii=False),file=log,flush=True)
                                if result[-1][:2] != route.split(':')[1:]:
                                    current = None
        finally:
            browser.close()
    print('Uitkomsten',dict(counts),'ontbreekt',pending,flush=True)
    assert not pending and not counts['breedte']


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path,help='Map met bereik.jsonl van bediening346.py')
    parser.add_argument('--width',type=int,default=320)
    parser.add_argument('--part',type=int,default=1)
    parser.add_argument('--parts',type=int,default=1)
    args = parser.parse_args()
    assert 1 <= args.part <= args.parts
    run(args)
