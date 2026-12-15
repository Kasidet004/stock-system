export type Language = 'th' | 'en';

export interface Translations {
  // Brand & Nav
  brandTitle: string;
  brandSubtitle: string;
  navDashboard: string;
  navProducts: string;
  navMovements: string;
  navAdjustments: string;
  navAlerts: string;
  navLogout: string;
  userDefaultRole: string;
  navGroupOverview: string;
  navGroupInventory: string;
  navGroupControl: string;
  cmdSearchPlaceholder: string;
  cmdModalPlaceholder: string;
  cmdSectionQuickActions: string;
  cmdSectionNavigation: string;
  cmdSectionProducts: string;
  cmdNoResults: string;
  cmdHintNavigate: string;
  cmdHintOpen: string;
  cmdHintClose: string;
  loginShowPassword: string;
  loginHidePassword: string;

  // Common UI
  loading: string;
  loadingCheckingAuth: string;
  refresh: string;
  cancel: string;
  confirm: string;
  save: string;
  close: string;
  delete: string;
  search: string;
  searchPlaceholder: string;
  total: string;
  itemsUnit: string;
  actions: string;
  date: string;
  status: string;
  success: string;
  error: string;
  details: string;
  back: string;
  all: string;
  copyright: string;
  systemDescription: string;
  pageText: string;
  ofText: string;
  prevText: string;
  nextText: string;

  // Stock Status Badges
  statusNormal: string;
  statusLowStock: string;
  statusOutOfStock: string;
  statusDraft: string;
  statusApproved: string;
  statusCancelled: string;

  // Movement Types
  movReceipt: string;
  movIssue: string;
  movAdjustment: string;
  movTransferIn: string;
  movTransferOut: string;
  movReturn: string;
  movDisposal: string;

  // Dashboard Page
  dashTitle: string;
  dashSubtitle: string;
  dashFleetBanner: string;
  dashTotalProducts: string;
  dashNormalStock: string;
  dashLowStock: string;
  dashOutOfStock: string;
  dashStockMovementsTitle: string;
  dashStockMovementsSubtitle: string;
  dashReceipts: string;
  dashIssues: string;
  dashAdjustments: string;
  dashStockHealthTitle: string;
  dashFastMovingTitle: string;
  dashFastMovingSubtitle: string;
  dashWarehouseDistTitle: string;
  dashCategoryDistTitle: string;
  dashRemaining: string;
  dashLowStockCard: string;
  dashLowStockDesc: string;
  dashCheckStock: string;
  dashOutOfStockCard: string;
  dashOutOfStockDesc: string;
  dashViewOutOfStock: string;
  dashPendingAdjustments: string;
  dashPendingAdjustmentsDesc: string;
  dashGoToAdjustments: string;
  dashInflowOutflowDesc: string;
  dashRealtimeNote: string;
  dashDailyAnalysis: string;
  dashPeriodDaily: string;
  dashPeriodMonthly6: string;
  dashPeriodMonthly12: string;
  dashInflowOutflowMonthlyDesc: string;
  dashMonthlyAnalysis: string;
  dashBtnExportPdf: string;
  dashPdfReportTitle: string;
  dashPdfGeneratedAt: string;
  dashPdfGeneratedBy: string;
  dashPdfChartPeriod: string;
  dashPdfFooterNote: string;
  dashUrgentReturnTitle: string;
  dashUrgentOverdueBadge: string;
  dashUrgentDueTodayBadge: string;
  dashUrgentOverdueDays: string;
  dashUrgentToday: string;
  dashUrgentMoreCount: string;
  dashUrgentRecordReturn: string;
  dashUrgentViewAll: string;
  dashPdfPreparedBy: string;
  dashPdfReviewedBy: string;
  dashStockHealthDesc: string;
  dashAllHistory: string;
  dashNoMovement: string;
  dashNoMovementSystem: string;
  dashWarehouseReal: string;
  dashStoredItems: string;
  dashTotalOnHand: string;
  dashMainCategories: string;
  dashSparesCard: string;
  dashSparesCardDesc: string;
  dashAdjustmentCard: string;
  dashAdjustmentCardDesc: string;
  dashDownloadExcelCard: string;
  dashDownloadExcelCardDesc: string;
  dashRecentMovements: string;
  dashRecentMovementsDesc: string;
  dashViewItemBalances: string;
  dashViewAllMovements: string;
  dashLoadingMovements: string;
  dashNoMovementsTable: string;
  dashColDateTime: string;
  dashColType: string;
  dashColItem: string;
  dashColWarehouse: string;
  dashColQty: string;
  dashColPerformer: string;
  dashColNotes: string;
  dashNetMovement: string;
  dashOfTotalSku: string;

  // Products Page
  prodTitle: string;
  prodSubtitle: string;
  prodBtnExport: string;
  prodBtnIssue: string;
  prodBtnReceive: string;
  prodBtnAdd: string;
  prodBtnEdit: string;
  prodEditModalTitle: string;
  prodEditModalSubtitle: string;
  prodEditSuccess: string;
  prodEditErrGeneric: string;
  prodUnitChangeWarning: string;
  prodAddNewUnit: string;
  prodModalNewUnitTitle: string;
  prodModalNewUnitName: string;
  prodModalNewUnitAbbr: string;
  prodModalNewUnitBtn: string;
  prodUnitErrNameRequired: string;
  prodUnitErrCreateFailed: string;
  prodTableSku: string;
  prodTableName: string;
  prodTableCategory: string;
  prodTableBrand: string;
  prodTableQty: string;
  prodTableReorderPoint: string;
  prodTableStatus: string;
  prodTableStockManage: string;
  prodFilterStock: string;
  prodFilterAll: string;
  prodFilterNormal: string;
  prodFilterLow: string;
  prodFilterEmpty: string;
  prodDetailTitle: string;
  prodAvailable: string;
  prodReserved: string;
  prodLocation: string;
  prodLot: string;
  prodNoData: string;
  prodSearchPlaceholder: string;
  prodViewStock: string;
  prodTotalOnHand: string;
  prodDetailHistoryTitle: string;
  prodDetailNoHistory: string;
  prodAddModalTitle: string;
  prodAddModalSubtitle: string;
  prodTypeLabel: string;
  prodUnitLabel: string;
  prodTabWarehouses: string;
  prodTabMovements: string;
  prodOnHandCol: string;
  prodReservedCol: string;
  prodAvailableCol: string;
  prodWhListTitle: string;
  prodLoadingStock: string;
  prodNoStockWh: string;
  prodWhNameCol: string;
  prodLedgerTitle: string;
  prodLoadingLedger: string;
  prodBtnIssueThis: string;
  prodBtnReceiveThis: string;
  prodCloseWindow: string;
  prodAddPartNo: string;
  prodAddBarcode: string;
  prodAddPartName: string;
  prodAddCategory: string;
  prodAddUnit: string;
  prodAddBrand: string;
  prodAddUnspecified: string;
  prodAddCost: string;
  prodAddPrice: string;
  prodAddReorder: string;
  prodAddInitialStockTitle: string;
  prodAddInitialQty: string;
  prodAddWarehouse: string;
  prodAddBtnSave: string;
  prodAddSaving: string;
  prodStatusFilterLabel: string;
  prodStatusActive: string;
  prodStatusInactive: string;
  prodStatusAllShort: string;
  prodCompanyFilterLabel: string;
  prodCompanyAll: string;
  prodClearFilters: string;
  prodDeactivateBtn: string;
  prodReactivateBtn: string;
  prodConfirmDeactivateTitle: string;
  prodConfirmReactivateTitle: string;
  prodConfirmItemLabel: string;
  prodConfirmDeactivateDesc: string;
  prodConfirmReactivateDesc: string;
  prodConfirmDeactivateAction: string;
  prodConfirmReactivateAction: string;
  prodErrToggleStatus: string;
  prodToastDeactivated: string;
  prodToastReactivated: string;
  prodToastExportSuccess: string;
  prodCopySkuTitle: string;
  prodCopiedSku: string;
  receiveQuickCreateProductBtn: string;
  comboboxQuickCreateDefault: string;

  // Adjustments Page
  adjTitle: string;
  adjSubtitle: string;
  adjBtnCreate: string;
  adjRecentTableTitle: string;
  adjTableDocNo: string;
  adjTableReason: string;
  adjTableCreator: string;
  adjTableDate: string;
  adjTableStatus: string;
  adjBtnViewDetail: string;
  adjBtnViewOrApprove: string;
  adjSearchTitle: string;
  adjSearchPlaceholder: string;
  adjSearchTablePlaceholder: string;
  adjFilterStatusAll: string;
  adjModalTitle: string;
  adjModalSubtitle: string;
  adjReasonLabel: string;
  adjReasonPlaceholder: string;
  adjItemsTitle: string;
  adjBtnAddLine: string;
  adjItemNumber: string;
  adjSelectProduct: string;
  adjSelectWarehouse: string;
  adjCountedQty: string;
  adjSystemStock: string;
  adjDiffStock: string;
  adjDiffIncrease: string;
  adjDiffDecrease: string;
  adjDiffEqual: string;
  adjBtnSaveDraft: string;
  adjSavingDraft: string;
  adjBtnApproveDoc: string;
  adjApprovingDoc: string;
  adjConfirmApprove: string;
  adjApproveSuccess: string;
  adjDetailTitle: string;
  adjDetailDocInfo: string;
  adjTotalLines: string;
  adjNoData: string;
  adjTableColBefore: string;
  adjTableColAfter: string;
  adjTableColDiff: string;
  adjTableColLocation: string;
  adjTableColLot: string;
  adjQuickReasonMonthly: string;
  adjQuickReasonDamage: string;
  adjQuickReasonLost: string;
  adjQuickReasonSurplus: string;
  adjStatusApprovedBadge: string;
  adjStatusDraftBadge: string;
  adjReasonHeader: string;
  adjBtnAdminApprove: string;
  adjAdminOnlyApprove: string;
  adjTablePartHeader: string;
  adjTableWarehouseHeader: string;
  adjBtnEditQty: string;
  adjDraftItemsCount: string;
  adjDeleteLine: string;
  adjAddLineToDraft: string;
  adjLocationPrefix: string;

  // Alerts Page
  alertTitle: string;
  alertSubtitle: string;
  alertBtnRunCheck: string;
  alertRunningCheck: string;
  alertHistoryTitle: string;
  alertTableProduct: string;
  alertTableWarehouse: string;
  alertTableManager: string;
  alertTableChannel: string;
  alertTableSentAt: string;
  alertTableResult: string;
  alertDateCol: string;
  alertRecipientCol: string;
  alertStatusSent: string;
  alertStatusPending: string;
  alertStatusFailed: string;
  alertEmpty: string;
  alertHistoryHeader: string;
  alertTableProductHeader: string;
  alertTableWarehouseHeader: string;
  alertTableManagerHeader: string;
  alertTableOnHandHeader: string;
  alertTableReorderHeader: string;
  alertTableStatusHeader: string;
  alertLoadingHistory: string;

  // Issue & Receive Modals
  issueModalTitle: string;
  issueModalHeader: string;
  issueModalSubtitle: string;
  issueSelectProduct: string;
  issueSelectWarehouse: string;
  issueAvailableStock: string;
  issueQtyLabel: string;
  issueRecipientLabel: string;
  issueRecipientPlaceholder: string;
  issueReasonLabel: string;
  issueReasonPlaceholder: string;
  issueBtnSubmit: string;
  issueSubmitting: string;

  receiveModalTitle: string;
  receiveModalHeader: string;
  receiveModalSubtitle: string;
  receiveItemLabel: string;
  receiveSelectPlaceholder: string;
  receiveWarehouseLabel: string;
  receiveSelectWhPlaceholder: string;
  receiveQtyLabel: string;
  receiveCostLabel: string;
  receiveCostPlaceholder: string;
  receivePriceLabel: string;
  receivePricePlaceholder: string;
  receivePoLabel: string;
  receivePoPlaceholder: string;
  receiveLotLabel: string;
  receiveLotPlaceholder: string;
  receiveSectionProcurement: string;
  receiveSectionItem: string;
  receiveSectionPricing: string;
  receiveSupplierLabel: string;
  receiveSupplierPlaceholder: string;
  receiveNotesLabel: string;
  receiveNotesPlaceholder: string;
  receiveBtnSubmit: string;
  receiveSubmitting: string;

  // Login Page
  loginWelcome: string;
  loginSubtitle: string;
  loginEmailLabel: string;
  loginEmailPlaceholder: string;
  loginPasswordLabel: string;
  loginPasswordPlaceholder: string;
  loginBtnSubmit: string;
  loginSubmitting: string;
  loginDemoCredentials: string;

  // In-App Notifications
  notifTitle: string;
  notifMarkAllRead: string;
  notifEmpty: string;
  notifUnreadBadge: string;
  notifJustNow: string;
  notifMinutesAgo: string;
  notifHoursAgo: string;
  notifDaysAgo: string;
  notifTypeWarning: string;
  notifTypeSuccess: string;
  notifTypeInfo: string;
  notifTypeReminder: string;

  // Stock Movements Page
  movTitle: string;
  movSubtitle: string;
  movInflow: string;
  movOutflow: string;
  movNetChange: string;
  movTotalRecords: string;
  movUnitText: string;
  movLedgerEntries: string;
  movFilterTitle: string;
  movClearFilters: string;
  movSearchPlaceholder: string;
  movAllWarehouses: string;
  movAllTypes: string;
  movTypeReceipt: string;
  movTypeIssue: string;
  movTypeAdjustment: string;
  movStartDate: string;
  movEndDate: string;
  movColDateTime: string;
  movColItem: string;
  movColWarehouse: string;
  movColType: string;
  movColQty: string;
  movColBalance: string;
  movColPerformer: string;
  movColRefNotes: string;
  movLoading: string;
  movEmptyTitle: string;
  movEmptyDescFiltered: string;
  movEmptyDescNone: string;
  movBadgeReceipt: string;
  movBadgeIssue: string;
  movBadgeAdjustment: string;
  movInThisWarehouse: string;
  movDefaultStaff: string;
  movRef: string;
  movShowing: string;
  movPerPage: string;
  movFromTotal: string;

  // Combobox
  comboboxPlaceholder: string;
  comboboxBrand: string;
  comboboxCategory: string;
  comboboxNoResults: string;

  // New Movement Badges & Types
  movBadgeReturn: string;
  movBadgeSale: string;
  movTypeReturn: string;
  movTypeSale: string;

  // Requisitions & Return Modal
  prodBtnReturn: string;
  prodBtnSale: string;
  prodSellingPrice: string;
  returnModalTitle: string;
  returnModalSubtitle: string;
  returnSelectRequisition: string;
  returnLoadingReqs: string;
  returnNoPendingReqs: string;
  returnBorrower: string;
  returnBorrowDate: string;
  returnExpectedDate: string;
  returnOverdueDays: string;
  returnReturnerName: string;
  returnReturnerPlaceholder: string;
  returnActualDate: string;
  returnEvidencePhoto: string;
  returnEvidencePlaceholder: string;
  returnNotes: string;
  returnNotesPlaceholder: string;
  returnItemsTitle: string;
  returnQtyLabel: string;
  returnConsumedLabel: string;
  returnConsumedHint: string;
  returnConditionLabel: string;
  returnConditionGood: string;
  returnConditionDamaged: string;
  returnConditionLost: string;
  returnSuccessTitle: string;
  returnDocNo: string;
  returnStatusAllCompleted: string;
  returnStatusPartial: string;
  returnBtnSubmit: string;
  returnSubmitting: string;
  returnCloseWindow: string;

