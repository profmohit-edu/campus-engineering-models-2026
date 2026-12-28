from pathlib import Path
from datetime import datetime, timezone, timedelta
import csv,json
from playwright.sync_api import sync_playwright, expect
base=Path(__file__).resolve().parent
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    for key in ('P01','P02','P03'):
        directory=base/key
        ctx=browser.new_context(viewport={'width':1440,'height':980},device_scale_factor=1,accept_downloads=True)
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        records=[]
        def check(name,fn):
            try:
                fn()
                records.append({'check':name,'result':'PASS'})
            except Exception as e:
                records.append({'check':name,'result':'FAIL','detail':str(e)})
                print(key,name,e)
        def text(selector,wanted):expect(page.locator(selector)).to_have_text(wanted)
        def contains(selector,wanted):expect(page.locator(selector)).to_contain_text(wanted)
        def click(id):page.locator('#'+id).click()
        def select(id,value):page.locator('#'+id).select_option(value)
        def fill(id,value):page.locator('#'+id).fill(str(value))
        def route(start='Gate',end='Lab',mode='stepfree',closure=''):
            select('start',start);select('end',end);select('mode',mode);select('closure',closure);click('run')
        page.goto((directory/'index.html').as_uri())
        if key=='P01':
            check('Default step-free route Gate → Cafeteria → Lawn → Lab is 295 m',lambda: (text('#distance','295 m'),contains('#result','Gate → Cafeteria → Lawn → Lab'),text('#segments','3')))
            check('Any path includes shorter 280 m route via Admin',lambda: (route(mode='any'),text('#distance','280 m'),contains('#result','Gate → Admin → Lab')))
            check('Closure of Gate–Cafeteria forces 310 m step-free detour',lambda: (route(closure='Cafeteria|Gate'),text('#distance','310 m'),contains('#result','Gate → Admin → Cafeteria → Lawn → Lab')))
            check('Identical endpoints return zero distance and segments',lambda: (route(end='Gate'),text('#distance','0 m'),text('#segments','0')))
            check('Reversed default route preserves distance in undirected graph',lambda: (route(start='Lab',end='Gate'),text('#distance','295 m'),contains('#result','Lab → Lawn → Cafeteria → Gate')))
            route(closure='Cafeteria|Gate')
        elif key=='P02':
            check('Synthetic initial inventory: 4 item types, 1 low-stock flag, 0 movements',lambda:(text('#types','4'),text('#low','1'),text('#moves','0'),contains('#stock','Water bottles24')))
            def movement(kind,q,note):select('kind',kind);fill('qty',q);fill('note',note);click('post')
            check('Receipt of 6 water units raises balance from 24 to 30',lambda:(movement('receipt',6,'SIM-001 replenishment'),contains('#msg','balance 30 units'),text('#moves','1')))
            check('Issue of 22 water units reduces 30 to 8 and triggers reorder',lambda:(movement('issue',22,'SIM-002 issue'),contains('#msg','balance 8 units'),text('#low','2'),text('#moves','2')))
            check('Physical count of 5 reconciles balance 8 to 5 with delta −3',lambda:(movement('count',5,'SIM-003 count variance'),contains('#msg','balance 5 units'),contains('#ledger','-35'),text('#moves','3')))
            check('Overissue of 6 from stock 5 rejected without extra movement',lambda:(movement('issue',6,'SIM invalid'),contains('#msg','Movement rejected'),text('#moves','3')))
            check('Fractional quantity rejected',lambda:(movement('receipt',1.5,'SIM invalid fractional'),contains('#msg','valid whole quantity'),text('#moves','3')))
            check('Reload persists ledger and reconciled inventory',lambda:(page.reload(),text('#moves','3'),contains('#stock','Water bottles5')))
            def validate_csv():
                with page.expect_download() as download:click('export')
                dl=download.value
                target=directory/'demo_supply_movements.csv';dl.save_as(target)
                with target.open(newline='') as f: rows=list(csv.reader(f))
                assert rows[0]==['Timestamp','Item','Type','Change','Balance','Reference']
                assert [r[3:5] for r in rows[1:]]==[['6','30'],['-22','8'],['-3','5']]
            check('Export contains three ordered movements and exact deltas/balances',validate_csv)
            fill('qty',3);fill('note','SIM-004 replenishment planned');select('kind','receipt')
        else:
            check('Seed ledger has one active, one expired, one revoked record',lambda:(text('#activeCount','1'),text('#expiredCount','1'),text('#revokedCount','1')))
            check('New fictional code is registered; active count rises to 2',lambda:(click('add'),contains('#msg','Registered R004'),text('#activeCount','2'),contains('#records','DEMO-004')))
            check('Duplicate active code-purpose pair is rejected',lambda:(click('add'),contains('#msg','already exists'),text('#activeCount','2')))
            check('Non-fictional code is rejected',lambda:(fill('subject','Alice'),click('add'),contains('#msg','fictional DEMO-###'),text('#activeCount','2')))
            check('Revocation event changes status and leaves registration history',lambda:(page.once('dialog',lambda d:d.accept()),page.get_by_role('button',name='Revoke DEMO-004 Course feedback').click(),contains('#msg','Revocation recorded'),text('#activeCount','1'),text('#revokedCount','2'),contains('#events','R004REVOKE')))
            check('Refresh with future as-of date derives expiry without new events',lambda:(fill('asof',(datetime.now(timezone.utc)+timedelta(days=100)).date().isoformat()),click('refresh'),text('#activeCount','0'),text('#expiredCount','2'),text('#revokedCount','2')))
            check('Reload preserved new record and revocation event',lambda:(page.reload(),text('#revokedCount','2'),contains('#records','DEMO-004'),expect(page.locator('#events tr')).to_have_count(6)))
            def validate_json():
                with page.expect_download() as download:click('export')
                target=directory/'fictional_consent_ledger.json';download.value.save_as(target)
                o=json.loads(target.read_text())
                assert len(o['records'])==4 and len(o['events'])==6
                assert [e['type'] for e in o['events'] if e['id']=='R004']==['REGISTER','REVOKE']
                assert o['records'][-1]['subject']=='DEMO-004' and 'revoked' in o['records'][-1]
            check('Export preserves scope, status inputs and both R004 events',validate_json)
            fill('subject','DEMO-005')
        check('No uncaught browser JavaScript errors',lambda: (_ for _ in ()).throw(AssertionError(errors)) if errors else None)
        page.screenshot(path=str(directory/'evidence.png'),full_page=True)
        report={'prototype':key,'entry_point':'index.html (file URI; no network)','browser':browser.version,'run_utc':datetime.now(timezone.utc).isoformat(),'checks':records,'passed':sum(x['result']=='PASS' for x in records),'total':len(records),'snapshot':'evidence.png','limits':'Synthetic/demo workflow and selected assertions, not production or real institutional deployment verification.'}
        (directory/'test_report.json').write_text(json.dumps(report,indent=2))
        print(key,report['passed'],report['total'])
        ctx.close()
    browser.close()
