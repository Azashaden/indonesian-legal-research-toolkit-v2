/* Indonesian Legal Research Toolkit v0.2 — client-side text-only PDF reader. */
import * as pdfjs from './pdf.min.mjs';
import {PdfResourceFactory} from './pdf-resources.mjs';

pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.mjs', import.meta.url).href;
export const MAX_BYTES = 40 * 1024 * 1024;
export const MAX_PAGES = 500;
export const MAX_CHARS = 5_000_000;

export function textFromItems(items) {
  // Preserve line breaks and spaces from text items, not inferred legal meaning.
  let out='';
  for(const item of items){
    if(typeof item.str!=='string') continue;
    if(item.str && out && !/\s$/.test(out) && !/^\s/.test(item.str))out+=' ';
    out+=item.str;
    if(item.hasEOL)out+='\n';
  }
  return out.trim();
}
export function locateMatches(pages, query) {
  const q=query.trim().toLocaleLowerCase('id');
  if(!q)return [];
  return pages.flatMap((page,i)=>{
    const text=page.toLocaleLowerCase('id');
    let count=0,first=text.indexOf(q),at=first;
    while(at!==-1){count++;at=text.indexOf(q,at+q.length);}
    if(first<0)return [];
    const start=Math.max(0,first-55),end=Math.min(page.length,first+q.length+70);
    return [{index:i,count,snippet:(start?'…':'')+page.slice(start,end).replace(/\s+/g,' ')+(end<page.length?'…':'')}];
  });
}

export function createExtraction(bytes,onProgress=()=>{}) {
  let cancelled=false;
  let loadingTask=null;
  const promise=(async()=>{
    if(bytes.byteLength>MAX_BYTES)throw new Error('Ukuran PDF melebihi batas 40 MB.');
    loadingTask=pdfjs.getDocument({
      data:bytes, isEvalSupported:false, useWasm:false, useWorkerFetch:false,
      BinaryDataFactory:PdfResourceFactory, cMapUrl:'embedded:/', standardFontDataUrl:'embedded:/',
      disableFontFace:true, useSystemFonts:false, stopAtErrors:true,
      enableXfa:false
    });
    try{
      const doc=await loadingTask.promise;
      if(doc.numPages>MAX_PAGES)throw new Error('PDF melebihi batas 500 halaman. Pecah dokumen menjadi beberapa bagian.');
      const pages=[];let length=0;
      for(let number=1;number<=doc.numPages;number++){
        if(cancelled)throw new Error('Ekstraksi dibatalkan.');
        const page=await doc.getPage(number);
        const content=await page.getTextContent();
        const text=textFromItems(content.items);
        length+=text.length;
        if(length>MAX_CHARS)throw new Error('Teks PDF melebihi batas 5 juta karakter. Pecah dokumen.');
        pages.push(text);
        page.cleanup();
        onProgress(number,doc.numPages);
      }
      return pages;
    } finally{
      if(!cancelled)await loadingTask.destroy();
    }
  })();
  return {promise,cancel:async()=>{cancelled=true;if(loadingTask)await loadingTask.destroy();}};
}

const $=id=>document.getElementById(id);
const elements=[
  'pdfFile','pdfStart','pdfCancel','pdfProgress','pdfStatus','pdfWorkspace',
  'pdfMeta','pdfPrev','pdfNext','pdfPage','pdfPageLabel','pdfText',
  'pdfSearch','pdfSearchSummary','pdfResults','pdfResultPages',
  'pdfTarget','pdfInsert','pdfDownload','pdfClear'];
const nodes=typeof document==='undefined'?{}:Object.fromEntries(elements.map(id=>[id,$(id)]));
if(elements.every(id=>nodes[id])) bindReader();

