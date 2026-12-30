(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Inventory=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const seed=()=>({version:2,items:[{code:'DEMO-1001',name:'Water bottles',unit:'bottles',qty:24,reorder:12},{code:'DEMO-1002',name:'Torches',unit:'units',qty:7,reorder:5},{code:'DEMO-1003',name:'Work gloves',unit:'pairs',qty:18,reorder:10},{code:'DEMO-1004',name:'Blankets',unit:'units',qty:8,reorder:8}],moves:[]});
const isInt=(n,min=0,max=1000000)=>typeof n==='number'&&Number.isInteger(n)&&n>=min&&n<=max;
const copy=s=>JSON.parse(JSON.stringify(s));
function itemByCode(s,code){return s.items.find(x=>x.code===String(code).trim().toUpperCase());}
function move(s,action,now=new Date().toISOString()){
 const x=itemByCode(s,action.code);
 if(!x)throw Error('Unknown item barcode. Add a fictional item or select a registered code.');
 const q=action.qty,ref=String(action.ref||'').trim(),kind=action.kind;
 if(!['receive','issue','count'].includes(kind))throw Error('Choose a valid movement.');
 if(!isInt(q,kind==='count'?0:1))throw Error('Enter a whole number in the allowed range.');
 if(ref.length<3||ref.length>70)throw Error('Reference must contain 3–70 characters.');
 const after=kind==='receive'?x.qty+q:kind==='issue'?x.qty-q:q;
 if(!isInt(after))throw Error('Movement rejected: resulting stock is outside allowed range.');
 const next=copy(s),item=itemByCode(next,x.code);
 item.qty=after;next.moves.push({id:next.moves.length+1,at:now,code:x.code,name:x.name,kind,qty:q,delta:after-x.qty,before:x.qty,after,ref});
 return next;
}
function add(s,data){const code=String(data.code||'').trim().toUpperCase(),name=String(data.name||'').trim(),unit=String(data.unit||'').trim();
 if(!/^DEMO-[A-Z0-9]{3,15}$/.test(code))throw Error('Use a fictional barcode DEMO- followed by 3–15 letters/digits.');
 if(itemByCode(s,code))throw Error('Barcode already exists.');
 if(name.length<2||name.length>48||!['units','bottles','pairs','packs'].includes(unit))throw Error('Enter a 2–48 character item name and supported unit.');
 if(!isInt(data.qty)||!isInt(data.reorder))throw Error('Opening stock and reorder threshold must be whole non-negative numbers.');
 const next=copy(s);next.items.push({code,name,unit,qty:data.qty,reorder:data.reorder});return next;
}
function threshold(s,code,level){if(!isInt(level))throw Error('Enter a whole non-negative reorder threshold.');const next=copy(s),x=itemByCode(next,code);if(!x)throw Error('Unknown item.');x.reorder=level;return next;}
function summary(s){return {items:s.items.length,low:s.items.filter(x=>x.qty<=x.reorder).length,movements:s.moves.length,zero:s.items.filter(x=>x.qty===0).length};}
function csv(rows){return rows.map(r=>r.map(v=>{let p=String(v??'');if(/^[\s]*[=+@-]/.test(p)&&typeof v!=='number')p="'"+p;return '"'+p.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')+'\r\n';}
function exportStock(s){return csv([['barcode','item','unit','on_hand','reorder_at','status'],...s.items.map(x=>[x.code,x.name,x.unit,x.qty,x.reorder,x.qty<=x.reorder?'Reorder':'Available'])]);}
function exportHistory(s,code='all'){return csv([['id','utc_time','barcode','item','movement','quantity','delta','before','after','reference'],...s.moves.filter(x=>code==='all'||x.code===code).map(x=>[x.id,x.at,x.code,x.name,x.kind,x.qty,x.delta,x.before,x.after,x.ref])]);}
 return {seed,itemByCode,move,add,threshold,summary,exportStock,exportHistory};
});
