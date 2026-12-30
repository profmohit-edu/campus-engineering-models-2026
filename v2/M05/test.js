const assert=require('node:assert/strict'), Q=require('./model.js');
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
const same=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<t,a+' != '+b);
const def=()=>JSON.parse(JSON.stringify(Q.DEFAULT));
test('Original max-min fixture equal',()=>assert.deepEqual(Q.allocate([40,50,15,65,25],[1,1,1,1,1],100),[21.25,21.25,15,21.25,21.25]));
test('Original weighted max-min fixture',()=>assert.deepEqual(Q.allocate([40,50,15,65,25],[3,1,4,1,1],100),[40,15,15,15,15]));
test('Demand cap and nonnegative allocations',()=>{let a=Q.allocate([1,0,2],[1,3,5],99);assert.deepEqual(a,[1,0,2])});
test('Uniform fairness',()=>same(Q.fairness([.2,.2,.2]),1));
test('Both policy traces conserve traffic each interval',()=>{for(let kind of ['equal','weighted']){let o=def(),r=Q.simulate(o,kind);for(let h of r.history){assert.ok(h.served<=o.capacity+1e-8);for(let a of h.rows){same(a.start+a.arrival,a.served+a.end+a.dropped);assert.ok(a.end>=0&&a.end<=o.buffer+1e-8);assert.ok(a.delay===null||a.delay>=o.baseDelay);}}}});
test('Finite queue cap with zero buffer',()=>{let o=def();o.buffer=0;let r=Q.simulate(o,'weighted');assert.equal(r.summary.backlog,0);assert.ok(r.summary.loss>0);same(r.summary.delay,o.baseDelay)});
test('Spare capacity and variable bursts',()=>{let o=def();o.capacity=500;let r=Q.simulate(o,'equal');same(r.summary.backlog,0);same(r.summary.loss,0);same(r.summary.delay,o.baseDelay);same(r.summary.jitter,0);assert.equal(r.summary.met,r.summary.targets)});
test('One-step allocation matches independent water-level reference',()=>{let d=[7,12,70,18,80],w=[1,2,4,3,2],c=40,low=0,high=100;for(let i=0;i<100;i++){let m=(low+high)/2;if(d.reduce((s,x,i)=>s+Math.min(x,w[i]*m),0)>c)high=m;else low=m};Q.allocate(d,w,c).forEach((x,i)=>same(x,Math.min(d[i],w[i]*low)))});
test('Invalid target is rejected',()=>{let o=def();o.flows[0].target=41;assert.throws(()=>Q.simulate(o,'equal'),/Invalid/)});
test('Invalid duration/capacity rejected',()=>{let o=def();o.steps=1;assert.throws(()=>Q.validate(o));o=def();o.capacity=NaN;assert.throws(()=>Q.validate(o))});
test('No traffic reports undefined fairness/delay',()=>{let o=def();o.flows.forEach(f=>{f.target=f.demand=0});let r=Q.simulate(o,'weighted');assert.equal(r.summary.fairness,null);assert.equal(r.summary.delay,null);assert.equal(r.summary.loss,0)});
console.log(n+' checks passed');for(let k of ['equal','weighted'])console.log(k,JSON.stringify(Q.simulate(def(),k).summary));
