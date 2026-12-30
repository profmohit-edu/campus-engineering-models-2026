(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('node:crypto').webcrypto:root.crypto);if(typeof module==='object'&&module.exports)module.exports=api;else root.Ledger=api})(typeof globalThis!=='undefined'?globalThis:this,function(cryptoAPI){
'use strict';
const GENESIS='0'.repeat(64),ROLES={requester:'Requester',reviewer:'Reviewer',steward:'Records steward',auditor:'Auditor'},PURPOSES=['Course feedback','Research survey','Newsletter','Lab usability study'];
function canon(v){if(Array.isArray(v))return '['+v.map(canon).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';return JSON.stringify(v);}
async function sha(v){if(!cryptoAPI?.subtle)throw Error('SHA-256 requires Web Crypto (HTTPS or localhost).');let buf=await cryptoAPI.subtle.digest('SHA-256',new TextEncoder().encode(canon(v)));return Array.from(new Uint8Array(buf),b=>b.toString(16).padStart(2,'0')).join('');}
const today=(d=new Date())=>d.toISOString().slice(0,10);
function dateShift(day,n){let d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function validDate(d){if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const x=new Date(d+'T00:00:00Z');return Number.isFinite(+x)&&today(x)===d;}
function days(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);}
const nowISO=()=>new Date().toISOString();
function apply(records,a,at){const day=today(new Date(at)),r=records.find(x=>x.id===a.recordId);
 if(a.kind==='REQUEST'){
  if(a.role!=='requester')throw Error('Only the demo Requester role can register a request.');
  if(!/^DEMO-\d{3,6}$/.test(a.code||''))throw Error('Use a fictional participant code DEMO-###.');
  if(!PURPOSES.includes(a.purpose))throw Error('Choose a supported purpose.');
  if(!validDate(a.expiry)||a.expiry<day||!validDate(a.retention)||a.retention<a.expiry)throw Error('Expiry must not precede registration, and retention date must be on or after expiry.');
  if(records.some(x=>x.id===a.recordId))throw Error('Duplicate record ID.');
  if(records.some(x=>x.code===a.code&&x.purpose===a.purpose&&['Pending','Approved'].includes(x.state)&&x.expiry>=day&&!x.revoked))throw Error('A pending or current approved request already exists for this code and purpose.');
  records.push({id:a.recordId,code:a.code,purpose:a.purpose,created:day,expiry:a.expiry,retention:a.retention,state:'Pending',approved:null,rejected:null,revoked:null,closed:null});return;
 }
 if(!r)throw Error('Record not found.');
 if(a.kind==='APPROVE'||a.kind==='REJECT'){
  if(a.role!=='reviewer')throw Error('Only the demo Reviewer role may approve or reject.');
  if(r.state!=='Pending')throw Error('Only pending requests can be reviewed.');
  if(a.kind==='APPROVE'&&day>r.expiry)throw Error('Expired request cannot be approved.');
  r.state=a.kind==='APPROVE'?'Approved':'Rejected';r.approved=a.kind==='APPROVE'?day:null;r.rejected=a.kind==='REJECT'?day:null;return;
 }
 if(a.kind==='REVOKE'){
  if(a.role!=='steward')throw Error('Only the demo Records steward role may revoke an approval.');
  if(r.state!=='Approved'||r.revoked)throw Error('Only a currently unrevoked approved record can be revoked.');
  r.revoked=day;r.state='Revoked';return;
 }
 if(a.kind==='DISPOSE_REVIEW'){
  if(a.role!=='steward')throw Error('Only the demo Records steward role may record a disposition review.');
  if(r.closed)throw Error('Disposition review already recorded.');
  if(day<r.retention)throw Error('Retention due date has not arrived.');
  r.closed=day;return;
 }
 throw Error('Unknown event action.');
}
function payload(a){let p={kind:a.kind,role:a.role,recordId:a.recordId,reason:String(a.reason||'').trim()};if(!Object.keys(ROLES).includes(p.role))throw Error('Invalid demonstration role.');if(p.reason.length<3||p.reason.length>120)throw Error('Enter a fictional justification (3–120 characters).');if(p.kind==='REQUEST')Object.assign(p,{code:String(a.code||'').trim().toUpperCase(),purpose:a.purpose,expiry:a.expiry,retention:a.retention});if(!/^R\d{3,6}$/.test(p.recordId||''))throw Error('Invalid record ID.');return p;}
function replay(events){let records=[];for(const e of events)apply(records,e.action,e.at);return records;}
async function verify(events){
 if(!Array.isArray(events))return {ok:false,at:0,message:'History is not an event list.'};
 let prev=GENESIS,records=[];
 for(let i=0;i<events.length;i++){const e=events[i];
  try{if(e.seq!==i+1||e.prevHash!==prev||typeof e.at!=='string'||!Number.isFinite(Date.parse(e.at))||(i&&Date.parse(e.at)<Date.parse(events[i-1].at)))throw Error('Broken sequence, timestamp or previous-hash link.');
   const p=payload(e.action);if(canon(p)!==canon(e.action))throw Error('Action shape is invalid.');
   if(await sha({seq:e.seq,at:e.at,prevHash:e.prevHash,action:e.action})!==e.hash)throw Error('Stored hash does not match event payload.');
   apply(records,e.action,e.at);prev=e.hash;
  }catch(error){return {ok:false,at:i+1,message:error.message};}
 }
 return {ok:true,at:events.length,message:'All '+events.length+' event hashes, links and transition rules verify.',head:prev,records};
}
async function append(events,a,at=nowISO()){
 const v=await verify(events);if(!v.ok)throw Error('Existing ledger is inconsistent at event '+v.at+'. Verify or reset fictional state.');
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at))||(events.length&&Date.parse(at)<Date.parse(events[events.length-1].at)))throw Error('Invalid event timestamp.');
 const action=payload(a);apply(v.records,action,at);let e={seq:events.length+1,at,prevHash:v.head,action};e.hash=await sha(e);return [...events,e];
}
function stateOf(r,day){
 if(day<r.created)return 'Not yet requested';
 if(r.revoked&&day>=r.revoked)return 'Revoked';
 if(r.rejected&&day>=r.rejected)return 'Rejected';
 if(!r.approved||day<r.approved)return day>r.expiry?'Pending expired':'Pending';
 return day>r.expiry?'Expired':'Active';
}
function evaluate(r,day){let status=stateOf(r,day),remain=days(day,r.expiry),ret=days(day,r.retention),alert=r.closed&&day>=r.closed?'Disposition reviewed':day>=r.retention?'Retention due':ret<=14?'Retention within 14d':status==='Active'&&remain<=14?'Expiry within 14d':status==='Pending expired'?'Pending expired':'No alert';return {...r,status,remain,ret,alert};}
async function seed(day=today()){
 let events=[];
 const addSeed=async(a,d)=>{events=await append(events,a,d+'T10:00:00.000Z')};
 const req=(id,code,purpose,expiry,retention)=>({kind:'REQUEST',role:'requester',recordId:id,code,purpose,expiry,retention,reason:'Synthetic example request'});
 const approve=id=>({kind:'APPROVE',role:'reviewer',recordId:id,reason:'Synthetic review approved'});
 const base=dateShift(day,-60);
 await addSeed(req('R001','DEMO-001',PURPOSES[0],dateShift(day,7),dateShift(day,37)),base);await addSeed(approve('R001'),base);
 await addSeed(req('R002','DEMO-002',PURPOSES[1],dateShift(day,-5),dateShift(day,5)),base);await addSeed(approve('R002'),base);
 await addSeed(req('R003','DEMO-003',PURPOSES[2],dateShift(day,30),dateShift(day,45)),base);await addSeed(approve('R003'),base);
 await addSeed({kind:'REVOKE',role:'steward',recordId:'R003',reason:'Synthetic withdrawal'},dateShift(day,-10));
 await addSeed(req('R004','DEMO-004',PURPOSES[3],dateShift(day,30),dateShift(day,60)),dateShift(day,-1));return events;
}
function csv(rows){return rows.map(r=>r.map(v=>{let p=String(v??'');if(/^[\s]*[=+@-]/.test(p)&&typeof v!=='number')p="'"+p;return '"'+p.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')+'\r\n';}
function exportCSV(records,day){return csv([['id','code','purpose','status','expiry','retention','alert'],...records.map(r=>{let e=evaluate(r,day);return[e.id,e.code,e.purpose,e.status,e.expiry,e.retention,e.alert]})]);}
return {ROLES,PURPOSES,today,dateShift,validDate,days,verify,append,replay,seed,evaluate,stateOf,exportCSV,sha};
});
