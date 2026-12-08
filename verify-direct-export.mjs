import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const b=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height,role] of [[1440,900,'hr'],[390,844,'super_admin']]){
  const p=await b.newPage({viewport:{width,height}})
  p.setDefaultTimeout(7000)
  const go=role=>p.goto(process.env.DEMO_URL+'?role='+role+'#screen/roster')
  await go(role)
  await p.getByRole('button',{name:'導出選項'}).click()
  const dialog=p.getByRole('dialog',{name:'導出花名冊'})
  const format=dialog.getByLabel('匯出格式')
  await format.selectOption('full')
  if(process.env.DEMO_SCREENSHOTS){
   await mkdir(process.env.DEMO_SCREENSHOTS,{recursive:true})
   await p.screenshot({path:process.env.DEMO_SCREENSHOTS+'/'+(width===390?'R-M06':'R-D10')+'.png',animations:'disabled'})
  }
  const save=async(mode,button)=>{
   const delivered=p.waitForEvent('download',{timeout:7000})
   await button.click()
   const file=await delivered
   assert.match(file.suggestedFilename(),/\.xlsx$/)
   if(process.env.DEMO_TEMPLATE_DIR)await file.saveAs(process.env.DEMO_TEMPLATE_DIR+'/direct-'+mode+'-'+width+'.xlsx')
  }
  const button=dialog.getByRole('button',{name:/^(導出|下載) [78] 人$/})
  await save('full',button)
  await dialog.getByLabel('包含未遮罩薪資與敏感欄位').check()
  await save('salary',button)
  await format.selectOption('custom')
  const columns=dialog.locator('.export-column-pills button')
  assert.equal(await columns.count(),65)
  await columns.first().click()
  await save('custom',button)
  await format.selectOption('standard')
  await save('standard',dialog.getByRole('button',{name:'下載所選名冊'}))
  await go('store_manager')
  await p.getByRole('button',{name:'申請導出名冊'}).waitFor()
  for(const method of ['roster_registration.export_employees','people.export_employees']){
   assert.equal(await p.evaluate(async m=>(await fetch('/api/method/webite_hr.'+m+'?employee_ids='+encodeURIComponent(JSON.stringify(['SYNTHETIC-EMP-001'])))).status,method),403)
  }
  console.log(width,role,'direct full, unmasked, custom and standard workbook delivery, manager denied')
  await p.close()
 }
}finally{await b.close()}