function bindReader(){
  let pages=[],name='',pageIndex=0,active=null,run=0,matches=[],resultPage=0;
  const FIND_LIMIT=20;
  const status=(text,error=false)=>{nodes.pdfStatus.textContent=text;nodes.pdfStatus.classList.toggle('error',error);};
  const limitField=(field)=>Number(field.maxLength)>0?field.maxLength:8000;
  nodes.pdfStart.disabled=false;status('Pilih dokumen untuk memulai.');
  function updatePage(index){
    if(!pages.length)return;
    pageIndex=Math.max(0,Math.min(pages.length-1,index));
    nodes.pdfPage.value=String(pageIndex+1);
    nodes.pdfPageLabel.textContent='dari '+pages.length;
    nodes.pdfText.value=pages[pageIndex]||'';
    nodes.pdfText.placeholder=pages[pageIndex]?'':'Halaman ini tidak memiliki teks yang dapat diekstrak.';
    nodes.pdfPrev.disabled=pageIndex===0;
    nodes.pdfNext.disabled=pageIndex===pages.length-1;
    nodes.pdfInsert.disabled=!pages[pageIndex].trim();
  }
  function renderMatches(){
    nodes.pdfResults.replaceChildren();
    const query=nodes.pdfSearch.value.trim();
    matches=locateMatches(pages,query);
    const start=resultPage*FIND_LIMIT;
    nodes.pdfSearchSummary.textContent=query?matches.length+' halaman cocok · '+matches.reduce((s,m)=>s+m.count,0)+' kemunculan':'Masukkan kata atau frasa untuk mencari di seluruh halaman.';
    for(const m of matches.slice(start,start+FIND_LIMIT)){
      const b=document.createElement('button');
      b.type='button';b.className='pdf-match';
      const strong=document.createElement('strong');strong.textContent='Halaman '+(m.index+1)+' · '+m.count+' hasil';
      const span=document.createElement('span');span.textContent=m.snippet;
      b.append(strong,span);b.addEventListener('click',()=>{updatePage(m.index);nodes.pdfText.focus();});
      nodes.pdfResults.append(b);
    }
    nodes.pdfResultPages.replaceChildren();
    if(matches.length>FIND_LIMIT){
      const previous=document.createElement('button');previous.type='button';previous.textContent='Hasil sebelumnya';previous.disabled=resultPage===0;
      previous.addEventListener('click',()=>{resultPage--;renderMatches();});
      const next=document.createElement('button');next.type='button';next.textContent='Hasil berikutnya';next.disabled=start+FIND_LIMIT>=matches.length;
      next.addEventListener('click',()=>{resultPage++;renderMatches();});
      nodes.pdfResultPages.append(previous,next);
    }
  }
  function clearDoc(){
    pages=[];name='';pageIndex=0;resultPage=0;matches=[];
    nodes.pdfWorkspace.hidden=true;nodes.pdfProgress.hidden=true;
    nodes.pdfText.value='';nodes.pdfSearch.value='';nodes.pdfResults.replaceChildren();
    nodes.pdfResultPages.replaceChildren();
  }
  async function cancel(){
    run++;
    if(active){const task=active;active=null;try{await task.cancel();}catch{}}
    nodes.pdfStart.disabled=false;nodes.pdfCancel.hidden=true;nodes.pdfProgress.hidden=true;
  }
  nodes.pdfStart.addEventListener('click',async()=>{
    const file=nodes.pdfFile.files[0];
    if(!file){status('Pilih file PDF terlebih dahulu.',true);return;}
    if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){status('File harus berformat PDF.',true);return;}
    if(file.size>MAX_BYTES){status('Ukuran PDF melebihi 40 MB.',true);return;}
    await cancel();clearDoc();const current=++run;
    nodes.pdfStart.disabled=true;nodes.pdfCancel.hidden=false;
    nodes.pdfProgress.hidden=false;nodes.pdfProgress.removeAttribute('value');
    status('Membaca file secara lokal…');
    try{
      const bytes=new Uint8Array(await file.arrayBuffer());
      if(current!==run)return;
      const marker=new TextDecoder('ascii').decode(bytes.subarray(0,1024));
      if(!marker.includes('%PDF-'))throw new Error('Isi file tidak cocok dengan format PDF.');
      active=createExtraction(bytes,(done,total)=>{
        if(current!==run)return;
        nodes.pdfProgress.max=total;nodes.pdfProgress.value=done;
        status('Mengekstrak halaman '+done+' dari '+total+'…');
      });
      const result=await active.promise;
      if(current!==run)return;
      pages=result;name=file.name;
      const empty=pages.filter(p=>!p.trim()).length;
      nodes.pdfWorkspace.hidden=false;
      nodes.pdfMeta.textContent=name+' · '+pages.length+' halaman · '+(pages.length-empty)+' berisi teks';
      nodes.pdfPage.max=String(pages.length);
      updatePage(0);renderMatches();
      status(empty===pages.length?'Tidak ada lapisan teks yang dapat dibaca. PDF mungkin hasil pindaian; OCR belum tersedia.':empty?'Selesai. '+empty+' halaman tanpa teks; periksa apakah halaman tersebut berupa pindaian.':'Ekstraksi teks selesai. Periksa teks terhadap PDF asli.');
    }catch(err){
      if(current!==run)return;
      const msg=err?.name==='PasswordException'?'PDF terkunci kata sandi. Gunakan salinan yang tidak terkunci.':err?.message||'Kesalahan saat membaca PDF.';
      status('Gagal: '+msg,true);
    }finally{
      if(current===run){active=null;nodes.pdfStart.disabled=false;nodes.pdfCancel.hidden=true;nodes.pdfProgress.hidden=true;}
    }
  });
  nodes.pdfCancel.addEventListener('click',async()=>{await cancel();status('Ekstraksi dibatalkan.');});
  nodes.pdfClear.addEventListener('click',()=>{clearDoc();nodes.pdfFile.value='';status('Dokumen dibersihkan dari sesi.');});
  nodes.pdfPrev.addEventListener('click',()=>updatePage(pageIndex-1));
  nodes.pdfNext.addEventListener('click',()=>updatePage(pageIndex+1));
  nodes.pdfPage.addEventListener('change',()=>{
    const n=Number(nodes.pdfPage.value);updatePage(Number.isFinite(n)?Math.floor(n)-1:pageIndex);
  });
  nodes.pdfSearch.addEventListener('input',()=>{resultPage=0;renderMatches();});
  nodes.pdfInsert.addEventListener('click',()=>{
    const field=$(nodes.pdfTarget.value);
    if(!field||!pages[pageIndex]?.trim())return;
    const start=nodes.pdfText.selectionStart,end=nodes.pdfText.selectionEnd;
    const selected=end>start?nodes.pdfText.value.slice(start,end).trim():nodes.pdfText.value.trim();
    if(!selected){status('Pilih bagian teks atau gunakan satu halaman yang berisi teks.',true);return;}
    const quote='[PDF: '+name+' | halaman PDF '+(pageIndex+1)+']\n'+selected;
    const next=field.value.trim()?(field.value.trim()+'\n\n'+quote):quote;
    if(next.length>limitField(field)){status('Kutipan terlalu panjang untuk kolom tujuan. Seleksi bagian teks yang lebih pendek.',true);return;}
    field.value=next;
    field.dispatchEvent(new Event('input',{bubbles:true}));
    status('Kutipan ditambahkan ke kolom matriks. Lengkapi nomor putusan dan simpan putusan secara manual.');
    field.scrollIntoView({behavior:'smooth',block:'center'});field.focus();
  });
  nodes.pdfDownload.addEventListener('click',()=>{
    const text=pages.map((p,i)=>'=== Halaman PDF '+(i+1)+' ===\n'+p).join('\n\n');
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    a.href=url;a.download=name.replace(/\.pdf$/i,'')+'-teks.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}