  // Sale Modal
  saleModalTitle: string;
  saleModalSubtitle: string;
  saleCustomerSection: string;
  saleCustomerName: string;
  saleCustomerNamePlaceholder: string;
  saleCustomerPhone: string;
  saleCustomerPhonePlaceholder: string;
  salePaymentMethod: string;
  salePaymentCash: string;
  salePaymentTransfer: string;
  salePaymentCredit: string;
  salePaymentStatus: string;
  saleStatusPaid: string;
  saleStatusPending: string;
  saleWarehouse: string;
  saleItemsTitle: string;
  saleBtnAddLine: string;
  saleItemNumber: string;
  saleSelectProduct: string;
  saleQtyLabel: string;
  saleUnitPriceLabel: string;
  saleLineTotal: string;
  saleSubtotal: string;
  saleDiscount: string;
  saleGrandTotal: string;
  saleNotes: string;
  saleNotesPlaceholder: string;
  saleBtnSubmit: string;
  saleSubmitting: string;
  saleSuccessTitle: string;
  saleInvoiceNo: string;
  saleTotalAmount: string;
  saleCustomerLabel: string;
  saleCloseWindow: string;

  // Batch Issue & Receive additions
  issueBatchTitle: string;
  issueBatchSubtitle: string;
  issueHeaderInfo: string;
  issueBorrowerName: string;
  issueBorrowerPlaceholder: string;
  issueWorkOrder: string;
  issueWorkOrderPlaceholder: string;
  issuePhotoUrl: string;
  issuePhotoUrlPlaceholder: string;
  issueItemsCount: string;
  issueBtnAddProduct: string;
  issueItemNo: string;
  issueWhSelect: string;
  issueQtyHeader: string;
  issueOverStockWarning: string;
  issueConfirmBatch: string;

  receiveBatchTitle: string;
  receiveBatchSubtitle: string;
  receiveDocHeader: string;
  receiveItemsCount: string;
  receiveBtnAddProduct: string;
  receiveConfirmBatch: string;

  // Common / Policy / Unit additions
  returnPolicyNoneShort: string;
  returnPolicyPartialShort: string;
  returnPolicyFullShort: string;
  returnPolicyContainerOnlyShort: string;
  returnPolicyNoneLong: string;
  returnPolicyPartialLong: string;
  returnPolicyFullLong: string;
  returnPolicyContainerOnlyLong: string;
  btnRemoveItem: string;
  btnDoneClose: string;
  unitPieces: string;
  unitUnits: string;
  summaryItemCount: string;

  // ErrorBoundary
  errBoundaryTitle: string;
  errBoundaryDesc: string;
  errBoundaryReload: string;
  errBoundaryHome: string;

  // LoginPage additions
  loginErrFallback: string;
  loginDemoClickHint: string;
  loginFooterPolicy: string;

  // Movements & Alerts additions
  movErrLoad: string;
  alertTotalLogs: string;

  // ProductsPage additions
  prodErrExport: string;
  prodErrLoadMeta: string;
  prodAddSuccessMsg: string;
  prodAddErrFallback: string;
  prodAddErrPartNo: string;
  prodAddErrPartName: string;
  prodAddErrCategory: string;
  prodAddErrUnit: string;
  prodQuickIssueTitle: string;
  prodQuickIssueBtn: string;
  prodQuickReceiveTitle: string;
  prodQuickReceiveBtn: string;
  prodDetailCodeLabel: string;
  prodDetailCategoryLabel: string;
  prodAddPartNoPlaceholder: string;
  prodAddBarcodePlaceholder: string;
  prodAddPartNamePlaceholder: string;
  prodAddItemTypeLabel: string;
  prodItemTypePart: string;
  prodItemTypeTool: string;
  prodItemTypeProduct: string;
  prodAddReturnPolicyLabel: string;
  prodAddReturnPolicyHint: string;
  prodReturnPolicyOptNone: string;
  prodReturnPolicyOptPartial: string;
  prodReturnPolicyOptFull: string;
  prodReturnPolicyOptContainerOnly: string;
  prodAddCatalogSubtitle: string;
  prodAddNoInitialStockNotice: string;

  // AdjustmentsPage additions
  statusPendingApproval: string;
  statusRejected: string;
  adjErrLoadMeta: string;
  adjErrNotFound: string;
  adjErrReasonRequired: string;
  adjErrLinesRequired: string;
  adjErrSelectProduct: string;
  adjErrSelectWarehouse: string;
  adjErrInvalidQty: string;
  adjErrDuplicateLine: string;
  adjCreateSuccessPrefix: string;
  adjErrCreateFallback: string;
  adjErrUpdateQty: string;
  adjApproveSuccessPrefix: string;
  adjErrApproveFallback: string;
  adjClearSearchTitle: string;
  adjNoMatchSearch: string;
  adjQtyPlaceholder: string;
  adjStatusExpired: string;
  adjExpiredNoticeTitle: string;
  adjExpiredNoticeDesc: string;

  // IssueStockModal additions
  issueErrBorrowerRequired: string;
  issueErrSelectProduct: string;
  issueErrSelectWarehouse: string;
  issueErrInvalidQty: string;
  issueErrOverStock: string;
  issueSuccessPrefix: string;
  issueSuccessTotalDeducted: string;
  issueErrFallback: string;
  issueMainWarehouse: string;
  issueSelectProductPlaceholder: string;
  issueCheckingStock: string;
  issueAvailableLabel: string;
  issueRemainingInWh: string;
  issueAllConsumableNotice: string;
  issueTotalDeductUnits: string;
  issueSomeOverStock: string;

  // ReceiveStockModal additions
  receiveSampleNotes: string;
  receiveSampleLotNote: string;
  receiveSampleFrom: string;
  receiveErrSelectWarehouse: string;
  receiveErrSelectProduct: string;
  receiveErrInvalidQty: string;
  receiveSuccessPrefix: string;
  receiveErrFallback: string;
  receiveLoadSamplePoTitle: string;
  receiveLoadSamplePoBtn: string;
  receiveAutoPoTitle: string;
  receiveAutoPoBtn: string;
  receiveSuppliersCountSuffix: string;
  receiveSupplierSearchPlaceholder: string;
  receiveContactLabel: string;
  receiveAutoLotAllTitle: string;
  receiveAutoLotAllBtn: string;
  receiveSelectProductPlaceholder: string;
  receiveQtyFieldLabel: string;
  receiveLotFieldLabel: string;
  receiveAutoLotRowTitle: string;
  receiveAutoLotRowBtn: string;
  receiveUnitCostFieldLabel: string;
  receiveUnitSellFieldLabel: string;
  receiveTotalUnitsLabel: string;
  receiveTotalCostLabel: string;
  receiveErrPoRequired: string;
  receiveErrLotRequired: string;
  quickAddProductFromSearch: string;

  // ReturnStockModal additions
  returnErrLoadReqs: string;
  returnErrSelectReq: string;
  returnErrReturnerRequired: string;
  returnErrNegativeQty: string;
  returnErrExceedRemaining: string;
  returnErrNoItemQty: string;
  returnErrFallback: string;
  returnOptBorrower: string;
  returnOptNoDept: string;
  returnOptRemaining: string;
  returnOptOverdueTag: string;
  returnCompletedBadge: string;
  returnQuickAllConsumedTitle: string;
  returnQuickAllConsumedBtn: string;
  returnQuickAllReturnedTitle: string;
  returnQuickAllReturnedBtn: string;

  // SaleStockModal additions
  saleErrCustomerRequired: string;
  saleErrSelectProduct: string;
  saleErrInvalidQty: string;
  saleErrNegativePrice: string;
  saleErrFallback: string;
  saleCustomerAddressLabel: string;
  saleCustomerAddressPlaceholder: string;
  saleCustomerTaxIdLabel: string;
  saleCustomerTaxIdPlaceholder: string;
}

