import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const b=await chromium.launch({channel:'chrome'})
const folder=process.env.DEMO_SCREENSHOTS
if(folder)await mkdir(folder,{recursive:true})
try{
 for(const [width,height] of [[1440,900],[390,844]])for(const role of ['hr','super_admin']){
  const mobile=width===390,p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
  p.setDefaultTimeout(6000)
  const go=screen=>p.goto(process.env.DEMO_URL+'?role='+role+'#screen/'+screen)
  const shot=async id=>{
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,id)
   assert.ok(await p.locator('select:visible').evaluateAll(items=>items.every(el=>getComputedStyle(el).appearance==='none')),id)
   if(folder)await p.screenshot({path:join(folder,role+'-'+id+'.png'),animations:'disabled'})
  }
  await go('roster')
  const row=p.getByRole('button',{name:mobile?'查看詳情 示例員工':'編輯 示例員工',exact:true}).first()
  await row.waitFor()
  if(!mobile){
   const pay=p.locator('.phase1-roster-table tbody .numeric button').first()
   await pay.getByText('••••••',{exact:true}).waitFor()
   await pay.click()
   await pay.getByText('HK$ 18,600.00',{exact:true}).waitFor()
   await pay.click()
   await pay.getByText('••••••',{exact:true}).waitFor()
  }
  await shot(mobile?'R-M01':'R-D01')
  if(!mobile){
   await p.locator('.phase1-roster-table').getByText('合約到期 12 天',{exact:true}).waitFor()
   await p.getByRole('button',{name:'其他',exact:true}).click()
   const visa=p.getByRole('button',{name:'簽證到期',exact:true})
   await visa.click()
   assert.equal(await row.count(),0)
   await visa.click()
   await row.waitFor()
   await p.getByRole('button',{name:'其他',exact:true}).click()
  }
  await p.getByRole('button',{name:mobile?'篩選':'其他',exact:true}).first().click()
  await p.getByRole('heading',{name:mobile?'排序與進階篩選':'其他條件篩選',exact:true}).waitFor()
  await shot(mobile?'R-M02':'R-D02')
  await p.reload()
  await row.click()
  const drawer=p.locator('.roster-person-detail[open]')
  const tabs=drawer.locator('.roster-drawer-tabs button')
  assert.equal(await tabs.count(),7)
  for(const [index,id] of (mobile?[[0,'R-M03'],[1,'R-M04'],[5,'R-M05']]:[[0,'R-D03'],[1,'R-D04'],[2,'R-D05'],[3,'R-D06'],[4,'R-D07'],[5,'R-D08'],[6,'R-D09']])){
   await tabs.nth(index).click()
   await drawer.locator('.roster-maintenance-form,.roster-maintenance-facts').first().waitFor()
   if(index===1){
    const recorded=drawer.getByRole('region',{name:'原表紀錄薪資'})
    await recorded.getByText('•••• / 月',{exact:true}).waitFor()
    const edit=drawer.getByRole('button',{name:'編輯',exact:true})
    await drawer.getByRole('button',{name:'顯示金額',exact:true}).click()
    const reason=drawer.getByLabel('查看用途',{exact:true})
    await reason.fill('示例待遇核對')
    await drawer.locator('form').filter({has:p.getByLabel('查看用途',{exact:true})}).getByRole('button',{name:'顯示金額',exact:true}).click()
    await drawer.getByRole('button',{name:'隱藏金額',exact:true}).waitFor()
    await edit.click()
    await recorded.getByText('HK$ 18,600.00 / 月',{exact:true}).waitFor()
    assert.equal(await drawer.getByLabel('基本工資（HK$）',{exact:true}).inputValue(),'18200')
    assert.equal(await drawer.getByLabel('固定津貼（HK$）',{exact:true}).inputValue(),'0')
   }
   if(index===2){
    await drawer.getByText('示例全職班次',{exact:true}).waitFor()
    assert.ok(await drawer.getByText('DEMO-HK-001',{exact:true}).isVisible()||await drawer.locator('input').evaluateAll(items=>items.some(el=>el.value==='DEMO-HK-001')))
   }
   if(index===4)for(const day of ['2026-01-30','2026-03-01','2026-04-10'])await drawer.getByText(day,{exact:true}).waitFor()
   if(index===3){
    assert.equal(await drawer.getByLabel('銀行編號',{exact:true}).inputValue(),'004')
    const account=drawer.getByLabel('完整戶口號碼',{exact:true})
    await account.waitFor()
    assert.equal(await account.getAttribute('type'),'password')
    assert.equal(await drawer.getByRole('button',{name:'核實並保存'}).isEnabled(),false)
   }
   if(index===5){
    await drawer.getByRole('button',{name:'查看證件照'}).click()
    const reader=p.locator('dialog.protected-viewer[open]')
    await reader.getByRole('img').waitFor()
    await reader.getByRole('button',{name:'關閉預覽'}).click()
   }
   await shot(id)
   if(index===3){
    await drawer.getByLabel('分行編號',{exact:true}).fill('232')
    await drawer.getByLabel('收款銀行',{exact:true}).fill('示例銀行')
    await drawer.getByLabel('完整戶口號碼',{exact:true}).fill('DEMO-0008')
    await drawer.getByLabel('戶口持有人',{exact:true}).fill('DEMO ACCOUNT')
    await drawer.getByLabel('銀行卡／月結單證明文件',{exact:true}).setInputFiles({name:'demo.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 demo')})
    await drawer.getByLabel('變更原因（必填）',{exact:true}).fill('示例核實')
    await drawer.getByRole('button',{name:'核實並保存'}).click()
    await drawer.getByText('••••0008',{exact:true}).waitFor()
    assert.equal(await drawer.getByLabel('分行編號',{exact:true}).inputValue(),'232')
   }
  }
  await go('blacklist')
  const action=p.getByRole('button',{name:/開始核實|查看處理/}).first()
  await action.waitFor()
  await shot(mobile?'S-M01':'S-D01')
  await action.click()
  await p.getByLabel('內部處理理由').waitFor()
  await shot(mobile?'S-M02':'S-D02')
  console.log(role,width,'roster list, filters, maintenance and restriction decisions verified')
  await p.close()
 }
 const manager=await b.newPage()
 await manager.goto(process.env.DEMO_URL+'?role=store_manager#screen/roster')
 await manager.getByRole('button',{name:/查看詳情/}).first().waitFor()
 assert.deepEqual(await manager.evaluate(async()=>{
  const statuses=[]
  for(const endpoint of ['preview','command']){
   const response=await fetch('/api/method/webite_hr.payment_accounts.'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body:{employment_id:'SYNTHETIC-EMP-001'}})})
   statuses.push(response.status)
  }
  return statuses
 }),[403,403])
 await manager.close()
}finally{await b.close()}
