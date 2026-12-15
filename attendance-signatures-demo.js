import {zipText} from './roster-export.js?v=1c54f2809436';
const mimeTypes={
  'application/pdf': '%PDF-',
  'image/png': '\x89PNG\r\n\x1a\n',
  'image/jpeg': '\xff\xd8\xff'
};
const bin=value=>Uint8Array.from(atob(value),letter=>letter.charCodeAt(0));
const utf8=new TextEncoder();

function pdfFromImage(jpg,width,height){
  const parts=[],offsets=[0];
  let length=0;
  function append(value){
    const part=typeof value==='string'?utf8.encode(value):value;
    length+=part.length;parts.push(part);
  }
  function object(...values){
    offsets.push(length);append(offsets.length-1+' 0 obj\n');values.forEach(append);append('\nendobj\n');
  }
  append('%PDF-1.4\n');
  object('<< /Type /Catalog /Pages 2 0 R >>');
  object('<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
  object('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Scan 4 0 R >> >> /Contents 5 0 R >>');
  object('<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');
  const draw='q 595 0 0 842 0 0 cm /Scan Do Q\n';
  object('<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream');
  const start=length;
  append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  offsets.slice(1).forEach(offset=>append(String(offset).padStart(10,'0')+' 00000 n \n'));
  append('trailer << /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'});
}

