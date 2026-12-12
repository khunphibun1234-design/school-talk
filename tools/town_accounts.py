# Accounts on this device (12 Dec 2026): Log in / Register / Continue as guest. Synthetic data only.
# Usage: python3 tools/town_accounts.py URL ["iPhone 13"|"Pixel 7"]   (run WITHOUT tools/testenv: this tests the gate itself)
import sys, json
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8767/index.html'
DEV = sys.argv[2] if len(sys.argv) > 2 else 'iPhone 13'
AK, APP, RK = 'sanor-town-accounts-v1', 'sanor-town-app-v1', 'sanor-town-research-v1'
res = []
def ck(n, ok, info=''):
    res.append(bool(ok)); print('PASS' if ok else 'FAIL', n, info if (not ok or info) else '')
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(**p.devices[DEV]); pg = ctx.new_page(); errs = []; reqs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('request', lambda r: reqs.append(r.url))
    ready = lambda: pg.wait_for_function("()=>!document.getElementById('stsplash')", timeout=20000)
    ls = lambda k: pg.evaluate("k=>localStorage.getItem(k)", k)
    w = lambda m=300: pg.wait_for_timeout(m)
    gate = lambda: pg.locator('#acgate').count() == 1
    def tap(sel): pg.locator(sel).first.click(); w()
    def reg(nick, sid, cls, no):
        tap('[data-ac=register]') if pg.locator('[data-ac=register]').count() else None
        pg.fill('#acgate input[name=nick]', nick); pg.fill('#acgate input[name=sid]', sid)
        if cls: pg.select_option('#acgate select[name=cls]', cls)
        pg.fill('#acgate input[name=no]', str(no) if no else ''); tap('[data-ac=register-go]')
    def after_reload():
        pg.wait_for_load_state('load'); ready(); w(400)
    pg.goto(U); ready(); pg.evaluate("localStorage.clear()")
    # existing progress on this phone before accounts (must stay with the first account)
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)", [APP, json.dumps({'done': {'gate1': {'g1': 1}}, 'phrases': ['Hello'], 'marker': 'A-progress'})])
    pg.evaluate("k=>localStorage.setItem(k,'[\"research-row\"]')", RK)
    pg.reload(); ready(); w(400)
    ck('A1 nobody logged in: the Log in / Register / Guest screen shows', gate() and pg.locator('[data-ac=login]').count() == 1 and pg.locator('[data-ac=register]').count() == 1 and pg.locator('[data-ac=guest]').count() == 1, pg.locator('#acgate').inner_text()[:120] if gate() else '')
    ck('A1b the screen says accounts stay on this phone', 'saved on this phone only' in pg.locator('#acgate').inner_text())
    tap('[data-ac=register]')
    tap('[data-ac=register-go]'); m1 = pg.locator('.acmsg').inner_text()
    pg.fill('#acgate input[name=nick]', 'Ploy'); pg.fill('#acgate input[name=sid]', '12a'); tap('[data-ac=register-go]'); m2 = pg.locator('.acmsg').inner_text()
    pg.fill('#acgate input[name=sid]', '30101'); tap('[data-ac=register-go]'); m3 = pg.locator('.acmsg').inner_text()
    pg.select_option('#acgate select[name=cls]', 'ม.2/3'); pg.fill('#acgate input[name=no]', '0'); tap('[data-ac=register-go]'); m4 = pg.locator('.acmsg').inner_text()
    ck('A2 register checks: nickname, student ID numbers only, class, number 1–60', 'nickname' in m1 and 'numbers only' in m2 and 'class' in m3 and '1–60' in m4, [m1[:30], m2[:30], m3[:30], m4[:30]])
    pg.fill('#acgate input[name=no]', '12'); tap('[data-ac=register-go]'); w(500)
    d = json.loads(ls(AK) or '{}'); a = (d.get('accounts') or [{}])[0]
    ck('A3 register OK: screen closes, account saved on this phone (nickname, ID, class, number)', not gate() and a.get('nick') == 'Ploy' and a.get('sid') == '30101' and a.get('cls') == 'ม.2/3' and a.get('no') == 12 and d.get('active') == a.get('id'), a)
    ck('A3b the first account keeps the progress that was already on this phone', 'A-progress' in (ls(APP) or ''))
    pg.locator('.sxnav button', has_text='Profile').first.click(); w(500)
    box = pg.locator('.acbox').inner_text() if pg.locator('.acbox').count() else ''
    ck('A4 Profile shows the account (nickname, ID, class, number) and Log out', 'Ploy' in box and '30101' in box and 'ม.2/3' in box and '12' in box and pg.locator('[data-ac=logout]').count() == 1, box)
    tap('[data-ac=logout]'); after_reload()
    ck('A4b Log out: the Log in screen shows again', gate())
    # second account: starts with its own (empty) progress
    reg('Beam', '30102', 'ม.2/3', 5); after_reload()
    ck('A5 second account starts fresh (first account progress put aside)', not gate() and 'A-progress' not in (ls(APP) or '') and json.loads(ls(AK))['active'] != a.get('id'))
    pg.evaluate("([k,v])=>localStorage.setItem(k,v)", [APP, json.dumps({'done': {}, 'phrases': [], 'marker': 'B-progress'})])
    pg.locator('.sxnav button', has_text='Profile').first.click(); w(400); tap('[data-ac=logout]'); after_reload()
    tap('[data-ac=login]'); pg.fill('#acgate input[name=sid]', '99999'); tap('[data-ac=login-go]'); m5 = pg.locator('.acmsg').inner_text()
    ck('A6 log in with an unknown ID: message, no login', 'No account' in m5 and gate(), m5[:60])
    pg.fill('#acgate input[name=sid]', '30101'); tap('[data-ac=login-go]'); after_reload()
    ck('A7 log in as the first account: its own progress comes back', not gate() and 'A-progress' in (ls(APP) or '') and 'B-progress' in json.dumps(json.loads(ls(AK))['snaps']))
    pg.locator('.sxnav button', has_text='Profile').first.click(); w(400); tap('[data-ac=logout]'); after_reload()
    tap('[data-ac=register]'); reg('Copy', '30101', 'ม.2/1', 1); m6 = pg.locator('.acmsg').inner_text()
    ck('A8 the same student ID cannot be registered twice on one phone', 'already registered' in m6 and gate(), m6[:60])
    tap('#acgate button:has-text("Back")') if pg.locator('#acgate button:has-text("Back")').count() else None
    if pg.locator('[data-ac=guest]').count() == 0: tap('#acgate button:has-text("Back")')
    tap('[data-ac=guest]'); after_reload()
    pg.locator('.sxnav button', has_text='Profile').first.click(); w(400)
    ck('A9 Continue as guest: app opens, Profile says Guest, guest progress separate', not gate() and 'Guest' in pg.locator('.acbox').inner_text() and 'A-progress' not in (ls(APP) or ''))
    pg.keyboard.press('Escape'); w(200)
    ck('A10 research records are never touched by accounts', ls(RK) == '["research-row"]')
    ck('A11 no account data leaves the phone (no request carries the ID or nickname)', not any(('30101' in u or 'Ploy' in u) for u in reqs))
    pg.locator('.sxnav button', has_text='Profile').first.click(); w(300); tap('[data-ac=logout]'); after_reload()
    lay = []
    for wd in (320, 390, 430):
        pg.set_viewport_size({'width': wd, 'height': 700}); w(150)
        for v in ('home', 'register', 'login'):
            if v != 'home': tap('[data-ac=%s]' % v)
            lay.append(pg.evaluate("()=>{const g=document.getElementById('acgate');return document.documentElement.scrollWidth<=innerWidth+1&&g.scrollWidth<=g.clientWidth+1}"))
            if v != 'home': tap('#acgate button:has-text("Back")')
    ck('A12 mobile layout 320/390/430: no sideways scroll on the three screens', all(lay), lay)
    ck('A13 no page errors', not errs, errs[:3])
    b.close()
print(f'{sum(res)} / {len(res)} PASS' if all(res) else f'FAILED {len(res)-sum(res)} of {len(res)}')
sys.exit(0 if all(res) else 1)
