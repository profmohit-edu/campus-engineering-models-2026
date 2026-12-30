const assert=require('node:assert/strict'),C=require('./core.js'),QR=require('./qr.js');let n=0;function test(name,f){f();n++; console.log('PASS '+name)}
let s=C.baseline();
test('baseline counts',()=>assert.deepEqual(C.summary(s),{total:4,active:2,repairs:1,reused:1,recycled:1,events:7,cost:0}));
test('asset registration and normalized lookup',()=>assert.equal(C.asset(C.add(s,'demo-009','Laptop','Lab C'),'DEMO-009').name,'Laptop'));
test('duplicates blocked',()=>assert.throws(()=>C.add(s,'mon-008','X','Y'),/Duplicate/));
test('malformed IDs blocked',()=>assert.throws(()=>C.normalizeID('<bad>')));
test('open repair blocks transfer',()=>assert.throws(()=>C.movement(s,'MON-008','Transfer','Lab','Demo'),/open repair/));
test('duplicate repair blocked',()=>assert.throws(()=>C.movement(s,'MON-008','Repair opened','Bench','Demo'),/already exists/));
test('repair requires valid nonnegative cost',()=>assert.throws(()=>C.movement(s,'MON-008','Return to service','Lab','Demo',-1),/cost/));
test('repair return updates cost, closes ticket and adds ledger',()=>{let b=C.movement(s,'MON-008','Return to service','Lab A','Bench pass',150);assert.deepEqual(C.summary(b),{total:4,active:3,repairs:0,reused:2,recycled:1,events:8,cost:150});assert.equal(C.asset(b,'MON-008').state,'Reused');assert.equal(C.summary(s).repairs,1)});
test('recycled terminal state',()=>assert.throws(()=>C.movement(s,'SW-023','Transfer','Lab','Demo'),/closed/));
test('repair opened from service then recycle closes ticket',()=>{let b=C.movement(s,'CPU-014','Repair opened','Bench','Demo failure');b=C.movement(b,'CPU-014','Recycle handover','Demo recycler','Beyond repair');assert.equal(C.summary(b).recycled,2);assert.equal(C.summary(b).repairs,1);assert.equal(b.tickets[1].status,'Closed—recycled')});
test('export quoting and formula prefix',()=>assert.equal(C.csv([{item:'=2+3',desc:'a"b'}],['item','desc']),'"item","desc"\r\n"\'=2+3","a""b"'));
test('QR generated with actual encoder and distinct payloads',()=>{const matrix=id=>{const q=new QR.QRCode(-1,QR.ErrorCorrection.M);q.addData(id);q.make();const n=q.getModuleCount();assert.equal(n,21);assert.equal(q.isDark(0,0),true);assert.equal(q.isDark(1,1),false);return q.modules};assert.notDeepEqual(matrix('MON-008'),matrix('CPU-014'))});
console.log(n+' checks passed.');