export const translations: Record<Language, Translations> = {
  th: {
    // Brand & Nav
    brandTitle: 'CIRRUS MARINE',
    brandSubtitle: 'ระบบจัดการสต็อกและคลังสินค้า',
    navDashboard: 'ภาพรวม (Dashboard)',
    navProducts: 'สินค้าและสต็อก',
    navMovements: 'ความเคลื่อนไหวสต็อก',
    navAdjustments: 'ปรับปรุงสต็อก',
    navAlerts: 'แจ้งเตือนสต็อกต่ำ',
    navLogout: 'ออกจากระบบ',
    userDefaultRole: 'ผู้ใช้ทั่วไป',
    navGroupOverview: 'ภาพรวม',
    navGroupInventory: 'จัดการคลังสินค้า',
    navGroupControl: 'ตรวจสอบและแจ้งเตือน',
    cmdSearchPlaceholder: 'ค้นหาสินค้า หรือคำสั่งด่วน...',
    cmdModalPlaceholder: 'พิมพ์ชื่อสินค้า รหัส SKU หรือเลือกคำสั่งด้านล่าง...',
    cmdSectionQuickActions: 'คำสั่งด่วน',
    cmdSectionNavigation: 'ไปที่หน้า',
    cmdSectionProducts: 'สินค้าในระบบ',
    cmdNoResults: 'ไม่พบคำสั่งหรือสินค้าที่ตรงกัน',
    cmdHintNavigate: 'เลือก',
    cmdHintOpen: 'เปิด',
    cmdHintClose: 'ปิด',
    loginShowPassword: 'แสดงรหัสผ่าน',
    loginHidePassword: 'ซ่อนรหัสผ่าน',

    // Common UI
    loading: 'กำลังโหลด...',
    loadingCheckingAuth: 'กำลังตรวจสอบสถานะการเข้าสู่ระบบ...',
    refresh: 'รีเฟรช',
    cancel: 'ยกเลิก',
    confirm: 'ยืนยัน',
    save: 'บันทึก',
    close: 'ปิด',
    delete: 'ลบ',
    search: 'ค้นหา',
    searchPlaceholder: 'พิมพ์คำค้นหา...',
    total: 'รวมทั้งหมด',
    itemsUnit: 'รายการ',
    actions: 'จัดการ',
    date: 'วันที่',
    status: 'สถานะ',
    success: 'สำเร็จ',
    error: 'ข้อผิดพลาด',
    details: 'รายละเอียด',
    back: 'ย้อนกลับ',
    all: 'ทั้งหมด',
    copyright: 'สงวนลิขสิทธิ์',
    systemDescription: 'ระบบจัดการสต็อกและคลังสินค้าภายในองค์กร',
    pageText: 'หน้า',
    ofText: 'จาก',
    prevText: 'ก่อนหน้า',
    nextText: 'ถัดไป',

    // Stock Status Badges
    statusNormal: 'ปกติ',
    statusLowStock: 'สินค้าใกล้หมด',
    statusOutOfStock: 'สินค้าหมด',
    statusDraft: 'แบบร่าง (Draft)',
    statusApproved: 'อนุมัติแล้ว',
    statusCancelled: 'ยกเลิก',

    // Movement Types
    movReceipt: 'รับเข้าพัสดุ',
    movIssue: 'เบิกจ่ายพัสดุ',
    movAdjustment: 'ปรับปรุงสต็อก',
    movTransferIn: 'โอนย้ายเข้า',
    movTransferOut: 'โอนย้ายออก',
    movReturn: 'ส่งคืนพัสดุ',
    movDisposal: 'ตัดจำหน่าย',

    // Dashboard Page
    dashTitle: 'ภาพรวมคลังสินค้าและสถิติ (Warehouse Dashboard)',
    dashSubtitle: 'สถิติแบบเรียลไทม์ วิเคราะห์ยอดเคลื่อนไหว และสถานะความพร้อมของพัสดุในระบบ',
    dashFleetBanner: 'Cirrus Marine Fleet & Spares Management',
    dashTotalProducts: 'สินค้าทั้งหมดในระบบ',
    dashNormalStock: 'สต็อกพร้อมใช้ (ปกติ)',
    dashLowStock: 'สินค้าใกล้หมดเกณฑ์ (Low Stock)',
    dashOutOfStock: 'สินค้าหมดคลัง (Out of Stock)',
    dashStockMovementsTitle: 'สถิติการเคลื่อนไหวสต็อกย้อนหลัง 7 วัน (7-Day Stock Inflow vs Outflow)',
    dashStockMovementsSubtitle: 'เปรียบเทียบปริมาณพัสดุรับเข้า (Inflow) และการเบิกจ่ายออก (Outflow)',
    dashReceipts: 'รับเข้า (Receipts)',
    dashIssues: 'เบิกจ่าย (Issues)',
    dashAdjustments: 'ปรับยอด (Adjustments)',
    dashStockHealthTitle: 'สัดส่วนสุขภาพสต็อก (Stock Health Distribution)',
    dashFastMovingTitle: '5 อันดับพัสดุที่มีการเคลื่อนไหวสูงสุด (Top Fast-Moving Items)',
    dashFastMovingSubtitle: 'พัสดุที่มีการรับเข้า/เบิกจ่ายมากที่สุด เพื่อเฝ้าระวังไม่ให้ของขาด',
    dashWarehouseDistTitle: 'สัดส่วนสต็อกแยกตามคลัง (Warehouse Distribution)',
    dashCategoryDistTitle: 'สัดส่วนสต็อกแยกตามหมวดหมู่ (Category Distribution)',
    dashRemaining: 'คงเหลือ',
    dashNetMovement: 'สุทธิ',
    dashOfTotalSku: 'ของทั้งหมด',
    dashLowStockCard: 'สินค้าใกล้หมด (Reorder)',
    dashLowStockDesc: 'ต่ำกว่าหรือเท่ากับจุดสั่งซื้อ',
    dashCheckStock: 'ตรวจสอบสต็อก',
    dashOutOfStockCard: 'สินค้าหมดสต็อก',
    dashOutOfStockDesc: 'ยอดคงเหลือพร้อมใช้เป็น 0',
    dashViewOutOfStock: 'ดูรายการที่หมด',
    dashPendingAdjustments: 'ปรับยอดรออนุมัติ',
    dashPendingAdjustmentsDesc: 'เอกสารร่างที่รอผู้จัดการอนุมัติ',
    dashGoToAdjustments: 'ไปที่หน้าปรับยอด',
    dashInflowOutflowDesc: 'เปรียบเทียบปริมาณพัสดุรับเข้า (เขียว) กับเบิกจ่ายออก (แดง) ข้อมูลจริงจากสมุดบัญชีสต็อก',
    dashRealtimeNote: '💡 ข้อมูลอัปเดตเรียลไทม์ตามการบันทึกเอกสารและสมุดบัญชีสต็อก',
    dashDailyAnalysis: 'วิเคราะห์ตามรอบวัน',
    dashPeriodDaily: 'รายวัน (7 วัน)',
    dashPeriodMonthly6: 'รายเดือน (6 เดือน)',
    dashPeriodMonthly12: 'รายเดือน (12 เดือน)',
    dashInflowOutflowMonthlyDesc: 'สรุปยอดรับเข้าและเบิกจ่ายรายเดือนย้อนหลัง',
    dashMonthlyAnalysis: 'วิเคราะห์สถิติรายเดือน',
    dashBtnExportPdf: 'ส่งออก PDF',
    dashPdfReportTitle: 'รายงานสรุปภาพรวมสต็อกสินค้า (Stock Overview Report)',
    dashPdfGeneratedAt: 'วันที่ออกรายงาน',
    dashPdfGeneratedBy: 'ผู้ออกรายงาน',
    dashPdfChartPeriod: 'ช่วงเวลาสถิติ',
    dashPdfFooterNote: 'เอกสารรายงานสร้างจากระบบจัดการสต็อก Cirrus Marine',
    dashUrgentReturnTitle: 'แจ้งเตือนติดตามพัสดุยืมคืน',
    dashUrgentOverdueBadge: 'เกินกำหนด {count} ใบ',
    dashUrgentDueTodayBadge: 'ครบกำหนดวันนี้ {count} ใบ',
    dashUrgentOverdueDays: 'เกิน {days} วัน',
    dashUrgentToday: 'วันนี้',
    dashUrgentMoreCount: 'และอีก {count} ใบ',
    dashUrgentRecordReturn: 'รับคืนพัสดุทันที',
    dashUrgentViewAll: 'ดูใบเบิกทั้งหมด',
    dashPdfPreparedBy: 'ผู้จัดทำรายงาน',
    dashPdfReviewedBy: 'ผู้ตรวจสอบ / ผู้อนุมัติ',
    dashStockHealthDesc: 'แบ่งตามเกณฑ์ความปลอดภัยของสต็อก',
    dashAllHistory: 'ประวัติทั้งหมด',
    dashNoMovement: 'ยังไม่มีข้อมูลการเคลื่อนไหวในช่วง 7 วันนี้',
    dashNoMovementSystem: 'ยังไม่มีข้อมูลการเคลื่อนไหวของพัสดุในระบบ',
    dashWarehouseReal: 'คลังจริง',
    dashStoredItems: 'ชนิดสินค้าที่จัดเก็บ',
    dashTotalOnHand: 'ยอดคงเหลือรวม',
    dashMainCategories: 'หมวดหมู่พัสดุหลัก',
    dashSparesCard: 'คลังอะไหล่เรือและอุปกรณ์',
    dashSparesCardDesc: 'ค้นหา ดูยอดแยกตามคลัง และตรวจสอบจุดสั่งซื้อ',
    dashAdjustmentCard: 'ปรับปรุงยอดคงเหลือ (Adjustment)',
    dashAdjustmentCardDesc: 'สร้างใบปรับยอดจากการนับจริง พร้อมกระบวนการอนุมัติ',
    dashDownloadExcelCard: 'ดาวน์โหลดรายงานสต็อก Excel',
    dashDownloadExcelCardDesc: 'ส่งออกรายงานยอดคงเหลือพร้อมใช้งานและจุดสั่งซื้อ',
    dashRecentMovements: 'ประวัติความเคลื่อนไหวสต็อกล่าสุด (Recent Stock Movements)',
    dashRecentMovementsDesc: 'สมุดบัญชีสต็อก (Stock Ledger) บันทึกทุกการรับเข้า เบิกจ่าย และปรับยอด',
    dashViewItemBalances: 'ดูยอดคงเหลือรายสินค้า',
    dashViewAllMovements: 'ดูประวัติทั้งหมด',
    dashLoadingMovements: 'กำลังโหลดประวัติการเคลื่อนไหว...',
    dashNoMovementsTable: 'ยังไม่มีประวัติการเคลื่อนไหวสต็อกในระบบ',
    dashColDateTime: 'วัน-เวลา',
    dashColType: 'ประเภท',
    dashColItem: 'สินค้า / อะไหล่',
    dashColWarehouse: 'คลังสินค้า',
    dashColQty: 'จำนวน (+/-)',
    dashColPerformer: 'ผู้ทำรายการ',
    dashColNotes: 'หมายเหตุ',

    // Products Page
    prodTitle: 'สินค้าและสต็อกพัสดุ',
    prodSubtitle: 'จัดการข้อมูลพัสดุ ตรวจสอบยอดคงเหลือจริง และบันทึกการเคลื่อนไหว',
    prodBtnExport: 'ส่งออก Excel',
    prodBtnIssue: 'เบิกพัสดุ (Issue)',
    prodBtnReceive: 'รับสินค้าเข้า (Receive)',
    prodBtnAdd: 'เพิ่มสินค้าใหม่',
    prodBtnEdit: 'แก้ไข',
    prodEditModalTitle: 'แก้ไขข้อมูลสินค้าและหน่วยนับ',
    prodEditModalSubtitle: 'ปรับปรุงชื่อสินค้า รหัสพัสดุ หน่วยนับ ราคา และจุดสั่งซื้อ',
    prodEditSuccess: 'บันทึกการแก้ไขสินค้าเรียบร้อยแล้ว',
    prodEditErrGeneric: 'เกิดข้อผิดพลาดในการแก้ไขข้อมูลสินค้า',
    prodUnitChangeWarning: 'การเปลี่ยนหน่วยนับจะมีผลต่อความหมายของยอดคงเหลือ กรุณาตรวจสอบให้แน่ใจว่าหน่วยนับใหม่ตรงกับยอดจริงในคลัง',
    prodAddNewUnit: 'เพิ่มหน่วยนับใหม่',
    prodModalNewUnitTitle: 'เพิ่มหน่วยนับใหม่',
    prodModalNewUnitName: 'ชื่อหน่วยนับ (เช่น ลัง, ถัง, กิโลกรัม)',
    prodModalNewUnitAbbr: 'ตัวย่อ (เช่น BOX, DRM, KG)',
    prodModalNewUnitBtn: 'บันทึกหน่วยนับ',
    prodUnitErrNameRequired: 'กรุณาระบุชื่อหน่วยนับ',
    prodUnitErrCreateFailed: 'ไม่สามารถสร้างหน่วยนับได้',
    prodTableSku: 'รหัสพัสดุ (SKU)',
    prodTableName: 'ชื่อสินค้า / พัสดุ',
    prodTableCategory: 'หมวดหมู่ / ยี่ห้อ',
    prodTableBrand: 'ยี่ห้อ / แบรนด์',
    prodTableQty: 'คงเหลือรวม',
    prodTableReorderPoint: 'จุดสั่งซื้อ',
    prodTableStatus: 'สถานะสต็อก',
    prodTableStockManage: 'จัดการสต็อก',
    prodFilterStock: 'กรองตามสถานะสต็อก:',
    prodFilterAll: 'ทั้งหมด (All)',
    prodFilterNormal: 'สต็อกปกติ (Normal)',
    prodFilterLow: 'สินค้าใกล้หมด (Low Stock)',
    prodFilterEmpty: 'สินค้าหมดสต็อก (Out of Stock)',
    prodDetailTitle: 'รายละเอียดสต็อกพัสดุ',
    prodAvailable: 'พร้อมใช้งานจริง',
    prodReserved: 'ยอดจองใช้งาน',
    prodLocation: 'ตำแหน่งจัดเก็บ',
    prodLot: 'ล็อต',
    prodNoData: 'ไม่พบรายการสินค้าที่ตรงกับเงื่อนไขการค้นหา',
    prodSearchPlaceholder: 'ค้นหาด้วยรหัสสินค้า, ชื่อสินค้า, บาร์โค้ด หรือยี่ห้อ...',
    prodViewStock: 'ดูสต็อก',
    prodTotalOnHand: 'ยอดคงเหลือรวม:',
    prodDetailHistoryTitle: 'ประวัติการเคลื่อนไหวสต็อกล่าสุด',
    prodDetailNoHistory: 'ยังไม่มีประวัติการเคลื่อนไหวสต็อกสำหรับสินค้านี้',
    prodAddModalTitle: 'เพิ่มสินค้าใหม่เข้าสู่ระบบ',
    prodAddModalSubtitle: 'กรอกข้อมูลสินค้าและกำหนดยอดสต็อกตั้งต้น',
    prodTypeLabel: 'ประเภทสินค้า',
    prodUnitLabel: 'หน่วยนับ',
    prodTabWarehouses: 'ยอดสต็อกแยกตามคลัง',
    prodTabMovements: 'ประวัติความเคลื่อนไหว (Ledger)',
    prodOnHandCol: 'คงเหลือรวม (On Hand)',
    prodReservedCol: 'จองแล้ว (Reserved)',
    prodAvailableCol: 'พร้อมใช้ (Available)',
    prodWhListTitle: 'รายการคลังสินค้าที่จัดเก็บ',
    prodLoadingStock: 'กำลังดึงข้อมูลยอดสต็อก...',
    prodNoStockWh: 'สินค้านี้ยังไม่มียอดคงเหลือในคลังใดๆ',
    prodWhNameCol: 'ชื่อคลังสินค้า',
    prodLedgerTitle: 'ประวัติบันทึกความเคลื่อนไหว (Stock Ledger Audit Trail)',
    prodLoadingLedger: 'กำลังดึงข้อมูลประวัติ...',
    prodBtnIssueThis: 'เบิกสินค้านี้',
    prodBtnReceiveThis: 'รับเข้าสินค้านี้',
    prodCloseWindow: 'ปิดหน้าต่าง',
    prodAddPartNo: 'รหัสสินค้า (Part No. / SKU)',
    prodAddBarcode: 'บาร์โค้ด (Barcode)',
    prodAddPartName: 'ชื่อสินค้า / รายละเอียดสินค้า',
    prodAddCategory: 'หมวดหมู่สินค้า',
    prodAddUnit: 'หน่วยนับ',
    prodAddBrand: 'ยี่ห้อ / แบรนด์',
    prodAddUnspecified: '-- ไม่ระบุ --',
    prodAddCost: 'ต้นทุนต่อหน่วย (บาท)',
    prodAddPrice: 'ราคาขาย (บาท)',
    prodAddReorder: 'จุดสั่งซื้อ (Reorder Point)',
    prodAddInitialStockTitle: 'กำหนดยอดสต็อกเริ่มต้น (Initial Stock)',
    prodAddInitialQty: 'จำนวนรับเข้าเริ่มต้น',
    prodAddWarehouse: 'คลังสินค้าที่จัดเก็บ',
    prodAddBtnSave: 'บันทึกสินค้า',
    prodAddSaving: 'กำลังบันทึก...',
    prodStatusFilterLabel: 'สถานะ',
    prodStatusActive: 'เปิดใช้งาน',
    prodStatusInactive: 'ปิดใช้งาน',
    prodStatusAllShort: 'ทั้งหมด',
    prodCompanyFilterLabel: 'บริษัท',
    prodCompanyAll: 'ทุกบริษัท',
    prodClearFilters: 'ล้างตัวกรอง',
    prodDeactivateBtn: 'ปิดการใช้งานสินค้า',
    prodReactivateBtn: 'เปิดใช้งานสินค้าอีกครั้ง',
    prodConfirmDeactivateTitle: 'ยืนยันปิดการใช้งานสินค้า?',
    prodConfirmReactivateTitle: 'ยืนยันเปิดใช้งานสินค้า?',
    prodConfirmItemLabel: 'สินค้า',
    prodConfirmDeactivateDesc: 'เมื่อปิดการใช้งาน สินค้านี้จะไม่สามารถนำไปเบิกจ่ายหรือรับสต็อกเพิ่มได้ แต่ประวัติความเคลื่อนไหวเดิมยังคงอยู่ครบถ้วน',
    prodConfirmReactivateDesc: 'เมื่อเปิดใช้งาน สินค้านี้จะกลับมาแสดงในรายการรับเข้า/เบิกจ่ายตามปกติ',
    prodConfirmDeactivateAction: 'ยืนยันปิดการใช้งาน',
    prodConfirmReactivateAction: 'ยืนยันเปิดใช้งาน',
    prodErrToggleStatus: 'ไม่สามารถเปลี่ยนสถานะสินค้าได้',
    prodToastDeactivated: 'ปิดการใช้งานสินค้าเรียบร้อยแล้ว',
    prodToastReactivated: 'เปิดใช้งานสินค้าเรียบร้อยแล้ว',
    prodToastExportSuccess: 'ส่งออกไฟล์ Excel เรียบร้อยแล้ว',
    prodCopySkuTitle: 'คลิกเพื่อคัดลอกรหัสสินค้า',
    prodCopiedSku: 'คัดลอกรหัสสินค้าแล้ว',
    receiveQuickCreateProductBtn: 'สร้างสินค้าใหม่',
    comboboxQuickCreateDefault: 'สร้างสินค้าใหม่',

    // Adjustments Page
    adjTitle: 'ปรับปรุงสต็อกสินค้า (Stock Adjustments)',
    adjSubtitle: 'สร้างแบบร่างปรับยอดโดยเจ้าหน้าที่คลัง และอนุมัติการตัดสต็อกโดยผู้ดูแลระบบ',
    adjBtnCreate: 'สร้างใบปรับปรุงสต็อก (Draft)',
    adjRecentTableTitle: 'รายการใบปรับปรุงสต็อกล่าสุด (Recent Adjustments & Drafts)',
    adjTableDocNo: 'เลขที่เอกสาร',
    adjTableReason: 'เหตุผลการปรับสต็อก',
    adjTableCreator: 'ผู้สร้างเอกสาร',
    adjTableDate: 'วันที่บันทึก',
    adjTableStatus: 'สถานะ',
    adjBtnViewDetail: 'ดูรายละเอียด',
    adjBtnViewOrApprove: 'เปิดดู / อนุมัติ',
    adjSearchTitle: 'ค้นหาเอกสารตามเลขที่เอกสาร หรือ UUID (Search Document)',
    adjSearchPlaceholder: 'ระบุเลขที่เอกสาร เช่น ADJ-... หรือระบุ UUID',
    adjSearchTablePlaceholder: 'ค้นหาเลขที่เอกสาร, เหตุผล, หรือชื่อผู้สร้าง...',
    adjFilterStatusAll: 'ทุกสถานะ',
    adjModalTitle: 'สร้างใบปรับปรุงสต็อก (Draft)',
    adjModalSubtitle: 'บันทึกแบบร่างตรวจนับหรือปรับปรุงยอด สามารถเพิ่มได้หลายรายการใน 1 ใบ',
    adjReasonLabel: 'เหตุผลการปรับสต็อก *',
    adjReasonPlaceholder: 'เช่น ปรับยอดจากการตรวจนับประจำเดือน',
    adjItemsTitle: 'รายการสินค้าที่ต้องการปรับปรุง',
    adjBtnAddLine: 'เพิ่มรายการ',
    adjItemNumber: 'รายการที่',
    adjSelectProduct: 'เลือกสินค้า *',
    adjSelectWarehouse: 'คลังสินค้า *',
    adjCountedQty: 'ยอดที่นับได้จริง *',
    adjSystemStock: 'คงเหลือในระบบ:',
    adjDiffStock: 'ผลต่างยอดสต็อก:',
    adjDiffIncrease: 'เพิ่มขึ้น',
    adjDiffDecrease: 'ลดลง',
    adjDiffEqual: 'ยอดเท่าเดิม',
    adjBtnSaveDraft: 'บันทึกแบบร่าง',
    adjSavingDraft: 'กำลังบันทึกแบบร่าง...',
    adjBtnApproveDoc: 'อนุมัติเอกสารและปรับปรุงยอดสต็อกจริง',
    adjApprovingDoc: 'กำลังดำเนินการอนุมัติ...',
    adjConfirmApprove: 'ยืนยันการอนุมัติเอกสารปรับสต็อกหรือไม่? ระบบจะตัดยอดและบันทึกลง Stock Ledger โดยอัตโนมัติ',
    adjApproveSuccess: 'อนุมัติเอกสารเรียบร้อยแล้ว สต็อกถูกปรับตามจำนวนใหม่',
    adjDetailTitle: 'รายละเอียดใบปรับปรุงสต็อก',
    adjDetailDocInfo: 'ข้อมูลเอกสารและรายการพัสดุ',
    adjTotalLines: 'รวมทั้งหมด',
    adjNoData: 'ยังไม่มีรายการใบปรับปรุงสต็อกในระบบ',
    adjTableColBefore: 'จำนวนก่อนปรับ',
    adjTableColAfter: 'จำนวนหลังปรับ',
    adjTableColDiff: 'ผลต่าง (Diff)',
    adjTableColLocation: 'ตำแหน่งจัดเก็บ',
    adjTableColLot: 'ล็อต',
    adjQuickReasonMonthly: 'ตรวจนับสต็อกประจำเดือน',
    adjQuickReasonDamage: 'สินค้าชำรุดเสียหาย',
    adjQuickReasonLost: 'พบสินค้าสูญหาย',
    adjQuickReasonSurplus: 'พบสินค้าเกินจากการตรวจนับ',
    adjStatusApprovedBadge: 'อนุมัติแล้ว (Approved)',
    adjStatusDraftBadge: 'แบบร่างรออนุมัติ (Draft)',
    adjReasonHeader: 'เหตุผล:',
    adjBtnAdminApprove: 'อนุมัติและตัดสต็อก (Admin Approve)',
    adjAdminOnlyApprove: 'เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถอนุมัติได้',
    adjTablePartHeader: 'รหัสสินค้า / ชื่อสินค้า',
    adjTableWarehouseHeader: 'คลังสินค้า / ตำแหน่ง',
    adjBtnEditQty: 'แก้ไขยอด',
    adjDraftItemsCount: 'รายการสินค้าที่ต้องการปรับปรุง',
    adjDeleteLine: 'ลบรายการนี้',
    adjAddLineToDraft: 'เพิ่มรายการสินค้าในใบปรับปรุงนี้',
    adjLocationPrefix: 'ตำแหน่ง:',

    // Alerts Page
    alertTitle: 'ระบบแจ้งเตือนสต็อกต่ำ (Low Stock Alerts)',
    alertSubtitle: 'บันทึกการส่งอีเมลแจ้งเตือนสินค้าต่ำกว่าเกณฑ์ พร้อมไฟล์ Excel แนบไปยังผู้จัดการคลัง',
    alertBtnRunCheck: 'สั่งตรวจสต็อกและส่งเตือนทันที',
    alertRunningCheck: 'กำลังตรวจสต็อกและส่งอีเมล...',
    alertHistoryTitle: 'ประวัติการส่งแจ้งเตือนล่าสุด (Alert Logs)',
    alertTableProduct: 'รหัสสินค้า / ชื่อสินค้า',
    alertTableWarehouse: 'คลังสินค้า',
    alertTableManager: 'ผู้จัดการคลังผู้รับแจ้งเตือน',
    alertTableChannel: 'ช่องทาง',
    alertTableSentAt: 'เวลาที่ส่ง',
    alertTableResult: 'สถานะการส่ง',
    alertDateCol: 'วันที่ตรวจพบ',
    alertRecipientCol: 'ผู้รับ (Manager)',
    alertStatusSent: 'ส่งสำเร็จ',
    alertStatusPending: 'รอดำเนินการ',
    alertStatusFailed: 'ส่งไม่สำเร็จ',
    alertEmpty: 'ยังไม่มีประวัติการแจ้งเตือนสต็อกต่ำในระบบ',
    alertHistoryHeader: 'ประวัติการแจ้งเตือนสต็อกต่ำ (Alert History)',
    alertTableProductHeader: 'รหัสสินค้า / ชื่อสินค้า',
    alertTableWarehouseHeader: 'คลังสินค้า',
    alertTableManagerHeader: 'ผู้รับ (Manager)',
    alertTableOnHandHeader: 'คงเหลือ',
    alertTableReorderHeader: 'จุดสั่งซื้อ',
    alertTableStatusHeader: 'สถานะการส่ง',
    alertLoadingHistory: 'กำลังโหลดประวัติการแจ้งเตือน...',

    // Issue & Receive Modals
    issueModalTitle: 'เบิกพัสดุออกจากคลัง',
    issueModalHeader: 'เบิกจ่ายพัสดุ (Goods Issue)',
    issueModalSubtitle: 'ตัดยอดออกจากคลังสินค้าและบันทึกประวัติการเบิก',
    issueSelectProduct: 'เลือกสินค้าที่ต้องการเบิก *',
    issueSelectWarehouse: 'เลือกคลังสินค้าที่ต้องการเบิก *',
    issueAvailableStock: 'ยอดคงเหลือที่ใช้ได้ในคลังนี้:',
    issueQtyLabel: 'จำนวนที่ต้องการเบิก *',
    issueRecipientLabel: 'ชื่อผู้เบิก / แผนก / ช่างที่รับผิดชอบ *',
    issueRecipientPlaceholder: 'เช่น แผนกซ่อมบำรุง หรือ ช่างสมชาย',
    issueReasonLabel: 'วัตถุประสงค์ / หมายเหตุการเบิก',
    issueReasonPlaceholder: 'เช่น ใช้เปลี่ยนถ่ายน้ำมันเรือลำที่ 3',
    issueBtnSubmit: 'ยืนยันการเบิกจ่าย',
    issueSubmitting: 'กำลังบันทึกการเบิกจ่าย...',

    receiveModalTitle: 'รับพัสดุเข้าคลังสินค้า',
    receiveModalHeader: 'รับพัสดุเข้าคลัง (Goods Receipt / Restock)',
    receiveModalSubtitle: 'เติมยอดสต็อกสินค้าเดิมที่มีอยู่ในคลัง',
    receiveItemLabel: 'สินค้า / อะไหล่',
    receiveSelectPlaceholder: '-- เลือกสินค้าที่ต้องการเติมสต็อก --',
    receiveWarehouseLabel: 'คลังสินค้าปลายทาง',
    receiveSelectWhPlaceholder: '-- เลือกคลังสินค้า --',
    receiveQtyLabel: 'จำนวนที่รับเข้า',
    receiveCostLabel: 'ต้นทุนต่อหน่วย (บาท) (ไม่บังคับ)',
    receiveCostPlaceholder: 'หากเว้นว่างจะใช้ต้นทุนเดิม',
    receivePriceLabel: 'ราคาขายต่อหน่วย (บาท) (ไม่บังคับ)',
    receivePricePlaceholder: 'หากระบุจะอัปเดตราคาขายของสินค้านี้',
    receivePoLabel: 'เลขที่ใบสั่งซื้อ (PO No.)',
    receivePoPlaceholder: 'เช่น PO-2026-0042',
    receiveLotLabel: 'เลขที่ล็อต / ชุดการผลิต (Lot No.)',
    receiveLotPlaceholder: 'เช่น LOT-202611-01 หรือ BATCH-A',
    receiveSectionProcurement: '1. ข้อมูลการสั่งซื้อและคู่ค้า (PO / Lot / Supplier)',
    receiveSectionItem: '2. รายการพัสดุและคลังจัดเก็บ (Product & Warehouse)',
    receiveSectionPricing: '3. ปริมาณและราคา (Quantity & Pricing)',
    receiveSupplierLabel: 'ซัพพลายเออร์ / ผู้จัดส่ง',
    receiveSupplierPlaceholder: 'เช่น บจก. สยามมารีน หรือ บริษัทคู่ค้า',
    receiveNotesLabel: 'หมายเหตุ / เลขที่ใบส่งของ (PO / DO)',
    receiveNotesPlaceholder: 'เช่น PO-2024-001 หรือ เติมสต็อกประจำสัปดาห์',
    receiveBtnSubmit: 'ยืนยันการรับเข้าคลัง',
    receiveSubmitting: 'กำลังบันทึกการรับเข้า...',

    // Login Page
    loginWelcome: 'ยินดีต้อนรับสู่ระบบสต็อก',
    loginSubtitle: 'กรุณาเข้าสู่ระบบด้วยบัญชีองค์กร Cirrus Marine',
    loginEmailLabel: 'ชื่อผู้ใช้ หรือ อีเมล',
    loginEmailPlaceholder: 'เช่น admin, Meow หรือ user@cirrusmarine.com',
    loginPasswordLabel: 'รหัสผ่าน',
    loginPasswordPlaceholder: 'ระบุรหัสผ่านของคุณ',
    loginBtnSubmit: 'เข้าสู่ระบบ',
    loginSubmitting: 'กำลังเข้าสู่ระบบ...',
    loginDemoCredentials: 'บัญชีสำหรับทดสอบระบบ:',

    // In-App Notifications
    notifTitle: 'การแจ้งเตือน',
    notifMarkAllRead: 'อ่านทั้งหมด',
    notifEmpty: 'ไม่มีการแจ้งเตือนในขณะนี้',
    notifUnreadBadge: 'ยังไม่อ่าน',
    notifJustNow: 'เมื่อสักครู่',
    notifMinutesAgo: 'นาทีที่แล้ว',
    notifHoursAgo: 'ชั่วโมงที่แล้ว',
    notifDaysAgo: 'วันที่แล้ว',
    notifTypeWarning: 'แจ้งเตือนสำคัญ',
    notifTypeSuccess: 'สำเร็จ',
    notifTypeInfo: 'ข้อมูลพัสดุ',
    notifTypeReminder: 'รอการตรวจสอบ',

    // Stock Movements Page
    movTitle: 'สมุดบัญชีคุมสต็อกและความเคลื่อนไหว (Stock Movement)',
    movSubtitle: 'ตรวจสอบบันทึกสินค้าเข้า-ออก (+/-) และยอดคงเหลือสะสมสุทธิจากสมุดบัญชีสต็อก (Stock Ledger)',
    movInflow: 'ยอดรับเข้าหน้านี้ (Inflow)',
    movOutflow: 'ยอดเบิกจ่ายหน้านี้ (Outflow)',
    movNetChange: 'ผลต่างสุทธิหน้านี้ (Net Change)',
    movTotalRecords: 'ประวัติการเคลื่อนไหวทั้งหมด',
    movUnitText: 'หน่วยพัสดุ',
    movLedgerEntries: 'รายการในสมุดบัญชี',
    movFilterTitle: 'ตัวกรองและค้นหาประวัติสต็อก (Search & Filters)',
    movClearFilters: 'ล้างตัวกรองทั้งหมด',
    movSearchPlaceholder: 'ค้นหาชื่อสินค้า, รหัส Part No., ผู้ทำรายการ หรือหมายเหตุ...',
    movAllWarehouses: 'คลังสินค้าทั้งหมด (All Warehouses)',
    movAllTypes: 'ประเภททั้งหมด (All Types)',
    movTypeReceipt: 'รับเข้าพัสดุ (+ Receipt)',
    movTypeIssue: 'เบิกจ่ายพัสดุ (- Issue)',
    movTypeAdjustment: 'ปรับยอดสต็อก (Adjustment)',
    movStartDate: 'ตั้งแต่วันที่',
    movEndDate: 'ถึงวันที่',
    movColDateTime: 'วัน-เวลา (Date/Time)',
    movColItem: 'สินค้า (Item / Part)',
    movColWarehouse: 'คลังพัสดุ (Warehouse)',
    movColType: 'ประเภท (Type)',
    movColQty: 'จำนวน (+/- Movement)',
    movColBalance: 'ยอดคงเหลือสะสม (Balance)',
    movColPerformer: 'ผู้ทำรายการ (By)',
    movColRefNotes: 'เอกสาร / หมายเหตุ (Reference / Notes)',
    movLoading: 'กำลังโหลดสมุดบัญชีคุมสต็อก...',
    movEmptyTitle: 'ไม่พบประวัติความเคลื่อนไหวสต็อก',
    movEmptyDescFiltered: 'ลองปรับเปลี่ยนเงื่อนไขการค้นหาหรือตัวกรอง',
    movEmptyDescNone: 'ยังไม่มีการทำรายการเบิกหรือรับสินค้าในระบบ',
    movBadgeReceipt: 'รับเข้าพัสดุ',
    movBadgeIssue: 'เบิกจ่ายพัสดุ',
    movBadgeAdjustment: 'ปรับยอดสต็อก',
    movInThisWarehouse: 'ในคลังนี้',
    movDefaultStaff: 'เจ้าหน้าที่คลัง',
    movRef: 'อ้างอิง',
    movShowing: 'แสดง',
    movPerPage: 'รายการ',
    movFromTotal: 'จากทั้งหมด',

    // Combobox
    comboboxPlaceholder: 'พิมพ์เพื่อค้นหาชื่อ, รหัส, หรือบาร์โค้ด...',
    comboboxBrand: 'แบรนด์',
    comboboxCategory: 'หมวด',
    comboboxNoResults: 'ไม่พบสินค้าที่ตรงกับคำค้นหา',

    // New Movement Badges & Types
    movBadgeReturn: 'รับคืนพัสดุ',
    movBadgeSale: 'ขายสินค้า',
    movTypeReturn: 'รับคืนพัสดุ (Return)',
    movTypeSale: 'ขายสินค้า (Sale)',

    // Requisitions & Return Modal
    prodBtnReturn: 'รับคืนพัสดุ',
    prodBtnSale: 'ขายสินค้า',
    prodSellingPrice: 'ราคาขาย',
    returnModalTitle: 'รับคืนพัสดุตามใบเบิก (Return Goods)',
    returnModalSubtitle: 'บันทึกการส่งคืนอุปกรณ์หรือพัสดุที่เบิกใช้งานพร้อมตรวจสอบสภาพ',
    returnSelectRequisition: 'เลือกใบเบิกที่ต้องการคืนพัสดุ',
    returnLoadingReqs: 'กำลังโหลดรายการใบเบิกที่ค้างคืน...',
    returnNoPendingReqs: 'ไม่มีใบเบิกพัสดุที่ค้างคืนอยู่ในขณะนี้ (คืนครบหมดแล้ว)',
    returnBorrower: 'ผู้เบิกพัสดุ',
    returnBorrowDate: 'วันที่เบิก',
    returnExpectedDate: 'กำหนดคืน (Expected)',
    returnOverdueDays: 'เกินกำหนด',
    returnReturnerName: 'ชื่อผู้ส่งคืนพัสดุ',
    returnReturnerPlaceholder: 'ระบุชื่อผู้ส่งคืน หรือผู้รับมอบหมาย',
    returnActualDate: 'วันที่คืนจริง',
    returnEvidencePhoto: 'แนบลิงก์รูปถ่ายพัสดุที่คืน (ถ้ามี)',
    returnEvidencePlaceholder: 'https://... ลิงก์รูปถ่ายสภาพพัสดุ',
    returnNotes: 'หมายเหตุการคืน',
    returnNotesPlaceholder: 'ระบุรายละเอียดเพิ่มเติม หรือสภาพการใช้งาน',
    returnItemsTitle: 'รายการพัสดุในใบเบิกและจำนวนที่ส่งคืน',
    returnQtyLabel: 'จำนวนที่คืนปกติ (เข้าสต็อก)',
    returnConsumedLabel: 'ใช้ไปในงาน/หมดสภาพ (Consumed)',
    returnConsumedHint: 'พัสดุที่ใช้หมดไป ไม่นำกลับเข้าสต็อก',
    returnConditionLabel: 'สภาพพัสดุที่คืน',
    returnConditionGood: 'สภาพดี สมบูรณ์',
    returnConditionDamaged: 'ชำรุด เสียหาย',
    returnConditionLost: 'สูญหาย / ใช้หมด',
    returnSuccessTitle: 'บันทึกการรับคืนพัสดุสำเร็จ',
    returnDocNo: 'เลขที่เอกสารรับคืน',
    returnStatusAllCompleted: 'คืนครบถ้วนแล้ว ✅',
    returnStatusPartial: 'คืนบางส่วน (ยังค้างอยู่) ⏳',
    returnBtnSubmit: 'บันทึกการรับคืนพัสดุ',
    returnSubmitting: 'กำลังบันทึกการรับคืน...',
    returnCloseWindow: 'ปิดหน้าต่าง',

    // Sale Modal
    saleModalTitle: 'บันทึกการขายสินค้า (Record Sale)',
    saleModalSubtitle: 'ตัดยอดสต็อกสินค้าพร้อมบันทึกราคาขายและข้อมูลลูกค้า',
    saleCustomerSection: 'ข้อมูลลูกค้าและการชำระเงิน',
    saleCustomerName: 'ชื่อลูกค้า / บริษัท',
    saleCustomerNamePlaceholder: 'เช่น บจก. มารีน ทรานสปอร์ต',
    saleCustomerPhone: 'เบอร์โทรศัพท์',
    saleCustomerPhonePlaceholder: 'เช่น 081-234-5678',
    salePaymentMethod: 'ช่องทางชำระเงิน',
    salePaymentCash: 'เงินสด (Cash)',
    salePaymentTransfer: 'โอนเงิน (Transfer)',
    salePaymentCredit: 'เครดิตเทอม (Credit Term)',
    salePaymentStatus: 'สถานะการชำระเงิน',
    saleStatusPaid: 'ชำระเงินแล้ว (Paid)',
    saleStatusPending: 'รอชำระเงิน (Pending)',
    saleWarehouse: 'คลังสินค้าที่ตัดจ่าย',
    saleItemsTitle: 'รายการสินค้าที่ขาย',
    saleBtnAddLine: 'เพิ่มรายการสินค้า',
    saleItemNumber: 'รายการที่',
    saleSelectProduct: 'เลือกสินค้าที่ต้องการขาย',
    saleQtyLabel: 'จำนวนที่ขาย',
    saleUnitPriceLabel: 'ราคาขายต่อหน่วย (฿)',
    saleLineTotal: 'รวมเงิน',
    saleSubtotal: 'ยอดรวมก่อนส่วนลด',
    saleDiscount: 'ส่วนลดทั้งหมด (฿)',
    saleGrandTotal: 'ยอดรวมสุทธิทั้งสิ้น',
    saleNotes: 'หมายเหตุการขาย / เลขที่อ้างอิงบิล',
    saleNotesPlaceholder: 'เช่น ส่งมอบให้คุณสมชาย พร้อมใบส่งของชั่วคราว',
    saleBtnSubmit: 'ยืนยันบันทึกการขายและตัดสต็อก',
    saleSubmitting: 'กำลังบันทึกการขาย...',
    saleSuccessTitle: 'บันทึกรายการขายสำเร็จ',
    saleInvoiceNo: 'เลขที่บิลขาย',
    saleTotalAmount: 'ยอดรวม',
    saleCustomerLabel: 'ลูกค้า',
    saleCloseWindow: 'ปิดหน้าต่าง',

    // Batch Issue & Receive additions
    issueBatchTitle: 'เบิกจ่ายพัสดุ (Goods Issue)',
    issueBatchSubtitle: 'รองรับการเบิกสินค้าครั้งละหลายรายการ (Batch Issue)',
    issueHeaderInfo: 'ข้อมูลผู้ขอเบิกและวัตถุประสงค์ (Issue Header)',
    issueBorrowerName: 'ชื่อผู้ขอเบิก / แผนก / ช่างผู้รับผิดชอบ',
    issueBorrowerPlaceholder: 'เช่น ช่างเอกชัย / ฝ่ายซ่อมบำรุง',
    issueWorkOrder: 'เหตุผลการเบิก / เลขที่ใบสั่งงาน (Reason / Work Order)',
    issueWorkOrderPlaceholder: 'เช่น ซ่อมเครื่องยนต์เรือสปีดโบ๊ท ทะเบียน 64-1234',
    issuePhotoUrl: 'ลิงก์รูปถ่ายหลักฐานการเบิก (ถ้ามี)',
    issuePhotoUrlPlaceholder: 'https://... หรือแนบลิงก์รูปถ่ายตอนเบิก',
    issueItemsCount: 'รายการพัสดุที่ต้องการเบิก',
    issueBtnAddProduct: 'เพิ่มสินค้าอีกรายการ',
    issueItemNo: 'รายการที่',
    issueWhSelect: 'คลังสินค้าที่เบิกออก',
    issueQtyHeader: 'จำนวนที่เบิก',
    issueOverStockWarning: 'จำนวนที่เบิกเกินสต็อกที่มีอยู่ในคลังนี้',
    issueConfirmBatch: 'ยืนยันการเบิกพัสดุ',

    receiveBatchTitle: 'รับเข้าสินค้าพัสดุ (Goods Receipt)',
    receiveBatchSubtitle: 'บันทึกการรับสินค้าใหม่เข้าคลัง รองรับการรับสินค้าครั้งละหลายรายการ (Batch Restock)',
    receiveDocHeader: 'ข้อมูลเอกสารการรับเข้า (Document Header)',
    receiveItemsCount: 'รายการสินค้าที่รับเข้า',
    receiveBtnAddProduct: 'เพิ่มสินค้าอีกรายการ',
    receiveConfirmBatch: 'ยืนยันรับเข้า',

    // Common / Policy / Unit additions
    returnPolicyNoneShort: 'ของสิ้นเปลือง',
    returnPolicyPartialShort: 'วัสดุเหลือคืน',
    returnPolicyFullShort: 'เครื่องมือยืม',
    returnPolicyContainerOnlyShort: 'คืนเฉพาะภาชนะ',
    returnPolicyNoneLong: 'ของสิ้นเปลือง (ไม่ต้องคืน)',
    returnPolicyPartialLong: 'วัสดุ (เหลือคืนได้)',
    returnPolicyFullLong: 'เครื่องมือ (ต้องคืนครบ)',
    returnPolicyContainerOnlyLong: 'คืนเฉพาะภาชนะ (Container Only)',
    btnRemoveItem: 'ลบรายการนี้',
    btnDoneClose: 'เสร็จสิ้น / ปิดหน้าต่าง',
    unitPieces: 'ชิ้น',
    unitUnits: 'หน่วย',
    summaryItemCount: 'จำนวนรายการ',

    // ErrorBoundary
    errBoundaryTitle: 'เกิดข้อผิดพลาดในการแสดงผล',
    errBoundaryDesc: 'ระบบตรวจพบข้อผิดพลาดที่ไม่คาดคิด กรุณาลองรีเฟรชหน้าเว็บ หรือกลับสู่หน้าหลัก',
    errBoundaryReload: 'รีเฟรชหน้าเว็บ',
    errBoundaryHome: 'กลับสู่หน้าหลัก',

    // LoginPage additions
    loginErrFallback: 'เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบข้อมูล',
    loginDemoClickHint: '(คลิกเพื่อกรอกอัตโนมัติ)',
    loginFooterPolicy: 'เข้าสู่ระบบเฉพาะบุคลากรที่ได้รับสิทธิ์ตามนโยบายองค์กร',

    // Movements & Alerts additions
    movErrLoad: 'ไม่สามารถโหลดประวัติความเคลื่อนไหวสต็อกได้',
    alertTotalLogs: 'ประวัติแจ้งเตือนทั้งหมด',

    // ProductsPage additions
    prodErrExport: 'ดาวน์โหลด Excel ไม่สำเร็จ',
    prodErrLoadMeta: 'ไม่สามารถโหลดข้อมูลตัวเลือกได้',
    prodAddSuccessMsg: 'บันทึกเพิ่มสินค้าใหม่สำเร็จเรียบร้อยแล้ว',
    prodAddErrFallback: 'เกิดข้อผิดพลาดในการบันทึกสินค้า',
    prodAddErrPartNo: 'กรุณาระบุรหัสสินค้า (Part No.)',
    prodAddErrPartName: 'กรุณาระบุชื่อสินค้า (Part Name)',
    prodAddErrCategory: 'กรุณาเลือกหมวดหมู่สินค้า',
    prodAddErrUnit: 'กรุณาเลือกหน่วยนับสินค้า',
    prodQuickIssueTitle: 'เบิกจ่ายพัสดุนี้',
    prodQuickIssueBtn: 'เบิก',
    prodQuickReceiveTitle: 'รับพัสดุนี้เข้าคลัง',
    prodQuickReceiveBtn: 'รับเข้า',
    prodDetailCodeLabel: 'รหัส',
    prodDetailCategoryLabel: 'หมวดหมู่',
    prodAddPartNoPlaceholder: 'เช่น STL-SS400-06',
    prodAddBarcodePlaceholder: 'เช่น 8851234000018',
    prodAddPartNamePlaceholder: 'เช่น เหล็กแผ่นต่อเรือ SS400 (6x1500x6000 mm)',
    prodAddItemTypeLabel: 'ชนิดพัสดุ (Item Type)',
    prodItemTypePart: 'อะไหล่ / พัสดุ (Part)',
    prodItemTypeTool: 'เครื่องมือช่าง (Tool)',
    prodItemTypeProduct: 'สินค้าสำเร็จรูป (Product)',
    prodAddReturnPolicyLabel: 'นโยบายการคืนพัสดุ (Return Policy)',
    prodAddReturnPolicyHint: 'การคืนของช่าง',
    prodReturnPolicyOptNone: '🟢 ของสิ้นเปลือง (ใช้แล้วหมดไป / ไม่ต้องคืน)',
    prodReturnPolicyOptPartial: '🟡 วัสดุใช้งาน (เหลือคืนได้ / ปิดงานได้)',
    prodReturnPolicyOptFull: '🔴 เครื่องมือยืม (ต้องนำส่งคืนคลังครบ)',
    prodReturnPolicyOptContainerOnly: '🟣 คืนเฉพาะภาชนะ (Container Only)',
    prodAddCatalogSubtitle: 'ลงทะเบียนข้อมูลสินค้าหลักเข้าสู่ระบบ (ยอดสต็อกตั้งต้น = 0)',
    prodAddNoInitialStockNotice: 'การบันทึกนี้เป็นการขึ้นทะเบียนสินค้าในระบบ (ยอดคงเหลือเริ่มต้น = 0 ชิ้น) เมื่อมีของจริงมาส่ง ให้บันทึกรับเข้าที่เมนู "รับพัสดุเข้าคลัง" พร้อมระบุเลขที่ใบสั่งซื้อ (PO) และหมายเลขล็อต (Lot) เพื่อความถูกต้องทางบัญชี',

    // AdjustmentsPage additions
    statusPendingApproval: 'รอการอนุมัติ (Pending)',
    statusRejected: 'ปฏิเสธ (Rejected)',
    adjErrLoadMeta: 'ไม่สามารถโหลดข้อมูลสินค้าหรือคลังสินค้าได้',
    adjErrNotFound: 'ไม่พบเอกสารปรับปรุงสต็อก',
    adjErrReasonRequired: 'กรุณาระบุเหตุผลการปรับสต็อก',
    adjErrLinesRequired: 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ',
    adjErrSelectProduct: 'กรุณาเลือกสินค้า',
    adjErrSelectWarehouse: 'กรุณาเลือกคลังสินค้า',
    adjErrInvalidQty: 'กรุณาระบุจำนวนใหม่ที่นับได้จริงเป็นตัวเลขมากกว่าหรือเท่ากับ 0 (ทศนิยมไม่เกิน 3 ตำแหน่ง)',
    adjErrDuplicateLine: 'พบรายการซ้ำในคลังเดียวกันในแบบร่าง',
    adjCreateSuccessPrefix: 'สร้างเอกสารแบบร่างสำเร็จ',
    adjErrCreateFallback: 'เกิดข้อผิดพลาดในการสร้างแบบร่าง',
    adjErrUpdateQty: 'อัปเดตจำนวนไม่สำเร็จ',
    adjApproveSuccessPrefix: 'อนุมัติเอกสารเรียบร้อยแล้ว สต็อกถูกปรับตามจำนวนใหม่',
    adjErrApproveFallback: 'การอนุมัติล้มเหลว',
    adjClearSearchTitle: 'ล้างคำค้นหา',
    adjNoMatchSearch: 'ไม่พบเอกสารปรับปรุงสต็อกที่ตรงกับเงื่อนไขค้นหา',
    adjQtyPlaceholder: 'เช่น 48',
    adjStatusExpired: 'หมดอายุ (>24 ชม.)',
    adjExpiredNoticeTitle: 'เอกสารแบบร่างนี้หมดอายุแล้ว (เกิน 24 ชั่วโมง)',
    adjExpiredNoticeDesc: 'ระบบไม่อนุญาตให้อนุมัติใบปรับสต็อกที่สร้างไว้เกิน 24 ชั่วโมง เพื่อป้องกันยอดสต็อกคลาดเคลื่อน กรุณาสร้างแบบร่างใหม่เพื่อดึงยอดคงเหลือล่าสุด',

    // IssueStockModal additions
    issueErrBorrowerRequired: 'กรุณาระบุชื่อผู้ขอเบิก แผนก หรือช่างผู้รับผิดชอบ',
    issueErrSelectProduct: 'กรุณาเลือกสินค้าในรายการที่',
    issueErrSelectWarehouse: 'กรุณาเลือกคลังสินค้าที่ต้องการเบิก',
    issueErrInvalidQty: 'กรุณาระบุจำนวนที่เบิกเป็นตัวเลขมากกว่า 0',
    issueErrOverStock: 'จำนวนที่ต้องการเบิกเกินจำนวนคงเหลือที่ใช้ได้ในคลังนี้',
    issueSuccessPrefix: 'ออกใบเบิกพัสดุสำเร็จ เลขที่',
    issueSuccessTotalDeducted: 'ตัดยอดรวม',
    issueErrFallback: 'เกิดข้อผิดพลาดในการเบิกจ่ายพัสดุ',
    issueMainWarehouse: 'คลังสินค้าหลัก',
    issueSelectProductPlaceholder: 'เลือกสินค้าที่ต้องการเบิก',
    issueCheckingStock: 'เช็กสต็อก...',
    issueAvailableLabel: 'ใช้ได้',
    issueRemainingInWh: 'คงเหลือในคลังนี้',
    issueAllConsumableNotice: 'รายการพัสดุที่เลือกทั้งหมดเป็นของสิ้นเปลือง (ใช้แล้วหมดไป) ระบบจะตัดสต็อกและบันทึกปิดใบเบิกให้อัตโนมัติทันที โดยไม่ต้องทำเรื่องคืนในภายหลัง',
    issueTotalDeductUnits: 'ยอดตัดพัสดุรวม',
    issueSomeOverStock: 'มีบางรายการที่ระบุจำนวนเกินสต็อกคงเหลือ',

    // ReceiveStockModal additions
    receiveSampleNotes: 'ตรวจรับสินค้าตามใบสั่งซื้อ (Auto-loaded from PO)',
    receiveSampleLotNote: 'รับเข้าล็อต',
    receiveSampleFrom: 'จาก',
    receiveErrSelectWarehouse: 'กรุณาเลือกคลังสินค้าปลายทาง',
    receiveErrSelectProduct: 'กรุณาเลือกสินค้าในรายการที่',
    receiveErrInvalidQty: 'กรุณาระบุจำนวนที่รับเข้าเป็นตัวเลขมากกว่า 0',
    receiveSuccessPrefix: 'รับพัสดุเข้าคลังสำเร็จทั้งหมด',
    receiveErrFallback: 'เกิดข้อผิดพลาดในการรับสินค้าเข้าคลัง',
    receiveLoadSamplePoTitle: 'จำลองดึงข้อมูลสินค้าทั้งหมดจากใบสั่งซื้อ PO เข้ามาอัตโนมัติ',
    receiveLoadSamplePoBtn: 'โหลดตัวอย่าง PO',
    receiveAutoPoTitle: 'สร้างเลขที่ใบสั่งซื้ออัตโนมัติ',
    receiveAutoPoBtn: 'รันเลข PO',
    receiveSuppliersCountSuffix: 'คู่ค้าในระบบ',
    receiveSupplierSearchPlaceholder: 'พิมพ์ค้นหาหรือเลือกซัพพลายเออร์...',
    receiveContactLabel: 'ติดต่อ',
    receiveAutoLotAllTitle: 'สร้างและเติมเลขล็อตให้อัตโนมัติทุกรายการในตาราง',
    receiveAutoLotAllBtn: 'รันเลขล็อตทุกแถว',
    receiveSelectProductPlaceholder: 'เลือกสินค้า',
    receiveQtyFieldLabel: 'จำนวนรับเข้า',
    receiveLotFieldLabel: 'เลขล็อต (Lot No.)',
    receiveAutoLotRowTitle: 'สร้างเลขล็อตแถวนี้อัตโนมัติ',
    receiveAutoLotRowBtn: 'รันเลขอัตโนมัติ',
    receiveUnitCostFieldLabel: 'ราคาทุน/หน่วย (฿)',
    receiveUnitSellFieldLabel: 'ราคาขาย/หน่วย (฿)',
    receiveTotalUnitsLabel: 'ยอดรวมพัสดุ',
    receiveTotalCostLabel: 'มูลค่ารวมต้นทุน',
    receiveErrPoRequired: 'กรุณาระบุเลขที่ใบสั่งซื้อ (PO No.)',
    receiveErrLotRequired: 'กรุณาระบุเลขล็อต (Lot No.)',
    quickAddProductFromSearch: 'สร้างสินค้าใหม่',

    // ReturnStockModal additions
    returnErrLoadReqs: 'ไม่สามารถโหลดรายการใบเบิกได้',
    returnErrSelectReq: 'กรุณาเลือกใบเบิกที่ต้องการคืน',
    returnErrReturnerRequired: 'กรุณาระบุชื่อผู้นำส่งคืน',
    returnErrNegativeQty: 'จำนวนคืนหรือจำนวนที่ใช้ไปต้องไม่ติดลบ',
    returnErrExceedRemaining: 'ยอดรวม (คืน + ใช้ไป) เกินจำนวนที่ค้างอยู่',
    returnErrNoItemQty: 'กรุณาระบุจำนวนสินค้าที่คืน หรือจำนวนที่ใช้ไปในงาน อย่างน้อย 1 รายการ',
    returnErrFallback: 'เกิดข้อผิดพลาดในการบันทึกการรับคืน',
    returnOptBorrower: 'ผู้เบิก',
    returnOptNoDept: 'ไม่ระบุฝ่าย',
    returnOptRemaining: 'ค้าง',
    returnOptOverdueTag: '[เกินกำหนด]',
    returnCompletedBadge: 'ครบถ้วนแล้ว (ไม่มีค้างส่งคืน)',
    returnQuickAllConsumedTitle: 'บันทึกว่าใช้ไปในงานทั้งหมด',
    returnQuickAllConsumedBtn: 'ใช้หมดแล้ว',
    returnQuickAllReturnedTitle: 'นำส่งคืนคลังทั้งหมด',
    returnQuickAllReturnedBtn: 'คืนทั้งหมด',

    // SaleStockModal additions
    saleErrCustomerRequired: 'กรุณาระบุชื่อลูกค้า หรือบริษัทลูกค้า',
    saleErrSelectProduct: 'กรุณาเลือกสินค้าในรายการที่',
    saleErrInvalidQty: 'จำนวนที่ขายต้องมากกว่า 0',
    saleErrNegativePrice: 'ราคาขายต้องไม่ติดลบ',
    saleErrFallback: 'เกิดข้อผิดพลาดในการบันทึกการขาย',
    saleCustomerAddressLabel: 'ที่อยู่ลูกค้า / หน้างานส่งของ',
    saleCustomerAddressPlaceholder: 'เช่น เลขที่ 123 ท่าเรือแหลมฉบัง ชลบุรี',
    saleCustomerTaxIdLabel: 'เลขประจำตัวผู้เสียภาษี (Tax ID)',
    saleCustomerTaxIdPlaceholder: 'เช่น 01055xxxxxxxx',
  },

  en: {
    // Brand & Nav
    brandTitle: 'CIRRUS MARINE',
    brandSubtitle: 'Inventory & Warehouse Management',
    navDashboard: 'Dashboard',
    navProducts: 'Products & Stock',
    navMovements: 'Stock Movements',
    navAdjustments: 'Stock Adjustments',
    navAlerts: 'Low Stock Alerts',
    navLogout: 'Sign Out',
    userDefaultRole: 'Standard User',
    navGroupOverview: 'Overview',
    navGroupInventory: 'Inventory',
    navGroupControl: 'Control & Alerts',
    cmdSearchPlaceholder: 'Search products or actions...',
    cmdModalPlaceholder: 'Type product name, SKU, or choose an action...',
    cmdSectionQuickActions: 'Quick Actions',
    cmdSectionNavigation: 'Navigation',
    cmdSectionProducts: 'Matching Products',
    cmdNoResults: 'No matching commands or products',
    cmdHintNavigate: 'Navigate',
    cmdHintOpen: 'Select',
    cmdHintClose: 'Close',
    loginShowPassword: 'Show password',
    loginHidePassword: 'Hide password',

    // Common UI
    loading: 'Loading...',
    loadingCheckingAuth: 'Verifying session authentication...',
    refresh: 'Refresh',
    cancel: 'Cancel',
    confirm: 'Confirm',
    save: 'Save',
    close: 'Close',
    delete: 'Delete',
    search: 'Search',
    searchPlaceholder: 'Search query...',
    total: 'Total',
    itemsUnit: 'items',
    actions: 'Actions',
    date: 'Date',
    status: 'Status',
    success: 'Success',
    error: 'Error',
    details: 'Details',
    back: 'Back',
    all: 'All',
    copyright: 'All rights reserved.',
    systemDescription: 'Enterprise Inventory and Warehouse Management System',
    pageText: 'Page',
    ofText: 'of',
    prevText: 'Previous',
    nextText: 'Next',

    // Stock Status Badges
    statusNormal: 'Normal',
    statusLowStock: 'Low Stock',
    statusOutOfStock: 'Out of Stock',
    statusDraft: 'Draft',
    statusApproved: 'Approved',
    statusCancelled: 'Cancelled',

    // Movement Types
    movReceipt: 'Receipt',
    movIssue: 'Issue',
    movAdjustment: 'Adjustment',
    movTransferIn: 'Transfer In',
    movTransferOut: 'Transfer Out',
    movReturn: 'Return',
    movDisposal: 'Disposal',

    // Dashboard Page
    dashTitle: 'Warehouse Dashboard & Analytics',
    dashSubtitle: 'Real-time metrics, movement trends, and stock availability across all warehouses.',
    dashFleetBanner: 'Cirrus Marine Fleet & Spares Management',
    dashTotalProducts: 'Total Catalog Items',
    dashNormalStock: 'Normal Available Stock',
    dashLowStock: 'Low Stock (Reorder Alert)',
    dashOutOfStock: 'Out of Stock',
    dashStockMovementsTitle: '7-Day Stock Inflow vs Outflow',
    dashStockMovementsSubtitle: 'Comparing restock receipts and issue movements over the past week',
    dashReceipts: 'Receipts (In)',
    dashIssues: 'Issues (Out)',
    dashAdjustments: 'Adjustments',
    dashStockHealthTitle: 'Stock Health Distribution',
    dashFastMovingTitle: 'Top 5 Fast-Moving Items',
    dashFastMovingSubtitle: 'Ranked by total quantity moved in the Stock Ledger to avoid stockouts',
    dashWarehouseDistTitle: 'Stock by Warehouse',
    dashCategoryDistTitle: 'Stock by Category',
    dashRemaining: 'Remaining',
    dashNetMovement: 'Net',
    dashOfTotalSku: 'of total',
    dashLowStockCard: 'Low Stock (Reorder)',
    dashLowStockDesc: 'At or below reorder threshold',
    dashCheckStock: 'Inspect Stock',
    dashOutOfStockCard: 'Out of Stock',
    dashOutOfStockDesc: 'Available balance is 0',
    dashViewOutOfStock: 'View Out of Stock',
    dashPendingAdjustments: 'Pending Adjustments',
    dashPendingAdjustmentsDesc: 'Draft documents pending approval',
    dashGoToAdjustments: 'Go to Adjustments',
    dashInflowOutflowDesc: 'Comparing receipts (green) vs issues (red) based on real Stock Ledger entries',
    dashRealtimeNote: '💡 Data updated in real time via ledger records',
    dashDailyAnalysis: 'Daily analysis',
    dashPeriodDaily: 'Daily (7D)',
    dashPeriodMonthly6: '6 Months',
    dashPeriodMonthly12: '12 Months',
    dashInflowOutflowMonthlyDesc: 'Monthly inbound receipts vs outbound issues',
    dashMonthlyAnalysis: 'Monthly Analytics',
    dashBtnExportPdf: 'Export PDF',
    dashPdfReportTitle: 'Inventory & Stock Overview Report',
    dashPdfGeneratedAt: 'Generated At',
    dashPdfGeneratedBy: 'Generated By',
    dashPdfChartPeriod: 'Chart Period',
    dashPdfFooterNote: 'Report generated by Cirrus Marine Inventory Management System',
    dashUrgentReturnTitle: 'Borrowed Items Return Tracking',
    dashUrgentOverdueBadge: 'Overdue {count}',
    dashUrgentDueTodayBadge: 'Due Today {count}',
    dashUrgentOverdueDays: '-{days}d',
    dashUrgentToday: 'Today',
    dashUrgentMoreCount: '+{count} more',
    dashUrgentRecordReturn: 'Record Return',
    dashUrgentViewAll: 'View All',
    dashPdfPreparedBy: 'Prepared By',
    dashPdfReviewedBy: 'Reviewed / Approved By',
    dashStockHealthDesc: 'Categorized by inventory safety thresholds',
    dashAllHistory: 'All History',
    dashNoMovement: 'No movements recorded in the past 7 days',
    dashNoMovementSystem: 'No item movements recorded in the system yet',
    dashWarehouseReal: 'Active Warehouses',
    dashStoredItems: 'stored item types',
    dashTotalOnHand: 'Total on-hand balance',
    dashMainCategories: 'Main Item Categories',
    dashSparesCard: 'Marine Fleet Spares & Equipment',
    dashSparesCardDesc: 'Lookup on-hand stock and verify reorder points across warehouses',
    dashAdjustmentCard: 'Stock Adjustments',
    dashAdjustmentCardDesc: 'Create physical count drafts with approval workflow',
    dashDownloadExcelCard: 'Download Stock Excel Report',
    dashDownloadExcelCardDesc: 'Export on-hand available stock and reorder points',
    dashRecentMovements: 'Recent Stock Movements',
    dashRecentMovementsDesc: 'Stock Ledger records every receipt, issue, and adjustment',
    dashViewItemBalances: 'View Item Balances',
    dashViewAllMovements: 'View All Movements',
    dashLoadingMovements: 'Loading movements...',
    dashNoMovementsTable: 'No stock movements in the system yet',
    dashColDateTime: 'Date-Time',
    dashColType: 'Type',
    dashColItem: 'Item / Part',
    dashColWarehouse: 'Warehouse',
    dashColQty: 'Quantity (+/-)',
    dashColPerformer: 'Performer',
    dashColNotes: 'Notes',

    // Products Page
    prodTitle: 'Inventory Items & Stock',
    prodSubtitle: 'Manage item catalog, monitor on-hand balances, and record ledger movements.',
    prodBtnExport: 'Export Excel',
    prodBtnIssue: 'Issue Stock',
    prodBtnReceive: 'Receive Stock',
    prodBtnAdd: 'Add Product',
    prodBtnEdit: 'Edit',
    prodEditModalTitle: 'Edit Item & Unit of Measure',
    prodEditModalSubtitle: 'Update product name, part number, UOM, prices, and reorder point',
    prodEditSuccess: 'Product updated successfully',
    prodEditErrGeneric: 'Failed to update product',
    prodUnitChangeWarning: 'Changing the unit of measurement affects stock balance context. Please ensure physical stock aligns with the new unit.',
    prodAddNewUnit: 'Add new unit',
    prodModalNewUnitTitle: 'Add New Unit of Measure',
    prodModalNewUnitName: 'Unit name (e.g. Box, Drum, Kg)',
    prodModalNewUnitAbbr: 'Abbreviation (e.g. BOX, DRM, KG)',
    prodModalNewUnitBtn: 'Save Unit',
    prodUnitErrNameRequired: 'Please enter a unit name',
    prodUnitErrCreateFailed: 'Failed to create unit',
    prodTableSku: 'Part No / SKU',
    prodTableName: 'Item Name',
    prodTableCategory: 'Category / Brand',
    prodTableBrand: 'Brand',
    prodTableQty: 'Total On-Hand',
    prodTableReorderPoint: 'Reorder Point',
    prodTableStatus: 'Stock Status',
    prodTableStockManage: 'Stock Actions',
    prodFilterStock: 'Filter by Stock Status:',
    prodFilterAll: 'All Products',
    prodFilterNormal: 'Normal',
    prodFilterLow: 'Low Stock',
    prodFilterEmpty: 'Out of Stock',
    prodDetailTitle: 'Product Stock Breakdown',
    prodAvailable: 'Available Qty',
    prodReserved: 'Reserved Qty',
    prodLocation: 'Location',
    prodLot: 'Lot No.',
    prodNoData: 'No items match the current search filters.',
    prodSearchPlaceholder: 'Search by part no, name, barcode, or brand...',
    prodViewStock: 'View Stock',
    prodTotalOnHand: 'Total On-Hand:',
    prodDetailHistoryTitle: 'Recent Stock Movement History',
    prodDetailNoHistory: 'No movement history recorded for this item.',
    prodAddModalTitle: 'Add New Product Item',
    prodAddModalSubtitle: 'Register new catalog item, category, and initial stock.',
    prodTypeLabel: 'Item Type',
    prodUnitLabel: 'Unit',
    prodTabWarehouses: 'Stock by Warehouse',
    prodTabMovements: 'Ledger History',
    prodOnHandCol: 'Total On Hand',
    prodReservedCol: 'Reserved',
    prodAvailableCol: 'Available',
    prodWhListTitle: 'Warehouses Storing This Item',
    prodLoadingStock: 'Loading stock balances...',
    prodNoStockWh: 'No stock recorded in any warehouse for this item',
    prodWhNameCol: 'Warehouse Name',
    prodLedgerTitle: 'Stock Ledger Audit Trail',
    prodLoadingLedger: 'Loading ledger movements...',
    prodBtnIssueThis: 'Issue this item',
    prodBtnReceiveThis: 'Receive this item',
    prodCloseWindow: 'Close',
    prodAddPartNo: 'Part No. / SKU',
    prodAddBarcode: 'Barcode',
    prodAddPartName: 'Item Name / Description',
    prodAddCategory: 'Category',
    prodAddUnit: 'Unit of Measure',
    prodAddBrand: 'Brand',
    prodAddUnspecified: '-- Unspecified --',
    prodAddCost: 'Unit Cost (THB)',
    prodAddPrice: 'Selling Price (THB)',
    prodAddReorder: 'Reorder Point',
    prodAddInitialStockTitle: 'Initial Stock Setup',
    prodAddInitialQty: 'Initial Quantity',
    prodAddWarehouse: 'Storage Warehouse',
    prodAddBtnSave: 'Save Product',
    prodAddSaving: 'Saving...',
    prodStatusFilterLabel: 'Status',
    prodStatusActive: 'Active',
    prodStatusInactive: 'Inactive',
    prodStatusAllShort: 'All',
    prodCompanyFilterLabel: 'Company',
    prodCompanyAll: 'All Companies',
    prodClearFilters: 'Reset filters',
    prodDeactivateBtn: 'Deactivate product',
    prodReactivateBtn: 'Reactivate product',
    prodConfirmDeactivateTitle: 'Deactivate this product?',
    prodConfirmReactivateTitle: 'Reactivate this product?',
    prodConfirmItemLabel: 'Item',
    prodConfirmDeactivateDesc: 'Once deactivated, this item cannot be issued or received, while historical ledger records remain preserved.',
    prodConfirmReactivateDesc: 'Once reactivated, this item will be available for stock receipts and issues again.',
    prodConfirmDeactivateAction: 'Confirm Deactivate',
    prodConfirmReactivateAction: 'Confirm Reactivate',
    prodErrToggleStatus: 'Failed to update product status',
    prodToastDeactivated: 'Product deactivated',
    prodToastReactivated: 'Product reactivated',
    prodToastExportSuccess: 'Excel file exported',
    prodCopySkuTitle: 'Click to copy SKU',
    prodCopiedSku: 'SKU copied',
    receiveQuickCreateProductBtn: 'New Product',
    comboboxQuickCreateDefault: 'Create new product',

    // Adjustments Page
    adjTitle: 'Stock Adjustments',
    adjSubtitle: 'Draft physical count adjustments by warehouse staff, approved by administrators.',
    adjBtnCreate: 'Create Adjustment Draft',
    adjRecentTableTitle: 'Recent Adjustments & Drafts',
    adjTableDocNo: 'Document No.',
    adjTableReason: 'Adjustment Reason',
    adjTableCreator: 'Created By',
    adjTableDate: 'Date Created',
    adjTableStatus: 'Status',
    adjBtnViewDetail: 'View Detail',
    adjBtnViewOrApprove: 'Review / Approve',
    adjSearchTitle: 'Lookup Document by Document No. or UUID',
    adjSearchPlaceholder: 'Enter Document No. (e.g. ADJ-...) or UUID',
    adjSearchTablePlaceholder: 'Search by Document No., Reason, or Creator...',
    adjFilterStatusAll: 'All Statuses',
    adjModalTitle: 'Create Stock Adjustment Draft',
    adjModalSubtitle: 'Record physical inventory counts; multiple items can be adjusted in one draft.',
    adjReasonLabel: 'Adjustment Reason *',
    adjReasonPlaceholder: 'e.g. Monthly Physical Inventory Count',
    adjItemsTitle: 'Adjustment Item Lines',
    adjBtnAddLine: 'Add Line',
    adjItemNumber: 'Line #',
    adjSelectProduct: 'Select Item *',
    adjSelectWarehouse: 'Warehouse *',
    adjCountedQty: 'Actual Counted Qty *',
    adjSystemStock: 'System Balance:',
    adjDiffStock: 'Stock Difference:',
    adjDiffIncrease: 'increase',
    adjDiffDecrease: 'decrease',
    adjDiffEqual: 'no change',
    adjBtnSaveDraft: 'Save Draft',
    adjSavingDraft: 'Saving draft...',
    adjBtnApproveDoc: 'Approve & Apply to Stock Ledger',
    adjApprovingDoc: 'Approving...',
    adjConfirmApprove: 'Confirm stock adjustment approval? This will adjust on-hand balances and record ledger movements.',
    adjApproveSuccess: 'Document successfully approved. Stock balances updated.',
    adjDetailTitle: 'Stock Adjustment Details',
    adjDetailDocInfo: 'Document Information & Item Lines',
    adjTotalLines: 'Total lines',
    adjNoData: 'No stock adjustments recorded yet.',
    adjTableColBefore: 'Before Qty',
    adjTableColAfter: 'After Qty',
    adjTableColDiff: 'Difference',
    adjTableColLocation: 'Location',
    adjTableColLot: 'Lot No.',
    adjQuickReasonMonthly: 'Monthly Inventory Count',
    adjQuickReasonDamage: 'Damaged Goods',
    adjQuickReasonLost: 'Lost Items',
    adjQuickReasonSurplus: 'Inventory Surplus Found',
    adjStatusApprovedBadge: 'Approved',
    adjStatusDraftBadge: 'Draft (Pending Approval)',
    adjReasonHeader: 'Reason:',
    adjBtnAdminApprove: 'Approve & Adjust Stock (Admin)',
    adjAdminOnlyApprove: 'Only Administrators can approve stock adjustments.',
    adjTablePartHeader: 'Part No / Item Name',
    adjTableWarehouseHeader: 'Warehouse / Location',
    adjBtnEditQty: 'Edit Qty',
    adjDraftItemsCount: 'Adjustment Item Lines',
    adjDeleteLine: 'Remove line',
    adjAddLineToDraft: 'Add item to this draft',
    adjLocationPrefix: 'Location:',

    // Alerts Page
    alertTitle: 'Low Stock Alert System',
    alertSubtitle: 'Log of low-stock alert emails dispatched to warehouse managers with attached Excel reports.',
    alertBtnRunCheck: 'Run Check & Send Alerts Now',
    alertRunningCheck: 'Running check & dispatching emails...',
    alertHistoryTitle: 'Recent Alert Logs',
    alertTableProduct: 'Part No / Item Name',
    alertTableWarehouse: 'Warehouse',
    alertTableManager: 'Recipient Manager',
    alertTableChannel: 'Channel',
    alertTableSentAt: 'Sent Time',
    alertTableResult: 'Result',
    alertDateCol: 'Detected Date',
    alertRecipientCol: 'Recipient (Manager)',
    alertStatusSent: 'Sent',
    alertStatusPending: 'Pending',
    alertStatusFailed: 'Failed',
    alertEmpty: 'No alert logs recorded in the system yet.',
    alertHistoryHeader: 'Low Stock Alert History',
    alertTableProductHeader: 'Part No / Item Name',
    alertTableWarehouseHeader: 'Warehouse',
    alertTableManagerHeader: 'Recipient (Manager)',
    alertTableOnHandHeader: 'On-Hand',
    alertTableReorderHeader: 'Reorder Point',
    alertTableStatusHeader: 'Delivery Status',
    alertLoadingHistory: 'Loading alert history...',

    // Issue & Receive Modals
    issueModalTitle: 'Issue Stock from Warehouse',
    issueModalHeader: 'Goods Issue',
    issueModalSubtitle: 'Deduct stock from warehouse and log issue movement',
    issueSelectProduct: 'Select Item to Issue *',
    issueSelectWarehouse: 'Select Warehouse *',
    issueAvailableStock: 'Available in this warehouse:',
    issueQtyLabel: 'Quantity to Issue *',
    issueRecipientLabel: 'Recipient / Department / Technician *',
    issueRecipientPlaceholder: 'e.g. Maintenance Dept or Somchai',
    issueReasonLabel: 'Purpose / Issue Notes',
    issueReasonPlaceholder: 'e.g. Engine oil change for Boat #3',
    issueBtnSubmit: 'Confirm Issue',
    issueSubmitting: 'Recording issue...',

    receiveModalTitle: 'Receive Stock into Warehouse',
    receiveModalHeader: 'Goods Receipt / Restock',
    receiveModalSubtitle: 'Restock existing inventory in warehouse',
    receiveItemLabel: 'Item / Part',
    receiveSelectPlaceholder: '-- Select item to restock --',
    receiveWarehouseLabel: 'Destination Warehouse',
    receiveSelectWhPlaceholder: '-- Select warehouse --',
    receiveQtyLabel: 'Quantity Received',
    receiveCostLabel: 'Unit Cost (THB) (Optional)',
    receiveCostPlaceholder: 'Leave empty to use existing unit cost',
    receivePriceLabel: 'Unit Selling Price (THB) (Optional)',
    receivePricePlaceholder: 'Updates the product selling price if specified',
    receivePoLabel: 'Purchase Order No. (PO)',
    receivePoPlaceholder: 'e.g. PO-2026-0042',
    receiveLotLabel: 'Lot / Batch Number',
    receiveLotPlaceholder: 'e.g. LOT-202611-01 or BATCH-A',
    receiveSectionProcurement: '1. Procurement & Supplier Info (PO / Lot / Supplier)',
    receiveSectionItem: '2. Item & Destination Warehouse',
    receiveSectionPricing: '3. Quantity & Pricing Details',
    receiveSupplierLabel: 'Supplier / Shipper',
    receiveSupplierPlaceholder: 'e.g. Siam Marine Co., Ltd.',
    receiveNotesLabel: 'Notes / PO or Delivery Order #',
    receiveNotesPlaceholder: 'e.g. PO-2024-001 or weekly restock',
    receiveBtnSubmit: 'Confirm Receipt',
    receiveSubmitting: 'Recording receipt...',

    // Login Page
    loginWelcome: 'Welcome to Cirrus Marine Stock',
    loginSubtitle: 'Please authenticate with your Cirrus Marine corporate account.',
    loginEmailLabel: 'Username or Email',
    loginEmailPlaceholder: 'e.g. admin, Meow, or user@cirrusmarine.com',
    loginPasswordLabel: 'Password',
    loginPasswordPlaceholder: 'Enter your password',
    loginBtnSubmit: 'Sign In',
    loginSubmitting: 'Signing in...',
    loginDemoCredentials: 'Demo Credentials:',

    // In-App Notifications
    notifTitle: 'Notifications',
    notifMarkAllRead: 'Mark all as read',
    notifEmpty: 'No notifications at this time',
    notifUnreadBadge: 'Unread',
    notifJustNow: 'Just now',
    notifMinutesAgo: 'm ago',
    notifHoursAgo: 'h ago',
    notifDaysAgo: 'd ago',
    notifTypeWarning: 'Warning Alert',
    notifTypeSuccess: 'Success',
    notifTypeInfo: 'Inventory Info',
    notifTypeReminder: 'Pending Action',

    // Stock Movements Page
    movTitle: 'Stock Movement & Ledger',
    movSubtitle: 'Monitor stock inflow, outflow, and running balance from the stock ledger',
    movInflow: 'Inflow This Page',
    movOutflow: 'Outflow This Page',
    movNetChange: 'Net Change This Page',
    movTotalRecords: 'Total Movement Records',
    movUnitText: 'units',
    movLedgerEntries: 'ledger entries',
    movFilterTitle: 'Search & Movement Filters',
    movClearFilters: 'Clear All Filters',
    movSearchPlaceholder: 'Search item name, part no, performer, or notes...',
    movAllWarehouses: 'All Warehouses',
    movAllTypes: 'All Movement Types',
    movTypeReceipt: 'Goods Receipt (+)',
    movTypeIssue: 'Goods Issue (-)',
    movTypeAdjustment: 'Stock Adjustment',
    movStartDate: 'From Date',
    movEndDate: 'To Date',
    movColDateTime: 'Date & Time',
    movColItem: 'Item / Part',
    movColWarehouse: 'Warehouse',
    movColType: 'Movement Type',
    movColQty: 'Quantity (+/-)',
    movColBalance: 'Running Balance',
    movColPerformer: 'Performed By',
    movColRefNotes: 'Reference / Notes',
    movLoading: 'Loading stock movements...',
    movEmptyTitle: 'No stock movements found',
    movEmptyDescFiltered: 'Try adjusting your search query or filters',
    movEmptyDescNone: 'No stock issue or receipt transactions recorded yet',
    movBadgeReceipt: 'Goods Receipt',
    movBadgeIssue: 'Goods Issue',
    movBadgeAdjustment: 'Adjustment',
    movInThisWarehouse: 'in this warehouse',
    movDefaultStaff: 'Warehouse Staff',
    movRef: 'Ref',
    movShowing: 'Showing',
    movPerPage: 'items',
    movFromTotal: 'of',

    // Combobox
    comboboxPlaceholder: 'Type to search name, part code, or barcode...',
    comboboxBrand: 'Brand',
    comboboxCategory: 'Category',
    comboboxNoResults: 'No items match your search',

    // New Movement Badges & Types
    movBadgeReturn: 'Goods Return',
    movBadgeSale: 'Sale',
    movTypeReturn: 'Goods Return',
    movTypeSale: 'Sale',

    // Requisitions & Return Modal
    prodBtnReturn: 'Return Goods',
    prodBtnSale: 'Record Sale',
    prodSellingPrice: 'Selling Price',
    returnModalTitle: 'Return Requisition Items',
    returnModalSubtitle: 'Record returns of borrowed equipment or supplies with condition inspection',
    returnSelectRequisition: 'Select requisition document to return',
    returnLoadingReqs: 'Loading pending requisitions...',
    returnNoPendingReqs: 'No requisitions currently pending return (all returned)',
    returnBorrower: 'Borrower',
    returnBorrowDate: 'Borrow Date',
    returnExpectedDate: 'Expected Return Date',
    returnOverdueDays: 'Overdue by',
    returnReturnerName: 'Returner Full Name',
    returnReturnerPlaceholder: 'Specify person returning or assigned agent',
    returnActualDate: 'Actual Return Date',
    returnEvidencePhoto: 'Photo evidence link (optional)',
    returnEvidencePlaceholder: 'https://... link to returned items condition photo',
    returnNotes: 'Return Notes',
    returnNotesPlaceholder: 'Additional inspection details or wear-and-tear condition',
    returnItemsTitle: 'Requisition Items & Quantities to Return',
    returnQtyLabel: 'Quantity returned to stock',
    returnConsumedLabel: 'Consumed on job (depleted)',
    returnConsumedHint: 'Items consumed on job will not return to inventory',
    returnConditionLabel: 'Item Condition',
    returnConditionGood: 'Good / Intact',
    returnConditionDamaged: 'Damaged / Needs Repair',
    returnConditionLost: 'Lost / Depleted',
    returnSuccessTitle: 'Goods Return Recorded Successfully',
    returnDocNo: 'Return Document No.',
    returnStatusAllCompleted: 'Fully Returned ✅',
    returnStatusPartial: 'Partially Returned (Pending) ⏳',
    returnBtnSubmit: 'Confirm Goods Return',
    returnSubmitting: 'Recording return...',
    returnCloseWindow: 'Close Window',

    // Sale Modal
    saleModalTitle: 'Record Goods Sale',
    saleModalSubtitle: 'Deduct stock and record selling price with customer details',
    saleCustomerSection: 'Customer & Payment Details',
    saleCustomerName: 'Customer / Company Name',
    saleCustomerNamePlaceholder: 'e.g. Marine Transport Co., Ltd.',
    saleCustomerPhone: 'Phone Number',
    saleCustomerPhonePlaceholder: 'e.g. 081-234-5678',
    salePaymentMethod: 'Payment Method',
    salePaymentCash: 'Cash',
    salePaymentTransfer: 'Bank Transfer',
    salePaymentCredit: 'Credit Term',
    salePaymentStatus: 'Payment Status',
    saleStatusPaid: 'Paid',
    saleStatusPending: 'Pending Payment',
    saleWarehouse: 'Deducting Warehouse',
    saleItemsTitle: 'Items Sold',
    saleBtnAddLine: 'Add Item',
    saleItemNumber: 'Item #',
    saleSelectProduct: 'Select item to sell',
    saleQtyLabel: 'Quantity Sold',
    saleUnitPriceLabel: 'Unit Selling Price (฿)',
    saleLineTotal: 'Line Total',
    saleSubtotal: 'Subtotal before discount',
    saleDiscount: 'Total Discount (฿)',
    saleGrandTotal: 'Grand Net Total',
    saleNotes: 'Sale Notes / Invoice Ref',
    saleNotesPlaceholder: 'e.g. Delivered with temporary delivery order',
    saleBtnSubmit: 'Confirm Sale & Deduct Stock',
    saleSubmitting: 'Recording sale...',
    saleSuccessTitle: 'Sale Recorded Successfully',
    saleInvoiceNo: 'Sale Invoice No.',
    saleTotalAmount: 'Total Amount',
    saleCustomerLabel: 'Customer',
    saleCloseWindow: 'Close Window',

    // Batch Issue & Receive additions
    issueBatchTitle: 'Goods Issue',
    issueBatchSubtitle: 'Multi-item batch stock issue support',
    issueHeaderInfo: 'Requisition Header & Purpose',
    issueBorrowerName: 'Borrower Name / Department / Technician',
    issueBorrowerPlaceholder: 'e.g. Technician Ekkachai / Maintenance Dept.',
    issueWorkOrder: 'Reason / Work Order No.',
    issueWorkOrderPlaceholder: 'e.g. Speedboat engine repair Reg. 64-1234',
    issuePhotoUrl: 'Photo Evidence URL (optional)',
    issuePhotoUrlPlaceholder: 'https://... or photo link at time of issue',
    issueItemsCount: 'Items to Issue',
    issueBtnAddProduct: 'Add Another Item',
    issueItemNo: 'Item #',
    issueWhSelect: 'Issue Warehouse',
    issueQtyHeader: 'Issue Quantity',
    issueOverStockWarning: 'Issue quantity exceeds available stock in this warehouse',
    issueConfirmBatch: 'Confirm Goods Issue',

    receiveBatchTitle: 'Goods Receipt',
    receiveBatchSubtitle: 'Restock inventory with multi-item batch receipt support',
    receiveDocHeader: 'Receipt Document Header',
    receiveItemsCount: 'Items Received',
    receiveBtnAddProduct: 'Add Another Item',
    receiveConfirmBatch: 'Confirm Goods Receipt',

    // Common / Policy / Unit additions
    returnPolicyNoneShort: 'Consumable',
    returnPolicyPartialShort: 'Returnable Material',
    returnPolicyFullShort: 'Loaned Tool',
    returnPolicyContainerOnlyShort: 'Container Only',
    returnPolicyNoneLong: 'Consumable (No Return)',
    returnPolicyPartialLong: 'Material (Partial Return)',
    returnPolicyFullLong: 'Tool (Full Return)',
    returnPolicyContainerOnlyLong: 'Container Only',
    btnRemoveItem: 'Remove this item',
    btnDoneClose: 'Done / Close',
    unitPieces: 'pcs',
    unitUnits: 'units',
    summaryItemCount: 'Total Items',

    // ErrorBoundary
    errBoundaryTitle: 'Display Error Occurred',
    errBoundaryDesc: 'An unexpected error occurred. Please try refreshing the page or returning to the home screen.',
    errBoundaryReload: 'Refresh Page',
    errBoundaryHome: 'Go to Home',

    // LoginPage additions
    loginErrFallback: 'Sign in failed. Please check your credentials.',
    loginDemoClickHint: '(click to auto-fill)',
    loginFooterPolicy: 'Authorized personnel only per corporate security policy',

    // Movements & Alerts additions
    movErrLoad: 'Failed to load stock movement history',
    alertTotalLogs: 'Total Alert Logs',

    // ProductsPage additions
    prodErrExport: 'Failed to download Excel file',
    prodErrLoadMeta: 'Failed to load inventory options',
    prodAddSuccessMsg: 'New product added successfully',
    prodAddErrFallback: 'Failed to save new product',
    prodAddErrPartNo: 'Product code (Part No.) is required',
    prodAddErrPartName: 'Product name (Part Name) is required',
    prodAddErrCategory: 'Category is required',
    prodAddErrUnit: 'Unit is required',
    prodQuickIssueTitle: 'Issue this item',
    prodQuickIssueBtn: 'Issue',
    prodQuickReceiveTitle: 'Receive this item',
    prodQuickReceiveBtn: 'Receive',
    prodDetailCodeLabel: 'Code',
    prodDetailCategoryLabel: 'Category',
    prodAddPartNoPlaceholder: 'e.g. STL-SS400-06',
    prodAddBarcodePlaceholder: 'e.g. 8851234000018',
    prodAddPartNamePlaceholder: 'e.g. Marine Steel Plate SS400 (6x1500x6000 mm)',
    prodAddItemTypeLabel: 'Item Type',
    prodItemTypePart: 'Spare Part / Material (Part)',
    prodItemTypeTool: 'Tool / Equipment (Tool)',
    prodItemTypeProduct: 'Finished Product (Product)',
    prodAddReturnPolicyLabel: 'Return Policy',
    prodAddReturnPolicyHint: 'Technician return rule',
    prodReturnPolicyOptNone: '🟢 Consumable (No return required)',
    prodReturnPolicyOptPartial: '🟡 Material (Partial return / consumable)',
    prodReturnPolicyOptFull: '🔴 Loaned Tool (Full return required)',
    prodReturnPolicyOptContainerOnly: '🟣 Container Only',
    prodAddCatalogSubtitle: 'Register product master data into the catalog (initial stock = 0)',
    prodAddNoInitialStockNotice: 'This registers the product in the catalog with 0 initial stock. When physical stock arrives, receive it via "Goods Receipt" with a PO No. and Lot No. for accurate inventory tracking.',

    // AdjustmentsPage additions
    statusPendingApproval: 'Pending Approval',
    statusRejected: 'Rejected',
    adjErrLoadMeta: 'Failed to load products or warehouses',
    adjErrNotFound: 'Stock adjustment document not found',
    adjErrReasonRequired: 'Please enter an adjustment reason',
    adjErrLinesRequired: 'Please add at least 1 item',
    adjErrSelectProduct: 'Please select a product',
    adjErrSelectWarehouse: 'Please select a warehouse',
    adjErrInvalidQty: 'Please enter a valid counted quantity >= 0 (up to 3 decimals)',
    adjErrDuplicateLine: 'Duplicate product in the same warehouse in draft',
    adjCreateSuccessPrefix: 'Draft document created',
    adjErrCreateFallback: 'Failed to create draft adjustment',
    adjErrUpdateQty: 'Failed to update quantity',
    adjApproveSuccessPrefix: 'Adjustment approved; stock updated to new counted quantities',
    adjErrApproveFallback: 'Approval failed',
    adjClearSearchTitle: 'Clear search',
    adjNoMatchSearch: 'No stock adjustment documents match your filter',
    adjQtyPlaceholder: 'e.g. 48',
    adjStatusExpired: 'Expired (>24h)',
    adjExpiredNoticeTitle: 'This draft has expired (over 24 hours old)',
    adjExpiredNoticeDesc: 'Stock adjustments older than 24 hours cannot be approved to prevent balance discrepancies. Please create a new draft to capture current stock balances.',

    // IssueStockModal additions
    issueErrBorrowerRequired: 'Please enter borrower name, department, or technician',
    issueErrSelectProduct: 'Please select a product in item #',
    issueErrSelectWarehouse: 'Please select an issue warehouse',
    issueErrInvalidQty: 'Please enter an issue quantity greater than 0',
    issueErrOverStock: 'Requested quantity exceeds available stock in this warehouse',
    issueSuccessPrefix: 'Requisition issued successfully, No.',
    issueSuccessTotalDeducted: 'Total deducted',
    issueErrFallback: 'Failed to issue stock',
    issueMainWarehouse: 'Primary Warehouse',
    issueSelectProductPlaceholder: 'Select item to issue',
    issueCheckingStock: 'Checking stock...',
    issueAvailableLabel: 'Available',
    issueRemainingInWh: 'Remaining in this warehouse',
    issueAllConsumableNotice: 'All selected items are consumables. Stock will be deducted and the requisition will be closed automatically with no return required.',
    issueTotalDeductUnits: 'Total Deducted',
    issueSomeOverStock: 'Some items exceed available warehouse stock',

    // ReceiveStockModal additions
    receiveSampleNotes: 'Goods inspection per Purchase Order (Auto-loaded from PO)',
    receiveSampleLotNote: 'Received lot',
    receiveSampleFrom: 'from',
    receiveErrSelectWarehouse: 'Please select a destination warehouse',
    receiveErrSelectProduct: 'Please select a product in item #',
    receiveErrInvalidQty: 'Please enter a receive quantity greater than 0',
    receiveSuccessPrefix: 'Successfully received',
    receiveErrFallback: 'Failed to receive stock',
    receiveLoadSamplePoTitle: 'Load sample items from a demo PO automatically',
    receiveLoadSamplePoBtn: 'Load Sample PO',
    receiveAutoPoTitle: 'Auto-generate PO number',
    receiveAutoPoBtn: 'Auto PO',
    receiveSuppliersCountSuffix: 'suppliers',
    receiveSupplierSearchPlaceholder: 'Search or select supplier...',
    receiveContactLabel: 'Contact',
    receiveAutoLotAllTitle: 'Auto-generate lot numbers for all rows',
    receiveAutoLotAllBtn: 'Auto Lot All',
    receiveSelectProductPlaceholder: 'Select item',
    receiveQtyFieldLabel: 'Receive Qty',
    receiveLotFieldLabel: 'Lot No.',
    receiveAutoLotRowTitle: 'Auto-generate lot number for this row',
    receiveAutoLotRowBtn: 'Auto',
    receiveUnitCostFieldLabel: 'Unit Cost (฿)',
    receiveUnitSellFieldLabel: 'Sell Price/Unit (฿)',
    receiveTotalUnitsLabel: 'Total Quantity',
    receiveTotalCostLabel: 'Total Cost Value',
    receiveErrPoRequired: 'Purchase Order number (PO No.) is required',
    receiveErrLotRequired: 'Lot number (Lot No.) is required',
    quickAddProductFromSearch: 'Create new product',

    // ReturnStockModal additions
    returnErrLoadReqs: 'Failed to load pending requisitions',
    returnErrSelectReq: 'Please select a requisition to return',
    returnErrReturnerRequired: 'Please enter the returner name',
    returnErrNegativeQty: 'Returned or consumed quantity cannot be negative',
    returnErrExceedRemaining: 'Total (returned + consumed) exceeds remaining balance',
    returnErrNoItemQty: 'Please enter a returned or consumed quantity for at least 1 item',
    returnErrFallback: 'Failed to record goods return',
    returnOptBorrower: 'Borrower',
    returnOptNoDept: 'No Dept.',
    returnOptRemaining: 'Remaining',
    returnOptOverdueTag: '[Overdue]',
    returnCompletedBadge: 'Completed (Nothing pending)',
    returnQuickAllConsumedTitle: 'Mark all remaining as consumed',
    returnQuickAllConsumedBtn: 'All Used',
    returnQuickAllReturnedTitle: 'Return all remaining to stock',
    returnQuickAllReturnedBtn: 'Return All',

    // SaleStockModal additions
    saleErrCustomerRequired: 'Please enter customer or company name',
    saleErrSelectProduct: 'Please select a product in item #',
    saleErrInvalidQty: 'Sale quantity must be greater than 0',
    saleErrNegativePrice: 'Selling price cannot be negative',
    saleErrFallback: 'Failed to record sale',
    saleCustomerAddressLabel: 'Customer Address / Delivery Site',
    saleCustomerAddressPlaceholder: 'e.g. 123 Laem Chabang Port, Chonburi',
    saleCustomerTaxIdLabel: 'Tax ID',
    saleCustomerTaxIdPlaceholder: 'e.g. 01055xxxxxxxx',
  },
};
