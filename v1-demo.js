import samples from './v1-data.js';

export function installDemo(role) {
  const hr = role === 'hr', manager = role === 'store_manager';
  const company = 'SYNTHETIC-BE02-A', store = 'SYNTHETIC-BE02-STORE-1';
  const now = () => new Date().toISOString();
  const day = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const actor = 'demo-' + role, settings = samples['business_settings.settings_read'];
  const ctx = structuredClone(samples['people.context']['']);
  ctx.actor = actor;
  if (!hr) {
    ctx.ui_grants = [{role,company,store,capabilities:manager ? ['people.initiate','employment.read','attendance.confirm','attendance.submit','cost.summary'] : ['grant.write']}];
    ctx.scope_pairs = [{company,store,can_read:manager,can_publish:false}];
    ctx.cost_scope_pairs = manager ? [{company,store}] : [];
    ctx.cost_company_ids = []; ctx.cost_closing_company_ids = []; ctx.memberships = [];
    ctx.account_opening_review = false;
    ctx.roster_access = {can_edit:false,can_export:false,can_full_export:false,can_request:manager,can_review:false};
    ctx.settings_access = {permissions_read:true,permissions_manage:!manager,company_management:!manager,signing_company_ids:[],leave_type_company_ids:[],business_settings_manage:false};
    ctx.management_tier = manager ? null : 'super_admin';
  }
  const saved = JSON.parse(sessionStorage.getItem('webite.demo.v1.settings') || '{}');
  const receipts = new Map();
  function persist() {sessionStorage.setItem('webite.demo.v1.settings',JSON.stringify(saved))}
  const ok = message => Response.json({message});
  const deny = (code='RESOURCE_UNAVAILABLE') => Response.json({_server_messages:JSON.stringify([JSON.stringify({message:code})])},{status:403});
  const legacyFetch = window.fetch;
  const employee = {employment_id:'SYNTHETIC-EMP-001',person_id:'SYNTHETIC-PERSON-001',employee_no:'DEMO001',display_name:'示例員工',company,store,payer_company:company,payment_store:store,revision:1,history:[],start_date:'2026-01-01',termination_date:null,state:'active',position:'示例職位',employment_type:'Full-time'};
  const profile = saved.rosterProfile ??= {
    employment: {company,store,position:employee.position,employment_type:employee.employment_type,effective_on:employee.start_date,termination_date:null,last_work_on:null},
    pay: {pay_basis:'monthly',salary:'18200',allowance:'0',daily_net_hours:'8',daily_rest_hours:'1',effective_on:employee.start_date,evidence_ref:'示例待遇'},
    dingtalk: {organization_id:'DEMO-ORG',userid:'DEMO-USER',evidence_ref:'示例綁定'},
    bank: {status:'unverified',account:null,bank_name:null},
    mpf: {plan:'DEMO-MPF',member_status:'E',document_type:'HKID',effective_on:employee.start_date,evidence_ref:'示例計劃'},
    contact: {document_last4:'0001',email:'demo@example.invalid'}
  };
  function applyEmployment() {
    const {store,position,employment_type,termination_date}=profile.employment;
    Object.assign(employee,{store,position,employment_type,termination_date,state:termination_date&&termination_date<=day()?'ended':'active'});
  }
  applyEmployment();
  const opening = saved.opening ??= {id:'CLAIM-'+ 'a'.repeat(32),reference:'AR-AAAAAAAA',company,company_label:'示例公司',state:'pending',phone:null,submitted_at:now(),user:'demo-applicant',person:employee.display_name,revision:1,events:[]};
  const group = {id:'WEBITE-GROUP-STORE',label:'店長',role:'store_manager'};
  const candidate = {employee_name:employee.display_name,company,store,source_version:'demo-v1',identity:{employment_id:employee.employment_id,person_id:employee.person_id,employee_no:employee.employee_no}};
  const emptyPage = {count:0,limit:100,offset:0};
  function read(method,q,params) {
    switch (method) {
      case 'roster_registration.maintenance': {
        if(!hr||q.employment_id!==employee.employment_id||!Object.hasOwn(profile,q.panel))return;
        const revision=saved.profileRevision||1;
        const fields={...profile[q.panel]};
        if(q.panel==='pay'){fields.salary='••••';fields.allowance='••••';}
        return {employment_id:employee.employment_id,company,panel:q.panel,revision,source_version:'demo-'+revision,fields};
      }
      case 'people.context': return ctx;
      case 'people.workspace': case 'people.query': return {as_of:day(),records:[employee],page:{...emptyPage,count:1},read_version:'demo'};
      case 'personnel_worklist.query': return {as_of:day(),items:[],waiting:[],scheduled:[],progress:[],count:0,waiting_count:0,scheduled_count:0,progress_count:0,counts_complete:true,source_issues:[]};
      case 'organization_management.overview': return {as_of:day(),people:1,employments:1,unassigned_employments:0,nodes:[{id:'DEMO-ROOT',parent:null,label:'示例集團',node_kind:'root',path:['示例集團'],branch:null,direct_people:0,direct_employments:0,active:true,revision:1,sort_order:0},{id:'DEMO-STORE',parent:'DEMO-ROOT',label:'示例門店',node_kind:'unit',path:['示例集團','示例門店'],branch:store,direct_people:1,direct_employments:1,active:true,revision:1,sort_order:1}]};
      case 'business_settings.settings_read': return hr && (saved[q.section] || settings['section='+q.section]);
      case 'business_settings.connection': return hr && (saved.connection || samples[method]['']);
      case 'attendance.leave_type_list': return hr && (q.idempotency_key ? {company:q.company,receipt:receipts.get(q.idempotency_key)||null} : saved['leave:'+q.company] || samples[method]['company='+q.company]);
      case 'attendance.line_workspace': return {...Object.values(samples[method])[0],company:q.company,store:q.store,day:q.day};
      case 'onboarding.configuration': return {company:q.company,record_revision:0,values:{attendance_lines:[]}};
      case 'sensitive_access.employee_catalog':
        if(!(hr||manager)||q.employment_id!==employee.employment_id)return;
        return {...samples['sensitive_access.context'][''],items:[],can_review:hr};
      case 'sensitive_access.context': return {...samples[method][''],...saved.sensitive,can_review:hr};
      case 'sensitive_access.query': return {requests:(saved.requests||[]).filter(r=>!q.request_id||r.id===q.request_id),external_success:false};
      case 'attendance.workspace': return {...q,as_of:day(),read_version:'demo',employees:[]};
      case 'payroll.workspace': case 'payments.workspace': return {...q,...emptyPage,records:[],available:true};
      case 'personnel_followups.query': return {records:[],page:emptyPage};
      case 'restrictions.context': return {viewer:role,can_manage:hr};
      case 'restrictions.query': return {records:hr?[{id:'SYNTHETIC-RESTRICTION',name:'示例離職員工',identity:'',company,company_label:'示例公司',store_label:'示例門店',listed_on:day(),state:'active',can_request_reason:true,subject:{origin_kind:'former_employee',origin_date:day(),employment_id:null}}]:[]};
      case 'account_opening.entry': return q.company ? (q.company===company&&{company,label:'示例公司'}) : {companies:[{company,label:'示例公司'}]};
      case 'account_opening.cases':
        if(!hr)return;
        if(q.claim_id)return q.claim_id===opening.id&&q.user===opening.user&&{application:{...opening,claim_revision:1,user_revision:1,employee:{name:employee.display_name,number:employee.employee_no,store,store_label:'示例門店'}},matching:true,groups:[group],stores:[store]};
        return {applications:[opening],opened_today:Number(opening.opened_on===day()),active_codes:Number(saved.code?.purpose==='activate'&&saved.code.expires>Date.now())};
      case 'account_access.query': return hr&&{candidates:[candidate],records:[],claims:[]};
      case 'account_recovery.context': return {tier:role,scopes:ctx.scope_pairs,actions:[]};
      case 'account_recovery.query': return hr&&{accounts:[{user:opening.user,person:employee.person_id,login_state:opening.state==='opened'?'active':'pending'}],records:[],candidates:[]};
      case 'costs.query': {
        const totals={salary:'18200.00',employer_mpf:'910.00',total:'19110.00'};
        return {...q,store:q.store||null,snapshot_ids:['SYNTHETIC-COST'],visibility:manager?'authorized_summary':'authorized_detail',full_total:totals.total,totals,series:[{key:q.start_on.slice(0,7),...totals}],rows:[],people:[],updates:[{period:q.start_on.slice(0,7),state:'current',as_of:now()}],missing:[],contains_estimated_employer_mpf:true};
      }
      case 'permissions.catalog': return {...samples[method][''],can_manage:role==='super_admin',memberships:ctx.memberships};
      case 'organization_masters.history': return {records:[]};
      default: return samples[method]?.[params.toString()];
    }
  }
  window.fetch = async (input,init={}) => {
    const url=new URL(input instanceof Request?input.url:input,location.href);
    if(url.origin!==location.origin || !url.pathname.startsWith('/api/method/'))return legacyFetch(input,init);
    const method=url.pathname.split('/').pop().replace(/^webite_hr\./,'');
    if(method==='logout')return ok('Logged out');
    if(init.method!=='POST'){
      const data=read(method,Object.fromEntries(url.searchParams),url.searchParams);
      return data?ok(data):deny();
    }
    if(!hr)return deny();
    const body=JSON.parse(init.body||'{}').body||{}, key=body.idempotency_key;
    if(key&&receipts.has(key))return ok(receipts.get(key));
    let result;
    if(method==='roster_registration.maintenance_pay'&&body.employment_id===employee.employment_id&&body.reason?.trim())return ok({...profile.pay});
    if(method==='roster_registration.maintain'){
      const item=body.content,revision=saved.profileRevision||1;
      if(item?.employment_id!==employee.employment_id||!['employment','pay','dingtalk','mpf'].includes(item.panel)||!body.reason?.trim()||!key)return deny();
      if(body.expected_revision!==revision||item.source_version!=='demo-'+revision)return deny('REVISION_CONFLICT');
      Object.assign(profile[item.panel],item.fields);
      saved.profileRevision=revision+1;
      applyEmployment();
      result={employment_id:employee.employment_id,panel:item.panel};
    }else if(method==='account_opening.verify_roster'||method==='account_opening.register'){
      const matched=body.company===company&&body.employee_no===employee.employee_no&&body.chinese_name===employee.display_name&&body.identity_last4==='0001';
      return ok(matched&&method.endsWith('.register')?{matched,application_id:opening.id,status:opening.state}:{matched});
    }else if(method==='account_opening.approve'){
      if(body.user!==opening.user||body.claim_id!==opening.id||opening.revision!==body.revision||opening.state!=='pending'||body.group_id!==group.id||body.role!==group.role||!body.stores?.includes(store)||!body.reason?.trim())return deny();
      opening.state='opened';opening.opened_on=day();opening.revision++;
      opening.events.push({action:'granted_open',at:now(),actor});
      result={id:opening.id,state:opening.state,revision:opening.revision};
    }else if(method==='account_recovery.issue_code'){
      if(body.employment_id!==employee.employment_id||!body.reason?.trim())return deny();
      const purpose=opening.state==='opened'?'reset':'activate';
      const code=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
      saved.code={value:code,purpose,expires:Date.now()+900000};
      result={code,purpose,expires_in:900,needs_login_alias:false};
    }else if(method==='account_recovery.redeem_code'){
      if(!saved.code||saved.code.value!==body.code||saved.code.expires<=Date.now())return deny('PASSWORD_CODE_UNAVAILABLE');
      if(saved.code.purpose==='activate'){opening.state='opened';opening.opened_on=day();opening.revision++}
      delete saved.code;result={status:'password_set',login_required:true,login_alias:'demo-applicant'};
    }else if(method==='business_settings.settings_save'){
      const previous=saved[body.section]||settings['section='+body.section];
      if(!previous||body.expected_revision!==previous.record_revision)return deny('REVISION_CONFLICT');
      const values=structuredClone(body.values);
      if(values.work_hour_removal){
        const removal=values.work_hour_removal;
        values.work_hour_rules=values.work_hour_rules.map(row=>row.store_id===removal.store_id&&row.template_id===removal.template_id&&!row.stops_on?{...row,stops_on:day()}:row);
        delete values.work_hour_removal;
      }
      result=saved[body.section]={record_revision:previous.record_revision+1,values};
    }else if(method==='business_settings.save_connection'){
      result=saved.connection={configured:true,corp_id:'SYNTHETIC-DEMO',client_id:'SYNTHETIC-DEMO',record_revision:(saved.connection?.record_revision||0)+1};
    }else if(method==='attendance.leave_type_command'){
      const id='leave:'+body.company, previous=saved[id]||samples['attendance.leave_type_list']['company='+body.company];
      if(!previous||body.expected_revision!==previous.revision)return deny('REVISION_CONFLICT');
      const next=structuredClone(previous);let row=next.items.find(r=>r.id===body.id);
      if(body.action==='save'){
        if(!row){row={id:crypto.randomUUID(),used:false,active:true,editable:true,can_delete:true};next.items.push(row)}
        Object.assign(row,{name:body.name,days:body.days,frequency:body.frequency});
      }else if(body.action==='delete')next.items=next.items.filter(r=>r.id!==body.id);
      else if(row)row.active=body.action==='activate';else return deny();
      next.revision++;saved[id]=next;result={committed:true,idempotency_key:key};
    }else if(method==='sensitive_access.catalog' && body.target_id==='SYNTHETIC-RESTRICTION'){
      return ok({selection:body,source_version:'demo-v1',documents:[]});
    }else if(method==='sensitive_access.command' && body.action==='request'){
      const selection=body.content.selection;
      if(selection?.target_id!=='SYNTHETIC-RESTRICTION'||body.content.source_version!=='demo-v1')return deny();
      const id='SENSITIVE-'+crypto.randomUUID().replaceAll('-','');
      (saved.requests??=[]).push({id,revision:1,requester:actor,selection,employee_name:'示例離職員工',state:'pending',purpose:body.content.purpose,history:[{action:'request',at:now(),actor,note:body.content.purpose}]});
      result={resource_type:'Webite Sensitive Access Request',resource_id:id,revision:1,receipt_id:key};
    }else if(method==='sensitive_access.command'&&body.action==='save_settings'){
      saved.sensitive={duration_minutes:body.content.duration_minutes,settings_revision:(saved.sensitive?.settings_revision||1)+1};result={...saved.sensitive,receipt_id:key};
    }else return deny();
    if(key)receipts.set(key,result);persist();return ok(result);
  };
}
