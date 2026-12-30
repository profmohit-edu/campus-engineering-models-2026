'use strict';
const $=id=>document.getElementById(id), M=LabModel;
const panels=['config','results','report'];let latest=null;
function tab(name){panels.forEach(n=>{$(n).hidden=n!==name;$('tab-'+n).setAttribute('aria-selected',String(n===name))})}
panels.forEach(n=>$('tab-'+n).addEventListener('click',()=>tab(n)));
function msg(s,kind=''){const el=$('status');el.className='notice '+kind;el.textContent=s}
function reset(){const d=M.defaults();for(const group of ['rooms','faculty','classes'])$(group).value=M.toArea(d[group],group);d.tariffs.forEach((v,i)=>$('t'+i).value=v);invalidate();msg('Fictional example restored. Optimize to calculate fresh results.');tab('config')}
function invalidate(){latest=null;$('result-body').innerHTML='<div class="panel"><h2>Results awaiting calculation</h2><p>Use the scenario editor to run an updated model.</p></div>';$('export-opt').disabled=true;$('export-base').disabled=true;$('export-state').textContent='Run a feasible scenario to enable downloads.'}
const fmt=(n,d=2)=>n.toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d});
const money=n=>'₹'+fmt(n);
function read(){const d={};for(const k of ['rooms','faculty','classes'])d[k]=M.parseArea($(k).value,k);d.tariffs=Array.from({length:4},(_,i)=>$('t'+i).value.trim()===''?NaN:Number($('t'+i).value));return d}
function run(){
 invalidate();
 try{
  const data=read(),r=M.optimize(data);
  if(!r.feasible){msg('No feasible timetable: '+r.problems.length+' constraint violation(s).','error');$('result-body').innerHTML='<div class="panel"><h2>Constraint exceptions</h2><p class="muted">No complete optimized schedule or savings estimate is issued.</p></div>';const ul=document.createElement('ul');r.problems.forEach(p=>{const li=document.createElement('li');li.textContent=p;ul.append(li)});$('result-body').firstChild.append(ul);tab('results');return;}
  latest=r;msg('Feasible weekly timetable: '+r.assigned.length+' classes allocated successfully.');
  const metrics=[['Weekly optimized cost',money(r.cost)],['Weekly energy',fmt(r.energy)+' kWh'],['Baseline cost',money(r.baseCost)],['Modelled reduction',r.savingPct===null?'N/A':fmt(r.savingPct,1)+'%'],['Classes allocated',String(r.assigned.length)]];
  const maxCost=Math.max(1,...M.days.map(d=>r.groups.filter(g=>g.day===d).reduce((a,g)=>a+g.baselineCost,0)),...M.days.map(d=>r.groups.filter(g=>g.day===d).reduce((a,g)=>a+g.optimizedCost,0)));
  const chart=M.days.map(d=>{const gs=r.groups.filter(g=>g.day===d),a=gs.reduce((s,g)=>s+g.baselineCost,0),b=gs.reduce((s,g)=>s+g.optimizedCost,0);return '<div class="bars"><span>'+d+' base</span><div class="bar" style="width:'+100*a/maxCost+'%"></div><strong>'+money(a)+'</strong></div><div class="bars"><span>'+d+' opt.</span><div class="bar opt" style="width:'+100*b/maxCost+'%"></div><strong>'+money(b)+'</strong></div>'}).join('');
  // All interpolated identifiers validated to restricted alphanumeric format.
  const week=M.slots.map(slot=>'<tr><th scope="row">'+slot+'</th>'+M.days.map(d=>'<td class="table-slot">'+(r.assigned.filter(x=>x.day===d&&x.slot===slot).map(x=>'<span class="pill">'+x.id+' · '+x.room+'<small>'+x.faculty+' · '+x.seats+' seats</small></span>').join('')||'—')+'</td>').join('')+'</tr>').join('');
  const detailed=r.assigned.map(x=>'<tr><td>'+x.id+'</td><td>'+x.day+' '+x.slot+'</td><td>'+x.faculty+'</td><td>'+x.room+'</td><td>'+x.seats+'</td><td>'+x.kind+'</td><td>'+fmt(x.kwh)+'</td><td>'+money(x.cost)+'</td></tr>').join('');
  $('result-body').innerHTML='<div class="panel"><h2>Weekly allocation overview</h2><div class="grid stats">'+metrics.map(([l,v])=>'<div class="stat"><span>'+l+'</span><strong>'+v+'</strong></div>').join('')+'</div><div class="notice">All faculty and room constraints satisfied under the entered fixed-slot scenario. '+money(r.saving)+' below first-feasible baseline; not a measured saving.</div></div><div class="panel"><h2>Weekly timetable</h2><div class="table-wrap"><table><thead><tr><th scope="col">Slot</th>'+M.days.map(d=>'<th scope="col">'+d+'</th>').join('')+'</tr></thead><tbody>'+week+'</tbody></table></div></div><div class="panel"><h2>Cost comparison by teaching day</h2><div class="legend"><span><i class="key"></i>First-feasible</span><span><i class="key opt"></i>Optimized</span></div><div class="chart">'+chart+'</div></div><div class="panel"><h2>Allocation and energy ledger</h2><div class="table-wrap"><table><thead><tr>'+['Class','Slot','Faculty','Room','Seats','Type','Energy kWh','Cost INR'].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+detailed+'</tbody></table></div></div>';
  $('export-opt').disabled=false;$('export-base').disabled=false;$('export-state').textContent='Exports reflect the latest successful calculation.';tab('results');
 }catch(e){msg(e.message,'error');tab('config')}
}
function exportFile(rows,name){if(!latest)return;const cols=['id','day','slot','faculty','seats','kind','room','rate','kwh','cost'];const url=URL.createObjectURL(new Blob([M.csv(rows,cols)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('run').addEventListener('click',run);$('reset-demo').addEventListener('click',reset);$('conflict').addEventListener('click',()=>{reset();$('classes').value+='\nX01,Mon,09:00,F01,15,General';invalidate();msg('Inserted a deliberate faculty conflict. Optimize to see rejection.','warn')});
$('export-opt').addEventListener('click',()=>exportFile(latest.assigned,'M03-V2-optimized.csv'));$('export-base').addEventListener('click',()=>exportFile(latest.baseline,'M03-V2-baseline.csv'));
document.querySelectorAll('input,textarea').forEach(x=>x.addEventListener('input',()=>{invalidate();msg('Inputs changed. Run again to refresh the schedule.','warn')}));reset();
