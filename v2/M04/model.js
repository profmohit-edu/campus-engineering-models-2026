(function(root,factory){const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api; else root.WaterModel=api})(typeof globalThis==='object'?globalThis:this,function(){
"use strict";
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const weights=[1,1,1,1,1,2,4,5,6,7,7,7,7,6,6,6,6,5,4,3,2,2,1,1]; const weightSum=weights.reduce((a,b)=>a+b,0);
const defaults=()=>({capacity:4000,initial:2400,area:140,capture:75,conservation:20,leak:8,repair:75,days:[
{day:'Mon',demand:6400,supply:4300,rain:8,hour:13},{day:'Tue',demand:6600,supply:4300,rain:0,hour:13},{day:'Wed',demand:6200,supply:4300,rain:3,hour:15},{day:'Thu',demand:6800,supply:4300,rain:0,hour:13},{day:'Fri',demand:6500,supply:4300,rain:12,hour:12},{day:'Sat',demand:4000,supply:3500,rain:0,hour:13},{day:'Sun',demand:3000,supply:3000,rain:0,hour:13}
]});
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const range=(x,a,b,int=false)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b&&(!int||Number.isInteger(x));
function validate(x){assert(range(x.capacity,1,10000000),'Tank capacity must be 1–10,000,000 L.');assert(range(x.initial,0,x.capacity),'Opening water must be between zero and tank capacity.');assert(range(x.area,0,100000),'Catchment area must be 0–100,000 m².');assert(range(x.capture,0,100),'Capture efficiency must be 0–100%.');assert(range(x.conservation,0,100),'Conservation must be 0–100%.');assert(range(x.leak,0,100),'Leakage coefficient must be 0–100%.');assert(range(x.repair,0,100),'Repair reduction must be 0–100%.');assert(x.days.length===7&&x.days.every((r,i)=>r.day===days[i]),'Seven daily records required in Monday–Sunday order.');for(const r of x.days){assert(range(r.demand,0,10000000)&&range(r.supply,0,10000000),'Demand and supply must be 0–10,000,000 L/day ('+r.day+').');assert(range(r.rain,0,1000),'Rainfall must be 0–1000 mm/day ('+r.day+').');assert(range(r.hour,0,23,true),'Rain hour must be an integer 0–23 ('+r.day+').');}return true;}
function simulate(x,conservation=0,repair=0){
 validate(x);assert(range(conservation,0,100)&&range(repair,0,100),'Intervention percentages must be between zero and 100.');
 let stock=x.initial;const daily=[],hourly=[],totals={demand:0,supply:0,rain:0,leak:0,overflow:0,served:0,unmet:0,closing:stock,maxResidual:0};
 for(const r of x.days){
  const opening=stock, row={day:r.day,opening,demand:0,supply:0,rain:0,leak:0,overflow:0,served:0,unmet:0,minStock:stock,closing:stock,residual:0};
  for(let h=0;h<24;h++){
   const start=stock,supply=r.supply/24,rain=h===r.hour?r.rain*x.area*x.capture/100:0,demand=r.demand*(1-conservation/100)*weights[h]/weightSum;
   const before=start+supply+rain,overflow=Math.max(0,before-x.capacity),capped=Math.min(x.capacity,before);
   // Leakage here is a linear hourly fraction of current stock, not a pressure model.
   const leakage=capped*x.leak/100*(1-repair/100)/24;
   const available=Math.max(0,capped-leakage),served=Math.min(available,demand),unmet=demand-served;
   stock=available-served;
   row.demand+=demand;row.supply+=supply;row.rain+=rain;row.leak+=leakage;row.overflow+=overflow;row.served+=served;row.unmet+=unmet;row.minStock=Math.min(row.minStock,stock);
   hourly.push({day:r.day,hour:h,opening:start,supply,rain,leak:leakage,overflow,demand,served,unmet,closing:stock});
  }
  row.closing=stock;row.residual=opening+row.supply+row.rain-row.overflow-row.leak-row.served-stock;
  daily.push(row);
  for(const k of ['demand','supply','rain','leak','overflow','served','unmet'])totals[k]+=row[k];
  totals.maxResidual=Math.max(totals.maxResidual,Math.abs(row.residual));
 }
 totals.closing=stock;totals.residual=x.initial+totals.supply+totals.rain-totals.overflow-totals.leak-totals.served-stock;
 return {daily,hourly,totals};
}
function compare(x){validate(x);const baseline=simulate(x,0,0), conservationOnly=simulate(x,x.conservation,0),repairOnly=simulate(x,0,x.repair),combined=simulate(x,x.conservation,x.repair);const options=[{label:'Baseline',result:baseline},{label:'Conservation only',result:conservationOnly},{label:'Leak repair only',result:repairOnly},{label:'Combined intervention',result:combined}];
 const recommendation=[...options].sort((a,b)=>a.result.totals.unmet-b.result.totals.unmet||a.result.totals.leak-b.result.totals.leak)[0];return {baseline,conservationOnly,repairOnly,combined,options,recommendation:recommendation.label};}
function exportCsv(result){
 const columns=['scenario','day','opening','supply','rain','demand','leak','overflow','served','unmet','closing','minStock','residual'];
 const rows=result.options.flatMap(o=>o.result.daily.map(r=>({scenario:o.label,...r})));
 return [columns.join(','),...rows.map(r=>columns.map(k=>typeof r[k]==='number'?r[k].toFixed(6):'"'+r[k]+'"').join(','))].join('\r\n');
}
return {days,defaults,validate,simulate,compare,exportCsv};
});
