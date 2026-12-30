const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, 'index.html'),'utf8');
const buttons = ['all','model','prototype'].map(filter=>({dataset:{filter},listeners:{},attrs:{},addEventListener(t,fn){this.listeners[t]=fn;},setAttribute(k,v){this.attrs[k]=v;}}));
const cards = [...html.matchAll(/<article class="card" data-category="([^"]+)" data-search="([^"]+)">/g)].map(m=>({dataset:{category:m[1],search:m[2]},hidden:false}));
const query={value:'',listeners:{},addEventListener(t,fn){this.listeners[t]=fn;}};
const count={textContent:''}; const empty={visible:false,classList:{toggle(_s,b){empty.visible=b;}}};
const document={querySelectorAll(s){return s==='[data-filter]'?buttons:cards;},querySelector(s){return {'#q':query,'#count':count,'#empty':empty}[s];}};
const script=html.match(/<script>([\s\S]+?)<\/script>/)[1];
vm.runInNewContext(script,{document});
const tests=[];
function test(name,fn){try{fn();tests.push({name,status:'PASS'});}catch(e){tests.push({name,status:'FAIL',detail:e.message});}}
function ids(category){return cards.filter(x=>!x.hidden&&(!category||x.dataset.category===category))}
test('10 cards and 5+5 category distribution',()=>{assert.equal(cards.length,10);assert.equal(ids('model').length,5);assert.equal(ids('prototype').length,5);});
test('initial visible result count',()=>assert.equal(count.textContent,'Showing 10 of 10 projects'));
test('filter model',()=>{buttons[1].listeners.click();assert.equal(count.textContent,'Showing 5 of 10 projects');assert.equal(ids('prototype').length,0);assert.equal(buttons[1].attrs['aria-pressed'],'true')});
test('search within model category',()=>{query.value='water';query.listeners.input();assert.equal(count.textContent,'Showing 1 of 10 projects');assert.equal(ids().length,1)});
test('combined search and category filter can return zero',()=>{buttons[2].listeners.click();assert.equal(count.textContent,'Showing 0 of 10 projects');assert.equal(empty.visible,true)});
test('multi-term query with prototype filter',()=>{query.value='consent ledger';query.listeners.input();assert.equal(ids().length,1);assert.equal(empty.visible,false)});
test('reset to all projects',()=>{buttons[0].listeners.click();query.value='';query.listeners.input();assert.equal(ids().length,10)});
test('each original and v2 path appears',()=>{for (const c of ['M','P'])for(let i=1;i<=5;i++){const code=c+('0'+i).slice(-2);assert.ok(html.includes('./'+code+'/index.html'));assert.ok(html.includes('../'+code+'/index.html'))}});
test('requested name and exact affiliation visible',()=>{assert.ok(html.includes('Mohit Tiwari'));assert.ok(html.includes('Assistant Professor, Department of Computer Science and Engineering'));assert.ok(html.includes('Bharati Vidyapeeth’s College of Engineering, New Delhi'))});
const passed=tests.filter(x=>x.status==='PASS').length;
const result={method:'Node mocked-DOM execution of portfolio filtering script and static link/branding checks; not browser rendering',total:tests.length,passed,failed:tests.length-passed,tests};fs.writeFileSync(path.join(__dirname,'portfolio-test-results.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(passed!==tests.length)process.exitCode=1;
