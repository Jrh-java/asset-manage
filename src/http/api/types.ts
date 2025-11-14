/**
 * 统一API类型定义
 * 
 * 本文件包含通用的API相关TypeScript类型定义
 * 各业务模块的专属类型定义应放在对应的模块文件中
 */

// ==================== 通用操作响应类型 ====================

/** 通用操作成功响应 */
export type OperationSuccessResponse = ApiResponse<boolean>

/** 通用数据响应 */
export type DataResponse<T> = ApiResponse<T>

/** 通用列表响应 */
export type ListResponse<T> = ApiResponse<T[]>

/** 通用分页列表响应 */
export type PageListResponse<T> = ApiResponse<PageResponse<T>>

// ==================== 基础API类型（保留用于其他模块） ====================

/**
 * API响应基础接口
 * 统一使用 result 字段承载业务数据，而非 data 字段
 * 支持成功状态码 200 和 0
 */
export interface ApiResponse<T = any> {
  /** 响应状态码，成功时为 200 或 0 */
  code: number
  /** 响应消息 */
  message: string
  /** 业务数据，统一使用 result 字段 */
  result: T
}

/**
 * 分页响应接口
 * 兼容不同后端返回的分页字段格式
 */
export interface PageResponse<T = any> {
  /** 数据列表 */
  list?: T[]
  /** 总数量（兼容字段） */
  total?: number
  /** 当前页码 */
  pageNo?: number
  /** 每页大小 */
  pageSize?: number
  /** 总数量（后端实际返回字段） */
  totalCount?: number
  /** 当前页码（后端实际返回字段） */
  currPage?: number
  /** 总页数 */
  totalPage?: number
}

/**
 * 分页查询基础参数接口
 */
export interface BasePageParams {
  /** 页码，从1开始 */
  pageNo: number
  /** 每页大小 */
  pageSize: number
}