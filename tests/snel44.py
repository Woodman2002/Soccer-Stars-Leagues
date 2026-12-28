"""Drag followed by an immediate touch, with no grace period or retries."""
from sys import argv
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
from wacht import wacht
from mobile import act,seed_next_draw,Touch,center
from coach_upgrade import install,ZIP
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'))
 with install(b,Path(argv[1]) if len(argv)>1 else ZIP,touch=True) as page:
    act(page, "setup:career")
    page.locator('#sheet [data-act^="pickleague:"]').filter(has_text="Nederland").tap()
    page.locator('#sheet [data-act^="pickdivision:"]').first.tap()
    act(page, "pickteam:c0")
    seed_next_draw(page,123)
    act(page, "newcareer")
    act(page, "ct34:sign:c0")
    expect(page.locator(".bar15")).to_contain_text("PSV")
    act(page,'tab:Menu')
    act(page,'go15:Tactiek:')
    board=page.locator('#formation')
    slots=board.locator('[data-slot]')
    undo=page.locator('#editTools17 [data-edit17=undo]')
    touch=Touch(page)
    state=lambda: slots.evaluate_all("ns=>ns.map(n=>[n.style.left,n.style.top])")
    page.evaluate("""()=>{window.trace=[];
        window.cancel44=[];
        document.addEventListener('pointercancel',() => cancel44.push(
          Array.from(document.querySelectorAll('#formation [data-slot]'),n=>[n.style.left,n.style.top])));
        for(const e of ['pointerup','pointercancel','click','touchend'])document.addEventListener(e,v=>trace.push([v.type,v.target.dataset?.edit17||v.target.dataset?.slot,v.timeStamp]),true)}""")
    # CDP can return before the browser delivers the cancel. Inspect the
    # position at the event itself, after bubbling from the board.
    cancelled=0
    def check_cancel(expected):
        global cancelled
        cancelled+=1
        wacht(page, 'n=>cancel44.length>=n',arg=cancelled,timeout=2000)
        assert page.evaluate('n=>cancel44[n-1]',cancelled)==expected
    for width,height in [(320,568),(360,800),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        board.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        page.wait_for_timeout(300)
        original=state()
        assert len(original)==5
        for n in range(12):
            first=center(slots.first)
            end=(first[0],first[1]-26)
            touch.drag(first,end,'Cancel')
            check_cancel(original)
            assert state()==original
            touch.drag(first,end)
            assert state()!=original
            undo.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
            pos=center(undo)
            assert undo.evaluate("b=>{let r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}")
            touch.send("Start",pos)
            touch.send("End")
            page.wait_for_timeout(80)
            assert state()==original and undo.is_disabled(),(width,n,page.evaluate('trace.slice(-9)'))
            touch.send("Start",pos)
            touch.send("End")
            assert state()==original
            board.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            if n==5:
                another=page.context.new_page()
                page.bring_to_front()
                another.close()
        # With two entries a duplicate synthesized click would pop both.
        def pan():
            board.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            first=center(slots.first)
            touch.drag(first,(first[0],first[1]-22))
        pan()
        one=state()
        pan()
        two=state()
        assert len({str(x) for x in [one,two,original]})==3
        undo.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        pos=center(undo)
        touch.send('Start',pos)
        touch.send('Cancel')
        check_cancel(two)
        assert state()==two
        touch.send('Start',pos)
        touch.send('End')
        page.wait_for_timeout(100)
        assert state()==one
        undo.press('Enter')
        assert state()==original
        print(width,'Annulering op knop, twee stappen, één aanraking en toetsenbord',flush=True)
        print(width,'12× annuleren, slepen, direct ongedaan en tweede tik, tabwissel',flush=True)
 b.close()
