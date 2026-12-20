import {chooseMonth} from './verify-picker.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
// Pass the deployed subpath in DEMO_URL to catch bundles that still request images from the domain root.
const base = new URL(process.env.DEMO_URL || 'http://127.0.0.1:18774/webite-hr-18749-demo/');
const captures = process.env.DEMO_SCREENSHOTS;
if (captures) await mkdir(captures, { recursive: true });

const workPages = {
  super_admin: 'settings-center', hr: 'roster', store_manager: 'monthly-attendance',
  regional_manager: 'costs', finance: 'costs', cashier: 'cashier', executive: 'organization-chart',
};
const browsers = [
  {
    name: 'iPhone', launch: () => webkit.launch(),
    agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.54',
  },
  {
    name: 'Android', launch: () => chromium.launch({ channel: 'chrome' }),
    agent: 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0 Mobile Safari/537.36 MicroMessenger/8.0.54',
  },
];

function sameSiteAsset(source) {
  const image = new URL(source);
  return image.origin === base.origin && image.pathname.startsWith(base.pathname + 'assets/webite_hr/workspace/');
}

await Promise.all(browsers.map(async ({ name, launch, agent }) => {
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 3, userAgent: agent, locale: 'zh-HK',
    });
    page.setDefaultTimeout(12000);
    await page.route('**/roster-workbook.js', route => route.abort(), {times:1});
    await page.goto(base.href);
    await page.getByRole('button',{name:'重新載入',exact:true}).click();
    await page.locator('.app-shell[data-page="home"]').waitFor();
    const failedImages = [];
    const cancelledImages = new Set();
    page.on('response', response => {
      if (response.request().resourceType() === 'image' && response.status() >= 400) {
        failedImages.push(response.status() + ' ' + response.url());
      }
    });
    page.on('requestfailed', request => {
      if (request.resourceType() !== 'image') return;
      if (/abort|cancel/i.test(request.failure()?.errorText || '')) cancelledImages.add(request.url());
      else failedImages.push(request.failure()?.errorText + ' ' + request.url());
    });

    for (const [role, workPage] of Object.entries(workPages)) {
      for (const section of ['home', workPage]) {
        const url = new URL(base);
        url.searchParams.set('role', role);
        url.searchParams.set('view', section);
        url.hash = 'screen/' + section;
        const label = name + ' ' + role + '/' + section;
        assert.equal((await page.goto(url.href)).status(), 200, label);
        await page.locator(role==='super_admin'&&section==='home'?'.management-home':'.app-shell[data-page="'+section+'"]').waitFor().catch(error=>{
          throw new Error(label+' did not open at '+page.url(),{cause:error});
        });
        if (section==='home' && ['hr','store_manager'].includes(role)) {
          assert.equal(await page.locator('.v1-mobile-brand img:visible,.m-nav:visible').count(),0,label);
          const brand = page.locator('.ops-shell .m-brand img:visible');
          assert.equal(await brand.count(),role==='store_manager'?1:0,label);
          if(role==='store_manager'){
            assert.deepEqual(await brand.evaluate(img=>[img.offsetWidth,img.offsetHeight,img.alt]),[28,28,'Webite HR'],label);
            assert.match(await brand.getAttribute('src'),/hrms-logo-.*\.jpg$/,label);
          }
          const nav=page.locator('.cream-mobile-navigation:visible button');
          assert.deepEqual(await nav.allTextContents(),['首頁','考勤','花名冊',role==='hr'?'薪酬':'成本','個人']);
        }
        if (section === 'home') {
          const favicon = await page.locator('link[rel="icon"]').evaluate(link => link.href);
          assert.ok(sameSiteAsset(favicon), label + ' favicon: ' + favicon);
          const response = await page.request.get(favicon);
          assert.ok(response.ok() && response.headers()['content-type']?.startsWith('image/'), label + ' favicon');
        }

        const broken = await page.locator('img:visible').evaluateAll(images => Promise.all(
          images.map(img => img.decode().then(() => null, () => img.currentSrc)),
        ));
        assert.deepEqual(broken.filter(Boolean), [], label + ' visible images');
        assert.deepEqual(failedImages, [], label + ' image requests');
        if (captures && role === 'store_manager' && section === 'home') {
          await page.screenshot({ path: join(captures, name + '-店長首頁-390.png'), scale: 'css' });
        }
      }
      if (['hr','store_manager','super_admin'].includes(role)) {
        const status=await page.evaluate(async()=>{
          const read=method=>fetch('/api/method/webite_hr.'+method);
          return Promise.all(['permissions.accounts','account_recovery.context','management_operations.context']
            .map(method=>read(method).then(response=>response.status)));
        });
        assert.deepEqual(status,role==='super_admin'?[200,200,200]:role==='hr'?[403,200,403]:[403,403,403]);
      }
      if (role==='super_admin') {
        const url=new URL(base);
        url.searchParams.set('role',role);
        url.hash='screen/profile';
        await page.goto(url.href);
        await page.getByRole('button',{name:'帳戶與角色',exact:true}).click();
        const modes=page.getByRole('group',{name:'帳戶與角色',exact:true});
        const roles=page.getByRole('region',{name:'角色權限',exact:true});
        await roles.getByRole('button',{name:/組內成員/}).waitFor();
        assert.equal(await roles.locator('.mp-panel').count(),9);
        assert.equal(await roles.locator('input[role=switch]').count(),23);
        await modes.getByRole('button',{name:'用戶管理',exact:true}).click();
        const row=roles.locator('.member-item').filter({hasText:'示例店長'}).first();
        await row.getByRole('button',{name:/管理/}).click();
        const drawer=roles.getByRole('dialog',{name:'管理用戶',exact:true});
        await drawer.getByLabel('變更原因').waitFor();
        assert.equal(await drawer.locator('.admin-store-list input:checked').count(),1);
        await drawer.getByRole('button',{name:'關閉管理用戶',exact:true}).click();
        await modes.getByRole('button',{name:'員工帳戶',exact:true}).click();
        const staff=page.getByRole('region',{name:'員工帳戶清單',exact:true});
        await staff.getByText('+••••••0045',{exact:false}).filter({visible:true}).waitFor();
        await modes.getByRole('button',{name:'管理安全',exact:true}).click();
        await page.getByRole('region',{name:'管理體系帳號',exact:true})
          .getByRole('rowheader',{name:/示例最高管理員/}).waitFor();
        assert.deepEqual(await page.getByRole('alert').filter({visible:true}).allTextContents(),[]);
      }
      if (role === 'hr' || role === 'store_manager') {
        const document=await page.evaluate(async()=>{
          const endpoint='/api/method/webite_hr.payslips.document?payment_id=DEMO-PAY-02&version=';
          const response=await fetch(endpoint+'1');
          return {status:response.status,badVersion:(await fetch(endpoint+'2')).status,
            type:response.headers.get('Content-Type'),synthetic:response.ok&&(await response.text()).includes('SYNTHETIC DEMONSTRATION')};
        });
        assert.equal(document.status,role==='hr'?200:403);
        assert.equal(document.badVersion,403);
        if(role==='hr'){
          assert.equal(document.type,'application/pdf');
          assert.equal(document.synthetic,true);
        }
        const results = await page.evaluate(async () => {
          const read = (method, query) => fetch('/api/method/webite_hr.'+method+'?'+new URLSearchParams(query));
          const day = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Hong_Kong'}).format(new Date());
          const period = day.slice(0,7), company='SYNTHETIC-BE02-A', store='SYNTHETIC-BE02-STORE-1';
          const [year,month] = period.split('-').map(Number);
          const monthEnd = new Date(Date.UTC(year,month,0)).toISOString().slice(0,10);
          const query = {company,store,start_on:period+'-01',end_on:monthEnd,group_by:'month'};
          const catalog=(await (await read('organization.catalog',{})).json()).message;
          const organization=(await (await read('organization_management.overview',{})).json()).message;
          const storeName=catalog.stores.find(row=>row.id===store)?.label;
          const attendance = (await (await read('attendance.workspace',{company,store,period})).json()).message;
          const result = (await (await read('costs.query',query)).json()).message;
          const denied = await read('costs.query',{...query,store:'OUTSIDE-DEMO-SCOPE'});
          const member={employment_id:'SYNTHETIC-EMP-001',store};
          const ledger=await read('leave_ledger.query',member);
          const otherStore=await read('leave_ledger.query',{...member,store:'OUTSIDE-DEMO-SCOPE'});
          const otherPerson=await read('leave_ledger.query',{...member,employment_id:'OUTSIDE-DEMO-SCOPE'});
          const entries=ledger.ok?(await ledger.json()).message.history:[];
          const payroll = await read('payroll.query',{payroll_id:'DEMO-PAYROLL-01'});
          const closing=await read('costs.workspace',{company,period});
          const archive=await read('costs.workspace',{company,period:'2000-01'});
          const snapshot=closing.ok?(await closing.json()).message.snapshot_id:null;
          const archiveSnapshot=archive.ok?(await archive.json()).message.snapshot_id:null;
          const workDays=attendance.employees[0].source.records.map(row=>row.scope.work_day);
          return {day,workDays,ledger:ledger.status,otherStore:otherStore.status,otherPerson:otherPerson.status,entries:entries.map(row=>row.after),closing:closing.status,snapshot,archiveSnapshot,storeName,denied:denied.status,payroll:payroll.status,
            scopedRows:result.rows.every(row=>row.store===store&&row.employment===member.employment_id),detail:result.rows.length>0,people:result.people.length,salary:result.totals.salary,
            organization};
        });
        const root=results.organization.nodes.find(node=>node.parent===null);
        const groups=results.organization.nodes.filter(node=>node.parent===root.id);
        const children=results.organization.nodes.filter(node=>groups.some(group=>group.id===node.parent));
        assert.deepEqual(groups.map(group=>group.label),['示例機構甲','示例機構乙']);
        assert.deepEqual(children.map(node=>node.label),role==='hr'?['示例一店','示例二店','辦公室','示例一店','示例二店','辦公室']:['示例一店','示例二店','示例一店','示例二店']);
        assert.equal(results.organization.people,role==='hr'?7:6);
        assert.equal(children.filter(node=>node.label==='辦公室').reduce((sum,node)=>sum+node.direct_people,0),role==='hr'?1:0);
        assert.equal(results.organization.employments,children.reduce((total,node)=>total+node.direct_employments,0));
        if(role==='hr'){
          const orgUrl=new URL(base);
          orgUrl.searchParams.set('role',role);
          orgUrl.hash='screen/profile';
          await page.goto(orgUrl.href);
          await page.getByRole('button',{name:'設定中心',exact:true}).click();
          await page.getByRole('button',{name:'組織架構',exact:true}).click();
          const list=page.locator('.org-mobile-groups');
          await list.getByRole('heading',{name:/示例機構甲/}).waitFor();
          assert.equal(await list.getByRole('heading').count(),2);
          await list.getByRole('region',{name:'示例機構甲'}).getByText('示例一店',{exact:true}).waitFor();
        }
        assert.equal(results.ledger,role==='hr'?200:403);
        assert.equal(results.otherStore,403);
        assert.equal(results.otherPerson,403);
        assert.deepEqual(results.entries,role==='hr'?['4','150']:[]);
        assert.equal(results.closing,role==='hr'?200:403);
        assert.equal(results.snapshot,role==='hr'?'SYNTHETIC-COST':null);
        assert.equal(results.archiveSnapshot,null);
        assert.equal(results.storeName,'示例一店');
        assert.equal(results.denied,403);
        assert.equal(results.payroll,role==='hr'?200:403);
        const expectedDays = [results.day];
        const dayOfMonth = Number(results.day.slice(8));
        // The first synthetic employee rests on Mondays, except for today's sample.
        for (let d=dayOfMonth-1;d>0;d--) {
          const date=results.day.slice(0,8)+String(d).padStart(2,'0');
          if (new Date(date+'T00:00:00Z').getUTCDay()!==1) expectedDays.push(date);
        }
        assert.deepEqual(results.workDays, expectedDays);
        assert.equal(results.scopedRows,true);
        assert.equal(results.detail,true);
        assert.equal(results.people,1);
        assert.notEqual(results.salary,null);
      }
    }
    for (const section of ['cashier','mpf-followups','payslips']) {
      const url=new URL(base);
      url.searchParams.set('role','hr');
      url.hash='screen/'+section;
      await page.goto(url.href);
      await page.reload();
      if(section==='cashier') {
        const templates=page.getByRole('navigation',{name:'出糧模板'});
        await templates.getByRole('button',{name:'離職尾糧表',exact:true}).waitFor();
        assert.equal(await templates.getByRole('button').count(),5);
        const employee=page.getByRole('checkbox',{name:'選取 示例員工',exact:true});
        await employee.waitFor();
        assert(await employee.isDisabled());
        await chooseMonth(page.getByRole('button',{name:'出糧月份',exact:true}),'2020-01');
        await page.getByText('本期沒有相符的批准薪資。',{exact:true}).waitFor();
        await templates.getByRole('button',{name:'eMPF 供款表'}).click();
        await page.getByText('本期沒有可匯出的供款組。',{exact:true}).waitFor();
      } else if(section==='mpf-followups') {
        await page.getByRole('button',{name:'查看詳情 示例員工',exact:true}).waitFor();
        await page.getByRole('button',{name:'篩選',exact:true}).click();
        await page.getByLabel('搜尋姓名或工號').fill('DEMO-NO-MATCH');
        await page.getByText('找不到相符待辦',{exact:true}).waitFor();
        await page.getByLabel('搜尋姓名或工號').fill('');
        assert.equal(await page.getByRole('heading',{name:'電子糧單',exact:true}).count(), 0);
        await page.getByRole('button',{name:'供款對帳與 eMPF',exact:true}).click();
        await page.locator('#mpf-export-panel').getByText('本期沒有可匯出的供款組。',{exact:true}).waitFor();
      } else {
        await page.getByRole('heading',{level:1,name:'電子糧單',exact:true}).waitFor();
        await page.getByRole('region',{name:'釘釘糧單交付清單'}).getByText('示例員工',{exact:true}).waitFor();
        await page.getByRole('button',{name:'已選 1 店',exact:true}).click();
        await chooseMonth(page.getByRole('button',{name:'付款原月份',exact:true}),'2020-01');
        await page.getByText('本期沒有可交付糧單',{exact:true}).waitFor();
      }
      assert.equal(await page.getByText('操作未完成',{exact:true}).count(),0);
    }
    for (const url of cancelledImages) {
      assert.ok(sameSiteAsset(url), name + ' cancelled image outside project');
      const image = await page.request.get(url);
      assert.ok(image.ok() && image.headers()['content-type']?.startsWith('image/'), name + ' cancelled image unavailable');
    }
    console.log('PASS ' + name + ' at 390px · 7 role homepages and 7 work pages · navigation and images');
  } finally {
    await browser.close();
  }
}));
