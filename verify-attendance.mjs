import assert from 'node:assert/strict';
import {installDemo} from './v1-demo.js';
const store='SYNTHETIC-BE02-STORE-1',company='SYNTHETIC-BE02-A';
globalThis.window={fetch:globalThis.fetch};
globalThis.location=new URL('https://example.invalid/');
const storage=new Map();
globalThis.sessionStorage={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
const period=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Hong_Kong',year:'numeric',month:'2-digit'}).format(new Date());
async function api(method,body,post=false,expected=200){
  const ref='/api/method/webite_hr.'+method,resp=await window.fetch(post?ref:ref+'?'+new URLSearchParams(body),post?{method:'POST',body:JSON.stringify({body})}:{});
  assert.equal(resp.status,expected,method);return (await resp.json()).message;
}
const ctx=()=>api('attendance.workspace',{company,store,period});
const getDay=day_id=>api('attendance.query',{day_id});
async function review(d,action,fields={}){
  const p=await api('attendance.review_preview',{action,idempotency_key:crypto.randomUUID(),reason:'已核對示例紀錄',days:[{day_id:d.day_id,adoption_version:d.adopted?.version??null,expected_revision:d.revision,...fields}]},true);
  const b={preview_ref:p.receipt_id},applied=await api('attendance.review_command',b,true);
  assert.deepEqual(await api('attendance.review_command',b,true),applied);
  return getDay(d.day_id);
}
installDemo('store_manager');
const {employees}=await ctx();
assert(employees.length>=5);
const day=i=>employees[i].source.records[0];
const zero=await getDay(day(2).day_id);
assert.deepEqual(zero.allowed_actions,['correct','select_leave']);
const selected=await review(zero,'select_leave',{leave_id:zero.leave_types[0].id});
assert(selected.adopted.facts.selected_leave.name);
assert(selected.current_source.facts.punches.every(p=>!p.actual_at));
await review(selected,'submit_days');
const missing=await getDay(day(1).day_id);
const [on,off]=missing.current_source.facts.punches;
await review(missing,'correct',{start:on.actual_at,end:off.planned_at,net_minutes:'480'});
await review(day(3),'accept_exception');
await api('leave_ledger.query',{employment_id:employees[0].employment_id,store},false,403);
await api('attendance.review_preview',{action:'correct',idempotency_key:crypto.randomUUID(),reason:'test',days:[{day_id:day(4).day_id,expected_revision:1,adoption_version:day(4).adopted.version}]},true,403);
installDemo('hr');
const audited=await getDay(zero.day_id);
assert.equal(audited.time_changes.length,1);assert.equal(audited.time_changes[0].after_leave,selected.adopted.facts.selected_leave.name);
await review(audited,'pass');
assert.equal((await getDay(day(1).day_id)).time_changes[0].after[1].actual_at,off.planned_at);
const scope={company,store,period,as_manager:false,employee_review:true};
const ot=await api('leave_ledger.settlement_preview',scope,true);
const refs=ot.review_rows.filter(r=>r.status==='pending').map(r=>r.employee_ref);
const serverCmd={company,idempotency_key:crypto.randomUUID(),reason:'示例加班覆核',action:'review_employees',content:{store,period,version:ot.review_version,decision:'approved',employee_refs:refs}};
assert.equal((await api('leave_ledger.settlement_command',serverCmd,true)).processed.length,refs.length);
await api('leave_ledger.settlement_command',{...serverCmd,idempotency_key:crypto.randomUUID()},true,403);
const employment_id=employees[2].employment_id;
const opening={company,idempotency_key:crypto.randomUUID(),reason:'示例期初',action:'opening',content:{through_on:period+'-01',rows:[{employment_id,store,leave_type:'annual_leave',unit:'day',value:'3'}]}};
await api('leave_ledger.command',opening,true);
assert.equal((await api('leave_ledger.query',{employment_id,store})).balances[0].after,'3');
await api('leave_ledger.command',{...opening,idempotency_key:crypto.randomUUID()},true,403);
for(const format of ['csv','xlsx']){
  const p=await api('attendance.export_preview',{company,store,start_on:period+'-01',end_on:period+'-31',audience:'hr',export_types:['summary','people','changes'],state:'all',format},true);
  const f=await api('attendance.export_command',{preview_ref:p.receipt_id},true);
  const bytes=Buffer.from(f.file_base64,'base64');
  if(format==='xlsx')assert.equal(bytes.toString('ascii',0,2),'PK');else assert(bytes.toString().includes('已核對示例紀錄'));
}
installDemo('super_admin');
await api('attendance.workspace',{company,store,period},false,403);
await api('attendance.review_store_index',{period},false,403);
await api('leave_ledger.settlement_preview',scope,true,403);
console.log('Synthetic attendance verified for three roles, raw punches, leave history, review, balances and two export formats.');
