# Test helper (12 Dec 2026): the app now asks "Log in / Register / Guest" when nobody is logged in.
# The older test suites test other things, so every page they open starts as "Guest" (local accounts key only).
# Use: PYTHONPATH=tools/testenv python3 tools/town_xxx.py ...   (tools/town_accounts.py tests the screen itself without this)
try:
    from playwright.sync_api._generated import Browser, BrowserContext
    GUEST = ("(()=>{try{if(!localStorage.getItem('sanor-town-accounts-v1'))localStorage.setItem('sanor-town-accounts-v1',"
             "JSON.stringify({v:1,accounts:[],active:'guest',live:'guest',snaps:{}}))}catch(e){}})()")
    _nc, _np = Browser.new_context, Browser.new_page
    def new_context(self, *a, **k):
        c = _nc(self, *a, **k); c.add_init_script(GUEST); return c
    def new_page(self, *a, **k):
        p = _np(self, *a, **k); p.context.add_init_script(GUEST); return p
    Browser.new_context, Browser.new_page = new_context, new_page
except Exception:
    pass
