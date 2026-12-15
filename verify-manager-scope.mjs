import assert from 'node:assert/strict'
const {webkit,chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.DEMO_URL||'https://citysearch88.github.io/webite-hr-18749-demo/'
for(const [width,height] of [[390,844],[1440,900]]){
 const browser=width===390?await webkit.launch():await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width,height},isMobile:width===390,hasTouch:width===390})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'?role=store_manager&view=home#screen/home')
  const home=page.locator('.ops-shell:visible')
  const value=home.locator('.hrc-amt')
  await value.filter({hasText:/\d/}).waitFor()
  const first=await value.innerText()
  const org=await page.evaluate(async()=> (await (await fetch('/api/method/webite_hr.organization_management.overview')).json()).message)
  assert.equal(org.people,6)
  assert.ok(org.nodes.every(node=>node.label!=='辦公室'))
  await home.getByRole('button',{name:'切換門店'}).click()
  const sheet=page.getByRole('dialog',{name:'選擇門店'})
  assert.equal(await sheet.locator('.picker-opt').count(),2)
  await sheet.getByRole('textbox').fill('二店')
  assert.equal(await sheet.locator('.picker-opt').count(),1)
  await sheet.locator('.picker-opt').click()
  await home.locator('.m-brand').getByText(/二店/).waitFor()
  await value.filter({hasText:/\d/}).waitFor()
  const second=await value.innerText()
  assert.notEqual(first,second)
  await home.locator('.home-red-card').click()
  await home.locator('.head-actions').getByText(/二店/).waitFor()
  await home.locator('.hc-amt').filter({hasText:second}).waitFor()
  assert.equal(await page.locator('select').count(),0)
  assert.equal(await page.getByText('財務月結').count(),0)
  await page.waitForFunction(()=>!document.getAnimations().some(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity))
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  assert.deepEqual(errors,[])
  console.log(width,'PASS unique stores, search, cost scope, daily totals, finance isolation')
 }finally{await browser.close()}
}
