'use strict';
const $=x=>document.getElementById(x),names=QOS.DEFAULT.flows.map(f=>f.name);
let current=null;
function tab(name){document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.tab===name)));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===name));}
document.querySelectorAll('[data-tab]').forEach(x=>x.addEventListener('click',()=>tab(x.dataset.tab)));
const fmt=(n,d=1)=>n===null?'—':Number(n).toFixed(d);
function load(preset){
 const o=JSON.parse(JSON.stringify(QOS.DEFAULT));if(preset==='steady')o.profile='steady';if(preset==='stress')o.capacity=50;if(preset==='spare')o.capacity=280;
 ['capacity','steps','buffer','baseDelay','profile'].forEach(k=>$(k).value=o[k]);$('preset').value=preset;
 $('flows').innerHTML=o.flows.map((r,i)=>'<tr><th scope="row">'+r.name+'</th>'+
 ['demand','target','weight'].map((k)=>'<td><input id="'+k+i+'" aria-label="'+r.name+' '+k+'" type="number" min="'+(k==='weight'?'.01':'0')+'" max="'+(k==='weight'?10:300)+'" step="any" value="'+r[k]+'"></td>').join('')+
 '<td><select id="pattern'+i+'" aria-label="'+r.name+' arrival pattern">'+Object.keys(QOS.profiles).map(x=>'<option '+(x===r.pattern?'selected':'')+' value="'+x+'">'+x+'</option>').join('')+'</select></td></tr>').join('');
 invalidate('Scenario loaded. Run both policies to evaluate.');
}
function invalidate(msg='Inputs changed. Run both policies before reading results.'){
 current=null;$('status').className='info';$('status').textContent=msg;$('compareStatus').textContent=msg;$('summaries').innerHTML='';$('clients').innerHTML='';$('rows').innerHTML='';$('traceSecond').innerHTML='';$('loadChart').innerHTML='';$('queueChart').innerHTML='';$('export').disabled=true;$('json').disabled=true;
}
function num(id){return $(id).value.trim()===''?NaN:Number($(id).value)}
function read(){return {capacity:num('capacity'),steps:num('steps'),buffer:num('buffer'),baseDelay:num('baseDelay'),profile:$('profile').value,flows:names.map((name,i)=>({name,demand:num('demand'+i),target:num('target'+i),weight:num('weight'+i),pattern:$('pattern'+i).value}))}}
function svg(tag,attrs={},txt=''){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(txt)n.textContent=txt;return n}
function plot(id,series,unit){
 const el=$(id);el.innerHTML='';const max=Math.max(1,...series.flatMap(s=>s.values));const n=series[0].values.length,x=i=>54+i*(620/(n-1)),y=v=>255-v*(215/max);
 const append=(tag,a,t)=>el.append(svg(tag,a,t));
 for(let j=0;j<=4;j++){let v=max*j/4;append('line',{x1:54,y1:y(v),x2:674,y2:y(v),stroke:'#dde7eb'});append('text',{x:48,y:y(v)+4,'text-anchor':'end','font-size':'12',fill:'#36536a'},fmt(v,0));}
 append('text',{x:52,y:25,fill:'#36536a','font-size':'12'},unit);
 for(let i of [...new Set([0,Math.floor((n-1)/2),n-1])])append('text',{x:x(i),y:278,'font-size':'12','text-anchor':'middle',fill:'#36536a'},String(i+1)+'s');
 for(let s of series)append('polyline',{fill:'none',stroke:s.color,'stroke-width':3,'stroke-dasharray':s.dash||'',points:s.values.map((v,i)=>x(i)+','+y(v)).join(' ')});
}
function render(){
 const {o,e,w}=current;$('status').className='info';$('status').textContent='Simulation complete: '+o.steps+' intervals and five clients under both policies.';$('compareStatus').textContent=o.steps+' simulated seconds • '+o.capacity+' Mbps bottleneck • '+o.buffer+' Mbit/client queue cap.';
 $('summaries').innerHTML=[e,w].map(p=>{let s=p.summary;return '<div><h3>'+p.kind.toUpperCase()+' SHARING</h3><div class="grid">'+[['Utilisation',fmt(s.util)+'%'],['Target hits',s.met+'/'+s.targets],['Dropped traffic',fmt(s.loss)+' Mbit'],['Final queues',fmt(s.backlog)+' Mbit'],['Mean delay proxy',fmt(s.delay)+' ms'],['Jitter proxy',fmt(s.jitter)+' ms'],['Mean fairness',fmt(s.fairness,3)]].map(([k,v])=>'<div class="metric"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div></div>'}).join('');
 const c=['#315da8','#087e80','#d38d32','#8e5674'];function vals(p,k){return p.history.map(h=>h[k])}function loss(p){let s=0;return p.history.map(h=>s+=h.loss)}
 plot('loadChart',[{values:vals(e,'arrival'),color:c[2]},{values:e.history.map(()=>o.capacity),color:'#6d7990',dash:'6,4'},{values:vals(e,'served'),color:c[0]},{values:vals(w,'served'),color:c[1],dash:'4,4'}],'Mbps');
 plot('queueChart',[{values:vals(e,'backlog'),color:c[0]},{values:vals(w,'backlog'),color:c[1]},{values:loss(e),color:c[2]},{values:loss(w),color:c[3]}],'Mbit');
 $('clients').innerHTML=[e,w].flatMap(p=>p.clients.map(c=>'<tr><th scope="row">'+p.kind+' / '+c.name+'</th>'+['arrival','served','loss','remaining','delay','jitter'].map(k=>'<td>'+fmt(c[k])+'</td>').join('')+'<td>'+c.met+'/'+c.targets+'</td></tr>')).join('');
 $('traceSecond').innerHTML=e.history.map(h=>'<option value="'+h.t+'">'+h.t+'</option>').join('');$('export').disabled=false;$('json').disabled=false;trace();
}
function trace(){if(!current)return;let p=$('tracePolicy').value==='equal'?current.e:current.w;let h=p.history[Number($('traceSecond').value)-1];$('rows').innerHTML=h.rows.map(r=>'<tr><th scope="row">'+r.name+'</th>'+['arrival','start','served','end','dropped','delay','jitter'].map(k=>'<td>'+fmt(r[k],2)+'</td>').join('')+'</tr>').join('')}
function run(show=true){try {let o=read();QOS.validate(o);current={o,e:QOS.simulate(o,'equal'),w:QOS.simulate(o,'weighted')};render();if(show)tab('comparison')}catch(e){invalidate();$('status').className='info error';$('status').textContent=e.message;tab('scenario')}}
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$('scenario').addEventListener('input',e=>{if(e.target.id!=='preset')invalidate()});$('preset').addEventListener('change',()=>load($('preset').value));$('reset').onclick=()=>{load('campus');run(false)};$('run').onclick=()=>run();$('traceSecond').onchange=trace;$('tracePolicy').onchange=trace;
$('export').onclick=()=>{if(!current)return;let columns=['t','name','arrival','start','offered','served','end','dropped','delay','jitter','target','met'];let lines=[['policy',...columns].join(',')];for(let p of [current.e,current.w])for(let h of p.history)for(let r of h.rows)lines.push([p.kind,...columns.map(k=>r[k]??'')].join(','));download('M05-v2-trace.csv',lines.join('\n'),'text/csv')};
$('json').onclick=()=>{if(current)download('M05-v2-scenario.json',JSON.stringify({scenario:current.o,equal:current.e.summary,weighted:current.w.summary},null,2),'application/json')};
load('campus');run(false);
