import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const url=new URL(process.env.DEMO_URL)
url.searchParams.set('role','hr')
for(const [engine,width,height] of [[chromium,1440,900],[webkit,390,844]]){
 const browser=await engine.launch()
 try{
  const review=async()=>{
   const page=await browser.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
   await page.goto(url.href)
   await page.getByText(width===390?'薪酬':'薪酬付款',{exact:true}).filter({visible:true}).first().click()
   await page.locator('[data-payroll-store]:visible').first().click()
   return page
  }
  const source=await review()
  const coefficient=source.locator('.coef-input:visible').first()
  await coefficient.fill('1.20')
  await source.getByText('儲存',{exact:true}).filter({visible:true}).first().click()
  await source.getByText('HK$27,540.00').filter({visible:true}).first().waitFor()
  const [file]=await Promise.all([source.waitForEvent('download'),source.locator('[aria-label="匯出績效表"]:visible').first().click()])
  const target=await review()
  await target.locator('[aria-label="匯入績效表"]:visible').first().click()
  await target.locator('input[type=file][accept=".xlsx"]').first().setInputFiles({name:'performance.xlsx',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',buffer:await readFile(await file.path())})
  for(const label of ['下一步','下一步','確認'])await target.getByRole('button',{name:label,exact:true}).filter({visible:true}).last().click()
  const receipt=target.locator('.perf .done:visible')
  await receipt.waitFor()
  assert.match(await receipt.locator("..").innerText(),/1\.00 → 1\.20/)
  assert.match(await receipt.locator("..").innerText(),/27,540\.00/)
  console.log(width,'performance workbook round trip passed')
 }finally{await browser.close()}
}
