import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const dir=process.env.DEMO_SCREENSHOTS
if(dir)await mkdir(dir,{recursive:true})
for(const engine of [chromium,webkit]){
 const b=await engine.launch()
 try{
 for(const role of ['hr','store_manager','super_admin']){
  for(const [width,height] of [[393,852],[1440,900]]){
   const page=await b.newPage({viewport:{width,height}})
   page.setDefaultTimeout(35000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const check=async label=>{
    await page.waitForTimeout(350)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    assert.doesNotMatch(await page.locator('.sec-work').innerText(),/Resend|SMTP|電郵驗證|短訊驗證/)
    if(dir)await page.screenshot({path:dir+'/'+[engine.name(),role,width,label].join('-')+'.png'})
   }
   console.log(engine.name(),role,width)
   await page.goto(process.env.DEMO_URL+'?role='+role+'#screen/home')
   if(width<768)await page.getByRole('button',{name:'個人',exact:true}).first().click()
   await page.getByRole('button',{name:/帳[戶號]與安全/}).first().click()
   await page.waitForSelector('.sec-hero')
   await check('centre')
   const entry=name=>page.locator('main .sec-group').getByText(name,{exact:true}).click()
   if(role!=='store_manager'){
    await entry('帳戶復原管理')
    await page.locator('.sec-table>button').first().waitFor()
    await page.locator('.sec-table>button').last().click()
    await page.locator('.sec-drawer').getByText('陳家怡',{exact:true}).waitFor()
    await check('desk')
    await page.locator('main .sec-back').click()
   }else assert.equal(await page.getByText('帳戶復原管理').count(),0)
   await entry('通行密鑰')
   await page.getByRole('button',{name:'新增通行密鑰'}).click()
   await page.getByText('模擬核實本人身份').click()
   await page.locator('main .sec-primary').click()
   await page.getByText('已建立通行密鑰',{exact:true}).first().waitFor()
   await check('key')
   assert.deepEqual(errors,[])
   await page.close()
  }
 }
 }finally{await b.close()}
}
