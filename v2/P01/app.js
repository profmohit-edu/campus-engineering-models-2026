'use strict';
const $=s=>document.getElementById(s),clone=x=>JSON.parse(JSON.stringify(x)),esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let graph=clone(ROUTES.DEFAULT),paths=[],chosen=0,nextNode=7,nextEdge=10;
const node=id=>graph.nodes.find(n=>n.id===id),edge=id=>graph.edges.find(e=>e.id===id),label=id=>node(id).name;
function tab(name){document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x.dataset.tab===name)));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===name));}
document.querySelectorAll('[data-tab]').forEach(x=>x.onclick=()=>tab(x.dataset.tab));
function opts(el,selected){el.innerHTML=graph.nodes.map(n=>'<option value="'+n.id+'">'+esc(n.name)+'</option>').join('');if(graph.nodes.some(n=>n.id===selected))el.value=selected}
function controls(){
 for(let id of ['start','end','linkA','linkB']){let old=$(id).value;opts($(id),old);}
 $('closures').innerHTML=graph.edges.length?graph.edges.map(e=>'<label class="chip"><input type="checkbox" data-close="'+e.id+'" '+(e.closed?'checked':'')+'> '+esc(label(e.a)+' ↔ '+label(e.b))+'</label>').join(''):'<span>No links.</span>';
 $('nodes').innerHTML=graph.nodes.map(n=>'<tr><td><input id="name-'+n.id+'" aria-label="Landmark '+esc(n.name)+' name" value="'+esc(n.name)+'" maxlength="28"></td><td><input id="x-'+n.id+'" aria-label="'+esc(n.name)+' x coordinate" type="number" min="45" max="715" value="'+n.x+'"></td><td><input id="y-'+n.id+'" aria-label="'+esc(n.name)+' y coordinate" type="number" min="40" max="320" value="'+n.y+'"></td><td><button data-save-node="'+n.id+'">Save</button> <button class="secondary" data-remove-node="'+n.id+'">Remove</button></td></tr>').join('');
 $('edges').innerHTML=graph.edges.map(e=>'<tr><th scope="row">'+esc(label(e.a)+' ↔ '+label(e.b))+'</th><td><input id="length-'+e.id+'" aria-label="'+esc(label(e.a)+' to '+label(e.b))+' length" type="number" min="1" max="2000" value="'+e.length+'"></td><td><input type="checkbox" id="stairs-'+e.id+'" aria-label="'+esc(label(e.a)+' to '+label(e.b))+' stairs" '+(e.stairs?'checked':'')+'></td><td><input type="checkbox" id="closed-'+e.id+'" aria-label="'+esc(label(e.a)+' to '+label(e.b))+' closed" '+(e.closed?'checked':'')+'></td><td><button data-save-edge="'+e.id+'">Save</button> <button class="secondary" data-remove-edge="'+e.id+'">Remove</button></td></tr>').join('');
 draw('editMap',null,true);
}
function svg(t,a={},s=''){let e=document.createElementNS('http://www.w3.org/2000/svg',t);for(let [k,v] of Object.entries(a))e.setAttribute(k,v);if(s)e.textContent=s;return e}
function draw(id,path,editable=false){
 const out=$(id);out.innerHTML='';const add=(t,a,s)=>out.appendChild(svg(t,a,s));let selected=new Set(path?.edges??[]);
 for(let e of graph.edges){let a=node(e.a),b=node(e.b),color=e.closed?'#b32642':selected.has(e.id)?'#0a8678':e.stairs?'#e6a536':'#a2b9c5';
  add('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:color,'stroke-width':selected.has(e.id)?7:e.closed?5:3,'stroke-dasharray':e.closed?'3,6':e.stairs?'9,7':''});
  const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;add('text',{x:mx,y:my-8,fill:'#274457','font-size':12,'text-anchor':'middle','paint-order':'stroke',stroke:'#f7fbfc','stroke-width':4},String(e.length)+'m');
 }
 for(let n of graph.nodes){
  let active=path?.nodes?.includes(n.id),a={cx:n.x,cy:n.y,r:14,fill:active?'#087e80':'#203f59',stroke:'#fff','stroke-width':2};
  if(editable){a.class='svgNode';a.tabindex='0';a.role='button';a['aria-label']='Focus '+n.name+' editor'}
  let c=add('circle',a);if(editable){let focus=()=>{$('name-'+n.id).focus()};c.addEventListener('click',focus);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();focus()}})}
  add('text',{x:n.x,y:n.y+29,'font-size':14,'font-weight':'650',fill:'#173950','text-anchor':'middle','paint-order':'stroke',stroke:'#f7fbfc','stroke-width':4},n.name);
 }
}
function compute(){
 try{paths=ROUTES.alternatives(graph,$('start').value,$('end').value,$('mode').value);chosen=0;let n=graph.edges.filter(e=>e.closed).length;$('status').className=paths.length?'info':'info error';$('status').textContent=paths.length?paths.length+' distinct candidate route'+(paths.length===1?'':'s')+' • '+n+' simultaneous closure'+(n===1?'':'s'):'No route matches the current constraints. Change closures, mode or endpoints.';render();}
 catch(e){paths=[];chosen=0;$('status').className='info error';$('status').textContent=e.message;render()}
}
function render(){
 const p=paths[chosen];$('choices').innerHTML=paths.length?paths.map((p,i)=>'<button class="route-btn" data-choice="'+i+'" aria-pressed="'+(i===chosen)+'">Route '+(i+1)+' · '+p.distance+' m · '+p.stairs+' stair link(s)<br><small>'+esc(p.nodes.map(label).join(' → '))+'</small></button>').join(''):'<p>No candidate.</p>';
 $('summary').innerHTML=[['Distance',p?p.distance+' m':'—'],['Segments',p?p.edges.length:'—'],['Stair links',p?p.stairs:'—']].map(([k,v])=>'<div class="metric"><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('directions').innerHTML=p?(p.edges.length?'<ol>'+p.edges.map((eid,i)=>{let e=edge(eid);return '<li>'+esc(label(p.nodes[i]))+' → '+esc(label(p.nodes[i+1]))+' ('+e.length+' m; '+(e.stairs?'stairs':'modeled step-free')+')</li>'}).join('')+'</ol>':'Start and destination are identical.'): '<p>No available route under the selected constraints.</p>';
 draw('map',p);$('reportRows').innerHTML=paths.map((p,i)=>'<tr><td>'+ (i+1)+'</td><td>'+esc(p.nodes.map(label).join(' → '))+'</td><td>'+p.distance+'</td><td>'+p.edges.length+'</td><td>'+p.stairs+'</td></tr>').join('');
 $('reportStatus').textContent=label($('start').value)+' → '+label($('end').value)+' • '+$('mode').selectedOptions[0].textContent+' • '+graph.edges.filter(e=>e.closed).length+' closures • '+paths.length+' candidates. Graph has '+graph.nodes.length+' landmarks and '+graph.edges.length+' links.';
}
function mutate(fn,msg){
 let draft=clone(graph);try{fn(draft);ROUTES.validate(draft);graph=draft;controls();compute();$('editStatus').className='info';$('editStatus').textContent=msg;}catch(e){$('editStatus').className='info error';$('editStatus').textContent=e.message;}
}
function reset(){graph=clone(ROUTES.DEFAULT);nextNode=7;nextEdge=10;controls();$('start').value='N1';$('end').value='N4';$('mode').value='stepfree';$('editStatus').className='info';$('editStatus').textContent='Original fictional graph restored.';compute();}
function num(id){return $(id).value.trim()===''?NaN:Number($(id).value)}
$('run').onclick=compute;for(let k of ['start','end','mode'])$(k).onchange=compute;
$('closures').addEventListener('change',e=>{let id=e.target.dataset.close;if(id){edge(id).closed=e.target.checked;controls();compute()}});
$('choices').onclick=e=>{let b=e.target.closest('[data-choice]');if(b){chosen=Number(b.dataset.choice);render();$('choices').querySelector('[data-choice="'+chosen+'"]').focus()}};
$('reset').onclick=reset;$('editorReset').onclick=reset;$('backPlanner').onclick=()=>tab('planner');
$('nodes').onclick=e=>{
 let b=e.target.closest('button');if(!b)return;let save=b.dataset.saveNode,remove=b.dataset.removeNode;
 if(save)mutate(g=>Object.assign(g.nodes.find(n=>n.id===save),{name:$('name-'+save).value.trim(),x:num('x-'+save),y:num('y-'+save)}),'Landmark updated.');
 if(remove)mutate(g=>{g.nodes=g.nodes.filter(n=>n.id!==remove);g.edges=g.edges.filter(x=>x.a!==remove&&x.b!==remove)},'Landmark and attached links removed.');
};
$('addNode').onclick=()=>{let id='N'+nextNode++;mutate(g=>g.nodes.push({id,name:$('newName').value.trim(),x:num('newX'),y:num('newY')}),'Landmark added. Add a link to connect it.')};
$('addEdge').onclick=()=>{let id='E'+nextEdge++;mutate(g=>g.edges.push({id,a:$('linkA').value,b:$('linkB').value,length:num('linkLength'),stairs:$('linkStairs').value==='true',closed:false}),'Link added.')};
$('edges').onclick=e=>{let b=e.target.closest('button');if(!b)return;let save=b.dataset.saveEdge,remove=b.dataset.removeEdge;if(save)mutate(g=>Object.assign(g.edges.find(x=>x.id===save),{length:num('length-'+save),stairs:$('stairs-'+save).checked,closed:$('closed-'+save).checked}),'Link updated.');if(remove)mutate(g=>g.edges=g.edges.filter(x=>x.id!==remove),'Link removed.')};
function download(name,data,type){let url=URL.createObjectURL(new Blob([data],{type}));let a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function csv(s){s=String(s);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
$('exportRoute').onclick=()=>{let rows=[['rank','start','end','mode','closed_links','route','distance_m','segments','stairs']];for(let [i,p] of paths.entries())rows.push([i+1,label($('start').value),label($('end').value),$('mode').value,graph.edges.filter(e=>e.closed).map(e=>label(e.a)+' ↔ '+label(e.b)).join('; '),p.nodes.map(label).join(' → '),p.distance,p.edges.length,p.stairs]);if(!paths.length) rows.push(['no route',label($('start').value),label($('end').value),$('mode').value,graph.edges.filter(e=>e.closed).map(e=>label(e.a)+' ↔ '+label(e.b)).join('; '),'','','','']);download('P01-v2-routes.csv',rows.map(r=>r.map(csv).join(',')).join('\n'),'text/csv')};
$('exportMap').onclick=()=>download('P01-v2-schematic.json',JSON.stringify({synthetic:true,graph,start:$('start').value,end:$('end').value,mode:$('mode').value},null,2),'application/json');
reset();
