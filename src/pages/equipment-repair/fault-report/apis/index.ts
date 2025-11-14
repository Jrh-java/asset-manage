// 故障报修模块 - 分页查询接口与类型定义
// 说明：该模块仅用于故障报修页面的私有接口，避免污染全局 http/api 目录

import { request } from "@/http/axios"

// 通用接口响应类型（与项目现有风格保持一致：使用 result 字段）
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  code: number
  result: T
  timestamp?: number
}

// 分页数据结构（后端返回）
export interface RepairApplicationPageResult {
  records: RepairApplicationItem[]
  total: number
  size: number
  current: number
  pages: number
}

// 分页查询参数
export interface RepairApplicationPageParams {
  page: number
  limit: number
  key?: string
  /** 审批状态：支持字符串或数字。示例：'3' 表示审批通过 */
  flowStatus?: string | number
  /** 故障等级过滤：'1'|'2'|'3'|'4' */
  faultLevel?: FaultLevel
  /** 是否已派工：'T'|'F' */
  dispatchWork?: IsHalt
  /** 派工类型：'1' 内部，'2' 委外 */
  userType?: '1' | '2'
}

// 维修申请记录（字段尽量与后端保持宽松可选，避免严格耦合）
export interface RepairApplicationItem {
  id: string
  repairName?: string
  repairNo?: string
  deviceName?: string
  deviceModel?: string
  deviceTypeName?: string
  faultLevel?: string | number
  flowStatus?: number | string
  /** 完成时间：后端返回可能为字符串或 null */
  finishTime?: string | null
  crtTime?: string
  crtUser?: string
  remarks?: string
  [key: string]: unknown
}

export type RepairApplicationPageResponse = ApiResponse<RepairApplicationPageResult>

// 分页查询接口：POST /repair/eamRepairApplicationInfo/page
export function getRepairApplicationPage(
  params: RepairApplicationPageParams
): Promise<RepairApplicationPageResponse> {
  return request<RepairApplicationPageResponse>({
    url: "/repair/eamRepairApplicationInfo/page",
    method: "post",
    headers: { "Content-Type": "application/json" },
    data: {
      page: params.page,
      limit: params.limit,
      key: params.key,
      flowStatus: params.flowStatus,
      faultLevel: params.faultLevel,
      dispatchWork: params.dispatchWork,
      userType: params.userType
    }
  })
}

// 保存维修申请：POST /repair/eamRepairApplicationInfo/save
// 说明：occurTime 使用 "YYYY MM DD" 字符串格式；isHalt 使用 "T"/"F"
export type FaultLevel = "1" | "2" | "3" | "4"
export type IsHalt = "T" | "F"

export interface SaveRepairApplicationParams {
  repairName: string
  deviceId: string | number
  functionTypeId: string | number
  faultLevel: FaultLevel
  occurTime?: string
  isHalt: IsHalt
  faultDesc?: string
  fileList?: string[]
}

export type SaveRepairApplicationResponse = ApiResponse<unknown>

export function saveRepairApplication(
  params: SaveRepairApplicationParams
): Promise<SaveRepairApplicationResponse> {
  return request<SaveRepairApplicationResponse>({
    url: "/repair/eamRepairApplicationInfo/save",
    method: "post",
    headers: { "Content-Type": "application/json" },
    data: params
  })
}