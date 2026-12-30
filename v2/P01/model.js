(function(root){
'use strict';
const DEFAULT={nodes:[
{id:'N1',name:'Gate',x:75,y:180},{id:'N2',name:'Admin',x:245,y:83},{id:'N3',name:'Library',x:438,y:83},{id:'N4',name:'Lab',x:625,y:180},{id:'N5',name:'Cafeteria',x:255,y:280},{id:'N6',name:'Lawn',x:458,y:280}],
edges:[
{id:'E1',a:'N1',b:'N2',length:90,stairs:false,closed:false},{id:'E2',a:'N2',b:'N3',length:100,stairs:true,closed:false},{id:'E3',a:'N3',b:'N4',length:90,stairs:false,closed:false},
{id:'E4',a:'N1',b:'N5',length:120,stairs:false,closed:false},{id:'E5',a:'N5',b:'N6',length:80,stairs:false,closed:false},{id:'E6',a:'N6',b:'N4',length:95,stairs:false,closed:false},
{id:'E7',a:'N2',b:'N5',length:45,stairs:false,closed:false},{id:'E8',a:'N3',b:'N6',length:115,stairs:false,closed:false},{id:'E9',a:'N2',b:'N4',length:190,stairs:true,closed:false}]};
const key=(a,b)=>[a,b].sort().join('|');
function validate(g){
 if(!g||!Array.isArray(g.nodes)||!Array.isArray(g.edges)||g.nodes.length<1||g.nodes.length>14||g.edges.length>32)throw Error('Map supports 1–14 landmarks and at most 32 links.');
 const ids=new Set(),names=new Set();for(let n of g.nodes){if(!/^N[1-9][0-9]*$/.test(n.id)||ids.has(n.id)||typeof n.name!=='string'||!n.name.trim()||n.name!==n.name.trim()||n.name.length>28||names.has(n.name.toLowerCase())||!Number.isFinite(n.x)||n.x<45||n.x>715||!Number.isFinite(n.y)||n.y<40||n.y>320)throw Error('Landmark names must be unique, 1–28 characters, and positions within the schematic.');ids.add(n.id);names.add(n.name.toLowerCase())}
 const pairs=new Set(),edgeIds=new Set();
 for(let e of g.edges){if(!/^E[1-9][0-9]*$/.test(e.id)||edgeIds.has(e.id)||!ids.has(e.a)||!ids.has(e.b)||e.a===e.b||pairs.has(key(e.a,e.b))||!Number.isFinite(e.length)||e.length<=0||e.length>2000||typeof e.stairs!=='boolean'||typeof e.closed!=='boolean')throw Error('Links require two distinct landmarks, unique endpoint pair and length >0 and ≤2000 m.');pairs.add(key(e.a,e.b));edgeIds.add(e.id)}
 return true;
}
function shortest(g,start,end,mode,banNodes=new Set(),banEdges=new Set()){
 if(banNodes.has(start)||banNodes.has(end))return null;
 const dist=new Map(g.nodes.map(n=>[n.id,Infinity])),paths=new Map([[start,[start]]]),visited=new Set();dist.set(start,0);
 while(true){
  const next=g.nodes.map(n=>n.id).filter(x=>!visited.has(x)&&!banNodes.has(x)&&Number.isFinite(dist.get(x))).sort((a,b)=>dist.get(a)-dist.get(b)||paths.get(a).join('|').localeCompare(paths.get(b).join('|')))[0];
  if(!next)return null;if(next===end){let nodes=paths.get(next),es=nodes.slice(1).map((n,i)=>g.edges.find(e=>key(e.a,e.b)===key(nodes[i],n)));return {nodes,edges:es.map(e=>e.id),distance:dist.get(next),stairs:es.filter(e=>e.stairs).length};}
  visited.add(next);for(let e of g.edges){if(e.closed||(mode==='stepfree'&&e.stairs)||banEdges.has(e.id))continue;let v=e.a===next?e.b:e.b===next?e.a:null;if(!v||visited.has(v)||banNodes.has(v))continue;let d=dist.get(next)+e.length,p=[...paths.get(next),v];if(d<dist.get(v)||(d===dist.get(v)&&p.join('|')<(paths.get(v)||[]).join('|'))){dist.set(v,d);paths.set(v,p)}}
 }
}
function alternatives(g,start,end,mode,k=3){
 validate(g);if(!g.nodes.some(n=>n.id===start)||!g.nodes.some(n=>n.id===end)||!['stepfree','any'].includes(mode))throw Error('Choose valid start, destination and route mode.');
 const first=shortest(g,start,end,mode);if(!first)return [];
 const accepted=[first],candidates=new Map();
 for(let i=1;i<k;i++){
  const prev=accepted[i-1];
  for(let j=0;j<prev.nodes.length-1;j++){
   const prefix=prev.nodes.slice(0,j+1),pEdges=prev.edges.slice(0,j);
   const banEdges=new Set(accepted.filter(p=>p.nodes.length>j&&p.nodes.slice(0,j+1).join('|')===prefix.join('|')).map(p=>p.edges[j]));
   const spur=shortest(g,prefix.at(-1),end,mode,new Set(prefix.slice(0,-1)),banEdges);if(!spur)continue;
   const nodes=[...prefix.slice(0,-1),...spur.nodes],edges=[...pEdges,...spur.edges],length=edges.reduce((s,id)=>s+g.edges.find(e=>e.id===id).length,0),stairs=edges.filter(id=>g.edges.find(e=>e.id===id).stairs).length;
   const code=nodes.join('|');if(!accepted.some(p=>p.nodes.join('|')===code))candidates.set(code,{nodes,edges,distance:length,stairs});
  }
  let next=[...candidates.values()].sort((a,b)=>a.distance-b.distance||a.nodes.join('|').localeCompare(b.nodes.join('|')))[0];
  if(!next)break;accepted.push(next);candidates.delete(next.nodes.join('|'));
 }
 return accepted;
}
const api={DEFAULT,key,validate,shortest,alternatives};if(typeof module!=='undefined')module.exports=api;else root.ROUTES=api;
})(typeof window!=='undefined'?window:globalThis);
