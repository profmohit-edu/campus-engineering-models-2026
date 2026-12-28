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
def eq(a,b):return len(a)==len(b) and all(close(x,y) for x,y in zip(a,b))
# Independent reference by binary search for common water level (not iterative active set)
def ref(demands, weights,cap):
    lo,hi=0,max((d/w for d,w in zip(demands,weights)),default=0)
    for _ in range(100):
        mid=(lo+hi)/2
        if sum(min(d,w*mid) for d,w in zip(demands,weights))<cap:lo=mid
        else:hi=mid
    return [min(d,w*hi) for d,w in zip(demands,weights)]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':1000},device_scale_factor=1.5)
    errors=[];page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto((ROOT/'index.html').as_uri())
    def change(**kw):
        for k,v in kw.items(): page.locator('#'+k).fill(str(v))
        page.get_by_role('button',name='Allocate bandwidth').click()
        return page.evaluate('window.lastResults')
    d=page.evaluate('window.lastResults')
    check("Default renders 5 client rows",page.locator('#rows tr').count()==5)
    dem=[40,50,15,65,25];w=[3,1,4,1,1]
    check("Default equal-weight algorithm matches independent reference",eq(d['equal'],ref(dem,[1]*5,100)))
    check("Default weighted algorithm matches independent reference",eq(d['weighted'],ref(dem,w,100)))
    check("Default both conserve exactly 100 Mbps under congestion",close(sum(d['equal']),100) and close(sum(d['weighted']),100))
    check("Default both respect demand caps and nonnegativity",all(0<=x<=y for x,y in zip(d['equal'],dem)) and all(0<=x<=y for x,y in zip(d['weighted'],dem)))
    # hand-checked saturated clients: ERP 15, remaining 85; equal share each 21.25; weighted video 40, remainder 45/3
    check("Default equal-weight known solution [21.25,21.25,15,21.25,21.25]",eq(d['equal'],[21.25,21.25,15,21.25,21.25]))
    check("Default weighted known solution [40,15,15,15,15]",eq(d['weighted'],[40,15,15,15,15]))
    check("Default weighted Jain index matches independent formula",close(d['statsWeighted']['fairness'],sum(x/y for x,y in zip(d['weighted'],dem))**2/(5*sum((x/y)**2 for x,y in zip(d['weighted'],dem)))))
    under=change(capacity=300)
    check("Excess capacity returns every demand exactly, no oversupply",eq(under['equal'],dem) and eq(under['weighted'],dem))
    check("All demands met gives Jain = 1",close(under['statsWeighted']['fairness'],1))
    zero=change(capacity=0)
    check("Zero capacity gives all-zero rates",eq(zero['weighted'],[0]*5))
    check("Zero capacity fairness undefined and reported N/A",zero['statsWeighted']['fairness'] is None and page.locator('#jainW').inner_text()=='N/A')
    change(capacity=100,t0=41)
    check("Target > demand is rejected through UI",'must not exceed' in page.locator('#error').inner_text())
    page.get_by_role('button',name='Reset demo').click()
    same=change(w0=1,w1=1,w2=1,w3=1,w4=1)
    check("All weights equal makes both methods identical",eq(same['equal'],same['weighted']))
    page.get_by_role('button',name='Reset demo').click()
    zeroD=change(d0=0,t0=0)
    check("Zero demand gets zero allocation",zeroD['weighted'][0]==0)
    check("Zero-demand flow excluded from fairness and zero-target from target denominator",zeroD['statsWeighted']['targetEligible']==4 and zeroD['statsWeighted']['fairness'] is not None)
    page.get_by_role('button',name='Reset demo').click()
    check("Reset restores demo",page.evaluate('window.lastResults')==d)
    check("No uncaught browser errors",not errors)
    page.screenshot(path=str(ROOT/'demo.png'),full_page=True)
    browser.close()
(ROOT/'test_results.json').write_text(json.dumps({'result':'PASS','checks':reports,'demo':d},indent=2))
print(f"{len(reports)} checks PASS")
