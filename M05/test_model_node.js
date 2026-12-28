/* Exercise the actual embedded UI script with a small in-memory DOM fixture.
   This checks logic/event handling; not browser rendering. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=__dirname, html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1],out={};
function make(id,val){let n=val;const o={textContent:'',listeners:{},addEventListener(e,cb){this.listeners[e]=cb},get valueAsNumber(){return Number(n)},set valueAsNumber(v){n=v},get value(){return String(n)},set value(v){n=v}};let h='';Object.defineProperty(o,'innerHTML',{get(){return h},set(v){h=v;if(id==='clients'){for(const m of v.matchAll(/id="([dwt]\d)"[^>]*value="([^"]+)"/g))out[m[1]]=make(m[1],Number(m[2]));}}});return o;}
for(const id of [...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]))out[id]=make(id,id==='capacity'?100:0);
out.scenario.checkValidity=()=>true;
let context={document:{getElementById:id=>out[id]},window:{},console};vm.createContext(context);vm.runInContext(script,context);
const checks=[];const check=(name,ok)=>{if(!ok)throw Error(name);checks.push({name,result:'PASS'})};
const close=(a,b)=>Math.abs(a-b)<1e-7, eq=(a,b)=>a.length===b.length&&a.every((v,i)=>close(v,b[i]));
const result=()=>JSON.parse(JSON.stringify(context.window.lastResults));
const update=obj=>{for(const [k,v] of Object.entries(obj))out[k].valueAsNumber=v;out.scenario.listeners.submit({preventDefault(){}});return result()};
const reset=()=>out.reset.listeners.click();
const baseline=result(),ds=[40,50,15,65,25],ws=[3,1,4,1,1];
const sum=a=>a.reduce((a,b)=>a+b,0);
function ref(d,w,cap){let lo=0,hi=Math.max(...d.map((v,i)=>v/w[i]));for(let j=0;j<100;j++){const m=(lo+hi)/2;if(sum(d.map((v,i)=>Math.min(v,w[i]*m)))<cap)lo=m;else hi=m;}return d.map((v,i)=>Math.min(v,w[i]*hi));}
check('5 client rows rendered',(out.rows.innerHTML.match(/<tr>/g)||[]).length===5);
check('Equal-weight result matches independent bisection',eq(baseline.equal,ref(ds,[1,1,1,1,1],100)));
check('Weighted result matches independent bisection',eq(baseline.weighted,ref(ds,ws,100)));
check('Both allocations conserve 100 Mbps',close(sum(baseline.equal),100)&&close(sum(baseline.weighted),100));
check('Both allocations obey demand caps and non-negativity',baseline.equal.every((x,i)=>x>=0&&x<=ds[i])&&baseline.weighted.every((x,i)=>x>=0&&x<=ds[i]));
check('Equal-weight known solution',eq(baseline.equal,[21.25,21.25,15,21.25,21.25]));
check('Weighted known solution',eq(baseline.weighted,[40,15,15,15,15]));
const fractions=baseline.weighted.map((v,i)=>v/ds[i]);
check('Weighted Jain index matches reference',close(baseline.statsWeighted.fairness,sum(fractions)**2/(fractions.length*sum(fractions.map(v=>v*v)))));
let excess=update({capacity:300});
check('Excess capacity serves all demand',eq(excess.equal,ds)&&eq(excess.weighted,ds));
check('Perfect fulfilment fairness index is 1',close(excess.statsWeighted.fairness,1));
let zero=update({capacity:0});
check('Zero capacity gives zero bandwidth',eq(zero.weighted,[0,0,0,0,0]));
check('Zero capacity fairness undefined, shown as N/A',zero.statsWeighted.fairness===null&&out.jainW.textContent==='N/A');
update({capacity:100,t0:41});check('Target above demand rejected',out.error.textContent.includes('must not exceed'));reset();
let same=update({w0:1,w1:1,w2:1,w3:1,w4:1});
check('Equal weights identical allocation',eq(same.weighted,same.equal));reset();
let none=update({d0:0,t0:0});
check('Zero demand yields zero allocation',none.weighted[0]===0);
check('Zero target excluded from target denominator',none.statsWeighted.targetEligible===4);
reset();check('Reset restores defaults',JSON.stringify(result())===JSON.stringify(baseline));
fs.writeFileSync(path.join(dir,'test_results.json'),JSON.stringify({result:'PASS',scope:'Node VM with in-memory DOM fixture; actual HTML script and form-event handlers, not browser-rendering validation',checks,demo:baseline},null,2));
console.log(checks.length+' PASS; default equal '+JSON.stringify(baseline.equal)+' weighted '+JSON.stringify(baseline.weighted)+' equal fairness '+baseline.statsEqual.fairness.toFixed(3)+' weighted fairness '+baseline.statsWeighted.fairness.toFixed(3));
