"""Run with Python playwright and an installed Chromium browser.
Tests the standalone HTML entry through real UI calls."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import math, json
ROOT=Path(__file__).resolve().parent
reports=[]
def check(name, condition):
    assert condition, name
    reports.append({"check":name,"result":"PASS"})
def close(a,b):return math.isclose(a,b,abs_tol=1e-7)
shape=[.2,.2,.2,.2,.2,.4,.8,1.5,2,1.8,1.2,1.1,1.3,1.8,2,1.6,1.3,1,1,.8,.6,.5,.4,.3]
# Independent Python reference ledger
def reference(cap,init,daily,supply,rain,area,eff,event,reduction):
    stock=init; unmet=0; overflow=0; served=0
    for h in range(24):
        q=supply/24+(rain*area*eff/100 if h==event else 0)
        stock+=q
        if stock>cap:
            overflow+=stock-cap;stock=cap
        d=daily*(shape[h]/sum(shape))*(1-reduction/100)
        if stock<d:
            unmet+=d-stock;served+=stock;stock=0
        else:
            stock-=d;served+=d
    return stock,unmet,overflow,served
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1.5)
    errors=[];page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto((ROOT/'index.html').as_uri())
    def change(**kw):
        for k,v in kw.items(): page.locator('#'+k).fill(str(v))
        page.get_by_role('button',name='Run comparison').click()
        return page.evaluate('window.lastResults')
    d=page.evaluate('window.lastResults')
    check("Default renders 24 hourly rows",page.locator('#rows tr').count()==24)
    check("Default rain capture is 840 L",close(d['baseline']['rain'],840))
    for key,r in [('baseline',0),('conservation',20)]:
        ref=reference(4000,2400,6400,2200,8,140,75,13,r)
        actual=d[key]
        for actualkey,expected in zip(['end','totalUnmet','totalOverflow','totalServed'],ref):
            check(f"Default {key} {actualkey} agrees with independent Python ledger",close(actual[actualkey],expected))
        check(f"Default {key} storage never outside tank bounds",all(-1e-8<=x['closed']<=4000+1e-8 for x in actual['rows']))
        check(f"Default {key} residual within 1e-7 L",abs(actual['residual'])<1e-7)
    check("Conservation reduces or preserves unmet demand",d['baseline']['totalUnmet']>=d['conservation']['totalUnmet']-1e-7)
    zero=change(cap=100,init=0,demand=240,recharge=0,rain=0,save=0)
    check("Empty tank/no inflow gives exact unmet daily demand",close(zero['baseline']['totalUnmet'],240))
    over=change(cap=100,init=100,demand=0,recharge=240,rain=0,save=0)
    check("Full tank/no demand yields 240 L overflow",close(over['baseline']['totalOverflow'],240))
    check("Full tank/no demand closing stock stays 100 L",close(over['baseline']['end'],100))
    change(init=101)
    check("Initial volume > capacity rejected through UI",'initial volume' in page.locator('#error').inner_text())
    page.get_by_role('button',name='Reset demo').click()
    restored=page.evaluate('window.lastResults')
    check("Reset restores demo",restored==d)
    check("No uncaught browser errors",not errors)
    page.screenshot(path=str(ROOT/'demo.png'), full_page=True)
    page.get_by_role('button',name='Run comparison').click()
    browser.close()
(ROOT/'test_results.json').write_text(json.dumps({'result':'PASS','checks':reports,'demo':d},indent=2))
print(f"{len(reports)} checks PASS")
