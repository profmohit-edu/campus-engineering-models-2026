const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('./core.js');
let n=0;async function test(name,f){await f();n++;console.log('PASS '+name)}
const get=name=>fs.readFileSync('examples/'+name);
(async()=>{
 let bad,good,pdf;
 await test('actual compressed DOCX ZIP extraction & issue-rich structure',async()=>{bad=C.inspectWord(await C.unzipWord(get('sample-issues.docx')));assert.deepEqual(C.summarize(bad),{pass:1,issue:3,manual:4});assert.equal(bad.metrics.paragraphs,7);assert.equal(bad.metrics.headings,2);assert(bad.detail[1].startsWith('H3'))});
 await test('actual improved DOCX: title, ordered headings and table header pass',async()=>{good=C.inspectWord(await C.unzipWord(get('sample-improved.docx')));assert.deepEqual(C.summarize(good),{pass:4,issue:0,manual:4});assert.equal(good.metrics.tables,1);assert(good.detail[1].startsWith('H2'))});
 await test('actual PDF metadata & untagged dictionary checks',()=>{pdf=C.inspectPDF(get('sample-untagged.pdf'));assert.deepEqual(C.summarize(pdf),{pass:2,issue:2,manual:4});assert.equal(pdf.metrics.visiblePageObjects,1);assert(pdf.findings.find(f=>f.id==='lang').observed.includes('en-IN'))});
 await test('invalid file rejected (PDF)',()=>assert.throws(()=>C.inspectPDF(Buffer.from('not a pdf')),/Invalid PDF/));
 await test('invalid file rejected (Word)',()=>assert.rejects(()=>C.unzipWord(Buffer.from('not a zip')),/valid Office/));
 await test('PDF encryption refused',()=>assert.throws(()=>C.inspectPDF(Buffer.from('%PDF-1.7\n1 0 obj\n<< /Encrypt 3 0 R >>\nendobj\n%%EOF')),/Encrypted/));
 await test('compressed PDF indicators do not infer failure',()=>{const r=C.inspectPDF(Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /ObjStm >>\nendobj\n%%EOF'));assert.equal(C.summarize(r).issue,0);assert.equal(r.metrics.packedObjects,'Detected')});
 await test('complex XML guards external entities',()=>assert.throws(()=>C.parseXML('<!DOCTYPE x [ <!ENTITY abc SYSTEM "file:///tmp/example"> ]><x>&abc;</x>'),/Unsupported/));
 await test('actual OOXML malformed part blocked by CRC',async()=>{let b=Buffer.from(get('sample-issues.docx'));let i=b.indexOf(Buffer.from('word/document.xml'));assert(i>0);const header=i-30;assert.equal(b.readUInt32LE(header),0x04034b50);let off=i+b.readUInt16LE(header+26)+b.readUInt16LE(header+28);b[off+10]^=0xff;await assert.rejects(()=>C.unzipWord(b))});
 await test('XML entity decoding and namespaced attributes',()=>{let x=C.parseXML('<w:p><w:r><w:t>Hi &amp; Bye</w:t></w:r><w:pStyle w:val="Heading2"/></w:p>');assert.equal(x.children[0].children[0].children[0].text,'Hi & Bye');assert.equal(x.children[0].children[1].attrs.val,'Heading2')});
 await test('report retains manual review and caveats',()=>{assert(C.report(good,'test.docx').includes('Manual review: 4'));assert(C.report(pdf,'test.pdf').includes('Not an accessibility certification'));assert(C.report(bad,'test.docx').includes('Potential issues: 3'))});
 console.log(n+' checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
