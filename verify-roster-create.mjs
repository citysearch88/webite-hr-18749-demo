import {chooseDate} from './verify-picker.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome'})
const origin=process.env.DEMO_URL
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAAA00lEQVR4nO3SsREAIBDDMGD/nZ8JwAtIbTpf9sws3s5nQ6DmQUGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAgUBAoCBYGCQEGgIFAQKAi0/i76mgO98YZ0MgAAAABJRU5ErkJggg==','base64')
try{
 for(const [width,height,role] of [[1440,900,'hr'],[390,844,'super_admin']]){
  const page=await browser.newPage({viewport:{width,height}})
  page.setDefaultTimeout(6000)
  await page.goto(origin+'?role='+role+'#screen/roster')
  await page.getByRole('button',{name:'新增人員'}).click()
  const form=page.getByRole('dialog',{name:'新增人員'})
  for(const name of ['身份證','銀行卡','合約']){
   await form.getByLabel(name==='身份證'?'拍照或上傳身份證識別':'上傳'+name,{exact:true}).setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:png})
   const status=form.locator('label.uploaded').filter({hasText:name})
   await status.waitFor()
   assert.deepEqual(await status.evaluate(e=>[getComputedStyle(e).backgroundColor,getComputedStyle(e).color]),['rgb(234, 245, 238)','rgb(35, 107, 67)'])
  }
  assert.equal(await form.getByLabel(/中文姓名/).inputValue(),'新增示例員工 1')
  assert.equal(await form.getByLabel(/出糧帳戶/).inputValue(),'DEMO-BANK-1')
  await form.getByLabel('員工工號').fill('DEMO-NEW-1')
  await form.getByLabel('性別').selectOption({index:1})
  for(const name of ['僱主公司','所屬門店／部門','職位','聘用類別'])await form.getByLabel(name).selectOption({index:1})
  await chooseDate(form.getByRole('button',{name:'入職日期',exact:true}),'2026-01-01')
  await form.locator('.task-surface-body').evaluate(el=>{document.activeElement.blur();el.scrollTop=0})
  if(width===390){
   await form.getByRole('button',{name:'取消',exact:true}).click()
   await page.getByRole('button',{name:'繼續填寫'}).click()
   assert.equal(await form.getByLabel('員工工號').inputValue(),'DEMO-NEW-1')
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
   await form.getByText('拍照識別',{exact:true}).waitFor()
  }
  if(process.env.DEMO_SCREENSHOTS){
   await mkdir(process.env.DEMO_SCREENSHOTS,{recursive:true})
   await page.screenshot({path:join(process.env.DEMO_SCREENSHOTS,width===390?'R-M07.png':'R-D12.png'),animations:'disabled'})
  }
  await form.getByRole('button',{name:width===390?'建立':'建立人員',exact:true}).click()
  await form.waitFor({state:'hidden'})
  await page.reload()
  await page.getByRole('button',{name:width===390?'查看詳情 新增示例員工 1':'編輯 新增示例員工 1'}).click()
  await page.getByRole('button',{name:/僱傭合約/}).first().waitFor()
  assert.equal(await page.evaluate(()=>Object.values(sessionStorage).some(v=>v.includes('iVBORw0KGgoAAAANSUhEUg')||v.includes('fixture.png'))),false)
  console.log(width,role,'registration, synthetic OCR, badges, persisted roster detail and attachment isolation passed')
  await page.close()
 }
}finally{await browser.close()}
