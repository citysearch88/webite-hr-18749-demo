import assert from 'node:assert/strict'
import {randomBytes,randomInt} from 'node:crypto'
const {DEMO_SCREENSHOTS:D,PLAYWRIGHT_MODULE:PW='playwright',DEMO_URL}=process.env
const {chromium,webkit}=await import(PW)
for(const width of [390,1440]){
 const b=width===390?await webkit.launch():await chromium.launch({channel:'chrome'})
 const page=await b.newPage({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390})
 const shot=async tag=>{if(!D)return;await page.waitForTimeout(380);await page.screenshot({path:D+'/daily-admin-'+width+'-'+tag+'.png'})}
 const button=(name,scope=page)=>scope.getByRole('button',{name,exact:true}).first()
 page.setDefaultTimeout(17000)
 page.on('requestfailed',r=>console.log('failed',r.url().split('/').pop().slice(0,50),r.failure().errorText))
 page.on('pageerror',e=>console.log('js error',e.message.slice(0,100)))
 try{
 await page.route('**/api/method/**',route=>route.abort())
 await page.goto((DEMO_URL||'http://127.0.0.1:18774/webite-hr-18749-demo/')+'?role=super_admin#screen/profile')
 assert.equal(await page.locator('html').getAttribute('data-webite-demo'),'18749')
 await button('帳戶與角色').click()
 const modes=page.getByRole('group',{name:'帳戶與角色',exact:true})
 await button('員工帳戶',modes).click()
 await page.locator('.ordinary-person').first().waitFor()
 assert(!/合成驗收站|預建待核帳號|預建帳戶|\+999/.test(await page.locator('body').innerText()))
 await shot('ordinary')
 await button('管理安全',modes).click()
 await button('任命主管理員').click()
 const dlg=page.getByRole('dialog').last()
 await dlg.waitFor()
 assert.equal(await dlg.locator("input[type=password],input[autocomplete=one-time-code]").count(),0)
 assert(!/登入名稱|啟用碼|合成資料|本次核實原因/.test(await dlg.innerText()))
 await dlg.getByRole('button',{name:/選擇員工|請選擇已開通/}).first().click()
 await page.locator('.picker-opt').filter({hasText:'DEMO002'}).first().click()
 await shot('grant')
 async function confirm(){
 await button('核對本次影響',dlg).click()
 await dlg.locator('input[type=password]').waitFor()
 assert(!/合成資料|@daily|@account|demo-store_manager/.test(await dlg.innerText()))
 await dlg.locator('input[type=password]').fill(randomBytes(20).toString('hex'))
 await dlg.locator('input[autocomplete=one-time-code]').fill(String(randomInt(100000,1000000)))
 await button('核身並發布安全變更',dlg).click()
 }
 await confirm()
 await dlg.getByText(/主管理員權限已生效/).waitFor()
 assert(!/啟用碼/.test(await dlg.innerText()))
 await button('返回安全狀態',dlg).click()
 const row=page.locator('tr').filter({hasText:'示例店長'}).last()
 await row.waitFor()
 await shot('active')
 await row.getByRole('button',{name:/撤銷/}).click()
 await confirm()
 await dlg.getByText(/主管理資格已撤銷/).waitFor()
 await button('返回安全狀態',dlg).click()
 assert((await page.locator('.security-list').innerText()).includes('已撤銷'))
 assert(!/操作未完成/.test(await page.locator('body').innerText()))
 console.log(width,'passed')
 }catch(e){console.log(width,e.message.slice(-520),(await page.locator('body').innerText()).slice(-350));await shot('error');process.exitCode=1}
 finally{await b.close()}
}
