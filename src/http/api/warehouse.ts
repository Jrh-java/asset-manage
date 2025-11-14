/**
 * 库房库位管理API接口
 *
 * 本文件包含库房库位管理相关的所有API接口和类型定义
 * 遵循统一的API调用规范和响应格式
 * 实现自包含的模块设计，所有库房库位相关逻辑集中管理
 */

import { request } from "@/http/axios"

// ==================== 基础类型定义 ====================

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

// ==================== 库房库位相关类型 ====================

/**
 * 库位详情数据接口
 */
export interface WarehouseLocationDetailDTO {
  /** 库位详情名称，格式：前缀-货架号-层数-货位数 */
  warehouseLocationDetailName: string
  /** 库位前缀 */
  warehousePrefix: string
  /** 货架号 */
  shelfNum: string
  /** 层数 */
  floors: string
  /** 货位数 */
  cargoSpaceNum: string
}

/**
 * 库房库位保存请求数据接口
 */
export interface WarehouseLocationSaveRequest {
  /** 库房名称 */
  warehouseName: string
  /** 库房类型 */
  warehouseType: string
  /** 管理人员 */
  manageUser: string
  /** 管理人员姓名 */
  manageUserName: string
  /** 管理人员电话 */
  manageUserTel: string
  /** 库房地址 */
  address: string
  /** 备注 */
  remarks: string
  /** 库位详情列表 */
  warehouseLocationDetailDTOS: WarehouseLocationDetailDTO[]
}

/**
 * 库房库位保存响应类型
 */
export type WarehouseLocationSaveResponse = ApiResponse<boolean>

// ==================== 库房库位管理API ====================

/**
 * 保存库房库位信息
 * @param data 库房库位数据
 * @returns 保存结果响应
 */
export function saveWarehouseLocationInfo(
  data: WarehouseLocationSaveRequest
): Promise<WarehouseLocationSaveResponse> {
  return request<WarehouseLocationSaveResponse>({
    url: "/spareparts/eamWarehouseLocationInfo/save",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data
  })
}

// ==================== 工具函数 ====================

/**
 * 生成库位详情名称
 * @param prefix 库位前缀
 * @param shelfNum 货架号
 * @param floors 层数
 * @param cargoSpaceNum 货位数
 * @returns 格式化的库位名称
 */
export function generateWarehouseLocationDetailName(
  prefix: string,
  shelfNum: string,
  floors: string,
  cargoSpaceNum: string
): string {
  return `${prefix}-${shelfNum}-${floors}-${cargoSpaceNum}`
}

/**
 * 验证库位详情名称是否重复
 * @param locations 库位详情列表
 * @returns 重复的库位名称数组
 */
export function validateDuplicateLocationNames(
  locations: WarehouseLocationDetailDTO[]
): string[] {
  const nameMap = new Map<string, number>()
  const duplicates: string[] = []

  locations.forEach((location) => {
    const name = location.warehouseLocationDetailName
    const count = nameMap.get(name) || 0
    nameMap.set(name, count + 1)

    if (count === 1) {
      duplicates.push(name)
    }
  })

  return duplicates
}

// ==================== 新增API接口类型定义 ====================

/**
 * 库房库位分页查询参数
 */
export interface WarehouseLocationPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页记录数 */
  pageSize: number
  /** 仓库名称，可选查询条件 */
  warehouseName?: string
  /** 仓库编号，可选查询条件 */
  warehouseNum?: string
}

/**
 * 库房库位详情信息
 */
export interface WarehouseLocationDetail {
  id: string
  warehouseLocationId: string
  warehouseLocationDetailName: string
  warehousePrefix: string
  shelfNum: string
  floors: string
  cargoSpaceNum: string
  crtTime: string
  crtUser: string
  crtName: string
  updTime: string
  updUser: string
  updName: string
}

/**
 * 库房库位信息
 */
export interface WarehouseLocationInfo {
  id: string
  warehouseName: string
  warehouseNum: string
  warehouseType: string
  manageUser: string
  manageUserName: string
  manageUserTel: string
  address: string
  remarks: string
  crtTime: string
  crtUser: string
  crtName: string
  updTime: string
  updUser: string
  updName: string
  warehouseLocationTotal?: number
  warehouseLocationDetailVOS?: WarehouseLocationDetail[]
}

/**
 * 分页查询响应数据
 */
export interface WarehouseLocationPageResponse {
  list: WarehouseLocationInfo[]
  totalCount: number
  pageSize: number
  currPage: number
  totalPage: number
}

/**
 * 删除请求参数
 */
export interface DeleteWarehouseLocationParams {
  ids: string[]
}

/**
 * 更新请求参数
 */
export interface UpdateWarehouseLocationParams {
  id: string
  warehouseName: string
  warehouseType: string
  manageUser: string
  manageUserName: string
  manageUserTel: string
  address: string
  remarks: string
  warehouseLocationDetailDTOS: WarehouseLocationDetailDTO[]
  warehouseNum: string
}

/**
 * 详情查询参数
 */
export interface GetWarehouseLocationParams {
  id: string
}

// ==================== 新增API接口函数 ====================

/**
 * 分页查询库房库位信息
 */
export function getWarehouseLocationList(
  params: WarehouseLocationPageParams
): Promise<ApiResponse<WarehouseLocationPageResponse>> {
  return request<ApiResponse<WarehouseLocationPageResponse>>({
    url: "/spareparts/eamWarehouseLocationInfo/page",
    method: "get",
    params
  })
}

/**
 * 删除库房库位信息
 */
export function deleteWarehouseLocation(
  data: DeleteWarehouseLocationParams
): Promise<ApiResponse<boolean>> {
  return request<ApiResponse<boolean>>({
    url: "/spareparts/eamWarehouseLocationInfo/delete",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data
  })
}

/**
 * 更新库房库位信息
 */
export function updateWarehouseLocation(
  data: UpdateWarehouseLocationParams
): Promise<ApiResponse<boolean>> {
  return request<ApiResponse<boolean>>({
    url: "/spareparts/eamWarehouseLocationInfo/update",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data
  })
}

/**
 * 获取库房库位详情
 */
export function getWarehouseLocationDetail(
  data: GetWarehouseLocationParams
): Promise<ApiResponse<WarehouseLocationInfo>> {
  return request<ApiResponse<WarehouseLocationInfo>>({
    url: "/spareparts/eamWarehouseLocationInfo/get",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data
  })
}
