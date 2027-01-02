"""03-11 · zelfstandig geïnstalleerde Pages-export op localhost, zonder netwerk."""
from tempfile import TemporaryDirectory
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from app38 import app,serve,profile,ready,ZIP
from lijn49 import play

def check(pw,mode,width,height):
    with TemporaryDirectory() as root:
        folder=Path(root)
        with ZipFile(ZIP) as z:z.extractall(folder/'site'/'ssl')
        with serve(folder/'site') as origin, profile(pw,folder,touch=True) as (ctx,p,session):
            url=origin+'ssl/'
            p.goto(url)
            ready(p)
            session.send('PWA.install',{'manifestId':url,'installUrlOrBundleUrl':url})
            session.send('PWA.changeAppUserSettings',{'manifestId':url,'displayMode':'standalone'})
            ctx.set_offline(True)
            win=app(ctx,session,url)
            ctx.new_cdp_session(win).send('Emulation.setTouchEmulationEnabled',{'enabled':True,'maxTouchPoints':2})
            result=play(win,width,height,mode,True)
            assert win.evaluate("matchMedia('(display-mode:standalone)').matches")
            return result
if __name__=='__main__':
    with sync_playwright() as pw:
        for w,h in [(320,568),(844,390)]:
            touch=check(pw,'touch',w,h)
            mouse=check(pw,'mouse',w,h)
            assert all(abs(a-b)<.005 for a,b in zip(touch,mouse)),(touch,mouse)
