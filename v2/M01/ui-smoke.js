'use strict';
// Script-wiring smoke test with a minimal DOM fixture derived from actual HTML.
// Not a visual or genuine browser test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function fixture(dir){
 const html=fs.readFileSync(dir+'/index.html','utf8'),els={},tabs=[],downloads=[];
 class Node{
  constructor(tag,attrs={}){this.tagName=tag.toUpperCase();this.attrs=attrs;this.hidden='hidden' in attrs;this.disabled='disabled' in attrs;this.checked='checked' in attrs;this.value=attrs.value??'';this.innerHTML='';this.textContent='';this.handlers={};this.className=attrs.class||'';}
  addEventListener(event,fn){(this.handlers[event]??=[]).push(fn);}emit(event,detail={}){const evt={target:this,preventDefault(){},...detail};(this.handlers[event]||[]).forEach(fn=>fn(evt));}
  getAttribute(k){return this.attrs[k]??null;}setAttribute(k,v){this.attrs[k]=String(v);}hasAttribute(k){return k in this.attrs;}click(){this.emit('click');if(this.tagName==='A')downloads.push(this.download);}focus(){}
 }
 function attrs(s){const a={};for(const m of s.matchAll(/([\w-]+)(?:="([^"]*)")?/g))a[m[1]]=m[2]??'';return a;}
 for(const m of html.matchAll(/<(button|section|form|input|select|div|p|tbody)\b([^>]*?\bid="[^"]+"[^>]*?)>/g)){
  const node=new Node(m[1],attrs(m[2]));const id=node.attrs.id;els[id]=node;if(node.attrs.role==='tab')tabs.push(node);
  if(m[1]==='select'){const body=html.slice(m.index+m[0].length).split('</select>')[0];const opts=[...body.matchAll(/<option\b([^>]*)>/g)].map(o=>attrs(o[1]));const selected=opts.find(o=>'selected' in o)||opts[0];node.value=selected?.value??'';}
  node.defaultValue=node.value;node.defaultChecked=node.checked;
 }
 els.form.reset=()=>{Object.values(els).forEach(n=>{n.value=n.defaultValue;n.checked=n.defaultChecked;});};
 const document={getElementById(id){assert.ok(els[id],'Missing real HTML id '+id);return els[id];},querySelectorAll(sel){assert.equal(sel,'[role=tab]');return tabs;},createElement(tag){return new Node(tag);}};
 const ctx=vm.createContext({document,console,URL:{createObjectURL(){return 'blob:fixture';},revokeObjectURL(){}},Blob,setTimeout(){},Math,Number,Array,Object,String,Error});
 for(const script of ['model.js','app.js'])vm.runInContext(fs.readFileSync(dir+'/'+script,'utf8'),ctx,{filename:script});
 return {els,downloads};
}
function check(name,fn){try{fn();tests.push({name,passed:true});}catch(e){tests.push({name,passed:false,error:e.message});process.exitCode=1;}}const tests=[];
const {els:e,downloads:d}=fixture(__dirname);
check('App derives defaults and renders baseline cards',()=>{assert.equal(e.result.hidden,false);assert.match(e.metrics.innerHTML,/34.16 min/);assert.match(e.rec.textContent,/Minimum 8 desks/);});
check('Input edit immediately hides stale results and export',()=>{e.desks.value='8';e.form.emit('input',{target:e.desks});assert.equal(e.result.hidden,true);assert.equal(e.export.disabled,true);});
check('Run variation and render changed metrics',()=>{e.form.emit('submit');assert.equal(e.result.hidden,false);assert.match(e.metrics.innerHTML,/2.16 min/);assert.match(e.metrics.innerHTML,/100.0%/);});
check('Tabs, trace filtering and CSV button wired',()=>{e['tab-trace'].click();assert.equal(e.trace.hidden,false);e.filter.value='priority';e.filter.emit('change');assert.match(e['trace-note'].textContent,/Showing 18 of 90/);e.export.click();assert.equal(d.at(-1),'M01_queue_event_trace.csv');});
check('Invalid input clears result and reset restores baseline',()=>{e.customers.value='0';e.form.emit('input',{target:e.customers});e.form.emit('submit');assert.equal(e.error.hidden,false);assert.equal(e.result.hidden,true);e.reset.click();assert.equal(e.error.hidden,true);assert.match(e.metrics.innerHTML,/34.16 min/);});
fs.writeFileSync(__dirname+'/ui-smoke-results.json',JSON.stringify({type:'DOM fixture wiring smoke; no browser rendering',total:tests.length,passed:tests.filter(t=>t.passed).length,tests},null,2)+'\n');
console.log(tests.filter(t=>t.passed).length+'/'+tests.length,'UI fixture tests passed');for(const t of tests.filter(x=>!x.passed))console.error(t.name,t.error);
