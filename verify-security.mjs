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
    await page.locator('.sec-facts').getByText('未設定',{exact:true}).waitFor()
    if(width===1440){
     await page.locator('.sec-table>button').first().click()
     await page.locator('.sec-facts').getByText('已設定',{exact:true}).waitFor()
     await page.locator('.sec-table>button').last().click()
     await page.locator('.sec-facts').getByText('未設定',{exact:true}).waitFor()
    }
    await page.locator('.sec-drawer').getByText('申請編號 REC-DEMO00000002',{exact:true}).waitFor()
    await check('desk')
    await page.getByText('開始獨立身份核實',{exact:true}).click()
    await page.getByPlaceholder('輸入紀錄，切勿填寫密碼').fill('示例當面核實')
    await page.getByText('確認核實紀錄',{exact:true}).click()
    await page.getByRole('button',{name:'登出全部裝置',exact:true}).click()
    await page.getByRole('button',{name:'檢視影響並確認'}).click()
    await page.locator('main h1').filter({hasText:'操作影響確認'}).waitFor()
    await check('impact')
    await page.getByRole('button',{name:'取消',exact:true}).click()
    await page.getByText('批准並發放重設碼',{exact:true}).click()
    await page.getByText('權限影響',{exact:true}).waitFor()
    await page.getByText('核實身份並發放',{exact:true}).click()
    await page.getByText('模擬核實本人身份',{exact:true}).click()
    await page.locator('.sec-pin').waitFor()
    await page.getByText('立即撤銷',{exact:true}).click()
    await page.getByText('確認撤銷重設碼',{exact:true}).click()
    await page.getByText('批准並發放重設碼',{exact:true}).waitFor()
    await page.locator('main .sec-back').click()
   }else assert.equal(await page.getByText('帳戶復原管理').count(),0)
   if(role==='super_admin'){
    await entry('系統安全策略')
    await page.locator('.sec-policy .sec-list button').first().waitFor()
    assert.equal(await page.locator('.sec-policy .sec-list button').count(),11)
    await check('policy')
    await page.locator('.sec-policy .sec-list').getByText('通行密鑰策略',{exact:true}).click()
    await page.locator('.sec-drawer').getByRole('switch').first().waitFor()
    await check('policy-key')
    await page.locator('.sec-drawer').getByRole('switch').first().click()
    await page.getByRole('button',{name:/檢視 1 項修改/}).click()
    await page.getByText('確認修改安全策略',{exact:true}).waitFor()
    await check('policy-confirm')
    await page.getByRole('button',{name:'取消',exact:true}).click()
    await page.locator('main .sec-back').click()
    await entry('公司緊急復原')
    await page.getByRole('button',{name:/開始無害演練/}).click()
    await check('drill')
    await page.getByText('核實身份並執行演練',{exact:true}).click()
    await page.getByText('模擬核實本人身份').click()
    await page.getByText('公司受控復原演練通過').waitFor()
    await check('drill-ok')
    await page.locator('main .sec-back').click()
   }
   await entry('通行密鑰')
   await page.getByRole('button',{name:'新增通行密鑰'}).click()
   await page.getByRole('button',{name:/使用目前裝置建立/}).click()
   await page.getByText('模擬核實本人身份').click()
   await page.locator('main .sec-primary').click()
   await page.getByText('通行密鑰已建立',{exact:true}).first().waitFor()
   await check('key')
   const click=name=>page.locator('main').getByRole('button',{name,exact:true}).click()
   await click('返回通行密鑰列表')
   await page.locator('main .sec-back').click()
   await click('繼續安全設定')
   if(role==='store_manager')await click('完成安全設定')
   else{
    await click(role==='hr'?'核對HR安全設定':'核對最高管理員安全設定')
    await click('完成必要設定')
    await click('我已妥善保存，繼續')
    if(role==='super_admin'){
     await click('確認公司復原安排')
     await click('確認復原安排')
    }
    await click('確認並完成升級')
   }
   await page.getByText('帳戶安全設定已完成',{exact:true}).waitFor()
   await click('檢視帳戶與安全')
   await page.locator('.sec-overview').waitFor()
   assert.equal(await page.getByText('繼續安全設定',{exact:true}).count(),0)
   assert.deepEqual(errors,[])
   await page.close()
  }
 }
 }finally{await b.close()}
}
