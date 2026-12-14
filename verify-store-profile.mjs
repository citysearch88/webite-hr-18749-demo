import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base=process.env.DEMO_URL || 'http://127.0.0.1:27434/webite-hr-18749-demo/';
const browser=await chromium.launch();
try{
 for(const width of [320,393,430,1280,1440]){
  const p=await browser.newPage({viewport:{width,height:850},hasTouch:width<768,isMobile:width<768});
  const errors=[];
  p.setDefaultTimeout(5500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  const click=async name=>p.getByRole('button',{name,exact:typeof name==='string'}).filter({visible:true}).first().click();
  const open=async role=>{
   await p.goto(base+'?role='+role+'&check='+Date.now()+'#screen/profile');
   await p.locator('#app main').waitFor();
  };
  const check=async name=>{
   assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.m-staff,dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)),name);
   assert.deepEqual(errors,[]);
   if(process.env.DEMO_SCREENSHOTS)await p.screenshot({path:process.env.DEMO_SCREENSHOTS+'/'+width+'-'+name+'.png',animations:'disabled'});
  };
  await open('hr');
  if(width>=768){
   await p.getByRole('heading',{name:'個人',exact:true}).first().waitFor();
   await check('desktop');
  }else{
   await click(/^管理門店/);
   await p.getByRole('searchbox').fill('一店');
   await click(/示例一店/);
   await check('detail');
   await click('編輯');
   const address=p.getByLabel('門店地址');
   const original=await address.inputValue(),value='合成測試街 '+width+' 號';
   await address.fill(value);
   await check('edit');
   p.once('dialog',d=>d.dismiss());
   await click('取消');
   assert.equal(await address.inputValue(),value);
   p.once('dialog',d=>d.accept());
   await click('取消');
   await click('編輯');
   assert.equal(await address.inputValue(),original);
   await address.fill(value);
   await click(/關聯僱主公司/);
   const choices=p.locator('dialog[open] input[type=checkbox]');
   const count=await choices.count();
   assert.ok(count>=2);
   await choices.last().click();
   const selected=await p.locator('dialog[open] input:checked').count();
   await check('employers');
   await click('完成');
   p.once('dialog',d=>d.accept());
   await click('儲存門店設定');
   await p.getByText(value,{exact:true}).waitFor();
   await click('管理門店');
   assert.equal(await p.getByRole('searchbox').inputValue(),'一店');
   await open('hr');
   await click('設定中心');
   await click('門店管理');
   await click(/示例一店/);
   await p.getByText(value,{exact:true}).waitFor();
   await click('編輯門店設定');
   await click(/關聯僱主公司/);
   assert.equal(await p.locator('dialog[open] input:checked').count(),selected);
   await open('store_manager');
   await click(/^我的門店/);
   if(await p.getByRole('searchbox').count())await click(/示例一店/);
   await p.getByText('門店詳情',{exact:true}).waitFor();
   assert.equal(await p.getByRole('button',{name:/編輯/}).count(),0);
   await check('manager');
  }
  console.log('PASS',width);
  await p.close();
 }
}finally{await browser.close()}
