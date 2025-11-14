/**
 * 到货入库管理API接口
 */

import { request } from "@/http/axios"

// ==================== 类型定义 ====================

/**
 * API响应基础接口
 */
export interface ApiResponse<T = any> {
  /** 响应状态码，成功时为 200 或 0 */
  code: number
  /** 响应消息 */
  message: string
  /** 请求是否成功 */
  success: boolean
  /** 业务数据 */
  result: T
  /** 时间戳 */
  timestamp: number
}

/**
 * 入库位置记录数据传输对象
 */
export interface EamPurchaseSparePartsStoreLocationRecordDTO {
  /** 存储记录ID（从getStoreDetail接口获取） */
  storeRecordId: string
  /** 备品备件ID（从getStoreDetail接口获取） */
  sparePartsId: string
  /** 采购数量（从getStoreDetail接口获取） */
  purchaseQuantity: number
  /** 未入库数量（自动计算） */
  notEnteredQuantity: number
  /** 本次入库数量（必填，需做非负校验） */
  currentEnteredQuantity: number
  /** 仓库ID（必填） */
  warehouseLocationId: string
  /** 仓库名称（必填） */
  warehouseLocationName: string
  /** 库位ID（必填） */
  warehouseLocationDetailId: string
  /** 库位名称（必填） */
  warehouseLocationDetailName: string
}

/**
 * 保存入库位置记录请求参数
 */
export interface SaveStoreLocationRecordParams {
  /** 采购申请ID（必填） */
  purchaseApplicationId: string
  /** 入库状态（必填） */
  storeStatus: string
  /** 入库描述（必填） */
  storeDesc: string
  /** 入库位置记录列表（必填） */
  eamPurchaseSparePartsStoreLocationRecordDTOS: EamPurchaseSparePartsStoreLocationRecordDTO[]
}

// ==================== API接口 ====================

/**
 * 保存入库位置记录
 * @param data 保存入库位置记录请求参数
 * @returns Promise<ApiResponse<any>>
 */
export async function saveStoreLocationRecord(data: SaveStoreLocationRecordParams): Promise<ApiResponse<any>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsRelationStoreRecord/saveStoreLocationRecord",
    method: "post",
    data
  })
}