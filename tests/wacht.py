"""Wait for a test predicate without using eval under the site's CSP."""
from playwright.sync_api import TimeoutError


def wacht(page, predicate, *, arg=None, timeout=30000):
    # Only literal test expressions are inserted into the script. Arguments
    # travel as Playwright data, including numbers captured from the page.
    script = """([input, ms]) => new Promise((resolve, reject) => {
        let frame, done = false;
        const timer = setTimeout(() => {
            done = true;
            cancelAnimationFrame(frame);
            resolve(false);
        }, ms);
        async function poll() {
            try {
                const check = (""" + predicate + """);
                const ok = await (typeof check === 'function' ? check(input) : check);
                if (done) return;
                if (!ok) {
                    frame = requestAnimationFrame(poll);
                    return;
                }
                clearTimeout(timer);
                resolve(true);
            } catch (error) {
                clearTimeout(timer);
                reject(error);
            }
        }
        poll();
    })"""
    if not page.evaluate(script, [arg, timeout]):
        raise TimeoutError(f"Na {timeout} ms niet voldaan aan {predicate}")
