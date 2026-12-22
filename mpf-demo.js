// 100% synthetic/fictional MPF member enrolment contract simulation for 18749 demo.
// Zero real company PDFs, zero real accounts, and source pdf_base64 is never persisted to storage or logs.

const PLAN_LABELS = {
  VC: '友邦強積金優選計劃',
  PC: '銀聯強積金「BCT 積金之選」',
};

const FICTIONAL_COMPANIES = [
  {
    id: 'SYNTHETIC-BE02-A',
    code: 'DEMO-A',
    abbr: 'DEMOA',
    label: '示例機構甲',
    legal_name_zh: '示例機構甲',
    legal_name_en: 'Demo Organization A Limited',
    effective_from: '2024-01-01',
    can_manage: true,
    can_configure: true,
  },
  {
    id: 'SYNTHETIC-BE02-B',
    code: 'DEMO-B',
    abbr: 'DEMOB',
    label: '示例機構乙',
    legal_name_zh: '示例機構乙',
    legal_name_en: 'Demo Organization B Limited',
    effective_from: '2024-04-01',
    can_manage: true,
    can_configure: true,
  },
  {
    id: 'SYNTHETIC-MPF-A2',
    code: 'MB-HK',
    abbr: 'MBHK',
    label: '沐橋餐飲管理（香港）有限公司',
    legal_name_zh: '沐橋餐飲管理（香港）有限公司',
    legal_name_en: 'Meadowbridge Catering Management (Hong Kong) International Holdings Limited',
    effective_from: '2024-06-01',
    can_manage: true,
    can_configure: true,
  },
  {
    id: 'SYNTHETIC-MPF-C',
    code: 'TW-HK',
    abbr: 'TWHK',
    label: '桐灣食品工坊有限公司',
    legal_name_zh: '桐灣食品工坊有限公司',
    legal_name_en: 'Tung Wan Artisanal Food Workshop Limited',
    effective_from: '2025-02-01',
    can_manage: true,
    can_configure: true,
  },
  {
    id: 'SYNTHETIC-MPF-D',
    code: 'SB-HK',
    abbr: 'SBHK',
    label: '星嶼烘焙集團有限公司',
    legal_name_zh: '星嶼烘焙集團有限公司',
    legal_name_en: 'Starlet Bakery Group (Hong Kong) Limited',
    effective_from: '2024-08-01',
    can_manage: true,
    can_configure: true,
  },
  {
    id: 'SYNTHETIC-MPF-RO',
    code: 'CS-HK',
    abbr: 'CSHK',
    label: '澄海物流支援有限公司',
    legal_name_zh: '澄海物流支援有限公司',
    legal_name_en: 'Clearsea Logistics Support Limited',
    effective_from: '2025-01-01',
    can_manage: false,
    can_configure: false,
  },
];

function asciiSafe(text) {
  return String(text || '').replace(/[()\\]/g, ' ').replace(/[^\x20-\x7E]/g, '?');
}

