import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const role of ['hr','super_admin','store_manager']){
  const page=await browser.newPage()
  await page.goto(process.env.DEMO_URL+'?role='+role+'#screen/roster')
  await page.getByRole('heading',{name:'花名冊',exact:true}).waitFor()
  const status=await page.evaluate(async()=>{const r=await fetch('/api/method/webite_hr.roster_registration.template');return [r.status,(await r.json()).message?.hash]})
  if(role==='store_manager')assert.equal(status[0],403)
  else{
   assert.equal(status[0],200)
   await page.getByRole('button',{name:'批量差異匯入',exact:true}).click()
   const delivery=page.waitForEvent('download')
   await page.getByRole('button',{name:'下載範本'}).click()
   const download=await delivery
   assert.equal(download.suggestedFilename(),'花名冊匯入範本.xlsx')
   assert.equal(createHash('sha256').update(await readFile(await download.path())).digest('hex'),status[1])
   if(process.env.DEMO_IMPORT_FIXTURE){
    const dialog=page.getByRole('dialog',{name:'批量差異匯入',exact:true})
    await dialog.getByLabel('65 欄花名冊').setInputFiles(process.env.DEMO_IMPORT_FIXTURE)
    await dialog.locator('.roster-import-counts').waitFor()
    assert.deepEqual(await dialog.locator('.roster-import-counts dd').allTextContents(),['1 人','1 人','0 人','2 列'])
    await dialog.getByText(/職位.*示例職位.*示例店員/).waitFor()
    assert.ok(await dialog.getByRole('checkbox',{name:'匯入第 5 列'}).isDisabled())
    const apply=dialog.getByRole('button',{name:/確認匯入 2 列/})
    assert.ok(await apply.isDisabled())
    await dialog.getByLabel('匯入說明（必填）').fill('核對示例職位')
    if(process.env.DEMO_SCREENSHOTS){
     await mkdir(process.env.DEMO_SCREENSHOTS,{recursive:true})
     await page.setViewportSize({width:1440,height:900})
     await page.screenshot({path:process.env.DEMO_SCREENSHOTS+'/R-D11.png',animations:'disabled'})
    }
    await apply.click()
    await dialog.getByText('已匯入 2 列',{exact:true}).waitFor()
    await page.reload()
    await page.getByRole('button',{name:'編輯 新增示例員工 1',exact:true}).waitFor()
   }
   if(process.env.DEMO_TEMPLATE_DIR)await download.saveAs(process.env.DEMO_TEMPLATE_DIR+'/phase1a-template-'+role+'.xlsx')
  }
  console.log(role,'template access verified')
  await page.close()
 }
}finally{await browser.close()}
