"""Use a local Worker or pass a local /api/feed response for repeatable UI tests."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root = os.getenv("LOCAL_SITE","http://127.0.0.1:8787/")
fixture = os.getenv("FEED_FIXTURE")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--disable-gpu"])
    errors=[]
    def setup(width):
        page=browser.new_page(viewport={"width":width,"height":844}, reduced_motion="reduce")
        page.set_default_timeout(5500)
        page.on("pageerror",lambda x: errors.append(str(x)))
        page.add_init_script("Object.defineProperty(navigator,'clipboard',{get(){return undefined}});Object.defineProperty(navigator,'share',{get(){return undefined}})")
        if fixture:
            page.route("**/api/feed", lambda r: r.fulfill(content_type="application/json",body=Path(fixture).read_bytes()))
        return page
    def click(action):
        scope=page.locator('dialog[open]') if page.locator('dialog[open]').count() else page
        scope.locator('[data-a="'+action+'"]:visible').first.click()
    def is_home():
        page.locator(".choices").wait_for()
        assert page.locator(".choices button").count()==6
    def fits():
        assert not page.evaluate("document.documentElement.scrollWidth>innerWidth")
    for width in [320,360,390,768,1440]:
        page=setup(width)
        requests=[]
        page.on("request",lambda req: requests.append(req.url))
        page.goto(root,wait_until="networkidle")
        is_home()
        page.locator("article").first.wait_for()
        fits()
        page.evaluate("localStorage.setItem('fi.interests',JSON.stringify(['asylum','work']))")
        page.reload(wait_until="networkidle")
        is_home()
        assert page.evaluate("localStorage.getItem('fi.interests')")==None
        n=len(requests)
        click("case:asylum")
        assert page.locator('h1').inner_text()=="Pending asylum"
        assert page.locator('.reader').count()==1
        assert page.locator('article .reader .primary').first.get_attribute('href').startswith('https://www.federalregister.gov/')
        fits()
        click("find")
        page.fill("#query","N 400")
        page.keyboard.press('ArrowDown')
        page.keyboard.press('Enter')
        assert page.locator("h1").inner_text()=="Citizenship"
        assert page.locator("article .reader").count()==1
        assert page.locator(".caseinfo").inner_text().startswith("N-400")
        assert not page.locator("[data-a='apply'],[data-a='clear']").count()
        assert len(requests)==n and page.url==root
        click("lang:1")
        assert page.locator("h1").inner_text()=="Ciudadanía"
        fits()
        click("find");page.fill("#query","permiso de trabajo");click("case:work")
        assert page.locator("h1").inner_text()=="Permisos de trabajo"
        assert not page.locator("dialog[open]").count()
        page.go_back();is_home()
        click("case:green");click("home");is_home()
        click("find");page.keyboard.press("Escape")
        assert not page.locator("dialog[open]").count()
        click("lang:0")
        click("case:citizen")
        page.locator(".reader [data-a^='save:']").first.click()
        page.locator('dialog [data-a^="device:"]').click()
        assert len(page.evaluate("JSON.parse(localStorage.getItem('fi.saved'))"))==1
        page.locator(".reader [data-a^='share:']").first.click()
        assert page.locator('dialog input').input_value().startswith('https://www.uscis.gov/')
        click("close")
        page.reload(wait_until="networkidle")
        is_home()
        click("menu");click("saved")
        page.locator('dialog [data-a^="read:"]').first.click()
        assert page.locator('.reader').count()==1
        click('menu');click("privacy");click("wipe")
        page.locator("dialog[open]").wait_for(state="hidden")
        is_home()
        assert page.evaluate("localStorage.getItem('fi.saved')")==None
        click('menu');click('bulletin')
        assert page.locator('dialog a').first.get_attribute('href').startswith('https://travel.state.gov/')
        click('close');click('menu');click('sources')
        assert page.locator('dialog summary').count()==4
        click("close");click("more")
        assert page.locator("article").count()>4
        assert all(req.startswith(root) and not any(z in req for z in ['N400','asylum','citizen']) for req in requests)
        print(width, "px passed")
        page.context.close()
    page=setup(390)
    page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})")
    page.goto(root,wait_until='networkidle')
    click("case:citizen")
    assert page.locator('.reader').count()==1
    page.context.close()
    page=setup(390)
    page.goto(root,wait_until="networkidle")
    page.locator("article").first.wait_for()
    page.route('**/api/feed',lambda r:r.abort())
    page.reload(wait_until="networkidle")
    page.locator(".warning").wait_for()
    assert page.locator('article').count()>0
    page.unroute('**/api/feed')
    if fixture:page.route("**/api/feed", lambda r:r.fulfill(content_type="application/json",body=Path(fixture).read_bytes()))
    click("retry")
    page.locator(".health").wait_for()
    assert page.locator('.warning').count()==0
    page.context.close()
    page=setup(390)
    page.route("**/api/feed",lambda r:r.abort(),times=1)
    page.goto(root,wait_until='networkidle')
    page.locator('.warning').wait_for()
    click("case:asylum")
    assert page.locator('.resource a').count()
    page.locator('.reader').wait_for(timeout=8500)
    assert page.locator('.warning').count()==0
    assert errors==[],errors
    print('Storage, offline fallback and automatic retry passed')
    browser.close()
