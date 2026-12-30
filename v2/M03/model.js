(function(root,factory){const api=factory(); if(typeof module==='object'&&module.exports)module.exports=api; else root.LabModel=api})(typeof globalThis==='object'?globalThis:this,function(){
"use strict";
const days=['Mon','Tue','Wed','Thu','Fri'];
const slots=['09:00','11:00','14:00','16:00'];
const defaultRooms=[
{id:'Lab-A',capacity:60,kind:'GPU',base:3,per:.085,closed:''},
{id:'Lab-B',capacity:45,kind:'General',base:1.8,per:.045,closed:'Wed@14:00'},
{id:'Lab-C',capacity:32,kind:'GPU',base:1.6,per:.055,closed:'Fri@11:00'},
{id:'Lab-D',capacity:40,kind:'General',base:1.4,per:.040,closed:''}
];
const defaultFaculty=[
{id:'F01',unavailable:'Tue@16:00'}, {id:'F02',unavailable:'Fri@09:00'}, {id:'F03',unavailable:'Mon@14:00'}, {id:'F04',unavailable:'Wed@09:00'}, {id:'F05',unavailable:'Thu@11:00'}
];
const defaultClasses=[
['C01','Mon','09:00','F01',28,'General'],['C02','Mon','09:00','F02',22,'GPU'],['C03','Mon','14:00','F04',40,'General'],
['C04','Tue','11:00','F03',32,'GPU'],['C05','Tue','11:00','F05',36,'General'],['C06','Tue','16:00','F04',25,'General'],
['C07','Wed','09:00','F01',42,'General'],['C08','Wed','09:00','F02',24,'GPU'],['C09','Wed','14:00','F05',32,'General'],
['C10','Thu','11:00','F02',45,'GPU'],['C11','Thu','11:00','F04',30,'General'],['C12','Thu','16:00','F01',30,'GPU'],
['C13','Fri','09:00','F03',26,'General'],['C14','Fri','11:00','F05',24,'GPU'],['C15','Fri','11:00','F02',32,'General']
].map(([id,day,slot,faculty,seats,kind])=>({id,day,slot,faculty,seats,kind}));
const defaults=()=>({rooms:defaultRooms.map(x=>({...x})),faculty:defaultFaculty.map(x=>({...x})),classes:defaultClasses.map(x=>({...x})),tariffs:[8,8,12,12]});
const key=(day,slot)=>day+'@'+slot;
const validity=(value,min,max,integer=false)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max&&(!integer||Number.isInteger(value));
const assert=(condition,message)=>{if(!condition)throw Error(message)};
const validID=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,30}$/.test(s);
function blocked(s){if(!s)return [];return s.split(';').map(x=>x.trim()).filter(Boolean)}
function checkBlocked(s){return blocked(s).every(x=>{const p=x.split('@');return p.length===2&&days.includes(p[0])&&slots.includes(p[1])})}
function validate(data){
 const {rooms,faculty,classes,tariffs}=data;
 assert(rooms.length>=1&&rooms.length<=12,'Use 1–12 room records.');
 assert(faculty.length>=1&&faculty.length<=60,'Use 1–60 faculty records.');
 assert(classes.length>=1&&classes.length<=120,'Use 1–120 class records.');
 for(const [rows,name] of [[rooms,'Room'],[faculty,'Faculty'],[classes,'Class']]){
  assert(rows.every(x=>validID(x.id)),name+' IDs must contain only letters, numbers, underscore or hyphen (1–30 chars).');
  assert(new Set(rows.map(x=>x.id)).size===rows.length,name+' IDs must be unique.');
 }
 assert(tariffs.length===4&&tariffs.every(x=>validity(x,0,1000)),'Every tariff must be 0–1000 INR/kWh.');
 rooms.forEach(r=>{assert(validity(r.capacity,1,500,true),'Invalid capacity for '+r.id);assert(['GPU','General'].includes(r.kind),'Room type must be GPU or General.');assert(validity(r.base,0,100)&&validity(r.per,0,10),'Power values must be within 0–100 base kW and 0–10 kW/seat.');assert(checkBlocked(r.closed),'Invalid room closure for '+r.id)});
 faculty.forEach(r=>assert(checkBlocked(r.unavailable),'Invalid faculty unavailability for '+r.id));
 classes.forEach(c=>{assert(days.includes(c.day)&&slots.includes(c.slot),'Unknown day/time for '+c.id);assert(faculty.some(f=>f.id===c.faculty),'Unknown faculty for '+c.id);assert(validity(c.seats,1,500,true),'Invalid class size for '+c.id);assert(['GPU','General'].includes(c.kind),'Class type must be GPU or General.')});
 return true;
}
function optimize(data){
 validate(data); const {rooms,faculty,classes,tariffs}=data;
 const problems=[], groups=[];
 let assigned=[],baseline=[],cost=0,energy=0,baseCost=0,baseEnergy=0,visited=0;
 for(const day of days){for(const slot of slots){
  const batch=classes.filter(c=>c.day===day&&c.slot===slot);
  if(!batch.length)continue;
  const k=key(day,slot), rate=tariffs[slots.indexOf(slot)], groupProblems=[];
  const known=new Set();
  for(const c of batch){
   if(known.has(c.faculty))groupProblems.push('Faculty '+c.faculty+' is double-booked at '+k+'.');
   known.add(c.faculty);
   if(blocked(faculty.find(f=>f.id===c.faculty).unavailable).includes(k))groupProblems.push('Faculty '+c.faculty+' is unavailable at '+k+' ('+c.id+').');
  }
  const eligible=batch.map(c=>rooms.filter(r=>r.capacity>=c.seats&&(c.kind==='General'||r.kind==='GPU')&&!blocked(r.closed).includes(k)));
  eligible.forEach((list,i)=>{if(!list.length)groupProblems.push('No eligible room for '+batch[i].id+' at '+k+'.')});
  if(batch.length>rooms.length)groupProblems.push('More simultaneous classes than rooms at '+k+'.');
  if(groupProblems.length){problems.push(...groupProblems);continue;}
  // Bitmask DP gives optimal assignment for this independent fixed slot; lexicographic ties preserve room order.
  const memo=new Map();
  function solve(i,mask){
    if(i===batch.length)return {score:0,kwh:0,rooms:[]};
    const state=i+':'+mask;if(memo.has(state))return memo.get(state);visited++;
    let best=null;
    for(const r of eligible[i]){
      const j=rooms.indexOf(r);if(mask&(1<<j))continue;
      const next=solve(i+1,mask|(1<<j));if(!next)continue;
      const e=(r.base+r.per*batch[i].seats)*2;
      const candidate={score:e*rate+next.score,kwh:e+next.kwh,rooms:[r,...next.rooms]};
      if(!best||candidate.score<best.score-1e-9||(Math.abs(candidate.score-best.score)<1e-9&&candidate.kwh<best.kwh-1e-9))best=candidate;
    }
    memo.set(state,best);return best;
  }
  const failedFirst=new Set();
  function first(i,used){
    if(i===batch.length)return [];
    const state=i+":"+rooms.reduce((mask,r,j)=>used.has(r.id)?mask|(1<<j):mask,0);if(failedFirst.has(state))return null;
    for(const r of eligible[i]){
      if(used.has(r.id))continue;
      used.add(r.id);const result=first(i+1,used);used.delete(r.id);if(result)return [r,...result];
    }
    failedFirst.add(state);return null;
  }
  const best=solve(0,0), initial=best?first(0,new Set()):null;
  if(!best||!initial){problems.push('No distinct-room assignment possible at '+k+'.');continue;}
  const make=(c,r)=>({...c,room:r.id,kwh:(r.base+r.per*c.seats)*2,cost:(r.base+r.per*c.seats)*2*rate,rate});
  const optRows=batch.map((c,i)=>make(c,best.rooms[i])),initialRows=batch.map((c,i)=>make(c,initial[i]));
  assigned.push(...optRows);baseline.push(...initialRows);
  groups.push({day,slot,baselineCost:initialRows.reduce((s,r)=>s+r.cost,0),optimizedCost:best.score,baselineKwh:initialRows.reduce((s,r)=>s+r.kwh,0),optimizedKwh:best.kwh});
 }}
 if(problems.length)return {feasible:false,problems,assigned:[],groups:[],visited};
 for(const r of assigned){cost+=r.cost;energy+=r.kwh}
 for(const r of baseline){baseCost+=r.cost;baseEnergy+=r.kwh}
 return {feasible:true,problems:[],assigned,baseline,groups,cost,energy,baseCost,baseEnergy,saving:baseCost-cost,savingPct:baseCost?100*(baseCost-cost)/baseCost:null,visited};
}
function csv(rows,columns){const safe=v=>'"'+String(v??'').replace(/"/g,'""')+'"';return [columns.map(safe).join(','),...rows.map(r=>columns.map(c=>safe(r[c])).join(','))].join('\r\n')}
function parseArea(text,kind){
 const fields={rooms:['id','capacity','kind','base','per','closed'],faculty:['id','unavailable'],classes:['id','day','slot','faculty','seats','kind']}[kind];
 return text.split(/\r?\n/).filter(line=>line.trim()).map((line,i)=>{
  const cells=line.split(',').map(x=>x.trim());assert(cells.length===fields.length,`${kind} line ${i+1}: expected ${fields.length} comma-separated fields.`);
  const obj={};fields.forEach((f,j)=>{if(['capacity','base','per','seats'].includes(f)){assert(cells[j]!=='',`${kind} line ${i+1}: missing numeric field.`);obj[f]=Number(cells[j]);}else obj[f]=cells[j]});return obj;
 });
}
function toArea(rows,kind){const fields={rooms:['id','capacity','kind','base','per','closed'],faculty:['id','unavailable'],classes:['id','day','slot','faculty','seats','kind']}[kind];return rows.map(r=>fields.map(f=>r[f]).join(',')).join('\n')}
return {days,slots,defaults,optimize,validate,csv,parseArea,toArea};
});
