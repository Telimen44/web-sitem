"""Exercise real controls. python tests/browser.py [--capture] [--url https://…/sayi-kasabasi/]"""
import argparse, functools, http.server, os, shutil, subprocess, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def ready(page):
    page.locator('body[data-ready="true"]').wait_for()
    page.evaluate("document.fonts.ready")
def key(page, name):
    return page.locator("#"+name)
def obj(page, action, index=None):
    loc='[data-do="'+action+'"]'
    if index is not None: loc+='[data-id="'+str(index)+'"]'
    return page.locator(loc)
def profiles(page):
    return page.evaluate("""async () => {const db=await new Promise(r=>{const q=indexedDB.open('sayi-kasabasi',1);q.onsuccess=()=>r(q.result)});return await new Promise(r=>{const q=db.transaction('profiles').objectStore('profiles').getAll();q.onsuccess=()=>{r(q.result);db.close()}})}""")
def wait_for_save(page,fn):
    for _ in range(40):
        if fn(profiles(page)): return
        page.wait_for_timeout(50)
    raise AssertionError("Durable profile did not match expected state")
def run(page, url, capture=False):
    faults=[];bad=[]
    page.on("pageerror",lambda err:faults.append(str(err)))
    page.on("response",lambda res:bad.append((res.status,res.url)) if res.status>=400 else None)
    page.goto(url);ready(page)
    assert page.title().startswith("Sayı Kasabası")
    if capture:page.screenshot(path=str(ROOT/'review/acilis.png'))
    key(page,"play").click()
    expect(key(page,"prompt")).to_contain_text("Bir elma")
    expect(key(page,"action")).to_be_enabled()
    if capture:page.wait_for_timeout(400)
    key(page,"action").click()
    expect(page.locator('#activity')).to_have_attribute("data-phase","guided")
    expect(key(page,"prompt")).to_contain_text("Sepete bir elma")
    if capture:page.screenshot(path=str(ROOT/'review/bahce.png'))
    key(page,"action").click();expect(key(page,"feedback")).to_contain_text("Sepet boş")
    if page.viewport_size['width']<=820:
        obj(page,"pick",0).tap();obj(page,"place").tap()
    else:
        obj(page,"pick",0).drag_to(obj(page,"place"))
    expect(page.locator(".contents img")).to_have_count(1)
    obj(page,"pick",1).click();obj(page,"place").click();expect(page.locator(".contents img")).to_have_count(2)
    key(page,"action").click();expect(key(page,"feedback")).to_contain_text("birkaç")
    obj(page,"undo").click();expect(page.locator(".contents img")).to_have_count(1)
    key(page,"pause").click();key(page,"resume").click()
    expect(page.locator(".contents img")).to_have_count(1)
    wait_for_save(page,lambda ps:ps[0]['task']['selected']==[0])
    page.reload();ready(page);key(page,"play").click();expect(page.locator(".contents img")).to_have_count(1)
    before=profiles(page)[0]['task']['hint'];key(page,"listen").click()
    assert profiles(page)[0]['task']['hint']==before
    key(page,"action").click()
    expect(page.locator("#activity")).to_have_attribute("data-skill","same")
    assert not profiles(page)[0]['history']
    expect(key(page,"action")).to_be_enabled();key(page,"action").click()
    obj(page,"answer",1).click();obj(page,"answer",1).click();obj(page,"answer",0).click()
    wait_for_save(page,lambda ps:len(ps[0]['history'])>=2)
    trial=profiles(page)[0]['history'][-1]
    assert trial['first']==False and not trial['independent'] and len(trial['errors'])==1
    key(page,"teacher").click();page.get_by_placeholder("Takma ad").fill("İkinci yardımcı")
    page.get_by_role("button",name="Profil ekle").click()
    expect(page.locator('select[aria-label="Öğrenci"] option')).to_have_count(2)
    assert sorted(len(p['history']) for p in profiles(page))==[0,2]
    page.get_by_label("Çalışma biçimi").select_option("teach")
    page.get_by_label("Öğretim hedefi").select_option("write")
    key(page,"close").click();key(page,"play").click()
    expect(page.locator(".writing")).to_be_visible()
    expect(key(page,"action")).to_be_enabled();key(page,"action").click()
    rect=page.locator(".writing").bounding_box()
    x=rect['x']+.54*rect['width'];y=rect['y']
    page.mouse.move(x,y+.19*rect['height']);page.mouse.down();page.mouse.move(x,y+.82*rect['height'],steps=12);page.mouse.up()
    key(page,"action").click();wait_for_save(page,lambda ps:any(any(t['skill']=='write' and t['phase']=='guided' and t['first'] for t in p['history']) for p in ps))
    if page.viewport_size['width']==1366:
        for skill in ["single","match","count","symbol","read","label","transfer"]:
            key(page,"teacher").click()
            page.get_by_label("Öğretim hedefi").select_option(skill)
            key(page,"close").click()
            expect(page.locator("#activity")).to_have_attribute("data-skill",skill)
            expect(key(page,"action")).to_be_enabled()
            key(page,"action").click()
            expect(page.locator("#activity")).to_have_attribute("data-phase","guided")
            if skill in ("single","symbol","label"):
                obj(page,"answer",0).click()
            elif skill=="match":
                for j in range(obj(page,"plant").count()):
                    obj(page,"water").click();obj(page,"plant",j).click()
                    expect(obj(page,"plant",j)).to_have_class("token watered")
                key(page,"action").click()
            else:
                obj(page,"pick",0).click()
                if skill!="count":
                    obj(page,"place").click()
                expect(page.locator(".contents img")).to_have_count(1)
                key(page,"action").click()
            wait_for_save(page,lambda ps:any(any(t['skill']==skill and t['phase']=='guided' for t in p['history']) for p in ps))
    assert not faults,faults
    assert not bad,bad

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--url");parser.add_argument("--capture",action="store_true")
    args=parser.parse_args()
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=ROOT.parent))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=args.url or "http://127.0.0.1:"+str(server.server_port)+"/sayi-kasabasi/"
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=shutil.which("chromium"),args=["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        for width,height in [(1366,768),(1920,1080),(820,1180),(390,844)]:
            capture=args.capture and width==1366
            ctx=browser.new_context(viewport={"width":width,"height":height},has_touch=width<=820)
            page=ctx.new_page();run(page,url,capture)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),"Horizontal overflow"
            ctx.close();print(f"{width}×{height}: garden, correction, confirmation, resume, profiles, writing OK",flush=True)
        if args.capture:record(pw,browser,url,Path(tmp))
        browser.close()
    server.shutdown()

