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
   const home=page.locator(role==='super_admin'?(width===390?'body':'.admin-workspace'):'.v1-home')
   if(role==='super_admin'){
    if(width===390){
     await home.getByText('服務可用',{exact:true}).waitFor()
     await home.getByRole('button',{name:/帳號開通審核.*1 宗/}).waitFor()
    }else{
     await home.locator('.admin-home-table').getByText('DEMO001').waitFor()
     assert.deepEqual(await home.locator('.admin-metrics b').allTextContents(),['1','2','2','3'])
    }
   }else if(role==='hr'){
    assert.equal(await home.getByRole('button',{name:'刷新',exact:true}).count(),0)
    await home.locator('.hr-pay-summary strong').getByText(/HK\$/).waitFor()
    assert.equal(await home.locator(width===390?'.hr-pay-summary dt:visible':'.hr-metrics>button:visible').count(),width===390?3:4)
    if(width===1440){
     assert.ok(await home.locator('.hr-store-list>button').count()>0)
     assert.equal(await home.locator('.hr-review-progress progress').getAttribute('max'),String(await home.locator('.hr-store-list>button').count()))
    }
   }else{
    const cost=page.locator('.home-red-card')
    await cost.locator('.hrc-amt').getByText(/HK\$/).waitFor()
    const tasks=page.getByText('待辦事項',{exact:true})
    assert.equal(await tasks.count(),1)
    assert.ok((await cost.boundingBox()).y<(await tasks.boundingBox()).y)
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   if(process.env.DEMO_SCREENSHOTS){
    await mkdir(process.env.DEMO_SCREENSHOTS,{recursive:true})
    await page.screenshot({path:join(process.env.DEMO_SCREENSHOTS,'H-'+(width===390?'M':'D')+'0'+(index+1)+'.png'),animations:'disabled'})
   }
   if(role==='store_manager'){
    await page.locator('.home-red-card').click()
    await page.waitForURL('**#screen/costs')
    await page.locator('body').getByText(/僱主 MPF/).first().waitFor()
   }
   if(role==='super_admin'){
    await home.getByRole('button',{name:/前往開通審核|帳號開通審核/}).click()
    await page.getByRole('button',{name:/AR-AAAAAAAA/}).click()
    await page.getByRole('dialog').getByRole('button',{name:'核准並開通',exact:true}).waitFor()
   }
   await page.close()
   console.log(role,width,'homepage passed')
  }
 }
}finally{await browser.close()}
