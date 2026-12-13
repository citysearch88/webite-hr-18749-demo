import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  page.setDefaultTimeout(14000)
  const visit=(role,screen)=>page.goto(process.env.DEMO_URL+'?role='+role+'#screen/'+screen)
  const shot=async id=>{if(process.env.DEMO_SCREENSHOTS){await mkdir(process.env.DEMO_SCREENSHOTS,{recursive:true});await page.screenshot({path:join(process.env.DEMO_SCREENSHOTS,id+'.png'),animations:'disabled'})}}
  await page.clock.install()
  const managerItem=async(direct=false)=>{
   await visit('store_manager','roster')
   if(width===390){
    await page.locator('.m-group button.m-row').filter({hasText:'示例員工'}).first().click()
    const pay=page.locator('.m-pay')
    await pay.getByText(/••••/).waitFor()
    await pay.click()
    await pay.getByText(/18,200/).waitFor()
    await pay.click()
    await page.getByText('僱傭合約',{exact:true}).click()
    const item=page.locator('.access-items article').filter({hasText:'僱傭合約'})
    if(direct)await item.getByRole('button',{name:'申請查看'}).click()
    return item
   }
   const row=page.getByRole('button',{name:'查看詳情 示例員工',exact:true}).first()
   await row.waitFor()
   if(direct)await shot(width===390?'R-M08':'R-D13')
   await row.click()
   for(const name of ['當前任職','有效待遇','保密資料'])await page.getByRole('heading',{name,exact:true}).waitFor()
   assert.equal(await page.locator('.employee-profile-anchors').isVisible(),width===1440)
   const pay=page.locator('.employee-profile-sections section').filter({has:page.getByRole('heading',{name:'有效待遇'})})
   await pay.getByText('••••••',{exact:true}).first().waitFor()
   if(direct)await shot(width===390?'R-M09':'R-D14')
   await pay.getByRole('button',{name:'顯示金額'}).click()
   assert.equal(await pay.getByText('••••••',{exact:true}).count(),0)
   await pay.getByRole('button',{name:'隱藏金額'}).click()
   await page.getByRole('button',{name:direct?/^僱傭合約.*申請查看/:/證件／銀行／住址/}).click()
   return page.locator('.access-items article').filter({hasText:'僱傭合約'})
  }
  let item=await managerItem(true)
  const form=page.getByRole('dialog',{name:'申請查看僱傭合約'})
  if(width===390){
   await form.getByRole('textbox').fill('尺寸切換')
   await page.setViewportSize({width:430,height:900})
   assert.equal(await form.getByRole('textbox').inputValue(),'尺寸切換')
   await form.getByRole('textbox').fill('')
   await form.getByRole('button',{name:'取消',exact:true}).click()
   await page.setViewportSize({width:390,height:844})
   await item.getByRole('button',{name:'申請查看'}).click()
  }
  assert.ok(await form.getByRole('button',{name:'送交 HR 審核'}).isDisabled())
  if(width===1440){
   const choices=form.getByRole('group',{name:'保密資料'})
   await choices.getByRole('button',{name:/身份證資料/}).click()
   await page.getByRole('dialog',{name:'申請查看身份證資料'}).getByRole('button',{name:/僱傭合約/}).click()
  }
  await form.getByRole('textbox').fill('核對示例員工合約')
  await shot(width===1440?'S-D05':'S-M04')
  await form.getByRole('button',{name:'送交 HR 審核'}).click()
  await item.getByText('待 HR 審核').waitFor()
  assert.equal(await item.getByRole('button',{name:'限時查看'}).count(),0)
  await visit('hr','access-reviews')
  const card=page.locator('.access-record').filter({hasText:'核對示例員工合約'})
  await card.getByLabel('審核／撤銷原因').fill('核實用途')
  await card.getByRole('button',{name:'批准查看'}).click()
  await card.waitFor({state:'hidden'})
  item=await managerItem()
  await item.getByRole('button',{name:'限時查看'}).click()
  const viewer=page.locator('dialog.protected-viewer[open]')
  await viewer.waitFor()
  assert.match(await viewer.innerText(),/示例店長 · M001/)
  assert.equal(await viewer.locator('a[download],button[download]').count(),0)
  assert.ok(await viewer.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0))
  await shot(width===1440?'S-D06':'S-M05')
  await viewer.getByRole('button',{name:'下一頁'}).click()
  await viewer.getByText('第 2 / 2 頁').waitFor()
  await page.emulateMedia({media:'print'})
  assert.ok(await viewer.isHidden())
  await page.emulateMedia({media:'screen'})
  await page.clock.fastForward(300100)
  await viewer.waitFor({state:'detached'})
  for(const role of ['hr','super_admin']){
   await visit(role,'roster')
   await page.getByRole('button',{name:width===390?'查看詳情 示例員工':'編輯 示例員工',exact:true}).first().click()
   await page.getByRole('button',{name:'僱傭合約',exact:true}).click()
   await viewer.waitFor()
   assert.match(await viewer.innerText(),role==='hr'?/示例人事 · H001/:/示例管理員 · A001/)
   const marked=await viewer.locator('.viewer-watermarks').innerText()
   await viewer.getByRole('button',{name:'下一頁'}).click()
   await viewer.getByText('第 2 / 2 頁').waitFor()
   assert.ok(marked)
   await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))})
   await viewer.waitFor({state:'detached'})
  }
  await page.close();console.log(width,'contract request, approval, page turn, expiry, print and both direct readers passed')
 }
}finally{await browser.close()}
