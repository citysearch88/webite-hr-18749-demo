import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.DEMO_URL || 'http://127.0.0.1:18774/webite-hr-18749-demo/';
const dir = process.env.DEMO_SCREENSHOTS;
if (dir) await mkdir(dir, {recursive:true});
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [390,1440]) {
    const p = await browser.newPage({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    const open = (role, view) => p.goto(base+'?role='+role+'&view='+view+'#screen/'+view);
    async function check(label) {
      if (dir) await p.screenshot({path:dir+'/'+width+'-'+label+'.png'});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label);
      assert.deepEqual(errors, []);
      console.log(width,label,'OK');
    }
    await open('store_manager','monthly-attendance');
    const approved = p.getByText('釘釘已批 · 自動通過').first();
    await approved.waitFor();
    await p.getByText('釘釘審批中').first().waitFor();
    await approved.scrollIntoViewIfNeeded();
    await check('attendance');
    const tab = p.getByRole('tab',{name:/已付款對帳/});
    await open('store_manager','overtime');
    await p.getByText(/本期沒有待結算餘額/).first().waitFor();
    assert.equal(await tab.count(),0);
    await check('manager');
    await open('hr','overtime');
    await tab.click();
    const [download] = await Promise.all([p.waitForEvent('download'),p.getByText('匯出對帳清單').click()]);
    const csv = await readFile(await download.path(),'utf8');
    assert.match(csv,/DEMO001/);
    assert.match(csv,/960/);
    assert.equal(csv.trim().split('\n').length,2);
    await check('hr-csv');
    await p.locator('.ot-clearance-v2 .ot-cl-toggle button').first().click();
    await p.getByText(/請到釘釘手動扣減 8 小時，保留 2 小時/).first().waitFor();
    await check('hr-detail');
    await p.close();
  }
} finally { await browser.close(); }
