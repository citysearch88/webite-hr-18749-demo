(() => {
  const directory = '/api/company-directory/';
  const leaveCompanies = [
    { company_id: 'demo-company', legal_name_zh: '沐橋餐飲有限公司' },
    { company_id: 'demo-rongjing-company', legal_name_zh: '榕景飲食有限公司' },
    { company_id: 'demo-tongwan-company', legal_name_zh: '桐灣餐飲有限公司' },
  ];
  const params = new URLSearchParams(location.search);
  const company = (params.get('role') === 'store_manager' && leaveCompanies.find(value=>value.company_id===params.get('demo_company'))) || leaveCompanies[0];
  const leaveCompanyIds = leaveCompanies.map(value=>value.company_id);
  const allStores = [
    { store_id: 'demo-haitang', display_name: '海棠店' },
    { store_id: 'demo-rongjing', display_name: '榕景店' },
    { store_id: 'demo-tongwan', display_name: '桐灣店' },
  ];
  const baseSections = ['home', 'roster', 'settings-center', 'privacy-display'];
  const personnelSections = ['onboarding', 'personnel', 'renewals', 'blacklist', 'mpf-followups'];
  const reportingSections = ['costs', 'cost-closing'];
  const progressSections = ['onboarding', 'personnel'];
  const profiles = {
    super_admin: {
      label: '管理員', capabilities: ['grant.write', 'business.read', 'cost.summary', 'progress.read'],
      shortcuts: ['settings', 'organization', 'company', 'closing', 'roster'],
      sections: ['organization-chart', 'signing-assets', 'access-reviews', 'access-settings', 'blacklist', ...progressSections, ...reportingSections],
    },
    hr: {
      label: 'HR', capabilities: ['people.review', 'employment.publish', 'employment.change', 'employee.payroll.full',
        'payroll.calculate', 'absence.review', 'cost.summary', 'progress.read'],
      shortcuts: ['roster', 'attendance', 'payroll', 'costs', 'onboarding'],
      sections: [...personnelSections, ...reportingSections, 'departure-tax', 'attendance-review', 'overtime',
        'compensation', 'payslips', 'organization-chart', 'signing-assets', 'dingtalk-settings', 'cloud-archive', 'access-reviews', 'access-settings'],
    },
    store_manager: {
      label: '店長', capabilities: ['people.initiate', 'attendance.confirm', 'attendance.submit', 'cost.summary', 'progress.read'],
      shortcuts: ['onboarding', 'offboarding', 'monthly-attendance', 'costs'],
      sections: [...personnelSections, 'monthly-attendance', 'cross-store-hours', 'overtime', 'costs'], storeCount: 1,
    },
    regional_manager: {
      label: '區域經理', capabilities: ['cost.summary', 'progress.read'],
      shortcuts: ['costs', 'closing', 'onboarding', 'offboarding'], sections: [...reportingSections, ...progressSections], storeCount: 2,
    },
    finance: { label: '財務', capabilities: ['cost.summary'], shortcuts: ['costs', 'closing'], sections: reportingSections },
    cashier: {
      label: '出納', capabilities: ['payment.detail.read', 'payment.result.record', 'payment.export', 'mpf.payment', 'progress.read'],
      shortcuts: ['cashier', 'offboarding'], sections: ['cashier', 'cost-closing', ...progressSections],
    },
    executive: {
      label: '管理層', capabilities: ['cost.summary', 'business.read', 'progress.read'],
      shortcuts: ['costs', 'closing', 'onboarding', 'roster'], sections: [...reportingSections, ...progressSections, 'blacklist', 'organization-chart'],
    },
  };
  const requested = new URLSearchParams(location.search).get('role');
  const role = ['super_admin','hr','store_manager'].includes(requested) ? requested : 'hr';
  const profile = profiles[role];
  const stores = allStores.slice(0, profile.storeCount);
  const storeIds = stores.map(store => store.store_id);
  const sections = [...baseSections, ...profile.sections];
  const canView = section => sections.includes(section);
  const hr = role === 'hr', manager = role === 'store_manager', administrator = role === 'super_admin';
  const frontLine = 'ccc851a3-ccf3-5dfc-a210-3f4e73132e06';
  const kitchenLine = '13a56800-b17a-504e-8d92-502cbf163fed';
  const specialtyLine = 'a98847eb-50f9-5ea8-b22b-a3efbcbf3432';
  const workLineStateKey = 'webite-demo.work-lines';
  const workLineState = JSON.parse(sessionStorage.getItem(workLineStateKey) || 'null') || {
    lines: [
      { id: frontLine, name: '前廳', active: true },
      { id: kitchenLine, name: '後廚', active: true },
      { id: specialtyLine, name: '特色檔', active: true },
    ],
    assignments: {}, hires: {},
  };
  const saveWorkLineState = () => sessionStorage.setItem(workLineStateKey, JSON.stringify(workLineState));
  const validWorkLine = (value, previous) => !value || value === previous
    || workLineState.lines.some(line => line.id === value && line.active);
  document.documentElement.dataset.demoRole = role;
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('demo-role-links');
    const banner = nav.parentElement;
    const app = document.getElementById('app');
    const mobile = matchMedia('(max-width: 720px)');
    const placeBanner = () => mobile.matches ? app.after(banner) : app.before(banner);
    placeBanner();
    mobile.addEventListener('change', placeBanner);
    for (const id of ['super_admin','dual','hr','store_manager']) {
      const label=id==='dual'?'主管理員＋HR':profiles[id].label;
      const link = document.createElement('a');
      link.href = `?role=${id}#screen/home`;
      link.textContent = label;
      if (id === (requested==='dual'?'dual':role)) link.setAttribute('aria-current', 'page');
      nav.append(link);
    }
  });
  const pairs = stores.map(store => ({
    company_id: company.company_id, company_name: company.legal_name_zh,
    store_id: store.store_id, store_name: store.display_name, can_read: true,
  }));
  const people = [
    ['林知晴', '樓面主任', 19500, 0], ['周亦晨', '侍應', 15200, 0],
    ['何嘉禾', '廚務助理', 14800, 0], ['陳樂棠', '侍應', 15600, 0],
    ['許樂妍', '值班主管', 18400, 1], ['梁昕朗', '廚務助理', 15500, 1],
    ['郭景言', '侍應', 14900, 1], ['羅芷桐', '值班主管', 17800, 2],
    ['方栩寧', '侍應', 14600, 2],
  ].map(([name, position, base, store], index) => ({
    name, position, base, store: allStores[store], index, id: `DEMO-${101 + index}`,
    record: `00000000-0000-4000-8000-${String(101 + index).padStart(12, '0')}`,
  }));
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
  const month = today.slice(0, 7);
  const at = `${today}T09:30:00+08:00`;
  const hrReviewsKey = 'webite-demo.hr-attendance.' + company.company_id;
  const hrReviews = new Map(JSON.parse(sessionStorage.getItem(hrReviewsKey) || '[]'));
  const ruleKey = 'webite-demo.work-hour-rules';
  const templateKey = 'webite-demo.work-hour-templates';
  const standardHours={id:'demo-work-hours-full',name:'門店全職',kind:'full_time',minutes:540,rest_minutes:60};
  const hourlyHours={id:'demo-work-hours-part',name:'兼職半小時計薪',kind:'part_time',minutes:30,rest_minutes:null};
  const workHourTemplates=JSON.parse(sessionStorage.getItem(templateKey)||'null')||[standardHours,hourlyHours];
  const workHourRules=JSON.parse(sessionStorage.getItem(ruleKey)||'null')||[standardHours,hourlyHours].map(({id,name,...rule})=>({
    ...rule,template_id:id,effective_on:'2026-11-01',store_id:allStores[0].store_id,
  }));
  for(const rule of workHourRules){
    if(rule.template_id)continue;
    const id='legacy-hours-'+rule.kind+'-'+rule.minutes+'-'+(rule.rest_minutes??'none');
    if(!workHourTemplates.some(template=>template.id===id)){
      const {kind,minutes,rest_minutes}=rule;
      workHourTemplates.push({id,name:(kind==='full_time'?'全職 ':'兼職 ')+minutes+' 分鐘',kind,minutes,rest_minutes});
    }
    rule.template_id=id;
  }
  const ruleHistoryKey='webite-demo.work-hour-rule-history';
  const ruleHistory=JSON.parse(sessionStorage.getItem(ruleHistoryKey)||'null')||[structuredClone(workHourRules)];
  const workRule=(store,kind,day,recordedVersion)=>{
    const rules=ruleHistory[recordedVersion]||workHourRules;
    const version=rules.filter(row=>row.store_id===store&&row.kind===kind&&row.effective_on<=day
      && (row.stopped_while_active||row.stops_on!==row.effective_on))
      .sort((left,right)=>right.effective_on.localeCompare(left.effective_on))[0];
    if (!version || version.stops_on && day>=version.stops_on) return undefined;
    const {stops_on,stopped_while_active,...applied}=version;
    return applied;
  };
  const previousMonth = new Date(Date.parse(month + '-01T00:00:00Z') - 86400000).toISOString().slice(0, 7);
  const signingExamples = Array.from({length:32}, (_, index) => {
    const count = index + 5;
    const suffix = String(count).padStart(2, '0');
    return { name: '示範員工 ' + suffix, id: 'EX' + suffix, record: 'test-signing-' + suffix,
      store: allStores[0], index: 30 + index, signingOnly: true };
  });
  const attendanceSourceHash = 'a'.repeat(64);
  const amount = value => value.toFixed(2);
  const gross = person => person.base + (person.index === 0 ? 480 : 0);
  const matchStore = (id, scope) => storeIds.includes(id)
    && (!scope.company_id || scope.company_id === company.company_id)
    && (!scope.store_id || scope.store_id === id)
    && (!scope.store_ids?.length || scope.store_ids.includes(id));
  const matchScope = (person, scope) => matchStore(person.store.store_id, scope);
  const shortcuts = {
    settings: { label: '設定中心', section: 'settings-center', icon: 'settings', description: '查看公司管理入口' },
    organization: { label: '組織架構', section: 'organization-chart', icon: 'store', description: '查看公司與門店組織' },
    company: { label: '公司管理', section: 'signing-assets', icon: 'home', description: '查閱公司與適用門店' },
    closing: { label: '成本月結', section: 'cost-closing', icon: 'chart', description: '查看核定版本與門店狀態' },
    privacy: { label: '隱私顯示', section: 'privacy-display', icon: 'lock', description: '調整顯示偏好' },
    roster: { label: '花名冊', section: 'roster', icon: 'users', description: '搜尋員工，查看任職資料' },
    attendance: { label: '考勤覆核', section: 'attendance-review', icon: 'calendar', description: '查看原打卡與店長核對值' },
    payroll: { label: '每月薪資', section: 'compensation', icon: 'wallet', description: '查看薪項與待核定紀錄' },
    'monthly-attendance': { label: '每月考勤確認', section: 'monthly-attendance', icon: 'calendar', description: '查看本店考勤和打卡來源' },
    costs: { label: '門店人力成本', section: 'costs', icon: 'chart', description: '按門店比較日、週、月成本' },
    onboarding: { label: ['hr', 'store_manager'].includes(role) ? '入職跟進' : '人事進度總覽', section: 'onboarding', icon: 'users', description: '查看授權門店的入職案件進度' },
    offboarding: { label: manager ? '辦理離職' : '離職進度', section: 'personnel', icon: 'document', description: '查看授權門店的離職案件' },
    cashier: { label: '出納付款', section: 'cashier', icon: 'wallet', description: '核對已批准金額與付款狀態' },
  };
  const actions = profile.shortcuts.map(id => ({ id, ...shortcuts[id] }));
  const context = {
    actor: { account_id: `demo-${role}`, label: '展示帳戶' },
    company_directory: true, company_workspace: true, people_data_mode: 'private',
    demo_sections: sections,
    grants: [{
      role, scope_kind: 'paired', capabilities: profile.capabilities,
      company_ids: [company.company_id], store_ids: storeIds,
    }],
    companies: [company], stores, scope_pairs: pairs, identity_candidates: [],
    can_file_office: hr,
    can_manage_roster_fields: hr,
    onboarding_flow_enabled: canView('onboarding'),
    onboarding_scope_pairs: canView('onboarding') ? pairs.map(pair => ({
      ...pair, can_initiate: role === 'store_manager', can_review: role === 'hr',
      can_read_detail: ['store_manager', 'hr'].includes(role), can_read_progress: true,
    })) : [],
    settings_access: {
      leave_type_company_ids: hr ? leaveCompanyIds : [],
      signing_company_ids: hr || administrator ? [company.company_id] : [],
      dingtalk_manage: hr, sensitive_access_manage: hr || administrator, business_settings_manage: hr || administrator,
      permissions_read: administrator, permissions_manage: administrator,
    },
  };

  function storeTotals(rows) {
    return stores.flatMap(store => {
      const staff = rows.filter(person => person.store === store);
      if (!staff.length) return [];
      const salary = staff.reduce((total, person) => total + gross(person), 0);
      const employer = salary * .05;
      return [{ ...store, store_name: store.display_name, salary, employer, people: staff.length, total: salary + employer }];
    });
  }

  function home(scope) {
    const period = scope.period || month;
    const staff = people.filter(person => matchScope(person, scope));
    const visibleStores = stores.filter(store => matchStore(store.store_id, scope));
    const cost = canView('costs') ? costs({ ...scope, as_of: `${period}-01`, period: 'month' }).daily_cost : undefined;
    const peoplePending = role === 'hr' ? staff.filter(person => monthlyFacts(person, period).some(fact => pendingReview(person, fact))).length : 0;
    const cases = onboardingCases.filter(row => matchStore(row.store_id, scope));
    const pendingCases = cases.filter(row => row.stage !== 'completed').length;
    const payments = settlements.filter(row => matchStore(row.store_id, scope));
    const pendingPayments = payments.filter(row => !row.confirmation.choice).length;
    const attendancePending = role === 'store_manager'
      ? staff.filter(person => monthlyFacts(person, period).some(fact => fact.day < today && fact.status === '待補來源')).length : 0;
    const metric = (id, label, value, unit, section) => ({ id, label, value, unit, target: { section } });
    const task = (id, label, count, unit, section) => ({ id, label, count, unit, target: { section }, can_remind: false });
    const staffMetric = metric('active', '在職員工', staff.length, '人', 'roster');
    const storeMetric = section => metric('stores', '授權門店', visibleStores.length, '間', section);
    const costMetric = metric('cost', '本期已知成本', cost?.known_total, '港元', 'costs');
    const progressMetric = metric('onboarding', '進行中入職', pendingCases, '宗', 'onboarding');
    const progressTask = task('onboarding', '入職進度跟進', pendingCases, '宗', 'onboarding');
    const overview = {
      super_admin: { metrics: [storeMetric('organization-chart'), staffMetric], tasks: [] },
      hr: {
        metrics: [staffMetric, metric('attendance', '考勤待覆核', peoplePending, '人', 'attendance-review'),
          metric('payroll', '本期薪資估算', staff.reduce((sum, person) => sum + gross(person), 0).toLocaleString('en-HK'), '港元', 'compensation'),
          storeMetric('costs')],
        tasks: [task('attendance', '考勤異常待覆核', peoplePending, '人', 'attendance-review'), task('payroll', '每月薪資核對', staff.length, '人', 'compensation')],
      },
      store_manager: {
        metrics: [staffMetric],
        tasks: [
          task('attendance', '本店考勤待補來源', attendancePending, '人', 'monthly-attendance'),
          task('onboarding', '本店入職跟進', pendingCases, '宗', 'onboarding'),
        ],
      },
      regional_manager: { metrics: [storeMetric('costs'), costMetric, progressMetric], tasks: [progressTask] },
      finance: { metrics: [storeMetric('costs'), costMetric], tasks: [] },
      cashier: {
        metrics: [metric('pending', '待確認結算', pendingPayments, '筆', 'cashier'),
          metric('settled', '已確認結算', payments.length - pendingPayments, '筆', 'cashier')],
        tasks: [task('settlement', '跟進已批准結算', pendingPayments, '筆', 'cashier')],
      },
      executive: {
        metrics: [
          { ...costMetric, label: '本期已知人力成本', unit: 'HK$' },
          metric('stores', '門店', visibleStores.length, '間', 'organization-chart'),
          staffMetric,
          progressMetric,
        ],
        tasks: [progressTask],
      },
    }[role];
    const sourceLabel = {
      super_admin: '示範組織資料', hr: '示範考勤及薪資資料', store_manager: '示範本店考勤',
      regional_manager: '示範區域彙總', finance: '示範門店成本', cashier: '示範付款台帳', executive: '示範經營及人事資料',
    }[role];
    return {
      role, ...overview, cost,
      scope: { companies: [company], stores, pairs, company_id: scope.company_id || null, store_ids: scope.store_ids || [] },
      actions,
      sources: [{ label: sourceLabel, state: 'read', read_at: at }],
      activity: [{ label: sourceLabel + '已更新', at, target: { section: actions[0].section } }],
      can_sync: false,
    };
  }

  function search({ query = '', ...scope }) {
    const term = query.trim().toLowerCase();
    return { results: [
      ...(canView('roster') ? people.filter(person => matchScope(person, scope)) : []).map(person => ({
        id: person.id, label: person.name, detail: person.id, group: '員工',
        target: { section: 'roster', filter: person.record },
      })),
      ...(canView('costs') ? stores.filter(store => matchStore(store.store_id, scope)) : []).map(store => ({
        id: store.store_id, label: store.display_name, group: '門店', target: { section: 'costs', store_ids: [store.store_id] },
      })),
      ...(canView('cashier') ? settlements.filter(row => matchStore(row.store_id, scope)) : []).map(row => ({
        id: row.batch_id, label: row.batch_id, detail: '離職結算', group: '付款批次', target: { section: 'cashier', store_ids: [row.store_id] },
      })),
      ...actions.map(action => ({ id: action.id, label: action.label, group: '功能', target: { section: action.section } })),
    ].filter(({ label, detail }) => `${label} ${detail || ''}`.toLowerCase().includes(term)) };
  }

  const rosterColumns = {
    0: '在職狀態', 4: '工號', 5: '中文姓名', 10: '門店', 11: '職位',
    12: '入職日期', 13: '轉正日期', 24: '聘用類別', 25: '僱主', 29: '合約類型',
    40: '出生日期', 41: '年齡',
  };
  const visibleRosterColumns = Object.keys(rosterColumns).map(Number).filter(column => hr || column !== 40 && column !== 41);
  function rosterEntry(id, name, store, position, date = '2026-04-13', entryId = crypto.randomUUID()) {
    const cells = Array(65).fill('');
    Object.assign(cells, {
      0: '在職', 4: id, 5: name, 10: store.display_name, 11: position,
      12: date, 13: '2026-07-13', 24: '全職', 25: company.legal_name_zh, 29: '長期合約',
    });
    if (hr && id === 'DEMO-101') cells[40] = '1990-12-05';
    return { entry_id: entryId, cells, archived: false, roster_values: { assignment: '' },
      profile_columns: visibleRosterColumns };
  }
  const sampleWorkLines = [frontLine, frontLine, kitchenLine, specialtyLine, frontLine, kitchenLine];
  const companyRosterRows = people.filter(person => matchScope(person, {})).map(person => ({
    ...rosterEntry(person.id, person.name, person.store, person.position, undefined, person.record),
    work_line_id: Object.hasOwn(workLineState.assignments, person.record)
      ? workLineState.assignments[person.record] : sampleWorkLines[person.index] || null,
  }));
  companyRosterRows.push(...Object.values(workLineState.hires).filter(row =>
    stores.some(store => store.display_name === row.cells[10])).map(row => ({
      ...row, work_line_id: Object.hasOwn(workLineState.assignments, row.entry_id)
        ? workLineState.assignments[row.entry_id] : row.work_line_id,
    })));
  const acceptanceRosterRows = [
    rosterEntry('DEMO-901', '蘇映晴', allStores[0], '侍應'),
    rosterEntry('DEMO-902', '魏子朗', allStores[0], '值班主管'),
  ].map(row => ({ ...row, sample_profile: true }));
  const incomingRosterRows = [
    rosterEntry('DEMO-201', '夏清禾', allStores[0], '侍應'),
    rosterEntry('DEMO-202', '沈曉嵐', allStores[1], '廚務助理'),
  ];
  const rosterRows = dataset => dataset === 'acceptance' ? acceptanceRosterRows : companyRosterRows;
  let rosterRevision = 1;
  const rosterReceipts = new Map();

  function roster({ entry_id, dataset }) {
    const columns = visibleRosterColumns.filter(column => entry_id || column !== 40);
    const entries = rosterRows(dataset).filter(row => !entry_id || row.entry_id === entry_id).map(row => {
      const cells = [...row.cells];
      const birth = cells[40];
      if (hr && birth) {
        cells[41] = birth <= today
          ? String(Number(today.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(today.slice(5) < birth.slice(5)))
          : '';
      }
      if (!hr || !entry_id) cells[40] = '';
      if (!hr) cells[41] = '';
      return { ...row, cells, profile_columns: columns };
    });
    const [row] = entries;
    if (entry_id && row) {
      const person = people.find(person => person.record === row.entry_id);
      // 樓面主任 is the eligible storefront position in the sample roster.
      const managerCanReadPay = manager && person && matchScope(person, {})
        && row.cells[0] === '在職' && row.cells[11] === '樓面主任';
      if (hr || managerCanReadPay) {
        entries[0] = { ...row, recorded_salary: person ? {
          effective_on: row.cells[12], currency: 'HKD', basis: '月薪', base: amount(person.base),
          performance: null, housing: null, position_allowance: null, computer: null,
          other: gross(person) === person.base ? null : amount(gross(person) - person.base),
          total: amount(gross(person)),
        } : null };
      }
    }
    return {
      entries, work_lines: workLineState.lines, headers: Array.from({ length: 65 }, (_, index) => rosterColumns[index] || ''),
      visible_columns: columns, renewal_reminders: [], followups: [],
      record_revision: rosterRevision, can_manage: false, can_maintain: hr, can_export: hr, full_roster_read: true,
      roster_layout: directoryFields.layout, fields_revision: directoryFields.revision,
      export_entry_ids: hr ? entries.map(row => row.entry_id) : [],
      scope_map: Object.fromEntries(entries.map(row => [row.entry_id, pairs.find(pair => pair.store_name === row.cells[10])])),
    };
  }

  function rosterWorkbook(entries) {
    const spreadsheet = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
    const relationship = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const packageRelationship = 'http://schemas.openxmlformats.org/package/2006/relationships';
    const contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
    const fields = [
      ['員工工號', 4], ['姓名', 5], ['門店／部門', 10], ['職位', 11], ['職位類型', 24],
      ['入職日期', 12], ['派駐類型', 'assignment'], ['任職狀態', 0],
    ];
    const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const values = [fields.map(([label]) => label), ...entries.map(row =>
      fields.map(([, key]) => typeof key === 'number' ? row.cells[key] : row.roster_values[key]))];
    const rows = values.map((row, index) => '<row r="' + (index + 1) + '">' + row.map((value, column) =>
      '<c r="' + String.fromCharCode(65 + column) + (index + 1) + '" t="inlineStr"><is><t xml:space="preserve">'
      + escape(value) + '</t></is></c>').join('') + '</row>').join('');
    const parts = {
      '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        + '<Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/xl/workbook.xml" ContentType="' + contentType + '.sheet.main+xml"/>'
        + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="' + contentType + '.worksheet+xml"/></Types>',
      '_rels/.rels': '<Relationships xmlns="' + packageRelationship + '"><Relationship Id="rId1" Type="'
        + relationship + '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': '<workbook xmlns="' + spreadsheet + '" xmlns:r="' + relationship
        + '"><sheets><sheet name="示範花名冊" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<Relationships xmlns="' + packageRelationship + '"><Relationship Id="rId1" Type="'
        + relationship + '/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/worksheets/sheet1.xml': '<worksheet xmlns="' + spreadsheet + '"><sheetData>' + rows + '</sheetData></worksheet>',
    };
    const encoder = new TextEncoder();
    const chunks = [], directory = [];
    let offset = 0, directorySize = 0;
    // XLSX is a ZIP archive. Small demo sheets use stored entries, so the browser needs no compression dependency.
    for (const [path, xml] of Object.entries(parts)) {
      const name = encoder.encode(path), bytes = encoder.encode(xml);
      let crc = 0xffffffff;
      for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
      crc = (crc ^ 0xffffffff) >>> 0;
      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(12, 0x0021, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, bytes.length, true);
      local.setUint32(22, bytes.length, true);
      local.setUint16(26, name.length, true);
      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      entry.setUint16(6, 20, true);
      entry.setUint16(14, 0x0021, true);
      entry.setUint32(16, crc, true);
      entry.setUint32(20, bytes.length, true);
      entry.setUint32(24, bytes.length, true);
      entry.setUint16(28, name.length, true);
      entry.setUint32(42, offset, true);
      chunks.push(new Uint8Array(local.buffer), name, bytes);
      directory.push(new Uint8Array(entry.buffer), name);
      offset += local.byteLength + name.length + bytes.length;
      directorySize += entry.byteLength + name.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, directory.length / 2, true);
    end.setUint16(10, directory.length / 2, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return btoa([...chunks, ...directory, new Uint8Array(end.buffer)]
      .map(bytes => Array.from(bytes, byte => String.fromCharCode(byte)).join('')).join(''));
  }

  function rosterTransfer(operation, scope, body) {
    if (!hr) return null;
    const rows = rosterRows(scope.dataset);
    if (operation === 'lookup') {
      const receipt = rosterReceipts.get(scope.command_key);
      return { lookup_state: receipt ? 'found' : 'absent', receipt };
    }
    if (operation === 'export' && body.expected_revision === rosterRevision) {
      const selected = (scope.entry_ids || []).flatMap(id => rows.filter(row => row.entry_id === id));
      if (selected.length) return { file_base64: rosterWorkbook(selected), filename: '示範花名冊.xlsx' };
    }
    const preview = incomingRosterRows.map(({ cells }, index) => {
      const exists = rows.some(row => row.cells[4] === cells[4]);
      return { line: index + 2, employee_no: cells[4], name: cells[5], state: exists ? 'same' : 'add', fields: [], issue: '' };
    });
    if (operation === 'preview_import' && scope.file_base64 === 'demo-roster') {
      return { source_hash: attendanceSourceHash, record_revision: rosterRevision, rows: preview };
    }
    if (operation === 'import' && body.idempotency_key && scope.file_base64 === 'demo-roster'
      && scope.source_hash === attendanceSourceHash) {
      if (rosterReceipts.has(body.idempotency_key)) return rosterReceipts.get(body.idempotency_key);
      if (body.expected_revision !== rosterRevision) return null;
      const selected = preview.filter(row => row.state === 'add' && scope.lines.includes(row.line));
      for (const row of selected) {
        rows.push({ ...structuredClone(incomingRosterRows[row.line - 2]), sample_profile: scope.dataset === 'acceptance' });
      }
      rosterRevision++;
      const receipt = { imported: selected.length };
      rosterReceipts.set(body.idempotency_key, receipt);
      return receipt;
    }
    const row = rows.find(row => row.entry_id === scope.entry_id);
    if (!row) return null;
    if (operation === 'edit_profile') {
      return { ...row, ...roster(scope), source_fields: {}, source_groups: {}, positions: positionSet };
    }
    if (operation === 'update_profile' && body.idempotency_key) {
      if (rosterReceipts.has(body.idempotency_key)) return rosterReceipts.get(body.idempotency_key);
      if (body.expected_revision !== rosterRevision) return null;
      if (Object.hasOwn(scope, 'work_line_id')) {
        if (!validWorkLine(scope.work_line_id, row.work_line_id)) return null;
        row.work_line_id = scope.work_line_id;
        workLineState.assignments[row.entry_id] = scope.work_line_id;
        saveWorkLineState();
      }
      Object.assign(row.cells, scope.changes);
      Object.assign(row.roster_values, scope.roster_values);
      const receipt = { record_revision: ++rosterRevision };
      rosterReceipts.set(body.idempotency_key, receipt);
      return receipt;
    }
    return null;
  }

  function officeContext() {
    return {
      registration_pairs: [{
        company: company.company_id, company_label: company.legal_name_zh,
        store: allStores[0].store_id, store_label: '辦公室',
        positions: positionRecords.map(row => ({ id: row.id, label: row.name, revision: 1 })),
      }],
      genders: ['Female', 'Male', 'Other'], scope_pairs: [], import_columns: [], import_sheet: '辦公室人員',
    };
  }

  function createOfficeEmployee(scope, body) {
    if (!hr || scope.company !== company.company_id || !body.idempotency_key) return null;
    if (rosterReceipts.has(body.idempotency_key)) return rosterReceipts.get(body.idempotency_key);
    const { name, employee_no, position, start_date, evidence_documents } = scope.content;
    const roleName = positionRecords.find(row => row.id === position)?.name;
    const rows = rosterRows(scope.dataset);
    if (!roleName || rows.some(row => row.cells[4] === employee_no)) return null;
    const row = rosterEntry(employee_no, name, allStores[0], roleName, start_date);
    row.sample_profile = scope.dataset === 'acceptance';
    rows.push(row);
    rosterRevision++;
    const receipt = { acceptance: row.sample_profile, created: 1, record_ids: [row.entry_id] };
    const result = { receipt, records: [{ record_id: row.entry_id, registration: { name, employee_no, filing_mode: 'attachments' },
      evidence_documents: evidence_documents.map((file, index) => ({ id: index, name: file.name })) }] };
    rosterReceipts.set(body.idempotency_key, result);
    return result;
  }

  function punches({ day, start, end, startResult, endResult, label, status, noPunches }) {
    return [{ work_date: day, demo_case: { label, status }, attendance_result_list: noPunches ? [] : [
      { check_type: 'OnDuty', user_check_time: start ? `${day} ${start}:00` : null, time_result: startResult },
      ...(end || endResult ? [{ check_type: 'OffDuty', user_check_time: end ? `${day} ${end}:00` : null, time_result: endResult }] : []),
    ] }];
  }

  const attendanceExamples = [
    { label: '正常' },
    { label: '缺下班卡', issue: true, end: '', endResult: 'NotSigned', adoptedEnd: '18:00', reason: '店長依交接紀錄核實下班時間。' },
    { label: '全天缺卡', issue: true, start: '', end: '', startResult: 'NotSigned', endResult: 'NotSigned', status: '待補來源' },
    { label: '遲到', issue: true, start: '09:08', startResult: 'Late', hours: '7.87', reason: '店長核實遲到屬實，保留原始打卡。' },
    { label: '早退', issue: true, end: '17:42', endResult: 'Early', hours: '7.70', reason: '店長核實早退屬實，保留原始打卡。' },
    { label: '缺上班卡', issue: true, start: '', startResult: 'NotSigned', adoptedStart: '09:00', reason: '店長依到崗紀錄核實上班時間。' },
    { label: '已批假', start: '', end: '', status: '假期已核對', noPunches: true },
    { label: '例假', start: '', end: '', status: '無需上班', noPunches: true },
    { label: '待同步', start: '', end: '', status: '待補來源', noPunches: true },
    { label: '嚴重遲到', issue: true, start: '10:05', startResult: 'SeriousLate', hours: '6.92', reason: '店長核實遲到時間，保留原始打卡。' },
    { label: '已批准加班', issue: true, end: '18:45', hours: '8.75', approvedOvertime: 45 },
  ];

  function attendanceFacts(person, day) {
    const number = Number(day.slice(-2));
    const example = person.index === 0 ? attendanceExamples[number - 1] : person.index === 1 && number === 1
      ? { label: '缺下班卡', issue: true, end: '', endResult: 'NotSigned', status: '待補來源' } : undefined;
    const open = day === today && !example;
    return { day, open, label: open ? '未完班' : '正常', status: open ? '未送審' : undefined,
      start: '09:00', end: open ? '' : person.index===1?'14:20':'18:00', ...(person.index===1?{hours:'5.333333333333333'}:{}), ...example };
  }

  const confirmationKey = (person, day) => `${person.record}/${day}`;
  const pendingReview = (person, fact) => Boolean(fact.issue && !fact.status && (!hrReviews.has(confirmationKey(person, fact.day)) || hrReviews.get(confirmationKey(person, fact.day)).state !== 'passed'));
  function attendanceRuleVersion(person,day) {
    const key=confirmationKey(person,day);
    const edit=storeDayEdits.get(key);
    if (edit?.day_reviewed) return edit.work_hour_rule_version??0;
    const review=hrReviews.get(key);
    if (review?.state==='passed') return review.work_hour_rule_version??0;
  }

  function attendanceDays(start, end, available = today) {
    const through = end < available ? end : available;
    const dayMs = 86400000;
    const count = Math.max(0, (Date.parse(through) - Date.parse(start)) / dayMs + 1);
    return Array.from({ length: count }, (_, index) => new Date(Date.parse(start) + index * dayMs).toISOString().slice(0, 10));
  }

  function monthlyFacts(person, period) {
    const [start, end] = dateRange(`${period}-01`, 'month');
    const exampleEnd = `${period}-${String(attendanceExamples.length).padStart(2, '0')}`;
    const available = person.index === 0 && period === month && exampleEnd > today ? exampleEnd : today;
    return attendanceDays(start, end, available).map(date => attendanceFacts(person, date));
  }

  function payroll(scope) {
    const period = scope.period || month;
    const day = `${period}-01`;
    const rows = people.filter(person => matchScope(person, scope)).map(person => {
      const store = person.store.store_id;
      const facts=monthlyFacts(person,period);
      const reviewed=facts.filter(fact=>!fact.status);
      const minute=value=>value?Number(value.slice(0,2))*60+Number(value.slice(3,5)):null;
      const hoursFor=fact=>{
        const on=fact.adoptedStart||fact.start, off=fact.adoptedEnd||fact.end;
        return fact.noPunches&&!fact.issue?0:on&&off?Math.round(Number(fact.hours||8)*60):null;
      };
      const hrMetrics=Object.fromEntries(reviewed.map(fact=>[`${fact.day}/${store}`,{
        work_minutes:hoursFor(fact),
        overtime_minutes:Math.floor((fact.approvedOvertime||0)/30)*30,
        late_minutes:person.index===1?0:minute(fact.adoptedStart||fact.start)===null?null:Math.max(0,minute(fact.adoptedStart||fact.start)-540),
        early_minutes:person.index===1?0:minute(fact.adoptedEnd||fact.end)===null?null:Math.max(0,1080-minute(fact.adoptedEnd||fact.end)),
      }]));
      const monthHours=facts.map(fact=>fact.status?null:hoursFor(fact));
      const partRate=80;
      const partTime=person.index===1;
      const applications=partTime?reviewed.flatMap(fact=>{
        const minutes=hoursFor(fact), rule=workRule(store,'part_time',fact.day,attendanceRuleVersion(person,fact.day));
        return minutes&&rule?[{day:fact.day,store_id:store,template_id:rule.template_id,effective_on:rule.effective_on,minutes:rule.minutes,
                               actual_minutes:String(minutes),credited_minutes:Math.floor(minutes/rule.minutes)*rule.minutes}]:[];
      }):[];
      const credited=new Map(applications.map(rule=>[rule.day,rule.credited_minutes]));
      const basePay=partTime?reviewed.reduce((sum,fact)=>sum+(credited.get(fact.day)??hoursFor(fact)??0),0)*partRate/60:person.base;
      const overtime = gross(person) - person.base;
      const mpf = (basePay + overtime) * .05;
      const net = basePay + overtime - mpf;
      const anomalies = facts.filter(fact => fact.issue).length;
      const edits = reviewed.filter(fact => fact.adoptedStart || fact.adoptedEnd).length;
      const pending = facts.some(fact => fact.status === '待補來源' || pendingReview(person, fact));
      return {
        employee_ref: person.record, employee_no: person.id, display_name: person.name, hire_date: '2026-04-13', net_pay: amount(net),
        ordinary_pay: { amount: amount(basePay), from: day, to: day, segments: [], missing: [],part_time_hours:applications },
        approval_precheck: { unresolved_items: pending ? ['attendance_not_read'] : [] },
        monthly_calculation: { items: [
          { code: 'base', label: '基本工資', amount: amount(basePay), reason: partTime?'已套用門店及生效日期的兼職計薪規則':'示範月薪', status: 'known' },
          { code: 'overtime', label: '應付加班', amount: amount(overtime), reason: '示範考勤', status: 'known' },
          { code: 'employee_mpf', label: '僱員強積金', amount: amount(-mpf), reason: '示範金額', status: 'known' },
        ] },
        attendance_statistics: { anomaly_count: anomalies, software_changes: edits, dingtalk_admin_changes: 0, manual_total: edits },
        attendance_day_metrics: hrMetrics,
        attendance_total_work:{minutes:monthHours.some(n=>n!==null)?monthHours.reduce((sum,n)=>sum+(n||0),0):null,
          unknown_days:monthHours.filter(n=>n===null).length,through:period===month?today:null},
        attendance_sources: {}, attendance_latest_source: facts.flatMap(punches),
        attendance_preview: reviewed.map(fact=>({day:fact.day,metrics:{
          work_hours:{numeric:fact.hours || '8'},late:{numeric:fact.startResult?.includes('Late')?'1':'0'},
          early:{numeric:fact.endResult==='Early'?'1':'0'},
        }})),
        attendance_hr_reviews: reviewed.map(fact => ({
          day: fact.day, report_store_id: store, revision: 1,
          state: pendingReview(person, fact) ? 'pending' : 'passed',
          reason: fact.reason || '正常打卡，自動通過。', actor_ref: fact.issue ? '示範店長' : '自動核對', recorded_at: at,
          ...hrReviews.get(confirmationKey(person, fact.day)),
        })),
        attendance_changes: reviewed.map(fact => ({
          day: fact.day, report_store_id: store, action: fact.adoptedStart || fact.adoptedEnd ? 'correct' : 'accept', source_hash: attendanceSourceHash,
          original: punches(fact), adopted: punches({
            ...fact, start: fact.adoptedStart || fact.start, end: fact.adoptedEnd || fact.end,
            startResult: fact.adoptedStart ? 'Normal' : fact.startResult,
            endResult: fact.adoptedEnd ? 'Normal' : fact.endResult,
          }),
          reason: fact.reason || '正常打卡，自動通過。', actor_ref: fact.issue ? '示範店長' : '自動核對', recorded_at: at,
        })),
      };
    });
    return { current: { rows, snapshot: { blockers: [], entries: [], formal_ready: false } }, batch: null, history: [],
      can_manage_employees: false, month_handover: hr ? attendanceMonthHandover(scope) : null };
  }

  function confirmAttendance(scope, operation, key) {
    const person = people.find(person => person.record === scope.employee_ref && person.store.store_id === scope.store_id);
    if (!person || scope.company_id !== company.company_id || scope.report_store_id !== scope.store_id
        || !/^\d{4}-(0[1-9]|1[0-2])$/.test(scope.period) || !Array.isArray(scope.days) || !scope.days.length) return null;
    const row = payroll({ period: scope.period, store_id: scope.store_id }).current.rows.find(row => row.employee_ref === person.record);
    if (storeDayReceipts.has(key)) return { receipt: storeDayReceipts.get(key) };
    const returning = operation === 'attendance_return';
    const eligible = new Map(row.attendance_hr_reviews.filter(review=>returning?review.state!=='returned':['pending','resubmitted'].includes(review.state)).map(review => [review.day, review.revision]));
    if (returning && scope.days.length !== 1) return null;
    if (scope.days.some(day => !day || !eligible.has(day.day) || eligible.get(day.day) !== day.review_revision || day.source_hash !== attendanceSourceHash || !day.reason)) return null;
    for (const day of scope.days) {
      const ruleVersion=attendanceRuleVersion(person,day.day)??ruleHistory.length-1;
      hrReviews.set(confirmationKey(person,day.day),{ state:returning?'returned':'passed',revision:day.review_revision+1,
        reason:day.reason,actor_ref:'示範 HR',recorded_at:at,work_hour_rule_version:ruleVersion });
    }
    sessionStorage.setItem(hrReviewsKey,JSON.stringify([...hrReviews]));
    const receipt={days:scope.days.map(day=>day.day)};
    storeDayReceipts.set(key,receipt);
    return {receipt};
  }

  function dateRange(asOf, period, endOn) {
    const start = new Date(`${asOf}T00:00:00Z`);
    const end = new Date(start);
    if (period === 'month') {
      start.setUTCDate(1);
      end.setUTCMonth(end.getUTCMonth() + 1, 0);
    } else if (period === 'recent12') {
      start.setUTCMonth(start.getUTCMonth() - 12, 1);
      end.setUTCDate(0);
    } else if (period === 'week') {
      start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
      end.setTime(start.getTime() + 6 * 86400000);
    }
    return [start.toISOString().slice(0, 10), endOn || end.toISOString().slice(0, 10)];
  }

  function attendance(scope) {
    const [start, end] = dateRange(scope.as_of || scope.date || `${scope.period || month}-01`, scope.period === 'day' ? 'day' : scope.period === 'week' ? 'week' : 'month', scope.end_on);
    const staff = people.filter(person => matchScope(person, scope));
    const days = scope.period === 'day' && start.slice(0, 7) === month
      && Number(start.slice(-2)) <= attendanceExamples.length && start > today ? [start] : attendanceDays(start, end);
    const rows = days.flatMap(day => staff.filter(person => day <= today || person.index === 0).map(person => {
      const fact = attendanceFacts(person, day);
      const missing = fact.status === '待補來源';
      return {
        day, employee_ref: person.record, employee_no: person.id, name: person.name,
        clock_in: fact.startResult === 'NotSigned' ? '缺卡' : fact.start, clock_out: fact.endResult === 'NotSigned' ? '缺卡' : fact.end,
        hours: !fact.start || !fact.end ? null : fact.hours || '8',
        attendance: fact.noPunches || missing ? fact.label : '有出勤',
        state: fact.open ? 'open' : missing ? 'missing' : fact.issue ? 'confirmed' : 'automatic',
        review: fact.open ? '未完班' : fact.status || (fact.issue ? '店長已核對' : '自動通過'),
        hr_review: fact.status || (pendingReview(person, fact) ? '待覆核' : '已覆核'), issues: fact.issue ? fact.label : '', reason: fact.reason || '',
      };
    }));
    return { start, end, rows };
  }

  const storeConfirmations = new Map();
  const storeDayEditsKey = 'webite.demo.store-day-edits.' + company.company_id;
  const storeDayEdits = new Map(JSON.parse(sessionStorage.getItem(storeDayEditsKey) || '[]'));
  const storeDayReceipts = new Map();
  const monthHandovers = new Map();
  const handoverReceipts = new Map();
  const leaveCatalogKey = 'webite.demo.leave-types';
  const leaveCatalog = JSON.parse(sessionStorage.getItem(leaveCatalogKey) || 'null') || {
    revision: 0, receipts: {},
    items: [['care', '關懷假', 1], ['activity', '活動假', 1], ['sick', '病假', null], ['makeup', '補假', null]].map(([id, name, days]) => ({
      id, name, active: true, frequency: days ? 'event' : null, days, used: false, editable: true, can_delete: true, company_ids: leaveCompanyIds,
    })),
  };
  const coreLeaveTypes = [
    { id: 'birthday', name: '生日假', kind: 'birthday_leave', frequency: 'year', days: 0.5, editable: true },
    { id: 'statutory', name: '勞工假', kind: 'statutory_holiday', frequency: 'year', days: null, editable: true },
    { id: 'annual', name: '年假', kind: 'annual_leave', frequency: 'year', days: null, basis: '依已核年假帳', editable: false },
    { id: 'rest', name: '例假', kind: 'weekly_rest', frequency: null, days: null, basis: '依當日安排', editable: false },
  ];
  const resolvedCore = coreLeaveTypes.map(type => {
    const saved = leaveCatalog.items.find(item => item.name === type.name || item.id === type.id);
    const days = saved?.days ?? type.days;
    return { active: true, used: false, ...saved, ...type, id: saved?.id ?? type.id, days, can_delete: false,
      company_ids: saved?.company_ids ?? leaveCompanyIds,
      basis: type.kind === 'statutory_holiday' && days === null ? '按已核年度日數' : type.basis };
  });
  const coreIds = new Set(resolvedCore.map(type => type.id));
  leaveCatalog.items = [
    ...resolvedCore,
    ...leaveCatalog.items.filter(type => !coreIds.has(type.id)).map(type => ({ company_ids: [leaveCompanies[0].company_id], ...type })),
  ];
  const leaveTypes = leaveCatalog.items;
  const applicableLeave = type => type.active && type.company_ids.includes(company.company_id);

  function leaveSettings(operation, scope) {
    if (!hr || scope.company && !leaveCompanyIds.includes(scope.company)) return null;
    if (operation === 'leave-types') {
      return { company: scope.company ?? null, companies: leaveCompanies, revision: leaveCatalog.revision, can_manage: true,
        items: leaveTypes.map(type => ({ ...type, can_assign: !scope.company,
          can_unassign: !scope.company && type.editable && type.company_ids.length > 0 })) };
    }
    if (operation === 'leave-type-lookup') {
      return { company: scope.company ?? null, receipt: leaveCatalog.receipts[scope.idempotency_key] || null };
    }
    const requested = scope.request;
    if (operation !== 'leave-type-change' || !requested?.idempotency_key) return null;
    const { idempotency_key, id, action } = requested;
    let leaveId = id;
    if (Object.hasOwn(leaveCatalog.receipts, idempotency_key)) return leaveCatalog.receipts[idempotency_key];
    if (action !== 'reconcile') {
      if (requested.expected_revision !== leaveCatalog.revision) return null;
      const index = leaveTypes.findIndex(item => item.id === id);
      const type = leaveTypes[index];
      if (action === 'save') {
        const { days, frequency } = requested;
        const name = requested.name?.trim();
        const sourceDays = type?.kind === 'statutory_holiday' && days === null || type?.kind === 'birthday_leave' && days === 0.5;
        if ('company_ids' in requested || id && !type?.editable
            || !name || !(sourceDays || Number.isSafeInteger(days) && days >= 1) || !['year', 'month', 'event'].includes(frequency)
            || type?.kind && (type.name !== name || type.frequency !== frequency)
            || leaveTypes.some(item => item.id !== id && item.name === name)) return null;
        if (type) {
          Object.assign(type, { name, days, frequency });
          if (type.kind === 'statutory_holiday') type.basis = days === null ? '按已核年度日數' : undefined;
        } else {
          leaveId=idempotency_key;
          leaveTypes.push({ id: leaveId, name, days, frequency, active: true, used: false, editable: true,
            can_delete: true, company_ids: [] });
        }
      } else if (action === 'assign' || action === 'unassign') {
        const selected=requested.company_ids;
        if (scope.company || !type || !Array.isArray(selected) || !selected.length || selected.some(value=>!leaveCompanyIds.includes(value))
            || 'name' in requested || 'days' in requested || 'frequency' in requested) return null;
        if (action === 'unassign') {
          if (!type.editable || selected.length !== 1 || !type.company_ids.includes(selected[0])) return null;
          type.company_ids = type.company_ids.filter(companyId => companyId !== selected[0]);
        } else type.company_ids = [...new Set([...type.company_ids, ...selected])];
      } else {
        if (!type?.editable) return null;
        if (action === 'delete' && type.can_delete && !type.used) leaveTypes.splice(index, 1);
        else if (action === 'activate' || action === 'deactivate') type.active = action === 'activate';
        else return null;
      }
      leaveCatalog.revision++;
    }
    const receipt = { idempotency_key, committed: action !== 'reconcile',
      ...(action === 'reconcile' ? { closed_without_apply: true } : { leave_id: leaveId }) };
    leaveCatalog.receipts[idempotency_key] = receipt;
    sessionStorage.setItem(leaveCatalogKey, JSON.stringify(leaveCatalog));
    return receipt;
  }

  function attendanceMonthHandover(scope, rows) {
    const { company_id, store_id, period } = scope;
    if (company_id !== company.company_id || !storeIds.includes(store_id) || !period) return null;
    const version = '示範整店考勤/' + store_id + '/' + period;
    const saved = monthHandovers.get(version);
    if (saved) return saved;
    const completeMonth = period < month;
    // The HR example starts with a store handover already recorded for a closed month.
    if (hr && completeMonth) {
      const [, end] = dateRange(period + '-01', 'month');
      const days = Number(end.slice(-2)) * people.filter(person => matchScope(person, scope)).length;
      return { version, revision: 1, state: 'submitted', blockers: {}, receipt: { days, recorded_at: at } };
    }
    const missing = rows?.reduce((count, row) => count + row.attendance.filter(day => !day.resolved).length, 0) || 0;
    return { version, revision: 0, state: 'open', receipt: null,
      blockers: { ...(!completeMonth ? { month_open: 1 } : {}), ...(missing ? { daily_review: missing } : {}) } };
  }

  function storeAttendance(scope) {
    const period = scope.period || month;
    const completeMonth = period < month;
    const earlier = new Date(month + '-01T00:00:00Z');
    earlier.setUTCMonth(earlier.getUTCMonth() - 2);
    const trainingMonth = earlier.toISOString().slice(0, 7);
    const candidates=period===previousMonth&&scope.store_id===allStores[0].store_id
      ?[...people,...signingExamples]:people;
    const rows = candidates.filter(person => matchScope(person, scope)).map(person => {
      const storeId = person.store.store_id;
      const employmentType=person.index===1?'兼職':'全職';
      const crossStore = person.index === 0 ? allStores[1].store_id : null;
      const attendance = monthlyFacts(person, period).filter(fact => fact.day <= today).map(original => {
        const exampleDay = original.day.slice(-2);
        const special = period === trainingMonth && person.index === 0;
        const fact = !completeMonth && person.index === 2 && exampleDay === '01'
          ? { ...original, ...attendanceExamples[2] } : special && exampleDay === '28'
          ? { ...original, start: '09:02' } : special && ['27','29'].includes(exampleDay)
          ? { ...original, end: exampleDay==='27'?'19:00':'18:45', hours:exampleDay==='27'?'9':'8.75' } : original;
        const approvedLeave = ['已批假', '例假'].includes(fact.label);
        const zeroPunch = fact.label === '全天缺卡' || approvedLeave;
        const hours = fact.start && fact.end ? fact.hours || '8' : null;
        const edit = storeDayEdits.get(confirmationKey(person, fact.day));
        const originalPunches = zeroPunch || fact.label === '待同步' ? [] : punches(fact)[0].attendance_result_list.map(punch => ({
          ...punch, plan_check_time: fact.day + (punch.check_type === 'OnDuty' ? ' 09:00:00' : ' 18:00:00'),
        }));
        const batchable = !completeMonth && person.index === 0 && exampleDay === '01';
        const returned = special && exampleDay === '26';
        const different = special && exampleDay === '28';
        const overtime = special && ['27','29'].includes(exampleDay);
        const unsynced = fact.label === '待同步' && !completeMonth;
        const closed = completeMonth && !overtime;
        const adopted = different || returned ? [
          { ...originalPunches[0], user_check_time: fact.day + ' 09:00:00' }, originalPunches[1],
        ] : originalPunches;
        const rule=workRule(storeId,employmentType==='兼職'?'part_time':'full_time',fact.day,attendanceRuleVersion(person,fact.day));
        const decision=hrReviews.get(confirmationKey(person,fact.day));
        return {
          work_hour_rule:rule,
          ...(overtime ? {approved_overtime_minutes: exampleDay==='27'?60:45} : {}),
          day: fact.day, source: unsynced ? null : '示範打卡紀錄', normal_hours: unsynced ? null : hours, reported_hours: unsynced ? null : hours,
          work_store_ids: crossStore && fact.day.endsWith('-01') ? [storeId, crossStore] : [storeId],
          punches: adopted, original_punches: originalPunches, source_hash: attendanceSourceHash,
          zero_punch: zeroPunch, review_hash: attendanceSourceHash, can_correct: true,
          anomalies: fact.issue ? [fact.label] : [],
          reviewable: batchable, day_reviewed: different || (closed && !returned && (exampleDay === '30'||person.signingOnly)),
          auto_normal: !fact.issue && !fact.status && !batchable && !returned && !different && !overtime,
          resolved: (closed || approvedLeave || !fact.issue && !fact.status) && !batchable && !returned && !unsynced && !overtime,
          can_confirm_overtime: overtime, source_difference: different,
          review_reason: zeroPunch ? '無打卡' : fact.status === '待補來源' ? fact.label + '，待補來源' : fact.reason || fact.label,
          ...(zeroPunch && completeMonth || approvedLeave ? { result: 'leave',
            leave_id: resolvedCore.find(type => type.kind === (fact.label === '已批假' ? 'annual_leave' : 'weekly_rest')).id,
            leave_name: fact.label === '已批假' ? '年假' : '例假' } : {}),
          ...(different ? { latest_punches: originalPunches } : {}),
          ...(returned ? { review_state: 'returned', review_revision: 1, return_reason: '請核實下班時間。', adopted_source_hash: attendanceSourceHash } : {}),
          ...(decision?.state==='returned'?{review_state:'returned',review_revision:decision.revision,return_reason:decision.reason,adopted_source_hash:attendanceSourceHash}:{}),
          ...edit,
        };
      });
      return {
        employee_ref: person.record, employee_no: person.id, name: person.name, employment_type:employmentType,
        home_store_id: storeId, home_company_id: company.company_id, source_hash: attendanceSourceHash, source_read_at: at,
        can_confirm: !person.signingOnly&&attendance.length > 0 && attendance.every(day => day.resolved), can_correct: !person.signingOnly,
        confirmation: person.signingOnly?{state:'LOCKED'}:storeConfirmations.get(person.record + '/' + period) || null,
        observed_other_store_ids: crossStore ? [crossStore] : [], other_store_ids: [], pending_store_ids: crossStore ? [crossStore] : [],
        attendance, reason: '本店考勤來源',
      };
    });
    return { rows, stores: allStores.map(store => ({ ...store, name: store.display_name })),
      leave_types: leaveTypes.filter(applicableLeave).map(({ id, name, active }) => ({ id, name, active })),
      month_handover: attendanceMonthHandover({ ...scope, period }, rows) };
  }

  function storeHandoverCommand(operation, scope, body) {
    const submitting = operation === 'store_submit_month';
    if ((submitting ? !manager : !hr) || !body.idempotency_key) return null;
    const current = submitting ? storeAttendance(scope).month_handover : attendanceMonthHandover(scope);
    if (!current || current.version !== scope.snapshot_hash) return null;
    const key = current.version + '/' + body.idempotency_key;
    if (handoverReceipts.has(key)) return handoverReceipts.get(key);
    if (current.revision !== body.expected_revision || Object.keys(current.blockers).length
        || current.state !== (submitting ? 'open' : 'submitted')) return null;
    const days = current.receipt?.days ?? storeAttendance(scope).rows.reduce((count, row) => count + row.attendance.length, 0);
    monthHandovers.set(current.version, { ...current, revision: current.revision + 1,
      state: submitting ? 'submitted' : 'completed', receipt: { days, recorded_at: at } });
    const result = { committed: true, idempotency_key: body.idempotency_key };
    handoverReceipts.set(key, result);
    return result;
  }

  function storeAttendanceCommand(operation, scope, body) {
    if (!manager || !scope.period) return null;
    const person = people.find(row => row.record === scope.employee_ref && matchScope(row, scope));
    if (!person) return null;
    const receiptKey = person.record + '/' + scope.store_id + '/' + scope.period + '/';
    if (operation.startsWith('store_lookup') || operation === 'lookup_attendance_resubmit') {
      return { receipt: storeDayReceipts.get(receiptKey + scope.command_key) || null };
    }
    if (!body.idempotency_key) return null;
    const key = receiptKey + body.idempotency_key;
    if (storeDayReceipts.has(key)) return { receipt: storeDayReceipts.get(key) };
    if (operation === 'store_confirm') {
      if (scope.source_hash !== attendanceSourceHash || !storeAttendance(scope).rows.find(row => row.employee_ref === person.record)?.can_confirm) return null;
      storeConfirmations.set(person.record + '/' + scope.period, { revision: 1, source_hash: scope.source_hash, confirmed_at: at });
    } else if (operation === 'store_review_days' || operation === 'attendance_resubmit') {
      const attendance = storeAttendance(scope).rows.find(row => row.employee_ref === person.record)?.attendance || [];
      const days = scope.days || [];
      const reviewed = operation === 'store_review_days';
      if (!days.length || days.some(day => !attendance.some(row => row.day === day.day && (reviewed
         ? row.reviewable && !row.day_reviewed && row.review_hash === day.source_hash
         : row.review_state === 'returned' && row.review_revision === day.review_revision && row.adopted_source_hash === day.source_hash && day.reason)))) return null;
      for (const day of days) {
        const key = confirmationKey(person, day.day);
        storeDayEdits.set(key, { ...storeDayEdits.get(key), day_reviewed: true, resolved: true,
          work_hour_rule_version:attendanceRuleVersion(person,day.day)??ruleHistory.length-1,
          ...(!reviewed ? { review_state: 'resubmitted', review_revision: day.review_revision + 1 } : {}) });
        if (!reviewed && hrReviews.has(key)) {
          hrReviews.set(key,{state:'resubmitted',revision:day.review_revision+1,reason:day.reason,actor_ref:'示範店長',recorded_at:at});
          sessionStorage.setItem(hrReviewsKey,JSON.stringify([...hrReviews]));
        }
      }
    } else {
      const days = scope.days || [];
      if (!days.length || days.some(row => !row.day.startsWith(scope.period + '-') || row.source_hash !== attendanceSourceHash || !row.reason)) return null;
      const attendance = storeAttendance(scope).rows.find(row => row.employee_ref === person.record)?.attendance || [];
      if (days.some(day => {
        if (!day.result) return false;
        const original = attendance.find(row => row.day === day.day);
        return !original?.zero_punch || original.resolved || !['work', 'leave', 'investigate', 'forgot'].includes(day.result)
          || (day.result === 'leave' && !leaveTypes.some(type => type.id === day.leave_id && applicableLeave(type)));
      })) return null;
      for (const day of days) {
        const leave = leaveTypes.find(type => type.id === day.leave_id);
        if (leave && !leave.used) {
          leave.used = true;
          leaveCatalog.revision++;
          sessionStorage.setItem(leaveCatalogKey, JSON.stringify(leaveCatalog));
        }
        const key = confirmationKey(person, day.day);
        storeDayEdits.set(key, { ...storeDayEdits.get(key),
          resolved: day.result !== 'investigate', day_reviewed: day.result !== 'investigate', review_reason: day.reason,
          work_hour_rule_version:ruleHistory.length-1,
          adopted_start: day.start, adopted_end: day.end,
          ...(day.result ? { result: day.result, leave_id: leave?.id, leave_name: leave?.name,
            leave_basis: leave?.kind ? { label: leave.basis || (leave.kind === 'birthday_leave' ? '生日假日數設定' : '依 HR 設定年度日數') } : undefined } : {}),
          ...(day.hours ? { normal_hours: day.hours, reported_hours: day.hours } : {}),
          ...(day.overtime ? { confirmed_overtime: day.overtime } : {}),
        });
      }
    }
    const receipt = { saved: true };
    sessionStorage.setItem(storeDayEditsKey, JSON.stringify([...storeDayEdits]));
    storeDayReceipts.set(key, receipt);
    return { receipt };
  }

  function costs(scope) {
    const staff = people.filter(person => matchScope(person, scope));
    const [start, end] = dateRange(scope.as_of || today, scope.period, scope.end_on);
    const through = end < today ? end : today;
    const days = Math.max(0, Math.round((Date.parse(through) - Date.parse(start)) / 86400000) + 1);
    const portions = Array.from({ length: days }, (_, index) => {
      const date = new Date(Date.parse(start) + index * 86400000);
      const dayCount = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
      return { date: date.toISOString().slice(0, 10), share: 1 / dayCount };
    });
    const rows = portions.flatMap(({ date, share }) => staff.map(person => {
      const fact = attendanceFacts(person, date);
      const edit = storeDayEdits.get(confirmationKey(person, date));
      const clock_in = edit?.adopted_start ?? fact.start;
      const clock_out = edit?.adopted_end ?? fact.end;
      const hours = edit?.normal_hours ?? (clock_in && clock_out ? fact.hours || '8' : fact.noPunches && fact.status !== '待補來源' ? '0' : null);
      const salaryCents = hours == null ? null : Math.round(gross(person) * share * 100);
      const mpfCents = hours == null ? null : Math.round(gross(person) * share * 5);
      return { date, employee_no: person.id, name: person.name, store_name: person.store.display_name,
        clock_in, clock_out, hours, salaryCents, mpfCents };
    }));
    const totals = entries => {
      const known = entries.filter(row => row.salaryCents != null);
      const salary = known.reduce((sum, row) => sum + row.salaryCents, 0);
      const mpf = known.reduce((sum, row) => sum + row.mpfCents, 0);
      return known.length ? { salary: amount(salary / 100), employer_mpf: amount(mpf / 100), total: amount((salary + mpf) / 100) }
        : { salary: null, employer_mpf: null, total: null };
    };
    const total = totals(rows).total;
    const pending = new Set(rows.filter(row => row.salaryCents == null).map(row => row.employee_no));
    const daily = portions.map(({ date }) => ({ date, ...totals(rows.filter(row => row.date === date)) }));
    const costStores = stores.filter(store => matchStore(store.store_id, scope)).map(store => {
      const people = staff.filter(person => person.store.store_id === store.store_id).length;
      return { store_name: store.display_name, company_name: company.legal_name_zh, people, matched_count: people,
        ...totals(rows.filter(row => row.store_name === store.display_name)), state: 'calculated', missing_count: 0 };
    });
    return {
      scope_pairs: pairs, stores: [], daily: [], blockers: [], source_status: 'read',
      daily_cost: {
        start, end, state: 'estimated', coverage_complete: pending.size === 0, known_total: total,
        last_available_date: daily.findLast(day => day.total != null)?.date ?? null, read_at: at,
        pending_count: pending.size, calculated_people: staff.length,
        basis: '示範薪資及僱主強積金估算', stores: costStores, daily,
        people_daily: start === end && ['hr', 'executive', 'store_manager'].includes(role)
          ? rows.map(row => {
            const { salaryCents, mpfCents, ...view } = row;
            return { ...view, ...totals([row]), reason: salaryCents == null ? '考勤待核' : '', basis: '示範考勤成本' };
          }) : [],
      },
      historical_payroll: {
        state: 'calculated', period: (scope.as_of || today).slice(0, 7),
        projects: stores.map(store => store.display_name), can_choose_project: false,
        matched_count: staff.length, pending_count: 0, total, stores: costStores,
      },
    };
  }

  const employeeFiles = ['identity', 'bank', 'address', 'health', 'identity_declaration'];
  const fileNames = { identity: '身份證明', bank: '銀行證明', address: '住址證明', health: '健康申報', identity_declaration: '身份證檢查聲明書', signed_contract: '已簽僱傭合約' };
  const onboardingDrafts = new Map();
  const onboardingInvites = new Map();
  const exampleIntake = { trial: false, residency: 'permanent', original_checked: true, hired: true, trial_hours: '', trial_rate: '' };
  const examplePersonal = {
    english_name: 'DEMO EMPLOYEE', phone: '50000000', address: '示範地址', bank_name: '示範銀行',
    bank_account: '00001234', bank_holder: 'DEMO EMPLOYEE', marital_status: '未婚',
    emergency_name: '示範聯絡人', emergency_phone: '50000001', emergency_relationship: '親友', email: '',
  };
  const sampleFiles = id => employeeFiles.map(kind => ({
    id: id + '-' + kind, kind, name: '示範' + fileNames[kind] + '.png', mime: 'image/png', size: 2048,
  }));
  function sampleOnboarding(index, store, name, stage) {
    const id = `00000000-0000-4000-8001-${String(index).padStart(12, '0')}`;
    const terms = { name, start_date: today, position: '侍應', employment_kind: 'full_time', pay_basis: 'monthly', salary: '18000.00', salary_structure: 'base', allowance: '0' };
    const submitted = stage !== 'collecting', paper = ['paper_sign', 'hr_final', 'completed'].includes(stage);
    return {
      ...terms, terms, case_id: id, record_revision: 1, company_id: company.company_id, company_name: company.legal_name_zh,
      store_id: store.store_id, store_name: store.display_name, stage, created_at: at, updated_at: at, actions: [],
      intake: { ...exampleIntake }, personal_submitted: submitted, ...(submitted ? { personal: { ...examplePersonal, name } } : {}),
      required_documents: employeeFiles, allowed_documents: employeeFiles,
      attachments: [...(submitted ? sampleFiles(id) : []), ...(paper ? [{
        id: id + '-paper', kind: 'signed_contract', name: '示範已簽僱傭合約.png', mime: 'image/png', size: 2048, pages: 1, page_number: 1,
      }] : [])],
      ...(paper ? { issued: { id: id + '-issued', name: '示範僱傭合約', hash: id, package_hash: id, pages: 1 }, signed_pages: 1, return_pages: [1] } : {}),
      missing: submitted ? [] : ['personal', ...employeeFiles],
      history: [{ action: 'create', actor_kind: 'manager', at, revision: 1 }],
      formal_ready: false, employment_activated: false,
    };
  }
  const onboardingCases = [
    sampleOnboarding(1, allStores[0], '方采言', 'collecting'),
    sampleOnboarding(2, allStores[1], '余芷言', 'hr_review'),
    sampleOnboarding(3, allStores[2], '岑詠澄', 'paper_sign'),
    sampleOnboarding(4, allStores[0], '周晞妍', 'paper_sign'),
    sampleOnboarding(5, allStores[0], '許知朗', 'completed'),
    sampleOnboarding(6, allStores[0], '何映晴', 'hr_review'),
    sampleOnboarding(7, allStores[0], '梁凱曈', 'hr_final'),
  ];
  onboardingCases[6].terms.work_line_id = specialtyLine;
  onboardingCases[6].personal.date_of_birth = '1990-12-02';
  for (const record of onboardingCases) {
    const employee = workLineState.hires[record.case_id];
    if (employee) Object.assign(record, { stage: 'completed', roster_entry_id: employee.entry_id });
  }
  function onboardingCase(record, audience = role) {
    let actions = [];
    if (audience === 'store_manager' && record.stage === 'collecting') actions = ['intake', 'edit', 'issue_link', 'revoke_link', 'upload', 'remove_file', 'submit_review'];
    if (audience === 'store_manager' && record.stage === 'paper_sign') actions = ['upload', 'submit_paper'];
    if (audience === 'hr' && record.stage === 'hr_review') actions = ['initial_review', 'return'];
    if (audience === 'hr' && record.stage === 'hr_final') actions = ['final_review'];
    if (audience === 'hr' && record.stage === 'training') actions = ['complete'];
    if (audience === 'employee' && record.stage === 'collecting') actions = ['personal'];
    if (audience === 'store_manager') {
      const personal = record.personal ? { name: record.personal.name } : undefined;
      const attachments = record.attachments.map(({ data, ...file }) => file);
      return { ...record, personal, attachments, actions, can_download: false };
    }
    if (['hr', 'employee'].includes(audience)) return { ...record, actions, can_download: audience === 'hr' };
    const { terms, intake, personal, attachments, ...progress } = record;
    return { ...progress, name: record.store_name, actions: [] };
  }

  function onboardingSampleImage(name, mime = 'image/png') {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 620;
    const page = canvas.getContext('2d');
    page.fillStyle = '#fff9f1';
    page.fillRect(0, 0, 480, 620);
    page.fillStyle = '#693149';
    page.font = 'bold 24px sans-serif';
    page.fillText('Webite HR · 展示樣張', 38, 66);
    page.fillStyle = '#38242b';
    page.font = '20px sans-serif';
    page.fillText(name.replace(/\.png$/, ''), 38, 126, 404);
    page.fillText('本文件使用虛構資料', 38, 170);
    return canvas.toDataURL(mime).split(',')[1];
  }

  function saveOnboarding(path, scope, body, bearer) {
    const employee = path.startsWith('employee-');
    const record = onboardingCases.find(row => row.case_id === scope.case_id);
    if (employee) {
      const invite = onboardingInvites.get(scope.case_id);
      if (!record || !invite || bearer !== invite.token || invite.expires <= Date.now()) return null;
    } else if (!canView('onboarding') || (record && !matchStore(record.store_id, {}))) return null;
    const audience = employee ? 'employee' : role;
    const draftKey = `${audience}/${scope.case_id || 'create'}`;
    if (path.endsWith('draft-read')) return { content: onboardingDrafts.get(draftKey) || null };
    if (path.endsWith('draft-save')) {
      onboardingDrafts.set(draftKey, scope.content);
      return { saved: true };
    }
    if (path.endsWith('draft-delete')) {
      onboardingDrafts.delete(draftKey);
      return { saved: true };
    }
    if (path === 'read') return { cases: onboardingCases.filter(row => matchStore(row.store_id, {})).map(row => onboardingCase(row)) };
    if (path === 'employee-read') return { case: onboardingCase(record, audience) };
    if (path === 'attachment' || path === 'document-preview') {
      const file = record?.attachments.find(item => item.id === scope.document_id);
      const allowed = audience === 'hr' || audience === 'store_manager' && file?.kind === 'signed_contract';
      if (!file || !allowed) return null;
      if (path === 'document-preview') {
        const mime = 'image/jpeg';
        return { preview: { available: true, mime, data: onboardingSampleImage(file.name, mime) } };
      }
      return { document: { ...file, data: file.data || onboardingSampleImage(file.name) } };
    }
    if (path === 'create') {
      const store = stores.find(item => item.store_id === scope.store_id);
      if (role !== 'store_manager' || record || !store || scope.company_id !== company.company_id || !body.idempotency_key || body.expected_revision !== 0) return null;
      const { intake, ...terms } = scope.content;
      if (!validWorkLine(terms.work_line_id)) return null;
      const next = { ...sampleOnboarding(1, store, terms.name, 'collecting'), ...terms, terms, intake, case_id: scope.case_id };
      onboardingCases.unshift(next);
      return { case: onboardingCase(next) };
    }
    if (!record || path !== (employee ? 'employee-command' : 'command') || !body.idempotency_key
        || body.expected_revision !== record.record_revision || !onboardingCase(record, audience).actions.includes(scope.action)) return null;
    const { action, content } = scope;
    if (action === 'submit_review' && (record.missing.length || !content.intake?.original_checked)) return null;
    if (action === 'issue_link') {
      const expires = Date.now() + 60 * 60 * 1000;
      onboardingInvites.set(record.case_id, { token: content.token, expires });
      record.link_expires_at = new Date(expires).toISOString();
    }
    if (['revoke_link', 'submit_review'].includes(action)) {
      onboardingInvites.delete(record.case_id);
      record.link_expires_at = undefined;
    }
    if (action === 'edit') {
      const terms = { ...record.terms, ...content };
      if (!validWorkLine(terms.work_line_id, record.terms.work_line_id)) return null;
      Object.assign(record, terms, { terms, personal_submitted: false });
    }
    if (action === 'personal') Object.assign(record, { personal: content, personal_submitted: true });
    if (action === 'intake' || content.intake) record.intake = content.intake || content;
    if (action === 'upload') {
      for (const file of content.files || []) {
        record.attachments.push({ ...file, id: crypto.randomUUID(), size: Math.ceil((file.data?.length || 0) * .75) });
      }
      if (record.stage === 'paper_sign') {
        record.signed_pages = record.issued.pages;
        record.return_pages = [1];
      }
    }
    if (action === 'remove_file') record.attachments = record.attachments.filter(file => file.id !== content.document_id);
    if (action === 'return') Object.assign(record, { stage: 'collecting', return_note: content.note, return_fields: content.fields });
    const progress = { submit_review: 'hr_review', initial_review: 'preparing', submit_paper: 'hr_final', final_review: content.accepted ? 'training' : 'paper_sign' };
    if (progress[action]) record.stage = progress[action];
    if (action === 'final_review' && content.accepted && !record.account) {
      record.account = { employee_no: 'DEMO-' + record.case_id.slice(-3), login_id: 'demo-trainee',
        enterprise_code: 'DEMO', confirmed: true };
    }
    if (action === 'complete') {
      if (!content.training_confirmed || !content.copy_delivered || !record.account) return null;
      const employee = {
        ...rosterEntry(record.account.employee_no, record.name, stores.find(store => store.store_id === record.store_id),
          record.position, record.start_date, record.case_id),
        work_line_id: record.terms.work_line_id ?? null,
      };
      employee.cells[40] = record.personal?.date_of_birth ?? '';
      companyRosterRows.push(employee);
      rosterRevision++;
      workLineState.hires[record.case_id] = employee;
      saveWorkLineState();
      Object.assign(record, { stage: 'completed', roster_entry_id: employee.entry_id });
    }
    record.missing = record.stage === 'collecting' ? [
      ...(record.personal_submitted ? [] : ['personal']),
      ...employeeFiles.filter(kind => !record.attachments.some(file => file.kind === kind)),
    ] : [];
    record.record_revision++;
    record.history.push({ action, actor_kind: audience === 'store_manager' ? 'manager' : audience, at, revision: record.record_revision });
    return { case: onboardingCase(record, audience) };
  }
  const lastMonthDay = new Date(Date.parse(month + '-01') - 86400000).toISOString().slice(0, 10);
  const lastMonth = lastMonthDay.slice(0, 7);
  const offsetDay = (day, offset) => new Date(Date.parse(day) + offset * 86400000).toISOString().slice(0, 10);
  const scopedPeople = people.filter(person => matchScope(person, {}));
  const employment = person => ({
    entry_id: person.record, employee_ref: person.record, company_id: company.company_id, store_id: person.store.store_id,
    employee_no: person.id, name: person.name, position: person.position, hire_on: offsetDay(today, -60),
  });
  function departure(id, identity, state, facts = {}) {
    return {
      ...identity, case_id: id, record_revision: 1, state, created_at: at, identity_snapshot: identity,
      facts: {
        departure_kind: 'resignation', application_on: today, notice_on: today, last_work_on: offsetDay(today, 7),
        termination_on: offsetDay(today, 9), reason: '個人安排', notice_arrangement: '雙方確認最後工作日及交接安排',
        no_personal_assets: true, company_address: '', restriction_requested: false, ...facts,
      },
      can_initiate: manager, can_review: hr, can_print: manager || hr, can_delete: false,
      documents: [], payment_due_on: offsetDay(today, 16), settlement: { choice: null, label: '待核算' },
      progress: {}, explanation: null, explanation_preview: null, dingtalk: null, history: [],
    };
  }
  const departures = [
    departure('DEMO-OFF-1', employment(people[3]), 'submitted'),
    { ...departure('DEMO-OFF-2', employment(people[4]), 'approved'), workflow_page: 3 },
    { ...departure('DEMO-OFF-3', employment(people[7]), 'approved'), workflow_page: 4, files_complete: true },
  ];
  function readDeparture() {
    const cases = departures.filter(row => matchStore(row.store_id, {}));
    return {
      cases: manager || hr ? cases : [], employees: manager ? scopedPeople.map(employment) : [], scope_issue: null,
      progress_only: !(manager || hr),
      progress_cases: cases.map(row => ({
        case_id: row.case_id, company_id: row.company_id, store_id: row.store_id,
        name: row.identity_snapshot.name, employee_no: row.identity_snapshot.employee_no,
        state: row.state, termination_on: row.facts.termination_on, files_complete: Boolean(row.files_complete),
      })),
    };
  }
  function departureCommand(operation, scope, body) {
    if (!canView('personnel')) return null;
    if (operation === 'read') return readDeparture();
    if (!manager && !hr) return null;
    let row = departures.find(item => item.case_id === scope.case_id && matchStore(item.store_id, {}));
    if (operation === 'form' && row) return demoImageFile('示範離職交接表');
    if (['download', 'document'].includes(operation) && row) return demoImageFile('示範離職說明', true);
    if (!body.idempotency_key || body.expected_revision !== (row?.record_revision || 0)) return null;
    if (operation === 'save' && manager) {
      if (!row) {
        const person = scopedPeople.find(person => person.record === scope.entry_id && matchScope(person, scope));
        if (!person) return null;
        row = departure(scope.case_id, employment(person), 'draft', scope.facts);
        row.record_revision = 0;
        departures.unshift(row);
      } else row.facts = scope.facts;
    } else if (!row) return null;
    else if (operation === 'submit' && manager && ['draft', 'returned'].includes(row.state)
      && row.facts.termination_on && row.facts.last_work_on) row.state = 'submitted';
    else if (operation === 'review' && hr && row.state === 'submitted') {
      if (scope.decision === 'approve') {
        row.state = 'approved';
        row.workflow_page = 3;
        row.facts = scope.facts;
      } else row.state = 'returned';
    } else if (operation === 'return_documents' && manager && row.workflow_page === 3) row.workflow_page = 4;
    else if (operation === 'complete' && hr && row.workflow_page === 4) row.files_complete = true;
    else if (operation === 'upload' && scope.document) {
      const { name, mime, data } = scope.document;
      row.documents.push({ document_id: crypto.randomUUID(), kind: scope.kind, name, current: true,
        preview: mime.startsWith('image/') ? { available: true, mime, data } : null });
    } else return null;
    row.record_revision++;
    row.history.push({ revision: row.record_revision, operation, reason: body.reason, state: row.state });
    return { case: row };
  }

  async function demoImageFile(title, withHash = false) {
    const filename = title + '.png', mime = 'image/png';
    const file_base64 = onboardingSampleImage(filename);
    const bytes = Uint8Array.from(atob(file_base64), character => character.charCodeAt(0));
    const sha256 = withHash ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
      value => value.toString(16).padStart(2, '0')).join('') : undefined;
    return { filename, mime, file_base64, sha256 };
  }
  const renewalTasks = [people[0], people[1], people[4]].map((person, index) => ({
    ...employment(person), company_name: company.legal_name_zh, store_name: person.store.display_name,
    state: ['paper_sign', 'hr_review', 'completed'][index], previous_contract_end: lastMonthDay,
    renewal_start: month + '-01', stale: false,
    issued: { name: '示範續約合約.png', hash: 'b'.repeat(64) },
    ...(index ? { paper: { name: '示範續約回件.png', hash: 'c'.repeat(64) } } : {}),
  }));
  function renewals(operation, scope, body) {
    if (operation === 'read') return {
      record_revision: 1, can_issue: false,
      tasks: renewalTasks.filter(row => matchStore(row.store_id, {})).map(row => ({
        ...row, can_submit: manager && ['paper_sign', 'hr_review'].includes(row.state),
        can_complete: hr && row.state === 'hr_review', can_cancel: hr && row.state === 'paper_sign',
      })),
      reminders: [{ ...employment(people[2]), contract_end: offsetDay(today, 8), overdue: false }],
    };
    const row = renewalTasks.find(item => item.entry_id === scope.entry_id && matchStore(item.store_id, {}));
    if (!row) return null;
    const file = scope.kind === 'paper' ? row.paper : row.issued;
    if (operation === 'document' && file) return { document: { ...file, mime: 'image/png', data: file.data || onboardingSampleImage(file.name) } };
    if (operation === 'document_preview' && file) return { preview: { available: true, mime: 'image/png', data: file.data || onboardingSampleImage(file.name) } };
    if (!body.idempotency_key) return null;
    if (operation === 'submit_paper' && manager && ['paper_sign', 'hr_review'].includes(row.state) && scope.file) {
      row.state = 'hr_review'; row.paper = { name: scope.file.name, hash: 'd'.repeat(64) };
    } else if (operation === 'complete' && hr && row.state === 'hr_review' && scope.checked) row.state = 'completed';
    else if (operation === 'cancel' && hr && row.state === 'paper_sign') row.state = 'cancelled';
    else return null;
    return { state: row.state };
  }
  const restrictions = [{
    ...employment(people[3]), identity: '待核', company: company.legal_name_zh, store: allStores[0].display_name,
    source_revision: 1, state: 'active', listed_on: offsetDay(today, -18), summary: '已覆核的離職交接紀錄（示範）',
  }];
  let restrictionRevision = 1;
  function blacklist() {
    return {
      record_revision: restrictionRevision, can_manage: hr, can_request: manager, requests: [],
      candidates: hr ? scopedPeople.map(person => ({ ...employment(person), label: person.name })) : [],
      entries: restrictions.filter(row => matchStore(row.store_id, {})).map(({ summary, ...row }) => hr ? { ...row, summary } : row),
    };
  }
  function editRestriction(scope, body) {
    if (!hr || !body.idempotency_key || body.expected_revision !== restrictionRevision || !scope.summary
      || !['active', 'clear'].includes(scope.state)) return null;
    const person = scopedPeople.find(person => person.record === scope.entry_id);
    if (!person) return null;
    const row = restrictions.find(row => row.entry_id === scope.entry_id);
    const change = { state: scope.state, summary: scope.summary };
    if (row) Object.assign(row, change);
    else restrictions.unshift({ ...employment(person), identity: '待核', company: company.legal_name_zh,
      store: person.store.display_name, listed_on: today, ...change });
    restrictionRevision++;
    return blacklist();
  }
  const mpfRows = [people[1], people[2], people[3], people[4]].map((person, index) => ({
    id: person.record, revision: 1, number: person.id, name: person.name, store_id: person.store.store_id,
    store: person.store.display_name, company_id: company.company_id, company: company.legal_name_zh,
    hire_on: offsetDay(today, -45), follow_on: today, due_on: offsetDay(today, index * 5 - 4),
    status: index > 1 ? 'completed' : index ? 'waiting_employee' : 'prepare', plan: '示範強積金計劃', history: [],
    ...(index ? { submission: { day: offsetDay(today, -6), reference: 'DEMO-MPF-001' } } : {}),
    ...(index > 1 ? { completion: { day: offsetDay(today, -2), reference: 'DEMO-MPF-002' } } : {}),
  }));
  function mpf(operation, scope, body) {
    const rows = mpfRows.filter(row => matchStore(row.store_id, {}));
    if (operation === 'read') return { today, rows, can_manage: hr, can_remind: false };
    if (!hr || !body.idempotency_key) return null;
    if (!['batch_follow', 'batch_submit', 'batch_complete', 'progress'].includes(operation)) return null;
    const updated = [], skipped = [];
    const commands = operation === 'progress' ? [scope] : scope.rows || [];
    for (const command of commands) {
      const row = rows.find(row => row.id === command.id && row.revision === command.revision);
      const receipt = command.receipt || scope.shared;
      if (!row || row.status === 'completed') {
        skipped.push({ id: command.id, reason: '已完成或版本已更新' });
        continue;
      }
      if (operation === 'batch_follow' && scope.day) row.follow_on = scope.day;
      else if (operation === 'batch_submit' && !row.submission && receipt?.day) {
        row.status = scope.waiting_employee ? 'waiting_employee' : 'submitted';
        row.submission = { day: receipt.day, reference: receipt.reference };
      } else if (operation === 'batch_complete' && row.submission && receipt?.day) {
        row.status = 'completed'; row.completion = { day: receipt.day, reference: receipt.reference };
      } else if (operation === 'progress' && row.submission && ['submitted', 'waiting_employee', 'returned'].includes(scope.status)) row.status = scope.status;
      else {
        skipped.push({ id: command.id, reason: '待補齊遞交資料' });
        continue;
      }
      row.revision++;
      row.history.push({ operation, at, actor: '展示 HR', status: row.status });
      updated.push(row.id);
    }
    return { updated, skipped };
  }
  const taxEntries = scopedPeople.map(person => ({
    ...employment(person), company_name: company.legal_name_zh, label: person.name + ' · ' + person.id,
  }));
  const taxCases = [
    { ...taxEntries[3], case_id: 'DEMO-TAX-1', employee_ref: taxEntries[3]?.entry_id, state: 'pending',
      revision: 1, departure_on: offsetDay(today, 9), history: [] },
    { ...taxEntries[4], case_id: 'DEMO-TAX-2', employee_ref: taxEntries[4]?.entry_id, state: 'held',
      revision: 2, departure_on: offsetDay(today, 8), hold_until: offsetDay(today, 25),
      history: [{ action: 'submit', on: today, reason: '已核對示範申報', proof: 'DEMO-IR56G' }] },
  ];
  function departureTax(scope, body) {
    if (body.operation === 'read') return { entries: taxEntries, cases: taxCases };
    if (!body.idempotency_key) return null;
    let row = taxCases.find(item => item.case_id === scope.case_id);
    if (!row && scope.action === 'create') {
      const entry = taxEntries.find(item => item.entry_id === scope.entry_id);
      if (!entry || !scope.departure_on) return null;
      row = { ...entry, case_id: scope.case_id, employee_ref: entry.entry_id, state: 'pending',
        revision: 0, departure_on: scope.departure_on, history: [] };
      taxCases.unshift(row);
    } else {
      const state = { required: 'required', not_required: 'not_required', submit: 'held', notice: 'notice', release: 'released', cancel: 'cancelled' }[scope.action];
      if (!row || !state) return null;
      row.state = state;
      if (state === 'held') row.hold_until = offsetDay(today, 30);
    }
    row.revision++;
    row.history.push({ action: scope.action, on: scope.occurred_on || today, reason: scope.reason || '', proof: scope.proof || '' });
    return { case: row };
  }

  const closedCosts = new Map();
  function closingTotals(store) {
    const { salary, employer, total } = storeTotals(people).find(row => row.store_id === store.store_id);
    return { salary: amount(salary), employer_mpf: amount(employer), total: amount(total) };
  }
  function closeCost(store, period, reason = '示範月結定稿') {
    const key = period + '/' + store.store_id;
    const snapshot = {
      snapshot_id: crypto.randomUUID(), company_id: company.company_id, store_id: store.store_id,
      store_name: store.display_name, period, version: (closedCosts.get(key)?.version || 0) + 1,
      source_hash: attendanceSourceHash, reason, created_at: at, totals: closingTotals(store),
      delta: null, deadline: month + '-07', late: false,
    };
    closedCosts.set(key, snapshot);
    return snapshot;
  }
  if (storeIds.includes(allStores[1].store_id)) closeCost(allStores[1], lastMonth);
  function closing(operation, scope, body) {
    const rows = stores.filter(store => matchStore(store.store_id, scope));
    if (operation === 'context') return hr ? { scope_pairs: pairs } : null;
    if (operation === 'summary_context') return { scope_pairs: pairs };
    const period = scope.period || lastMonth;
    const snapshots = rows.map(store => closedCosts.get(period + '/' + store.store_id)).filter(Boolean);
    const summary = rows.map(store => {
      const saved = closedCosts.get(period + '/' + store.store_id);
      return { store_id: store.store_id, store_name: store.display_name, version: saved?.version ?? null,
        closed_at: saved?.created_at ?? null, total: saved?.totals.total ?? null,
        difference: saved ? '286.00' : null, snapshot_id: saved?.snapshot_id ?? null };
    });
    if (operation === 'summary') return { company_id: company.company_id, period, records: summary };
    if (operation === 'summary_file' && snapshots.length) return {
      filename: '示範成本月結-' + period + '.csv',
      content: '\ufeff月份,門店,核定版本,已核成本\n' + summary.map(row => [period, row.store_name, row.version, row.total].join(',')).join('\n'),
    };
    if (!hr) return null;
    if (operation === 'history') return { snapshots, count: snapshots.length };
    const previewHash = attendanceSourceHash;
    const reports = rows.map(store => {
      const previous = closedCosts.get(period + '/' + store.store_id);
      const missing = period >= month || store === allStores[2];
      const blockers = missing ? ['cost_sources_pending'] : previous ? ['cost_source_unchanged'] : [];
      return {
        store_id: store.store_id, store_name: store.display_name, version: previous?.version || 0, previous, blockers,
        eligible: !blockers.length, totals: missing ? null : closingTotals(store), delta: null, source_hash: attendanceSourceHash,
        source: { basis: '示範考勤、已核薪資及僱主供款', read_at: at, issue_counts: missing ? { 待補店長考勤: 1 } : {} },
      };
    });
    if (operation === 'preview') return { preview_hash: previewHash, period, deadline: month + '-07', late: false, reports };
    if (operation === 'finalize' && body.idempotency_key && scope.preview_hash === previewHash && reports.length
      && reports.every(row => row.eligible)) return { snapshots: rows.map(store => closeCost(store, period)), payment_effects: false };
    return null;
  }
  const overtimePolicy = { line_id: 'DEMO-OT', version: 2, content: {
    name: '門店每月加班結算', store_ids: storeIds, active: true, effective_from: lastMonth + '-01', mode: 'monthly',
    mandatory_months: [], optional_months: [], manager_approval: true, deadline_day: 7,
    responsible_account: 'demo-store_manager', proxy_account: null, mapping: {},
  } };
  const overtimeTasks = new Map();
  const overtimeScope = scope => [scope.company_id || company.company_id, scope.store_id || storeIds[0], scope.period || month].join('/');
  function overtimePreview(scope) {
    const store = scope.store_id || storeIds[0];
    const day = (scope.period || month) + '-01';
    return {
      preview_hash: attendanceSourceHash, deadline: month + '-07', mode: 'monthly', can_launch: hr,
      manager_required: true, responsible_account: 'demo-store_manager', allow_defer: false, retained_as_comp_off: false,
      missing: [], source_fields: [], source_records: [],
      rows: scopedPeople.filter(person => person.store.store_id === store).slice(0, 2).map((person, index) => ({
        employee_ref: person.record, employee_no: person.id, name: person.name, source_id: person.id + '-OT',
        day, approved: index ? '2.00' : '4.00', used: '0.00', paid: '0.00',
        available_hours: index ? '2.00' : '4.00', mandatory: true, due_on: month + '-07', policy_version: 2,
        cashout_amount: hr ? (index ? '240.00' : '480.00') : null,
      })),
    };
  }
  function overtimeTask(scope, state) {
    return { task_id: crypto.randomUUID(), state, revision: 1, history: [],
      content: { preview: overtimePreview(scope), decision: null, manager_evidence: null, hr_evidence: null, verified_records: [] } };
  }
  overtimeTasks.set(overtimeScope({}), overtimeTask({}, manager ? 'pending_manager' : 'pending_hr'));
  function overtime(operation, scope, body) {
    if (scope.store_id && !matchStore(scope.store_id, scope)) return null;
    const key = overtimeScope(scope);
    const task = overtimeTasks.get(key);
    if (operation === 'context') return {
      task, policies: [overtimePolicy], can_manage: hr, manager_accounts: [{ account_id: 'demo-store_manager', label: '海棠店店長' }],
    };
    if (operation === 'rules' && hr) {
      const { name, mode, mandatory_months, optional_months, manager_approval, deadline_day } = overtimePolicy.content;
      return { today, can_manage: true, scope_pairs: pairs, pairs, rules: [{
        id: overtimePolicy.line_id, version: 2, can_edit: true,
        versions: [{ version: 2, name, mode, mandatory_months, optional_months, manager_approval, deadline_day, recorded_at: at }],
        applications: pairs.map(pair => ({ ...pair, version: 2, effective_from: lastMonth + '-01', stops_on: null })),
      }] };
    }
    if (operation === 'preview' && hr) return overtimePreview(scope);
    if (!body.idempotency_key) return null;
    if (operation === 'launch' && hr && !task) overtimeTasks.set(key, overtimeTask(scope, 'pending_manager'));
    else if (operation === 'decide' && manager && task?.state === 'pending_manager') {
      task.state = 'pending_hr'; task.content.decision = scope.decision || scope.action; task.revision++;
    } else if (operation === 'review' && hr && task?.state === 'pending_hr') {
      task.state = scope.action === 'return' || scope.decision === 'return' ? 'returned' : 'approved'; task.revision++;
    } else return null;
    return { task: overtimeTasks.get(key) };
  }

  const settlements = [
    ['岑樂謙', 0, '6280.00', null], ['鄧嘉苗', 0, '3975.00', 'yes'],
    ['鍾晴安', 1, '5420.00', null], ['江子祺', 2, '7160.00', null],
  ].map(([display_name, store, approved_amount, choice], index) => ({
    display_name, approved_amount, approved_revision: 1, period: month, termination_date: `${month}-01`,
    company_id: company.company_id, store_id: allStores[store].store_id,
    batch_id: `DEMO-PAY-${index + 1}`, employee_ref: `DEMO-FORMER-${index + 1}`,
    confirmation: { choice, revision: choice ? 1 : 0, recorded_at: choice ? at : null },
    payment: {
      record_id: `DEMO-LEDGER-${index + 1}`, revision: 1, payment_status: choice ? 'paid' : 'unpaid',
      remaining: choice ? '0.00' : approved_amount, receivable: '0.00',
      source_current: true, mpf_complete: Boolean(choice), payslip_ready: Boolean(choice),
    },
    history: choice ? [{ approved_revision: 1, revision: 1, choice, actor_label: '示範出納', recorded_at: at }] : [],
  }));

  const settlementDownloads = new Map();
  function cashierSettlement(operation, scope, body) {
    if (operation === 'context') return { scope_pairs: pairs };
    if (operation === 'list') return settlementList(scope);
    const record = settlements.find(row => row.batch_id === scope.batch_id && row.employee_ref === scope.employee_ref && matchStore(row.store_id, scope));
    if (!record) return null;
    if (operation === 'get') return record;
    if (!body.idempotency_key || body.expected_revision !== record.confirmation.revision) return null;
    if (operation === 'download') {
      const download_id = crypto.randomUUID();
      settlementDownloads.set(download_id, record);
      return { record, receipt: { download_id, filename: '示範離職結算.csv',
        content: '\ufeff員工,批准金額（HK$）,月份\n' + [record.display_name, record.approved_amount, record.period].join(',') } };
    }
    if (operation !== 'confirm' || settlementDownloads.get(scope.download_id) !== record
      || !['yes', 'no', 'later'].includes(scope.choice)) return null;
    const revision = record.confirmation.revision + 1;
    record.confirmation = { choice: scope.choice, revision, recorded_at: at };
    record.history.push({ approved_revision: 1, revision, choice: scope.choice, actor_label: '示範出納', recorded_at: at });
    settlementDownloads.delete(scope.download_id);
    return { record, receipt: {} };
  }
  function settlementList(scope) {
    const all = settlements.filter(row => matchStore(row.store_id, scope) && (!scope.period || row.period === scope.period));
    const settled = all.filter(row => row.confirmation.choice === 'yes');
    const pending = all.filter(row => row.confirmation.choice !== 'yes');
    const records = { all, settled, pending }[scope.view || 'all'];
    return { records, count: records.length, counts: { all: all.length, settled: settled.length, pending: pending.length } };
  }

  const payrollLedger = scopedPeople.map(person => {
    const paid = person.index !== 1;
    return {
      ...employment(person), record_id: person.record, revision: 1, display_name: person.name, period: month,
      payment_status: paid ? 'paid' : 'unpaid', remaining: paid ? '0.00' : amount(person.base * .95), kind: 'monthly',
      receivable: '0.00', source_current: true, payslip_ready: paid, mpf_complete: paid, issue: null,
      amounts: { net: amount(person.base * .95), employee_mpf: amount(person.base * .05), employer_mpf: amount(person.base * .05) },
      document_source_hash: attendanceSourceHash, documents: [], attempts: [], deliveries: [], delivery_jobs: [], history: [],
    };
  });
  function ledger(operation, scope, body) {
    if (operation === 'context') return { scope_pairs: pairs.map(pair => ({ ...pair, hr, cashier: role === 'cashier', manager: false })) };
    const records = payrollLedger.filter(row => matchStore(row.store_id, scope));
    if (operation === 'list') return { records, available: [], count: records.length };
    const record = records.find(row => row.record_id === scope.record_id);
    if (operation === 'get') return record;
    if (!hr || !body.idempotency_key) return null;
    if (operation === 'payslip_preview') return {
      preview_id: scope.preview_id, company_id: company.company_id, store_ids: scope.store_ids, period: scope.period,
      expires_at: new Date(Date.now() + 3600000).toISOString(),
      rows: records.filter(row => row.period === scope.period).map(row => ({
        ...row, eligible: false, reason: row.documents.length ? 'delivery_recipient_unverified' : 'payslip_document_missing',
        document: row.documents.at(-1), recipient: null,
      })),
    };
    if (operation === 'generate' && record?.payslip_ready && !record.documents.length) {
      record.documents.push({ document_id: crypto.randomUUID(), sha256: attendanceSourceHash, version: 1, source_hash: attendanceSourceHash });
      record.revision++;
      return { record, receipt: {} };
    }
    return null;
  }

  const demoCompany = { ...company, code: 'DEMO', legal_name_en: 'Demo Harbour Dining Limited',
    effective_from: lastMonth + '-01', status: 'active', record_revision: 2,
    assets: { signature: true, seal: false }, can_manage: false, can_configure: false };
  const positionSet = ['侍應', '廚務助理', '樓面主任'];
  const positionRecords = positionSet.map((name, index) => ({
    id: 'DEMO-POS-' + index, name, category: 'store', active: true, company_ids: [company.company_id], store_ids: storeIds,
  }));
  const settingContent = {
    attendance_deadline_day: 3, dingtalk_sync: { enabled: false, frequency: 'daily', time: '08:30', weekday: 1, day_of_month: 1, contents: ['organization', 'attendance'] },
    positions: positionSet, position_records: positionRecords, store_positions: positionSet,
    work_lines: workLineState.lines,
    work_hour_rules: workHourRules,
    work_hour_templates: workHourTemplates,
    salary_hints: pairs.map(pair => ({ ...pair, position: '侍應', pay_basis: 'monthly', salary: '18000.00' })),
    renewal_days: 30, reminder_time: '09:00', report_period: 'month', report_chart: 'trend',
    payment_reasons: ['資料待補', '銀行回覆待核'],
  };
  const businessSettings = { values: settingContent, record_revision: 2 };
  const directoryFields = { revision: 1, headers: Array.from({ length: 65 }, (_, index) => rosterColumns[index] || ''),
    layout: { columns: ['11', '24', '12', 'assignment'].map(key => ({ key, visible: true })), details: [], custom: [] }, history: [] };
  const templates = Object.fromEntries(['full_time', 'part_time'].map((kind, index) => [kind, {
    record_revision: 1, builtin: { filename: index ? '示範兼職合約.docx' : '示範全職合約.docx', template_hash: attendanceSourceHash },
    values: null,
  }]));
  const workflowConfig = {
    form: { record_revision: 1, values: { email_visible: true, email_hint: '員工私人電郵', document_hints: {}, extra_documents: [] } },
    templates, core_fields: { name: '姓名', english_name: '英文姓名', phone: '聯絡電話' },
    core_documents: fileNames, fields: { name: '姓名', start_date: '入職日期', salary: '薪資' }, history: [],
  };
  const accessRequests = [{
    request_id: 'DEMO-ACCESS-01', entry_id: people[0].record, employee_name: people[0].name, employee_no: people[0].id,
    requester: '海棠店店長', reason: '核實本人紙本文件', item: 'identity', representation: 'text',
    document_id: '', state: 'pending', record_revision: 1, created_at: at, expires_at: null, review_note: '', history: [],
  }];
  const accessSetting = { duration_minutes: 5, record_revision: 1, allowed_minutes: [1, 5, 10, 15, 30, 60, 120, 1440] };
  function sensitiveAccess(operation, scope, body) {
    if (operation === 'settings') return accessSetting;
    const restriction = scope.item === 'restriction_reason';
    if (['read', 'catalog', 'files'].includes(operation)) {
      const person = scope.entry_id ? scopedPeople.find(row => row.record === scope.entry_id) : undefined;
      if (scope.entry_id && !person) return null;
      const item = { item: restriction ? 'restriction_reason' : 'identity', representation: 'text', document_id: '', available: true };
      return {
        requests: accessRequests.filter(row => !scope.entry_id || row.entry_id === scope.entry_id),
        can_review: hr || administrator, can_request: manager, duration_minutes: accessSetting.duration_minutes,
        items: person && operation !== 'files' ? [{ ...item, label: restriction ? '限制原因' : '身份證資料' }] : [],
        server_now: new Date().toISOString(),
      };
    }
    if (!body.idempotency_key) return null;
    if (operation === 'save-settings' && (hr || administrator) && accessSetting.allowed_minutes.includes(scope.duration_minutes)) {
      Object.assign(accessSetting, { duration_minutes: scope.duration_minutes, record_revision: accessSetting.record_revision + 1 });
    } else if (operation === 'review' && (hr || administrator)) {
      const row = accessRequests.find(item => item.request_id === scope.request_id && item.state === 'pending');
      if (!row) return null;
      Object.assign(row, { state: scope.decision === 'approve' ? 'approved' : 'denied', review_note: scope.note, record_revision: 2 });
    } else if (operation === 'request' && manager) {
      const person = scopedPeople.find(row => row.record === scope.entry_id);
      if (!person) return null;
      accessRequests.unshift({ ...accessRequests[0], ...scope, employee_name: person.name,
        employee_no: person.id, state: 'pending', record_revision: 1, created_at: at, history: [] });
    } else return null;
    return { saved: true };
  }
  const connection = { enabled: false, configured: true, operator_bound: true, organization_label: '示範餐飲企業', operator_name: '示範同步帳戶', today };
  const archivedDocs = { enabled: false, configured: true, bucket: 'demo-hr-archive', region: 'cn-shenzhen',
    local_originals_retained: true, local: { folder: '示範文件存檔', verified: 8, pending: 1, failed: 0 },
    counts: { pending: 1, archived: 2, failed: 0 },
    recent: [{ source_kind: 'onboarding', filename: '示範入職合約.pdf', state: 'archived', verified_at: at,
      local_verified_at: at, issue: null, content_hash: attendanceSourceHash }],
  };
  function permissionDirectory() {
    const groups = Object.entries(profiles).map(([id, detail]) => ({
      id, label: detail.label, active: true, native_sync_state: 'settled', revision: 1,
      capabilities: detail.capabilities, duties: [id],
    }));
    const accounts = groups.map(group => ({
      user: 'demo-' + group.id, label: '示範' + group.label, active: true, revision: 1, account_binding: null,
      grants: [{ id: 'grant-' + group.id, role: null, group_id: group.id, scope_kind: 'pair',
        scope_key: company.company_id + '/' + storeIds[0], company: company.company_id, store: storeIds[0],
        active: true, effective: true, revision: 1, group_revision: 1, effective_from: at, effective_to: null,
        capabilities: group.capabilities, denied_capabilities: [] }],
    }));
    return {
      catalog: { model: 'groups', environment: 'synthetic_only', can_manage: true, groups, memberships: accounts[0].grants,
        functions: [...new Set(groups.flatMap(group => group.capabilities))].map(id => ({ id, available: true })), duties: groups.map(group => group.id) },
      accounts, organization: {
        companies: [{ id: company.company_id, label: company.legal_name_zh, active: true, revision: 1 }],
        stores: stores.map(store => ({ id: store.store_id, label: store.display_name, active: true, revision: 1 })),
        company_stores: stores.map(store => ({ company: company.company_id, store: store.store_id, active: true, revision: 1 })),
      },
    };
  }

  const readers = {
    'local-ui/context': [null, () => context],
    'workspace/local-ui/context': [null, () => context],
    'workspace/company-management/catalog': [null, () => businessSettings],
    'workspace/homepage/read': [null, home],
    'workspace/homepage/search': [null, search],
    'company-management/organization': ['organization-chart', () => ({
      available: true, organization: company.legal_name_zh, read_at: at, root_id: 'demo-root',
      nodes: stores.map(store => ({ id: store.store_id, parent_id: 'demo-root', name: store.display_name })),
    })],
    'workspace/company-management/list': ['signing-assets', () => ({ records: [demoCompany], can_create: false })],
    'workspace/company-management/stores_read': ['signing-assets', () => ({ stores, store_ids: storeIds, record_revision: 1 })],
    'workspace/company-management/history': ['signing-assets', () => ({ records: [{
      company: company.legal_name_zh, kind: 'signature', revision: 2, at, actor: '示範 HR', values: { signature: true },
    }] })],
    'workspace/company-management/settings_read': ['settings-center', () => hr || administrator ? businessSettings : null],
    'workspace/company-management/settings_save': ['settings-center', (scope, body) => {
      if (!hr || !body.idempotency_key || body.expected_revision !== businessSettings.record_revision) return null;
      const {work_hour_removal:removal,...values}=scope.values;
      if (removal) {
        const template=workHourTemplates.find(item=>item.id===removal.template_id);
        if (!template || !storeIds.includes(removal.store_id)) return null;
        const current=workRule(removal.store_id,template.kind,today);
        values.work_hour_rules=workHourRules.map(row=>{
          if (row.store_id!==removal.store_id || row.template_id!==template.id) return row;
          if (row.effective_on===current?.effective_on) return {...row,stops_on:today,stopped_while_active:true};
          if (row.effective_on>today&&!row.stops_on) return {...row,stops_on:row.effective_on};
          return row;
        });
        if (values.work_hour_rules.every((row,index)=>row===workHourRules[index])) return null;
        delete values.work_hour_templates;
      }
      if (values.work_lines) {
        const lines = values.work_lines;
        const names = new Map(lines.map(line => [line.id, line.name]));
        if (names.size !== lines.length || new Set(lines.map(line => line.name.toLowerCase())).size !== lines.length
          || workLineState.lines.some(line => names.get(line.id) !== line.name)) return null;
        workLineState.lines = lines;
        saveWorkLineState();
      }
      if (values.work_hour_templates) {
        workHourTemplates.splice(0,workHourTemplates.length,...values.work_hour_templates);
        sessionStorage.setItem(templateKey,JSON.stringify(workHourTemplates));
      }
      if (values.work_hour_rules && JSON.stringify(values.work_hour_rules)!==JSON.stringify(workHourRules)) {
        workHourRules.splice(0,workHourRules.length,...values.work_hour_rules);
        sessionStorage.setItem(ruleKey,JSON.stringify(workHourRules));
        ruleHistory.push(structuredClone(workHourRules));
        sessionStorage.setItem(ruleHistoryKey,JSON.stringify(ruleHistory));
      }
      Object.assign(settingContent, values,{work_hour_rules:workHourRules,work_hour_templates:workHourTemplates});
      businessSettings.record_revision++;
      return businessSettings;
    }],
    'workspace/company-management/sync_status': ['dingtalk-settings', () => ({ schedule: settingContent.dingtalk_sync, next_at: null, latest: null })],
    'workspace/dingtalk-departures/connection_status': ['dingtalk-settings', () => connection],
    'workspace/cloud-archive/status': ['cloud-archive', () => archivedDocs],
    'workspace/reference-data/read': ['settings-center', () => hr ? {
      positions: settingContent.position_records, work_lines: workLineState.lines,
      companies: [company], stores, record_revision: 1, baseline_hash: attendanceSourceHash,
    } : null],
    'workspace/workflow-configuration/read': ['signing-assets', () => hr ? workflowConfig : null],
    'workspace/native-permissions/read': ['settings-center', () => administrator ? permissionDirectory() : null],
    'roster-management/fields_read': ['roster', () => hr ? directoryFields : null],
    'roster-management/fields_save': ['roster', (scope, body) => {
      if (!hr || !body.idempotency_key || body.expected_revision !== directoryFields.revision || !scope.layout) return null;
      directoryFields.layout = scope.layout;
      directoryFields.revision++;
      return directoryFields;
    }],
    'roster-management/read': ['roster', roster],
    'company-office/context': ['roster', () => hr ? officeContext() : null],
    'company-office/create': ['roster', createOfficeEmployee],
    'company-office/lookup': ['roster', scope => hr ? rosterReceipts.get(scope.key) || { lookup_state: 'absent' } : null],
    'workspace/roster-management/read': ['roster', roster],
    'workspace/roster-management/blacklist-read': ['blacklist', blacklist],
    'workspace/roster-management/blacklist-review': ['blacklist', editRestriction],
    'workspace/compensation-drafts/context': ['compensation', () => ({
      scope_pairs: pairs, companies: [{ ...company, name: company.legal_name_zh }],
      stores: stores.map(store => ({ ...store, name: store.display_name })),
      roster_candidates: [], source_status_options: [], missing_item_options: [],
    })],
    'workspace/compensation-drafts/list': ['compensation', () => ({ records: [], page: { count: 0, offset: 0 } })],
    'workspace/payroll-batches/context': ['compensation', payroll],
    'workspace/payroll-batches/attendance_details': ['attendance-review', attendance],
    'workspace/payroll-batches/store_context': ['monthly-attendance', storeAttendance],
    'workspace/store-costs/read': ['costs', costs],
    'workspace/departure-tax': ['departure-tax', departureTax],
    'workspace/personnel-cases/read': ['personnel', () => ({ cases: [], identities: [] })],
  };

  const workflows = {
    'roster-management': ['roster', rosterTransfer],
    'workspace/offboarding': ['personnel', departureCommand],
    'workspace/renewal-tasks': ['renewals', renewals],
    'mpf-followups': ['mpf-followups', mpf],
    'workspace/overtime-settlement': ['overtime', overtime],
    'workspace/cost-closing': ['cost-closing', closing],
    'workspace/cashier-settlements': ['cashier', cashierSettlement],
    'workspace/payment-ledger': [hr ? 'payslips' : 'cashier', ledger],
    'workspace/sensitive-access': [manager ? 'blacklist' : 'access-settings', sensitiveAccess],
  };
  // The existing screens read and update fictional data within this tab.
  localStorage.setItem('webite.preview.login-service', 'company');
  window.fetch = async (input, init = {}) => {
    const url = new URL(input instanceof Request ? input.url : input, location.href);
    const employeePath = '/api/v1/onboarding-flow/employee-';
    const isEmployee = url.pathname.startsWith(employeePath);
    if (url.origin !== location.origin || !isEmployee && !url.pathname.startsWith(directory)) {
      return Response.json({ error: { code: 'RESOURCE_UNAVAILABLE' } }, { status: 404 });
    }
    const path = isEmployee ? url.pathname.slice('/api/v1/'.length) : url.pathname.slice(directory.length);
    const body = init.body ? JSON.parse(init.body) : {};
    if (path === 'logout') return Response.json({ data: {} });
    const [section, read] = Object.hasOwn(readers, path) ? readers[path] : [];
    const scope = body.payload || {};
    const onboardingPath = path.match(/^(?:workspace\/)?onboarding-flow\/(.+)$/)?.[1];
    const route = path.slice(0, path.lastIndexOf('/'));
    const operation = path.slice(path.lastIndexOf('/') + 1);
    const [workflowSection, workflow] = Object.hasOwn(workflows, route) ? workflows[route] : [];
    let data = null;
    if (onboardingPath) {
      const bearer = new Headers(init.headers).get('Authorization')?.replace(/^Bearer /, '');
      data = saveOnboarding(onboardingPath, scope, body, bearer);
    } else if (hr && route==='workspace/payroll-batches' && ['attendance_pass','attendance_return'].includes(operation) && init.method === 'POST' && body.idempotency_key) {
      data = confirmAttendance(scope,operation,body.idempotency_key);
    } else if (hr && route==='workspace/payroll-batches' && ['lookup_attendance_pass','lookup_attendance_return'].includes(operation)) {
      data = {receipt:storeDayReceipts.get(scope.command_key)||null};
    } else if (route === 'workspace/payroll-batches' && ['store_confirm', 'store_resolve_days', 'store_review_days', 'attendance_resubmit', 'store_lookup', 'store_lookup_days', 'store_lookup_resolve', 'lookup_attendance_resubmit'].includes(operation)) {
      data = storeAttendanceCommand(operation, scope, body);
    } else if (route === 'workspace/payroll-batches' && ['store_submit_month', 'attendance_complete_month'].includes(operation)) {
      data = storeHandoverCommand(operation, scope, body);
    } else if (route === 'workspace/native-attendance') {
      data = leaveSettings(operation, scope);
    } else if (read && (!section || canView(section))) data = await read(scope, body);
    else if (workflow && canView(workflowSection)) data = await workflow(operation, scope, body);
    if (!data) {
      return Response.json({ error: { code: 'RESOURCE_UNAVAILABLE' } }, { status: 422 });
    }
    const [, domain] = path.split('/');
    const environment = {
      'payroll-batches': 'private_roster_payroll_review',
      'compensation-drafts': 'private_roster_compensation_drafts',
      'cashier-settlements': 'private_roster_cashier_settlement',
      'overtime-settlement': 'private_roster_overtime_settlement',
      'payment-ledger': 'private_roster_payment_ledger',
      'dingtalk-departures': 'local_dingtalk_integration',
      offboarding: 'local_offboarding_workflow',
    }[domain] || (path.startsWith('workspace/') || isEmployee ? 'local_synthetic_only' : 'local_company_directory');
    return Response.json({ data, meta: { environment, production_ready: false } });
  };
})();
