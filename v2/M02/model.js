(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BackupModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const paths=['local','cloud','offline'];const failures=['site','local','wan','cloud','offline'];
const dependencies={local:['site','local'],cloud:['wan','cloud'],offline:['offline']};
const labels={local:'Local copy',cloud:'Cloud copy',offline:'Offline copy'};
function validate(p){
 for(const [key,min,max] of [['rto',1,1440],['rpo',0,720],['detection',0,240],['budget',0,10000000]])if(!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw Error(key+' must be between '+min+' and '+max+'.');
 if(!Array.isArray(p.copies)||p.copies.length!==3||paths.some(key=>!p.copies.some(c=>c.id===key)))throw Error('Three unique copy definitions are required.');
 for(const c of p.copies){for(const [key,min,max] of [['age',0,720],['restore',1,1440],['cost',0,1000000]])if(!Number.isFinite(c[key])||c[key]<min||c[key]>max)throw Error(labels[c.id]+' '+key+' must be between '+min+' and '+max+'.');if(typeof c.enabled!=='boolean')throw Error('Invalid copy state.');}
}
function drill(p,broken=[]){
 validate(p);if(broken.some(k=>!failures.includes(k)))throw Error('Unknown failure toggle.');
 const considered=p.copies.map(c=>{const missing=dependencies[c.id].filter(k=>broken.includes(k));const available=c.enabled&&!missing.length,total=p.detection+c.restore,meets=available&&total<=p.rto&&c.age<=p.rpo;return {...c,available,total,meets,missing,withinRTO:total<=p.rto,withinRPO:c.age<=p.rpo};});
 const order=(a,b)=>a.total-b.total||a.age-b.age||paths.indexOf(a.id)-paths.indexOf(b.id), candidates=considered.filter(c=>c.available).sort(order),eligible=candidates.filter(c=>c.meets),chosen=eligible[0]||candidates[0]||null;
 const timeline=chosen?[{name:'Detect & declare',start:0,end:p.detection},{name:'Locate copy',start:p.detection,end:p.detection+chosen.restore*.2},{name:'Recover workload',start:p.detection+chosen.restore*.2,end:p.detection+chosen.restore*.85},{name:'Verify restored state',start:p.detection+chosen.restore*.85,end:chosen.total}]:[];
 return {broken:[...broken],considered,chosen,timeline,viable:candidates.length>0,met:!!eligible.length};
}
function scenarioSet(){return Array.from({length:32},(_,mask)=>failures.filter((_,i)=>mask&(1<<i)));}
function evaluate(p){validate(p);const drills=scenarioSet().map(b=>drill(p,b));return{drills,viable:drills.filter(d=>d.viable).length,met:drills.filter(d=>d.met).length,cost:p.copies.filter(c=>c.enabled).reduce((a,c)=>a+c.cost,0)};}
function compare(p){validate(p);const options=Array.from({length:7},(_,i)=>{const mask=i+1;const plan={...p,copies:p.copies.map(c=>({...c,enabled:!!(mask&(1<<paths.indexOf(c.id)))}))},result=evaluate(plan);return{ids:paths.filter((_,j)=>mask&(1<<j)),name:paths.filter((_,j)=>mask&(1<<j)).map(id=>labels[id]).join(' + '),...result,affordable:result.cost<=p.budget};});
 const recommended=options.filter(o=>o.affordable).sort((a,b)=>b.met-a.met||b.viable-a.viable||a.cost-b.cost||a.name.localeCompare(b.name))[0]||null;
 return{options,recommended};
}
function csv(drills){return ['failures,selected_copy,recovery_minutes,data_age_hours,target_status',...drills.map(d=>[(d.broken.join(';')||'none'),d.chosen?.id||'none',d.chosen?.total??'',d.chosen?.age??'',d.met?'met':d.viable?'missed':'unrecoverable'].join(','))].join('\n');}
return {validate,drill,evaluate,compare,csv,paths,labels,failures};
});
