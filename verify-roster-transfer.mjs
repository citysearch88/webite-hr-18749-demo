import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const bytes=(await readFile(process.env.DEMO_TRANSFER_FIXTURE)).toString('base64')
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const visit=async role=>{await p.goto(process.env.DEMO_URL+'?role='+role+'#screen/roster');await p.getByRole('heading',{name:'花名冊',exact:true}).waitFor()}
 const call=(method,body)=>p.evaluate(async({method,body})=>{
  const result=await fetch('/api/method/webite_hr.'+method,body?{method:'POST',body:JSON.stringify({body})}:{})
  return [result.status,(await result.json()).message]
 },{method,body})
 await visit('hr')
 const [,options]=await call('roster_registration.create_options')
 const {company,store}=options.pairs[0]
 const [created]=await call('roster_registration.create_employee',{company,store,name:'新增示例員工 1',employee_no:'DEMO-NEW-1',position:'示例職位',start_date:'2026-01-01',employment_type:'全職',documents:[{kind:'identity'},{kind:'signed_contract'}],idempotency_key:crypto.randomUUID()})
 assert.equal(created,200)
 const preview=()=>call('roster_registration.preview',{idempotency_key:crypto.randomUUID(),file:{name:'transfer.xlsx',data:bytes}})
 await visit('super_admin')
 const [,outside]=await preview()
 assert.ok(outside.rows.every(r=>r.classification==='held'))
 await visit('hr')
 if(process.env.DEMO_SCREENSHOTS){
  await p.getByRole('button',{name:'批量差異匯入',exact:true}).click()
  const dialog=p.getByRole('dialog',{name:'批量差異匯入',exact:true})
  await dialog.getByLabel('65 欄花名冊').setInputFiles(process.env.DEMO_TRANSFER_FIXTURE)
  await dialog.getByText('原公司最後在職日',{exact:false}).waitFor()
  await dialog.getByText('2026-06-01',{exact:true}).waitFor()
  await dialog.getByLabel('匯入說明（必填）').fill('核對示例跨公司任職')
  await p.screenshot({path:process.env.DEMO_SCREENSHOTS+'/R-D11-transfer.png',animations:'disabled'})
  await p.reload()
 }
 const [,batch]=await preview()
 assert.deepEqual(batch.rows.map(r=>r.classification),['transfer'])
 assert.deepEqual([batch.rows[0].facts.departure_row,batch.rows[0].facts.a_last_day,batch.rows[0].facts.start_date],[3,'2026-05-31','2026-06-01'])
 const [,selected]=await call('roster_registration.select',{batch_id:batch.batch_id,revision:batch.revision,selection:{include:[batch.rows[0].row_id]},reason:'核對示例跨公司任職'})
 const command={batch_id:batch.batch_id,token:selected.token}
 for(let n=0;n<2;n++)assert.equal((await call('roster_registration.command',command))[1].stage,'completed')
 await p.reload()
 const [,roster]=await call('people.workspace')
 const rows=roster.records.filter(r=>r.employee_no==='DEMO-NEW-1')
 assert.equal(rows.length,2)
 const old=rows.find(r=>r.state==='ended'),next=rows.find(r=>r.state==='active')
 assert.ok(old&&next)
 assert.equal(next.person_id,old.person_id)
 assert.equal(next.previous_employment_id,old.employment_id)
 assert.notEqual(next.company,old.company)
 assert.notEqual(next.store,old.store)
 assert.equal(next.recognized_service_date,old.start_date)
 for(const [person,count] of [[old,1],[next,0]]){
  const [,panel]=await call('roster_registration.maintenance?panel=employment&employment_id='+person.employment_id)
  assert.equal(panel.contract_ids.length,count)
  assert.equal(panel.company,person.company)
 }
 await visit('super_admin')
 assert.deepEqual((await call('people.workspace'))[1].records.filter(r=>r.person_id===old.person_id).map(r=>r.employment_id),[old.employment_id])
 assert.equal((await call('roster_registration.maintenance?panel=employment&employment_id='+next.employment_id))[0],403)
 await visit('store_manager')
 assert.ok(!(await call('people.workspace'))[1].records.some(r=>r.person_id===old.person_id))
 console.log('Cross-company preview, scope denial, adjacent employment dates, continuity, isolated contract, replay and manager visibility passed')
}finally{await browser.close()}
