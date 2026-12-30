(function(g){
'use strict';
const maxFile=15*1024*1024,maxEntry=10*1024*1024;
const txt=new TextDecoder(),enc=new TextEncoder();
const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?(0xEDB88320^(n>>>1)):n>>>1;return n>>>0});
function crc32(a){let n=0xffffffff;for(const b of a)n=(n>>>8)^crcTable[(n^b)&255];return (n^0xffffffff)>>>0}
function asBytes(x){return x instanceof Uint8Array?x:new Uint8Array(x)}
async function unzipWord(input){
 const a=asBytes(input);if(a.length>maxFile)throw Error('File exceeds 15 MB limit.');if(a.length<22||a[0]!==0x50||a[1]!==0x4b)throw Error('Not a valid Office Open XML ZIP archive.');const d=new DataView(a.buffer,a.byteOffset,a.byteLength),u32=i=>d.getUint32(i,true),u16=i=>d.getUint16(i,true);let end=-1;
 for(let i=a.length-22;i>=Math.max(0,a.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===a.length){end=i;break}
 if(end<0)throw Error('ZIP central directory not found.');if(u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))throw Error('Multi-volume ZIP not supported.');
 const count=u16(end+10),length=u32(end+12),start=u32(end+16);if(count>2000||length>maxFile||start+length>end||count===65535)throw Error('ZIP not supported (too many entries or ZIP64).');
 const wanted=new Set(['[Content_Types].xml','word/document.xml','word/styles.xml','word/settings.xml','docProps/core.xml']),parts={};let i=start;
 for(let k=0;k<count;k++){
  if(i+46>start+length||u32(i)!==0x02014b50)throw Error('Invalid ZIP directory.');
  const flags=u16(i+8),method=u16(i+10),crc=u32(i+16),compressed=u32(i+20),size=u32(i+24),nl=u16(i+28),xl=u16(i+30),cl=u16(i+32),off=u32(i+42);
  if(i+46+nl+xl+cl>start+length)throw Error('Invalid ZIP directory filename.');
  const name=txt.decode(a.subarray(i+46,i+46+nl));i+=46+nl+xl+cl;
  if(!wanted.has(name))continue;if(parts[name]!==undefined)throw Error('Duplicate DOCX part.');if(flags&1)throw Error('Encrypted Word archive not supported.');if(size>maxEntry||compressed>maxFile||off+30>start)throw Error('Oversize or invalid part.');
  if(u32(off)!==0x04034b50)throw Error('Local ZIP entry missing.');const dataOff=off+30+u16(off+26)+u16(off+28);if(dataOff+compressed>start||txt.decode(a.subarray(off+30,off+30+u16(off+26)))!==name)throw Error('ZIP part address mismatch.');
  const packed=a.subarray(dataOff,dataOff+compressed);let bytes;
  if(method===0)bytes=packed;else if(method===8){
   if(typeof DecompressionStream==='undefined')throw Error('This browser cannot decompress DOCX. Try a current Chrome/Edge browser.');
   let stream;try{stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw'))}catch{throw Error('Raw ZIP decompression unavailable. Try a newer browser.')};
   const reader=stream.getReader(), chunks=[];let len=0;try{for(;;){const {done,value}=await reader.read();if(done)break;len+=value.length;if(len>maxEntry||len>size){await reader.cancel();throw Error('Decompressed XML exceeds advertised size.')}chunks.push(value)}}finally{reader.releaseLock()}bytes=new Uint8Array(len);let p=0;for(const c of chunks){bytes.set(c,p);p+=c.length}
  }else throw Error('Unsupported ZIP compression method.');
  if(bytes.length!==size||crc32(bytes)!==crc)throw Error('Corrupt ZIP part (CRC/size mismatch).');parts[name]=txt.decode(bytes);
 }
 if(!parts['[Content_Types].xml']||!parts['word/document.xml'])throw Error('ZIP does not contain a DOCX main document.');
 if(!parts['[Content_Types].xml'].includes('wordprocessingml.document.main+xml'))throw Error('Only standard .docx documents are supported, not macro-enabled templates.');
 return parts;
}
function decodeXML(s){return s.replace(/&(?:lt|gt|amp|quot|apos|#\d+|#x[\da-f]+);/gi,m=>{const k=m.slice(1,-1);if(k[0]==='#'){const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1));return n>=0&&n<=0x10ffff?String.fromCodePoint(n):'�'}return ({lt:'<',gt:'>',amp:'&',quot:'"',apos:"'"})[k]??m})}
function parseXML(source){
 if(!source)return {name:'_root',attrs:{},children:[],text:''};if(/<!DOCTYPE|<!ENTITY/i.test(source))throw Error('Unsupported XML external entity or document type.');
 // A narrow tokenizer sufficient for OOXML element/attribute inspection, not a general XML validator.
 const root={name:'_root',attrs:{},children:[],text:''},stack=[root];
 const tokens=source.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[[\s\S]*?\]\]>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g)||[];
 for(const t of tokens){if(t.startsWith('<?')||t.startsWith('<!--'))continue;if(t.startsWith('<![CDATA[')){stack.at(-1).text+=t.slice(9,-3);continue}if(!t.startsWith('<')){stack.at(-1).text+=decodeXML(t);continue}
  if(/^<\//.test(t)){const tag=t.slice(2,-1).trim();if(stack.length===1||stack.at(-1).qname!==tag)throw Error('Unbalanced XML document.');stack.pop();continue}
  const name=t.match(/^<([^\s/>]+)/)?.[1];if(!name||name.startsWith('!'))throw Error('Unsupported XML construct.');
  const n={qname:name,name:name.split(':').at(-1),attrs:{},children:[],text:''};for(const m of t.matchAll(/([^\s=<>]+)\s*=\s*("([^"]*)"|'([^']*)')/g)){const k=m[1].split(':').at(-1);n.attrs[k]=decodeXML(m[3]??m[4])}stack.at(-1).children.push(n);if(!t.endsWith('/>'))stack.push(n);
  if(stack.length>150)throw Error('XML structure is too deep for this preview.');
 }
 if(stack.length!==1)throw Error('Incomplete XML document.');return root;
}
const kids=(n,name)=>n.children.filter(c=>!name||c.name===name);
function all(n,name){let list=[];for(const c of n.children){if(c.name===name)list.push(c);list=list.concat(all(c,name))}return list}
const first=(n,name)=>all(n,name)[0],textOf=n=>n?all(n,'t').map(t=>t.text).join(' ').trim()||n.text.trim():'';
const f=(id,status,name,observed,action)=>({id,status,name,observed,action});
function inspectWord(parts){
 const doc=parseXML(parts['word/document.xml']), styles=parseXML(parts['word/styles.xml']), props=parseXML(parts['docProps/core.xml']);
 if(!first(doc,'document')||!first(doc,'body'))throw Error('Expected Word main document and body.');
 const title=first(props,'title')?.text.trim()||'', lang=[...all(doc,'lang'),...all(styles,'lang')].map(x=>x.attrs.val).filter(Boolean);
 const map={};for(const style of all(styles,'style')){const level=first(style,'outlineLvl')?.attrs.val,name=first(style,'name')?.attrs.val??style.attrs.styleId??'';const n=level!==undefined?+level+1:+(name.match(/^heading\s*([1-9])$/i)?.[1]??0);if(n>=1&&n<=9)map[style.attrs.styleId]=n;}
 const headings=all(doc,'p').map(p=>{const prop=kids(p,'pPr')[0];if(!prop)return null;let n=first(prop,'outlineLvl')?.attrs.val;const id=first(prop,'pStyle')?.attrs.val||'';return {level:n!==undefined?+n+1:map[id]||+(id.match(/^Heading([1-9])$/i)?.[1]??0),text:textOf(p)}}).filter(x=>x&&x.level>=1&&x.level<=9);
 const bad=headings.filter((h,i)=>h.level>(i?headings[i-1].level+1:1));
 const images=all(doc,'docPr'),missing=images.filter(x=>!String(x.attrs.descr||'').trim());const links=all(doc,'hyperlink'),generic=links.filter(x=>!textOf(x)||/^(click here|here|read more|more|link|https?:\/\/\S+)$/i.test(textOf(x)));const tables=all(doc,'tbl'),without=tables.filter(t=>{const row=kids(t,'tr')[0],h=row&&first(row,'tblHeader');return !h||['0','false','off'].includes(h.attrs.val)});
 const flags=[f('title',title?'pass':'issue','Document title',title?'Non-empty core title found: '+title:'No core title found','Set the document title in File → Info → Properties.'),f('lang',lang.length?'pass':'issue','Language metadata',lang.length?'Language setting(s): '+[...new Set(lang)].slice(0,8).join(', '):'No language setting found in inspected main/styles XML','Set the document’s proofing language and check multilingual sections.'),f('headings',headings.length?(bad.length?'issue':'pass'):'issue','Heading structure',headings.length?headings.length+' heading(s); '+bad.length+' level jump(s).':'No built-in heading or outline level found in main document.','Use built-in heading styles in order; inspect navigation pane and reading order.'),f('images',images.length?(missing.length?'issue':'pass'):'manual','Drawing alternative text',images.length?missing.length+' of '+images.length+' drawing object(s) have empty description.':'No DrawingML docPr object observed; legacy or embedded images not assessed.','Add accurate alt text or mark decorative objects appropriately; inspect every image.'),f('links',links.length?(generic.length?'issue':'pass'):'manual','Hyperlink labels',links.length?generic.length+' of '+links.length+' explicit hyperlink(s) appear generic or empty.':'No explicit hyperlink element observed. Field-based links may be missed.','Use descriptive labels and verify destination and context.'),f('tables',tables.length?(without.length?'issue':'pass'):'manual','Table header row',tables.length?without.length+' of '+tables.length+' table(s) lack a marked first header row.':'No main-document table found.','Mark repeating header rows, avoid unnecessary merged cells and review table reading order.'),f('visual','manual','Rendered reading order and keyboard access','Not assessed by structural XML screening.','Open Word or LibreOffice; run accessibility checker and verify keyboard/screen-reader behavior manually.'),f('contrast','manual','Color contrast and content quality','Not assessed; quality of alt text, complex layouts, charts, equations, headers and embedded objects need review.','Review visible content, alt text quality, contrast and reading order with an assistive technology.')];
 return {type:'DOCX',metrics:{paragraphs:all(doc,'p').length,headings:headings.length,drawings:images.length,tables:tables.length,links:links.length},findings:flags,detail:headings.map(x=>'H'+x.level+': '+x.text).slice(0,40)}
}
function pdfDirectString(src,key){const m=src.match(new RegExp('/'+key+'(?=[\\s/<>()[\\]{}%])\\s*(\\((?:\\\\.|[^\\\\)])*\\)|<[\\da-fA-F\\s]+>)'));if(!m)return '';const s=m[1];if(s[0]==='(')return s.slice(1,-1).replace(/\\([0-7]{1,3}|[nrtbf()\\])/g,(_,x)=>/^[0-7]/.test(x)?String.fromCharCode(parseInt(x,8)):({n:'\n',r:'\r',t:'\t',b:'\b',f:'\f'}[x]??x)).trim();
 const h=s.slice(1,-1).replace(/\s/g,'');const dat=new Uint8Array((h.length+1)>>1);for(let i=0;i<dat.length;i++)dat[i]=parseInt(h.slice(2*i,2*i+2).padEnd(2,'0'),16);return (dat[0]===254&&dat[1]===255?new TextDecoder('utf-16be').decode(dat.subarray(2)):new TextDecoder('windows-1252').decode(dat)).trim()}
function inspectPDF(input){
 const a=asBytes(input);if(a.length>maxFile)throw Error('File exceeds 15 MB limit.');const s=new TextDecoder('windows-1252').decode(a);
 if(!/^%PDF-\d\.\d/.test(s.slice(0,12))||!s.slice(-2048).includes('%%EOF'))throw Error('Invalid PDF header or missing EOF marker.');
 // Inspect readable dictionaries only. Do not execute, render or decompress content streams.
 const raw=s.replace(/\bstream(?:\r\n|\r|\n)[\s\S]*?\bendstream\b/g,'');if(/\/Encrypt\b/.test(raw))throw Error('Encrypted PDF not supported. Export an unencrypted, nonsensitive copy.');
 let objects=[];for(const m of raw.matchAll(/(?:^|[\r\n])\s*(\d+)\s+(\d+)\s+obj\b([\s\S]*?)\bendobj\b/g))objects.push({id:m[1],body:m[3]});
 const packed=/\/Type\s*\/ObjStm\b|\/Type\s*\/XRef\b/.test(raw),catalog=[...objects].reverse().find(x=>/\/Type\s*\/Catalog\b/.test(x.body)),title=pdfDirectString(raw,'Title'),lang=catalog?pdfDirectString(catalog.body,'Lang'):'',structure=!!catalog&&/\/StructTreeRoot\s+(?:\d+\s+\d+\s+R|<<)/.test(catalog.body),markRef=catalog?.body.match(/\/MarkInfo\s+(\d+)\s+(\d+)\s+R\b/),markObject=markRef?objects.find(x=>x.id===markRef[1]):null,mark=!!catalog&&(/\/Marked\s+true\b/.test(catalog.body)||!!markObject&&/\/Marked\s+true\b/.test(markObject.body)),pages=objects.filter(x=>/\/Type\s*\/Page\b/.test(x.body)).length;
 const absent=packed||!catalog?'manual':'issue',flags=[f('title',title?'pass':absent,'Title metadata',title?'Readable title: '+title:'No direct non-empty /Title observed in readable dictionaries.','Set document title; verify PDF Properties and XMP metadata.'),f('lang',lang?'pass':absent,'Catalog language',lang?'Readable /Lang: '+lang:'No direct non-empty /Lang observed in readable catalog.','Set the PDF document language with an accessible authoring/export tool.'),f('tags',structure?'pass':absent,'Tag-tree indicator',structure?'Readable /StructTreeRoot reference observed. This is not proof of usable tags.':'No readable catalog /StructTreeRoot reference observed.','Export as tagged PDF; inspect tag hierarchy, reading order and coverage in a PDF accessibility tool.'),f('marked',mark?'pass':markRef&&!markObject?'manual':absent,'Marked-content indicator',mark?'Readable /Marked true observed in readable catalog or referenced MarkInfo.':'No readable /Marked true observed; unresolved or compressed MarkInfo may be missed.','Verify MarkInfo and tagged-content coverage with a PDF accessibility checker.'),f('page','manual','Page-tree visibility',pages?pages+' visible /Type /Page object(s); this is not an authoritative page count.':'No uncompressed page dictionaries observed.','Open the document in a PDF reader and verify actual pages; compressed/indirect objects may be missed.'),f('text','manual','Text layer and scanned pages','Content streams were not decoded; text layer and OCR not assessed.','Check text selection, OCR scanned pages, text order and correct character mappings.'),f('images','manual','Image and control semantics','Alt text, tables, heading tags, annotation labels, forms and linked content are not assessed.','Inspect PDF tag tree and alternative descriptions; test forms and reading order.'),f('contrast','manual','Contrast and screen-reader usability','Not assessed by this structural preview.','Use an actual PDF accessibility checker and screen reader; verify contrast and tab order.')];
 if(packed)flags.unshift(f('packing','manual','Compressed/indirect PDF structures','Object or cross-reference streams detected. Missing signals may be hidden inside them.','Use a dedicated PDF parser/accessibility checker for full inspection. No failure inferred from unavailable evidence.'));
 return {type:'PDF',metrics:{visiblePageObjects:pages,readableObjects:objects.length,catalogObserved:catalog?'Yes':'No',packedObjects:packed?'Detected':'Not detected'},findings:flags,detail:[s.split(/[\r\n]/)[0],'Uncompressed dictionary inspection only; not a validator.',packed?'Compressed structures detected.':'No object-stream markers observed.']};
}
function summarize(result){return Object.fromEntries(['pass','issue','manual'].map(x=>[x,result.findings.filter(y=>y.status===x).length]))}
function report(result,name){const s=summarize(result);return ['DOCREADY V2 • LOCAL STRUCTURAL SCREENING', 'File: '+name,'Type: '+result.type,'Pass indicators: '+s.pass+' | Potential issues: '+s.issue+' | Manual review: '+s.manual,'Not an accessibility certification. No content uploaded.','','Metrics:',...Object.entries(result.metrics).map(([k,v])=>k+': '+v),'','Findings:',...result.findings.flatMap(i=>['['+i.status.toUpperCase()+'] '+i.name, 'Observed: '+i.observed,'Action: '+i.action,'']), 'Additional structural details:',...result.detail].join('\n')}
const api={crc32,unzipWord,parseXML,inspectWord,inspectPDF,summarize,report};if(typeof module!=='undefined')module.exports=api;else g.DocCore=api;
})(globalThis)
