const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]+)<\/script>/)[1];
const code=script.split("$('register').addEventListener")[0]+'\n'+script.match(/function csv\(v\).*?\}\n/s)[0];
const dummy={textContent:''}, ctx=vm.createContext({document:{getElementById:()=>dummy},localStorage:{getItem:()=>null},console});
vm.runInContext(code,ctx);
const tests=[
['Registration rejects duplicate case-insensitive serial',`add('pc-1','PC','Lab');try{add('PC-1','PC','Stores');throw Error('no rejection')}catch(e){if(e.message!=='Serial already registered.')throw e}`],
['Return to service without repair rejected',`try{move('PC-1','Return to service','Lab','reason');throw Error('no rejection')}catch(e){if(!e.message.includes('requires repair intake'))throw e}`],
['Repair intake and return changes state, preserving preceding event',`move('PC-1','Repair intake','Bench','fault');move('PC-1','Return to service','Lab','fixed');if(db.assets[0].state!=='Reused'||db.events.length!==3||db.events[1].state!=='Repair')throw Error('state mismatch')`],
['Transfer keeps state',`move('PC-1','Transfer','Lab 2','relocation');if(db.assets[0].custodian!=='Lab 2'||db.assets[0].state!=='Reused')throw Error('state mismatch')`],
['Recycled asset closes further custody events',`move('PC-1','Recycle handover','Recycler','ref');try{move('PC-1','Transfer','Lab','bad');throw Error('no rejection')}catch(e){if(!e.message.includes('closed'))throw e}if(db.events.length!==5)throw Error('wrong count')`],
['CSV quoting and spreadsheet formula-prefix neutralization',`if(csv('=1+1')!==String.fromCharCode(34,39)+'=1+1'+String.fromCharCode(34)||csv('a"b')!=='"a""b"')throw Error('CSV escape failed')`]
];
let out=[];for(const [name,body] of tests){vm.runInContext(body,ctx);out.push('PASS: '+name)};fs.writeFileSync(__dirname+'/logic-tests.txt',out.join('\n')+'\n');console.log(out.join('\n'));
