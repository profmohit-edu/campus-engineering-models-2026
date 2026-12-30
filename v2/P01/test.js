const assert=require('node:assert/strict'),R=require('./model.js');const copy=()=>JSON.parse(JSON.stringify(R.DEFAULT));let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name)}
function exhaustive(g,start,end,mode){let paths=[];function rec(nodes,dist){let u=nodes.at(-1);if(u===end){paths.push({nodes,dist});return}for(let e of g.edges){if(e.closed||(mode==='stepfree'&&e.stairs))continue;let v=e.a===u?e.b:e.b===u?e.a:null;if(v&&!nodes.includes(v))rec([...nodes,v],dist+e.length)}}rec([start],0);return paths.sort((a,b)=>a.dist-b.dist||a.nodes.join('|').localeCompare(b.nodes.join('|'))).slice(0,3)}
test('Original step-free first route 295 m',()=>assert.equal(R.alternatives(copy(),'N1','N4','stepfree')[0].distance,295));
test('Unrestricted first route 280 m',()=>assert.equal(R.alternatives(copy(),'N1','N4','any')[0].distance,280));
test('Top-three path lengths match exhaustive independent search',()=>{let g=copy();for(let mode of ['any','stepfree'])for(let a of g.nodes)for(let b of g.nodes)assert.deepEqual(R.alternatives(g,a.id,b.id,mode).map(r=>r.distance),exhaustive(g,a.id,b.id,mode).map(r=>r.dist))});
test('Closure changes first route to 310 m',()=>{let g=copy();g.edges.find(e=>e.id==='E4').closed=true;assert.equal(R.alternatives(g,'N1','N4','stepfree')[0].distance,310)});
test('Two closures isolate gate',()=>{let g=copy();g.edges.filter(e=>e.a==='N1').forEach(e=>e.closed=true);assert.deepEqual(R.alternatives(g,'N1','N4','stepfree'),[])});
test('Cycles not repeated and route alternatives distinct',()=>{let p=R.alternatives(copy(),'N1','N4','any');assert.equal(new Set(p.map(x=>x.nodes.join('|'))).size,p.length);for(let x of p)assert.equal(new Set(x.nodes).size,x.nodes.length)});
test('Same endpoint returns zero length',()=>assert.deepEqual(R.alternatives(copy(),'N1','N1','stepfree'),[{nodes:['N1'],edges:[],distance:0,stairs:0}]));
test('Edited link length changes optimal route',()=>{let g=copy();g.edges.find(x=>x.id==='E4').length=300;assert.equal(R.alternatives(g,'N1','N4','stepfree')[0].distance,310)});
test('New landmark and links create new shortest path',()=>{let g=copy();g.nodes.push({id:'N7',name:'Clinic',x:400,y:140});g.edges.push({id:'E10',a:'N1',b:'N7',length:50,stairs:false,closed:false},{id:'E11',a:'N7',b:'N4',length:50,stairs:false,closed:false});assert.equal(R.alternatives(g,'N1','N4','stepfree')[0].distance,100)});
test('Duplicate, loops and negative length rejected',()=>{let g=copy();g.edges.push({...g.edges[0],id:'E11'});assert.throws(()=>R.validate(g));g=copy();g.edges[0].b='N1';assert.throws(()=>R.validate(g));g=copy();g.edges[0].length=-1;assert.throws(()=>R.validate(g));});
test('Duplicate name and invalid coordinate rejected',()=>{let g=copy();g.nodes[1].name='gate';assert.throws(()=>R.validate(g));g=copy();g.nodes[0].x=900;assert.throws(()=>R.validate(g))});
test('Invalid endpoints rejected',()=>assert.throws(()=>R.alternatives(copy(),'N99','N4','stepfree')));
console.log(n+' checks passed');for(let mode of ['stepfree','any'])console.log(mode, JSON.stringify(R.alternatives(copy(),'N1','N4',mode)));
