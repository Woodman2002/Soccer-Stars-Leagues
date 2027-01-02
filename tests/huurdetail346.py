"""Eerste aanraking op de huurbegroting na wijziging van opzegvergoeding of duels."""
from hashlib import sha256
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from mimetypes import guess_type
from shutil import which
from threading import Thread
from urllib.parse import unquote,urlsplit
from zipfile import ZipFile
from playwright.sync_api import sync_playwright,expect
from coach_upgrade import ZIP
from facilities import tap
from mobile import seed_next_draw


def trial(p):
    p.set_default_timeout(12000)
    p.emulate_media(reduced_motion='reduce')
    tap(p,'setup:career')
    p.locator('#sheet [data-act^="pickleague:"]').filter(has_text='Nederland').tap()
    p.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    tap(p,'pickteam:c0')
    seed_next_draw(p,23901)
    tap(p,'newcareer')
    tap(p,'ct34:sign:c0')
    expect(p.locator('.bar15')).to_contain_text('PSV',timeout=45000)
    if p.locator('[data-act="guideSkip"]:visible').count():
        tap(p,'guideSkip')
    tap(p,'tab:Transfers')
    tap(p,'dealview:loan')
    p.locator('#markettext').fill('Joey Visser')
    tap(p,'findmarket')
    offers=p.locator('.offer16[data-act^="bid:"]:visible')
    print('Kandidaten',offers.count(),flush=True)
    for i in range(offers.count()):
        offers.nth(i).tap()
        p.locator('[data-bid-step=loan]').tap()
        if p.locator('#buyoption option[value=must]').count(): break
        p.keyboard.press('Escape')
    else:
        raise AssertionError('Geen huur met verplichte koop')
    p.select_option('#loanshare','0')
    p.locator('#goal27').fill('0')
    p.evaluate("""()=>{
      for(const type of ['mousedown','change','blur','mouseup','click']){
        document.addEventListener(type,e=>{
          if(window.evidence) window.evidence.push([type,e.target.id||e.target.tagName,window.selectedPlan?.isConnected])
        },true)
      }
    }""")
    problems=[]
    for field in ('penalty42','games42'):
        if field=='penalty42':
            p.select_option('#buyoption','no')
            p.select_option('#right27','1')
            p.select_option('#cause42','injuries')
            value='2000'
        else:
            p.select_option('#buyoption','must')
            p.select_option('#trigger42','games')
            p.select_option('#security42','half')
            p.select_option('#split42','yes')
            value='4'
        entry=p.locator('#'+field)
        entry.tap()
        p.keyboard.press('Control+a')
        p.keyboard.insert_text(value)
        expect(entry).to_be_focused()
        assert entry.input_value().replace('.','')==value
        details=p.locator('#rentPlan42 details[data-plan-part="slotPlan"]').first
        if not details.count():details=p.locator('#rentPlan42 details').first
        print(field, 'overzicht',p.locator('#quote27').inner_text()[:100],p.locator('#rentPlan42 details').count(),flush=True)
        expect(details).to_be_attached()
        summary=details.locator('summary').first
        summary.scroll_into_view_if_needed()
        expect(entry).to_be_focused()
        assert not details.evaluate('e=>e.open')
        details.evaluate('e=>{window.evidence=[];window.selectedPlan=e}')
        summary.tap()
        opened=details.evaluate('e=>e.open')
        events=p.evaluate('()=>{const events=window.evidence;window.evidence=null;return events}')
        print(field,summary.inner_text()[:64],'eerste tik',opened,events,flush=True)
        assert any(e[0]=='change' and e[1]==field for e in events),events
        if not opened:
            problems.append(field)
            summary.tap()
            assert details.evaluate('e=>e.open')
            print(field,'tweede tik nodig',flush=True)
        summary.tap()
        assert not details.evaluate('e=>e.open')
    assert not problems,('Eerste echte tik verloren',problems)


def main():
    with ZIP.open('rb') as stream:
        print(sha256(stream.read()).hexdigest(),flush=True)
        with ZipFile(stream) as z, sync_playwright() as pw:
            class Handler(BaseHTTPRequestHandler):
                def log_message(self,*args):pass
                def do_GET(self):
                    name=unquote(urlsplit(self.path).path).lstrip('/') or 'index.html'
                    try:data=z.read(name)
                    except KeyError:self.send_error(404);return
                    self.send_response(200)
                    self.send_header('Content-Type',guess_type(name)[0] or 'application/octet-stream')
                    self.send_header('Content-Length',str(len(data)))
                    self.end_headers()
                    try:self.wfile.write(data)
                    except (ConnectionResetError,BrokenPipeError):pass
            server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
            Thread(target=server.serve_forever,daemon=True).start()
            browser=pw.chromium.launch(executable_path=which('chromium'))
            try:
                p=browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,service_workers='block')
                errors=[]
                p.on('pageerror',lambda e:errors.append(str(e)))
                p.goto('http://127.0.0.1:%s/'%server.server_port)
                trial(p)
                assert not errors,errors
            finally:
                browser.close()
                server.shutdown()
                server.server_close()


if __name__=='__main__':main()
