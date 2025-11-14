// 采购单状态类型
export type PurchaseOrderStatus = '待质检' | '质检中' | '质检通过' | '质检不通过'

// 质检结果状态类型
export type InspectionStatus = '质检通过' | '质检不通过'

// 采购单数据接口
export interface PurchaseOrderData {
  id: string
  purchaseOrderNo: string
  purchaseName: string
  purchaseDate: string
  purchaser: string
  equipmentName: string
  supplier: string
  manufacturer: string
  amount: number
  creator: string
  createTime: string
  status: PurchaseOrderStatus
}

// 设备明细接口
export interface EquipmentItem {
  id: string
  equipmentName: string
  quantity: number
  equipmentType: string
  brand: string
  model: string
  purchaseOrderNo: string
  applicant: string
  applicationTime: string
  amount: number
  taxRate: number
}

// 质检结果接口
export interface InspectionResult {
  status: InspectionStatus
  note: string
  inspector?: string
  inspectionTime?: string
}

// 分页参数接口
export interface PaginationParams {
  currentPage: number
  pageSize: number
  total: number
}

// 搜索参数接口
export interface SearchParams {
  keyword?: string
  status?: PurchaseOrderStatus
  startDate?: string
  endDate?: string
}

// API 响应接口
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}

// 分页响应接口
export interface PageResponse<T = any> {
  list: T[]
  total: number
  currentPage: number
  pageSize: number
}