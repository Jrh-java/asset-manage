// 故障类型状态枚举
export type FaultTypeStatus = 'enabled' | 'disabled'

// 故障类型数据接口
export interface FaultTypeData {
  id: string
  typeName: string
  typeCode: string
  status: FaultTypeStatus
  remark: string
  creator: string
  createTime: string
}

// 故障类型表单数据接口
export interface FaultTypeFormData {
  id?: string
  typeName: string
  typeCode: string
  status: FaultTypeStatus
  remark: string
}

// 搜索参数接口
export interface FaultTypeSearchParams {
  keyword: string
  status: string
}

// 分页参数接口
export interface PaginationParams {
  currentPage: number
  pageSize: number
  total: number
}

// API响应基础接口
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

// 故障类型列表响应接口
export type FaultTypeListResponse = ApiResponse<PageResponse<FaultTypeData>>

// 故障类型详情响应接口
export type FaultTypeDetailResponse = ApiResponse<FaultTypeData>