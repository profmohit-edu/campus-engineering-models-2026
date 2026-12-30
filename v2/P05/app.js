'use strict';
const C=DocCore,$=id=>document.getElementById(id),e=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));let result=null,name='',generation=0;
function status(s,error=false){$('status').textContent=s;$('status').classList.toggle('error',error)}
function tab(s){document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===s;b.setAttribute('aria-selected',on);b.classList.toggle('secondary',!on);$(b.dataset.tab).hidden=!on})}
function draw(){
 const counts=result?C.summarize(result):{},label={pass:'Pass indicators',issue:'Potential issues',manual:'Manual review'};
 $('kpis').innerHTML=Object.entries(label).map(([k,v])=>'<div class="kpi"><span>'+v+'</span><strong>'+ (counts[k]??'—')+'</strong></div>').join('');
 $('fileName').textContent=result?name+' · '+result.type:'No file inspected.';
 $('docInfo').innerHTML=result?Object.entries(result.metrics).map(([k,v])=>'<div class="metric"><span>'+e(k.replace(/([A-Z])/g,' $1'))+'</span><strong>'+e(v)+'</strong></div>').join(''):'';
 $('detail').innerHTML=result?result.detail.map(x=>'<li>'+e(x)+'</li>').join('')||'<li>No heading entries found.</li>':'<li>No data yet.</li>';
 const filter=$('filter').value;
 $('findings').innerHTML=result?result.findings.filter(x=>filter==='all'||x.status===filter).map(f=>'<div class="finding"><div class="findlabel"><span class="'+f.status+'">'+e(label[f.status])+'</span><strong>'+e(f.name)+'</strong></div><p class="findbody">'+e(f.observed)+'</p><p class="guidance">Action: '+e(f.action)+'</p></div>').join('')||'<p>No matching findings.</p>':'<p>No findings yet.</p>';
 $('todo').innerHTML=result?result.findings.filter(f=>f.status!=='pass').sort((a,b)=>a.status==='issue'&&b.status==='manual'?-1:a.status==='manual'&&b.status==='issue'?1:0).map(f=>'<div class="finding"><strong>'+e(f.name)+'</strong><p>'+e(f.action)+'</p></div>').join(''):'<p>No file inspected.</p>';
 $('report').disabled=$('json').disabled=!result;
}
function clear(){generation++;result=null;name='';$('filter').value='all';draw()}
async function run(blob,fileName){
  clear();const token=generation;status('Inspecting actual file bytes locally…');
  const suffix=fileName.split('.').at(-1).toLowerCase();
  try{if(blob.size===0||blob.size>15*1024*1024)throw Error('Choose a non-empty file no larger than 15 MB.');const bytes=await blob.arrayBuffer();let r;if(suffix==='docx')r=C.inspectWord(await C.unzipWord(bytes));else if(suffix==='pdf')r=C.inspectPDF(bytes);else throw Error('Only actual .docx or .pdf is supported.');if(generation!==token)return;result=r;name=fileName;draw();tab('results');status('Inspection complete: '+name)}
  catch(err){if(generation!==token)return;result=null;name='';draw();tab('upload');status(err.message||'File could not be inspected.',true)}
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('scanUpload').onclick=()=>{const file=$('file').files[0];if(!file){clear();status('Select a file first.',true);return}run(file,file.name)};
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=async()=>{const file=b.dataset.example;clear();const token=generation;status('Loading bundled fictional example…');try{const r=await fetch('examples/'+file);if(!r.ok)throw Error('Example loading failed. Download the sample and inspect it as a local upload.');const blob=await r.blob();if(generation===token)run(blob,file)}catch(err){if(generation===token)status(err.message,true)}});
$('clear').onclick=()=>{clear();$('file').value='';tab('upload');status('Selection and findings cleared.')};$('filter').onchange=draw;$('back').onclick=()=>tab('upload');
function download(filename,body,mime){const u=URL.createObjectURL(new Blob([body],{type:mime})),a=document.createElement('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status('Report prepared: '+filename)}
$('report').onclick=()=>{if(result)download('DocReady-'+name+'.txt',C.report(result,name),'text/plain;charset=utf-8')};
$('json').onclick=()=>{if(result)download('DocReady-'+name+'.json',JSON.stringify({name,...result},null,2),'application/json')};
draw();
