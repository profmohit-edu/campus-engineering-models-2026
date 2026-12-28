/* Exercise the actual embedded UI script with a small in-memory DOM fixture.
   This checks logic/event handling; not browser rendering. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=__dirname, html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const defaults={cap:4000,init:2400,demand:6400,recharge:2200,rain:8,area:140,eff:75,rainhour:13,save:20};
let elements={};
for(const id of [...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]))elements[id]={valueAsNumber:defaults[id],textContent:'',innerHTML:'',listeners:{},addEventListener(e,cb){this.listeners[e]=cb}};
elements.scenario.checkValidity=()=>true;
elements.scenario.reset=()=>{for(const [k,v] of Object.entries(defaults))elements[k].valueAsNumber=v};
let context={document:{getElementById:id=>elements[id]},window:{},console}; vm.createContext(context);vm.runInContext(script,context);
const report=[];const check=(name,ok)=>{if(!ok)throw Error(name);report.push({name,result:'PASS'})};
const close=(a,b)=>Math.abs(a-b)<1e-7;
const result=()=>JSON.parse(JSON.stringify(context.window.lastResults));
const update=obj=>{for(const [k,v] of Object.entries(obj))elements[k].valueAsNumber=v;elements.scenario.listeners.submit({preventDefault(){}});return result()};
const reset=()=>elements['reset-demo'].listeners.click();
const baseline=result();
const shape=[.2,.2,.2,.2,.2,.4,.8,1.5,2,1.8,1.2,1.1,1.3,1.8,2,1.6,1.3,1,1,.8,.6,.5,.4,.3];
const shapeSum=shape.reduce((a,b)=>a+b,0);
// independently simulate stock transfer using separate ledger, not application routine
function reference(c,reduction){let stock=c.init,overflow=0,needed=0,missing=0,served=0;
for(let h=0;h<24;h++){
 let supply=c.recharge/24;if(h===c.rainhour)supply+=c.rain*c.area*c.eff/100;
 stock+=supply;if(stock>c.cap){overflow+=stock-c.cap;stock=c.cap;}
 let demand=c.demand*(shape[h]/shapeSum)*(100-reduction)/100;needed+=demand;
 if(stock>=demand){served+=demand;stock-=demand;}else{served+=stock;missing+=demand-stock;stock=0;}
}
return {end:stock,totalUnmet:missing,totalOverflow:overflow,totalServed:served,totalDemand:needed};}
check('24 hourly rows rendered',(elements.rows.innerHTML.match(/<tr>/g)||[]).length===24);
check('Rain capture is 840 L',close(baseline.baseline.rain,840));
for(const [key,reduction] of [['baseline',0],['conservation',20]]){
 let ref=reference(defaults,reduction);
 for(const [field,expected] of Object.entries(ref))check(key+' '+field+' matches independent ledger',close(baseline[key][field],expected));
 check(key+' stock remains within tank bounds',baseline[key].rows.every(r=>r.closed>=-1e-8&&r.closed<=4000+1e-8));
 check(key+' has conserved mass',Math.abs(baseline[key].residual)<1e-7);
}
check('Conservation demonstrably reduces unmet demand',baseline.baseline.totalUnmet>baseline.conservation.totalUnmet);
let zero=update({cap:100,init:0,demand:240,recharge:0,rain:0,save:0});
check('No supply and empty tank gives total unmet 240 L',close(zero.baseline.totalUnmet,240));
let over=update({cap:100,init:100,demand:0,recharge:240,rain:0,save:0});
check('Full tank and no demand gives 240 L overflow',close(over.baseline.totalOverflow,240));
check('Full tank and no demand retains 100 L',close(over.baseline.end,100));
update({init:101});check('Initial volume above capacity is rejected',elements.error.textContent.includes('initial volume'));
reset();check('Reset restores scenario',JSON.stringify(result())===JSON.stringify(baseline));
fs.writeFileSync(path.join(dir,'test_results.json'),JSON.stringify({result:'PASS',scope:'Node VM with in-memory DOM fixture; actual HTML script and form-event handlers, not browser-rendering validation',checks:report,demo:baseline},null,2));
console.log(report.length+' PASS; demo baseline unmet '+baseline.baseline.totalUnmet.toFixed(1)+' L; conservation unmet '+baseline.conservation.totalUnmet.toFixed(1)+' L; baseline end '+baseline.baseline.end.toFixed(1)+' L; conservation end '+baseline.conservation.end.toFixed(1)+' L.');
