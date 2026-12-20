/* Run: node self-test.mjs (Node 24+). No third-party install required. */
import assert from 'node:assert/strict';
import {createExtraction,locateMatches,textFromItems,MAX_BYTES} from './pdf-reader.mjs';
import {PdfResourceFactory} from './pdf-resources.mjs';

function syntheticPdf(lines){
  const objects=['<< /Type /Catalog /Pages 2 0 R >>',''];
  const fontId=3;objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const ids=[];
  for(const pageLines of lines){
    const pageId=objects.length+1,streamId=pageId+1;
    ids.push(pageId+' 0 R');
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 '+fontId+' 0 R >> >> /Contents '+streamId+' 0 R >>');
    const stream='BT /F1 12 Tf 72 720 Td '+pageLines.map((line,i)=>(i?'0 -20 Td ':'')+'('+line.replace(/[()\\]/g,'\\$&')+') Tj').join(' ')+' ET';
    objects.push('<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream');
  }
  objects[1]='<< /Type /Pages /Kids ['+ids.join(' ')+'] /Count '+ids.length+' >>';
  let pdf='%PDF-1.4\n';const offsets=[0];
  objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
  const xref=Buffer.byteLength(pdf);
  pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  return new Uint8Array(Buffer.from(pdf));
}

const progress=[];
const fixture=syntheticPdf([
  ['DEMO FIKTIF - Halaman pertama','Menimbang bahwa bukti harus diperiksa.'],
  ['DEMO FIKTIF - Halaman kedua','Mengadili: bukti dan bukti tambahan.'],
  []
]);
const pages=await createExtraction(fixture,(i,n)=>progress.push([i,n])).promise;
assert.equal(pages.length,3);
assert.match(pages[0],/Menimbang bahwa bukti harus diperiksa/);
assert.match(pages[1],/Mengadili: bukti dan bukti tambahan/);
assert.equal(pages[2],'');
assert.deepEqual(progress,[[1,3],[2,3],[3,3]]);
assert.deepEqual(locateMatches(pages,'BUKTI').map(({index,count})=>[index,count]),[[0,1],[1,2]]);
assert.equal(locateMatches(pages,'tidak ada istilah').length,0);
assert.equal(textFromItems([{str:'satu',hasEOL:true},{str:'dua'}]),'satu\ndua');
const factory=new PdfResourceFactory();
assert.ok((await factory.fetch({kind:'standardFontDataUrl',filename:'FoxitSerif.pfb'})).length>0);
assert.ok((await factory.fetch({kind:'cMapUrl',filename:'UniJIS-UCS2-H.bcmap'})).length>0);
await assert.rejects(factory.fetch({kind:'cMapUrl',filename:'tidak-ada.bcmap'}));
await assert.rejects(createExtraction(new Uint8Array(MAX_BYTES+1)).promise,/40 MB/);
await assert.rejects(createExtraction(new Uint8Array([1,2,3])).promise);
console.log('PASS: PDF tiga halaman, ekstraksi teks yang sebenarnya dengan PDF.js, halaman kosong, progres, pencarian, font/CMap, batas ukuran, dan PDF rusak.');
