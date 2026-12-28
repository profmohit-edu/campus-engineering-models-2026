const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
const ctx=vm.createContext({console});vm.runInContext(script.split('function render')[0],ctx);
function check(...args){ctx.args=args;return JSON.parse(vm.runInContext('JSON.stringify(check(...args))',ctx))}
function state(rows,name){return rows.find(x=>x.name===name).state}
const flawed=check('Fictional lab orientation handout','en','no','# Lab orientation\nWelcome. Read these instructions before entering.\n### Equipment\n![image](lab.jpg)\n[Click here](https://example.org/safety)\nThis demonstration sentence intentionally includes more than twenty five words so that the local deterministic readiness checker can flag it for a human editor who might improve clarity.\n## Contacts\nAsk a lab instructor for directions.');
assert.deepEqual(['Pass','Issue','Review'].map(s=>flawed.filter(x=>x.state===s).length),[2,5,1]);
const good=check('Lab orientation','en','na','# Lab orientation\nWelcome to the lab.\n## Safety\n![Emergency exit sign](exit.png)\n[Lab safety guidance](https://example.org/safety).');
assert.deepEqual(['Pass','Issue','Review'].map(s=>good.filter(x=>x.state===s).length),[7,0,1]);
assert.equal(state(check('','en','yes','# Title'),'Document title'),'Issue');
assert.equal(state(check('title','','unknown','# Title'),'Declared language'),'Issue');
assert.equal(state(check('title','hi','na','# Title\nयह एक उदाहरण है।'),'Sentence length (English heuristic)'),'Review');
assert.equal(state(check('title','en','yes','# Title\n```\n### fake heading\n```\n## Valid heading'),'Heading hierarchy'),'Pass');
assert.equal(state(check('title','en','yes','# Title\n![Image description](photo.jpg)'),'Descriptive link labels'),'Review');
const out=['PASS: flawed fixture 2 passes, 5 issues, 1 manual review','PASS: repaired fixture 7 passes, 0 issues, 1 manual review','PASS: missing title flagged','PASS: missing language flagged','PASS: Hindi skips English sentence heuristic','PASS: headings inside fenced code ignored','PASS: image marker not counted as hyperlink'];
fs.writeFileSync(__dirname+'/logic-tests.txt',out.join('\n')+'\n');console.log(out.join('\n'));
