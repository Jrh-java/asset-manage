// 质检结果状态类型
export type InspectionResultStatus = '通过' | '拒绝'

// 质检记录数据接口
export interface InspectionRecordData {
  id: string
  purchaseOrderNo: string
  purchaseName: string
  purchaseDate: string
  purchaser: string
  equipmentName: string
  supplier: string
  manufacturer: string
  amount: number
  taxRate: number
  inspector: string
  inspectionTime: string
  inspectionResult: InspectionResultStatus
  inspectionNote: string
}

// 设备明细接口
export interface EquipmentDetailItem {
  id: string
  equipmentName: string
  quantity: number
  equipmentType: string
  brand: string
  equipmentNo: string
  purchaseOrderNo: string
  applicant: string
  applicationTime: string
  amount: number
  taxRate: number
}

// 搜索参数接口
export interface SearchParams {
  keyword?: string
  inspectionResult?: InspectionResultStatus
  inspectionDateRange?: string[]
}

// 分页参数接口
export interface PaginationParams {
  currentPage: number
  pageSize: number
  total: number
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