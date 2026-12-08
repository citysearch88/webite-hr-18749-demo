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
     "label": "示例機構甲",
     "active": true,
     "revision": 1
    },
    {
     "id": "SYNTHETIC-BE02-B",
     "label": "示例機構乙",
     "active": true,
     "revision": 1
    }
   ],
   "stores": [
    {
     "id": "SYNTHETIC-BE02-STORE-1",
     "label": "示例一店",
     "kind": "store",
     "active": true,
     "revision": 1
    },
    {
     "id": "SYNTHETIC-BE02-STORE-2",
     "label": "示例二店",
     "kind": "store",
     "active": true,
     "revision": 1
    }
   ],
   "positions": [
    {
     "id": "SYNTHETIC-BE02-STORE-POSITION",
     "label": "示例店員",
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
     "label": "示例機構甲",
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
     "label": "示例機構乙",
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
     "label": "示例機構甲",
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
     "label": "示例機構乙",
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
     "label": "示例一店",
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
     "label": "示例二店",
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
     "label": "示例店員",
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
       "label": "示例一店",
       "store_active": true
      },
      {
       "store": "SYNTHETIC-BE02-STORE-2",
       "active": true,
       "revision": 1,
       "label": "示例二店",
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
       "label": "示例一店",
       "store_active": true
      },
      {
       "store": "SYNTHETIC-BE02-STORE-2",
       "active": true,
       "revision": 1,
       "label": "示例二店",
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
    "attendance_deadline_day": 3,
    "attendance_remind_manager": true,
    "attendance_copy_hr": true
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
 },
 "roster_registration.template": {
  "": {
   "name": "花名冊匯入範本.xlsx",
   "mime": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
   "hash": "96e4753dc6fdc82150fb3b05dc6a9674904b398ae33d34d8c193ad46d48883ec",
   "data": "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"
  }
 }
}