def record(pw,browser,url,tmp):
    # Capture actual composited frames and their timestamps. The resulting animation review is silent.
    ctx=browser.new_context(viewport={"width":1280,"height":720})
    page=ctx.new_page();page.goto(url);ready(page)
    cdp=ctx.new_cdp_session(page)
    import base64
    frames=[]
    def frame(ev):
        path=tmp/f"frame{len(frames):05}.jpg";path.write_bytes(base64.b64decode(ev['data']))
        frames.append((path,ev['metadata']['timestamp']));cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']})
    cdp.on('Page.screencastFrame',frame)
    cdp.send('Page.startScreencast',{'format':'jpeg','quality':82,'maxWidth':1280,'maxHeight':720,'everyNthFrame':1})
    page.wait_for_timeout(1000);key(page,"play").click();expect(key(page,"action")).to_be_enabled();page.wait_for_timeout(500);key(page,"action").click()
    for i in (0,1):
        obj(page,"pick",i).click();page.wait_for_timeout(300);obj(page,"place").click();expect(page.locator(".contents img")).to_have_count(i+1)
    key(page,"action").click();page.wait_for_timeout(750);obj(page,"undo").click();page.wait_for_timeout(500);key(page,"action").click()
    page.wait_for_timeout(1600);cdp.send('Page.stopScreencast');cdp.remove_listener('Page.screencastFrame',frame);page.wait_for_timeout(200);ctx.close()
    assert len(frames)>6
    lines=[]
    for i,(path,stamp) in enumerate(frames):
        length=frames[i+1][1]-stamp if i+1<len(frames) else .3
        lines.extend(["file '"+path.name+"'","duration "+str(max(.008,length))])
    lines.append("file '"+frames[-1][0].name+"'")
    manifest=tmp/"frames.txt";manifest.write_text("\n".join(lines))
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",str(manifest),"-vf","fps=24","-c:v","libx264","-pix_fmt","yuv420p","-crf","23","-movflags","+faststart",str(ROOT/"review/oynanis.mp4")],check=True)

if __name__=="__main__":main()

