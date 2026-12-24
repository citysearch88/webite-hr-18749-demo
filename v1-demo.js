import {securityDemo} from './security-demo.js?v=d99b728a17d0';
import {installCosts} from './v1-ops.js?v=959842b191fc';
import {attendanceDemo} from './attendance-demo.js?v=2d422162';
import {originalColumns,otherColumns} from './roster-fields.js';
import samples from './v1-data.js?v=m983bfae20';

import {rosterExport} from './roster-export.js?v=c90027b4fdfe';
import {readWorkbook} from './roster-workbook.js';
import {installMpfDemo} from './mpf-demo.js?v=mpf-v2-20261222';

async function demoPayslipDocument(paymentId,period) {
  const name='demo-payslip-'+paymentId.toLowerCase()+'.pdf';
  const lines=['SYNTHETIC DEMONSTRATION - NOT A PAYROLL RECORD','Demo Organization A',
    'Payment '+paymentId+' / '+period+' / V1','Basic salary: HKD 17500.00','Allowance: HKD 400.00',
    'Overtime: HKD 300.00','Employee MPF: HKD 910.00','Employer MPF: HKD 910.00','Net pay: HKD 17290.00'];
  const stream='BT /F1 16 Tf 48 750 Td 26 TL '+lines.map(line=>'('+line+') Tj').join(' T* ')+' ET\n';
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'
  ];
  const offsets=[];
  let file='%PDF-1.4\n';
  for (const [index,object] of objects.entries()) {
    offsets.push(file.length);
    file+=(index+1)+' 0 obj\n'+object+'\nendobj\n';
  }
  const xref=file.length;
  file+='xref\n0 6\n0000000000 65535 f \n'+offsets.map(offset=>String(offset).padStart(10,'0')+' 00000 n \n').join('')
    +'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  const bytes=new TextEncoder().encode(file);
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  return {document:{name,version:1,hash,approved_version:'DEMO-APPROVAL-01'},bytes};
}

