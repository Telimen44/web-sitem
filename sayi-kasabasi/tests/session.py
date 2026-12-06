"""Small device-independent endurance sample. Run from the game directory."""
import functools, threading, http.server, shutil, statistics
from playwright.sync_api import sync_playwright
from browser import Quiet, ROOT, ready
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT.parent))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={'width':1366,'height':768})
    page.goto(f'http://127.0.0.1:{server.server_port}/sayi-kasabasi/');ready(page)
    metrics=page.evaluate("""async()=>{const frames=[];let last=performance.now();await new Promise(r=>{function sample(now){frames.push(now-last);last=now;if(frames.length<120)requestAnimationFrame(sample);else r()}requestAnimationFrame(sample)});return {frames:frames.slice(1),bytes:performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0),load:performance.getEntriesByType('navigation')[0].loadEventEnd}}""")
    cdp=page.context.new_cdp_session(page);cdp.send("Performance.enable")
    def snapshot():
        cdp.send("HeapProfiler.collectGarbage")
        nums={r['name']:r['value'] for r in cdp.send("Performance.getMetrics")['metrics']}
        return (int(nums['JSHeapUsedSize']),int(nums['Nodes']))
    page.locator('#play').click();page.locator('#action:enabled').click()
    readings=[]
    for i in range(31):
        page.locator('#pause').click();page.locator('#tohome').click();page.locator('#play').click()
        if i in (0,10,20,30):readings.append(snapshot())
    print('1366x768 headless Chromium, local HTTP, 120 rAF callbacks. Median / p95 ms:',round(statistics.median(metrics['frames']),2),round(sorted(metrics['frames'])[int(.95*len(metrics['frames']))],2))
    print('Resource transfer bytes, window load milliseconds:',metrics['bytes'],round(metrics['load'],2))
    print('After 1, 11, 21, 31 garden entries: (JS heap bytes after GC, DOM nodes)',readings)
    assert readings[-1][1]<readings[0][1]+100
    assert readings[-1][0]<readings[0][0]+3000000
    browser.close()
server.shutdown()