async function openPdf(bytes){
  const pdfjs=await import('./vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;
  return pdfjs.getDocument({data:bytes,isEvalSupported:false,useWasm:false,disableFontFace:true}).promise;
}
function download(blob,name){
  return new Response(blob,{headers:{'Content-Type':blob.type,'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(name)}});
}
function renderSummary(workspace,id){
  const canvas=document.createElement('canvas');canvas.width=1050;canvas.height=1486;
  const context=canvas.getContext('2d');
  context.fillStyle='#fff';context.fillRect(0,0,canvas.width,canvas.height);
  context.fillStyle='#241718';context.font='bold 36px sans-serif';
  context.fillText('考勤簽字確認表',70,96);
  context.font='23px sans-serif';context.fillText(workspace.period,70,141);
  if(id){
    const person=workspace.employees.find(e=>e.employment_id===id);
    context.fillText(person.display_name+'  '+person.employee_no,270,141);
    context.fillText('日期                 上班                  下班                 工時',70,202);
    const count=new Date(Date.parse(workspace.period+'-01')+32*86400000);
    count.setUTCDate(0);
    for(let n=1;n<=count.getUTCDate();n++){
      const date=workspace.period+'-'+String(n).padStart(2,'0');
      const day=person.source.records.find(d=>d.scope.work_day===date);
      const facts=day&&!day.source_changed&&!day.source_stale&&day.review_state!=='returned'&&day.adopted?.facts;
      const y=242+n*34;
      const punch=kind=>facts?.punches?.find(p=>p.check_type===kind)?.actual_at?.slice(11,16)??'—';
      [date,punch('OnDuty'),punch('OffDuty'),facts?facts.selected_leave?.name??(Number(facts.actual_minutes??0)/60).toFixed(1)+'h':'—'].forEach((text,i)=>context.fillText(text,70+215*i,y));
    }
    context.fillText('員工簽字 ___________________       日期 ___________________',70,1390);
    return pdfFromImage(bin(canvas.toDataURL('image/jpeg',.87).split(',')[1]),canvas.width,canvas.height);
  }
  const widths=[70,280,515,680,850];
  ['工號','姓名','本月出勤','總工時','簽字'].forEach((value,i)=>context.fillText(value,widths[i],204));
  workspace.employees.filter(person=>person.can_print_month).forEach((person,i)=>{
    const eligible=person.source.records.filter(day=>day.adopted&&!day.source_changed&&!day.source_stale&&day.review_state!=='returned');
    const work=eligible.map(day=>Number(day.adopted.facts.actual_minutes??day.adopted.facts.normal_minutes??0));
    const y=257+56*i;
    context.fillStyle='#241718';
    [person.employee_no,person.display_name,work.filter(n=>n>0).length+' 日',(work.reduce((a,b)=>a+b,0)/60).toFixed(1)+'h','＿＿'].forEach((v,j)=>context.fillText(v,widths[j],y));
    context.strokeStyle='#e5dbd2';context.beginPath();context.moveTo(70,y+15);context.lineTo(980,y+15);context.stroke();
  });
  return pdfFromImage(bin(canvas.toDataURL('image/jpeg',.87).split(',')[1]),canvas.width,canvas.height);
}

export function attendanceSignatureDemo({scopePairs,saved,actor,role,readWorkspace,persist,ok,deny}){
  const sheets=saved.signedAttendance??={};
  const access=q=>['store_manager','hr'].includes(role)&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(q.period)&&scopePairs.some(pair=>pair.company===q.company&&pair.store===q.store);
  const scope=q=>({company:q.company,store:q.store,period:q.period,...(q.employment_id?{employment_id:q.employment_id}:{})});
  const key=q=>JSON.stringify(Object.values(scope(q)));
  const status=q=>{
    if(!access(q))return;
    const current=sheets[key(q)];
    return {...scope(q),revision:current?.revision??0,document:current?.document??null};
  };
  const permitted=q=>access(q)&&(!q.employment_id||readWorkspace(scope(q))?.employees.some(p=>p.can_print_month&&p.employment_id===q.employment_id));
  async function read(method,q){
    if(!permitted(q))return;
    if(method==='attendance.signature_info')return status(q);
    if(method==='attendance.signature_generated'){
      const value=readWorkspace(q);
      if(!value?.employees.some(person=>person.can_print_month))return;
      return download(renderSummary(value,q.employment_id),q.period+'-考勤簽字確認表.pdf');
    }
    const current=sheets[key(q)];
    if(!current||Number(q.revision)!==current.revision)return;
    const source=current.images?.[Number(q.page??1)-1]??current;
    const bytes=bin(source.data),{name,pages}=current.document,mime=source.mime??current.document.mime;
    if(current.images&&method==='attendance.signature_download'){
      const files=Object.fromEntries(current.images.map((file,i)=>[String(i+1).padStart(2,'0')+(file.mime==='image/png'?'.png':'.jpg'),bin(file.data)]));
      return download(new Blob([zipText(files)],{type:'application/zip'}),'signatures.zip');
    }
    if(method==='attendance.signature_download')return download(new Blob([bytes],{type:mime}),name);
    const page=Number(q.page);
    if(!Number.isInteger(page)||page<1||page>pages)return;
    const canvas=document.createElement('canvas');
    try{
      if(mime==='application/pdf'){
        const pdf=await openPdf(bytes);
        try{
          const image=await pdf.getPage(page),base=image.getViewport({scale:1});
          const viewport=image.getViewport({scale:1050/Math.max(base.width,base.height)});
          canvas.width=viewport.width;canvas.height=viewport.height;
          await image.render({canvas,viewport}).promise;
        }finally{await pdf.destroy()}
      }else{
        const image=await createImageBitmap(new Blob([bytes],{type:mime}));
        const scale=Math.min(1,1050/Math.max(image.width,image.height));
        canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        image.close();
      }
      return {available:true,mime:'image/jpeg',data:canvas.toDataURL('image/jpeg',.82).split(',')[1],page};
    }catch{return {available:false,page}}
  }
  async function upload(q){
    if(!permitted(q)||!q.idempotency_key)return deny();
    const current=sheets[key(q)];
    if(current?.key===q.idempotency_key)return ok(status(q));
    if((current?.revision??0)!==q.expected_revision)return deny('REVISION_CONFLICT');
    const images=Array.isArray(q.document)?q.document:null;
    if(images&&(images.length<2||images.length>31||images.some(f=>!['image/png','image/jpeg'].includes(f.mime)||typeof f.data!=='string'||f.data.length>2800000)))return deny('VALIDATION_ERROR');
    const {name,mime,data}=images?.[0]??q.document??{};
    if(!name||!mimeTypes[mime]||typeof data!=='string'||data.length>2_800_000)return deny('VALIDATION_ERROR');
    try{
      if(!atob(data.slice(0,12)).startsWith(mimeTypes[mime]))return deny('VALIDATION_ERROR');
      const bytes=bin(data);
      if(!bytes.length||bytes.length>2_097_152)return deny('VALIDATION_ERROR');
      let pages=1;
      if(mime==='application/pdf'){
        const pdf=await openPdf(bytes);
        try{pages=pdf.numPages}finally{await pdf.destroy()}
      }else{
        for(const f of images??[q.document]){
          const raw=bin(f.data);
          if(raw.length>2097152||!atob(f.data.slice(0,12)).startsWith(mimeTypes[f.mime]))return deny('VALIDATION_ERROR');
          const image=await createImageBitmap(new Blob([raw],{type:f.mime}));image.close();
        }
        pages=images?.length??1;
      }
      sheets[key(q)]={key:q.idempotency_key,revision:q.expected_revision+1,images,data:images?null:data,document:{name:images?pages+" 張相片":name,mime,pages,uploaded_by:actor,uploaded_at:new Date().toISOString()}};
      persist();
      return ok(status(q));
    }catch{return deny('VALIDATION_ERROR')}
  }
  return {read,upload,status};
}
