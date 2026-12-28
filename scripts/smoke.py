"""Optional browser test with Playwright. Run against a fresh local Wrangler session."""
import os
from playwright.sync_api import sync_playwright
root='http://127.0.0.1:8787/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-gpu'])
    errors=[]
    for width in [360,390,768,1440]:
        ctx=b.new_context(viewport={'width':width,'height':844},reduced_motion='reduce')
        page=ctx.new_page()
        page.set_default_timeout(3000)
        requests=[]
        page.on('request',lambda r: requests.append(r.url))
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("Object.defineProperty(navigator,'clipboard',{get(){return undefined}});Object.defineProperty(navigator,'share',{get(){return undefined}})")
        page.goto(root,wait_until='networkidle')
        def click(a):
            page.locator('[data-a="'+a+'"]:visible').first.click()
        def width_ok():
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        def text():
            return page.locator('main').inner_text()
        width_ok()
        assert page.locator('article h2').first.bounding_box()['y']<760
        assert page.locator('article .actions a').first.get_attribute('rel')=='noopener noreferrer'
        initial=len(requests)
        click('lang:1')
        width_ok()
        assert 'USCIS anunció' in text()
        click('topics')
        page.fill('#query','naturalización')
        page.keyboard.press('ArrowDown')
        assert page.evaluate("document.activeElement.dataset.a")=='pick:citizen'
        page.keyboard.press('Enter')
        click('apply')
        assert 'N-400' in text()
        width_ok()
        click('clear')
        click('topic:asylum')
        click('sub:work')
        assert 'I-589' in text()
        click('topics')
        page.fill('#query','permiso de trabajo')
        click('pick:work')
        click('apply')
        click('and')
        assert 'Todos los temas' in text()
        click('clear')
        click('lang:0')
        page.keyboard.press('/')
        page.keyboard.press('Escape')
        assert not page.locator('dialog').is_visible()
        assert len(requests)==initial and page.url==root and page.title()=='Fellow Immigrants'
        page.locator('.read').first.click()
        assert 'Why this appears' in text()
        page.locator('[data-a^="share:"]').first.click()
        assert page.input_value('dialog input').startswith('https://www.uscis.gov/')
        click('close')
        page.locator('[data-a^="save:"]').first.click()
        page.locator('[data-a^="device:"]').click()
        click('topic:citizen')
        click('privacy')
        click('remember')
        click('close')
        page.reload(wait_until='networkidle')
        assert page.locator('h1').inner_text()=='Citizenship'
        click('saved')
        assert 'N-400' in text()
        click('privacy')
        click('private')
        click('close')
        assert page.locator('article').count()==0
        click('privacy')
        click('wipe')
        assert page.evaluate('localStorage.length')==0
        click('sources')
        assert 'Last attempt' in text()
        width_ok()
        click('news')
        page.route('**/api/feed',lambda r:r.abort())
        page.reload(wait_until='networkidle')
        assert 'Could not reload' in text()
        page.unroute('**/api/feed')
        click('retry')
        page.wait_for_selector('article')
        assert all(u.startswith(root) and '?' not in u for u in requests)
        assert not errors,errors
        print(width,'OK: first load, ES, keyboard, filters, local privacy, save/share, sources, retry')
        ctx.close()
    ctx=b.new_context()
    page=ctx.new_page()
    page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})")
    page.goto(root,wait_until='networkidle')
    page.locator('[data-a^="save:"]').first.click()
    page.locator('button[data-a="saved"]:visible').first.click()
    assert 'N-400' in page.locator('main').inner_text()
    print('Storage denied OK')
    b.close()
