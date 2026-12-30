'use strict';
const C=CircuCore,$=id=>document.getElementById(id),storage='circutrace.v2.2026',esc=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
let state=C.baseline(),chosen='MON-008';
try{const read=JSON.parse(localStorage.getItem(storage));if(read?.version===2&&Array.isArray(read.assets)&&Array.isArray(read.tickets)&&Array.isArray(read.events))state=read}catch{}
function status(msg,error=false){$('status').textContent=msg;$('status').classList.toggle('error',error)}
function save(next){state=next;try{localStorage.setItem(storage,JSON.stringify(state));return true}catch{return false}}
function selectTab(tab){document.querySelectorAll('[data-tab]').forEach(b=>{let on=b.dataset.tab===tab;b.setAttribute('aria-selected',on);b.classList.toggle('secondary',!on);$(b.dataset.tab).hidden=!on})}
function qrSVG(id){
 const code=new QRLib.QRCode(-1,QRLib.ErrorCorrection.M);code.addData(id);code.make();const n=code.getModuleCount(),rects=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(code.isDark(y,x))rects.push('<rect x="'+(x+4)+'" y="'+(y+4)+'" width="1" height="1"/>');
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR asset label '+esc(id)+'" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><g fill="black">'+rects.join('')+'</g></svg>'
}
function pick(id){let a=C.asset(state,id);chosen=a.id;$('lookup').value=chosen;render()}
function render(){
 const s=C.summary(state);$('kpis').innerHTML=[['Assets',s.total],['In use',s.active],['Open repairs',s.repairs],['Recycled',s.recycled],['Custody events',s.events]].map(([l,v])=>'<div class="kpi"><span>'+l+'</span><strong>'+v+'</strong></div>').join('');
 $('assetRows').innerHTML=state.assets.map(a=>'<tr class="'+(a.id===chosen?'selected':'')+'"><td><button class="secondary" data-id="'+esc(a.id)+'">'+esc(a.id)+'</button></td><td>'+esc(a.name)+'</td><td><span class="pill">'+esc(a.state)+'</span></td><td>'+esc(a.location)+'</td></tr>').join('');
 const a=state.assets.find(v=>v.id===chosen)??state.assets[0];chosen=a.id;$('selectedTitle').textContent=a.id+' · '+a.name;$('qr').innerHTML=qrSVG(a.id);$('lookup').value=a.id;
 $('moveID').innerHTML=state.assets.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.id+' · '+a.name)+'</option>').join('');$('moveID').value=chosen;
 $('tickets').innerHTML=state.tickets.map(t=>'<tr><td>'+esc(t.ticket)+'</td><td>'+esc(t.id)+'</td><td>'+esc(t.fault)+'</td><td>'+esc(t.status)+'</td><td>'+t.cost.toFixed(2)+'</td></tr>').join('');
 $('history').innerHTML=[...state.events].reverse().map(e=>'<tr><td>'+esc(e.id)+'</td><td>'+esc(e.time.replace('T',' ').slice(0,19))+'</td><td>'+esc(e.action)+'</td><td>'+esc(e.from)+' → '+esc(e.to)+'</td><td>'+esc(e.state)+'</td><td>'+esc(e.reason)+'</td></tr>').join('');
 const counts=['In service','Awaiting repair','Reused','Recycled'].map(l=>[l,state.assets.filter(a=>a.state===l).length]);
 $('chart').innerHTML=counts.map(([l,v])=>'<div class="barrow"><span>'+l+'</span><div class="bar"><span style="width:'+100*v/Math.max(s.total,1)+'%"></span></div><strong>'+v+'</strong></div>').join('');
 $('reportTotals').textContent='Open repair tickets: '+s.repairs+' · Recorded repair cost: ₹'+s.cost.toFixed(2)+' · Reused assets: '+s.reused+' · Recycled: '+s.recycled;
}
function download(name,body,mime){const u=URL.createObjectURL(new Blob([body],{type:mime}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function attempt(fn){try{fn()}catch(e){status(e.message,true)}}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>selectTab(b.dataset.tab)));
$('assetRows').addEventListener('click',e=>{if(e.target.dataset.id)attempt(()=>{pick(e.target.dataset.id);status('Asset located: '+chosen)})});
$('lookupForm').addEventListener('submit',e=>{e.preventDefault();attempt(()=>{pick($('lookup').value);status('Asset located: '+chosen)})});
$('addForm').addEventListener('submit',e=>{e.preventDefault();attempt(()=>{const id=C.normalizeID($('newID').value),saved=save(C.add(state,id,$('newName').value,$('newLocation').value));pick(id);e.target.reset();status('Registered '+id+(saved?'. Saved locally.':'. Storage unavailable; changes are in memory only.'))})});
$('goRepair').onclick=()=>selectTab('repairs');$('moveID').onchange=e=>{chosen=e.target.value};
$('moveForm').addEventListener('submit',e=>{e.preventDefault();attempt(()=>{chosen=$('moveID').value;const action=$('action').value,saved=save(C.movement(state,chosen,action,$('dest').value,$('reason').value,$('cost').value));render();status(action+' recorded for '+chosen+(saved?'. Saved locally.':'. Storage unavailable; changes exist in memory only.'))})});
$('downloadQR').onclick=()=>download(chosen+'-QR.svg',qrSVG(chosen),'image/svg+xml');
$('reset').onclick=()=>{if(!confirm('Replace locally stored fictional data with the default sample?'))return;chosen='MON-008';save(C.baseline());render();selectTab('assets');status('Fictional inventory reset.')};
document.querySelectorAll('[data-export]').forEach(b=>b.onclick=()=>{const key=b.dataset.export;if(key==='json')download('circutrace-v2.json',JSON.stringify(state,null,2),'application/json');else{let fields={assets:['id','name','state','location'],tickets:['ticket','id','fault','cost','status','opened','closed'],events:['time','id','action','from','to','state','reason']}[key];download('circutrace-'+key+'.csv',C.csv(state[key],fields),'text/csv;charset=utf-8')}status('Export prepared: '+key)});
(async()=>{try{const formats=window.BarcodeDetector?await BarcodeDetector.getSupportedFormats():[];if(!formats.includes('qr_code'))throw Error();$('scannerNote').textContent='Native QR recognition is available. Choose a QR image, or use the code field above.';$('qrImage').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error('Use a QR image under 5 MB.');const bmp=await createImageBitmap(f);try{const codes=await new BarcodeDetector({formats:['qr_code']}).detect(bmp);if(!codes.length)throw Error('No QR found. Enter the asset code manually.');if(codes.length!==1)throw Error('Select an image containing one QR code.');pick(codes[0].rawValue);status('QR image located asset '+chosen)}finally{bmp.close()}}catch(e){status(e.message,true)}})}catch{$('qrImage').disabled=true;$('scannerNote').textContent='Native image scanning is unavailable in this browser. Use the QR label with an external scanner or enter its asset code.'}})();
render();
