/**
 * 统一API导出文件
 * 
 * 本文件统一导出所有API接口和类型定义
 * 提供统一的引用入口，便于管理和使用
 */

// 先导入API函数
import {
  getSparePartsInventoryPage
} from "./spare-parts"

import {
  createSupplierGroup,
  createSupplierInfo,
  deleteSupplierGroup,
  deleteSupplierInfo,
  getSupplierGroupDetail,
  getSupplierGroupList,
  getSupplierInfoList,
  updateSupplierGroup
} from "./supplier"

import {
  saveWarehouseLocationInfo
} from "./warehouse"

// ==================== API接口导出 ====================

// 备品备件管理API
export {
  getSparePartsInventoryPage
} from "./spare-parts"

// 供应商管理API
export {
  createSupplierGroup,
  createSupplierInfo,
  deleteSupplierGroup,
  deleteSupplierInfo,
  getSupplierGroupDetail,
  getSupplierGroupList,
  getSupplierInfoList,
  updateSupplierGroup
} from "./supplier"

// 库房库位管理API
export {
  saveWarehouseLocationInfo
} from "./warehouse"

// ==================== 类型定义导出 ====================

// 备品备件管理类型
export type {
  SparePartsInventoryData,
  SparePartsInventoryPageParams,
  SparePartsInventoryPageResponse
} from "./spare-parts"

export type {
  // 基础API类型（从supplier模块导出）
  ApiResponse,
  BasePageParams,
  PageResponse,
  
  // 供应商管理类型（从supplier模块导出）
  SupplierGroupData,
  SupplierGroupDetailResponse,
  SupplierGroupFormData,
  SupplierGroupListResponse,
  SupplierGroupOperationResponse,
  SupplierGroupPageParams,
  SupplierInfoData,
  SupplierInfoDetailResponse,
  SupplierInfoFormData,
  SupplierInfoListResponse,
  SupplierInfoOperationResponse,
  SupplierInfoPageParams
} from "./supplier"

// 从types.ts导出通用类型
export type {
  // 通用响应类型
  DataResponse,
  ListResponse,
  OperationSuccessResponse,
  PageListResponse
} from "./types"

// 库房库位管理类型
export type {
  WarehouseLocationDetailDTO,
  WarehouseLocationSaveRequest,
  WarehouseLocationSaveResponse
} from "./warehouse"

// ==================== 统一导出对象 ====================

/**
 * 备品备件管理API集合
 * 提供对象形式的API调用方式
 */
export const SparePartsAPI = {
  inventory: {
    page: getSparePartsInventoryPage
  }
}

/**
 * 供应商管理API集合
 * 提供对象形式的API调用方式
 */
export const SupplierAPI = {
  // 分组管理
  group: {
    create: createSupplierGroup,
    delete: deleteSupplierGroup,
    detail: getSupplierGroupDetail,
    list: getSupplierGroupList,
    update: updateSupplierGroup
  },
  // 供应商信息管理
  info: {
    create: createSupplierInfo,
    delete: deleteSupplierInfo,
    list: getSupplierInfoList
  }
}

/**
 * 库房库位管理API集合
 * 提供对象形式的API调用方式
 */
export const WarehouseAPI = {
  save: saveWarehouseLocationInfo
}

/**
 * 所有API集合
 * 按模块组织的完整API调用入口
 */
export const API = {
  spareParts: SparePartsAPI,
  supplier: SupplierAPI,
  warehouse: WarehouseAPI
}