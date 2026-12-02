(() => {
  const directory = '/api/company-directory/';
  const company = { company_id: 'demo-company', legal_name_zh: '沐橋餐飲有限公司' };
  const allStores = [
    { store_id: 'demo-haitang', display_name: '海棠店' },
    { store_id: 'demo-rongjing', display_name: '榕景店' },
    { store_id: 'demo-tongwan', display_name: '桐灣店' },
  ];
  const profiles = {
    super_admin: { label: '管理員', capabilities: ['organization.manage'], shortcuts: ['settings', 'organization', 'roster'] },
    hr: { label: 'HR', capabilities: ['payroll.calculate', 'cost.summary'], shortcuts: ['roster', 'attendance', 'payroll', 'costs', 'onboarding'] },
    store_manager: { label: '店長', capabilities: ['attendance.confirm', 'cost.summary'],
      shortcuts: ['onboarding', 'offboarding', 'monthly-attendance', 'costs', 'roster', 'settings', 'privacy'], storeCount: 1 },
    regional_manager: { label: '區域經理', capabilities: ['cost.summary', 'progress.read'], shortcuts: ['costs', 'onboarding'], storeCount: 2 },
    finance: { label: '財務', capabilities: ['cost.summary'], shortcuts: ['costs'] },
    cashier: { label: '出納', capabilities: ['payment.detail.read'], shortcuts: ['cashier'] },
    executive: { label: '管理層', capabilities: ['cost.summary', 'business.read', 'progress.read'], shortcuts: ['costs', 'onboarding', 'roster'] },
  };
  const requested = new URLSearchParams(location.search).get('role');
  const role = Object.hasOwn(profiles, requested) ? requested : 'hr';
  const profile = profiles[role];
  const stores = allStores.slice(0, profile.storeCount);
  const storeIds = stores.map(store => store.store_id);
  document.documentElement.dataset.demoRole = role;
  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('demo-role-links');
    const banner = nav.parentElement;
    const app = document.getElementById('app');
    const mobile = matchMedia('(max-width: 720px)');
    const placeBanner = () => mobile.matches ? app.after(banner) : app.before(banner);
    placeBanner();
    mobile.addEventListener('change', placeBanner);
    for (const [id, { label }] of Object.entries(profiles)) {
      const link = document.createElement('a');
      link.href = `?role=${id}#screen/home`;
      link.textContent = label;
      if (id === role) link.setAttribute('aria-current', 'page');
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
  const confirmedDays = new Set();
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
    privacy: { label: '隱私顯示', section: 'privacy-display', icon: 'lock', description: '調整顯示偏好' },
    roster: { label: '花名冊', section: 'roster', icon: 'users', description: '搜尋員工，查看任職資料' },
    attendance: { label: '考勤覆核', section: 'attendance-review', icon: 'calendar', description: '查看原打卡與店長核對值' },
    payroll: { label: '每月薪資', section: 'compensation', icon: 'wallet', description: '查看薪項與待核定紀錄' },
    'monthly-attendance': { label: '每月考勤確認', section: 'monthly-attendance', icon: 'calendar', description: '查看本店考勤和打卡來源' },
    costs: { label: '門店人力成本', section: 'costs', icon: 'chart', description: '按門店比較日、週、月成本' },
    onboarding: { label: ['hr', 'store_manager'].includes(role) ? '入職跟進' : '人事進度總覽', section: 'onboarding', icon: 'users', description: '查看授權門店的入職案件進度' },
    offboarding: { label: '辦理離職', section: 'personnel', icon: 'document', description: '查看本店離職案件進度' },
    cashier: { label: '出納付款', section: 'cashier', icon: 'wallet', description: '核對已批准金額與付款狀態' },
  };
  const actions = profile.shortcuts.map(id => ({ id, ...shortcuts[id] }));
  const canView = section => actions.some(action => action.section === section);
  const context = {
    actor: { account_id: `demo-${role}`, label: '展示帳戶' },
    company_directory: true, company_workspace: true, people_data_mode: 'private',
    demo_sections: ['home', ...actions.map(action => action.section)],
    grants: [{
      role, scope_kind: 'paired', capabilities: profile.capabilities,
      company_ids: [company.company_id], store_ids: storeIds,
    }],
    companies: [company], stores, scope_pairs: pairs, identity_candidates: [],
    onboarding_flow_enabled: canView('onboarding'),
    onboarding_scope_pairs: canView('onboarding') ? pairs.map(pair => ({
      ...pair, can_initiate: role === 'store_manager', can_review: role === 'hr',
      can_read_detail: ['store_manager', 'hr'].includes(role), can_read_progress: true,
    })) : [],
    settings_access: { signing_company_ids: [], dingtalk_manage: false, sensitive_access_manage: false, business_settings_manage: false },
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
      executive: { metrics: [storeMetric('costs'), staffMetric, costMetric, progressMetric], tasks: [progressTask] },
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
  };
  function roster({ entry_id }) {
    const entries = people.filter(person => matchScope(person, {}) && (!entry_id || entry_id === person.record)).map(person => {
      const cells = Array(65).fill('');
      Object.assign(cells, {
        0: '在職', 4: person.id, 5: person.name, 10: person.store.display_name, 11: person.position,
        12: '2026-04-13', 13: '2026-07-13', 24: '全職', 25: company.legal_name_zh, 29: '長期合約',
      });
      return { entry_id: person.record, cells, archived: false, profile_columns: Object.keys(rosterColumns).map(Number) };
    });
    return {
      entries, headers: Array.from({ length: 65 }, (_, index) => rosterColumns[index] || ''),
      visible_columns: Object.keys(rosterColumns).map(Number), renewal_reminders: [], followups: [],
      record_revision: 1, can_manage: false, can_export: false, full_roster_read: true,
      scope_map: Object.fromEntries(pairs.map(pair => [pair.store_name, pair])),
    };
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
  ];

  function attendanceFacts(person, day) {
    const number = Number(day.slice(-2));
    const example = person.index === 0 ? attendanceExamples[number - 1] : person.index === 1 && number === 1
      ? { label: '缺下班卡', issue: true, end: '', endResult: 'NotSigned', status: '待補來源' } : undefined;
    const open = day === today && !example;
    return { day, open, label: open ? '未完班' : '正常', status: open ? '未送審' : undefined,
      start: '09:00', end: open ? '' : '18:00', ...example };
  }

  const confirmationKey = (person, day) => `${person.record}/${day}`;
  const pendingReview = (person, fact) => Boolean(fact.issue && !fact.status && !confirmedDays.has(confirmationKey(person, fact.day)));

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
      const overtime = gross(person) - person.base;
      const mpf = gross(person) * .05;
      const net = gross(person) - mpf;
      const facts = monthlyFacts(person, period);
      const reviewed = facts.filter(fact => !fact.status);
      const anomalies = facts.filter(fact => fact.issue).length;
      const edits = reviewed.filter(fact => fact.adoptedStart || fact.adoptedEnd).length;
      const pending = facts.some(fact => fact.status === '待補來源' || pendingReview(person, fact));
      return {
        employee_ref: person.record, employee_no: person.id, display_name: person.name, hire_date: '2026-04-13', net_pay: amount(net),
        ordinary_pay: { amount: amount(person.base), from: day, to: day, segments: [], missing: [] },
        approval_precheck: { unresolved_items: pending ? ['attendance_not_read'] : [] },
        monthly_calculation: { items: [
          { code: 'base', label: '基本工資', amount: amount(person.base), reason: '示範月薪', status: 'known' },
          { code: 'overtime', label: '應付加班', amount: amount(overtime), reason: '示範考勤', status: 'known' },
          { code: 'employee_mpf', label: '僱員強積金', amount: amount(-mpf), reason: '示範金額', status: 'known' },
        ] },
        attendance_statistics: { anomaly_count: anomalies, software_changes: edits, dingtalk_admin_changes: 0, manual_total: edits },
        attendance_sources: {}, attendance_latest_source: facts.flatMap(punches),
        attendance_hr_reviews: reviewed.map(fact => ({
          day: fact.day, report_store_id: store, revision: confirmedDays.has(confirmationKey(person, fact.day)) ? 2 : 1,
          state: pendingReview(person, fact) ? 'pending' : 'passed',
          reason: fact.reason || '正常打卡，自動通過。', actor_ref: fact.issue ? '示範店長' : '自動核對', recorded_at: at,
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
    return { current: { rows, snapshot: { blockers: [], entries: [], formal_ready: false } }, batch: null, history: [], can_manage_employees: false };
  }

  function confirmAttendance(scope) {
    const person = people.find(person => person.record === scope.employee_ref && person.store.store_id === scope.store_id);
    if (!person || scope.company_id !== company.company_id || scope.report_store_id !== scope.store_id
        || !/^\d{4}-(0[1-9]|1[0-2])$/.test(scope.period) || !Array.isArray(scope.days) || !scope.days.length) return null;
    const row = payroll({ period: scope.period, store_id: scope.store_id }).current.rows.find(row => row.employee_ref === person.record);
    const pending = new Map(row.attendance_hr_reviews.filter(review => review.state === 'pending').map(review => [review.day, review.revision]));
    if (scope.days.some(day => !day || pending.get(day.day) !== day.review_revision || !pending.has(day.day) || day.source_hash !== attendanceSourceHash)) return null;
    const days = scope.days.map(day => day.day);
    for (const day of days) confirmedDays.add(confirmationKey(person, day));
    return { receipt: { days } };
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

  function storeAttendance(scope) {
    const period = scope.period || month;
    const rows = people.filter(person => matchScope(person, scope)).map(person => {
      const storeId = person.store.store_id;
      const attendance = monthlyFacts(person, period).filter(fact => fact.day <= today).map(fact => {
        const hours = fact.start && fact.end ? fact.hours || '8' : null;
        return {
          day: fact.day, source: '示範打卡紀錄', normal_hours: hours, reported_hours: hours,
          work_store_ids: [storeId], punches: punches(fact)[0].attendance_result_list,
          auto_normal: !fact.issue && !fact.status, resolved: fact.status !== '待補來源',
          review_reason: fact.status === '待補來源' ? fact.label + '，待補來源' : fact.reason || fact.label,
        };
      });
      return {
        employee_ref: person.record, employee_no: person.id, name: person.name,
        home_store_id: storeId, home_company_id: company.company_id,
        can_confirm: false, can_correct: false, confirmation: null, pending_store_ids: [],
        attendance, reason: '本店考勤來源',
      };
    });
    return { rows, stores: stores.map(store => ({ ...store, name: store.display_name })) };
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
    const scale = portions.reduce((total, day) => total + day.share, 0);
    const totals = storeTotals(staff);
    const line = ({ store_name, salary, employer, total, people }) => ({
      store_name, company_name: company.legal_name_zh, people, matched_count: people,
      salary: amount(salary * scale), employer_mpf: amount(employer * scale),
      total: amount(total * scale), state: 'calculated', missing_count: 0,
    });
    const total = totals.reduce((value, store) => value + store.total, 0);
    const salary = totals.reduce((value, store) => value + store.salary, 0);
    const daily = portions.map(({ date, share }) => ({
      date, salary: amount(salary * share), employer_mpf: amount((total - salary) * share), total: amount(total * share),
    }));
    return {
      scope_pairs: pairs, stores: [], daily: [], blockers: [], source_status: 'read',
      daily_cost: {
        start, end, state: 'estimated', coverage_complete: true, known_total: amount(total * scale),
        last_available_date: days ? through : null, read_at: at, pending_count: 0, calculated_people: staff.length,
        basis: '示範薪資及僱主強積金估算', stores: totals.map(line), daily,
        people_daily: role === 'hr' ? portions.flatMap(({ date, share }) => staff.map(person => ({
          date, employee_no: person.id, name: person.name, store_name: person.store.display_name,
          salary: amount(gross(person) * share), employer_mpf: amount(gross(person) * .05 * share),
          total: amount(gross(person) * 1.05 * share), hours: '8', reason: '', basis: '示範考勤成本',
        }))) : [],
      },
      historical_payroll: {
        state: 'calculated', period: (scope.as_of || today).slice(0, 7),
        projects: stores.map(store => store.display_name), can_choose_project: false,
        matched_count: staff.length, pending_count: 0, total: amount(total * scale), stores: totals.map(line),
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
  function onboardingCase(record, audience = role) {
    let actions = [];
    if (audience === 'store_manager' && record.stage === 'collecting') actions = ['intake', 'edit', 'issue_link', 'revoke_link', 'upload', 'remove_file', 'submit_review'];
    if (audience === 'store_manager' && record.stage === 'paper_sign') actions = ['upload', 'submit_paper'];
    if (audience === 'hr' && record.stage === 'hr_review') actions = ['initial_review', 'return'];
    if (audience === 'hr' && record.stage === 'hr_final') actions = ['final_review'];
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
    if (action === 'edit') Object.assign(record, content, { terms: content, personal_submitted: false });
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
    record.missing = record.stage === 'collecting' ? [
      ...(record.personal_submitted ? [] : ['personal']),
      ...employeeFiles.filter(kind => !record.attachments.some(file => file.kind === kind)),
    ] : [];
    record.record_revision++;
    record.history.push({ action, actor_kind: audience === 'store_manager' ? 'manager' : audience, at, revision: record.record_revision });
    return { case: onboardingCase(record, audience) };
  }
  const departureCase = {
    case_id: 'DEMO-OFF-1', company_id: company.company_id, store_id: allStores[0].store_id,
    name: '陳樂棠', employee_no: 'DEMO-104', state: 'submitted', termination_on: null, files_complete: false,
  };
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

  function settlementList(scope) {
    const all = settlements.filter(row => matchStore(row.store_id, scope) && (!scope.period || row.period === scope.period));
    const settled = all.filter(row => row.confirmation.choice === 'yes');
    const pending = all.filter(row => row.confirmation.choice !== 'yes');
    const records = { all, settled, pending }[scope.view || 'all'];
    return { records, count: records.length, counts: { all: all.length, settled: settled.length, pending: pending.length } };
  }

  const readers = {
    'local-ui/context': [null, () => context],
    'workspace/company-management/catalog': [null, () => ({
      values: {
        positions: ['侍應', '廚務助理', '樓面主任'], store_positions: ['侍應', '廚務助理', '樓面主任'],
        salary_hints: pairs.map(pair => ({ ...pair, position: '侍應', pay_basis: 'monthly', salary: '18000.00' })),
        payment_reasons: [], report_period: 'month', report_chart: 'trend',
      },
    })],
    'workspace/homepage/read': [null, home],
    'workspace/homepage/search': [null, search],
    'company-management/organization': ['organization-chart', () => ({
      available: true, organization: company.legal_name_zh, read_at: at, root_id: 'demo-root',
      nodes: stores.map(store => ({ id: store.store_id, parent_id: 'demo-root', name: store.display_name })),
    })],
    'roster-management/read': ['roster', roster],
    'workspace/roster-management/read': ['roster', roster],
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
    'workspace/offboarding/read': ['personnel', () => ({
      cases: [], employees: [], scope_issue: null, progress_only: true, progress_cases: [departureCase],
    })],
    'workspace/cashier-settlements/context': ['cashier', () => ({ scope_pairs: pairs })],
    'workspace/cashier-settlements/list': ['cashier', settlementList],
    'workspace/cashier-settlements/get': ['cashier', scope => settlements.find(row =>
      row.batch_id === scope.batch_id && row.employee_ref === scope.employee_ref && matchStore(row.store_id, scope))],
  };

  // Reads and attendance rehearsal are confined to this page. Nothing is forwarded over HTTP.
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
    let data = null;
    if (onboardingPath) {
      const bearer = new Headers(init.headers).get('Authorization')?.replace(/^Bearer /, '');
      data = saveOnboarding(onboardingPath, scope, body, bearer);
    } else if (role === 'hr' && path === 'workspace/payroll-batches/attendance_pass' && init.method === 'POST' && body.idempotency_key) {
      data = confirmAttendance(scope);
    } else if (read && (!section || canView(section))) data = read(scope);
    if (!data) {
      return Response.json({ error: { code: 'RESOURCE_UNAVAILABLE' } }, { status: 422 });
    }
    const [, domain] = path.split('/');
    const environment = {
      'payroll-batches': 'private_roster_payroll_review',
      'compensation-drafts': 'private_roster_compensation_drafts',
      'cashier-settlements': 'private_roster_cashier_settlement',
      offboarding: 'local_offboarding_workflow',
    }[domain] || (path.startsWith('workspace/') || isEmployee ? 'local_synthetic_only' : 'local_company_directory');
    return Response.json({ data, meta: { environment, production_ready: false } });
  };
})();
