import assert from 'node:assert/strict'
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=process.env.DEMO_URL||'http://127.0.0.1:18774/webite-hr-18749-demo/'
for(const [engine,width] of [[chromium,1440],[webkit,390]]){
 const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{})
 try{
  const p=await browser.newPage({viewport:{width,height:900},isMobile:width===390})
  p.setDefaultTimeout(15000)
  const errors=[]
  p.on('pageerror',error=>errors.push(error.message))
  p.on('console',event=>{if(event.type()==='error')errors.push(event.text())})
  const button=name=>p.getByRole('button',{name}).first()
  await p.goto(base+'?role=super_admin#screen/profile')
  await button(/帳戶.*角色/).click()
  await button('用戶管理').click()
  const row=p.locator(width===390?'.member-item':'.admin-row').filter({hasText:'示例店長'})
  await row.getByRole('button',{name:/管理/}).click()
  await p.locator('.admin-store-list input:not(:checked)').first().check()
  await p.locator('textarea:visible').fill('測試多店管理')
  async function publish(kind){
   await button(width===390&&kind==='group'?'儲存權限':'預覽變更').click()
   const confirm=button('確認發布權限')
   await confirm.waitFor()
   assert.equal(await p.locator('dialog input[type=password],dialog input[autocomplete=one-time-code]').count(),0)
   await confirm.scrollIntoViewIfNeeded()
   if(process.env.DEMO_SCREENSHOTS)await p.screenshot({path:process.env.DEMO_SCREENSHOTS+'/permissions-'+width+'-'+kind+'.png'})
   await confirm.click()
   await p.locator('dialog[open]').waitFor({state:'hidden'})
  }
  await publish('stores')
  await row.getByText(/示例一店/).first().waitFor();await row.getByText(/示例二店/).first().waitFor()
  await button('權限組').click()
  if(width===390){
   const feature=p.locator('.mp-panel input:enabled').first()
   const section=feature.locator('xpath=ancestor::section[1]').locator('button').first()
   if(await section.getAttribute('aria-expanded')==='false')await section.click()
   await feature.click()
   await p.locator('.mp-save input').fill('核對預覽')
  }else{
   await p.locator('.admin-features input:not(:disabled)').first().click()
   await p.locator('.admin-reason input').fill('核對預覽')
  }
  await publish('group')
  await button('組內成員').click()
  await row.waitFor()
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  await p.goto(base+'?role=store_manager#screen/roster')
  const employee=p.getByText('示例員工',{exact:true}).filter({visible:true}).first()
  await employee.waitFor()
  if(width===390){
   await employee.click()
   const phone=p.locator('button.m-row.m-group').filter({hasText:/致電|顯示/}).first()
   await phone.waitFor()
   if((await phone.innerText()).includes('顯示'))await phone.click()
   assert.match(await phone.innerText(),/0000 4567/)
   await p.locator('.m-pay').click()
   await p.locator('.m-pay').getByText(/18,200/).waitFor()
  }else{
   await p.locator('tr').filter({hasText:'DEMO001'}).getByText('查看詳情').click()
   await p.locator('.profile-manager a[href^="tel:"]').filter({hasText:'0000 4567'}).first().waitFor()
   const pay=button('顯示金額')
   if(!await pay.isVisible())await p.getByText('待遇',{exact:true}).filter({visible:true}).first().click()
   await pay.click()
   await p.locator('.profile-manager').getByText(/18,200/).first().waitFor()
  }
  assert.equal(await p.getByText('demo@example.invalid',{exact:true}).filter({visible:true}).count(),0)
  await p.goto(base+'?role=store_manager&view=costs#screen/costs')
  await p.locator('.app-shell[data-page=costs]').waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS',width,'store and group publish, phone, salary, costs')
 }finally{await browser.close()}
}
