import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  for(const [index,role] of ['hr','store_manager','super_admin'].entries()){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
   page.setDefaultTimeout(8000)
   await page.goto(process.env.DEMO_URL+'?role='+role+'#screen/home')
   const home=page.locator(role==='super_admin'?'.management-home':'.v1-home')
   if(role==='super_admin'){
    await home.getByText('服務可用',{exact:true}).waitFor()
    const counts=await home.locator('.admin-overview dd').allTextContents()
    assert.deepEqual(counts.map(t=>t.trim()),['7 個','1 宗','服務可用'])
   }else if(role==='hr'){
    assert.equal(await home.getByRole('button',{name:'刷新',exact:true}).count(),0)
    await home.locator('.hr-pay-summary>strong').getByText(/HK\$/).waitFor()
    assert.equal(await home.locator('.hr-pay-summary dt:visible').count(),width===390?3:4)
    if(width===1440){
     assert.ok(await home.locator('.hr-store-list>button').count()>0)
     assert.equal(await home.locator('.hr-review-progress progress').getAttribute('max'),String(await home.locator('.hr-store-list>button').count()))
    }
   }else{
    await home.getByRole('group',{name:'人力成本週期'}).waitFor()
    await home.locator('.daily-bars button:enabled').first().waitFor()
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   if(process.env.DEMO_SCREENSHOTS){
    await mkdir(process.env.DEMO_SCREENSHOTS,{recursive:true})
    await page.screenshot({path:join(process.env.DEMO_SCREENSHOTS,'H-'+(width===390?'M':'D')+'0'+(index+1)+'.png'),animations:'disabled'})
   }
   if(role==='store_manager'){
    await home.getByRole('button',{name:'過往月份'}).click()
    await home.getByRole('button',{name:'每日',exact:true}).click()
    await home.locator('.daily-bars button:enabled').first().click()
    await page.locator('.home-cost-people:visible li').filter({hasText:'示例員工'}).first().waitFor()
   }
   if(role==='super_admin'){
    await home.getByRole('button',{name:/開通審核/}).click()
    await page.getByRole('button',{name:/AR-AAAAAAAA/}).click()
    await page.getByRole('dialog').getByRole('button',{name:'核准並開通',exact:true}).waitFor()
   }
   await page.close()
   console.log(role,width,'homepage passed')
  }
 }
}finally{await browser.close()}
