const I=require('./core.js'),assert=require('node:assert/strict');
let passes=[],s=I.seed();function check(name,fn){fn();passes.push(name);}
check('baseline exact counts',()=>assert.deepEqual(I.summary(s),{items:4,low:1,movements:0,zero:0}));
check('case-insensitive keyboard barcode lookup',()=>assert.equal(I.itemByCode(s,' demo-1001 ').name,'Water bottles'));
check('unknown barcode not matched',()=>assert.equal(I.itemByCode(s,'fake'),undefined));
check('receive six',()=>{s=I.move(s,{code:'DEMO-1001',kind:'receive',qty:6,ref:'SIM-001'});assert.equal(s.items[0].qty,30)});
check('issue 22 triggers reorder',()=>{s=I.move(s,{code:'DEMO-1001',kind:'issue',qty:22,ref:'SIM-002'});assert.equal(s.items[0].qty,8);assert.equal(I.summary(s).low,2)});
check('reconcile count five preserves journal',()=>{s=I.move(s,{code:'DEMO-1001',kind:'count',qty:5,ref:'SIM-003'});assert.equal(s.items[0].qty,5);assert.deepEqual(s.moves.map(x=>x.delta),[6,-22,-3]);});
check('over-issue rejected atomically',()=>{let before=JSON.stringify(s);assert.throws(()=>I.move(s,{code:'DEMO-1001',kind:'issue',qty:6,ref:'SIM-004'}));assert.equal(JSON.stringify(s),before)});
check('fractional quantities rejected',()=>assert.throws(()=>I.move(s,{code:'DEMO-1001',kind:'receive',qty:1.5,ref:'SIM-005'})));
check('register new fictional SKU',()=>{s=I.add(s,{code:'DEMO-1005',name:'Demo pack',unit:'packs',qty:15,reorder:5});assert.equal(I.summary(s).items,5)});
check('duplicates rejected',()=>assert.throws(()=>I.add(s,{code:'DEMO-1005',name:'duplicate',unit:'packs',qty:0,reorder:1})));
check('reorder threshold change',()=>{s=I.threshold(s,'DEMO-1005',15);assert.equal(I.summary(s).low,3)});
check('history and stock CSV valid rows',()=>{assert.equal(I.exportHistory(s,'DEMO-1001').trim().split('\r\n').length,4);assert.match(I.exportStock(s),/Demo pack/)});
check('serializable local state',()=>assert.deepEqual(JSON.parse(JSON.stringify(s)),s));
check('formula prefix escaped in CSV',()=>{const n=I.move(s,{code:'DEMO-1001',kind:'receive',qty:1,ref:'=SUM(1)'});assert.match(I.exportHistory(n),/'=SUM\(1\)/)});
console.log(JSON.stringify({passed:passes.length,failed:0,tests:passes,baseline:I.summary(I.seed()),scenario:I.summary(s),water:s.items[0].qty,journalDeltas:s.moves.map(x=>x.delta)},null,2));
