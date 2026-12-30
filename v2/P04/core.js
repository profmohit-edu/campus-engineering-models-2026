(function(g){
const states=['In service','Awaiting repair','Reused','Recycled'];
const clone=x=>JSON.parse(JSON.stringify(x));
const clean=(x,max=80)=>String(x??'').trim().slice(0,max);
function normalizeID(value){const id=clean(value,32).toUpperCase();if(!/^[A-Z0-9][A-Z0-9-]{1,19}$/.test(id))throw Error('Use 2–20 letters, digits or hyphens for the asset ID.');return id}
function baseline(){
const a=[
{id:'MON-008',name:'Training monitor',state:'Awaiting repair',location:'Demo repair bench'},
{id:'CPU-014',name:'Training desktop',state:'In service',location:'Demo lab A'},
{id:'KB-006',name:'Training keyboard',state:'Reused',location:'Demo lab B'},
{id:'SW-023',name:'Training switch',state:'Recycled',location:'Fictional recycler'}
];
return {version:2,assets:a, tickets:[{ticket:'T0001',id:'MON-008',fault:'Display connection test',cost:0,status:'Open',opened:'2026-12-27T09:00:00Z',closed:''}],events:[
{time:'2026-12-26T08:00:00Z',id:'MON-008',action:'Registered',from:'—',to:'Demo lab A',state:'In service',reason:'Fictional fixture'},
{time:'2026-12-27T09:00:00Z',id:'MON-008',action:'Repair opened',from:'Demo lab A',to:'Demo repair bench',state:'Awaiting repair',reason:'Display connection test'},
{time:'2026-12-26T08:01:00Z',id:'CPU-014',action:'Registered',from:'—',to:'Demo lab A',state:'In service',reason:'Fictional fixture'},
{time:'2026-12-26T08:02:00Z',id:'KB-006',action:'Registered',from:'—',to:'Demo lab A',state:'In service',reason:'Fictional fixture'},
{time:'2026-12-27T09:10:00Z',id:'KB-006',action:'Return to service',from:'Demo repair bench',to:'Demo lab B',state:'Reused',reason:'Fictional repair'},
{time:'2026-12-26T08:03:00Z',id:'SW-023',action:'Registered',from:'—',to:'Demo stores',state:'In service',reason:'Fictional fixture'},
{time:'2026-12-27T10:00:00Z',id:'SW-023',action:'Recycle handover',from:'Demo stores',to:'Fictional recycler',state:'Recycled',reason:'Fictional handover'}]};
}
function asset(s,id){const found=s.assets.find(a=>a.id===normalizeID(id));if(!found)throw Error('Asset not found. Check the code and try again.');return found}
function add(s,id,name,location,time=new Date().toISOString()){id=normalizeID(id);name=clean(name);location=clean(location);if(!name||!location)throw Error('Asset name and location are required.');if(s.assets.some(a=>a.id===id))throw Error('Duplicate asset ID.');const n=clone(s);n.assets.push({id,name,state:'In service',location});n.events.push({time,id,action:'Registered',from:'—',to:location,state:'In service',reason:'Synthetic asset registration'});return n}
function movement(s,id,action,dest,reason,cost=0,time=new Date().toISOString()){
 const a=asset(s,id); if(a.state==='Recycled')throw Error('Recycled assets are closed; movements are blocked.');dest=clean(dest);reason=clean(reason,200);if(!dest||!reason)throw Error('Destination and reason are required.');let n=clone(s),b=asset(n,id),t=n.tickets.find(x=>x.id===b.id&&x.status==='Open'),state=b.state;
 if(action==='Transfer'){if(t)throw Error('Finish or recycle the open repair ticket before transferring.')}
 else if(action==='Repair opened'){if(t)throw Error('An open repair ticket already exists.');state='Awaiting repair';n.tickets.push({ticket:'T'+String(n.tickets.length+1).padStart(4,'0'),id:b.id,fault:reason,cost:0,status:'Open',opened:time,closed:''})}
 else if(action==='Return to service'){if(!t)throw Error('No open repair ticket for this asset.');cost=Number(cost);if(!Number.isFinite(cost)||cost<0||cost>1000000)throw Error('Enter a non-negative repair cost up to ₹1,000,000.');t.status='Closed—reused';t.cost=cost;t.closed=time;state='Reused'}
 else if(action==='Recycle handover'){if(t){t.status='Closed—recycled';t.closed=time}state='Recycled'}
 else throw Error('Unknown lifecycle operation.');
 n.events.push({time,id:b.id,action,from:b.location,to:dest,state,reason});b.location=dest;b.state=state;return n;
}
function summary(s){return {total:s.assets.length,active:s.assets.filter(x=>x.state==='In service'||x.state==='Reused').length,repairs:s.tickets.filter(t=>t.status==='Open').length,reused:s.assets.filter(x=>x.state==='Reused').length,recycled:s.assets.filter(x=>x.state==='Recycled').length,events:s.events.length,cost:s.tickets.reduce((a,t)=>a+t.cost,0)}}
function csv(rows,fields){const cell=x=>{let s=String(x??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [fields,...rows.map(r=>fields.map(f=>r[f]))].map(row=>row.map(cell).join(',')).join('\r\n')}
const api={normalizeID,baseline,asset,add,movement,summary,csv}; if(typeof module!=='undefined')module.exports=api;else g.CircuCore=api;
})(globalThis)
