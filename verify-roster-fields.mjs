import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const captures=process.env.DEMO_SCREENSHOTS
if(captures) await mkdir(captures,{recursive:true})
const base=process.env.DEMO_URL || 'http://127.0.0.1:18774/webite-hr-18749-demo/'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[1440,900],[390,844]]) for(const role of ['hr','super_admin','store_manager']){
  const ctx=await browser.newContext({viewport:{width,height}})
  const page=await ctx.newPage()
  await page.goto(base+'?role='+role+'#screen/roster')
  await page.locator('#app h1:visible').first().waitFor()
  const result=await page.evaluate(async()=>{const r=await fetch('/api/method/webite_hr.roster_registration.field_layout');return {status:r.status,data:(await r.json()).message}})
  assert.equal(result.status,role==='store_manager'?403:200)
  if(role==='store_manager'){
   assert.equal(await page.getByRole('button',{name:'新增人員'}).count(),0)
   await page.getByRole('button',{name:'申請導出名冊',exact:true}).waitFor()
   const changes=[{}, {termination_date:'2001-01-01'}, {store:'DEMO-OTHER-STORE'}, {company:'DEMO-OTHER-COMPANY'}]
  for(const change of changes){
   await page.evaluate(change=>sessionStorage.setItem('webite.demo.v1.settings',JSON.stringify({rosterProfile:{employment:{company:'SYNTHETIC-BE02-A',store:'SYNTHETIC-BE02-STORE-1',...change}}})),change)
   await page.reload()
   await page.getByRole('button',{name:'申請導出名冊',exact:true}).waitFor()
   for(const query of ['people.workspace','people.query?employment_id=SYNTHETIC-EMP-001']){
    const ids=await page.evaluate(async q=>(await (await fetch('/api/method/webite_hr.'+q)).json()).message.records.map(r=>r.employment_id),query)
    assert.equal(ids.includes('SYNTHETIC-EMP-001'),Object.keys(change).length===0,query+' '+Object.keys(change))
    assert.equal(ids.length,(query==='people.workspace'?6:0)+(Object.keys(change).length?0:1))
   }
  }
  }else{
   assert.equal(result.data.fields.length,65)
   await page.goto(base+'?role='+role+'#screen/settings-center')
   await page.getByRole('button',{name:'花名冊欄位',exact:true}).click()
   const root=page.locator('.field-settings')
   await root.getByRole('rowheader').first().waitFor()
   if(captures){
    const plate=width===390?'C-M01':'C-D01'
    await page.screenshot({path:join(captures,role+'-'+plate+'.png')})
    await root.getByRole('button',{name:'編輯',exact:true}).click()
    await page.waitForFunction(mobile=>getComputedStyle(document.querySelector('.field-done'))[mobile?'color':'backgroundColor']==='rgb(35, 107, 67)',width===390)
    await page.screenshot({path:join(captures,role+'-'+plate+'b.png')})
    await root.getByRole('button',{name:'完成',exact:true}).click()
   }
   await root.getByRole('button',{name:width===390?'新增':'新增欄位',exact:true}).click()
   const modal=page.getByRole('dialog',{name:'新增欄位',exact:true})
   await modal.getByLabel('欄位名稱').fill('示例制服尺寸')
   await modal.getByLabel('類型').selectOption('choice')
   await modal.getByLabel('選項（每行一項）').fill('S\nM')
   await modal.getByRole('button',{name:'保存',exact:true}).click()
   await root.getByRole('rowheader',{name:/示例制服尺寸/}).waitFor()
   await page.goto(base+'?role='+role+'#screen/roster')
   await page.getByRole('button',{name:width===390?'查看詳情 示例員工':'編輯 示例員工',exact:true}).first().click()
   const drawer=page.locator('.roster-person-detail[open]')
   await drawer.getByRole('button',{name:'其他',exact:true}).click()
   const field=drawer.getByLabel('示例制服尺寸',{exact:true})
   await field.selectOption('M')
   await drawer.getByLabel('變更原因（必填）').fill('示例核實')
   await drawer.getByRole('button',{name:'保存變更'}).click()
   await page.waitForFunction(()=>JSON.parse(sessionStorage.getItem('webite.demo.v1.settings')).rosterProfile.other && Object.values(JSON.parse(sessionStorage.getItem('webite.demo.v1.settings')).rosterProfile.other).includes('M'))
   await page.reload()
   await page.getByRole('button',{name:width===390?'查看詳情 示例員工':'編輯 示例員工',exact:true}).first().click()
   await drawer.getByRole('button',{name:'其他',exact:true}).click()
   await field.waitFor();assert.equal(await field.inputValue(),'M')
  }
  console.log(width,role,'candidate roster rights and synthetic field state passed')
  await ctx.close()
 }
}finally{await browser.close()}