function buildSyntheticPdfBytes(lines, metaJson = null) {
  const headerComment = metaJson ? `%WEBITE-SYNTHETIC-MPF:${encodeURIComponent(JSON.stringify(metaJson))}\n` : '';
  const stream = 'BT /F1 12 Tf 42 786 Td 20 TL ' + lines.map(line => `(${asciiSafe(line)}) Tj`).join(' T* ') + ' ET\n';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}endstream`,
  ];
  const offsets = [];
  let file = '%PDF-1.4\n' + headerComment;
  for (const [index, obj] of objects.entries()) {
    offsets.push(file.length);
    file += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  }
  const xref = file.length;
  file += 'xref\n0 6\n0000000000 65535 f \n' +
    offsets.map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('') +
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(file);
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

async function sha256Hex(text) {
  const bytes = typeof text === 'string' ? new TextEncoder().encode(text) : text;
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

function normalizeLegalName(value) {
  return String(value || '')
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

export function installMpfDemo({ ctx, catalog, firstStaff, examples, saved, persist, hr, admin, manager, day, ok, deny }) {
  for (const comp of FICTIONAL_COMPANIES) {
    if (!catalog.companies.some(c => c.id === comp.id)) {
      catalog.companies.push({ id: comp.id, label: comp.label, active: true, revision: 1 });
    }
  }
  const extraPairs = [
    { company: 'SYNTHETIC-MPF-A2', store: 'SYNTHETIC-BE02-STORE-1' },
    { company: 'SYNTHETIC-MPF-C', store: 'SYNTHETIC-BE02-STORE-1' },
    { company: 'SYNTHETIC-MPF-D', store: 'SYNTHETIC-BE02-STORE-2' },
    { company: 'SYNTHETIC-MPF-RO', store: 'SYNTHETIC-BE02-STORE-2' },
  ];
  for (const pair of extraPairs) {
    if (!catalog.company_stores.some(p => p.company === pair.company && p.store === pair.store)) {
      catalog.company_stores.push({ ...pair, active: true, revision: 1 });
    }
    if (hr) {
      if (!ctx.scope_pairs.some(p => p.company === pair.company && p.store === pair.store)) {
        ctx.scope_pairs.push({
          company: pair.company,
          store: pair.store,
          can_read: true,
          can_publish: pair.company !== 'SYNTHETIC-MPF-RO',
          can_manage_grants: false,
        });
      }
      const baseCaps = pair.company === 'SYNTHETIC-MPF-RO'
        ? ['employment.read', 'people.review']
        : ['people.review', 'employment.read', 'employment.change', 'employment.publish', 'employee.payroll.full', 'payroll.calculate'];
      if (!ctx.ui_grants.some(g => g.company === pair.company && g.store === pair.store)) {
        ctx.ui_grants.push({ role: 'hr', company: pair.company, store: pair.store, capabilities: baseCaps });
      }
    }
  }
  if (hr || admin) {
    const configurableIds = FICTIONAL_COMPANIES.filter(c => c.can_configure).map(c => c.id);
    ctx.settings_access.signing_company_ids = [...new Set([...(ctx.settings_access.signing_company_ids || []), ...configurableIds])];
  }

  // Three AIA VC companies with distinct accounts, one BCT PC company, one unconfigured, one read-only (zero pdf_base64 stored!)
  const defaultMpfConfigs = {
    'SYNTHETIC-BE02-A': {
      record_revision: 2,
      settings: [
        {
          template: 'VC',
          plan: PLAN_LABELS.VC,
          effective_from: '2026-10-01',
          employer: '示例機構甲',
          employer_en: 'Demo Organization A Limited',
          employer_account: '0018-4920',
          payroll_group: '海棠組（甲）-01',
          source_form: 'VC-REEA-26V1',
          output_form: 'VC-REEA-26V2',
          source_hash: '18a4920f'.repeat(8),
        },
        {
          template: 'VC',
          plan: PLAN_LABELS.VC,
          effective_from: '2027-02-01',
          employer: '示例機構甲',
          employer_en: 'Demo Organization A Limited',
          employer_account: '0018-4920',
          payroll_group: '海棠組（乙）-02',
          source_form: 'VC-REEA-26V2',
          output_form: 'VC-REEA-26V2',
          source_hash: '27b4920f'.repeat(8),
        },
      ],
    },
    'SYNTHETIC-BE02-B': {
      record_revision: 1,
      settings: [
        {
          template: 'VC',
          plan: PLAN_LABELS.VC,
          effective_from: '2026-11-01',
          employer: '示例機構乙',
          employer_en: 'Demo Organization B Limited',
          employer_account: '0093-7715',
          payroll_group: '灣景組（門市）',
          source_form: 'VC-REEA-26V2',
          output_form: 'VC-REEA-26V2',
          source_hash: '93c7715a'.repeat(8),
        },
      ],
    },
    'SYNTHETIC-MPF-A2': {
      record_revision: 1,
      settings: [
        {
          template: 'VC',
          plan: PLAN_LABELS.VC,
          effective_from: '2026-10-15',
          employer: '沐橋餐飲管理（香港）有限公司',
          employer_en: 'Meadowbridge Catering Management (Hong Kong) International Holdings Limited',
          employer_account: '0065-8240',
          payroll_group: '中環海棠組（A2）',
          source_form: 'VC-REEA-26V1',
          output_form: 'VC-REEA-26V2',
          source_hash: '65e8240c'.repeat(8),
        },
      ],
    },
    'SYNTHETIC-MPF-C': {
      record_revision: 0,
      settings: [],
    },
    'SYNTHETIC-MPF-D': {
      record_revision: 1,
      settings: [
        {
          template: 'PC',
          plan: PLAN_LABELS.PC,
          effective_from: '2026-09-15',
          employer: '星嶼烘焙集團有限公司',
          employer_en: 'Starlet Bakery Group (Hong Kong) Limited',
          employer_account: '8800-3109',
          payroll_group: '烘焙組（九龍）-B2',
          source_form: 'PC-REEA-26V1',
          output_form: 'PC-REEA-26V2',
          source_hash: '88d3109b'.repeat(8),
        },
      ],
    },
    'SYNTHETIC-MPF-RO': {
      record_revision: 1,
      settings: [],
    },
  };
  const mpfConfigs = saved.mpfConfigs ??= structuredClone(defaultMpfConfigs);

  const fictionalRosterSpecs = [
    {
      employment_id: 'MPF-EMP-108',
      person_id: 'MPF-PER-108',
      employee_no: 'MB-108',
      display_name: '歐陽芷晴',
      english_name: 'AU YEUNG TSZ CHING ALEXANDRA CHRISTINA',
      company: 'SYNTHETIC-MPF-A2',
      store: 'SYNTHETIC-BE02-STORE-1',
      position: '高級樓面主任',
      employment_type: 'Full-time',
      start_date: '2026-11-12',
      gender: 'Female',
      date_of_birth: '1997-04-19',
      phone: '9123 4501',
      email: 'alexandra.auyeung@demo.invalid',
      address: '香港中環示例道 18 號海棠大廈 12 樓 A 室',
      ambiguous_surname: true,
    },
    {
      employment_id: 'MPF-EMP-208',
      person_id: 'MPF-PER-108',
      employee_no: 'BV-208',
      display_name: '歐陽芷晴',
      english_name: 'AU YEUNG, TSZ CHING ALEXANDRA',
      company: 'SYNTHETIC-BE02-B',
      store: 'SYNTHETIC-BE02-STORE-2',
      position: '跨店餐飲顧問',
      employment_type: 'Part-time',
      start_date: '2026-12-02',
      gender: 'Female',
      date_of_birth: '1997-04-19',
      phone: '9123 4501',
      email: 'alexandra.auyeung@demo.invalid',
      address: '香港中環示例道 18 號海棠大廈 12 樓 A 室',
      ambiguous_surname: false,
    },
    {
      employment_id: 'MPF-EMP-204',
      person_id: 'MPF-PER-204',
      employee_no: 'SB-204',
      display_name: '陳樂棠',
      english_name: 'CHAN, LOK TONG',
      company: 'SYNTHETIC-MPF-D',
      store: 'SYNTHETIC-BE02-STORE-2',
      position: '烘焙師',
      employment_type: 'Full-time',
      start_date: '2026-11-01',
      gender: 'Male',
      date_of_birth: '1995-08-11',
      phone: '9234 5602',
      email: 'loktong.chan@demo.invalid',
      address: '九龍旺角星嶼街 8 號 5 樓 B 室',
      ambiguous_surname: false,
    },
    {
      employment_id: 'MPF-EMP-305',
      person_id: 'MPF-PER-305',
      employee_no: 'BV-305',
      display_name: '司徒嘉禾',
      english_name: 'SZETO KA WO',
      company: 'SYNTHETIC-BE02-B',
      store: 'SYNTHETIC-BE02-STORE-2',
      position: '廚務領班',
      employment_type: 'Full-time',
      start_date: '2026-10-18',
      gender: 'Male',
      date_of_birth: '1993-02-25',
      phone: '9345 6703',
      email: 'kawo.szeto@demo.invalid',
      address: '香港灣仔榕景路 33 號 9 樓 C 室',
      ambiguous_surname: true,
    },
    {
      employment_id: 'MPF-EMP-401',
      person_id: 'MPF-PER-401',
      employee_no: 'TW-401',
      display_name: '林知晴',
      english_name: 'LAM, CHI CHING',
      company: 'SYNTHETIC-MPF-C',
      store: 'SYNTHETIC-BE02-STORE-1',
      position: '品質主任',
      employment_type: 'Full-time',
      start_date: '2026-11-28',
      gender: 'Female',
      date_of_birth: '1998-11-05',
      phone: '9456 7804',
      email: 'chiching.lam@demo.invalid',
      address: '九龍觀塘桐灣道 66 號 3 樓',
      ambiguous_surname: false,
    },
    {
      employment_id: 'MPF-EMP-112',
      person_id: 'MPF-PER-112',
      employee_no: 'MB-112',
      display_name: '何允行',
      english_name: 'HO, WAN HANG',
      company: 'SYNTHETIC-BE02-A',
      store: 'SYNTHETIC-BE02-STORE-1',
      position: '侍應',
      employment_type: 'Full-time',
      start_date: '2026-11-20',
      gender: 'Male',
      date_of_birth: '1999-07-14',
      phone: '9567 8905',
      email: 'wanhang.ho@demo.invalid',
      address: '香港西環示例街 21 號',
      ambiguous_surname: false,
    },
    {
      employment_id: 'MPF-EMP-501',
      person_id: 'MPF-PER-501',
      employee_no: 'CS-501',
      display_name: '梁昕朗',
      english_name: 'LEUNG, YAN LONG',
      company: 'SYNTHETIC-MPF-RO',
      store: 'SYNTHETIC-BE02-STORE-2',
      position: '倉務協調員',
      employment_type: 'Full-time',
      start_date: '2026-11-15',
      gender: 'Male',
      date_of_birth: '1994-05-30',
      phone: '9678 9006',
      email: 'yanlong.leung@demo.invalid',
      address: '新界葵涌澄海街 10 號',
      ambiguous_surname: false,
    },
    {
      employment_id: 'MPF-EMP-102',
      person_id: 'MPF-PER-102',
      employee_no: 'MB-102',
      display_name: '周亦晨',
      english_name: 'CHOW, YIK SHAN',
      company: 'SYNTHETIC-BE02-A',
      store: 'SYNTHETIC-BE02-STORE-1',
      position: '資深侍應',
      employment_type: 'Full-time',
      start_date: '2026-09-10',
      gender: 'Male',
      date_of_birth: '1996-01-22',
      phone: '9789 0107',
      email: 'yikshan.chow@demo.invalid',
      address: '香港北角示例道 90 號',
      ambiguous_surname: false,
    },
    {
      employment_id: 'MPF-EMP-309',
      person_id: 'MPF-PER-309',
      employee_no: 'BV-309',
      display_name: '方栩寧',
      english_name: 'FONG, HUI NING',
      company: 'SYNTHETIC-BE02-B',
      store: 'SYNTHETIC-BE02-STORE-2',
      position: '兼職店務員',
      employment_type: 'Part-time',
      start_date: '2026-10-02',
      gender: 'Female',
      date_of_birth: '2001-09-03',
      phone: '9890 1208',
      email: 'huining.fong@demo.invalid',
      address: '香港銅鑼灣示例坊 5 號',
      ambiguous_surname: false,
    },
  ];

  const rosterLookup = new Map(fictionalRosterSpecs.map(spec => [spec.employment_id, spec]));
  for (const spec of fictionalRosterSpecs) {
    if (examples.some(entry => entry.person.employment_id === spec.employment_id)) continue;
    const person = {
      employment_id: spec.employment_id,
      person_id: spec.person_id,
      employee_no: spec.employee_no,
      display_name: spec.display_name,
      company: spec.company,
      store: spec.store,
      payer_company: spec.company,
      payment_store: spec.store,
      revision: 1,
      history: [{ dimension: 'employer', company: spec.company, effective_from: spec.start_date, effective_to: null, source_ref: 'signed-contract' }],
      start_date: spec.start_date,
      termination_date: null,
      state: 'active',
      position: spec.position,
      employment_type: spec.employment_type,
    };
    examples.push({
      person,
      profile: {
        employment: {
          company: spec.company,
          store: spec.store,
          position: spec.position,
          employment_type: spec.employment_type,
          start_date: spec.start_date,
          effective_on: spec.start_date,
          termination_date: null,
        },
        pay: { pay_basis: spec.employment_type === 'Part-time' ? 'hourly' : 'monthly', salary: spec.employment_type === 'Part-time' ? '72' : '19800', allowance: '600', daily_net_hours: '8', daily_rest_hours: '1', effective_on: spec.start_date },
        bank: { status: 'verified', account: '0000881201', bank_name: '示例銀行', revision: 1, holder: spec.english_name },
        contact: {
          document_last4: spec.employee_no.slice(-3) + '1',
          identity: 'Z88' + spec.employee_no.replace(/\D/g, '').padStart(4, '0') + '(3)',
          english_name: spec.english_name,
          date_of_birth: spec.date_of_birth,
          gender: spec.gender,
          phone: spec.phone,
          email: spec.email,
          address: spec.address,
          emergency_name: '示例家屬',
          emergency_phone: '9000 1122',
        },
        mpf: { plan: '', member_status: '待辦理', document_type: 'HKID', effective_on: spec.start_date, evidence_ref: '' },
        dingtalk: {},
        other: {},
      },
      documents: ['contract', 'identity', 'bank', 'address'],
      contract: 'DEMO-CONTRACT-' + spec.employment_id,
      syntheticIdentity: 'DEMO-ID-' + spec.employment_id,
    });
  }

  const todayStr = day();
  function addDays(base, delta) {
    return new Date(Date.parse(base + 'T00:00:00Z') + delta * 86400000).toISOString().slice(0, 10);
  }
  const baseEmployee = firstStaff?.person || {
    employment_id: 'SYNTHETIC-EMP-001',
    person_id: 'SYNTHETIC-PERSON-001',
    employee_no: 'EMP-001',
    display_name: '示例員工',
    company: 'SYNTHETIC-BE02-A',
    store: 'SYNTHETIC-BE02-STORE-1',
    start_date: addDays(todayStr, -40),
    employment_type: 'Full-time',
  };

  const defaultMatters = [
    {
      item_id: 'DEMO-MPF-01',
      employee_name: baseEmployee.display_name,
      employee_no: baseEmployee.employee_no,
      revision: 1,
      binding: { person_id: baseEmployee.person_id || 'SYNTHETIC-PERSON-001', company: baseEmployee.company, employment_id: baseEmployee.employment_id, contract_id: 'DEMO-CONTRACT-01', contract_revision: 1 },
      store: baseEmployee.store,
      company_name: '示例機構甲',
      employment_type: baseEmployee.employment_type || 'Full-time',
      hired_on: addDays(todayStr, -55),
      due_on: addDays(todayStr, -26),
      legal_deadline: addDays(todayStr, 4),
      status: 'todo',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: null,
      note: '',
      document_ids: [],
    },
    {
      item_id: 'FOLLOWUP-mpf-108',
      employee_name: '歐陽芷晴',
      employee_no: 'MB-108',
      revision: 1,
      binding: { person_id: 'MPF-PER-108', company: 'SYNTHETIC-MPF-A2', employment_id: 'MPF-EMP-108', contract_id: 'DEMO-CONTRACT-MPF-EMP-108', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-1',
      company_name: '沐橋餐飲管理（香港）有限公司',
      employment_type: 'Full-time',
      hired_on: addDays(todayStr, -54),
      due_on: addDays(todayStr, -25),
      legal_deadline: addDays(todayStr, 5),
      status: 'todo',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: null,
      note: '',
      document_ids: [],
    },
    {
      item_id: 'FOLLOWUP-mpf-204',
      employee_name: '陳樂棠',
      employee_no: 'SB-204',
      revision: 2,
      binding: { person_id: 'MPF-PER-204', company: 'SYNTHETIC-MPF-D', employment_id: 'MPF-EMP-204', contract_id: 'DEMO-CONTRACT-MPF-EMP-204', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-2',
      company_name: '星嶼烘焙集團有限公司',
      employment_type: 'Full-time',
      hired_on: addDays(todayStr, -48),
      due_on: addDays(todayStr, -19),
      legal_deadline: addDays(todayStr, 11),
      status: 'submitted',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: addDays(todayStr, -6),
      submission: {
        plan: PLAN_LABELS.PC,
        template: 'PC',
        form: 'REEA-26V2',
        version: 'ver-pc-88d3109b',
        channel: '積金易平台',
        reference: 'EMPF-202612-8831',
      },
      note: 'EMPF-202612-8831',
      document_ids: ['DOC-SUB-204'],
    },
    {
      item_id: 'FOLLOWUP-mpf-305',
      employee_name: '司徒嘉禾',
      employee_no: 'BV-305',
      revision: 3,
      binding: { person_id: 'MPF-PER-305', company: 'SYNTHETIC-BE02-B', employment_id: 'MPF-EMP-305', contract_id: 'DEMO-CONTRACT-MPF-EMP-305', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-2',
      company_name: '示例機構乙',
      employment_type: 'Full-time',
      hired_on: addDays(todayStr, -63),
      due_on: addDays(todayStr, -34),
      legal_deadline: addDays(todayStr, -4),
      status: 'in_progress',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: true,
      occurred_on: addDays(todayStr, -12),
      note: '受託人退回補件：第 III 部基金投資比例合計未達 100%，請員工重新核對簽署。',
      document_ids: ['DOC-RET-305'],
    },
    {
      item_id: 'FOLLOWUP-mpf-401',
      employee_name: '林知晴',
      employee_no: 'TW-401',
      revision: 1,
      binding: { person_id: 'MPF-PER-401', company: 'SYNTHETIC-MPF-C', employment_id: 'MPF-EMP-401', contract_id: 'DEMO-CONTRACT-MPF-EMP-401', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-1',
      company_name: '桐灣食品工坊有限公司',
      employment_type: 'Full-time',
      hired_on: addDays(todayStr, -24),
      due_on: addDays(todayStr, 5),
      legal_deadline: addDays(todayStr, 35),
      status: 'todo',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: null,
      note: '',
      document_ids: [],
    },
    {
      item_id: 'FOLLOWUP-mpf-208',
      employee_name: '歐陽芷晴',
      employee_no: 'BV-208',
      revision: 1,
      binding: { person_id: 'MPF-PER-108', company: 'SYNTHETIC-BE02-B', employment_id: 'MPF-EMP-208', contract_id: 'DEMO-CONTRACT-MPF-EMP-208', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-2',
      company_name: '示例機構乙',
      employment_type: 'Part-time',
      hired_on: addDays(todayStr, -18),
      due_on: addDays(todayStr, 11),
      legal_deadline: addDays(todayStr, 41),
      status: 'todo',
      applicability: 'unknown',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: null,
      note: '',
      document_ids: [],
    },
    {
      item_id: 'FOLLOWUP-mpf-112',
      employee_name: '何允行',
      employee_no: 'MB-112',
      revision: 1,
      binding: { person_id: 'MPF-PER-112', company: 'SYNTHETIC-BE02-A', employment_id: 'MPF-EMP-112', contract_id: 'DEMO-CONTRACT-MPF-EMP-112', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-1',
      company_name: '示例機構甲',
      employment_type: 'Full-time',
      hired_on: addDays(todayStr, -31),
      due_on: addDays(todayStr, -2),
      legal_deadline: addDays(todayStr, 28),
      status: 'needs_verification',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: true,
      overdue: false,
      occurred_on: null,
      note: '入職日期曾作修訂，待花名冊重核。',
      document_ids: [],
    },
    {
      item_id: 'FOLLOWUP-mpf-501',
      employee_name: '梁昕朗',
      employee_no: 'CS-501',
      revision: 1,
      binding: { person_id: 'MPF-PER-501', company: 'SYNTHETIC-MPF-RO', employment_id: 'MPF-EMP-501', contract_id: 'DEMO-CONTRACT-MPF-EMP-501', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-2',
      company_name: '澄海物流支援有限公司',
      employment_type: 'Full-time',
      hired_on: addDays(todayStr, -36),
      due_on: addDays(todayStr, -7),
      legal_deadline: addDays(todayStr, 23),
      status: 'todo',
      applicability: 'applicable',
      can_submit: false,
      needs_recheck: false,
      overdue: false,
      occurred_on: null,
      note: '',
      document_ids: [],
    },
    {
      item_id: 'FOLLOWUP-mpf-102',
      employee_name: '周亦晨',
      employee_no: 'MB-102',
      revision: 4,
      binding: { person_id: 'MPF-PER-102', company: 'SYNTHETIC-BE02-A', employment_id: 'MPF-EMP-102', contract_id: 'DEMO-CONTRACT-MPF-EMP-102', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-1',
      company_name: '示例機構甲',
      employment_type: 'Full-time',
      hired_on: '2026-10-01',
      due_on: '2026-10-30',
      legal_deadline: '2026-11-29',
      status: 'completed',
      applicability: 'applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: '2026-10-18',
      submission: {
        plan: PLAN_LABELS.VC,
        template: 'VC',
        form: 'REEA-26V2',
        version: 'ver-vc-18a4920f',
        channel: '郵寄',
        reference: 'HKP-REG-774120',
      },
      enrolment: {
        plan: PLAN_LABELS.VC,
        member_account: '0184-992031',
        effective_on: '2026-10-25',
      },
      note: '受託人開通確認書 #AIA-20261025-31',
      document_ids: ['DOC-OPEN-102'],
    },
    {
      item_id: 'FOLLOWUP-mpf-309',
      employee_name: '方栩寧',
      employee_no: 'BV-309',
      revision: 2,
      binding: { person_id: 'MPF-PER-309', company: 'SYNTHETIC-BE02-B', employment_id: 'MPF-EMP-309', contract_id: 'DEMO-CONTRACT-MPF-EMP-309', contract_revision: 1 },
      store: 'SYNTHETIC-BE02-STORE-2',
      company_name: '示例機構乙',
      employment_type: 'Part-time',
      hired_on: '2026-10-02',
      due_on: '2026-10-31',
      legal_deadline: '2026-11-30',
      status: 'not_applicable',
      applicability: 'not_applicable',
      can_submit: true,
      needs_recheck: false,
      overdue: false,
      occurred_on: '2026-10-20',
      note: '短期兼職合約受僱少於 60 日（非臨時僱員法定豁免）',
      document_ids: [],
    },
  ];
  const mpfMatters = saved.mpfMatters ??= structuredClone(defaultMatters);
  const mpfPreviews = new Map();
  const mpfReceipts = new Map();

  function activeSettingFor(companyId, onDate = day()) {
    const config = mpfConfigs[companyId];
    if (!config || !Array.isArray(config.settings)) return null;
    const eligible = [...config.settings]
      .filter(s => s.effective_from <= onDate)
      .sort((a, b) => a.effective_from.localeCompare(b.effective_from));
    return eligible.at(-1) || null;
  }

  function settingVersion(companyId, setting) {
    return `ver-${setting.template.toLowerCase()}-${companyId}-${setting.effective_from}-${setting.source_hash.slice(0, 12)}`;
  }

  if (typeof window !== 'undefined') {
    const sampleAccountByCompany = {
      'SYNTHETIC-BE02-A': { account: '0018-4920', group: '海棠組（甲）-01', bctAccount: '8818-4920', bctGroup: '海棠烘焙組（B1）' },
      'SYNTHETIC-BE02-B': { account: '0093-7715', group: '灣景組（門市）', bctAccount: '8893-7715', bctGroup: '灣景組（BCT）' },
      'SYNTHETIC-MPF-A2': { account: '0065-8240', group: '中環海棠組（A2）', bctAccount: '8865-8240', bctGroup: '沐橋組（BCT）' },
      'SYNTHETIC-MPF-C': { account: '0042-8806', group: '工坊組（觀塘）-03', bctAccount: '8842-8806', bctGroup: '桐灣組（BCT）' },
      'SYNTHETIC-MPF-D': { account: '0076-5120', group: '星嶼友邦組-01', bctAccount: '8800-3109', bctGroup: '烘焙組（九龍）-B2' },
    };
    window.__webiteMpfDemoSamples = (companyId) => {
      const comp = FICTIONAL_COMPANIES.find(c => c.id === companyId);
      if (!comp || !comp.can_configure) return [];
      const preset = sampleAccountByCompany[companyId] || { account: '0055-1234', group: '門市組-01', bctAccount: '8855-1234', bctGroup: '門市組-B1' };
      const makeSample = (id, label, filename, meta, effective_from) => {
        const bytes = buildSyntheticPdfBytes([
          'SYNTHETIC MPF EMPLOYER TEMPLATE - FICTIONAL DEMO ONLY',
          `Form: ${meta.source_form || 'INVALID'}`,
          `Employer EN: ${meta.employer_en || ''}`,
          `Account: ${meta.employer_account || ''}`,
        ], meta);
        return { id, label, filename, pdf_base64: bytesToBase64(bytes), ...(effective_from ? { effective_from } : {}) };
      };
      return [
        makeSample(
          'valid-vc',
          `本司友邦原表（VC 26V1 → 26V2 · 帳號 ${preset.account}）`,
          `${comp.code}-AIA-VC-REEA-26V1.pdf`,
          {
            kind: 'valid',
            template: 'VC',
            source_form: 'VC-REEA-26V1',
            employer: comp.legal_name_zh,
            employer_en: comp.legal_name_en,
            employer_account: preset.account,
            payroll_group: preset.group,
          }
        ),
        makeSample(
          'valid-pc',
          `本司銀聯 BCT 原表（PC 26V1 → 26V2 · 帳號 ${preset.bctAccount}）`,
          `${comp.code}-BCT-PC-REEA-26V1.pdf`,
          {
            kind: 'valid',
            template: 'PC',
            source_form: 'PC-REEA-26V1',
            employer: comp.legal_name_zh,
            employer_en: comp.legal_name_en,
            employer_account: preset.bctAccount,
            payroll_group: preset.bctGroup,
          }
        ),
        makeSample(
          'future-vc',
          '未來生效版本（2027-03-01 新組別）',
          `${comp.code}-AIA-2027Q1.pdf`,
          {
            kind: 'valid',
            template: 'VC',
            source_form: 'VC-REEA-26V2',
            employer: comp.legal_name_zh,
            employer_en: comp.legal_name_en,
            employer_account: preset.account,
            payroll_group: preset.group + '（新年度）',
          },
          '2027-03-01'
        ),
        makeSample(
          'mismatch',
          '錯配他司原表（測試攔截）',
          'OTHER-CORP-VC-REEA-26V2.pdf',
          {
            kind: 'valid',
            template: 'VC',
            source_form: 'VC-REEA-26V2',
            employer: '遠洋示例貿易（香港）有限公司',
            employer_en: 'Oceanic Example Trading (HK) Limited',
            employer_account: '0099-0011',
            payroll_group: '總部組',
          }
        ),
        makeSample(
          'incomplete',
          '缺漏欄位原表（測試缺組別／帳號）',
          `${comp.code}-INCOMPLETE.pdf`,
          {
            kind: 'valid',
            template: 'VC',
            source_form: 'VC-REEA-26V2',
            employer: comp.legal_name_zh,
            employer_en: comp.legal_name_en,
            employer_account: '',
            payroll_group: '',
          }
        ),
      ];
    };
  }

  async function parseInspectSetting(companyId, content) {
    const comp = FICTIONAL_COMPANIES.find(c => c.id === companyId);
    if (!comp || !comp.can_configure || !(hr || admin)) return { error: 'RESOURCE_UNAVAILABLE' };
    if (!content || typeof content !== 'object' || Object.keys(content).some(k => !['pdf_base64', 'effective_from'].includes(k))) {
      return { error: 'VALIDATION_ERROR' };
    }
    const { pdf_base64, effective_from } = content;
    if (typeof effective_from !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(effective_from)) return { error: 'VALIDATION_ERROR' };
    if (typeof pdf_base64 !== 'string' || !pdf_base64 || pdf_base64.length > 4194308) return { error: 'MPF_SOURCE_INVALID' };
    let decodedText = '';
    let rawBytes;
    try {
      const bin = atob(pdf_base64);
      if (bin.length > 3 * 1024 * 1024) return { error: 'MPF_SOURCE_INVALID' };
      rawBytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      decodedText = new TextDecoder('utf-8', { fatal: false }).decode(rawBytes.slice(0, 4096));
    } catch {
      return { error: 'MPF_SOURCE_INVALID' };
    }
    if (!decodedText.startsWith('%PDF-')) return { error: 'MPF_SOURCE_INVALID' };

    let meta = null;
    const markerMatch = decodedText.match(/%WEBITE-SYNTHETIC-MPF:([^\r\n]+)/);
    if (markerMatch) {
      try { meta = JSON.parse(decodeURIComponent(markerMatch[1])); } catch { return { error: 'MPF_SOURCE_INVALID' }; }
    } else {
      meta = {
        template: decodedText.includes('PC-REEA') ? 'PC' : 'VC',
        source_form: decodedText.includes('PC-REEA') ? 'PC-REEA-26V2' : 'VC-REEA-26V2',
        employer: comp.legal_name_zh,
        employer_en: comp.legal_name_en,
        employer_account: '0068-2410',
        payroll_group: '自選檔案組（甲）-01',
      };
    }

    if (!meta || !['VC', 'PC'].includes(meta.template)) return { error: 'MPF_SOURCE_INVALID' };
    if (!meta.employer || !meta.employer_en || !meta.employer_account || !meta.payroll_group) {
      return { error: 'MPF_EMPLOYER_INCOMPLETE' };
    }
    if (
      normalizeLegalName(meta.employer) !== normalizeLegalName(comp.legal_name_zh) ||
      (comp.legal_name_en && normalizeLegalName(meta.employer_en) !== normalizeLegalName(comp.legal_name_en))
    ) {
      return { error: 'MPF_EMPLOYER_MISMATCH' };
    }
    const source_hash = await sha256Hex(rawBytes);
    const output_form = `${meta.template}-REEA-26V2`;
    return {
      setting: {
        template: meta.template,
        plan: PLAN_LABELS[meta.template],
        effective_from,
        employer: meta.employer,
        employer_en: meta.employer_en,
        employer_account: meta.employer_account,
        payroll_group: meta.payroll_group,
        source_form: meta.source_form || output_form,
        output_form,
        source_hash,
      },
      output_form,
    };
  }

  function buildFormMetadata(companyId, employmentId) {
    if (!(hr || admin)) return { error: 'FORBIDDEN' };
    const matter = mpfMatters.find(m => m.binding.company === companyId && m.binding.employment_id === employmentId);
    if (!matter || !matter.can_submit) return { error: 'FORBIDDEN' };
    const setting = activeSettingFor(companyId);
    if (!setting) return { error: 'MPF_TEMPLATE_MISSING' };
    const spec = rosterLookup.get(employmentId);
    const name = spec?.display_name || matter.employee_name;
    const english_name = spec?.english_name || 'DEMO, STAFF';
    const missing = [];
    if (spec?.ambiguous_surname) {
      missing.push('中文姓及名', '英文姓及名');
    }
    return {
      data: {
        version: settingVersion(companyId, setting),
        plan: PLAN_LABELS[setting.template] || setting.plan,
        template: setting.template,
        employer: setting.employer,
        employer_en: setting.employer_en,
        account_suffix: String(setting.employer_account).slice(-4),
        source_form: setting.source_form,
        output_form: setting.output_form || `${setting.template}-REEA-26V2`,
        missing,
        name,
        english_name,
      },
      setting,
      spec,
    };
  }

  function worklistItems() {
    if (!(hr || admin)) return [];
    return mpfMatters
      .filter(m => m.can_submit && !['completed', 'not_applicable'].includes(m.status))
      .slice(0, 2)
      .map(m => ({
        domain: 'personnel_followups',
        case_id: m.item_id,
        company: m.binding.company,
        store: m.store,
        employment_id: m.binding.employment_id,
        owner: 'hr',
        stage: m.status,
        revision: m.revision,
        due_on: m.legal_deadline,
        due: !!m.overdue,
        source: { method: 'webite_hr.personnel_followups.query', args: { kind: 'mpf_enrolment', item_id: m.item_id } },
      }));
  }

  function readMpf(method, q) {
    if (method === 'organization_masters.company_settings') {
      if (!(hr || admin)) return undefined;
      return {
        environment: 'synthetic_only',
        can_create: false,
        requires_step_up: false,
        access: {
          company_management: true,
          signing_company_ids: FICTIONAL_COMPANIES.filter(c => c.can_configure).map(c => c.id),
        },
        records: FICTIONAL_COMPANIES.map(c => ({
          id: c.id,
          kind: 'company',
          label: c.label,
          active: true,
          revision: 1,
          code: c.code,
          abbr: c.abbr,
          effective_from: c.effective_from,
          legal_name_zh: c.legal_name_zh,
          legal_name_en: c.legal_name_en,
          can_manage: c.can_manage,
          can_configure: c.can_configure,
          configuration_revision: mpfConfigs[c.id]?.record_revision ?? 0,
          assets: { seal: false, signature: false },
        })),
      };
    }

    if (method === 'onboarding.configuration' && q.view === 'mpf') {
      const comp = FICTIONAL_COMPANIES.find(c => c.id === q.company);
      if (!(hr || admin) || !comp || !comp.can_configure) return null;
      const cfg = mpfConfigs[q.company] || { record_revision: 0, settings: [] };
      return { record_revision: cfg.record_revision, settings: structuredClone(cfg.settings) };
    }

    if (method === 'personnel_followups.query' && q.kind === 'mpf_enrolment') {
      if (manager) return null;
      if (!(hr || admin)) return null;
      const filtered = mpfMatters.filter(m =>
        (!q.company || m.binding.company === q.company) &&
        (!q.employment || m.binding.employment_id === q.employment)
      );
      const offset = Number(q.offset) || 0;
      const limit = Number(q.limit) || 200;
      const sliced = filtered.slice(offset, offset + limit).map(m => structuredClone(m));
      if (!q.employment && offset === 0 && sliced.length > 0 && sliced[0].revision > 0) {
        sliced.push({ ...structuredClone(sliced[0]), revision: Math.max(0, sliced[0].revision - 1) });
      }
      const labels = q.labels
        ? {
            companies: FICTIONAL_COMPANIES.map(c => ({ id: c.id, label: c.label })),
            stores: catalog.stores.map(s => ({ id: s.id, label: s.label })),
          }
        : undefined;
      return { items: sliced, ...(labels ? { labels } : {}) };
    }

    if (method === 'personnel_followups.mpf_form') {
      const res = buildFormMetadata(q.company, q.employment);
      if (res.error) return { __deny: res.error };
      return res.data;
    }

    if (method === 'personnel_followups.document') {
      if (!(hr || admin)) return { __deny: 'FORBIDDEN' };
      const matter = mpfMatters.find(m => m.item_id === q.item_id);
      if (!matter || !matter.can_submit || !matter.document_ids?.includes(q.document_id)) return { __deny: 'RESOURCE_UNAVAILABLE' };
      const bytes = buildSyntheticPdfBytes([
        'SYNTHETIC MPF SUPPORTING EVIDENCE - FICTIONAL DEMO',
        `Matter: ${matter.item_id} (${matter.employee_no})`,
        `Document ID: ${q.document_id}`,
        `Recorded Note: ${matter.note || 'N/A'}`,
      ]);
      return new Response(bytes, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${q.document_id}.pdf"`,
        },
      });
    }

    if (method === 'payroll_payment_export.history') {
      return { items: [], next_offset: null };
    }

    if (method === 'mpf_bills.query') {
      return { company: q.company || '', contribution_period: q.contribution_period || '', bills: [] };
    }

    return undefined;
  }

  async function writeMpf(method, body) {
    if (method === 'onboarding.configuration' && ['mpf_forms_inspect', 'mpf_forms_save'].includes(body.action)) {
      const key = body.idempotency_key;
      if (!key) return deny('VALIDATION_ERROR');
      if (mpfReceipts.has(key)) return ok({ ...mpfReceipts.get(key), replayed: true });
      const cfg = mpfConfigs[body.company];
      if (!cfg) return deny('RESOURCE_UNAVAILABLE');
      if (body.expected_revision !== cfg.record_revision) return deny('REVISION_CONFLICT');

      if (body.action === 'mpf_forms_inspect') {
        const parsed = await parseInspectSetting(body.company, body.content);
        if (parsed.error) return deny(parsed.error);
        return ok({
          record_revision: cfg.record_revision,
          setting: parsed.setting,
          output_form: parsed.output_form,
        });
      }

      const content = body.content;
      if (!content || typeof content !== 'object') return deny('VALIDATION_ERROR');
      const keys = Object.keys(content);
      if (keys.length !== 3 || keys.some(k => !['pdf_base64', 'effective_from', 'source_hash'].includes(k))) {
        return deny('VALIDATION_ERROR');
      }
      const parsed = await parseInspectSetting(body.company, {
        pdf_base64: content.pdf_base64,
        effective_from: content.effective_from,
      });
      if (parsed.error) return deny(parsed.error);
      if (parsed.setting.source_hash !== content.source_hash) return deny('DOCUMENT_SOURCE_CHANGED');

      cfg.settings = cfg.settings
        .filter(s => s.effective_from !== parsed.setting.effective_from)
        .concat(parsed.setting)
        .sort((a, b) => a.effective_from.localeCompare(b.effective_from));
      cfg.record_revision += 1;
      const receipt = { revision: cfg.record_revision };
      mpfReceipts.set(key, receipt);
      persist();
      return ok(receipt);
    }

    if (method === 'personnel_followups.mpf_form') {
      const requiredKeys = ['company', 'employment', 'kind', 'version', 'surname', 'english_surname'];
      if (Object.keys(body).length !== 6 || requiredKeys.some(k => typeof body[k] !== 'string' || body[k].length > 200)) {
        return deny('VALIDATION_ERROR');
      }
      if (!['form', 'guide'].includes(body.kind)) return deny('VALIDATION_ERROR');
      const res = buildFormMetadata(body.company, body.employment);
      if (res.error) return deny(res.error);
      if (body.version !== res.data.version) return deny('MPF_TEMPLATE_MISMATCH');

      const fullZh = res.data.name || '';
      const fullEn = (res.data.english_name || '').toUpperCase().trim();
      if (body.surname) {
        if (!fullZh.startsWith(body.surname) || fullZh === body.surname) return deny('IDENTITY_SOURCE_CONFLICT');
      }
      if (body.english_surname) {
        const prefix = body.english_surname.toUpperCase().trim();
        if (!fullEn.replace(',', '').startsWith(prefix + ' ')) return deny('IDENTITY_SOURCE_CONFLICT');
      }

      const code = res.data.output_form || `${res.setting.template}-REEA-26V2`;
      const empNo = res.spec?.employee_no || body.employment;
      const filename = body.kind === 'guide' ? `${code}-employee-guide.pdf` : `${code}-${empNo}-prefilled.pdf`;
      const bytes = buildSyntheticPdfBytes(
        body.kind === 'guide'
          ? [
              `EMPLOYEE MPF FILLING GUIDE (${code}) - FICTIONAL DEMO`,
              `Scheme: ${res.setting.template} (${res.setting.employer_en})`,
              'Step 1: Verify prefilled employer account & personal particulars.',
              'Step 2: Fill residential address & tax residency self-certification.',
              'Step 3: Choose constituent fund allocation percentages totaling 100%.',
              'Step 4: Sign in ink on the member signature box and return to HR.',
            ]
          : [
              `PREFILLED MPF MEMBER ENROLMENT FORM (${code}) - FICTIONAL DEMO`,
              `Employer EN: ${res.setting.employer_en}`,
              `Employer Account: ${res.setting.employer_account} | Group: ${res.setting.payroll_group}`,
              `Employee: ${empNo} | EN: ${fullEn}`,
              `Split Surname EN: ${body.english_surname || '(Paper fill / existing)'}`,
              'Left blank for employee on paper: Address, Tax Residency, Fund %, Signature',
            ]
      );
      return new Response(bytes, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    }

    if (method === 'personnel_followups.preview') {
      if (body.source === 'roster') return undefined;
      if (!(hr || admin)) return deny('FORBIDDEN');
      if (body.source !== 'manual' || !Array.isArray(body.rows) || body.rows.length !== 1) return deny('VALIDATION_ERROR');
      const change = body.rows[0];
      const matter = mpfMatters.find(
        m => m.binding.company === change.binding?.company && m.binding.employment_id === change.binding?.employment_id
      );
      const evaluate = () => {
        if (!matter || !matter.can_submit) return 'FORBIDDEN';
        if (matter.revision !== change.expected_revision) return 'REVISION_CONFLICT';
        if (['completed', 'not_applicable'].includes(matter.status)) return 'MPF_ALREADY_CLOSED';
        const todayNow = day();
        const joined = matter.hired_on || '2020-01-01';

        if (change.status === 'not_applicable') {
          if (matter.applicability === 'applicable') return 'VALIDATION_ERROR';
          if (!(change.note || '').trim()) return 'MPF_EVIDENCE_REQUIRED';
          return null;
        }

        if (change.status === 'submitted') {
          const sent = change.submission;
          const setting = activeSettingFor(matter.binding.company);
          if (!setting) return 'MPF_TEMPLATE_MISSING';
          if (matter.status === 'submitted' || !sent || sent.version !== settingVersion(matter.binding.company, setting)) {
            return 'MPF_TEMPLATE_MISMATCH';
          }
          if (!['郵寄', '親身遞交', '積金易平台'].includes(sent.channel)) return 'VALIDATION_ERROR';
          if (!change.occurred_on || change.occurred_on < joined || change.occurred_on > todayNow || change.enrolment) {
            return 'DATE_SOURCE_CONFLICT';
          }
          if (!(String(sent.reference || '').trim() || change.document)) return 'MPF_EVIDENCE_REQUIRED';
          return null;
        }

        if (change.status === 'in_progress') {
          if (matter.status !== 'submitted' || change.submission || change.occurred_on || change.enrolment) {
            return 'MPF_ORIGINAL_SUBMISSION_REQUIRED';
          }
          if (!((change.note || '').trim() || change.document)) return 'MPF_EVIDENCE_REQUIRED';
          return null;
        }

        if (change.status === 'completed') {
          if (matter.status !== 'submitted' || change.submission || change.occurred_on) {
            return 'MPF_ORIGINAL_SUBMISSION_REQUIRED';
          }
          if (!((change.note || '').trim() || change.document)) return 'MPF_EVIDENCE_REQUIRED';
          const pinnedPlan = matter.submission?.plan || matter.enrolment?.plan;
          const member = change.enrolment;
          if (!member || !pinnedPlan || member.plan !== pinnedPlan || !member.member_account?.trim()) {
            return 'ROSTER_MPF_INVALID';
          }
          if (!member.effective_on || member.effective_on < joined || member.effective_on > todayNow) {
            return 'ROSTER_MPF_INVALID';
          }
          return null;
        }

        return 'VALIDATION_ERROR';
      };

      const err = evaluate();
      const version = 'mpf-prev-' + await sha256Hex(JSON.stringify({ change, rev: matter?.revision ?? -1, err }));
      if (!err) mpfPreviews.set(version, { change: structuredClone(change), matterId: matter.item_id, revision: matter.revision });
      return ok({
        version,
        external_success: false,
        rows: [
          err
            ? { index: 0, error: err }
            : {
                index: 0,
                item_id: matter.item_id,
                revision: matter.revision,
                status: change.status,
                conflicts: [],
                evidence_state: change.document || matter.document_ids?.length ? 'recorded' : 'missing',
                legal_deadline: matter.legal_deadline,
                overdue: !!matter.overdue,
                error: null,
              },
        ],
      });
    }

    if (method === 'personnel_followups.command') {
      if (body.content?.source === 'roster') return undefined;
      if (!(hr || admin)) return deny('FORBIDDEN');
      const key = body.idempotency_key;
      if (!key || body.action !== 'confirm') return deny('VALIDATION_ERROR');
      if (mpfReceipts.has(key)) return ok({ ...mpfReceipts.get(key), replayed: true });
      const content = body.content;
      const cached = mpfPreviews.get(content?.version);
      if (!cached) return deny('PREVIEW_STALE');
      const matter = mpfMatters.find(m => m.item_id === cached.matterId);
      if (!matter || matter.revision !== cached.revision || matter.revision !== body.expected_revision) {
        return deny('REVISION_CONFLICT');
      }
      const change = cached.change;
      if (JSON.stringify(content.rows?.[0]) !== JSON.stringify(change)) return deny('PREVIEW_STALE');

      if (change.status === 'submitted') {
        const setting = activeSettingFor(matter.binding.company);
        if (!setting) return deny('MPF_TEMPLATE_MISSING');
        matter.status = 'submitted';
        matter.occurred_on = change.occurred_on;
        matter.submission = {
          ...change.submission,
          plan: PLAN_LABELS[setting.template] || setting.plan,
          template: setting.template,
          form: 'REEA-26V2',
        };
        delete matter.enrolment;
      } else if (change.status === 'in_progress') {
        matter.status = 'in_progress';
        delete matter.enrolment;
      } else if (change.status === 'completed') {
        matter.status = 'completed';
        matter.enrolment = { ...change.enrolment };
        matter.overdue = false;
        const rosterEntry = [firstStaff, ...examples].find(e => e?.person?.employment_id === matter.binding.employment_id);
        if (rosterEntry?.profile?.mpf) {
          Object.assign(rosterEntry.profile.mpf, {
            plan: change.enrolment.plan,
            member_status: '已開通 (' + change.enrolment.member_account + ')',
            effective_on: change.enrolment.effective_on,
            evidence_ref: change.note || '已核實開通',
          });
        }
      } else if (change.status === 'not_applicable') {
        matter.status = 'not_applicable';
        matter.applicability = 'not_applicable';
        matter.overdue = false;
      }

      if (change.note !== undefined && change.note !== null) matter.note = change.note;
      if (change.document?.name) {
        const docId = 'DOC-' + String(matter.revision + 1) + '-' + matter.employee_no;
        matter.document_ids = [...(matter.document_ids || []), docId];
      }
      matter.revision += 1;
      const receipt = {
        items: [{ item_id: matter.item_id, revision: matter.revision }],
        external_success: false,
        environment: 'be03c3_synthetic_only',
      };
      mpfReceipts.set(key, receipt);
      persist();
      return ok(receipt);
    }

    return undefined;
  }

  return { readMpf, writeMpf, worklistItems };
}
