import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'

const {chromium,webkit}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const base=new URL(process.env.DEMO_URL)
const evidence=process.env.DEMO_SCREENSHOTS
if(evidence)await mkdir(evidence,{recursive:true})

for(const [width,height,engine,options] of [
 [1440,900,chromium,{channel:'chrome'}],
 [390,844,webkit,{}],
]){
 const mobile=width===390
 const browser=await engine.launch(options)
 try{
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'zh-HK'})
  page.setDefaultTimeout(12000)
  const failures=[]
  page.on('pageerror',error=>failures.push(error.message))
  const address=new URL(base)
  address.searchParams.set('role','hr')
  address.searchParams.set('view','payslips')
  address.hash='screen/payslips'
  await page.goto(address.href)
  const list=page.getByRole('region',{name:'電子糧單',exact:true}).locator('.export-list')
  await list.getByRole('button',{name:'重試此筆',exact:true}).click()
  const failure=page.getByRole('dialog',{name:'示例同事 003 · 發送異常',exact:true})
  await failure.getByRole('button',{name:'查原任務',exact:true}).click()
  await failure.getByText('已核對原任務，仍未送達。',{exact:true}).waitFor()
  await failure.getByRole('button',{name:'補錄釘釘 UserId',exact:true}).click()
  const binding=failure.getByRole('region',{name:'補錄釘釘 UserId',exact:true})
  const recipient=binding.getByLabel('香港釘釘 UserId',{exact:true})
  const retry=failure.getByRole('button',{name:'重試此筆',exact:true})
  assert.equal(await retry.isDisabled(),true)
  await recipient.fill('DEMO-MISMATCH')
  await binding.getByLabel('核實依據',{exact:true}).fill('合成通訊錄來源')
  await binding.getByLabel('變更原因（必填）',{exact:true}).fill('核對合成員工本人帳號')
  const save=binding.getByRole('button',{name:'保存修改',exact:true})
  await save.click()
  await binding.getByRole('alert').waitFor()
  assert.equal(await failure.getByText('通訊錄已匹配',{exact:true}).count(),0)
  await recipient.fill('DEMO-DINGTALK-003')
  await save.click()
  await failure.getByText('綁定已核實',{exact:true}).waitFor()
  if(!mobile){
   const match=failure.getByRole('button',{name:'編輯釘釘 UserId',exact:true})
   await match.getByText('DEMO-DINGTALK-003',{exact:true}).waitFor()
   await match.getByText('通訊錄已匹配',{exact:true}).waitFor()
   assert.equal(await failure.getByRole('button',{name:'預覽 PDF',exact:true}).count(),0)
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  if(evidence)await page.screenshot({path:join(evidence,width+'-verified-binding.png'),animations:'disabled',scale:'css'})
  await retry.click()
  const preview=page.getByRole('dialog',{name:'確認發送釘釘糧單',exact:true})
  if(mobile)await preview.getByRole('button',{name:'收件人明細',exact:true}).click()
  await preview.getByText('釘釘 · DEMO-DINGTALK-003',{exact:true}).waitFor()
  await preview.getByRole('button',{name:'取消',exact:true}).click()
  await preview.waitFor({state:'hidden'})
  assert.deepEqual(failures,[])
  console.log(width,'verified synthetic binding, recipient preview and cancellation')
 }finally{await browser.close()}
}
