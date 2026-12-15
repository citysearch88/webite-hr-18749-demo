import {rosterExport} from './roster-export.js?v=1c54f2809436';
import {attendanceSignatureDemo} from './attendance-signatures-demo.js?v=c68df6bcccb2';

export function attendanceDemo({company,store,scopePairs,staff,today,role,actor,saved,leaveTypes:configured,persist,ok,deny}) {
  const leaveTypes=()=>{
    const types=configured();
    return [...types,...['事假','病假','年假','調休','輪休日','曠工'].filter(name=>!types.some(t=>t.name===name)).map(name=>({id:'demo-'+name,name,active:true}))];
  };
  const manager=role==='store_manager', reviewer=role==='hr';
  staff=staff.map((p,i)=>({...p,meal_line:['特色檔','公共區域','後廚'][i%3]}));
  const office=q=>reviewer&&q.store.endsWith('-OFFICE')&&q.company===company;
  const month=today.slice(0,7);
  const state=saved.attendanceDemo??={months:{},history:{},reviews:{},receipts:{}};
  const receipts=state.receipts[actor]??={};
  const sameScope=q=>q.company===company&&q.store===store;
  const completedPair=reviewer?scopePairs.find(pair=>pair.company===company&&pair.store!==store&&!office(pair)):undefined;
  const inScope=q=>scopePairs.some(pair=>pair.company===q.company&&pair.store===q.store);
  const member=id=>staff.find(p=>p.employment_id===id);
  const stamp=()=>new Date().toISOString();
  const signatures=attendanceSignatureDemo({scopePairs,saved,actor,role,persist,ok,deny,readWorkspace:q=>read('attendance.workspace',q)});
  function monthEnd(period){
    const date=new Date(period+'-01T00:00:00Z');
    date.setUTCMonth(date.getUTCMonth()+1,0);
    return date.toISOString().slice(0,10);
  }
  function days(period){
    if(!/^20\d{2}-(0[1-9]|1[0-2])$/.test(period)||period>month)return [];
    if(!state.months[period]){
      const date=period===month?today:period+'-20';
      state.months[period]=staff.map((p,i)=>{
        const punches=['OnDuty','OffDuty'].map((check_type,j)=>{
          const planned_at=date+(j?'T18:00:00':'T09:00:00')+'+08:00';
          return {check_type,planned_at,actual_at:(i===2||((i===0||i===1)&&j))?null:planned_at};
        });
        const past=period<month;
        if(past)punches.forEach(punch=>{punch.actual_at=punch.planned_at;});
        const missing=punches.some(item=>!item.actual_at);
        const facts={punches,issues:missing?['ATTENDANCE_MISSING_PUNCH']:i===3?['LATE']:[],actual_minutes:missing?null:i===3?'475':'480',
          normal_minutes:missing?null:i===3?'475':'480',late_minutes:i===3?'5':'0',unpaid_minutes:'60',overtime:[]};
        if(i===3)punches[0].actual_at=date+'T09:05:00+08:00';
        const checked=past||i===0||i>=4, source_version='demo-source-'+i;
        const returned=!past&&i===5,changed=!past&&i===6;
        const state=i===0||changed?'pending':returned?'returned':past&&i===1?'not_submitted':checked?'passed':'not_submitted';
        const adoptedFacts=structuredClone(facts);
        if(i===0)Object.assign(adoptedFacts,{punches:punches.map(p=>({...p,actual_at:p.planned_at})),actual_minutes:'480',normal_minutes:'480',issues:[]});
        const changes=i===0?[{at:date+'T18:30:00+08:00',actor:'demo-store_manager',reason:'已核對當日下班紀錄',before:punches,after:adoptedFacts.punches}]:[];
        return {day_id:'demo-att-'+period+'-'+i,home_store:p.store,scope:{company,store,person_id:p.person_id,employment_id:p.employment_id,work_day:date},
          revision:1,source_version,source_complete:true,source_changed:changed,source_stale:false,current_source:{source_version,observed_at:date+'T19:00:00+08:00',facts},
          adopted:checked?{source_version:changed?source_version+'-earlier':source_version,facts:adoptedFacts,confirmation_kind:i===0||past&&i===1||returned||changed?'manual':'automatic_normal',version:'demo-adopt-'+i,confirmed_at:date+'T19:00:00+08:00'}:null,
          review_state:state,pending:changed?'source_difference':returned?'returned':i===0?'hr_review':checked?null:'confirmation_required',
          owner:i===0?'hr':checked?null:'manager',time_changes:changes,review_events:[]};
      });
      if(period===month&&Number(today.slice(8))>2){
        const earlier=period+'-'+String(Number(today.slice(8))-1).padStart(2,'0');
        const entries=state.months[period].slice(0,5);
        for(const row of entries){
          const record=structuredClone(row);
          const move=punch=>Object.fromEntries(Object.entries(punch).map(([key,value])=>[key,typeof value==='string'?value.replace(today,earlier):value]));
          record.day_id+='-prior';record.scope.work_day=earlier;
          record.current_source.facts.punches=record.current_source.facts.punches.map(punch=>move({...punch,actual_at:punch.planned_at}));
          Object.assign(record.current_source.facts,{normal_minutes:'480',actual_minutes:'480',late_minutes:'0',issues:[]});
          record.adopted={...row.adopted,source_version:row.source_version,version:'demo-prior-'+row.day_id,confirmed_at:earlier+'T19:00:00+08:00',
            facts:structuredClone(record.current_source.facts),confirmation_kind:'automatic_normal'};
          record.source_changed=false;record.pending=null;record.owner=null;record.review_state='passed';record.time_changes=[];
          state.months[period].push(record);
        }
      }
    }
    const rows=state.months[period], example=rows.find(row=>row.scope.employment_id===staff.at(-1)?.employment_id);
    if(!completedPair||!example)return rows;
    const completed={...example,day_id:example.day_id+'-completed-store',scope:{...example.scope,...completedPair},
      home_store:completedPair.store,review_state:'passed',pending:null,owner:null,source_changed:false,source_stale:false};
    return [...rows,completed];
  }
  const findDay=id=>typeof id==='string'&&days(id.slice(9,16)).find(d=>d.day_id===id);
  function actions(d){
    if(reviewer){
      const list=['pending','resubmitted'].includes(d.review_state)?(d.source_changed?['return']:['pass','return']):[];
      if(d.adopted&&sameScope(d.scope)&&!d.source_changed&&['passed','pending','resubmitted'].includes(d.review_state))list.push('hr_adjust');
      return list;
    }
    if(!manager||d.review_state==='passed'||d.adopted?.confirmation_kind==='automatic_normal'||['pending','resubmitted'].includes(d.review_state))return [];
    const count=d.current_source.facts.punches.filter(p=>p.actual_at).length;
    if(d.adopted&&d.review_state!=='returned')return ['submit_days'];
    const list=count===0?['correct','select_leave']:count===1?['correct']:['accept_exception'];
    return d.adopted&&d.review_state==='returned'?[...list,'resubmit']:list;
  }
  function view(d){
    const allowed_actions=actions(d),result={...d,facts:d.adopted?.facts??d.current_source.facts,allowed_actions,can_select_leave:allowed_actions.includes('select_leave')};
    result.can_hr_adjust=allowed_actions.includes('hr_adjust');
    if(result.can_select_leave){
      const facts=d.current_source.facts, date=d.scope.work_day;
      const interval=(start,end)=>({start:date+'T'+start+':00+08:00',end:date+'T'+end+':00+08:00'});
      result.current_source={...d.current_source,facts:{...facts,planned_net_intervals:[interval('09:00','13:00'),interval('14:00','18:00')]}};
      const formal=['年假','法定假日','有薪病假'];
      const order=name=>formal.includes(name)?formal.indexOf(name):formal.length;
      result.leave_types=leaveTypes().filter(x=>x.active).sort((a,b)=>order(a.name)-order(b.name)).map(({id,name})=>({id,name}));
    }
    if(!reviewer)delete result.adjustment_history;
    return result;
  }
  function read(method,q){
    if(!reviewer&&!manager)return;
    if(method.startsWith('attendance.signature_'))return signatures.read(method,q);
    if(method==='attendance.workspace'&&(sameScope(q)||(manager||reviewer)&&inScope(q))){
      if(office(q)){
        const date=q.period===month?today:q.period+'-15';
        return {...q,office:true,office_editable:true,as_of:today,read_version:'office-'+Object.keys(receipts).length,employees:staff.slice(0,3).map((p,i)=>{
          const history=state.office?.[p.employment_id+date]??[];
          return {...p,store:q.store,position:['行政助理','會計','採購'][i],meal_line:null,
            source:{records:[],missing:[],office_days:{[date]:{status:'出勤',minutes:480,version:history.at(-1)?.idempotency_key??null,adjustment_history:history}}}};
        })};
      }
      const records=days(q.period).filter(day=>day.scope.company===q.company&&day.scope.store===q.store).map(view);
      const signed_employees=staff.map(p=>p.employment_id).filter(employment_id=>records.some(d=>d.scope.employment_id===employment_id)&&signatures.status({...q,employment_id})?.document);
      return {...q,as_of:today,signed_employees,read_version:records.map(d=>d.revision).join('-')||'empty',employees:staff.flatMap(p=>{
        const entries=records.filter(d=>d.scope.employment_id===p.employment_id);
        if(!entries.length)return [];
        const can_print_month=entries.some(day=>day.home_store===q.store)||p.store_id===q.store||p.assignment?.home_store_id===q.store;
        const period_submitted=entries.some(d=>['passed','pending','resubmitted','returned'].includes(d.review_state));
        const source_version=entries.map(d=>d.day_id+':'+d.revision).join(',');
        return [{...p,can_print_month,period_submitted,submit_ready:q.period<month&&entries.every(d=>d.adopted&&!d.source_changed&&d.review_state==='not_submitted'),
          source:{period:{start_on:q.period+'-01',end_on:monthEnd(q.period)},source_version,records:entries,missing:[]}}];
      })};
    }
    if(method==='attendance.review_store_index'&&reviewer){
      const records=days(q.period);
      return {period:q.period,stores:scopePairs.map(pair=>{
        if(office(pair))return {...pair,people:3,pending:0,anomalies:0,blockers:0,state:'completed'};
        const scoped=records.filter(d=>d.scope.company===pair.company&&d.scope.store===pair.store);
        const states=scoped.map(d=>d.review_state);
        const pending=new Set(scoped.filter(d=>['pending','resubmitted'].includes(d.review_state)).map(d=>d.scope.employment_id));
        for(const d of scoped)if(d.review_state==='returned')pending.delete(d.scope.employment_id);
        const anomalies=scoped.filter(d=>['pending','resubmitted','returned','passed'].includes(d.review_state)&&
          (d.source_changed||d.current_source?.facts.issues.length)).length;
        const unresolved=new Set(scoped.filter(d=>d.review_state!=='passed'||!d.adopted||d.source_stale||d.source_changed).map(d=>d.scope.employment_id));
        const state=states.some(value=>['pending','resubmitted','returned'].includes(value))?'submitted':
          states.length&&!unresolved.size?'completed':'open';
        return {...pair,state,people:new Set(scoped.map(d=>d.scope.employment_id)).size,
          pending:pending.size,anomalies,blockers:scoped.filter(d=>!d.adopted).length,unreviewed:unresolved.size,signature:signatures.status({...pair,period:q.period})};
      })};
    }
    if(method==='attendance.query'){const d=findDay(q.day_id);return d&&inScope(d.scope)&&view(d)}
    if(method==='attendance.lookup')return receipts[q.idempotency_key]?{state:'committed',receipt:receipts[q.idempotency_key]}:{state:'unknown'};
    if(method==='leave_ledger.query'&&reviewer&&q.store===store&&member(q.employment_id))return ledger(q.employment_id);
  }
  function ledger(id){
    const initial=id===staff[0].employment_id?[['annual_leave','day','4'],['comp_off','minute','150']].map(([leave_type,unit,after])=>({
      entry_id:'demo-opening-'+leave_type,employment:id,company,store,leave_type,unit,operation:'opening',before:'0',after,delta:after,revision:1,
      effective_on:month+'-01',actor:'demo-hr',at:month+'-01T09:00:00+08:00',reason:'示例期初餘額',reference:null,overdrawn:false})): [];
    const history=[...(state.history[id]||[]),...initial];
    return {history,balances:history.filter((r,i)=>history.findIndex(x=>x.leave_type===r.leave_type)===i)};
  }
  function settlement(period){
    const reviews=state.reviews[period]||{};
    const records=days(period);
    const employees=new Set(records.map(day=>day.scope.employment_id));
    const incomplete=new Set(records.filter(day=>!day.adopted).map(day=>day.scope.employment_id));
    const rows=[...employees].map(id=>{
      const p=member(id),missing=incomplete.has(id)?['ATTENDANCE_REVIEW_REQUIRED']:[];
      const balance=ledger(p.employment_id).balances.find(row=>row.leave_type==='comp_off');
      const hours=balance?Number(balance.after)/(balance.unit==='minute'?60:1):0;
      return {employee_ref:p.employment_id,name:p.display_name,employee_no:p.employee_no,employment_type:p.employment_type==='Full-time'?'全職':'兼職',
        available_hours:String(hours),mandatory_hours:'0',missing,status:missing.length?'missing':reviews[p.employment_id]?.decision||'pending'};
    });
    const version=JSON.stringify(rows.map(r=>[r.employee_ref,r.status,r.available_hours]));
    return {company,store,period,version,requires_manager:false,choices:[],allocations:[],review_rows:rows,review_version:version};
  }
  function event(a,reason,standard,key){
    if(!(a?.quantity>0)||!reason?.trim()||!['increase','decrease'].includes(a.direction)||!['hour','day'].includes(a.unit)||!['day','month'].includes(a.scope)||!['ordinary','overtime','unpaid'].includes(a.category))return;
    return {...a,reason,actor,at:stamp(),idempotency_key:key,signed_hours:String(a.quantity*(a.direction==='increase'?1:-1)*(a.unit==='day'?standard:1))};
  }
  function review(d,action,choice,reason){
    if(!actions(d).includes(action)||!reason?.trim()||choice.expected_revision!==d.revision||(choice.adoption_version??null)!==(d.adopted?.version??null))return;
    const next=structuredClone(d),raw=d.current_source.facts,before=d.adopted?.facts??raw;
    const facts=structuredClone(before),at=stamp();
    if(action==='hr_adjust'){
      const delta=event(choice.adjustment,reason,9,choice.idempotency_key);
      if(!delta)return;
      (next.adjustment_history??=[]).push(delta);
      next.revision++;
      return next;
    }
    if(action==='select_leave'){
      const selected=leaveTypes().find(item=>item.active&&item.id===choice.leave_id);
      if(!selected)return;
      Object.assign(facts,{selected_leave:{id:selected.id,name:selected.name},normal_minutes:'0',actual_minutes:'0',issues:[]});
      next.time_changes.push({at,actor,reason,before:[],after:[],before_leave:before.selected_leave?.name,after_leave:selected.name});
    }else if(action==='correct'){
      const start=choice.start,end=choice.end;
      if(!start||!end||!Number.isFinite(Date.parse(start))||Date.parse(end)<=Date.parse(start)||!Number.isFinite(Number(choice.net_minutes))||Number(choice.net_minutes)<0)return;
      const values=[start,end];
      if(raw.punches.some((p,i)=>p.actual_at&&Date.parse(p.actual_at)!==Date.parse(values[i])))return;
      if(!raw.punches.some(p=>p.actual_at)){
        const intervals=view(d).current_source.facts.planned_net_intervals;
        const elapsed=intervals.reduce((total,x)=>total+Math.max(0,Math.min(Date.parse(end),Date.parse(x.end))-Math.max(Date.parse(start),Date.parse(x.start))),0);
        if(!elapsed||Number(choice.net_minutes)!==elapsed/60000)return;
      }
      Object.assign(facts,{punches:raw.punches.map((p,i)=>({...p,actual_at:values[i]})),normal_minutes:String(choice.net_minutes),actual_minutes:String(choice.net_minutes),issues:[]});
      next.time_changes.push({at,actor,reason,before:before.punches,after:facts.punches});
    }
    if(['accept_exception','correct','select_leave'].includes(action)){
      next.adopted={source_version:d.source_version,version:crypto.randomUUID(),confirmed_at:at,facts,confirmation_kind:'manual'};
      next.pending=null;
    }else{
      next.review_state={pass:'passed',return:'returned',submit_days:'pending',resubmit:'resubmitted'}[action];
      next.pending=action==='pass'?null:action==='return'?'returned':'hr_review';
      next.owner=action==='pass'?null:action==='return'?'manager':'hr';
    }
    next.revision++;next.review_events.push({at,actor,reason,action});
    return next;
  }
  const previews=new Map();
  async function write(method,b){
    if(method==='attendance.signature_upload')return signatures.upload(b);
    const key=b.idempotency_key||('apply:'+b.preview_ref);
    if(receipts[key])return ok(receipts[key]);
    const commit=result=>{receipts[key]=result;persist();return ok(result)};
    if(method==='attendance.office_adjustment'){
      if(!inScope(b)||!office(b)||!member(b.employment_id)||!b.idempotency_key)return deny();
      const delta=event(b.adjustment,b.reason,8,key);
      if(!delta)return deny();
      const history=((state.office??={})[b.employment_id+b.work_day]??=[]);
      if((history.at(-1)?.idempotency_key??null)!==b.expected_version)return deny('REVISION_CONFLICT');
      history.push(delta);return commit({version:key});
    }
    if(method==='attendance.period_preview'){
      if(!manager||!sameScope(b.period)||b.mode!=='monthly'||!b.reason?.trim())return deny();
      const period=b.period.start_on.slice(0,7);
      const employee=read('attendance.workspace',{company,store,period}).employees.find(p=>p.employment_id===b.period.employment_id);
      if(!employee?.submit_ready||employee.source.source_version!==b.period.expected_version)return deny('REVISION_CONFLICT');
      const proposed=employee.source.records.map(d=>review(d,'submit_days',{day_id:d.day_id,expected_revision:d.revision,adoption_version:d.adopted.version},b.reason));
      if(proposed.some(d=>!d))return deny();
      const receipt_id=crypto.randomUUID(),result={receipt_id,days:proposed.map(d=>({day_id:d.day_id,before:findDay(d.day_id).adopted,after:d.adopted}))};
      previews.set(receipt_id,{method,proposed});return ok(result);
    }
    if(method==='attendance.period_command'){
      const pr=previews.get(b.preview_ref);
      if(pr?.method!=='attendance.period_preview'||pr.proposed.some(d=>findDay(d.day_id)?.revision!==d.revision-1))return deny('REVISION_CONFLICT');
      pr.proposed.forEach(d=>Object.assign(findDay(d.day_id),d));return commit({days:pr.proposed.map(({day_id,revision})=>({day_id,revision}))});
    }
    if(method==='attendance.review_preview'){
      if(!Array.isArray(b.days)||!b.days.length||!b.idempotency_key||new Set(b.days.map(x=>x.day_id)).size!==b.days.length)return deny();
      const proposed=[];
      for(const c of b.days){const d=findDay(c.day_id),next=d&&review(d,b.action,{...c,idempotency_key:b.idempotency_key},c.reason||b.reason);if(!next)return deny();proposed.push(next)}
      const receipt_id=crypto.randomUUID(),result={receipt_id,request:b,days:proposed.map(d=>({day_id:d.day_id,before:findDay(d.day_id).adopted,after:d.adopted}))};
      previews.set(receipt_id,{method,proposed});return ok(result);
    }
    if(method==='attendance.review_command'){
      const pr=previews.get(b.preview_ref);
      if(pr?.method!=='attendance.review_preview'||pr.proposed.some(d=>findDay(d.day_id)?.revision!==d.revision-1))return deny('REVISION_CONFLICT');
      pr.proposed.forEach(d=>Object.assign(findDay(d.day_id),d));return commit({days:pr.proposed.map(({day_id,revision})=>({day_id,revision}))});
    }
    if(method==='leave_ledger.settlement_preview'){
      if(!sameScope(b)||!reviewer||b.as_manager!==false)return deny();
      const data=settlement(b.period);
      if(!b.employee_review){delete data.review_rows;delete data.review_version}
      return ok(data);
    }
    if(method==='leave_ledger.settlement_command'){
      const c=b.content;
      if(!reviewer||b.company!==company||c?.store!==store||b.action!=='review_employees'||!b.reason?.trim()||!['approved','returned'].includes(c.decision)||!Array.isArray(c.employee_refs))return deny();
      const preview=settlement(c.period);
      if(c.version!==preview.version)return deny('REVISION_CONFLICT');
      const changes=state.reviews[c.period]??={},processed=[],skipped=[];
      for(const id of new Set(c.employee_refs)){
        const row=preview.review_rows.find(r=>r.employee_ref===id);
        if(!row||row.status!=='pending'&&!(row.status==='approved'&&c.decision==='returned')){skipped.push(id);continue}
        changes[id]={decision:c.decision,actor,reason:b.reason,at:stamp()};processed.push(id);
      }
      return commit({processed,skipped});
    }
    if(method==='leave_ledger.command'){
      const c=b.content;
      if(!reviewer||b.company!==company||!['opening','adjust'].includes(b.action)||!c?.rows?.length||!b.reason?.trim())return deny();
      const entries=[];
      for(const r of c.rows){
        if(!member(r.employment_id)||r.store!==store||!['annual_leave','comp_off'].includes(r.leave_type)||!['day','minute','hour'].includes(r.unit)||!Number.isFinite(Number(r.value)))return deny();
        const prior=ledger(r.employment_id).balances.find(e=>e.leave_type===r.leave_type);
        if(entries.some(e=>e.employment===r.employment_id&&e.leave_type===r.leave_type)||b.action==='opening'&&prior||b.action==='adjust'&&(prior?.revision||0)!==b.expected_revision)return deny('REVISION_CONFLICT');
        const unit=prior?.unit??r.unit,quantity=Number(r.value)*(unit==='minute'&&r.unit==='hour'?60:unit==='hour'&&r.unit==='minute'?1/60:1);
        const before=Number(prior?.after||0),after=r.mode==='delta'?before+quantity:quantity;
        entries.push({entry_id:crypto.randomUUID(),employment:r.employment_id,company,store,leave_type:r.leave_type,unit,operation:b.action,before:String(before),after:String(after),
          delta:String(after-before),revision:(prior?.revision||0)+1,effective_on:c.through_on||today,actor,at:stamp(),reason:b.reason,reference:b.source_ref,overdrawn:after<0});
      }
      entries.forEach(e=>(state.history[e.employment]??=[]).unshift(e));return commit({entries});
    }
    if(method==='attendance.export_preview'){
      if(!inScope(b)||b.audience!==(manager?'manager':'hr')||(!manager&&!reviewer)||!['xlsx','csv'].includes(b.format)||!Array.isArray(b.export_types)||!b.export_types.length)return deny();
      const receipt_id=crypto.randomUUID();previews.set(receipt_id,{method,params:b});return ok({receipt_id});
    }
    if(method==='attendance.export_command'){
      const pr=previews.get(b.preview_ref);if(pr?.method!=='attendance.export_preview')return deny();
      const q=pr.params,period=q.start_on.slice(0,7),filename='示例考勤-'+period+'.'+q.format;
      const identity=['員工姓名','工號','公司','門店','餐線','日期'],clock=['讀取上班','讀取下班','採用上班','採用下班'];
      const reports={
        summary:{title:'員工當月考勤總表',headers:[...identity,...clock,'假別','HR 調整','入薪科目','核定工時'],rows:[]},
        changes:{title:'異常修改紀錄',headers:[...identity,'修改類型',...clock,'HR 增減','入薪科目','原因','操作人','修改時間'],rows:[]},
        people:{title:'異常人員紀錄',headers:[...identity,'異常類型','覆核狀態','本月異常項','軟件改時','釘釘改卡','讀取打卡','採用打卡'],rows:[]}
      };
      const category={ordinary:'普通出勤',overtime:'核定加班',unpaid:'無薪缺勤'};
      const times=f=>['OnDuty','OffDuty'].map(k=>f?.punches?.find(x=>x.check_type===k)?.actual_at?.slice(11,16)||'缺卡');
      for(const p of read('attendance.workspace',{company:q.company,store:q.store,period}).employees){
        const records=office(q)?Object.entries(p.source.office_days).map(([work_day,b])=>({...b,scope:{work_day}})):p.source.records;
        for(const d of records){
          const date=d.scope.work_day;
          if(date<q.start_on||date>q.end_on||!(p.employee_no+' '+p.display_name).includes(q.search||''))continue;
          const id=[p.display_name,p.employee_no,q.company,q.store,p.meal_line||'',date],history=d.adjustment_history??[];
          const raw=d.current_source?.facts,f=d.adopted?.facts??raw,clocks=office(q)?['基線','基線','8.0h','1 天']:[...times(raw),...times(f)];
          const diff=history.reduce((total,c)=>total+Number(c.signed_hours),0);
          reports.summary.rows.push([...id,...clocks,f?.selected_leave?.name||'',diff,history.map(c=>category[c.category]).join('、'),Number(d.minutes??f?.actual_minutes??0)/60+diff]);
          if(raw?.issues.length||history.length||d.time_changes?.length)reports.people.rows.push([...id,raw?.issues.length?'打卡異常':'調整',d.review_state==='passed'?'已覆核':'待核',raw?.issues.length||0,d.time_changes?.length||0,0,clocks.slice(0,2).join(' / '),clocks.slice(2).join(' / ')]);
          for(const c of d.time_changes??[])reports.changes.rows.push([...id,'改時',...times({punches:c.before}),...times({punches:c.after}),'','',c.reason,c.actor,c.at]);
          for(const c of history)reports.changes.rows.push([...id,'HR 調整',...clocks,c.signed_hours+'h',category[c.category],c.reason,c.actor,c.at]);
        }
      }
      const selected=Object.keys(reports).filter(k=>q.export_types.includes(k)).map(k=>reports[k]);
      if(!selected.length)return deny();
      if(q.format==='xlsx'){const file=await rosterExport(selected[0].headers,selected[0].rows,selected[0].title,selected);return ok({filename,mime:file.mime,file_base64:file.data})}
      const csv=selected.flatMap(s=>[[s.title],s.headers,...s.rows]).map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n');
      return ok({filename,mime:'text/csv;charset=utf-8',file_base64:btoa(Array.from(new TextEncoder().encode('\ufeff'+csv),b=>String.fromCharCode(b)).join(''))});
    }
    return deny();
  }
  return {read,write};
}
