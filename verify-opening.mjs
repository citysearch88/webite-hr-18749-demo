import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base=process.env.DEMO_URL || 'http://127.0.0.1:18774/webite-hr-18749-demo/'
const captures=process.env.DEMO_SCREENSHOTS
if(captures) await mkdir(captures,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try {
 for(const [width,height] of [[1440,900],[390,844]]){
  for(const role of ['store_manager','super_admin']){
   const page=await browser.newPage({viewport:{width,height}})
   await page.goto(base+'?role='+role+'#screen/home')
   await page.locator('#app h1:visible').first().waitFor()
   const rights=await page.evaluate(async()=>{
    const call=method=>fetch('/api/method/webite_hr.'+method)
    const context=(await (await call('people.context')).json()).message
    return [context.account_opening_review,(await call('account_opening.cases')).status]
   })
   assert.deepEqual(rights,role==='super_admin'?[true,200]:[false,403])
   await page.close()
  }
  for(const action of ['approve','reject','issue']){
   const page=await browser.newPage({viewport:{width,height}})
   page.setDefaultTimeout(14000)
   if(action==='issue')await page.clock.install()
   await page.goto(base+'?role=hr#screen/home/account-requests')
   const row=page.getByRole('button',{name:/AR-AAAAAAAA/})
   await row.getByText('花名冊已配對').waitFor()
   const shot=async name=>{if(captures){await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))));await page.screenshot({path:join(captures,name+'.png')})}}
   if(action==='issue'){
    // 已登入超過五分鐘，仍可直接發放開通碼。
    await page.clock.fastForward(10*60*1000)
    await page.getByRole('button',{name:'發放開通碼',exact:true}).click()
    const modal=page.getByRole('dialog')
    await modal.getByLabel('在職員工').fill('DEMO001')
    await modal.getByRole('button',{name:'搜尋',exact:true}).click()
    await modal.getByRole('button',{name:/示例員工.*DEMO001/}).click()
    await modal.getByLabel('發放說明').fill('示例核對')
    await modal.getByRole('button',{name:width===390?'產生開通碼':'發放開通碼',exact:true}).click()
    const input=modal.getByLabel('一次性開通碼',{exact:true})
    const displayed=await input.inputValue()
    assert.match(displayed,/^\d{3} \d{3}$/)
    const issued=displayed.replace(' ','')
    await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(base).origin})
    await modal.getByRole('button',{name:'複製開通碼'}).click()
    await modal.getByRole('button',{name:'已複製'}).waitFor()
    assert.equal(await modal.getByRole('button',{name:'已複製'}).evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(181, 31, 66)')
    assert.equal(await input.evaluate(el=>getComputedStyle(el).fontSize),'34px')
    if(width===1440){
     assert.equal((await modal.boundingBox()).width,620)
     await shot('S-D09')
    }
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),issued)
    await modal.getByRole('button',{name:'複製開通碼'}).waitFor({timeout:4000})
    await modal.getByRole('button',{name:'完成',exact:true}).click()
    if(width===390)await page.getByRole('button',{name:'待開通',exact:true}).click()
    await row.getByText('待設定密碼',{exact:true}).waitFor()
    async function redeem(code,employee_no='DEMO001'){
     return page.evaluate(async body=>(await fetch('/api/method/webite_hr.account_recovery.redeem_code',{
      method:'POST',body:JSON.stringify({body})})).status,{code,employee_no,company:'SYNTHETIC-BE02-A'})
    }
    assert.equal(await redeem(issued,'unmatched'),403)
    assert.equal(await redeem(issued),200)
    assert.equal(await redeem(issued),403)
    await page.goto(base+'?role=hr#screen/home/account-history')
    if(width===390)await page.getByRole('button',{name:'已完成',exact:true}).click()
    await row.click()
    await page.getByRole('button',{name:'重設密碼',exact:true}).click()
    const reset=page.getByRole('dialog',{name:'發放重設碼'})
    await reset.getByLabel('發放說明').fill('示例重設')
    await reset.getByRole('button',{name:width===390?'產生重設碼':'發放重設碼',exact:true}).click()
    const displayedReset=await reset.getByLabel('一次性重設碼').inputValue()
    assert.match(displayedReset,/^\d{3} \d{3}$/)
    const resetCode=displayedReset.replace(' ','')
    assert.equal(await redeem(resetCode),200)
    assert.equal(await redeem(resetCode),403)
   }else{
    if(action==='approve')await shot(width===390?'S-M06':'S-D07')
    await row.click()
    const drawer=page.getByRole('dialog',{name:'核對帳戶開通'})
    if(width===390){
     const role=drawer.getByRole('group',{name:'業務角色組'})
     await role.getByRole('button',{name:'HR',exact:true}).click()
     assert.equal(await role.getByRole('button',{name:'HR',exact:true}).getAttribute('aria-pressed'),'true')
     if(action==='approve')await shot('G8-02')
    }else{
     await drawer.getByRole('button',{name:'業務角色組'}).click()
     await page.locator('.picker-opt').filter({hasText:'人力資源'}).click()
    }
    const stores=drawer.getByRole('button',{name:'授權門店',exact:true})
    await stores.click()
    await drawer.getByRole('checkbox',{name:/全選/}).check()
    await page.keyboard.press('Escape')
    assert.equal(await drawer.locator('.store-chip').count(),2)
    await drawer.getByLabel('開通說明').fill('示例核對')
    assert(await drawer.evaluate(el=>el.matches(':modal')))
    if(width===1440&&action==='approve'){
     assert.equal((await drawer.boundingBox()).width,540)
     await shot('S-D08')
    }
    if(action==='approve')await drawer.getByRole('button',{name:'核准並開通'}).click()
    else{
     await drawer.getByRole('button',{name:'退回申請'}).click()
     await page.getByRole('dialog',{name:'退回帳戶申請？'}).getByRole('button',{name:'退回申請'}).click()
    }
    await row.waitFor({state:'hidden'})
    await page.reload()
    const state=await page.evaluate(async()=>(await (await fetch('/api/method/webite_hr.account_opening.cases')).json()).message.applications[0].state)
    assert.equal(state,action==='approve'?'opened':'closed')
   }
   console.log(width,action,'passed')
   await page.close()
  }
 }
} finally {await browser.close()}
