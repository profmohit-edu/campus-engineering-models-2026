import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import { parseArgs } from 'node:util';
const base=path.dirname(new URL(import.meta.url).pathname);
class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.className='';this.listeners={};this._text='';this._value='';this.disabled=false;this.classList={toggle:(k,on)=>{let set=new Set(this.className.split(/\s+/));on?set.add(k):set.delete(k);this.className=[...set].join(' ').trim()}}}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('')}set textContent(t){this._text=String(t);this.children=[];}
  get value(){return this._value;}set value(v){this._value=String(v);}
  add(n){this.append(n);if(this.children.length===1)this.value=n.value}
  append(...n){this.children.push(...n)}
  replaceChildren(...n){this.children=n;this._text=''}
  setAttribute(k,v){this.attrs[k]=String(v)}
  insertRow(){const n=new Element('tr');this.append(n);return n}
  insertCell(){const n=new Element('td');this.append(n);return n}
  addEventListener(ev,fn){(this.listeners[ev]??=[]).push(fn)}
  dispatch(ev){if(!this.disabled)for(const fn of this.listeners[ev]??[])fn({target:this})}
  click(){this.dispatch('click')}
}
const makeDOM=(file,storage,downloads,flags)=>{
 let elements={};
 for(const m of file.matchAll(/<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)){
  let [_,tag,attrs,id]=m;
  const n=new Element(tag);
  const val=attrs.match(/\bvalue="([^"]*)"/);
  if(val)n.value=val[1];
  elements[id]=n;
 }
 for(const m of file.matchAll(/<select\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)){
  const n=elements[m[1]];
  for(const opt of m[2].matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)){
   let x=new Element('option');x.textContent=opt[2];x.value=opt[1]??opt[2];n.add(x);
  }
 }
 const doc={getElementById:id=>elements[id]??null,createElementNS:(ns,tag)=>new Element(tag),createElement:tag=>{const e=new Element(tag);if(tag==='a')e.click=()=>downloads.push({name:e.download,url:e.href,blob:urls.get(e.href)});return e}}
 const urls=new Map();let i=0;
 const globals={document:doc,localStorage:{getItem:(k)=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},Option:function(t,v){const e=new Element('option');e.textContent=t;e.value=v;return e},Blob,URL:{createObjectURL:b=>{let u='blob:fake-'+i++;urls.set(u,b);return u},revokeObjectURL:u=>urls.delete(u)},structuredClone,confirm:()=>flags.confirm,setTimeout:()=>0,console,Date}
 vm.createContext(globals);
 vm.runInContext(file.match(/<script>([\s\S]*?)<\/script>/)[1],globals);
 return {elements,globals}
};
for(const id of ['P01','P02','P03']){
 const dir=path.join(base,id),file=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 let storage=new Map(),downloads=[],flags={confirm:true},dom=makeDOM(file,storage,downloads,flags),checks=[];
 const e=id=>dom.elements[id],txt=id=>e(id).textContent,fill=(id,v)=>e(id).value=v,click=id=>e(id).click(),eq=(id,v)=>assert.equal(txt(id),String(v)),contains=(id,v)=>assert.ok(txt(id).includes(v),txt(id)+' should include '+v),reload=()=>dom=makeDOM(file,storage,downloads,flags);
 async function check(name,f){try{await f();checks.push({name,result:'PASS'})}catch(err){checks.push({name,result:'FAIL',detail:err.message});console.error(id,name,err.message)}}
 const route=(start='Gate',end='Lab',mode='stepfree',closure='')=>{fill('start',start);fill('end',end);fill('mode',mode);fill('closure',closure);click('run')};
 const movement=(kind,q,note)=>{fill('kind',kind);e('kind').dispatch('change');fill('qty',q);fill('note',note);click('post')};
 if(id==='P01'){
 await check('Default step-free route: 295 m, 3 segments',()=>{eq('distance','295 m');eq('segments',3);contains('result','Gate → Cafeteria → Lawn → Lab')});
 await check('Any-path option finds shortest 280 m, via Admin',()=>{route('Gate','Lab','any');eq('distance','280 m');contains('result','Gate → Admin → Lab')});
 await check('Closing Gate–Cafeteria forces 310 m step-free detour',()=>{route('Gate','Lab','stepfree','Cafeteria|Gate');eq('distance','310 m');eq('segments',4);contains('result','Gate → Admin → Cafeteria → Lawn → Lab')});
 await check('Identical endpoints yield zero length',()=>{route('Gate','Gate');eq('distance','0 m');eq('segments',0)});
 await check('Undirected reverse route is 295 m',()=>{route('Lab','Gate');eq('distance','295 m');contains('result','Lab → Lawn → Cafeteria → Gate')});
 await check('SVG contains all 6 landmark circles',()=>assert.equal(e('map').children.filter(x=>x.tagName==='circle').length,6));
 }else if(id==='P02'){
 await check('Initial stock: 4 types, 1 reorder alert, 0 movements',()=>{eq('types',4);eq('low',1);eq('moves',0);contains('stock','Water bottles24')});
 await check('Receipt of 6 raises balance 24→30',()=>{movement('receipt',6,'SIM-001 replenishment');contains('msg','balance 30 units');eq('moves',1)});
 await check('Issue of 22 lowers 30→8 and triggers reorder',()=>{movement('issue',22,'SIM-002 issue');contains('msg','balance 8 units');eq('low',2);eq('moves',2)});
 await check('Physical count 5 adjusts 8→5 and records −3 delta',()=>{movement('count',5,'SIM-003 count variance');contains('msg','balance 5 units');contains('ledger','-35');eq('moves',3)});
 await check('Overissue of 6 from 5 rejected',()=>{movement('issue',6,'SIM invalid');contains('msg','Movement rejected');eq('moves',3)});
 await check('Fractional issue rejected',()=>{movement('receipt',1.5,'SIM invalid fractional');contains('msg','valid whole quantity');eq('moves',3)});
 await check('Reload persists balance and ledger',()=>{reload();eq('moves',3);contains('stock','Water bottles5')});
 await check('CSV export includes all three movement deltas and balances',async()=>{click('export');const csv=await downloads.at(-1).blob.text();assert.ok(csv.includes('"6","30","SIM-001 replenishment"'));assert.ok(csv.includes('"-22","8","SIM-002 issue"'));assert.ok(csv.includes('"-3","5","SIM-003 count variance"'));fs.writeFileSync(path.join(dir,'demo_supply_movements.csv'),csv)});
 }else{
 await check('Seed: one active, one expired, one revoked',()=>{eq('activeCount',1);eq('expiredCount',1);eq('revokedCount',1)});
 await check('Add DEMO-004 increases active count to two',()=>{click('add');contains('msg','Registered R004');eq('activeCount',2);contains('records','DEMO-004')});
 await check('Duplicate active purpose/code rejected',()=>{click('add');contains('msg','already exists');eq('activeCount',2)});
 await check('Nonfictional participant code rejected',()=>{fill('subject','Alice');click('add');contains('msg','fictional DEMO-###');eq('activeCount',2)});
 await check('Revocation recorded, history preserved',()=>{const buttons=e('records').children.flatMap(tr=>tr.children.flatMap(td=>td.children)).filter(n=>n.tagName==='button');buttons.find(b=>b.attrs['aria-label']==='Revoke DEMO-004 Course feedback').click();contains('msg','Revocation recorded');eq('activeCount',1);eq('revokedCount',2);contains('events','R004REVOKE')});
 await check('Future as-of date: 0 active, 2 expired, 2 revoked',()=>{fill('asof',new Date(Date.now()+100*86400000).toISOString().slice(0,10));click('refresh');eq('activeCount',0);eq('expiredCount',2);eq('revokedCount',2)});
 await check('Reload preserves records and six events',()=>{reload();eq('revokedCount',2);contains('records','DEMO-004');assert.equal(e('events').children.length,6)});
 await check('JSON export retains registration and revocation events for R004',async()=>{click('export');const s=await downloads.at(-1).blob.text(),j=JSON.parse(s);assert.equal(j.records.length,4);assert.equal(j.events.length,6);assert.deepEqual(j.events.filter(x=>x.id==='R004').map(x=>x.type),['REGISTER','REVOKE']);assert.equal(j.records.at(-1).subject,'DEMO-004');fs.writeFileSync(path.join(dir,'fictional_consent_ledger.json'),s)});
 }
 const report={prototype:id,entry_point:'index.html inline script executed under Node VM with mocked DOM/localStorage/downloads, event handlers invoked',environment:'Node '+process.version,run_utc:new Date().toISOString(),passed:checks.filter(x=>x.result==='PASS').length,total:checks.length,checks,limits:'JavaScript integration tests with DOM simulation; not actual browser rendering, device accessibility or production validation. Browser screenshot still pending.'};fs.writeFileSync(path.join(dir,'test_report.json'),JSON.stringify(report,null,2));console.log(id,report.passed,report.total)
}
