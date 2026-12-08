const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const site=process.env.DEMO_URL,output=process.env.DEMO_SCREENSHOTS
if(!site||!output)throw Error('DEMO_URL and DEMO_SCREENSHOTS are required')
await mkdir(output,{recursive:true})
const browser=await chromium.launch({channel:'chrome'}),results=[],failures=[]
try{
 for(const [width,height] of [[1440,900],[390,844]]){
  const mobile=width===390, device=mobile?'M':'D'
  const page=await browser.newPage({viewport:{width,height}})
  page.setDefaultTimeout(5500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  const button=name=>page.getByRole('button',{name,exact:typeof name==='string'}).filter({visible:true}).first()
  const goto=async(role,route)=>{
    await page.goto(site+'?role='+role+'#screen/'+route);await page.reload();await page.waitForLoadState('networkidle')
  }
  async function shot(id,selector){
    await selector.waitFor();await page.evaluate(()=>document.fonts.ready)
    const style=await page.evaluate(()=>{
      const shown=e=>e.getClientRects().length>0
      return {width:innerWidth,contentWidth:document.documentElement.scrollWidth,heading:[...document.querySelectorAll('main h1')].filter(shown).map(e=>parseFloat(getComputedStyle(e).fontSize)),
        selects:[...document.querySelectorAll('select')].filter(shown).every(e=>getComputedStyle(e).appearance==='none'),
        testPrefix:document.body.innerText.includes('[合成測試]')}
    })
    await page.screenshot({path:join(output,id+'.png'),animations:'disabled'})
    results.push({id,...style})
    assert(style.width===width&&style.contentWidth<=width&&style.heading.length&&style.heading.every(v=>v>=26)&&style.selects&&!style.testPrefix,JSON.stringify({id,style}))
  }
  async function run(label,fn){try{await fn()}catch(e){failures.push({width,label,error:String(e).slice(0,650)});console.error(width,label,String(e).slice(0,240))}}
  const manager=()=>goto('store_manager','monthly-attendance'),hr=()=>goto('hr','attendance-review')
  await run('manager',async()=>{
    await manager()
    await shot('A-'+device+'01',page.locator(mobile?'.attendance-day-card:visible':'.desktop-day-register:visible').first())
    await button('按人').click();await shot('A-'+device+'01b',page.locator('.person-month'))
    if(!mobile){
      await button('整月矩陣').click();await shot('A-D01c',page.getByRole('region',{name:'整月矩陣'}))
      await button('跨店').click();await shot('A-D01d',page.getByRole('region',{name:'跨店工時'}))
    }
    await button('按日').click()
    await button('選擇考勤日期').click();await shot('P-'+device+'02',page.getByRole('dialog',{name:'選擇日期'}));await page.keyboard.press('Escape')
    await button('原生考勤月份').click();await shot('P-'+device+'03',page.getByRole('dialog',{name:'選擇月份'}));await page.keyboard.press('Escape')
    const target=mobile?page.locator('.attendance-day-card:visible').filter({hasText:'示例同事 002'}).getByRole('button',{name:'核對'}):button(/示例同事 002 補下班時間/)
    await target.click();await shot('P-'+device+'01',page.locator('.punch-dialog[open]'))
    await page.keyboard.press('Escape');await shot('A-'+device+'02',page.locator('.v1-attendance-drawer[open]'))
  })
  await run('review',async()=>{
    await hr()
    const review=page.locator('.review-stores tbody tr').first().getByRole('button')
    if(!mobile)await shot('A-D03',review)
    await review.click()
    const list=page.locator('.store-review-page tbody tr').first()
    await page.getByRole('checkbox',{name:'全選覆核紀錄'}).check()
    await shot(mobile?'A-M03':'A-D04',list)
    await button(/批量覆核/).click()
    if(!mobile)await shot('A-D05b',page.locator('.batch-result.skipped'))
    await page.keyboard.press('Escape');await list.locator('button.link').first().click()
    if(!mobile){
      await shot('A-D05',page.getByRole('group',{name:'員工考勤'}))
      await button(/修改紀錄/).click()
      await shot('A-D05c',page.locator('.attendance-audit article').first())
    }
  })
  await run('export and detail',async()=>{
    await hr();await button('導出').click();await shot(mobile?'A-M06':'A-D08',page.getByRole('dialog',{name:'員工當月考勤數據導出'}));await page.keyboard.press('Escape')
    await button('明細').click()
    await page.locator('.review-stores tbody tr').first().getByRole('button').click()
    await shot(mobile?'A-M04':'A-D06',page.locator('.daily-register table:visible').first())
  })
  await run('balance and settlement',async()=>{
    await goto('hr','overtime')
    if(!mobile){
      await shot('A-D07',page.locator('.leave-ledger tbody tr').first())
      await button('導入期初餘額').click();await shot('A-D07c',page.getByRole('dialog',{name:'導入期初餘額'}));await page.keyboard.press('Escape')
    }
    await button('加班結算').click()
    const table=page.getByRole('region',{name:'員工加班結算'})
    await table.getByRole('checkbox',{name:'全選結算員工'}).check()
    await shot(mobile?'A-M05':'A-D07b',table)
  })
  for(const [i,title] of ['工時設定','假期類型','考勤截止','加班規則','釘釘連線'].entries())await run(title,async()=>{
    await goto('hr','settings-center');await button(title).click()
    const detail=page.locator('.v1-setting-detail:visible')
    const ready=[detail.locator('.hours-rule-list button'),detail.locator('.leave-table tbody tr'),detail.getByLabel('店長核對截止日（次月）'),
      detail.locator('.line-cards .rule-card'),detail.getByRole('button',{name:'更新憑證'})][i]
    await ready.first().waitFor({timeout:8000})
    if(i===4)await detail.getByRole('switch',{name:'啟用同步'}).waitFor()
    assert.equal(await detail.locator('[role=alert]:visible').count(),0,title+' 讀取失敗')
    await shot('C-'+device+'0'+(i+3),ready.first())
  })
  await run('management',async()=>{await goto('super_admin','home');await shot('management-'+width,page.locator('.management-home'))})
  if(errors.length)failures.push({width,errors:[...new Set(errors)]})
  await page.close()
 }
}finally{await browser.close();await writeFile(join(output,'styles.json'),JSON.stringify({results,failures},null,2))}
assert.deepEqual(failures,[])
console.log(results.length+' desktop and mobile attendance, settings and role captures passed')
