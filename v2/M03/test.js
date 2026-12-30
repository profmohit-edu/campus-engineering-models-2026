'use strict';
const assert=require('node:assert/strict'), M=require('./model.js'), results=[];
function test(n,fn){try{fn();results.push({name:n,status:'PASS'})}catch(e){results.push({name:n,status:'FAIL',error:e.message});process.exitCode=1}}
function near(a,b){assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`)}
const d=M.defaults(),r=M.optimize(d);
test('default expected values and all 15 classes allocated',()=>{assert.equal(r.feasible,true);assert.equal(r.assigned.length,15);near(r.cost,875.52);near(r.energy,98.11);near(r.baseCost,1351.64);near(r.baseEnergy,146.16);near(r.saving,476.12)});
test('independent exhaustive matching agrees for each default slot',()=>{for(const g of r.groups){
 const batch=d.classes.filter(c=>c.day===g.day&&c.slot===g.slot);const rate=d.tariffs[M.slots.indexOf(g.slot)];let cost=Infinity,kwh=Infinity;function enumerate(i,used,e){if(i===batch.length){if(e*rate<cost-1e-9||(Math.abs(e*rate-cost)<1e-9&&e<kwh)){cost=e*rate;kwh=e;}return}
 const c=batch[i];for(const room of d.rooms){if(used.includes(room.id)||room.capacity<c.seats||(c.kind==='GPU'&&room.kind!=='GPU')||room.closed.split(';').includes(g.day+'@'+g.slot))continue;enumerate(i+1,[...used,room.id],e+2*(room.base+room.per*c.seats))}}
 enumerate(0,[],0);near(cost,g.optimizedCost);near(kwh,g.optimizedKwh);assert.ok(g.optimizedCost<=g.baselineCost+1e-9);
}});
test('assignment honors all types, capacities, closures and unique slot-room/faculty pairs',()=>{const keys=new Set(),fac=new Set();for(const x of r.assigned){const room=d.rooms.find(v=>v.id===x.room),faculty=d.faculty.find(v=>v.id===x.faculty);assert.ok(room.capacity>=x.seats);assert.ok(x.kind==='General'||room.kind==='GPU');assert.ok(!room.closed.split(';').includes(x.day+'@'+x.slot));assert.ok(!faculty.unavailable.split(';').includes(x.day+'@'+x.slot));assert.ok(!keys.has(x.day+x.slot+x.room));keys.add(x.day+x.slot+x.room);assert.ok(!fac.has(x.day+x.slot+x.faculty));fac.add(x.day+x.slot+x.faculty);}});
test('faculty conflict rejected with no partial result or savings',()=>{const x=M.defaults();x.classes.push({id:'X01',day:'Mon',slot:'09:00',faculty:'F01',seats:15,kind:'General'});const y=M.optimize(x);assert.equal(y.feasible,false);assert.equal(y.assigned.length,0);assert.match(y.problems.join(' '),/double-booked/);assert.equal(y.cost,undefined)});
test('unavailable faculty rejected',()=>{const x=M.defaults();x.faculty[0].unavailable='Mon@09:00';const y=M.optimize(x);assert.equal(y.feasible,false);assert.match(y.problems.join(' '),/unavailable/)});
test('oversize class rejected',()=>{const x=M.defaults();x.classes[0].seats=65;const y=M.optimize(x);assert.equal(y.feasible,false);assert.match(y.problems.join(' '),/No eligible room/)});
test('two classes needing sole eligible room fail Hall constraint',()=>{const x=M.defaults();x.classes[0].seats=60;x.classes[1].seats=60;const y=M.optimize(x);assert.equal(y.feasible,false);assert.match(y.problems.join(' '),/No distinct-room/);});
test('zero tariffs return zero cost and minimum-energy tie-break',()=>{const x=M.defaults();x.tariffs=[0,0,0,0];const y=M.optimize(x);near(y.cost,0);near(y.energy,98.11);assert.equal(y.savingPct,null)});
test('tariff doubling doubles every price without changing energy',()=>{const x=M.defaults();x.tariffs=x.tariffs.map(v=>2*v);const y=M.optimize(x);near(y.cost,2*r.cost);near(y.energy,r.energy)});
test('invalid numeric and CSV validation',()=>{const x=M.defaults();x.rooms[0].capacity=0;assert.throws(()=>M.optimize(x),/Invalid capacity/);assert.throws(()=>M.parseArea('x,0,General,1,,','rooms'),/missing numeric/);assert.throws(()=>M.parseArea('x','rooms'),/expected/);const a=M.defaults();a.classes[0].day='Sun';assert.throws(()=>M.optimize(a),/Unknown day/)});
test('input serialization round-trips and report contains 15 records',()=>{for(const k of ['rooms','classes','faculty'])assert.deepEqual(M.parseArea(M.toArea(d[k],k),k),d[k]);const c=M.csv(r.assigned,['id','room','cost']);assert.equal(c.split('\r\n').length,16);assert.match(c,/"C01","Lab-D"/)});
console.log(JSON.stringify({passed:results.filter(x=>x.status==='PASS').length,failed:results.filter(x=>x.status==='FAIL').length,tests:results},null,2));
