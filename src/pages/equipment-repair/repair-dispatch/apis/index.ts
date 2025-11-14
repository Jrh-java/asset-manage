// 维修派工模块 - 派工接口与类型定义（页面私有API）
// 说明：该模块仅用于维修派工页面，避免污染全局 http/api 目录

import { request } from '@/http/axios'

// 通用接口响应类型（与故障报修模块保持一致）
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  code: number
  result: T
  timestamp?: number
}

// 派工保存参数
export interface SaveRepairmanParams {
  /** 维修申请ID */
  repairApplicationId: string
  /** 人员或供应商ID，多个以逗号分隔 */
  userIds: string
  /** 派工类型：1-内部人员，2-外委供应商 */
  userType: 1 | 2
  /** 处理时间（与页面保持一致，字符串格式） */
  dealTime?: string
}

export type SaveRepairmanResponse = ApiResponse<boolean>

// POST /repair/eamRepairApplicationInfo/saveRepairman
export function saveRepairman(
  params: SaveRepairmanParams
): Promise<SaveRepairmanResponse> {
  return request<SaveRepairmanResponse>({
    url: '/repair/eamRepairApplicationInfo/saveRepairman',
    method: 'post',
    headers: { 'Content-Type': 'application/json' },
    data: params
  })
}