export function installDemo(role) {
  const security=securityDemo(role,()=>new Set((admin?catalog.company_stores.filter(p=>p.active):
    ctx.ui_grants.filter(g=>g.role==='hr'&&g.capabilities.includes('account.manage'))).map(p=>p.store)).size);
  const hr = role === 'hr', manager = role === 'store_manager';
  const company = 'SYNTHETIC-BE02-A', store = 'SYNTHETIC-BE02-STORE-1';
  const admin = role === 'super_admin', rosterEditor = hr || admin;
  const now = () => new Date().toISOString();
  const day = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const dual = hr && new URLSearchParams(location.search).get('role')==='dual';
  const actor = 'demo-' + (dual?'dual':role), settings = structuredClone(samples['business_settings.settings_read']);
  if(typeof document!=='undefined'&&typeof document.cookie==='string')document.cookie='user_id='+encodeURIComponent(actor)+'; path=/; SameSite=Lax';
  settings['section=export-templates'] = {record_revision:0,values:{payroll_templates:[]}};
  const ctx = structuredClone(samples['people.context']['']);
  ctx.actor = actor;
  ctx.attendance_store_index = hr;
  if(dual){
    ctx.management_tier='main_admin';
    ctx.account_opening_review=true;
    ctx.ui_grants.push(...ctx.ui_grants.filter(g=>g.role==='hr').map(g=>({...g,role:'super_admin',capabilities:['account.manage','grant.write','employment.read','employment.change']})));
    Object.assign(ctx.settings_access,{permissions_read:true,permissions_manage:true,company_management:true,dingtalk_manage:true});
  }
  if (!hr) {
    ctx.ui_grants = [{role,company,store,capabilities:manager ? ['people.initiate','employment.read','employee.payroll.home','attendance.confirm','attendance.submit','cost.summary'] : ['grant.write']}];
    ctx.scope_pairs = [{company,store,can_read:manager,can_publish:false}];
    ctx.cost_scope_pairs = manager ? [{company,store}] : [];
    ctx.cost_company_ids = []; ctx.cost_closing_company_ids = []; ctx.memberships = [];
    ctx.account_opening_review = false;
    ctx.roster_access = {can_edit:false,can_export:false,can_full_export:false,can_request:manager,can_review:false};
    ctx.settings_access = {permissions_read:true,permissions_manage:!manager,company_management:!manager,signing_company_ids:[],leave_type_company_ids:[],business_settings_manage:false};
    ctx.management_tier = manager ? null : 'super_admin';
  }
  if(admin){
    ctx.account_opening_review=true;
    ctx.ui_grants[0].capabilities.push('account.manage','people.review','employment.read','employment.change','employee.payroll.full');
    ctx.scope_pairs[0].can_read=true;
    ctx.roster_access={can_edit:true,can_export:true,can_full_export:true,can_review:true,can_request:false};
    ctx.settings_access.sensitive_access_manage=true;
  }
  const saved = JSON.parse(sessionStorage.getItem('webite.demo.v1.settings') || '{}');
  const restrictionId='SYNTHETIC-RESTRICTION';
  const restriction=saved.restriction??={state:'active',summary:'示例核實紀錄',revision:1,listed_on:day()};
  const expires=new Date(restriction.listed_on+'T00:00:00Z');
  expires.setUTCFullYear(expires.getUTCFullYear()+7);
  restriction.expires_on=expires.toISOString().slice(0,10);
  const activeRestriction=()=>restriction.state==='active'&&restriction.expires_on>=day();
  const sensitiveRequests=saved.requests??=[];
  const applications=saved.restrictionApplications??=[];
  const additions=saved.restrictionAdditions??=[];
  const accessSettings=()=>({...samples['sensitive_access.context'][''],...saved.sensitive,can_request:manager||hr,can_review:rosterEditor});
  const restrictionSelection=s=>s?.target_id===restrictionId&&s.item==='restriction_reason'&&s.representation==='text'&&s.document_id==='';
  const accountName=id=>({'demo-store_manager':'林俊傑','demo-hr':'黃嘉欣','demo-super_admin':'示例管理員','demo-dual':'示例店長'}[id]||id);
  const withNames=r=>({...r,requester_name:accountName(r.requester),history:r.history.map(e=>({...e,actor_name:accountName(e.actor)}))});
  const accessible=r=>rosterEditor||r.requester===actor;
  function accessState(r){
    if(r.state==='approved'&&Date.parse(r.expires_at)<=Date.now())return 'expired';
    if(['approved','pending'].includes(r.state)&&r.source_version!==accessVersion(r.selection))return 'unavailable';
    return r.state;
  }
  const receipts = new Map();
  const dailyAdmin={user:'demo-store_manager',display_name:'示例店長',employee_no:'DEMO002',person:'demo-person-store'};
  const demoAppointment=()=>saved.dailyAdmin||{revision:0,status:'revoked'};
  function persist() {sessionStorage.setItem('webite.demo.v1.settings',JSON.stringify(saved))}
  const ok = message => Response.json({message});
  const deny = (code='RESOURCE_UNAVAILABLE') => Response.json({_server_messages:JSON.stringify([JSON.stringify({message:code})])},{status:403});
  const legacyFetch = window.fetch;
  const employee = {employment_id:'SYNTHETIC-EMP-001',person_id:'SYNTHETIC-PERSON-001',employee_no:'DEMO001',display_name:'示例員工',company,store,payer_company:company,payment_store:store,revision:1,history:[],start_date:'2026-01-01',termination_date:null,state:'active',position:'示例職位',employment_type:'Full-time'};
  const profile = saved.rosterProfile ??= {
    employment: {company,store,position:employee.position,employment_type:employee.employment_type,effective_on:employee.start_date,termination_date:null,last_work_on:null},
    pay: {pay_basis:'monthly',salary:'18200',allowance:'0',daily_net_hours:'8',daily_rest_hours:'1',effective_on:employee.start_date,evidence_ref:'示例待遇'},
    dingtalk: {organization_id:'DEMO-ORG',hk_userid:'DEMO-HK-001',zh_userid:null,evidence_ref:'示例綁定'},
    bank: {status:'verified',account:'000000120001',bank_name:'示例銀行',revision:1,holder:'DEMO ACCOUNT',bank_code:'004',branch_code:'081',verified_on:'2026-01-02'},
    mpf: {plan:'DEMO-MPF',member_status:'E',document_type:'HKID',effective_on:employee.start_date,evidence_ref:'示例計劃'},
    contact: {document_last4:'0001',identity:'DEMO-ID-001',english_name:'DEMO EMPLOYEE',date_of_birth:'1994-06-18',gender:'Female',
      phone:'0000 4567',email:'demo@example.invalid',address:'示例地址',emergency_name:'示例聯絡人',emergency_phone:'0000 5432'}
  };
  profile.other ??= {column_19:'每日 8 小時 · 每週 6 天',column_20:'示例全職班次',column_22:'香港釘釘',
    column_23:'2026-01-01',column_26:'否',column_27:'是',column_28:'2026-01-01',column_29:'1 年',column_30:'2026-12-31'};
  const headers=samples['roster_registration.context'][''].headers;
  const layout=saved.rosterLayout ??= {revision:0,fields:originalColumns.map(([key,group,kind,core],i)=>({
    key,group,kind,core,label:headers[i],options:[],visible:true
  }))};
  const catalog=structuredClone(samples['organization.catalog']['']);
  if(rosterEditor)for(const employer of catalog.companies.filter(row=>row.active)){
    const grant=ctx.ui_grants.find(g=>g.company===employer.id&&g.capabilities.includes('employment.change'));
    if(!grant)continue;
    const office=employer.id+'-OFFICE';
    catalog.stores.push({id:office,label:'辦公室',kind:'office',active:true,revision:1});
    catalog.company_stores.push({company:employer.id,store:office,active:true,revision:1});
    ctx.scope_pairs.push({company:employer.id,store:office,can_read:true,can_publish:false});
    ctx.ui_grants.push({...grant,store:office,capabilities:['employment.change','employment.read',...(hr?['cost.summary','absence.review']:[])]});
  }
  function cell(index,employee,profile){
    const facts={0:employee.state==='ended'?'離職':employee.state==='active'?'在職':'待入職',4:employee.employee_no,5:employee.display_name,
      10:catalog.stores.find(row=>row.id===employee.store)?.label??employee.store,11:employee.position,12:employee.start_date,24:employee.employment_type==='Part-time'?'兼職':'全職',25:catalog.companies.find(row=>row.id===employee.company)?.label??employee.company,39:employee.employment_id==='SYNTHETIC-EMP-001'?'DEMO-ID-001':'',53:employee.employee_no,
      55:employee.employment_id==='SYNTHETIC-EMP-001'?'DEMO-ACCOUNT':'',60:employee.termination_date};
    return profile.other['column_'+index]??facts[index]??'';
  }
  function applyEmployment(employee,profile) {
    const {company,store,position,employment_type,termination_date,start_date=employee.start_date}=profile.employment;
    Object.assign(employee,{company,store,position,employment_type,start_date,termination_date,state:termination_date&&termination_date<=day()?'ended':start_date>day()?'pending':'active'});
  }
  applyEmployment(employee,profile);
  const exportRequests=saved.exportRequests??=[];
  const exportCells=({person,profile,syntheticIdentity})=>({...person,phone:profile.contact?.phone||"0000 0000",salary:profile.pay?.salary,allowance:profile.pay?.allowance,pay_basis:profile.pay?.pay_basis,
    currency:'HKD',salary_effective_on:profile.pay?.effective_on,identity:syntheticIdentity,address:person===employee?'示例地址':profile.contact?.address,bank_name:profile.bank?.bank_name,bank_account:profile.bank?.account});
  const exportFields=['position','employment_type','start_date','phone','employee_no','display_name','company','store','salary','allowance','pay_basis','currency','salary_effective_on','identity','address','bank_name','bank_account'];
  function validExport(selection){
    const ids=selection?.employee_ids, fields=selection?.fields;
    return Array.isArray(ids)&&ids.length>0&&ids.length<=200&&new Set(ids).size===ids.length&&ids.every(id=>{
      const person=staffById(id)?.person;
      return person?.state==='active'&&person.company===company&&person.store===store;
    })&&Array.isArray(fields)&&fields.length>0&&fields.every(f=>exportFields.includes(f))&&new Set(fields).size===fields.length;
  }
  const exportVersion=()=>'demo-export-'+(saved.profileRevision||1);
  const exportState=r=>['approved','pending'].includes(r.state)&&(!validExport(r.selection)||r.source_version!==exportVersion())?'changed':r.state;
  const contractId='DEMO-CONTRACT-001';
  const registrations=saved.registrations??=[];
  const firstStaff={person:employee,profile,contract:contractId,syntheticIdentity:'DEMO-ID-001',documents:['contract','identity','bank','address']};
  const examples=saved.rosterExamples??=Array.from({length:7},(_,i)=>{
    const serial=String(i+2).padStart(3,'0');
    const person={...employee,company,store,employment_id:'SYNTHETIC-EMP-'+serial,person_id:'SYNTHETIC-PERSON-'+serial,
      employee_no:'DEMO'+serial,display_name:'示例同事 '+serial,position:['樓面','廚務','收銀'][i%3],
      employment_type:i%2?'Part-time':'Full-time',start_date:'2026-02-01',state:i===6?'ended':'active',
      termination_date:i===6?'2026-03-31':null};
    return {person,profile:{employment:{company,store,position:person.position,employment_type:person.employment_type,
      effective_on:person.start_date,termination_date:person.termination_date},pay:{},bank:{},contact:{},mpf:{},dingtalk:{},other:{}},
      documents:['contract','identity','bank','address'],contract:'DEMO-CONTRACT-'+serial,syntheticIdentity:'DEMO-ID-'+serial};
  });
  if(!saved.officeInitialized){
    const {person,profile}=examples[4];
    person.store=company+'-OFFICE';person.position='行政助理';
    Object.assign(profile.employment,{store:person.store,position:person.position});
    saved.officeInitialized=true;
  }
  for(const row of [...examples,...registrations])applyEmployment(row.person,row.profile);
  const mpfDemo=installMpfDemo({ctx,catalog,firstStaff,examples,saved,persist,hr,admin,manager,day,ok,deny});
  const rosterVisibility=saved.rosterVisibility??={};
  const visibilityFor=id=>rosterVisibility[id]??{hidden:false,visibility_revision:0};
  const directory=(includeHidden=false)=>[firstStaff,...examples,...registrations].filter(({person})=>
    (!(rosterEditor||manager)||inScope(person))&&(includeHidden||!visibilityFor(person.employment_id).hidden));
  function bankAccount({person,profile}){
    const revision=profile.bank?.revision||0;
    return {employment_id:person.employment_id,account_id:'demo-bank-'+person.employment_id,company:person.company,
      stage:revision?'verified':'unverified',revision,bank_version:revision?'demo-bank-v'+revision:null};
  }
  const staffById=(id,includeHidden=false)=>directory(includeHidden).find(entry=>entry.person.employment_id===id);
  function addRegistration(body,key,prior){
      const n=registrations.length+1, id='DEMO-NEW-'+n;
      const person={employment_id:id,person_id:'DEMO-NEW-PERSON-'+n,employee_no:id,display_name:'新增示例員工 '+n,
        company:body.company||company,store:body.store||store,payer_company:body.company||company,payment_store:body.store||store,revision:1,history:[],position:body.position,
        employment_type:body.employment_type==='全職'?'Full-time':'Part-time',start_date:body.start_date,termination_date:null,state:body.start_date>day()?'pending':'active'};
      if(prior)Object.assign(person,{person_id:prior.person.person_id,employee_no:prior.person.employee_no,display_name:prior.person.display_name,
        previous_employment_id:prior.person.employment_id,recognized_service_date:prior.person.recognized_service_date||prior.person.start_date});
      const kinds=(body.documents||[]).map(d=>d.kind);
      registrations.push({key,person,syntheticIdentity:prior?.syntheticIdentity||(kinds.includes('identity')?'DEMO-ID-'+n:null),documents:kinds.map(k=>k==='signed_contract'?'contract':k),contract:kinds.includes('signed_contract')?'DEMO-NEW-CONTRACT-'+n:null,
        profile:{employment:{company:person.company,store:person.store,position:person.position,employment_type:person.employment_type,effective_on:person.start_date,termination_date:null,last_work_on:null},
          pay:{},bank:{status:'unverified',account:kinds.includes('bank')?'••••0000':null},contact:{document_last4:kinds.includes('identity')?'0000':null},
          dingtalk:{},mpf:{},other:{}}});
      return id;
  }
  const importBatches=new Map();
  const photos=saved.photos??={'SYNTHETIC-EMP-001':'DEMO-PHOTO-001'};
  const photoId=staff=>photos[staff.person.employment_id]||(staff.documents.includes('photo')?'DEMO-PHOTO-'+staff.person.employment_id:null);
  const protectedItems=staff=>['contract','identity','bank','address'].map(item=>({target_id:staff.person.employment_id,item,
    representation:item==='contract'?'attachment':'text',document_id:item==='contract'?staff.contract||'':''}));
  const activeEmployee=()=>employee.state==='active'&&employee.company===company&&employee.store===store;
  const sameItem=(a,b)=>['target_id','item','representation','document_id'].every(k=>a?.[k]===b[k]);
  function accessVersion(s){
    if(restrictionSelection(s)&&activeRestriction())return 'demo-'+restriction.revision;
    const staff=staffById(s?.target_id);
    if(!staff||staff.person.state!=='active'||staff.person.company!==company||staff.person.store!==store)return null;
    return staff.documents?.includes(s.item)&&protectedItems(staff).some(item=>sameItem(s,item))?'demo-person-'+(saved.profileRevision||1):null;
  }
  const directViews=new Map();
  function documentPage(page,expires_at,staff,photo=false){
    const {person:employee,profile}=staff;
    const stamp=now(),viewer=manager?'示例店長 · M001':hr?'示例人事 · H001':'示例管理員 · A001';
    const watermark=viewer+' · '+stamp;
    const canvas=document.createElement('canvas');canvas.width=840;canvas.height=720;
    const paper=canvas.getContext('2d');paper.fillStyle='white';paper.fillRect(0,0,840,720);
    paper.fillStyle='#31292a';paper.textAlign='center';paper.font='bold 26px serif';paper.fillText((employee.employment_type==='Part-time'?'兼職':'全職')+'僱傭合約（示例版本）',420,56);
    if(photo){
      paper.fillStyle='#f4eee7';paper.fillRect(0,0,840,720);
      paper.fillStyle='#b7a8a1';paper.beginPath();paper.arc(420,265,108,0,Math.PI*2);paper.fill();
      paper.beginPath();paper.ellipse(420,635,245,222,0,Math.PI,2*Math.PI);paper.fill();
      paper.fillStyle='#48363b';paper.font='20px sans-serif';paper.fillText('示例證件照',420,630);
      return {preview:{page:1,pages:1,mime:'image/png',data:canvas.toDataURL('image/png').split(',')[1]},watermark,server_now:stamp,expires_at,raw_download:false};
    }
    paper.font='16px sans-serif';paper.fillText('僱主：示例公司　　僱員：'+employee.display_name+'　　編號：'+employee.employee_no,420,91);
    paper.fillRect(48,111,744,2);paper.textAlign='left';
    const rows=page===1?[['僱員姓名',employee.display_name,'員工編號',employee.employee_no],['入職日期',employee.start_date,'受聘職位',employee.position],
      ['所屬門店','示例門店','聘用類別',employee.employment_type==='Part-time'?'兼職':'全職'],['基本工資',profile.pay?.salary?'HKD '+Number(profile.pay.salary).toLocaleString('en-US'):'待補','支薪周期','按月']]:
      [['工作時間','按更表安排','工作地點','示例門店'],['工作日數','按合約更表','休息時間','按當值安排']];
    rows.forEach((row,i)=>row.forEach((value,j)=>{
      const x=48+j*186,y=143+i*48;paper.fillStyle=j%2?'white':'#f7f3ee';paper.fillRect(x,y,186,48);
      paper.strokeStyle='#dfd8d1';paper.strokeRect(x,y,186,48);paper.fillStyle='#3f3033';paper.font=(j%2?'':'bold ')+'17px sans-serif';paper.fillText(value,x+12,y+30,165);
    }));
    const clauses=page===1?[['一、工作職務','僱員於入職日起擔任上述職位，按門店安排執行日常工作。'],['二、薪酬安排','基本工資按月結算，列明於每月薪資明細。']]:
      [['三、工作安排','工作時間與休息日按已確認更表執行。'],['四、合約確認','僱主與僱員各自確認上述任職資料及工作安排。']];
    clauses.forEach(([heading,body],i)=>{const y=395+i*80;paper.font='bold 18px sans-serif';paper.fillText(heading,48,y);paper.font='17px sans-serif';paper.fillText(body,48,y+30)});
    paper.fillStyle='#ddd3cd';paper.fillRect(48,570,744,1);paper.fillStyle='#573240';paper.fillText('僱主：示例公司',48,612);paper.fillText('僱員：'+employee.display_name,532,612);
    paper.fillStyle='rgba(120,44,63,.22)';paper.font='15px sans-serif';paper.fillText(watermark,48,675);paper.fillText(page+' / 2',740,675);
    return {preview:{page,pages:2,mime:'image/jpeg',data:canvas.toDataURL('image/jpeg').split(',')[1]},watermark,server_now:stamp,expires_at,raw_download:false};
  }
  const opening = saved.opening ??= {id:'CLAIM-'+ 'a'.repeat(32),reference:'AR-AAAAAAAA',company,company_label:'示例公司',state:'pending',phone:null,submitted_at:now(),user:'demo-applicant',person:employee.display_name,revision:1,events:[]};
  const openingGroups = [{id:'WEBITE-GROUP-STORE',label:'店長',role:'store_manager'},{id:'WEBITE-GROUP-HR',label:'HR',role:'hr'}];
  const permissionSample=samples['permissions.catalog'][''];
  const permissionGroups=[
    {id:openingGroups[0].id,label:'店長',active:true,revision:1,native_sync_state:'settled',
      duties:['store_manager'],capabilities:['people.initiate','employee.payroll.home','progress.read','attendance.confirm','attendance.submit','cost.summary','employment.read']},
    {...permissionSample.groups[0],id:openingGroups[1].id,label:'人力資源（HR）',duties:['hr']},
    {id:'WEBITE-GROUP-DEMO-ADMIN',label:'超級管理員',active:true,revision:1,native_sync_state:'settled',
      duties:['super_admin'],capabilities:['grant.write']}
  ];
  const permissionEdits=saved.permissionEdits??={};
  for(const g of permissionGroups)Object.assign(g,permissionEdits[g.id]);
  if(manager&&!permissionEdits[actor]?.stores){
    const grant=ctx.ui_grants[0];
    ctx.scope_pairs=catalog.company_stores.filter(p=>p.active&&[store,'SYNTHETIC-BE02-STORE-2'].includes(p.store))
      .map(({company,store})=>({company,store,can_read:true,can_publish:false}));
    ctx.ui_grants=ctx.scope_pairs.map(({company,store})=>({...grant,company,store,capabilities:[...grant.capabilities]}));
    ctx.cost_scope_pairs=ctx.scope_pairs.map(({company,store})=>({company,store}));
  }
  if(manager&&permissionEdits[actor]?.stores){
    const grant=ctx.ui_grants[0];
    const stores=permissionEdits[actor].stores.filter(id=>catalog.company_stores.some(p=>p.active&&p.company===company&&p.store===id));
    ctx.ui_grants=stores.map(store=>({...grant,store}));
    ctx.scope_pairs=stores.map(store=>({company,store,can_read:true,can_publish:false}));
  }
  const demoAccounts=[
    {user:'demo-store_manager',label:'示例店長',enabled:true,last4:'0019',group:permissionGroups[0]},
    {user:'demo-hr',label:'示例人力資源',enabled:true,last4:'0045',group:permissionGroups[1]},
    {user:'demo-retired',label:'示例停用員工',enabled:false,last4:'0072'}
  ];
  const storeSettings=saved.mobileStores??={companies:catalog.companies,positions:catalog.positions,
    stores:catalog.stores.filter(s=>s.kind!=='office').map((s,i)=>({...s,code:s.code||'HK-'+(100+i),category:'store',kind:'store',manager_name:'示例店長',address:'示例街 '+(i+1)+' 號',contact_phone:'0000 0000'})),
    company_stores:catalog.companies.map(c=>({company:c.id,stores:catalog.company_stores.filter(r=>r.company===c.id)}))};
  for(const target of catalog.stores){
    const details=storeSettings.stores.find(s=>s.id===target.id);
    if(details)Object.assign(target,{label:details.label,code:details.code,address:details.address,manager_name:details.manager_name,contact_phone:details.contact_phone});
  }
  if(!storeSettings.positions.every(row=>row.scope_pairs)){
    storeSettings.positions=structuredClone(samples['organization_masters.catalog'][''].positions);
  }
  let storeDraft;
  const accountScope={company,store};
  const ordinaryScopes=()=>ctx.scope_pairs.filter(pair=>pair.can_read&&(admin||ctx.ui_grants.some(grant=>
    grant.company===pair.company&&grant.store===pair.store&&grant.capabilities.includes('account.manage'))))
    .map(({company,store})=>({company,store}));
  const openingStores = ctx.ui_grants.filter(g=>g.company===company&&g.capabilities.includes('account.manage')).map(g=>g.store);
  const validGrant = body => openingGroups.some(g=>g.id===body.group_id&&g.role===body.role)
    &&Array.isArray(body.stores)&&body.stores.includes(store)&&body.stores.every(id=>openingStores.includes(id))&&new Set(body.stores).size===body.stores.length;
  const candidate = {employee_name:employee.display_name,company,store,source_version:'demo-v1',identity:{employment_id:employee.employment_id,person_id:employee.person_id,employee_no:employee.employee_no}};
  const departures=saved.departures??=[];
  let departureQuote;
  let registrationNote = '';
  const workDay = day(), sampleMonth = workDay.slice(0,7);
  const retryPaymentId='DEMO-PAY-03',retryOrganization='DEMO-CORP',retryRecipient='DEMO-DINGTALK-003';
  const retryStaff=examples[1];
  const documentIds=['DEMO-PAY-02',retryPaymentId,'DEMO-PAY-04'];
  const payslipDocuments=new Map();
  let preparedPayslipDocuments;
  const downloadedPayslips=new Set();
  let departureDelivery=null;
  const [sampleYear,sampleMonthNumber]=sampleMonth.split('-').map(Number);
  const finalizedCosts=[[2,1,'243520.00'],[3,2,'239180.00','合成跨店差額 +640']].map(([monthsBack,revision,total,correction_reason])=>{
    const period=new Date(Date.UTC(sampleYear,sampleMonthNumber-1-monthsBack,1)).toISOString().slice(0,7);
    const approved_at=new Date(Date.UTC(sampleYear,sampleMonthNumber-monthsBack,revision===1?5:8)).toISOString();
    return {snapshot:'SYNTHETIC-COST-'+period+'-V'+revision,period,revision,total,approved_at,actor:'示例核定員',correction_reason};
  });
  for(const id of samples['people.context'][''].settings_access.leave_type_company_ids||[company]){
    const existing=saved['leave:'+id];
    if(existing?.revision)continue;
    const initial=existing??structuredClone(samples['attendance.leave_type_list']['company='+id]);
    if(!initial.items.length){
      const rows=[['年假','year',null,'按年資',false],['法定假日','year',14,'法定',false],['加班調休',null,null,'按時數',true],['有薪病假','month',2,'法定',false]];
      if(id===company)rows.push(['婚假／恩恤假','event',3,'自訂',true],['考試假','event',1,'自訂',true]);
      initial.items=rows.map(([name,frequency,days,basis,editable],i)=>({id:'demo-leave-'+i,name,frequency,days,basis,editable,can_delete:editable,used:false,active:i!==5}));
    }
    if(id===company){
      ['事假','休息日','曠工'].forEach((name,index)=>{
        if(!initial.items.some(row=>row.name===name))initial.items.push({id:'demo-v5-leave-'+index,name,frequency:'event',days:1,basis:'示例',editable:true,can_delete:true,used:false,active:true});
      });
    }
    saved['leave:'+id]=initial;
  }
  if(!saved['work-hours']){
    const definitions=[['門店標準全職',600,60],['辦公室標準全職',540,60],['門店兼職',360,null]];
    const templates=definitions.map(([name,minutes,rest_minutes],i)=>({
      id:'44444444-4444-4444-8444-00000000000'+i,name,minutes,rest_minutes,kind:rest_minutes===null?'part_time':'full_time'
    }));
    const rules=samples['people.context'][''].scope_pairs.slice(0,3).map(({store},i)=>{
      const rule=templates[i];
      return {store_id:store,template_id:rule.id,minutes:rule.minutes,rest_minutes:rule.rest_minutes,kind:rule.kind,effective_on:'2026-01-01'};
    });
    saved['work-hours']={record_revision:1,values:{work_hour_templates:templates,work_hour_rules:rules}};
  }
  const lineHistory=saved.attendanceLineHistory??=[];
  const linePreviews=new Map();
  const payslipPreviews=new Map(),submittedDemoPayslips=new Set();
  const demoScopes=samples['people.context'][''].scope_pairs;
  if(!lineHistory.length)demoScopes.slice(0,3).forEach((pair,i)=>lineHistory.push({company:pair.company,
    line:{line_id:'demo-line-'+i,name:['餐飲門店線','校園服務線','辦公室線'][i],mode:['monthly','quarterly','none'][i],
      stores:[pair.store],active:true,effective_from:'2026-01-01',version:1,reference:'demo-line-'+i+'-1',
      published_at:day()+'T09:00:00+08:00',actor:'示例設定管理員',
      manager_review:false,review_deadline_day:3,mandatory_months:[],optional_months:[],assignments:[],established_basis:'示例項目線',rotation_statutory_first:null}}));
  function lineWorkspace(q){
    if(!inScope(q))return;
    const stores=ctx.scope_pairs.filter(p=>p.company===q.company).map(p=>p.store);
    const records=lineHistory.filter(r=>r.company===q.company&&r.line.stores.every(id=>stores.includes(id))).map(r=>r.line);
    const latest=[...new Map(records.map(r=>[r.line_id,r])).values()];
    const active=records.filter(r=>r.effective_from<=q.day&&r.stores.includes(q.store));
    const current=[...new Map(active.map(r=>[r.line_id,r])).values()].find(r=>r.active);
    return {...q,record_revision:records.length,read_only_line:current||null,editable_lines:hr?latest:[],store_ids:stores,reviewers:[],can_create:hr};
  }
  const otherStore=demoScopes.find(pair=>pair.company===company&&pair.store!==store).store;
  const guest={...employee,employment_id:'DEMO-ATT-GUEST',person_id:'DEMO-ATT-PERSON',employee_no:'DEMO-ATR',display_name:'示例支援同事',store:otherStore};
  const attendance=attendanceDemo({company,store,scopePairs:ctx.scope_pairs.filter(pair=>catalog.stores.some(s=>s.id===pair.store&&(s.kind!=='office'||hr&&pair.company===company))),staff:[employee,...examples.map(row=>row.person),guest].filter(p=>p.state==='active'),
    today:workDay,role,actor,saved,persist,ok,deny,leaveTypes:()=>(saved['leave:'+company]||samples['attendance.leave_type_list']['company='+company]).items});
  const policy={share_bps:2000,minimum:80,maximum:120,step:1};
  const headings=['僱主','月份','任職識別','工號','姓名','門店','職位','績效係數','備註'];
  const performanceId='DEMO-MONTHLY';
  let preview;
  function monthlyReview(){
    const state=saved.monthlyReview||{revision:1,coefficient:'1.00',note:''};
    const performance=saved['policy:'+company+':'+sampleMonth]?.value||policy;
    const standard=Math.round(2600000*performance.share_bps/10000);
    const actual=Math.round(standard*Math.round(Number(state.coefficient)*100)/100);
    const fixed=2600000-standard;
    const amount=cents=>(cents/100).toFixed(2);
    return {...state,employment_id:performanceId,employee_number:'DEMO-P',employee_name:'示例經理',store,position:'經理',
      assignment:'',editable:true,performance,agreed:'26000.00',allowance:'500.00',retro_salary:saved.included?'1000.00':null,
      gross:amount(fixed+actual+50000+(saved.included?100000:0)),
      breakdown:{fixed:amount(fixed),standard:amount(standard),actual:amount(actual)}};
  }
  function adjustment(){
    const last=new Date(Date.UTC(sampleYear,sampleMonthNumber-1,0)),end=last.toISOString().slice(0,10);
    const start=end.slice(0,8)+'01',period=start.slice(0,7),days=last.getUTCDate();
    return {...monthlyReview(),company,record_id:'DEMO-RETRO',source:'roster',source_ref:'DEMO-RAISE',effective_on:start,
      closed_periods:[period],status:saved.included?'included':'pending',amount:'1000.00',period:sampleMonth,periods:[sampleMonth],
      expected_revision:1,preview_hash:'demo-'+sampleMonth,blocker:null,at:saved.included,actor_name:saved.included?'示例 HR':'',
      before:{salary:'25000.00',allowance:'500.00'},after:{salary:'26000.00',allowance:'500.00'},
      months:[{period,calendar_days:days,amount:'1000.00',original_gross:'25500.00',revised_gross:'26500.00',
        salary:{start,end,days,original:'25000.00',revised:'26000.00'},allowance:{start,end,days,original:'500.00',revised:'500.00'}}]};
  }
  async function demoPerformance(action,body){
    const r=monthlyReview(),id=r.employment_id;
    const match=body.company===company&&body.period===sampleMonth;
    if(action==='settings'||action==='save'){
      const key='policy:'+body.company+':'+body.period+(body.employment_id?':'+body.employment_id:'');
      const current=saved[key]||{value:body.employment_id?{enabled:false,share_bps:null}:policy,revision:1,history:[]};
      if(action==='save'){
        if(body.expected_revision!==current.revision)return deny('REVISION_CONFLICT');
        const entry={revision:current.revision+1,value:body.value,period:body.period,operator_name:'示例 HR',recorded_on:day()};
        saved[key]={...entry,history:[entry,...current.history]};
        persist();
      }
      return ok({...saved[key]||current,company_share_bps:r.performance.share_bps});
    }
    if(action==='retro_list')return ok({records:body.company===company&&(!body.employment_id||body.employment_id===id)?[adjustment()]:[]});
    if(action==='retro_preview'||action==='retro_confirm'){
      if(body.record_id!=='DEMO-RETRO'||body.company!==company)return deny();
      if(action==='retro_preview')return ok(adjustment());
      if(!match||body.preview_hash!==adjustment().preview_hash||saved.included)return deny('STALE_PREVIEW');
      saved.included=new Date().toISOString();persist();return ok({});
    }
    const rows=match&&(!body.employment_ids||body.employment_ids.includes(id))?[r]:[];
    if(action==='list_rows')return ok({rows});
    if(action==='cost_basis')return ok({base:2600000,allowance:50000,mpf:132500});
    if(action==='template'){
      const data=rows.map(row=>[company,sampleMonth,id,row.employee_number,row.employee_name,store,row.position,row.coefficient,row.note]);
      return ok({file_base64:(await rosterExport(headings,data,null)).data});
    }
    if(!match)return deny('PERFORMANCE_SCOPE_MISMATCH');
    const payload=body.file_base64||JSON.stringify(body.rows);
    if(action==='confirm'){
      if(!preview||preview.hash!==body.preview_hash||preview.payload!==payload||preview.revision!==r.revision)return deny('STALE_PREVIEW');
      const {changes}=preview;
      if(changes.length){
        const {coefficient,note}=changes[0];
        saved.monthlyReview={revision:r.revision+1,coefficient,note};persist();
      }
      preview=null;return ok({updated:changes.length});
    }
    if(action!=='preview')return deny();
    preview=null;
    let inputs=body.rows;
    if(body.file_base64){
      try{
        const raw=Uint8Array.from(atob(body.file_base64),c=>c.charCodeAt(0));
        const [head,...lines]=(await readWorkbook(new Blob([raw]))).split('\n');
        if(head!==headings.join('\t'))return deny('INVALID_OR_UNSAFE_WORKBOOK');
        inputs=lines.filter(Boolean).map(line=>{
          const [employer,period,employment_id,,,,,coefficient,note]=line.split('\t');
          return {employer,period,employment_id,coefficient,note};
        });
      }catch{return deny('INVALID_OR_UNSAFE_WORKBOOK')}
    }
    const changes=[],results=[],seen=new Set();
    let skipped=0;
    for(const [i,item] of inputs.entries()){
      if(!body.file_base64&&item.expected_revision!==r.revision)return deny('REVISION_CONFLICT');
      const raw=String(item.coefficient||'').trim(),n=Math.round(Number(raw)*100);
      const {minimum,maximum,step}=r.performance;
      const row={...r,row_number:i+2,before:r.coefficient,coefficient:raw,note:item.note||''};
      if(body.file_base64&&(item.employer!==company||item.period!==sampleMonth))row.error='PERFORMANCE_SCOPE_MISMATCH';
      else if(item.employment_id!==id)row.error='PERFORMANCE_NOT_EDITABLE';
      else if(seen.has(id))row.error='PERFORMANCE_DUPLICATE';
      else if(!raw)skipped++;
      else if(!/^\d(\.\d{1,2})?$/.test(raw)||n<minimum||n>maximum||(n-100)%step)row.error='PERFORMANCE_COEFFICIENT_INVALID';
      else{
        row.coefficient=(n/100).toFixed(2);
        if(row.coefficient!==r.coefficient||row.note!==r.note)changes.push(row);
        else skipped++;
      }
      results.push(row);seen.add(item.employment_id);
    }
    if(results.some(row=>row.error))return ok({changes,results,skipped});
    preview={changes,hash:crypto.randomUUID(),revision:r.revision,payload};
    return ok({changes,results,skipped,preview_hash:preview.hash});
  }
  const payroll = {company,store,period:sampleMonth,employment_id:employee.employment_id,employee_no:employee.employee_no,
    display_name:employee.display_name,payroll_id:'DEMO-PAYROLL-01',kind:'monthly',revision:1,stage:'approved',
    can_calculate:false,can_approve:false,source_available:true};
  const calculation = {company,period:sampleMonth,kind:'monthly',person_id:employee.person_id,employment_id:employee.employment_id,
    ready:true,source_version:'DEMO-APPROVAL-01',stores:[store],missing:[],net_pay:'17290.00',already_paid:'0.00',
    remaining_to_pay:'17290.00',employer_mpf:'910.00',employer_mpf_estimate:null,
    items:[{code:'base',direction:'earning',amount:'18200.00'},{code:'employee_mpf',direction:'deduction',amount:'910.00'}]};
  const tailDeadline = new Date(Date.parse(workDay)+7*86400000).toISOString().slice(0,10);
  const tailPreview = {company,period:sampleMonth,kind:'departure',person_id:'DEMO-TAIL-PERSON-01',employment_id:'DEMO-TAIL-01',
    ready:true,source_version:'DEMO-TAIL-READ-01',stores:[store],missing:[],net_pay:'10583.00',
    already_paid:'0.00',remaining_to_pay:'10583.00',employer_mpf:'557.00',employer_mpf_estimate:null,
    average_daily_wage:'120.00',average_daily_wage_months:12,ordinary_target_on:tailDeadline,payment_method:'cheque',
    items:[
      {code:'base',direction:'earning',amount:'10000.00'},
      {code:'annual_leave',direction:'earning',amount:'540.00',trace:{payable_days:'4.5'}},
      {code:'holiday_pay',direction:'earning',amount:'240.00',trace:{events:[workDay,new Date(Date.parse(workDay)-86400000).toISOString().slice(0,10)].map(date=>({event:{start:date,end:date}}))}},
      {code:'overtime_pay',direction:'earning',amount:'360.00',trace:{payable_minutes:'240'}},
      {code:'employee_mpf',direction:'deduction',amount:'557.00',trace:{mpf_class:'regular',gross:'11140.00'}}
    ]};
  const tailRow = {company,store,period:sampleMonth,employment_id:tailPreview.employment_id,employee_no:'DEMO-TAIL-01',
    employment_type:'Full-time',display_name:'示例尾糧員工',kind:'departure',payroll_id:null,stage:'not_calculated',revision:0,
    can_calculate:false,can_approve:false,source_available:true,departure_summary:{
      amount:tailPreview.net_pay,last_work_on:workDay,termination_date:workDay,departure_type:'resignation',
      payment_method:tailPreview.payment_method,deadline:tailDeadline,leave_days:{annual_leave:{numerator:'9',denominator:'2'},holiday_pay:2}
    }};
  const inScope = q => ctx.scope_pairs.some(pair=>pair.company===q.company&&pair.store===q.store);
  // A separate synthetic requester keeps the normal manager's practice workflow available.
  if(!saved.employeeReviewExamples){
    saved.employeeReviewExamples=true;
    const requestedAt=now();
    for(const [suffix,item,state,purpose] of [
      ['CONTRACT','contract','pending','核對試用期屆滿日期與合約列明的加班補貼，安排下週門市更表。'],
      ['IDENTITY','identity','approved','按現場緊急聯絡需要查閱已授權資料。'],
    ]){
      const selection=protectedItems(firstStaff).find(entry=>entry.item===item);
      const entry={id:'SYNTHETIC-REVIEW-'+suffix,revision:state==='approved'?2:1,requester:'示例組長',
        selection,employee_name:employee.display_name,employee_no:employee.employee_no,state,purpose,source_version:accessVersion(selection),
        history:[{action:'request',actor:'示例組長',at:requestedAt,note:purpose}]};
      if(state==='approved'){
        entry.awaiting_view=true;
        entry.history.push({action:'approved',at:requestedAt,actor:'示例審核人員',note:'核對工作用途'});
      }
      sensitiveRequests.push(entry);
    }
    exportRequests.push({request_id:'SYNTHETIC-EXPORT-REVIEW',state:'pending',revision:1,requester:'示例組長',
      store,selection:{employee_ids:directory().filter(({person})=>person.state==='active').slice(0,4).map(({person})=>person.employment_id),
       fields:['employee_no','display_name','store']},source_version:exportVersion(),purpose:'消防演習與食安點名核對，僅需基本名冊欄位。',
      history:[{action:'request',at:requestedAt,actor:'示例組長',note:'核對門店點名表'}]});
    persist();
  }
  const emptyPage = {count:0,limit:100,offset:0};
  function read(method,q,params) {
    const mpfRead=mpfDemo.readMpf(method,q);
    if(mpfRead!==undefined)return mpfRead;
    switch (method) {
      case 'roster_registration.query': return rosterEditor&&importBatches.get(q.batch_id)?.view;
      case 'roster_registration.template': return rosterEditor&&samples[method][''];
      case 'roster_registration.create_options':
        return rosterEditor&&{pairs:[{company,store,positions:['示例職位']}],genders:['男','女']};
      case 'payment_accounts.query': {
        const staff=directory().find(({person})=>q.account_id==='demo-bank-'+person.employment_id);
        if(!rosterEditor||!staff?.profile.bank?.revision)return;
        const {bank}=staff.profile;
        return {...bankAccount(staff),details:{verified:{bank_name:bank.bank_name,bank_ac_no:bank.account,account_holder:bank.holder},history:[]}};
      }
      case 'roster_registration.field_layout': return rosterEditor&&layout;
      case 'roster_registration.filter_values':
        if(!rosterEditor||!headers[Number(q.column)])return;
        return Object.fromEntries(directory().map(({person,profile})=>[person.employment_id,cell(Number(q.column),person,profile)]));
      case 'roster_registration.maintenance': {
        const staff=staffById(q.employment_id);
        if(!rosterEditor||!staff||!Object.hasOwn(staff.profile,q.panel))return;
        const {person:employee,profile,contract}=staff;
        const revision=saved.profileRevision||1;
        const fields={...profile[q.panel]};
        if(q.panel==='other'){
          const visible=layout.fields.filter(f=>f.visible&&(f.key.startsWith('custom-')||otherColumns.includes(Number(f.key.slice(7)))));
          return {employment_id:employee.employment_id,company:employee.company,panel:q.panel,revision,source_version:'demo-'+revision,
            custom_fields:visible.filter(f=>f.key.startsWith('custom-')),field_labels:Object.fromEntries(visible.map(f=>[f.key,f.label])),
            fields:Object.fromEntries(visible.map(f=>[f.key,profile.other[f.key]??'']))};
        }
        if(q.panel==='bank'){
          fields.account=fields.account??null;fields.account_holder=fields.holder;
          delete fields.holder;
        }
        if(q.panel==='mpf'&&staff===firstStaff)Object.assign(fields,{day_30:'2026-01-30',day_60:'2026-03-01',first_due_on:'2026-04-10'});
        if(q.panel==='dingtalk'&&staff===retryStaff)return {employment_id:employee.employment_id,company:employee.company,panel:q.panel,revision,
          source_version:'demo-'+revision,organizations:[retryOrganization],fields:{organization_id:retryOrganization,...fields}};
        if(q.panel==='dingtalk'&&staff===firstStaff)return {employment_id:employee.employment_id,company:employee.company,panel:q.panel,revision,source_version:'demo-'+revision,fields,
          attendance_mapping:{last_sync_at:'2026-12-07T01:02:00Z',attendance_group:'示例全職班次'}};
        if(q.panel==='pay'){
          if(staff===firstStaff)Object.assign(fields,{recorded_total:'18600',recorded_basis:'月薪'});
        }
        return {employment_id:employee.employment_id,company:employee.company,panel:q.panel,revision,source_version:'demo-'+revision,fields,...(q.panel==='contact'?{genders:['Female','Male','Other'],photo:photoId(staff)?{id:photoId(staff),name:'示例證件照.png'}:null}:{}),...(q.panel==='employment'?{contract_ids:contract?[contract]:[],material_kinds:staff.documents,has_photo:!!photoId(staff)}:{})};
      }
      case 'account_auth.profile': return {name:hr?'黃嘉欣':'林俊傑',display_name:saved[role+'Name']||(hr?'黃嘉欣':'林俊傑'),login_alias:'demo.'+role,phone:'•••• 0000',employee_no:hr?'HR001':'MK001',password_enabled:true,trusted_device:true};
      case 'people.context': return ctx;
      case 'renewal.query': {
        if(!rosterEditor)return;
        const {person,contract}=firstStaff;
        const reminders=person.state==='active'&&!visibilityFor(person.employment_id).hidden?[{
          contract_id:contract,employment_id:person.employment_id,employee_no:person.employee_no,name:person.display_name,
          company:person.company,store:person.store,contract_end:new Date(Date.parse(day())+12*86400000).toISOString().slice(0,10),
          can_send:false,handling:'store_paper_renewal'
        }]:[];
        return {cases:[],count:0,reminders};
      }
      case 'account_security_auth.context':
        return admin?{status:'authenticated',tier:ctx.management_tier,user:actor,csrf_token:ctx.csrf_token}:undefined;
      case 'organization_masters.catalog':return hr?storeSettings:undefined;
      case 'organization.catalog': return catalog;
      case 'roster_control.visibility':
        return rosterEditor&&staffById(q.employment_id,true)&&{employment_id:q.employment_id,...visibilityFor(q.employment_id),history:[]};
      case 'people.workspace': case 'people.query': {
        const records=directory(rosterEditor&&q.include_hidden==='true').filter(({person})=>(!manager||person.state==='active'&&inScope(person))&&
          (!q.company||q.company===person.company)&&(!q.store||q.store===person.store)&&(!q.employment_id||q.employment_id===person.employment_id))
          .map(({person,profile})=>{
            if(visibilityFor(person.employment_id).hidden)return {...person,hidden:true};
            if(!q.employment_id&&rosterEditor&&person===firstStaff.person)return {...person,recorded_salary_rank:1,recorded_salary_total:'18600',
              roster_followups:person.state==='active'?[{entry_id:person.employment_id,kind:'contract',due_on:new Date(Date.parse(day())+12*86400000).toISOString().slice(0,10),days:12,overdue:false}]:[]};
            if(rosterEditor&&q.employment_id)person={...person,roster_fields:{phone:profile.contact?.phone,email:profile.contact?.email,attendance_source:'釘釘',contract_hours:'9',education:'中學',payment_method:'銀行轉帳'}};
            if(manager&&q.employment_id){
              person={...person,manager_phone:profile.contact?.phone||'0000 0000'};
              if(!profile.pay?.salary&&examples.some(r=>r.person.employment_id===person.employment_id)){
                const pt=person.employment_type==='Part-time';
                profile={...profile,pay:{pay_basis:pt?'hourly':'monthly',salary:pt?'65':'18000',allowance:pt?'0':'800',effective_on:person.start_date}};
              }
            }
            if(!q.employment_id||!profile.pay?.salary||!(rosterEditor||manager&&ctx.ui_grants.some(g=>g.company===person.company&&g.store===person.store&&g.capabilities.includes('employee.payroll.home'))))return person;
            const {pay_basis,salary,allowance,effective_on}=profile.pay;
            return {...person,effective_pay:{state:'effective',effective_on,terms:{pay_basis,salary,allowance,currency:'HKD'}}};
          });
        for(const r of records){
          r.unit_kind=catalog.stores.find(s=>s.id===r.store)?.kind||'store';
          r.ops_area=r.unit_kind==='office'?'office':/廚|^AI機器操作員$/.test(r.position?.trim())?'back_kitchen':'public_area';
        }
        return {as_of:day(),records,page:{...emptyPage,count:records.length},read_version:String(saved.profileRevision||1),
          ...(q.include_export_version==='true'&&rosterEditor?{export_version:exportVersion()}:{})};
      }
      case 'roster_registration.export_employees': case 'people.export_employees': {
        if(!rosterEditor)return;
        const ids=JSON.parse(q.employee_ids||'[]');
        if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return;
        const staff=ids.map(staffById);
        if(staff.some(r=>!r))return;
        const salary=q.include_salary==='true';
        if(method==='people.export_employees'){
          if(q.expected_version!==exportVersion())return;
          const keys=JSON.parse(q.fields||'[]');
          const sensitive=['identity','address','bank_name','bank_account'];
          const amounts=['salary','allowance','pay_basis','currency','salary_effective_on'];
          if(!Array.isArray(keys)||!keys.length||keys.some(k=>![...exportFields,'position','employment_type','state','start_date','employment_id','revision'].includes(k)))return;
          const rows=staff.map(r=>{
            const data=exportCells(r);
            return keys.map(k=>sensitive.includes(k)||!salary&&amounts.includes(k)?'••••••':data[k]??'');
          });
          const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
          return {filename:'示例名冊.csv',content:[keys,...rows].map(r=>r.map(quote).join(',')).join('\r\n'),count:rows.length,export_version:exportVersion()};
        }
        const cols=JSON.parse(q.columns||JSON.stringify(headers.map((_,i)=>i)));
        if(!Array.isArray(cols)||!cols.length||cols.some(i=>!Number.isInteger(i)||i<0||i>=headers.length)||new Set(cols).size!==cols.length)return;
        cols.sort((a,b)=>a-b);
        const masked=[39,40,42,45,46,47,49,50,51,54,55,58];
        const labels=cols.map(i=>headers[i]);
        if(salary)labels.push('基本待遇','固定津貼','計薪方式','幣種','待遇生效日');
        const rows=staff.map(({person,profile})=>{
          const values=cols.map(i=>{const value=cell(i,person,profile);return value&&masked.includes(i)&&!salary?'••••••':value});
          if(salary){const pay=profile.pay;values.push(pay?.salary,pay?.allowance,pay?.pay_basis,pay?.salary?'HKD':'',pay?.effective_on)}
          return values;
        });
        return rosterExport(labels,rows);
      }
      case 'personnel_worklist.query': {
        const monthEnd=new Date(Date.parse(workDay.slice(0,7)+'-01T00:00:00Z')-86400000);
        const period=monthEnd.toISOString().slice(0,7);
        const options={...settings['section=attendance'].values,...saved.attendance?.values};
        const overdue=Number(workDay.slice(8))>options.attendance_deadline_day;
        const selected=!q.store||q.store===store;
        const notify=selected&&(!q.company||q.company===company)&&(!q.stores||JSON.parse(q.stores).includes(store))
          &&!q.q&&!q.employment_id&&(overdue?hr&&options.attendance_copy_hr:manager&&options.attendance_remind_manager);
        const pending=notify&&attendance.read('attendance.workspace',{company,store,period}).employees.some(p=>p.source.records.some(d=>['not_submitted','returned'].includes(d.review_state)));
        const mpfWorklist=mpfDemo.worklistItems();
        const approved_access=manager&&selected?sensitiveRequests.filter(r=>r.requester===actor&&r.awaiting_view&&accessState(r)==='approved').map(r=>({id:r.id,employee_no:r.employee_no,entry_id:r.selection.target_id})):[];
        return {as_of:day(),approved_access,items:mpfWorklist,waiting:[],scheduled:[],progress:[],count:mpfWorklist.length,waiting_count:0,scheduled_count:0,progress_count:0,counts_complete:true,source_issues:[],
          attendance_notices:pending?[{kind:'attendance_deadline',label:overdue?'考勤核對逾期':'考勤核對截止提醒',at:workDay,
            target:{section:overdue?'attendance-review':'monthly-attendance',company_id:company,store_ids:[store],period}}]:[]};
      }
      case 'organization_management.overview': {
        const scopes=ctx.scope_pairs.filter(pair=>pair.can_read&&!pair.company.startsWith('SYNTHETIC-MPF-'));
        if(!scopes.length)return;
        const employed=directory(true).map(({person})=>person).filter(person=>
          !person.employment_id.startsWith('MPF-EMP-')&&person.state==='active'&&scopes.some(pair=>pair.company===person.company&&pair.store===person.store));
        const countPeople=staff=>new Set(staff.map(person=>person.person_id)).size;
        const nodes=[];
        function append(id,label,node_kind,parent,staff,branch=null){
          const node={id,label,node_kind,parent:parent?.id??null,path:[...(parent?.path??[]),label],
            branch,direct_people:parent&&node_kind==='unit'?countPeople(staff):0,
            direct_employments:parent&&node_kind==='unit'?staff.length:0,subtree_people:countPeople(staff),
            active:true,revision:1,sort_order:nodes.length};
          nodes.push(node);
          return node;
        }
        const root=append('DEMO-ROOT','示例集團','root',null,employed);
        for(const employer of catalog.companies.filter(c=>!c.id.startsWith('SYNTHETIC-MPF-'))){
          const branches=catalog.stores.filter(branch=>scopes.some(pair=>pair.company===employer.id&&pair.store===branch.id));
          if(!branches.length)continue;
          const staff=employed.filter(person=>person.company===employer.id);
          const companyNode=append(employer.id,employer.label,'department',root,staff);
          for(const branch of branches){
            append(employer.id+'/'+branch.id,branch.label,'unit',companyNode,
              staff.filter(person=>person.store===branch.id),branch.kind==='office'?null:branch.id);
          }
        }
        return {as_of:day(),people:root.subtree_people,employments:employed.length,unassigned_employments:0,nodes};
      }
      case 'business_settings.settings_read': return hr && (saved[q.section] || settings['section='+q.section]);
      case 'business_settings.connection': return hr && (saved.connection || {configured:true,corp_id:'SYNTHETIC-DEMO-CORP',client_id:'SYNTHETIC-DEMO-APP',record_revision:0});
      case 'attendance.leave_type_list': return hr && (q.idempotency_key ? {company:q.company,receipt:receipts.get(q.idempotency_key)||null} : saved['leave:'+q.company] || samples[method]['company='+q.company]);
      case 'attendance.line_workspace': {
        if(!q.stores)return lineWorkspace(q);
        const stores=JSON.parse(q.stores);
        if(!Array.isArray(stores)||!stores.length||stores.length>32||new Set(stores).size!==stores.length)return;
        const rows=stores.map(store=>lineWorkspace({company:q.company,day:q.day,store}));
        return rows.every(Boolean)?rows:undefined;
      }
      case 'onboarding.configuration': {
        if(Object.hasOwn(q,'asset_kind')){
          const employer=samples['organization_masters.company_settings'][''].records.find(row=>row.id===q.company);
          if(!hr||!employer?.can_configure||!['seal','signature'].includes(q.asset_kind))return;
          return {company:q.company,asset_kind:q.asset_kind,active:false,configured:false,
            record_revision:employer.configuration_revision,source_state:'unconfigured',label:null,file_base64:null,mime:null};
        }
        if(Object.hasOwn(q,'history_before'))return {company:q.company,records:[],next_before:null};
        const attendance_lines=hr?lineHistory.filter(row=>row.company===q.company&&row.line.stores.every(store=>inScope({company:q.company,store}))).map(row=>row.line):[];
        return {company:q.company,record_revision:0,values:{attendance_lines}};
      }
      case 'sensitive_access.employee_catalog': {
        const staff=staffById(q.employment_id);
        if(!staff||!(rosterEditor||manager&&staff.person.state==='active'&&inScope(staff.person)))return;
        return {...accessSettings(),items:protectedItems(staff).map(selection=>({selection,available:staff.documents?.includes(selection.item)===true}))};
      }
      case 'sensitive_access.context': return accessSettings();
      case 'sensitive_access.query': return {requests:sensitiveRequests.filter(r=>accessible(r)&&(!q.request_id||r.id===q.request_id)).map(r=>({...withNames(r),store:staffById(r.selection.target_id)?.person.store??store,state:accessState(r)})),next_after:null};
      case 'roster_control.requests': return {requests:exportRequests.filter(r=>accessible(r)&&(!q.request_id||q.request_id===r.request_id)).map(r=>({...withNames(r),state:exportState(r)})),next_after:null};
      case 'attendance.settlement_query':
        if(!hr||!inScope(q))return;
        return {paid_clearance:[{entry_id:'demo-paid',employment_id:'demo-staff',employee_name:'陳大文',employee_no:'DEMO001',
          store:q.store,period:q.period,origin_dates:[q.period+'-01'],paid_at:q.period+'-28T11:20:00+08:00',payroll_id:'demo-pay',
          minutes:'480',hours:'8',amount:'960.00',observed_at:q.period+'-28T15:00:00+08:00',remaining_minutes:'600',
          expected_minutes:'120',deduct_minutes:480,status:'deduct_paid_only'}]};
      case 'attendance.workspace':
        if(inScope(q)&&!hr&&q.company!==company)return {...q,as_of:workDay,read_version:'empty',employees:[]};
      case 'attendance.signature_info': case 'attendance.signature_preview': case 'attendance.signature_download': case 'attendance.signature_generated':
      case 'attendance.review_store_index': case 'attendance.query': case 'attendance.lookup': case 'leave_ledger.query':
        return attendance.read(method,q);
      case 'employment_changes.context': return hr&&{feeds:[]};
      case 'employment_changes.query': {
        if(!hr)return;
        if(q.company&&q.company!==company)return {records:[],count:0};
        const item=adjustment();
        const normalized={before:{...item.before,position:item.position,store},after:{...item.after,position:item.position,store},
          effective_on:item.effective_on,source_ref:item.source_ref,reason:'薪資調整'};
        return {records:[{...item,stage:saved.included?'effective':'closed_pending',normalized,held_reason:null,
          ever_verified:true,can_verify_source:false,documents:[],review_history:[]}],count:1};
      }
      case 'business_settings.payroll_rules_read': return hr&&(saved['items:'+q.company]||{record_revision:0,items:[]});
      case 'payroll.workspace': {
        if(hr && (q.monthly_overview || q.pending_tail_month)){
          const period=q.monthly_overview || q.pending_tail_month;
          if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(period) || !inScope({company,store}))return;
          if(q.pending_tail_month)return {period,records:period===sampleMonth?[tailRow]:[]};
          return read(method,{company,store,period,monthly_summary:'1'},params);
        }
        if(manager&&inScope(q)&&(q.store_summary==='1'||q.store_summary==='all')&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(q.period)){
          return {company:q.company,store:q.store,period:q.period,store_summary:q.store_summary,count:7,pending:0,state:'estimate',
            amounts:{base:'108600.00',overtime_pay:'4320.00',allowance:'3500.00',other_earnings:'0.00',gross:'116420.00',
              late_early:'120.00',unpaid_absence:'0.00',other_deductions:'0.00',employee_mpf:'5430.00',net:'110870.00'}};
        }
        if(!hr||!inScope(q))return;
        if(q.departure_summary==='1'){
          const records=q.company===company&&q.store===store&&q.period===sampleMonth&&
            (!q.employment_id||q.employment_id===tailRow.employment_id)?[tailRow]:[];
          return {...q,...emptyPage,count:records.length,records,available:true};
        }
        const inSampleScope=q.company===company&&q.store===store&&(!q.employment_id||q.employment_id===employee.employment_id);
        const records=inSampleScope&&q.period===sampleMonth?[payroll]:[];
        if(q.monthly_summary==='1'&&records.length)records[0]={...payroll,mpf_allocation:{status:'allocated',amount_cents:Math.round(Number(calculation.employer_mpf)*100),estimated:false,reason:null},summary:{
          amount:calculation.net_pay,payment_method:'bank_transfer',employment_type:employee.employment_type,
          ready:calculation.ready,missing_bank:false,source_version:calculation.source_version
        }};
        if(q.monthly_summary==='1'&&q.company===company&&q.store===store&&q.period===sampleMonth&&(!q.employment_id||q.employment_id===performanceId)){
          const review=monthlyReview();
          records.push({...payroll,payroll_id:'DEMO-DRAFT',stage:'draft',employment_id:performanceId,employee_no:review.employee_number,
            display_name:review.employee_name,can_calculate:true,summary:{employment_type:'Full-time',ready:false,amount:null,missing_bank:false},review});
        }
        if(inSampleScope&&q.wage_basis==='1'){
          const end=Date.UTC(sampleYear,sampleMonthNumber-1,1);
          const previous=new Date(Date.UTC(sampleYear,sampleMonthNumber-2,1)).toISOString().slice(0,7);
          if(q.period===previous){
            const calendarDays=(end-Date.UTC(sampleYear-1,sampleMonthNumber-1,1))/86400000;
            const monthly=calculation.items.find(item=>item.code==='base').amount;
            const gross=Number(monthly)*12;
            const rows=Array.from({length:12},(_,i)=>({
              month:new Date(Date.UTC(sampleYear,sampleMonthNumber-2-i,1)).toISOString().slice(0,7),
              wages:monthly,excluded_days:'0',excluded_wages:'0.00',source:'verified'
            }));
            records.push({...payroll,period:previous,employment_type:'Full-time',
              wage_basis:{rows,gross:gross.toFixed(2),daily:(gross/calendarDays).toFixed(2),monthly,calendar_days:calendarDays}});
          }
        }
        return {...q,...emptyPage,count:records.length,records,available:true};
      }
      case 'payroll.query': {
        const direct=departures.find(row=>row.payroll_id===q.payroll_id);
        if(hr&&direct)return direct;
        if(!hr||q.payroll_id!==payroll.payroll_id)return;
        const [payment]=read('payments.workspace',{company,store,period:sampleMonth}).records;
        return {...payroll,calculation,corrections:[],approved_version:payment.source.approved_version,
          payment_followup:{state:'current',payment_id:payment.payment_id,revision:payment.revision,
            net:payment.amounts.net,paid:payment.summary.paid,remaining:payment.summary.remaining,receivable:payment.summary.receivable}};
      }
      case 'payslips.query': return hr&&payslipPreviews.get(q.batch_id);
      case 'payslips.document': {
        const file=payslipDocuments.get(q.payment_id);
        if(!hr||!inScope({company,store})||q.version!=='1'||!file)return;
        downloadedPayslips.add(q.payment_id);
        return new Response(file.bytes,{headers:{'Content-Type':'application/pdf',
          'Content-Disposition':'attachment; filename="'+file.document.name+'"'}});
      }
      case 'payments.query':
        return hr&&read('payments.workspace',{company,store,period:sampleMonth}).records.find(row=>row.payment_id===q.payment_id);
      case 'payments.workspace': {
        const stores=q.stores?JSON.parse(q.stores):[q.store];
        if(!hr||!Array.isArray(stores)||!stores.length||!stores.every(id=>ctx.scope_pairs.some(pair=>pair.company===q.company&&pair.store===id)))return;
        const records=q.company===company&&stores.includes(store)&&q.period===sampleMonth?[{
          payment_id:'DEMO-PAY-01',revision:1,period:q.period,company,employment_id:employee.employment_id,display_name:employee.display_name,
          employee_no:employee.employee_no,employment_type:employee.employment_type,
          source:{payroll_id:'DEMO-PAYROLL-01',approved_version:'DEMO-APPROVAL-01',kind:'monthly',stores:[store],deadline:null},
          bank_version:null,bank_problem:'BANK_ACCOUNT_REQUIRED',source_problem:null,actions:[],attempts:[],issue:null,
          mpf:{submission:null,allocation:null,attempts:[]},documents:[],history:[],
          amounts:{gross:'18200.00',net:'17290.00',employee_mpf:'910.00',employer_mpf:'910.00',items:[]},
          summary:{payment_status:'unpaid',paid:'0.00',remaining:'17290.00',receivable:'0.00',mpf_required:'1820.00',mpf_paid:'0.00',mpf_remaining:'1820.00',mpf_complete:false,payslip_ready:false}
        }]:[];
        if(records.length) {
          const original=records[0];
          original.actions=['payslip'];
          original.summary.payslip_ready=true;
          original.payslip_delivery={state:submittedDemoPayslips.has(original.payment_id)?'accepted':'ready'};
          for(const [index,state] of ['delivered','failed','hr_delivery'].entries()) {
            const person=examples[index].person;
            const record=structuredClone(original);
            Object.assign(record,{payment_id:'DEMO-PAY-'+String(index+2).padStart(2,'0'),employment_id:person.employment_id,
              display_name:person.display_name,employee_no:person.employee_no,employment_type:state==='hr_delivery'?'離職':person.employment_type,
              payslip_delivery:{state,known_not_delivered:state==='failed'}});
            Object.assign(record.source,{payroll_id:'DEMO-PAYROLL-'+String(index+2).padStart(2,'0'),
              kind:state==='hr_delivery'?'departure':'monthly',payment_method:['bank_transfer','cash','cheque'][index]});
            const file=payslipDocuments.get(record.payment_id);
            if(file){
              record.documents=[file.document];
              record.current_payslip_version=file.document.version;
              record.amounts.items=[
                {code:'base',amount:'17500.00',direction:'earning',
                  trace:{payable_days:new Date(Date.UTC(sampleYear,sampleMonthNumber,0)).getUTCDate()}},
                {code:'allowance',amount:'400.00',direction:'earning'},
                {code:'overtime_pay',amount:'300.00',direction:'earning',measure:'2.0h'},
                {code:'employee_mpf',amount:'910.00',direction:'deduction',measure:'5%'}
              ];
              Object.assign(record.summary,{payment_status:'paid',paid:record.amounts.net,remaining:'0.00',
                mpf_paid:'1820.00',mpf_remaining:'0.00',mpf_complete:true});
            }
            if(state==='delivered')Object.assign(record.payslip_delivery,
              {channel:'dingtalk',response_at:workDay+' 10:12:00',recipient:'DEMO-DINGTALK-002'});
            if(record.payment_id===retryPaymentId)record.payslip_delivery=submittedDemoPayslips.has(retryPaymentId)?{state:'accepted'}:{
              state:'failed',known_not_delivered:true,reason:'PAYSLIP_RECIPIENT_UNVERIFIED',task_id:'DEMO-DT-FAILED-003',
              response_at:workDay+' 10:12:00',channel:'dingtalk'
            };
            if(state==='hr_delivery'&&departureDelivery)record.payslip_delivery=departureDelivery;
            if(index>0)record.bank_problem=null;
            records.push(record);
          }
        }
        const previous=new Date(sampleMonth+'-01T00:00:00Z');previous.setUTCMonth(previous.getUTCMonth()-1);
        if(q.company===company&&stores.includes(store)&&q.period===previous.toISOString().slice(0,7)){
          const prior=structuredClone(read('payments.workspace',{company,store,period:sampleMonth}).records[0]);
          prior.payment_id='DEMO-PAID-PREV';prior.period=q.period;prior.source.payroll_id='DEMO-PREV-PAYROLL';
          prior.summary={...prior.summary,payment_status:'paid',paid:prior.amounts.net,remaining:'0.00'};records.push(prior);
        }
        return {...emptyPage,company:q.company,period:q.period,store:q.store??null,stores,count:records.length,records,available:[]};
      }
      case 'payroll_payment_export.templates':
        return hr&&ctx.scope_pairs.some(pair=>pair.company===q.company)&&{templates:[
          {template_id:'summary',label:'出糧匯總表',format:'xlsx'},
          {template_id:'bank',label:'銀行過數表',format:'xlsx'},
          {template_id:'departure',label:'離職尾糧表',format:'xlsx'},
          {template_id:'cash_cheque_receipt',label:'現金／支票簽收表',format:'xlsx'}
        ]};
      case 'personnel_followups.query':
        return hr&&{items:q.kind==='mpf_enrolment'&&!Number(q.offset)?[{
          item_id:'DEMO-MPF-01',employee_name:employee.display_name,employee_no:employee.employee_no,hired_on:employee.start_date,revision:registrationNote?1:0,
          binding:{company:employee.company,employment_id:employee.employment_id},store:employee.store,
          status:registrationNote?'completed':'needs_verification',applicability:'unknown',legal_deadline:null,due_on:workDay,review_on:workDay,followup_on:workDay,needs_recheck:false,can_submit:true,note:registrationNote
        }]:[]};
      case 'mpf_bills.contribution_worklist':
        return hr&&ctx.scope_pairs.some(pair=>pair.company===q.company)&&{company:q.company,contribution_period:q.contribution_period,file_purpose:'internal_review',groups:[],pending:[],recorded:[],not_applicable_count:0};
      case 'restrictions.context': return {viewer:manager?'manager':'hr',can_manage:rosterEditor};
      case 'restrictions.review_queue': return rosterEditor&&applications.filter(r=>r.stage==='pending');
      case 'restrictions.review_detail':
        if(rosterEditor&&q.request_id){
          const r=applications.find(r=>r.id===q.request_id&&r.stage==='pending');
          return r&&{revision:r.revision,phone:r.phone,note:r.note,origin_date:r.subject.origin_date,summary:'',source_version:String(r.revision),documents:[],can_verify:true};
        }
        return rosterEditor&&q.record_id===restrictionId&&{revision:restriction.revision,phone:'0000 0021',summary:restriction.summary,can_verify:restriction.state==='active'};
      case 'restrictions.query': {
        const row={id:restrictionId,name:'示例離職員工',identity:'••••0021',phone:'0000 0021',manager_reason:'示例限制原因',company,store,company_label:'示例公司',store_label:'示例門店',
          source_summary:rosterEditor?'已完成人員身份核對':undefined,listed_on:restriction.listed_on,expires_on:restriction.expires_on,state:restriction.expires_on<day()?'expired':restriction.state,can_request_reason:activeRestriction()};
        const former={...row,id:'SYNTHETIC-RELEASED',name:'示例已解除人員',source_summary:'完成核對，已解除限制',state:'released',can_request_reason:false};
        const rows=rosterEditor?[row,former].map(r=>({...r,can_manage:r.id===restrictionId&&r.state==='active',subject:{origin_kind:'former_employee',origin_date:r.listed_on,employment_id:null}})):
          manager&&inScope(row)&&row.state==='active'?[row]:[];
        return {viewer:manager?'manager':'hr',can_manage:rosterEditor,pairs:rosterEditor?ctx.scope_pairs:[],requests:applications.filter(r=>rosterEditor||r.requester===actor).map(({subject,note,...r})=>r),synthetic:true,records:rows.concat(additions).filter(r=>!q.record_id||q.record_id===r.id).slice(Number(q.offset)||0,(Number(q.offset)||0)+(Number(q.limit)||100))};
      }
      case 'management_operations.overview': return (admin||dual)&&{stores:catalog.stores.filter(s=>s.active).length,recent:[
        {at:day()+' 10:24',actor:'示例管理員',target:'示例店長',action:'調整權限'},
        {at:day()+' 09:35',actor:'示例管理員',target:'示例人力資源',action:'核准開通'}
      ],active_accounts:2+Number(opening.state==='opened'),pending_openings:Number(opening.state==='pending'),management_reviews:0};
      case 'management_operations.context': {
        if(!admin)return;
        const managerAccount={status:'active',revision:1,person:null,daily_user:null,enabled:true,memberships:[]};
        return {user:actor,tier:'super_admin',revision:1,idle_seconds:1800,settings_revision:1,
          accounts:[
            {...managerAccount,user:actor,login_alias:'demo.admin',kind:'dedicated',tier:'super_admin',display_name:'示例最高管理員'},
            {...managerAccount,user:'demo-main-admin',login_alias:'@daily/example',kind:'ordinary',tier:'main_admin',display_name:'示例主管理員'},
            ...(demoAppointment().revision?[{...managerAccount,...dailyAdmin,...demoAppointment(),daily_user:dailyAdmin.user,
              login_alias:'@daily/demo',kind:'ordinary',tier:'main_admin'}]:[])
          ],candidates:demoAppointment().status==='active'?[]:[dailyAdmin],successor_candidates:[],handovers:[]};
      }
      case 'account_opening.entry': return q.company ? (q.company===company&&{company,label:'示例公司'}) : {companies:[{company,label:'示例公司'}]};
      case 'account_opening.cases':
        if(!ctx.account_opening_review)return;
        if(q.claim_id)return q.claim_id===opening.id&&q.user===opening.user&&{application:{...opening,claim_revision:1,user_revision:1,employee:{name:employee.display_name,number:employee.employee_no,store,store_label:'示例門店'}},matching:true,groups:openingGroups,stores:openingStores};
        return {applications:[{...opening,employee_no:employee.employee_no}],opened_today:Number(opening.opened_on===day()),active_codes:Number(saved.code?.purpose==='activate'&&saved.code.expires>Date.now())};
      case 'account_access.query': return ctx.account_opening_review&&{candidates:[candidate],records:[],claims:[]};
      case 'account_recovery.context': return ctx.account_opening_review&&
        {tier:role,scopes:ordinaryScopes(),actions:[],environment:'synthetic_only'};
      case 'account_recovery.query': {
        if(!ctx.account_opening_review)return;
        let query;
        try{query=JSON.parse(q.body||'{}')}catch{return;}
        const {user,limit=100}=query??{};
        if(!Number.isInteger(limit)||limit<1||limit>100)return;
        if(query.directory&&hr){
          const groups=permissionGroups.slice(0,2),choices=[...new Set(ordinaryScopes().map(p=>p.store))];
          return {groups,choices,accounts:demoAccounts.filter(a=>a.user!=='demo-hr'&&(!user||a.user===user)).map(a=>({
            user:a.user,label:a.label,enabled:a.enabled,editable:a.enabled,employee_no:'DEMO'+a.last4,stores:a.enabled?permissionEdits[a.user]?.stores||[store]:[],
            revision:permissionEdits[a.user]?.revision||1,groups:a.group?[a.group.id]:[],capabilities:a.group?.capabilities||[]
          }))};
        }
        const state=opening.state==='opened'?'active':opening.state==='closed'?'retired':'pending';
        const result=ordinaryScopes().some(pair=>pair.company===company&&pair.store===store)?[
          ...demoAccounts.map(({user,label,enabled,last4})=>({user,label,enabled,phone:'+******'+last4,revision:1,person:null,login_state:'active'})),
          {user:opening.user,label:employee.display_name,enabled:state!=='retired',phone:null,revision:opening.revision,person:employee.person_id,login_state:state}
        ]:[];
        return {environment:'synthetic_only',accounts:result.filter(row=>!user||row.user===user).slice(0,limit).map(row=>({
          ...row,blocked_companies:[],manageable_scopes:[accountScope],can_manage_whole:admin,
          pending_employments:[],identity_hold:false,session_cleanup:'complete'
        }))};
      }
      case 'costs.workspace': {
        if(!hr||!ctx.cost_closing_company_ids.includes(q.company)||!/^20\d{2}-(0[1-9]|1[0-2])$/.test(q.period))return;
        const hasSnapshot=q.company===company&&q.period===sampleMonth;
        const targets=samples['organization.catalog'][''].stores.filter(item=>inScope({company:q.company,store:item.id}));
        return {company:q.company,period:q.period,revision:hasSnapshot?1:0,stage:'estimated',snapshot_id:hasSnapshot?'SYNTHETIC-COST':null,
          history:[],budgets:{},threshold:null,recurring_allowed:q.period>=sampleMonth,
          finalized_history:q.company===company?finalizedCosts.filter(row=>row.period<=q.period):[],
          allocation_targets:Object.fromEntries(targets.map(item=>[item.id,{label:item.label,line:'store'}]))};
      }
      case 'costs.export': {
        if(!q.basis&&hr&&q.company===company&&ctx.cost_closing_company_ids.includes(company)){
          const version=finalizedCosts.find(row=>row.snapshot===q.snapshot_ids&&row.period===q.start_on?.slice(0,7));
          if(version&&q.group_by==='month'&&q.start_on===version.period+'-01'&&q.end_on?.slice(0,7)===version.period){
            return {snapshot_ids:[version.snapshot],content:'company,month,version,total\n'+[company,version.period,version.revision,version.total].join(',')+'\n'};
          }
        }
        if(q.basis!=='original_payroll')return;
        const result=read('costs.query',q,params);
        if(!result?.snapshot_ids.length||q.snapshot_ids!==result.snapshot_ids.join(','))return;
        const rows=result.original_payroll.stores.map(row=>[q.company,q.start_on.slice(0,7),row.store,row.people,row.amounts.salary,row.amounts.employer_mpf,row.amounts.total,row.state].join(','));
        return {snapshot_ids:result.snapshot_ids,content:['company,month,store,people,salary,employer_mpf,total,state',...rows,''].join(String.fromCharCode(10))};
      }
      case 'costs.query': {
        if(q.store?!ctx.cost_scope_pairs.some(pair=>pair.company===q.company&&pair.store===q.store):!ctx.cost_company_ids.includes(q.company))return;
        if(q.basis==='original_payroll'){
          if(!hr)return;
          const branches=ctx.cost_scope_pairs.filter(pair=>pair.company===q.company&&(!q.store||pair.store===q.store));
          const cents=[{salary:15840000,mpf:792000},{salary:12860000,mpf:643000},{salary:11133333,mpf:556667}];
          const sample=q.company===company&&q.start_on.slice(0,7)===sampleMonth;
          const money=(salary,mpf)=>({salary:(salary/100).toFixed(2),employer_mpf:(mpf/100).toFixed(2),total:((salary+mpf)/100).toFixed(2)});
          const stores=sample?branches.map((pair,index)=>({store:pair.store,state:'balanced',people:[25,24,20][index]??19,amounts:money((cents[index]??cents[2]).salary,(cents[index]??cents[2]).mpf)})):[];
          const totals=stores.length?money(stores.reduce((sum,row)=>sum+Math.round(Number(row.amounts.salary)*100),0),stores.reduce((sum,row)=>sum+Math.round(Number(row.amounts.employer_mpf)*100),0)):null;
          return {...q,store:q.store??null,snapshot_ids:sample?['SYNTHETIC-ORIGINAL-COST']:[],visibility:'authorized_detail',totals,full_total:totals?.total??null,
            original_payroll:{stores,matched_people:stores.reduce((sum,row)=>sum+row.people,0),deferred_people:q.store||!stores.length?null:0},series:[],missing:[],updates:[]};
        }
        const ownEmployee=manager&&q.store===store&&activeEmployee()&&ctx.ui_grants.some(g=>g.store===store&&g.company===company&&g.capabilities.includes('employee.payroll.home'));
        if(manager&&!ownEmployee)return { ...q,store:q.store,visibility:'restricted',snapshot_ids:[],full_total:null,totals:null,series:[],rows:[],people:[],updates:[],missing:[]};
        const [year,month,date]=workDay.split('-').map(Number);
        const sample=[];
        for(let offset=0;offset<7;offset++){
          const last=new Date(Date.UTC(year,month-offset,0)).getUTCDate();
          const end=offset?last:date;
          const window=Math.min(end-1,6);
          for(let i=0;i<=window;i++){
            const day=new Date(Date.UTC(year,month-1-offset,end-i)).toISOString().slice(0,10);
            if(day<employee.start_date)continue;
            const salary=i===0?90000+offset*800:Math.floor(80000/window)+(i<=80000%window?1:0);
            const mpf=i===0?4500+offset*40:Math.floor(4000/window)+(i<=4000%window?1:0);
            sample.push({day,salary_cents:salary,mpf_cents:mpf});
          }
        }
        const rows=q.company===company&&(!q.store||q.store===store)?sample.filter(row=>q.start_on<=row.day&&row.day<=q.end_on):[];
        const amounts=items=>{
          const salary=items.reduce((n,row)=>n+row.salary_cents,0),mpf=items.reduce((n,row)=>n+row.mpf_cents,0);
          return {salary:(salary/100).toFixed(2),employer_mpf:(mpf/100).toFixed(2),total:((salary+mpf)/100).toFixed(2)};
        };
        const totals=rows.length?amounts(rows):null;
        const groups=new Map();
        if(totals)for(const row of rows){
          const monday=new Date(row.day+'T00:00:00Z');
          monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
          const key=q.group_by==='store'?store:q.group_by==='month'?row.day.slice(0,7):q.group_by==='week'?monday.toISOString().slice(0,10):row.day;
          if(!groups.has(key))groups.set(key,[]);
          groups.get(key).push(row);
        }
        const result={...q,store:q.store||null,snapshot_ids:totals?['SYNTHETIC-COST']:[],visibility:'authorized_detail',
          full_total:totals?.total??null,totals,series:[...groups].map(([key,items])=>({key,...amounts(items)})),rows:[],people:[],
          updates:totals?[{period:sampleMonth,state:'current',as_of:now()}]:[],missing:[],contains_estimated_employer_mpf:!!totals};
        if((hr||ownEmployee)&&totals){
          result.rows=rows.map(row=>{
            const overtime=row.day===workDay?6000:0;
            const items=[{code:'base',cents:row.salary_cents-overtime,basis:employee.employment_type==='Part-time'?'hourly':'monthly'}];
            if(overtime)items.push({code:'overtime_pay',cents:overtime,payable_minutes:'60'});
            items.push({code:'employer_mpf',cents:row.mpf_cents});
            return {...row,store,employment:employee.employment_id,items};
          });
          result.people=[{employment:employee.employment_id,display_name:employee.display_name,employment_type:employee.employment_type,position:employee.position,employer_mpf_rate:5,ordinary_schedule:{
            source_state:'ready',days:rows.map(row=>({day:row.day,store,stage:'adopted',amount:(row.salary_cents/100).toFixed(2),
              planned_amount:null,minutes:480,original_work_store:true,reason:row.day===workDay?'COST_ATTENDANCE_ADOPTION_REVIEW_REQUIRED':null,retained:row.day===workDay}))}}];
        }
        return result;
      }
      case 'permissions.catalog': return {...permissionSample,...(admin?{groups:permissionGroups,functions:[...new Set([
        ...permissionGroups.slice(0,2).flatMap(g=>g.capabilities),'progress.read','attendance.confirm','attendance.submit','account.manage',
        'employment.change','employment.publish','roster.export','departure.handover','absence.review','attendance.import','employee.payroll.full',
        'payroll.calculate','payment.export','cost.summary'])].map(id=>({id,available:true,implementation:'demo'}))}:{}),can_manage:admin,memberships:ctx.memberships};
      case 'permissions.lookup': return admin&&(receipts.get(q.preview_ref||q.idempotency_key)??{preview:null,result:null});
      case 'permissions.accounts': {
        if(!admin)return;
        const examples=[...demoAccounts,{user:actor,label:'示例最高管理員',enabled:true,group:permissionGroups[2]}];
        return {environment:'synthetic_only',can_manage:true,accounts:examples.map(({user,label,enabled,group})=>{
          const assignment=permissionEdits[user];
          if(assignment)group=permissionGroups.find(g=>g.id===assignment.group_id);
          const grants=group?(assignment?.stores??[store]).map(id=>({id:'DEMO-GRANT-'+user+id,role:group.duties[0],group_id:group.id,
            scope_kind:'pair',scope_key:company+':'+id,company,store:id,capabilities:group.capabilities,denied_capabilities:[],
            active:enabled,effective:enabled,revision:1,group_revision:1,effective_from:'2026-01-01T00:00:00+08:00',effective_to:null})):[];
          return {user,label,last_login:day()+' 09:45',active:enabled,revision:assignment?.revision??1,account_binding:null,grants};
        })};
      }
      case 'organization_masters.history': {
        const records=[];
        if(rosterEditor&&q.kind==='position'){
          const position=catalog.positions.find(row=>row.id===q.resource_id);
          if(position)records.push({at:day()+' 09:42:00',actor:'示例人力資源',changes:[{
            id:position.id,kind:'position',before:{scope_pairs:[],active:false},
            after:{label:position.label,category:position.category,scope_pairs:position.scope_pairs,active:position.active,revision:position.revision}
          }]});
        }
        if(rosterEditor&&q.kind==='company_stores'&&q.resource_id===company){
          const store_ids=ctx.scope_pairs.filter(pair=>pair.company===company).map(pair=>pair.store);
          if(store_ids.length)records.push({at:day()+' 08:30:00',actor:'示例設定管理員',changes:[{
            id:company,kind:'company_stores',after:{store_ids,revision:1}
          }]});
        }
        return {records};
      }
      default: return samples[method]?.[params.toString()];
    }
  }
  const ops=installCosts(ctx,hr,manager,day());
  window.fetch = async (input,init={}) => {
    const url=new URL(input instanceof Request?input.url:input,location.href);
    if(url.origin!==location.origin || !url.pathname.startsWith('/api/method/'))return legacyFetch(input,init);
    const method=url.pathname.split('/').pop().replace(/^webite_hr\./,'');
    if(method==='logout')return ok('Logged out');
    if(hr&&(method==='payments.workspace'||method==='payroll.query'||method.startsWith('payslips.'))){
      preparedPayslipDocuments??=Promise.all(documentIds.map(async id=>payslipDocuments.set(id,await demoPayslipDocument(id,sampleMonth))));
      await preparedPayslipDocuments;
    }
    if(init.method!=='POST'){
      const data=await read(method,Object.fromEntries(url.searchParams),url.searchParams);
      if(data&&typeof data==='object'&&data.__deny)return deny(data.__deny);
      return data instanceof Response?data:data?ok(data):deny();
    }
    const rosterWrite=['roster_registration.maintain','roster_registration.maintenance_pay','roster_registration.save_field','roster_registration.recognize_document','roster_registration.create_employee','roster_registration.preview','roster_registration.select','roster_registration.command'].includes(method);
    const body=JSON.parse(init.body||'{}').body||{}, key=body.idempotency_key;
    if(hr&&method==='payroll.command'&&key&&['preview_direct_departure','record_direct_departure'].includes(body.action)){
      const replay=departures.find(row=>row.key===key);
      if(replay)return ok(replay);
      const {source_version,...c}=body.content;
      const row=staffById(c.employment_id);
      if(!row||row.person.state!=='active'||!c.termination_date)return deny();
      const fingerprint=JSON.stringify([saved.profileRevision,c]);
      if(body.action==='preview_direct_departure'){
        // Use the existing fictional tail example's 10,000 base, 90/hour and 120/day.
        const money=cents=>(cents/100).toFixed(2);
        const ot=Math.round(9000*Number(c.overtime_hours||0)),leave=Math.round(12000*Number(c.unused_annual_leave_days||0));
        const n=c.notice_option,notice=Math.round(12000*Number(n?.unserved||0)*(n?.unit==='months'?30:1));
        const owed=n?.direction==='employee_to_company'?notice:0,extra=ot+leave+notice-owed;
        const net=1000000+extra,paid=Math.round(100*Number(c.already_paid||0));
        const items=[['base',1000000],['overtime_pay',ot],['annual_leave',leave],['notice_pay',notice-owed]]
          .map(([code,value])=>({code,direction:'earning',amount:money(value)}));
        const calculation={items,ready:true,missing:[],net_pay:money(net),already_paid:money(paid),remaining_to_pay:money(net-paid),average_daily_wage:'120.00'};
        const settlement={annual_leave_cents:leave,overtime_cents:ot,notice_pay_cents:notice-owed,receivable_cents:owed,departure_cost_cents:extra,already_booked_cents:0};
        const quote={calculation,settlement,revision:0,source_version:crypto.randomUUID()};
        departureQuote={fingerprint,quote};
        return ok(quote);
      }
      if(!departureQuote||fingerprint!==departureQuote.fingerprint||source_version!==departureQuote.quote.source_version)return deny();
      const result={...departureQuote.quote,key,stage:'confirmed',payroll_id:'demo-pay-'+key,snapshot_id:'demo-tail-'+key,
        employment_id:c.employment_id,period:c.termination_date.slice(0,7),statutory_due_on:new Date(Date.parse(c.termination_date)+7*86400000).toISOString().slice(0,10)};
      Object.assign(row.profile.employment,{termination_date:c.termination_date,last_work_on:c.last_work_on});
      applyEmployment(row.person,row.profile);
      departures.push(result);departureQuote=null;saved.profileRevision=(saved.profileRevision||1)+1;persist();
      return ok(result);
    }
    const mpfWritten=await mpfDemo.writeMpf(method,body);
    if(mpfWritten!==undefined)return mpfWritten;
    if(hr&&(method==='personnel_followups.preview'||method==='personnel_followups.command')){
      const preview=method==='personnel_followups.preview', data=preview?body:body.content;
      const row=data?.rows?.[0];
      if(registrationNote||data?.source!=='roster'||data.rows?.length!==1||row?.binding?.employment_id!==employee.employment_id||row?.status!=='completed')return deny();
      if(preview)return ok({version:'demo',rows:[{status:'completed',conflicts:[]}]});
      if(data.version!=='demo'||!key)return deny();
      registrationNote=row.note;
      return ok({items:[{item_id:'DEMO-MPF-01',revision:1}]});
    }
    if(hr&&method.startsWith('payroll_performance.'))return demoPerformance(method.split('.').pop(),body);
    if(hr&&method==='business_settings.payroll_rules_save'){
      const field='items:'+body.company;
      const revision=saved[field]?.record_revision||0;
      if(revision!==body.expected_revision)return deny('REVISION_CONFLICT');
      saved[field]={record_revision:revision+1,items:body.items};persist();return ok(saved[field]);
    }
    const securityResult=security(method,body);
    if(securityResult)return ok(securityResult);
    if(method==='ops_costs.request'){
      const data=await ops(body);
      return data?ok({interface_id:'ops-costs',interface_version:'1.0.0',...data}):deny();
    }
    if(hr&&method==='account_recovery.save_stores'){
      if(body.user!=='demo-store_manager'||body.expected_revision!==(permissionEdits[body.user]?.revision||1)||!body.stores?.length||!body.stores.every(s=>ordinaryScopes().some(p=>p.store===s)))return deny();
      const revision=body.expected_revision+1;
      permissionEdits[body.user]={stores:body.stores,revision,group_id:permissionGroups[0].id};
      persist();return ok({stores:body.stores,revision});
    }
    if(hr&&method==='organization_masters.preview'){
      const positions=body.changes.filter(c=>c.kind==='position').map(c=>({
        id:c.id,kind:c.kind,before:storeSettings.positions.find(p=>p.id===c.id)??null,after:{...c,revision:c.expected_revision+1}
      }));
      storeDraft={...body,positions};
      return ok({changes:positions,publishable:true,permission_delta:[],preview_ref:key});
    }
    if(hr&&method==='organization_masters.command'&&storeDraft&&body.preview_ref===storeDraft.idempotency_key){
      for(const c of storeDraft.changes){
        if(c.kind==='position'){
          const {after}=storeDraft.positions.find(p=>p.id===c.id);
          storeSettings.positions=storeSettings.positions.filter(p=>p.id!==c.id).concat(after);
        }else if(c.action==='update_store_profile'){
          const patch={label:c.label,manager_name:c.manager_name,contact_phone:c.contact_phone,address:c.address,revision:c.expected_revision+1};
          Object.assign(storeSettings.stores.find(r=>r.id===c.id),patch);
          Object.assign(catalog.stores.find(r=>r.id===c.id),patch);
          for(const entry of storeSettings.company_stores){
            entry.stores=entry.stores.filter(r=>r.store!==c.id);
            if(c.company_ids.includes(entry.company))entry.stores.push({store:c.id,active:true});
          }
        }else if(c.action==='save_master')Object.assign(storeSettings.stores.find(r=>r.id===c.id),c,{revision:c.expected_revision+1});
        if(c.action==='set_company_stores')storeSettings.company_stores.find(r=>r.company===c.id).stores=c.store_ids.map(store=>({store,active:true}));
      }
      const changes=storeDraft.positions;storeDraft=null;persist();return ok({replayed:false,changes});
    }
    if(method==='account_auth.save_profile'){saved[role+'Name']=body.display_name;persist();return ok({display_name:body.display_name})}
    if(method==='account_auth.change_password')return ok({status:'login_required'});
    if(admin&&method==='account_security.preview'){
      const current=demoAppointment();
      if(body.user!==dailyAdmin.user||body.expected_revision!==current.revision||
         body.action!==(current.status==='active'?'revoke_main':'appoint_main'))return deny();
      const preview_ref='SECURITY-PREVIEW-'+crypto.randomUUID().replaceAll('-','');
      const preview={preview_ref,change:body,details:{creates_new_user:false}};
      const record={lookup_state:'preview_ready',preview,result:null};
      receipts.set(preview_ref,record);receipts.set(key,record);return ok(preview);
    }
    if(admin&&['management_operations.lookup','management_operations.reconcile'].includes(method)){
      const record=receipts.get(body.original?.idempotency_key);
      if(!record)return ok({lookup_state:'unknown',preview:null,result:null});
      if(method==='management_operations.reconcile'&&!record.result){
        record.result={closed_without_apply:true,replayed:false,environment:'synthetic_only'};
        record.lookup_state='not_applied';
      }
      return ok(record);
    }
    if(admin&&method==='account_security.command'){
      const record=receipts.get(body.preview_ref),change=record?.preview?.change;
      if(!change||body.proof?.proof_id!=='demo'||record.lookup_state!=='preview_ready'||
         change.expected_revision!==demoAppointment().revision)return deny();
      saved.dailyAdmin={status:change.action==='appoint_main'?'active':'revoked',revision:change.expected_revision+1};
      record.result={...saved.dailyAdmin,user:dailyAdmin.user,notification_status:'simulated_pending_delivery',replayed:false};
      record.lookup_state='published';persist();return ok(record.result);
    }
    if(admin&&method==='permissions.preview'&&['save_stores','save_group'].includes(body.action)){
      const group=permissionGroups.find(g=>g.id===body.group_id);
      if(!group||!openingGroups.some(g=>g.id===group.id))return deny();
      const accounts=read('permissions.accounts',{}).accounts, isGroup=body.action==='save_group';
      const rows=accounts.flatMap(a=>a.grants.map(r=>({...r,user:a.user})));
      const affected=rows.filter(r=>isGroup?r.group_id===group.id:r.user===body.user&&(r.group_id!==group.id||!body.stores.includes(r.store)));
      if(!isGroup)for(const id of body.stores){
        if(!rows.some(r=>r.user===body.user&&r.group_id===group.id&&r.store===id))
          affected.push({id:'demo-'+id,user:body.user,company,store:id,scope_kind:'pair',group_id:group.id,active:false,effective_from:null,effective_to:null,revision:0});
      }
      const preview_ref='PERMISSION-PREVIEW-'+crypto.randomUUID().replaceAll('-','');
      const preview={preview_ref,change:body,version:'demo-v1',before:isGroup?{...group}:null,affected,dynamic_scope:'demo'};
      const rec={preview,result:null};
      receipts.set(preview_ref,rec);receipts.set(key,rec);return ok(preview);
    }
    if(admin&&method==='account_security_auth.step_up'&&receipts.has(body.preview_ref))
      return ok({proof_id:'demo',proof_token:'demo'});
    if(admin&&method==='permissions.command'){
      const rec=receipts.get(body.preview_ref);
      if(!rec||body.proof?.proof_id!=='demo')return deny();
      const change=rec.preview.change,isGroup=change.action==='save_group';
      const id=isGroup?change.group_id:change.user,revision=change.expected_revision+1;
      permissionEdits[id]=isGroup?{capabilities:change.capabilities,revision}:{stores:change.stores,group_id:change.group_id,revision};
      if(isGroup)Object.assign(permissionGroups.find(g=>g.id===id),permissionEdits[id]);
      rec.result={resource_type:isGroup?'Role Profile':'User',resource_id:id,revision,replayed:false};
      persist();return ok(rec.result);
    }
    if(method==='payroll_import.lookup'&&Object.hasOwn(body,'company')){
      return hr&&ctx.scope_pairs.some(pair=>pair.company===body.company)&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(body.period)?ok([]):deny();
    }
    if(method==='roster_control.command'&&body.action==='set_visibility'){
      const id=body.case_id,hidden=body.content?.hidden;
      if(!rosterEditor||!staffById(id,true)||!key||typeof hidden!=='boolean'||!body.reason?.trim())return deny();
      const receipt=receipts.get('visibility:'+key);
      if(receipt)return receipt.resource_id===id&&receipt.hidden===hidden&&receipt.revision===body.expected_revision+1
        ?ok({...receipt,replayed:true}):deny('IDEMPOTENCY_CONFLICT');
      if(visibilityFor(id).visibility_revision!==body.expected_revision)return deny('REVISION_CONFLICT');
      const revision=body.expected_revision+1;
      rosterVisibility[id]={hidden,visibility_revision:revision};
      saved.profileRevision=(saved.profileRevision||1)+1;
      const result={resource_id:id,revision,hidden};
      receipts.set('visibility:'+key,result);persist();return ok(result);
    }
    if(['attendance.office_adjustment','attendance.signature_upload','attendance.cross_split_command','attendance.period_preview','attendance.period_command','attendance.review_preview','attendance.review_command','attendance.export_preview','attendance.export_command',
      'leave_ledger.command','leave_ledger.settlement_preview','leave_ledger.settlement_command'].includes(method))return attendance.write(method,body);
    const accessMethod=['sensitive_access.catalog','sensitive_access.view'].includes(method)||method==='sensitive_access.command'&&
      (body.action==='request'||rosterEditor&&['review','save_settings'].includes(body.action));
    const exportMethod=method==='roster_control.preview'||method==='roster_control.download'||method==='roster_control.command'&&(body.action==='request_export'||rosterEditor&&body.action==='review_export');
    const openingReview=ctx.account_opening_review&&(['account_opening.approve','account_recovery.issue_code'].includes(method)||method==='account_access.command'&&body.action==='reject_claim');
    const bankMethod=rosterEditor&&['payment_accounts.preview','payment_accounts.command','payment_accounts.lookup'].includes(method);
    if(!(manager&&method==='restrictions.command'&&body.action==='request')&&!hr&&!bankMethod&&!openingReview&&!exportMethod&&!(admin&&(rosterWrite||method==='restrictions.command'||method==='roster_registration.contract_page'))&&!accessMethod)return deny();
    if(method==='payment_accounts.preview'){
      const staff=staffById(body.employment_id);
      return bankMethod&&staff?ok(bankAccount(staff)):deny();
    }
    if(method==='payment_accounts.lookup')return bankMethod?ok(receipts.has(key)?{state:'known',result:receipts.get(key)}:{state:'unknown'}):deny();
    if(key&&receipts.has(key))return ok(receipts.get(key));
    if(method==='attendance.line_preview'){
      const draft=body.lines?.[0],scope={company:body.company,store:draft?.stores?.[0],day:day()},ws=lineWorkspace(scope);
      if(!hr||!ws||ws.record_revision!==body.expected_revision||!body.reason?.trim()||!draft?.stores.length||!draft.stores.every(id=>ws.store_ids.includes(id)))return deny('REVISION_CONFLICT');
      const previous=ws.editable_lines.find(r=>r.line_id===draft.line_id),version=(previous?.version||0)+1,receipt_id=crypto.randomUUID();
      const result={receipt_id,line_scope:{company:scope.company,stores:draft.stores},lines:[{...draft,reference:receipt_id,version}]};
      linePreviews.set(receipt_id,{scope,result,revision:ws.record_revision});receipts.set(key,result);return ok(result);
    }
    if(method==='attendance.line_command'){
      const preview=linePreviews.get(body.preview_ref);if(!hr||!preview||lineWorkspace(preview.scope)?.record_revision!==preview.revision)return deny('REVISION_CONFLICT');
      const result=preview.result;lineHistory.push({company:result.line_scope.company,line:result.lines[0]});persist();receipts.set('apply:'+body.preview_ref,result);return ok(result);
    }
    if(method==='costs.preview'){
      const workspace=read('costs.workspace',body);
      if(!workspace)return deny();
      const [year,month]=body.period.split('-').map(Number);
      const monthEnd=new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);
      const report=read('costs.query',{company:body.company,store,start_on:body.period+'-01',end_on:monthEnd,group_by:'month'});
      const rows=report?.rows||[];
      const totals=report?.totals||{salary:null,employer_mpf:null,total:null};
      return ok({company:body.company,period:body.period,expected_revision:workspace.revision,source_version:'demo-'+body.period,
        rows,totals,full_total:null,contains_estimated_employer_mpf:!!rows.length,
        people:rows.length?[{employment:employee.employment_id,stores:[store],closed:false,complete:false,missing:['BE04_REVIEW'],
          employer_mpf_state:'estimated',known_totals:totals,full_source_total:null,rows}]:[]});
    }
    if(method==='payroll.preview'){
      if(body.period!==sampleMonth)return deny();
      if(body.employment_id===tailRow.employment_id)return hr&&inScope(tailRow)?ok(tailPreview):deny();
      return body.employment_id===employee.employment_id?ok(calculation):deny();
    }
    if(method==='payslips.command'&&['sign_document','email_document'].includes(body.action)){
      const id='DEMO-PAY-04', file=payslipDocuments.get(id);
      if(!hr||!key||!inScope({company,store})||body.case_id!==id||!file||departureDelivery||!downloadedPayslips.has(id)||
         body.expected_revision!==file.document.version||body.content?.document_hash!==file.document.hash)return deny();
      if(body.action==='sign_document'){
        if(typeof body.content.reference!=='string'||!body.content.reference.trim()||
           !/^\d{4}-\d{2}-\d{2}$/.test(body.content.delivered_on)||body.content.delivered_on>day())return deny();
        departureDelivery={state:'delivered',channel:'hr_manual',response_at:body.content.delivered_on};
      }else{
        if(!/^[^\s@]+@[^\s@]+\.invalid$/i.test(body.content.recipient))return deny('VALIDATION_ERROR');
        departureDelivery={state:'email_queued',channel:'email'};
      }
      const result={delivery_state:departureDelivery.state};
      receipts.set(key,result);
      return ok(result);
    }
    if(method==='payslips.command'&&body.action==='preview'){
      if(!hr||!key||body.company!==company||!Array.isArray(body.content?.payment_ids))return deny();
      const selected=new Set(body.content.payment_ids);
      const rows=read('payments.workspace',{company,store,period:sampleMonth}).records
        .filter(row=>selected.has(row.payment_id)&&(row.payslip_delivery.state==='ready'||
          row.payment_id===retryPaymentId&&row.payslip_delivery.known_not_delivered&&retryStaff.profile.dingtalk.hk_userid===retryRecipient));
      if(!rows.length||rows.length!==selected.size)return deny();
      const batch_id='DEMO-SLIPS-'+crypto.randomUUID();
      const items=rows.map(row=>({payment_id:row.payment_id,state:'ready',
        document:row.documents.at(-1)??{name:'demo-payslip.pdf',version:1,hash:'a'.repeat(64)},
        binding:{external_user_id:row.payment_id===retryPaymentId?retryRecipient:'demo-dingtalk-'+row.employee_no}}));
      payslipPreviews.set(batch_id,{batch_id,revision:1,stage:'previewed',preview_version:batch_id,items,jobs:{}});
      const result={batch_id};receipts.set(key,result);return ok(result);
    }
    if(method==='payslips.command'&&body.action==='send'){
      const batch=payslipPreviews.get(body.case_id);
      if(!hr||!key||batch?.stage!=='previewed'||body.expected_revision!==batch.revision||
         body.content?.preview_version!==batch.preview_version||batch.items.some(item=>submittedDemoPayslips.has(item.payment_id)))return deny();
      batch.stage='sent';batch.revision++;
      for(const item of batch.items){item.state='accepted';submittedDemoPayslips.add(item.payment_id)}
      const result={batch_id:batch.batch_id};receipts.set(key,result);return ok(result);
    }
    let result;
    if(method==='roster_registration.preview'){
      if(!rosterEditor||!key||!body.file?.name?.toLowerCase().endsWith('.xlsx')||typeof body.file.data!=='string'||body.file.data.length>5592410)return deny('IMPORT_VALIDATION_ERROR');
      let lines;
      try{
        const bytes=Uint8Array.from(atob(body.file.data),c=>c.charCodeAt(0));
        lines=(await readWorkbook(new Blob([bytes]))).split('\n').map(row=>row.split('\t'));
      }catch{return deny('IMPORT_VALIDATION_ERROR')}
      if(!headers.every((label,i)=>lines[1]?.[i]===label)||lines.length>2002)return deny('IMPORT_VALIDATION_ERROR');
      const companyLabel=catalog.companies.find(c=>c.id===company).label,storeLabel=catalog.stores.find(s=>s.id===store).label;
      const positions=['示例職位',...catalog.positions.map(p=>p.label)];
      const input=lines.slice(2),groups=new Map();
      input.forEach((cells,i)=>{
        const number=cells[4];
        if(!groups.has(number))groups.set(number,[]);
        groups.get(number).push(i);
      });
      const organization=(list,value)=>list.find(r=>r.active&&(r.id===value||r.label===value))?.id;
      const canTransfer=(c,s)=>ctx.ui_grants.some(g=>g.company===c&&g.store===s&&g.capabilities.includes('employment.change'));
      const transfers=new Map(),departures=new Set();
      for(const [number,indices] of groups){
        if(!number||indices.length>2)continue;
        const arrivals=indices.filter(i=>input[i][0]==='在職'&&!input[i][60]);
        const leaving=indices.filter(i=>['離職','已離職'].includes(input[i][0])&&input[i][60]);
        if(arrivals.length!==1||leaving.length!==indices.length-1)continue;
        const arrival=arrivals[0],cells=input[arrival],start=cells[12];
        if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||start>day()||!positions.includes(cells[11])||!['全職','兼職'].includes(cells[24]))continue;
        const stamp=Date.parse(start+'T00:00:00Z');
        if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==start)continue;
        const last=new Date(stamp-86400000).toISOString().slice(0,10);
        const siblings=directory(true).filter(r=>r.person.employee_no===number||cells[39]&&r.syntheticIdentity===cells[39]);
        if(!cells[39]||!siblings.length||siblings.some(r=>r.syntheticIdentity!==cells[39]||r.person.employee_no!==number||
           r.person.display_name!==cells[5]||r.person.person_id!==siblings[0].person.person_id))continue;
        const active=siblings.filter(r=>r.person.state==='active');
        const ended=siblings.filter(r=>r.person.termination_date===last);
        if(leaving.length?(active.length!==1||ended.length):active.length||ended.length!==1)continue;
        const prior=leaving.length?active[0]:ended[0],old=prior.person;
        if(visibilityFor(old.employment_id).hidden)continue;
        const c=organization(catalog.companies,cells[25]),s=organization(catalog.stores,cells[10]);
        if(c===old.company||!canTransfer(c,s)||!canTransfer(old.company,old.store)||!catalog.company_stores.some(p=>p.active&&p.company===c&&p.store===s)
          ||old.start_date>last||siblings.some(r=>r.person.termination_date>last)||prior===firstStaff&&opening.state!=='closed')continue;
        if(cells[53]&&cells[53]!==number||[13,23,26,27,28,29,30,32,33,52,54,55,56,57,61].some(k=>cells[k]))continue;
        if(leaving.length){
          const source=input[leaving[0]];
          if(source[60]!==last||source[12]!==old.start_date||source[5]!==old.display_name||source[39]!==cells[39]||
            organization(catalog.companies,source[25])!==old.company||organization(catalog.stores,source[10])!==old.store||
            source.some((v,k)=>v&&![0,4,5,10,12,25,39,53,60].includes(k)&&v!==cell(k,old,prior.profile))||source[53]&&source[53]!==number)continue;
        }
        transfers.set(arrival,{row_id:String(arrival+3),row:arrival+3,classification:'transfer',issues:[],allowed_actions:['transfer'],
          facts:{name:old.display_name,employee_no:number,company:c,store:s,position:cells[11],start_date:start,a_last_day:last,
            recognized_service_date:old.recognized_service_date||old.start_date,...(leaving.length?{departure_row:leaving[0]+3}:{})},
          changes:{company:{old:old.company,new:c}},target:{person_id:old.person_id,employment_id:old.employment_id}});
        if(leaving.length)departures.add(leaving[0]);
      }
      const rows=input.flatMap((cells,i)=>{
        if(!cells.some(Boolean)||departures.has(i))return [];
        if(transfers.has(i))return [transfers.get(i)];
        const number=cells[4],name=cells[5],staff=directory(true).find(({person})=>person.employee_no===number&&person.state==='active')||
          directory(true).find(({person})=>person.employee_no===number);
        const duplicate=groups.get(number).length>1||cells[53]&&cells[53]!==number;
        const facts={employee_no:number,name,position:cells[11]||'',start_date:cells[12]||'',store:cells[10]||'',company:cells[25]||''};
        const changes={};
        let classification='new',issue_text='';
        if(staff&&visibilityFor(staff.person.employment_id).hidden){
          classification='held';issue_text='原任職已移除，請先核對及恢復';
        }else if(duplicate||!number||!name||staff&&name!==staff.person.display_name){
          classification='held';issue_text='請核對工號及姓名';
        }else if(![company,companyLabel].includes(facts.company)
          ||![store,storeLabel].includes(facts.store)){
          classification='held';issue_text='請核對僱主公司及門店';
        }else if(!positions.includes(facts.position)){
          classification='held';issue_text='請核對職位';
        }else if(staff){
          for(const [column,field] of [[11,'position'],[12,'start_date']]){
            if(cells[column]&&cells[column]!==staff.person[field])changes[field]={old:staff.person[field],new:cells[column]};
          }
          classification=Object.keys(changes).length?'update':'unchanged';
          if(staff.person.state==='ended'){classification='held';issue_text='請核對已離職紀錄'}
          if(changes.start_date){classification='held';issue_text='請在員工詳情核對入職日期'}
          for(let index=0;index<65;index++){
            if([0,4,5,10,11,12,24,25,53].includes(index)||!cells[index]||cells[index]===cell(index,staff.person,staff.profile))continue;
            changes['recorded_'+index]={old:null,new:null};classification='held';issue_text='請在員工詳情核對欄位';
          }
        }else if(!facts.position||!/^\d{4}-\d{2}-\d{2}$/.test(facts.start_date)){
          classification='held';issue_text='請核對職位及入職日期';
        }
        return [{row_id:String(i+3),row:i+3,classification,issues:duplicate?['EMPLOYEE_NUMBER_EXISTS']:[],issue_text,facts,changes,
          target:staff?{employment_id:staff.person.employment_id,person_id:staff.person.person_id}:null,
          allowed_actions:['new','update'].includes(classification)?[classification]:[]}];
      });
      const view={batch_id:key,revision:1,stage:'preview',rows};
      importBatches.set(key,{view,input,version:saved.profileRevision||1});
      return ok(view);
    }
    if(method==='roster_registration.select'||method==='roster_registration.command'){
      const batch=importBatches.get(body.batch_id);
      if(!rosterEditor||!batch)return deny();
      const {view}=batch;
      if(method.endsWith('.command')&&view.stage==='completed'&&body.token===view.token)return ok(view);
      if(batch.version!==(saved.profileRevision||1))return deny('SOURCE_VERSION_CHANGED');
      if(method.endsWith('.select')){
        const include=body.selection?.include;
        if(view.stage!=='preview'||body.revision!==view.revision||!body.reason?.trim()||!Array.isArray(include)||!include.length||
           new Set(include).size!==include.length||!include.every(id=>view.rows.find(r=>r.row_id===id)?.allowed_actions.length))return deny('VALIDATION_ERROR');
        batch.include=include;
        Object.assign(view,{revision:view.revision+1,stage:'selected',reason:body.reason,token:crypto.randomUUID(),summary:{selected:include.length}});
      }else{
        if(view.stage!=='selected'||body.token!==view.token)return deny();
        for(const row of view.rows.filter(r=>batch.include.includes(r.row_id))){
          if(row.classification==='new')addRegistration({start_date:row.facts.start_date,position:row.facts.position,employment_type:batch.input[row.row-3][24]},view.batch_id+'-'+row.row_id);
          else if(row.classification==='transfer'){
            const prior=staffById(row.target.employment_id);
            prior.profile.employment.termination_date=row.facts.a_last_day;
            applyEmployment(prior.person,prior.profile);
            addRegistration({...row.facts,employment_type:batch.input[row.row-3][24]},view.batch_id+'-'+row.row_id,prior);
          }else{
            const staff=staffById(row.target.employment_id);
            staff.person.position=staff.profile.employment.position=row.facts.position;
          }
          row.result={state:'succeeded'};
        }
        Object.assign(view,{revision:view.revision+1,stage:'completed'});
        saved.profileRevision=batch.version+1;persist();
      }
      return ok(view);
    }
    if(method==='roster_registration.recognize_document'){
      if(!rosterEditor||!['identity','bank'].includes(body.kind)||!body.data)return deny();
      const n=registrations.length+1;
      return ok({fields:body.kind==='bank'?{bank_account:'DEMO-BANK-'+n}:
        {name:'新增示例員工 '+n,english_name:'Demo Staff '+n,identity:'DEMO-ID-'+n,date_of_birth:'1996-01-01',residency:'permanent'}});
    }
    if(method==='roster_registration.create_employee'){
      if(!rosterEditor||!key||body.company!==company||body.store!==store||body.position!=='示例職位'||!body.name?.trim()||!body.employee_no?.trim()
         ||!['全職','兼職'].includes(body.employment_type)||!/^\d{4}-\d{2}-\d{2}$/.test(body.start_date))return deny('VALIDATION_ERROR');
      const previous=registrations.find(r=>r.key===key);
      if(previous)return ok({employment_id:previous.person.employment_id});
      const id=addRegistration(body,key);
      saved.profileRevision=(saved.profileRevision||1)+1;
      persist();
      return ok({employment_id:id});
    }
    if(method==='roster_registration.maintenance_pay'&&rosterEditor){
      const staff=staffById(body.employment_id);
      return staff?ok({...staff.profile.pay,...(staff===firstStaff?{recorded_total:'18600',recorded_basis:'月薪'}:{})}):deny();
    }
    if(method==='payment_accounts.command'){
      const staff=staffById(body.content?.employment_id),changes=body.content?.changes,doc=body.content?.document;
      if(!bankMethod||!staff||body.company!==staff.person.company||body.action!=='verify'||!body.reason?.trim()||!key||
        !changes?.bank_name?.trim()||!changes.bank_ac_no?.trim()||!changes.account_holder?.trim()||doc?.kind!=='bank'||!doc.data||
        !['application/pdf','image/jpeg','image/png'].includes(doc.mime))return deny();
      const current=bankAccount(staff);
      if(body.expected_revision!==current.revision)return deny('REVISION_CONFLICT');
      staff.profile.bank={status:'verified',verified_on:day(),bank_name:changes.bank_name,account:changes.bank_ac_no,
        holder:changes.account_holder,holder_verified:true,revision:current.revision+1};
      result=bankAccount(staff);
    }else if(method==='roster_registration.save_field'){
      const row=layout.fields.find(f=>f.key===body.key), custom=/^custom-[0-9a-f]{32}$/.test(body.key);
      if(!key||body.expected_revision!==layout.revision)return deny('REVISION_CONFLICT');
      if(body.action==='visibility'&&row&&!row.core&&typeof body.visible==='boolean')row.visible=body.visible;
      else if(body.action==='remove'&&custom&&row){
        layout.fields=layout.fields.filter(f=>f.key!==row.key);
        for(const staff of directory())delete staff.profile.other[row.key];
      }else if(['add','edit'].includes(body.action)&&typeof body.label==='string'&&body.label.trim()
          &&(body.action==='add'?custom&&!row:row&&!row.core)){
        if(custom&&(!Number.isInteger(body.group)||body.group<0||body.group>6||!['text','choice','boolean','date'].includes(body.kind)
          ||(body.kind==='choice'&&!body.options?.length)||row&&row.group!==body.group))return deny('VALIDATION_ERROR');
        if(layout.fields.some(f=>f.key!==body.key&&f.group===(row?.group??body.group)&&f.label===body.label.trim()))return deny('VALIDATION_ERROR');
        const field=row||{key:body.key,visible:true,core:false,group:body.group};
        field.label=body.label.trim();
        if(custom)Object.assign(field,{kind:body.kind,options:body.kind==='choice'?[...new Set(body.options)]:[]});
        if(!row)layout.fields.push(field);
      }else return deny('VALIDATION_ERROR');
      layout.revision++;
      result=structuredClone(layout);
    }else if(method==='roster_registration.maintain'){
      const item=body.content,revision=saved.profileRevision||1;
      const staff=staffById(item?.employment_id);
      if(!staff||!['employment','pay','bank','dingtalk','mpf','contact','other'].includes(item.panel)||!body.reason?.trim()||!key)return deny();
      if(body.expected_revision!==revision||item.source_version!=='demo-'+revision)return deny('REVISION_CONFLICT');
      if(item.panel==='other'&&Object.keys(item.fields).some(key=>!layout.fields.some(f=>f.key===key&&f.visible
          &&(key.startsWith('custom-')||otherColumns.includes(Number(key.slice(7)))))))return deny('VALIDATION_ERROR');
      const {person:employee,profile}=staff;
      if(item.panel==='employment'&&!ctx.ui_grants.some(g=>g.company===employee.company&&g.store===(item.fields.store??employee.store)&&g.capabilities.includes('employment.change')))return deny();
      if(item.panel==='bank'){
        const f=item.fields,doc=f.document;
        const fields=Object.entries(f);
        if(fields.length&&fields.every(([key])=>['bank_name','bank_ac_no'].includes(key))){
          if(fields.some(([key,value])=>typeof value!=='string'||!value.trim()||value.trim().length>(key==='bank_ac_no'?100:200)))return deny('VALIDATION_ERROR');
          const {bank_name,account}=profile.bank;
          const bank=f.bank_name?.trim()??bank_name,number=f.bank_ac_no?.trim()??account;
          if(!bank||!/^[0-9]{1,100}$/.test(number?.replace(/[ -]/g,'')??''))return deny('VALIDATION_ERROR');
          if(bank!==bank_name||number!==account)Object.assign(profile.bank,{bank_name:bank,account:number,status:'verified',holder_verified:true,
            verified_on:day(),revision:(profile.bank.revision||0)+1});
        }else{
          if(!f.bank_name?.trim()||!f.bank_ac_no?.trim()||!f.account_holder?.trim()||!/^\d{3}$/.test(f.bank_code)||
            (f.branch_code&&!/^\d{3}$/.test(f.branch_code))||doc?.kind!=='bank'||!doc.data||!['application/pdf','image/jpeg','image/png'].includes(doc.mime))return deny('VALIDATION_ERROR');
          profile.bank={bank_name:f.bank_name,holder:f.account_holder,account:f.bank_ac_no,status:'verified',bank_code:f.bank_code,branch_code:f.branch_code,
            verified_on:day(),holder_verified:true,revision:(profile.bank?.revision||0)+1};
        }
      }else if(item.panel==='contact'&&item.fields.photo){
        const photo=item.fields.photo;
        if(Object.keys(item.fields).length!==1||photo.kind!=='photo'||!['image/jpeg','image/png'].includes(photo.mime)||!photo.data)return deny('VALIDATION_ERROR');
        photos[employee.employment_id]='DEMO-PHOTO-'+crypto.randomUUID();
      }else if(item.panel==='contact'){
        const {document,identity,...values}=item.fields;
        if(identity||document){
          if(!document?.data||document.kind!=='identity'||!identity&&!['name','date_of_birth','gender'].some(key=>Object.hasOwn(values,key)))return deny('VALIDATION_ERROR');
          if(identity)Object.assign(profile.contact,{identity,document_last4:String(identity).slice(-4)});
          if(values.name)employee.display_name=values.name;
        }
        Object.assign(profile.contact,values);
      }else if(item.panel==='dingtalk'&&staff===retryStaff){
        const {organization_id,hk_userid,zh_userid,evidence_ref}=item.fields;
        if(!hr||organization_id!==retryOrganization||hk_userid!==retryRecipient||zh_userid||!evidence_ref?.trim())return deny('DINGTALK_BINDING_UNVERIFIED');
        Object.assign(profile.dingtalk,item.fields,{state:'verified'});
      }else Object.assign(profile[item.panel],item.fields);
      saved.profileRevision=revision+1;
      applyEmployment(employee,profile);
      result={employment_id:employee.employment_id,panel:item.panel};
    }else if(method==='account_opening.verify_roster'||method==='account_opening.register'){
      const matched=body.employee_no===employee.employee_no&&body.chinese_name===employee.display_name&&body.identity_last4==='0001';
      return ok(matched&&method.endsWith('.register')?{matched,application_id:opening.id,status:opening.state}:{matched});
    }else if(method==='account_opening.approve'){
      if(body.user!==opening.user||body.claim_id!==opening.id||opening.revision!==body.revision||opening.state!=='pending'||!validGrant(body)||!body.reason?.trim())return deny();
      opening.state='opened';opening.opened_on=day();opening.revision++;
      opening.events.push({action:'granted_open',at:now(),actor,reason:body.reason});
      opening.grant={role:body.role,stores:body.stores};
      result={id:opening.id,state:opening.state,revision:opening.revision};
    }else if(method==='account_access.command'&&body.action==='reject_claim'){
      if(body.user!==opening.user||body.claim_id!==opening.id||body.expected_revision!==opening.revision||opening.state!=='pending'||!body.reason?.trim())return deny();
      opening.state='closed';opening.revision++;
      opening.events.push({action:'reject_claim',at:now(),actor,reason:body.reason});
      result={id:opening.id,state:opening.state,revision:opening.revision};
    }else if(method==='account_recovery.issue_code'){
      if(body.employment_id!==employee.employment_id||!body.reason?.trim())return deny();
      const purpose=opening.state==='opened'?'reset':'activate';
      if(opening.state==='closed')return deny();
      if(opening.state==='pending'){
        if(!validGrant(body))return deny();
        opening.grant={role:body.role,stores:body.stores};
        opening.state='awaiting_password';opening.revision++;
        opening.events.push({action:'granted_open',at:now(),actor,reason:body.reason});
      }
      const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0');
      saved.code={value:code,purpose,expires:Date.now()+900000};
      result={code,purpose,expires_in:900,needs_login_alias:false};
    }else if(method==='account_recovery.redeem_code'){
      if(body.company!==company||body.employee_no!==employee.employee_no||!saved.code||saved.code.value!==body.code||saved.code.expires<=Date.now())return deny('PASSWORD_CODE_UNAVAILABLE');
      if(saved.code.purpose==='activate'){opening.state='opened';opening.opened_on=day();opening.revision++}
      delete saved.code;result={status:'password_set',login_required:true,login_alias:'demo-applicant'};
    }else if(method==='business_settings.settings_save'){
      if(!hr)return deny();
      const previous=saved[body.section]||settings['section='+body.section];
      if(!previous||body.expected_revision!==previous.record_revision)return deny('REVISION_CONFLICT');
      const values=structuredClone(body.values);
      if(values.work_hour_removal){
        const removal=values.work_hour_removal;
        values.work_hour_rules=values.work_hour_rules.map(row=>row.store_id===removal.store_id&&row.template_id===removal.template_id&&!row.stops_on?{...row,stops_on:day()}:row);
        delete values.work_hour_removal;
      }
      result=saved[body.section]={record_revision:previous.record_revision+1,values};
    }else if(method==='business_settings.test_connection'){
      if(!hr)return deny();
      result={connected:true,checked_at:now()};
    }else if(method==='business_settings.save_connection'){
      result=saved.connection={configured:true,corp_id:'SYNTHETIC-DEMO',client_id:'SYNTHETIC-DEMO',record_revision:(saved.connection?.record_revision||0)+1};
    }else if(method==='attendance.leave_type_command'){
      const id='leave:'+body.company, previous=saved[id]||samples['attendance.leave_type_list']['company='+body.company];
      if(!previous||body.expected_revision!==previous.revision)return deny('REVISION_CONFLICT');
      const next=structuredClone(previous);let row=next.items.find(r=>r.id===body.id);
      if(row&&!row.editable)return deny();
      if(body.action==='save'){
        if(!row){row={id:crypto.randomUUID(),used:false,active:true,editable:true,can_delete:true};next.items.push(row)}
        Object.assign(row,{name:body.name,days:body.days,frequency:body.frequency});
      }else if(body.action==='delete'){if(!row?.can_delete||row.used)return deny();next.items=next.items.filter(r=>r.id!==body.id)}
      else if(row)row.active=body.action==='activate';else return deny();
      next.revision++;saved[id]=next;result={committed:true,idempotency_key:key};
    }else if(method==='restrictions.command'&&['request','save','review_list'].includes(body.action)){
      const c=body.content,r=applications.find(r=>r.id===body.case_id);
      if(!key||!c||body.expected_revision!==(r?.revision??0))return deny();
      if(body.action==='request'){
        if(!manager||!inScope(c)||!c.subject?.name||body.case_id&&(!r||r.stage!=='returned'||r.requester!==actor))return deny();
        const item=r??{id:crypto.randomUUID(),requester:actor,revision:0};
        Object.assign(item,{company:c.company,store:c.store,kind:'list',subject:c.subject,name:c.subject.name,phone:c.subject.phone,note:c.note,stage:'pending',revision:item.revision+1});
        if(!r)applications.push(item);
        result={resource_id:item.id,revision:item.revision};
      }else{
        if(!rosterEditor)return deny();
        if(body.action==='review_list'){
          if(!r||r.stage!=='pending'||String(r.revision)!==c.source_version||!['return','activate','dismiss'].includes(c.decision))return deny();
          r.stage=c.decision==='return'?'returned':'resolved';r.revision++;r.decision=c.decision;r.feedback=c.summary;
          result={resource_id:r.id,revision:r.revision};
        }
        if(body.action==='save'||c.decision==='activate'){
          const a=r?.subject??c.subject;
          if(!a?.name)return deny();
          const id=crypto.randomUUID();
          additions.push({id,name:a.name,company:a.company,store:a.store,identity:'••••'+(a.identity??'').slice(-4),phone:a.phone,manager_reason:c.manager_reason,listed_on:day(),state:'active',revision:1});
          result??={resource_id:id,revision:1};
        }
      }
    }else if(method==='restrictions.command'){
      if(!rosterEditor||body.case_id!==restrictionId||!key||body.expected_revision!==restriction.revision||!activeRestriction()||!body.reason?.trim())return deny();
      if(body.action==='release')restriction.state='released';
      else if(body.action==='verify_record'&&body.content?.summary?.trim())restriction.summary=body.content.summary.trim();
      else return deny();
      result={resource_id:restrictionId,revision:++restriction.revision};
    }else if(method==='roster_control.preview'){
      if(!ctx.roster_access.can_request||!validExport(body))return deny();
      return ok({selection:body,source_version:exportVersion(),approval_required:true});
    }else if(method==='roster_control.command'&&body.action==='request_export'){
      const {selection,purpose,source_version}=body.content;
      if(!ctx.roster_access.can_request||!key||body.company!==company||!validExport(selection)||!purpose?.trim()||source_version!==exportVersion())return deny();
      const request_id='ROSTER-EXPORT-'+crypto.randomUUID();
      exportRequests.unshift({request_id,selection,purpose,source_version,state:'pending',revision:1,requester:actor,history:[{at:now(),actor,note:purpose}]});
      result={resource_type:'Webite Roster Export Request',resource_id:request_id,revision:1};
    }else if(method==='roster_control.command'&&body.action==='review_export'){
      const row=exportRequests.find(r=>r.request_id===body.case_id),{decision,note}=body.content;
      if(!ctx.roster_access.can_review||!key||!row||row.requester===actor||body.expected_revision!==row.revision||!note?.trim())return deny();
      const state=exportState(row);
      if(!(state==='pending'&&['approved','rejected'].includes(decision)||state==='approved'&&decision==='revoked'))return deny();
      row.state=decision;row.history.push({at:now(),actor,note});result={resource_type:'Webite Roster Export Request',resource_id:row.request_id,revision:++row.revision};
    }else if(method==='roster_control.download'){
      const row=exportRequests.find(r=>r.request_id===body.request_id);
      if(!row||row.requester!==actor||!body.delivery_key||!validExport(row.selection)||row.source_version!==exportVersion())return deny();
      if(row.state==='approved'){row.state='downloaded';row.delivery_key=body.delivery_key;row.revision++;row.history.push({at:now(),actor,note:'導出'});}
      else if(row.state!=='downloaded'||row.delivery_key!==body.delivery_key)return deny();
      const rows=row.selection.employee_ids.map(id=>{
        const cells=exportCells(staffById(id));
        return row.selection.fields.map(f=>cells[f]);
      });
      const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
      result={request_id:row.request_id,filename:'demo-roster.csv',count:rows.length,content:[row.selection.fields,...rows].map(r=>r.map(quote).join(',')).join('\r\n')};
    }else if(method==='sensitive_access.catalog'){
      const version=accessVersion(body);
      if(!version||!accessSettings().can_request)return deny();
      return ok({selection:body,source_version:version,documents:[]});
    }else if(method==='sensitive_access.command'&&body.action==='request'){
      const {selection,purpose,source_version}=body.content;
      if(!key||!accessSettings().can_request||!accessVersion(selection)||!purpose?.trim()||body.company!==company||source_version!==accessVersion(selection))return deny();
      if(sensitiveRequests.some(r=>r.requester===actor&&sameItem(r.selection,selection)&&['pending','approved'].includes(accessState(r))))return deny('REVISION_CONFLICT');
      const id='SENSITIVE-'+crypto.randomUUID().replaceAll('-','');
      sensitiveRequests.push({id,revision:1,requester:actor,selection,employee_no:staffById(selection.target_id)?.person.employee_no,employee_name:restrictionSelection(selection)?'示例離職員工':staffById(selection.target_id).person.display_name,state:'pending',purpose,source_version,history:[{action:'request',at:now(),actor,note:purpose}]});
      result={resource_type:'Webite Sensitive Access Request',resource_id:id,revision:1,receipt_id:key};
    }else if(method==='sensitive_access.command'&&body.action==='review'){
      const row=sensitiveRequests.find(r=>r.id===body.case_id);
      const {decision,note}=body.content;
      if(!rosterEditor||!key||!row||row.requester===actor||row.revision!==body.expected_revision||!note?.trim())return deny();
      if(!(accessState(row)==='pending'&&['approved','rejected'].includes(decision)||accessState(row)==='approved'&&decision==='revoked'))return deny();
      row.state=decision;row.revision++;
      if(decision==='approved'){
        if(restrictionSelection(row.selection))row.expires_at=new Date(Date.now()+accessSettings().duration_minutes*60000).toISOString();
        else row.awaiting_view=true;
      }
      row.history.push({action:decision,actor,note,at:now()});
      result={resource_type:'Webite Sensitive Access Request',resource_id:row.id,revision:row.revision,receipt_id:key};
    }else if(method==='sensitive_access.view'){
      const row=sensitiveRequests.find(r=>r.id===body.request_id);
      if(!row||row.requester!==actor||accessState(row)!=='approved')return deny();
      if(row.selection.item==='contract'&&![1,2].includes(body.page))return deny();
      if(row.awaiting_view){
        row.viewed_at=now();row.awaiting_view=false;
        row.expires_at=new Date(Date.now()+300000).toISOString();
        persist();
      }
      if(row.selection.item==='contract'){
        return ok(documentPage(body.page,row.expires_at,staffById(row.selection.target_id)));
      }
      const fields={restriction_reason:{reason:restriction.summary},identity:{identity:'DEMO-ID-001'},
        bank:{bank_name:'示例銀行',bank_account:'DEMO-ACCOUNT'},address:{address:'示例地址'}}[row.selection.item];
      return ok({fields,expires_at:row.expires_at,server_now:now(),watermark:actor+' · '+now()});
    }else if(method==='roster_registration.contract_page'){
      const staff=staffById(body.employment_id);
      const photo=body.kind==='photo',document=staff&&(photo?photoId(staff):staff.contract);
      if(!rosterEditor||!document||body.document_id!==document||!(photo?[1]:[1,2]).includes(body.page)||(body.kind&&!photo))return deny();
      const view_id=body.view_id||crypto.randomUUID();
      if(!body.view_id&&body.page===1)directViews.set(view_id,{document,version:exportVersion(),expires:new Date(Date.now()+accessSettings().duration_minutes*60000).toISOString()});
      const view=directViews.get(view_id);
      if(!view||view.document!==document||view.version!==exportVersion()||Date.parse(view.expires)<=Date.now())return deny();
      return ok({...documentPage(body.page,view.expires,staff,photo),view_id});
    }else if(method==='sensitive_access.command'&&body.action==='save_settings'){
      const settings=accessSettings();
      if(!rosterEditor||!key||body.expected_revision!==settings.settings_revision||!settings.allowed_minutes.includes(body.content.duration_minutes))return deny();
      saved.sensitive={duration_minutes:body.content.duration_minutes,settings_revision:settings.settings_revision+1};
      result={resource_type:'Webite Sensitive Access Settings',resource_id:'settings',revision:saved.sensitive.settings_revision,receipt_id:key};
    }else return deny();
    if(key)receipts.set(key,result);persist();return ok(result);
  };
}
