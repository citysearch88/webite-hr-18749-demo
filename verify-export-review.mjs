import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:900}})
  page.setDefaultTimeout(7000)
  const visit=(role,screen)=>page.goto(process.env.DEMO_URL+'?role='+role+'#screen/'+screen)
  const managerExport=async(progress=false)=>{
   await visit('store_manager','roster')
   if(width===390){
    await page.getByText('花名冊導出',{exact:true}).click()
    if(progress)await page.getByText('申請進度',{exact:true}).click()
    else for(let i=0;i<2;i++)await page.getByText('下一步',{exact:true}).click()
    return page.locator('.m-staff')
   }
   await page.getByRole('button',{name:'申請導出名冊',exact:true}).click()
   return page.getByRole('dialog',{name:'申請導出名冊'})
  }
  let dialog=await managerExport()
  const purpose='示例編更核對'
  await dialog.getByLabel(width===390?'導出用途':'申請用途 · 必填').fill(purpose)
  await dialog.getByRole('button',{name:width===390?'提交 HR 批核':'提交申請'}).click()
  await dialog.getByText('待另一位HR核准',{exact:true}).waitFor()
  assert.equal(await dialog.getByRole('button',{name:/下載/}).count(),0)
  await visit(width===1440?'hr':'super_admin','access-reviews')
  const card=page.locator('.access-record').filter({hasText:purpose})
  if(width===390)await card.locator('.review-export-toggle').click()
  const approve=card.getByRole('button',{name:'批准一次性導出'})
  assert.ok(await approve.isDisabled())
  await card.getByLabel('核准／拒絕／撤銷原因').fill('示例核實用途')
  await approve.click()
  await card.waitFor({state:'hidden'})
  await page.getByRole('group',{name:'申請狀態篩選'}).getByRole('button',{name:/^已批准/}).click()
  await card.waitFor()
  assert.equal(await card.getByRole('button',{name:/下載/}).count(),0)
  dialog=await managerExport(true)
  const download=page.waitForEvent('download')
  await dialog.getByRole('button',{name:'下載已核准原檔'}).click()
  const file=await download
  if(width===390){
   assert.match(file.suggestedFilename(),/\.xlsx$/)
   const fileData=await readFile(await file.path())
   assert.equal(fileData.slice(0,2).toString(),'PK')
   if(process.env.DEMO_SCREENSHOTS)await file.saveAs(process.env.DEMO_SCREENSHOTS+'/demo-roster.xlsx')
  }else{
  assert.equal(file.suggestedFilename(),'demo-roster.csv')
  const csv=await readFile(await file.path(),'utf8')
  assert.equal(csv.trim().split(/\r?\n/).length,7)
  assert.deepEqual(csv.match(/DEMO[0-9]+/g),['DEMO001','DEMO002','DEMO003','DEMO004','DEMO005','DEMO007'])
  }
  await dialog.getByText('原檔已發出',{exact:true}).waitFor()
  assert.equal(await dialog.getByRole('button',{name:/下載/}).count(),0)
  await page.close()
  console.log(width,'manager request, inline approval and single delivery passed')
 }
}finally{await browser.close()}
