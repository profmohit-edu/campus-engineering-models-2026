(function(root){
'use strict';
const DEFAULT={capacity:100,steps:12,buffer:100,baseDelay:8,profile:'campus',flows:[
 {name:'Video class',demand:40,weight:3,target:30,pattern:'lecture'},
 {name:'Research sync',demand:50,weight:1,target:15,pattern:'burst'},
 {name:'ERP access',demand:15,weight:4,target:10,pattern:'steady'},
 {name:'Lab downloads',demand:65,weight:1,target:20,pattern:'burst'},
 {name:'Guest Wi-Fi',demand:25,weight:1,target:5,pattern:'wave'}]};
const profiles={steady:[1],lecture:[.8,1.2,1.4,1.2,1,.8],burst:[.45,.6,1.5,1.8,.8,.85],wave:[.7,.9,1.25,1.3,1.1,.75]};
function validate(o){
 if(!Number.isFinite(o.capacity)||o.capacity<1||o.capacity>500)throw Error('Capacity must be between 1 and 500 Mbps.');
 if(!Number.isInteger(o.steps)||o.steps<2||o.steps>60)throw Error('Duration must be a whole number from 2 to 60 seconds.');
 if(!Number.isFinite(o.buffer)||o.buffer<0||o.buffer>800)throw Error('Queue storage must be 0–800 Mbit per client.');
 if(!Number.isFinite(o.baseDelay)||o.baseDelay<0||o.baseDelay>100)throw Error('Base delay must be 0–100 ms.');
 if(!['campus','steady'].includes(o.profile))throw Error('Unknown scenario.');
 if(!Array.isArray(o.flows)||o.flows.length!==5)throw Error('Exactly five synthetic clients are required.');
 for(const f of o.flows){if(!Number.isFinite(f.demand)||f.demand<0||f.demand>300||!Number.isFinite(f.target)||f.target<0||f.target>f.demand||!Number.isFinite(f.weight)||f.weight<=0||f.weight>10||!profiles[f.pattern])throw Error('Invalid '+f.name+': demand 0–300, target ≤ demand, weight > 0 and ≤ 10.');}
}
function allocate(d,w,C){
 let q=d.map(()=>0),active=d.map((x,i)=>i).filter(i=>d[i]>0),left=C;
 while(active.length&&left>1e-10){let level=left/active.reduce((s,i)=>s+w[i],0);let capped=active.filter(i=>d[i]-q[i]<=level*w[i]+1e-10);
 if(!capped.length){for(let i of active)q[i]+=level*w[i];left=0;break;}
 for(let i of capped){let delta=d[i]-q[i];q[i]+=delta;left-=delta;}
 active=active.filter(i=>!capped.includes(i));}
 return q;
}
function fairness(frac){let a=frac.reduce((s,x)=>s+x,0),b=frac.reduce((s,x)=>s+x*x,0);return b?a*a/(frac.length*b):null;}
function simulate(o,kind){
 validate(o);let queue=o.flows.map(()=>0),history=[],weights=o.flows.map(f=>kind==='equal'?1:f.weight),previous=o.flows.map(()=>null);
 for(let t=0;t<o.steps;t++){
  const arrival=o.flows.map(f=>f.demand*(o.profile==='steady'?1:profiles[f.pattern][t%profiles[f.pattern].length]));
  const offered=arrival.map((x,i)=>x+queue[i]);const served=allocate(offered,weights,o.capacity);
  let rows=o.flows.map((f,i)=>{let start=queue[i],raw=Math.max(0,offered[i]-served[i]),end=Math.min(o.buffer,raw),dropped=Math.max(0,raw-end);
   // Fluid queue model: estimate waiting delay from residual Mbit and current served Mbit/s.
   // Null when more backlog exists but no current service; this is not a packet timing trace.
   const delay=end===0?(arrival[i]>0||served[i]>0?o.baseDelay:null):served[i]>1e-9?o.baseDelay+1000*end/served[i]:null;
   const jitter=delay!==null&&previous[i]!==null?Math.abs(delay-previous[i]):null;
   previous[i]=delay;queue[i]=end;const target=Math.min(f.target,arrival[i]);
   return {t:t+1,name:f.name,arrival:arrival[i],start,offered:offered[i],served:served[i],end,dropped,delay,jitter,target,met:target>0?served[i]+1e-9>=target:null};});
  history.push({t:t+1,rows,arrival:arrival.reduce((s,x)=>s+x,0),served:served.reduce((s,x)=>s+x,0),backlog:queue.reduce((s,x)=>s+x,0),loss:rows.reduce((s,r)=>s+r.dropped,0),fairness:fairness(rows.filter(r=>r.offered>0).map(r=>r.served/r.offered))});
 }
 const all=history.flatMap(h=>h.rows),valid=all.filter(r=>r.met!==null),finite=all.filter(r=>r.delay!==null),j=all.filter(r=>r.jitter!==null);
 let sum=(a,k)=>a.reduce((s,r)=>s+r[k],0);let avg=(a,k)=>a.length?sum(a,k)/a.length:null;const fair=history.filter(h=>h.fairness!==null);
 return {kind,history,summary:{util:100*sum(history,'served')/(o.steps*o.capacity),met:valid.filter(r=>r.met).length,targets:valid.length,loss:sum(history,'loss'),backlog:history.at(-1).backlog,delay:avg(finite,'delay'),jitter:avg(j,'jitter'),fairness:avg(fair,'fairness')},clients:o.flows.map((f,i)=>{let a=history.map(h=>h.rows[i]);let valid=a.filter(r=>r.met!==null);return {name:f.name,arrival:sum(a,'arrival'),served:sum(a,'served'),loss:sum(a,'dropped'),remaining:a.at(-1).end,delay:avg(a.filter(r=>r.delay!==null),'delay'),jitter:avg(a.filter(r=>r.jitter!==null),'jitter'),met:valid.filter(r=>r.met).length,targets:valid.length};})};
}
const api={DEFAULT,validate,allocate,fairness,simulate,profiles}; if(typeof module!=='undefined')module.exports=api;else root.QOS=api;
})(typeof window!=='undefined'?window:globalThis);
