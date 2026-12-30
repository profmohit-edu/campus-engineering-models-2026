(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.QueueModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const profiles={uniform:[1,1,1,1],morning:[3.2,0.5,0.2,0.1],double:[1.8,0.2,1.8,0.2],late:[0.1,0.2,0.5,3.2]};
function validate(p){
 const checks=[['customers',1,600,true],['window',15,720,true],['desks',1,12,true],['service',0.25,30,false],['priorityShare',0,100,true],['waitTarget',0,120,false],['coverage',0,100,false]];
 for(const [key,min,max,int] of checks){const v=p[key];if(!Number.isFinite(v)||v<min||v>max||(int&&!Number.isInteger(v)))throw Error(key+' must be '+min+'–'+max+(int?' (whole number)':''));}
 if(!Object.hasOwn(profiles,p.profile)||!['fcfs','priority'].includes(p.discipline))throw Error('Invalid scenario profile or queue policy.');
}
function arrivals(p){
 validate(p); const weights=profiles[p.profile], sum=weights.reduce((a,b)=>a+b,0), step=p.window/weights.length;
 return Array.from({length:p.customers},(_,i)=>{const target=i/p.customers*sum;let bucket=0,before=0;while(bucket<weights.length-1&&target>=before+weights[bucket])before+=weights[bucket++];const at=step*(bucket+(target-before)/weights[bucket]);
 const priority=Math.floor((i+1)*p.priorityShare/100)>Math.floor(i*p.priorityShare/100);const duration=p.service*[1,0.75,1.25,1.1,0.9][i%5];
 return {id:i+1,at,duration,priority};});
}
function quantile(sorted,q){return sorted.length?sorted[Math.max(0,Math.ceil(q*sorted.length)-1)]:0;}
function summary(rows,p,desks){const waits=rows.map(r=>r.wait).sort((a,b)=>a-b),clearance=Math.max(...rows.map(r=>r.end),0),busy=rows.reduce((a,r)=>a+r.duration,0),met=rows.filter(r=>r.wait<=p.waitTarget+1e-9).length;
 const mean=a=>a.length?a.reduce((s,r)=>s+r.wait,0)/a.length:0;
 const priority=rows.filter(r=>r.priority),normal=rows.filter(r=>!r.priority);
 return {mean:mean(rows),p95:quantile(waits,.95),max:waits.at(-1)||0,met,missed:rows.length-met,coverage:100*met/rows.length,clearance,utilization:100*busy/(desks*Math.max(clearance,p.window)),servedByClose:rows.filter(r=>r.end<=p.window+1e-9).length,priorityMean:mean(priority),normalMean:mean(normal),priorityCount:priority.length};}
function simulate(p,desks=p.desks){
 validate(p);if(!Number.isInteger(desks)||desks<1||desks>12)throw Error('Desks must be 1–12.');
 const source=arrivals(p); const free=Array(desks).fill(0),waiting=[],rows=[];let i=0,peak=0;
 while(i<source.length||waiting.length){
 let desk=free.indexOf(Math.min(...free)), now=free[desk];
 if(!waiting.length&&i<source.length&&source[i].at>now)now=source[i].at;
 while(i<source.length&&source[i].at<=now+1e-9)waiting.push(source[i++]);
 peak=Math.max(peak,waiting.length);
 if(!waiting.length)continue;
 let choice=0;
 if(p.discipline==='priority'){const idx=waiting.findIndex(c=>c.priority);if(idx>=0)choice=idx;}
 const c=waiting.splice(choice,1)[0],start=Math.max(c.at,now),end=start+c.duration;free[desk]=end;
 rows.push({...c,desk:desk+1,start,end,wait:start-c.at});
 }
 rows.sort((a,b)=>a.id-b.id);
 return {rows,summary:{...summary(rows,p,desks),peak}};
}
function plan(p){const scenario=simulate(p),staffing=Array.from({length:12},(_,i)=>({desks:i+1,...simulate(p,i+1).summary}));const recommendation=staffing.find(s=>s.coverage+1e-9>=p.coverage)||null;
 const alternative=simulate({...p,discipline:p.discipline==='priority'?'fcfs':'priority'});
 return {...scenario,staffing,recommendation,alternative};
}
function csv(rows){return ['customer_id,arrival_min,priority,service_min,desk,start_min,end_min,wait_min',...rows.map(r=>[r.id,r.at.toFixed(3),r.priority?'yes':'no',r.duration.toFixed(3),r.desk,r.start.toFixed(3),r.end.toFixed(3),r.wait.toFixed(3)].join(','))].join('\n');}
return {validate,arrivals,simulate,plan,csv,profiles};
});
