export default {
 "people.context": {
  "": {
   "environment": "synthetic_only",
   "actor": "demo-hr",
   "csrf_token": "demo",
   "roster_access": {
    "can_export": true,
    "can_edit": true,
    "can_full_export": true,
    "can_request": false,
    "can_review": true
   },
   "account_opening_review": true,
   "settings_access": {
    "company_management": true,
    "signing_company_ids": [
     "SYNTHETIC-BE02-A",
     "SYNTHETIC-BE02-B"
    ],
    "dingtalk_manage": false,
    "business_settings_manage": true,
    "leave_type_company_ids": [
     "SYNTHETIC-BE02-A",
     "SYNTHETIC-BE02-B"
    ],
    "permissions_read": true,
    "permissions_manage": false,
    "sensitive_access_manage": true
   },
   "ui_grants": [
    {
     "role": "hr",
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ]
    },
    {
     "role": "hr",
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ]
    },
    {
     "role": "hr",
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ]
    },
    {
     "role": "hr",
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ]
    }
   ],
   "cost_scope_pairs": [
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1"
    },
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2"
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1"
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2"
    }
   ],
   "cost_company_ids": [
    "SYNTHETIC-BE02-A",
    "SYNTHETIC-BE02-B"
   ],
   "cost_closing_company_ids": [
    "SYNTHETIC-BE02-A",
    "SYNTHETIC-BE02-B"
   ],
   "permission_model": "groups",
   "memberships": [
    {
     "id": "E-HR-SYNTHETIC-BE02-A-SYNTHETIC-BE02-STORE-1",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "b42762810e8c721b5d73a0eb7172d004bb1c2ba6dd477f9fa065b0c39d894648",
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    },
    {
     "id": "E-HR-SYNTHETIC-BE02-A-SYNTHETIC-BE02-STORE-2",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "13f652d0e6cba9de4ad561b3896af5c617900ef7232ecf692a223a0d1ca72e06",
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    },
    {
     "id": "E-HR-SYNTHETIC-BE02-B-SYNTHETIC-BE02-STORE-1",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "109a71f2e32840fbc09fd77fa2dad9138271042f2d6c1c113cd5608085818be8",
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    },
    {
     "id": "E-HR-SYNTHETIC-BE02-B-SYNTHETIC-BE02-STORE-2",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "2abc4a48834d96d1ef82db1ae0181cc186804dd51b85cd39cd30c22e77edd089",
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    }
   ],
   "management_tier": null,
   "employee_binding": "ordinary_hr_scoped_verification; management_administrator_verified",
   "scope_pairs": [
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1",
     "can_read": true,
     "can_publish": false,
     "can_manage_grants": false
    },
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2",
     "can_read": true,
     "can_publish": false,
     "can_manage_grants": false
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1",
     "can_read": true,
     "can_publish": false,
     "can_manage_grants": false
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2",
     "can_read": true,
     "can_publish": false,
     "can_manage_grants": false
    }
   ]
  }
 },
 "organization.catalog": {
  "": {
   "companies": [
    {
     "id": "SYNTHETIC-BE02-A",
     "label": "SYNTHETIC-BE02-A",
     "active": true,
     "revision": 1
    },
    {
     "id": "SYNTHETIC-BE02-B",
     "label": "SYNTHETIC-BE02-B",
     "active": true,
     "revision": 1
    }
   ],
   "stores": [
    {
     "id": "SYNTHETIC-BE02-STORE-1",
     "label": "SYNTHETIC-BE02-STORE-1",
     "kind": "store",
     "active": true,
     "revision": 1
    },
    {
     "id": "SYNTHETIC-BE02-STORE-2",
     "label": "SYNTHETIC-BE02-STORE-2",
     "kind": "store",
     "active": true,
     "revision": 1
    }
   ],
   "positions": [
    {
     "id": "SYNTHETIC-BE02-STORE-POSITION",
     "label": "SYNTHETIC-BE02-STORE-POSITION",
     "category": "store",
     "active": true,
     "revision": 1,
     "eligible_pairs": [
      {
       "company": "SYNTHETIC-BE02-A",
       "store": "SYNTHETIC-BE02-STORE-1"
      },
      {
       "company": "SYNTHETIC-BE02-A",
       "store": "SYNTHETIC-BE02-STORE-2"
      },
      {
       "company": "SYNTHETIC-BE02-B",
       "store": "SYNTHETIC-BE02-STORE-1"
      },
      {
       "company": "SYNTHETIC-BE02-B",
       "store": "SYNTHETIC-BE02-STORE-2"
      }
     ]
    }
   ],
   "company_stores": [
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1",
     "active": true,
     "revision": 1
    },
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2",
     "active": true,
     "revision": 1
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1",
     "active": true,
     "revision": 1
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2",
     "active": true,
     "revision": 1
    }
   ],
   "environment": "synthetic_only"
  }
 },
 "account_opening.cases": {
  "": {
   "applications": [],
   "opened_today": 0,
   "active_codes": 0
  }
 },
 "organization_masters.company_settings": {
  "": {
   "environment": "synthetic_only",
   "records": [
    {
     "id": "SYNTHETIC-BE02-A",
     "kind": "company",
     "label": "SYNTHETIC-BE02-A",
     "active": true,
     "revision": 1,
     "code": "SYNTHETIC-BE02-A",
     "effective_from": "",
     "abbr": "B02A",
     "legal_name_zh": "SYNTHETIC-BE02-A",
     "legal_name_en": "",
     "can_manage": true,
     "can_configure": true,
     "configuration_revision": 0,
     "assets": {
      "seal": false,
      "signature": false
     }
    },
    {
     "id": "SYNTHETIC-BE02-B",
     "kind": "company",
     "label": "SYNTHETIC-BE02-B",
     "active": true,
     "revision": 1,
     "code": "SYNTHETIC-BE02-B",
     "effective_from": "",
     "abbr": "B02B",
     "legal_name_zh": "SYNTHETIC-BE02-B",
     "legal_name_en": "",
     "can_manage": true,
     "can_configure": true,
     "configuration_revision": 0,
     "assets": {
      "seal": false,
      "signature": false
     }
    }
   ],
   "can_create": false,
   "requires_step_up": false,
   "access": {
    "company_management": true,
    "signing_company_ids": [
     "SYNTHETIC-BE02-A",
     "SYNTHETIC-BE02-B"
    ]
   }
  }
 },
 "organization_masters.catalog": {
  "": {
   "version": "dee0d84d9a04853bc85776dfbb6918fc3601de6ccceaa56b4ae55967571c0ecf",
   "environment": "synthetic_only",
   "companies": [
    {
     "id": "SYNTHETIC-BE02-A",
     "kind": "company",
     "label": "SYNTHETIC-BE02-A",
     "active": true,
     "revision": 1,
     "code": "SYNTHETIC-BE02-A",
     "effective_from": "",
     "abbr": "B02A",
     "legal_name_zh": "SYNTHETIC-BE02-A",
     "legal_name_en": ""
    },
    {
     "id": "SYNTHETIC-BE02-B",
     "kind": "company",
     "label": "SYNTHETIC-BE02-B",
     "active": true,
     "revision": 1,
     "code": "SYNTHETIC-BE02-B",
     "effective_from": "",
     "abbr": "B02B",
     "legal_name_zh": "SYNTHETIC-BE02-B",
     "legal_name_en": ""
    }
   ],
   "stores": [
    {
     "id": "SYNTHETIC-BE02-STORE-1",
     "kind": "store",
     "label": "SYNTHETIC-BE02-STORE-1",
     "active": true,
     "revision": 1,
     "code": "SYNTHETIC-BE02-STORE-1",
     "effective_from": "",
     "category": "store",
     "business_line": "hospital",
     "status": "active"
    },
    {
     "id": "SYNTHETIC-BE02-STORE-2",
     "kind": "store",
     "label": "SYNTHETIC-BE02-STORE-2",
     "active": true,
     "revision": 1,
     "code": "SYNTHETIC-BE02-STORE-2",
     "effective_from": "",
     "category": "store",
     "business_line": "hospital",
     "status": "active"
    }
   ],
   "positions": [
    {
     "id": "SYNTHETIC-BE02-STORE-POSITION",
     "kind": "position",
     "label": "SYNTHETIC-BE02-STORE-POSITION",
     "active": true,
     "revision": 1,
     "category": "store",
     "sort_order": 0,
     "scope_pairs": [
      {
       "company": "SYNTHETIC-BE02-A",
       "store": "SYNTHETIC-BE02-STORE-1"
      },
      {
       "company": "SYNTHETIC-BE02-A",
       "store": "SYNTHETIC-BE02-STORE-2"
      },
      {
       "company": "SYNTHETIC-BE02-B",
       "store": "SYNTHETIC-BE02-STORE-1"
      },
      {
       "company": "SYNTHETIC-BE02-B",
       "store": "SYNTHETIC-BE02-STORE-2"
      }
     ]
    }
   ],
   "company_stores": [
    {
     "company": "SYNTHETIC-BE02-A",
     "stores": [
      {
       "store": "SYNTHETIC-BE02-STORE-1",
       "active": true,
       "revision": 1,
       "label": "SYNTHETIC-BE02-STORE-1",
       "store_active": true
      },
      {
       "store": "SYNTHETIC-BE02-STORE-2",
       "active": true,
       "revision": 1,
       "label": "SYNTHETIC-BE02-STORE-2",
       "store_active": true
      }
     ]
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "stores": [
      {
       "store": "SYNTHETIC-BE02-STORE-1",
       "active": true,
       "revision": 1,
       "label": "SYNTHETIC-BE02-STORE-1",
       "store_active": true
      },
      {
       "store": "SYNTHETIC-BE02-STORE-2",
       "active": true,
       "revision": 1,
       "label": "SYNTHETIC-BE02-STORE-2",
       "store_active": true
      }
     ]
    }
   ]
  }
 },
 "roster_registration.context": {
  "": {
   "scope_pairs": [
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1"
    },
    {
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2"
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1"
    },
    {
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2"
    }
   ],
   "headers": [
    "人員狀態",
    "在總表中序號",
    "珠海钉钉",
    "香港釘釘",
    "員工工號",
    "姓名",
    "英文名",
    "英文姓名(跟身分證）",
    "一級部門",
    "二級部門",
    "三級部門",
    "職位",
    "入職日期",
    "轉正日期",
    "人員歸屬（office/项目)",
    "人員所屬餐線",
    "人員所屬中心/部門",
    "人員所屬組別",
    "成本中心",
    "合約工時",
    "考勤規則",
    "特殊考勤說明",
    "考勤來源",
    "合約生效日期",
    "員工類型",
    "勞動合同主體",
    "是否簽競業協議",
    "是否簽保密協議",
    "勞動合同開始日期",
    "合同年限",
    "勞動合同截止時間",
    "僱傭合約到期情況",
    "是否開通MPF",
    "MPF開通情況",
    "辦公地址",
    "學歷",
    "畢業院校",
    "專業",
    "畢業時間",
    "身份證號碼",
    "出生日期",
    "年齡",
    "聯繫電話",
    "性別",
    "婚姻狀況",
    "身份證類型",
    "簽證類型(僅臨時身份證填寫）",
    "簽證到期日",
    "簽證到期情況",
    "現住址",
    "緊急聯繫人",
    "緊急聯繫電話",
    "出糧方式",
    "員工工號",
    "出糧銀行帳號",
    "銀行帳戶號碼",
    "銀行名稱",
    "銀行代碼",
    "個人郵箱",
    "備註1",
    "離職日期",
    "是否結算",
    "備注2",
    "其他1",
    "其他2"
   ],
   "supplementary_headers": [
    "Person ID",
    "Employment ID",
    "Source Version",
    "A Employment ID",
    "A Last Day",
    "Recognized Service Date",
    "Registration Reason",
    "Clear Fields",
    "Followup JSON"
   ],
   "mapping_version": "original65-native-v1",
   "classification": [
    "new",
    "update",
    "transfer",
    "unchanged",
    "held"
   ],
   "ordinary_fields": [
    "address",
    "email",
    "emergency_name",
    "emergency_phone",
    "phone"
   ],
   "payroll_applied": false,
   "external_success": false,
   "environment": "be03c3_synthetic_only"
  }
 },
 "permissions.catalog": {
  "": {
   "environment": "synthetic_only",
   "model": "groups",
   "can_manage": false,
   "groups": [
    {
     "id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "label": "合成驗收 HR",
     "active": true,
     "native_sync_state": "pending",
     "revision": 1,
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "duties": [
      "hr"
     ]
    }
   ],
   "memberships": [
    {
     "id": "E-HR-SYNTHETIC-BE02-A-SYNTHETIC-BE02-STORE-1",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "b42762810e8c721b5d73a0eb7172d004bb1c2ba6dd477f9fa065b0c39d894648",
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-1",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    },
    {
     "id": "E-HR-SYNTHETIC-BE02-A-SYNTHETIC-BE02-STORE-2",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "13f652d0e6cba9de4ad561b3896af5c617900ef7232ecf692a223a0d1ca72e06",
     "company": "SYNTHETIC-BE02-A",
     "store": "SYNTHETIC-BE02-STORE-2",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    },
    {
     "id": "E-HR-SYNTHETIC-BE02-B-SYNTHETIC-BE02-STORE-1",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "109a71f2e32840fbc09fd77fa2dad9138271042f2d6c1c113cd5608085818be8",
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-1",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    },
    {
     "id": "E-HR-SYNTHETIC-BE02-B-SYNTHETIC-BE02-STORE-2",
     "role": "hr",
     "group_id": "WEBITE-GROUP-SYNTHETIC-V1-HR",
     "scope_kind": "pair",
     "scope_key": "2abc4a48834d96d1ef82db1ae0181cc186804dd51b85cd39cd30c22e77edd089",
     "company": "SYNTHETIC-BE02-B",
     "store": "SYNTHETIC-BE02-STORE-2",
     "capabilities": [
      "absence.review",
      "account.identity.verify",
      "account.manage",
      "attendance.import",
      "cost.summary",
      "employee.payroll.full",
      "employment.change",
      "employment.publish",
      "employment.read",
      "organization.manage",
      "payment.detail.read",
      "payroll.calculate",
      "people.review"
     ],
     "denied_capabilities": [],
     "active": true,
     "effective": true,
     "revision": 1,
     "group_revision": 1,
     "effective_from": "2020-01-01T00:00:00+08:00",
     "effective_to": null
    }
   ],
   "functions": [],
   "duties": [],
   "employee_binding": "ordinary_hr_scoped_verification; management_administrator_verified"
  }
 },
 "sensitive_access.context": {
  "": {
   "can_review": true,
   "duration_minutes": 5,
   "settings_revision": 0,
   "allowed_minutes": [
    1,
    5,
    10,
    15,
    30,
    60,
    120,
    1440
   ],
   "items": [
    "identity",
    "bank",
    "address",
    "work_permit",
    "restriction_reason"
   ],
   "external_success": false
  }
 },
 "business_settings.settings_read": {
  "section=work-hours": {
   "record_revision": 0,
   "values": {
    "work_hour_templates": [],
    "work_hour_rules": []
   }
  },
  "section=attendance": {
   "record_revision": 0,
   "values": {
    "attendance_deadline_day": 3
   }
  },
  "section=cost": {
   "record_revision": 0,
   "values": {
    "report_period": "month",
    "report_chart": "trend",
    "compare_enabled": true,
    "difference_amount": null,
    "difference_percent": null
   }
  },
  "section=data-sync": {
   "record_revision": 0,
   "values": {
    "dingtalk_sync": {
     "enabled": true,
     "frequency": "daily",
     "time": "00:00",
     "weekday": 0,
     "day": 1,
     "contents": [
      "attendance"
     ]
    }
   }
  }
 },
 "attendance.leave_type_list": {
  "company=SYNTHETIC-BE02-A": {
   "company": "SYNTHETIC-BE02-A",
   "can_manage": true,
   "revision": 0,
   "items": []
  },
  "company=SYNTHETIC-BE02-B": {
   "company": "SYNTHETIC-BE02-B",
   "can_manage": true,
   "revision": 0,
   "items": []
  }
 },
 "attendance.line_workspace": {
  "company=SYNTHETIC-BE02-A&store=SYNTHETIC-BE02-STORE-2&day=2026-12-06": {
   "company": "SYNTHETIC-BE02-A",
   "store": "SYNTHETIC-BE02-STORE-2",
   "day": "2026-12-06",
   "record_revision": 0,
   "read_only_line": null,
   "editable_lines": [],
   "store_ids": [
    "SYNTHETIC-BE02-STORE-1",
    "SYNTHETIC-BE02-STORE-2"
   ],
   "reviewers": [],
   "can_create": true
  },
  "company=SYNTHETIC-BE02-B&store=SYNTHETIC-BE02-STORE-1&day=2026-12-06": {
   "company": "SYNTHETIC-BE02-B",
   "store": "SYNTHETIC-BE02-STORE-1",
   "day": "2026-12-06",
   "record_revision": 0,
   "read_only_line": null,
   "editable_lines": [],
   "store_ids": [
    "SYNTHETIC-BE02-STORE-1",
    "SYNTHETIC-BE02-STORE-2"
   ],
   "reviewers": [],
   "can_create": true
  },
  "company=SYNTHETIC-BE02-A&store=SYNTHETIC-BE02-STORE-1&day=2026-12-06": {
   "company": "SYNTHETIC-BE02-A",
   "store": "SYNTHETIC-BE02-STORE-1",
   "day": "2026-12-06",
   "record_revision": 0,
   "read_only_line": null,
   "editable_lines": [],
   "store_ids": [
    "SYNTHETIC-BE02-STORE-1",
    "SYNTHETIC-BE02-STORE-2"
   ],
   "reviewers": [],
   "can_create": true
  },
  "company=SYNTHETIC-BE02-B&store=SYNTHETIC-BE02-STORE-2&day=2026-12-06": {
   "company": "SYNTHETIC-BE02-B",
   "store": "SYNTHETIC-BE02-STORE-2",
   "day": "2026-12-06",
   "record_revision": 0,
   "read_only_line": null,
   "editable_lines": [],
   "store_ids": [
    "SYNTHETIC-BE02-STORE-1",
    "SYNTHETIC-BE02-STORE-2"
   ],
   "reviewers": [],
   "can_create": true
  }
 },
 "payroll_payment_export.templates": {
  "company=SYNTHETIC-BE02-A": {
   "templates": []
  },
  "company=SYNTHETIC-BE02-B": {
   "templates": []
  }
 },
 "business_settings.connection": {
  "": {
   "configured": false,
   "corp_id": "",
   "client_id": "",
   "record_revision": 0
  }
 },
 "attendance_source_sync.status": {
  "": {
   "next_at": null,
   "availability": "disabled",
   "can_sync": false,
   "latest": null
  }
 }
}
