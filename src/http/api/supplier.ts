/**
 * 供应商管理API接口
 *
 * 本文件包含供应商管理相关的所有API接口和类型定义
 * 遵循统一的API调用规范和响应格式
 * 实现自包含的模块设计，所有供应商相关逻辑集中管理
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

// ==================== 供应商管理相关类型 ====================

/**
 * 供应商分组数据接口
 */
export interface SupplierGroupData {
  /** 分组ID */
  id: string
  /** 分组名称 */
  typeName: string
  /** 功能类型 */
  functionType: string
  /** 创建时间 */
  crtTime: string
  /** 创建用户ID */
  crtUser: string
  /** 创建用户名 */
  crtName: string
  /** 更新时间 */
  updTime: string
  /** 更新用户ID */
  updUser: string
  /** 更新用户名 */
  updName: string
}

/**
 * 供应商分组表单数据接口
 */
export interface SupplierGroupFormData {
  /** 分组ID（更新时必填） */
  id?: string
  /** 分组名称 */
  typeName: string
  /** 功能类型 */
  functionType: number
}

/**
 * 供应商分组分页查询参数接口
 */
export interface SupplierGroupPageParams extends BasePageParams {
  /** 功能类型（1: 供应商分组, 2: 设备厂商分组） */
  functionType: number
}

/**
 * 供应商信息数据接口
 */
export interface SupplierInfoData {
  /** 供应商ID */
  id: string
  /** 供应商名称 */
  supplierName: string
  /** 功能类型ID */
  functionTypeId: string
  /** 供应商类型名称 */
  supplierTypeName: string
  /** 联系人用户ID */
  contractUser: string
  /** 联系人电话 */
  contractTel: string
  /** 联系人邮箱 */
  contractEamil: string
  /** 联系人职位 */
  contractUserPost: string
  /** 地址 */
  area: string
  /** 详细地址 */
  address: string
  /** 备注 */
  remarks: string
  /** 创建时间 */
  crtTime: string
  /** 创建用户ID */
  crtUser: string
  /** 创建用户名 */
  crtName: string
  /** 更新时间 */
  updTime: string
  /** 更新用户ID */
  updUser: string
  /** 更新用户名 */
  updName: string
}

/**
 * 供应商信息表单数据接口
 */
export interface SupplierInfoFormData {
  /** 供应商ID（更新时必填） */
  id?: string
  /** 供应商名称 */
  supplierName: string
  /** 功能类型ID */
  functionTypeId: string
  /** 供应商类型名称 */
  supplierTypeName: string
  /** 联系人用户ID */
  contractUser: string
  /** 联系人用户名称 */
  contractUserName: string
  /** 联系人电话 */
  contractTel: string
  /** 联系人邮箱 */
  contractEamil: string
  /** 联系人职位 */
  contractUserPost: string
  /** 地址 */
  area: string
  /** 详细地址 */
  address: string
  /** 备注 */
  remarks: string
}

/**
 * 供应商信息分页查询参数接口
 */
export interface SupplierInfoPageParams {
  /** 页码，从0开始 */
  page: number
  /** 每页大小 */
  limit: number
  /** 功能类型ID */
  functionTypeId: string
  /** 搜索关键字 */
  key?: string
}

// ==================== 设备厂商信息相关类型 ====================

/**
 * 设备厂商信息数据接口
 */
export interface EquipmentManufacturerData {
  /** 设备厂商ID */
  id: string
  /** 设备厂商名称 */
  equipmentManufacturerName: string
  /** 功能类型ID */
  functionTypeId: string
  /** 设备厂商分组 */
  equipmentManufacturerGroup: string
  /** 联系人用户ID */
  contractUser: string
  /** 联系人用户名称 */
  contractUserName: string
  /** 联系人电话 */
  contractTel: string
  /** 联系人邮箱 */
  contractEamil: string
  /** 联系人职位 */
  contractUserPost: string
  /** 地址 */
  area: string
  /** 详细地址 */
  address: string
  /** 备注 */
  remarks: string
  /** 创建时间 */
  crtTime: string
  /** 创建用户ID */
  crtUser: string
  /** 创建用户名 */
  crtName: string
  /** 更新时间 */
  updTime: string
  /** 更新用户ID */
  updUser: string
  /** 更新用户名 */
  updName: string
}

/**
 * 设备厂商信息表单数据接口
 */
export interface EquipmentManufacturerFormData {
  /** 设备厂商ID（更新时必填） */
  id?: string
  /** 设备厂商名称 */
  equipmentManufacturerName: string
  /** 功能类型ID */
  functionTypeId: string
  /** 设备厂商分组 */
  equipmentManufacturerGroup: string
  /** 联系人用户ID */
  contractUser: string
  /** 联系人用户名称 */
  contractUserName: string
  /** 联系人电话 */
  contractTel: string
  /** 联系人邮箱 */
  contractEamil: string
  /** 联系人职位 */
  contractUserPost: string
  /** 地址 */
  area: string
  /** 详细地址 */
  address: string
  /** 备注 */
  remarks: string
}

/**
 * 设备厂商信息分页查询参数接口
 */
export interface EquipmentManufacturerPageParams {
  /** 页码，从1开始 */
  page: number
  /** 每页大小 */
  limit: number
  /** 功能类型ID */
  functionTypeId: string
  /** 搜索关键字 */
  key?: string
}

// ==================== 供应商管理API响应类型 ====================

/** 供应商分组列表响应类型 */
export type SupplierGroupListResponse = ApiResponse<PageResponse<SupplierGroupData>>

/** 供应商分组详情响应类型 */
export type SupplierGroupDetailResponse = ApiResponse<SupplierGroupData>

/** 供应商分组操作响应类型 */
export type SupplierGroupOperationResponse = ApiResponse<boolean>

/** 供应商信息列表响应类型 */
export type SupplierInfoListResponse = ApiResponse<PageResponse<SupplierInfoData>>

/** 供应商信息详情响应类型 */
export type SupplierInfoDetailResponse = ApiResponse<SupplierInfoData>

/** 供应商信息操作响应类型 */
export type SupplierInfoOperationResponse = ApiResponse<boolean>

// ==================== 设备厂商管理API响应类型 ====================

/** 设备厂商信息列表响应类型 */
export type EquipmentManufacturerListResponse = ApiResponse<PageResponse<EquipmentManufacturerData>>

/** 设备厂商信息详情响应类型 */
export type EquipmentManufacturerDetailResponse = ApiResponse<EquipmentManufacturerData>

/** 设备厂商信息操作响应类型 */
export type EquipmentManufacturerOperationResponse = ApiResponse<boolean>

// ==================== 供应商分组管理 ====================

/**
 * 新增供应商分组
 *
 * @param data 分组表单数据
 * @returns Promise<SupplierGroupOperationResponse>
 *
 * @example
 * ```typescript
 * const result = await createSupplierGroup({
 *   typeName: "电子设备供应商",
 *   functionType: 1
 * })
 * ```
 */
export function createSupplierGroup(data: SupplierGroupFormData): Promise<SupplierGroupOperationResponse> {
  return request<SupplierGroupOperationResponse>({
    url: "/supplier/eamFunctionTypeInfo/save",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      typeName: data.typeName,
      functionType: data.functionType // 从参数中获取 functionType 值
    }
  })
}

// ==================== 设备厂商信息管理 ====================

/**
 * 分页查询设备厂商信息列表
 *
 * @param params 分页查询参数
 * @returns Promise<EquipmentManufacturerListResponse>
 *
 * @example
 * ```typescript
 * const result = await getEquipmentManufacturerList({
 *   page: 1,
 *   limit: 10,
 *   functionTypeId: "124",
 *   key: "搜索关键字"
 * })
 * ```
 */
export function getEquipmentManufacturerList(params: EquipmentManufacturerPageParams): Promise<EquipmentManufacturerListResponse> {
  return request<EquipmentManufacturerListResponse>({
    url: "/supplier/equipmentManufacturerInfo/page",
    method: "get",
    params: {
      page: params.page,
      limit: params.limit,
      functionTypeId: params.functionTypeId,
      key: params.key
    }
  })
}

/**
 * 新增设备厂商信息
 *
 * @param data 设备厂商表单数据
 * @returns Promise<EquipmentManufacturerOperationResponse>
 *
 * @example
 * ```typescript
 * const result = await createEquipmentManufacturer({
 *   equipmentManufacturerName: "设备厂商名称",
 *   functionTypeId: "124",
 *   equipmentManufacturerGroup: "设备厂商分组",
 *   contractUser: "联系人用户ID",
 *   contractUserName: "联系人用户名称",
 *   contractTel: "联系人电话",
 *   contractEamil: "联系人邮箱",
 *   contractUserPost: "联系人职位",
 *   area: "地址",
 *   address: "详细地址",
 *   remarks: "备注"
 * })
 * ```
 */
export function createEquipmentManufacturer(data: EquipmentManufacturerFormData): Promise<EquipmentManufacturerOperationResponse> {
  return request<EquipmentManufacturerOperationResponse>({
    url: "/supplier/equipmentManufacturerInfo/save",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      equipmentManufacturerName: data.equipmentManufacturerName,
      functionTypeId: data.functionTypeId,
      equipmentManufacturerGroup: data.equipmentManufacturerGroup,
      contractUser: data.contractUser,
      contractUserName: data.contractUserName,
      contractTel: data.contractTel,
      contractEamil: data.contractEamil,
      contractUserPost: data.contractUserPost,
      area: data.area,
      address: data.address,
      remarks: data.remarks
    }
  })
}

/**
 * 更新设备厂商信息
 *
 * @param data 设备厂商信息数据
 * @returns Promise<EquipmentManufacturerOperationResponse>
 *
 * @example
 * ```typescript
 * const result = await updateEquipmentManufacturer({
 *   id: "1980467912243720194",
 *   equipmentManufacturerName: "设备厂商名称",
 *   functionTypeId: "124",
 *   equipmentManufacturerGroup: "设备厂商分组",
 *   contractUser: "联系人用户ID",
 *   contractUserName: "联系人用户名称",
 *   contractTel: "联系人电话",
 *   contractEamil: "联系人邮箱",
 *   contractUserPost: "联系人职位",
 *   area: "地址",
 *   address: "详细地址",
 *   remarks: "备注"
 * })
 * ```
 */
export function updateEquipmentManufacturer(data: EquipmentManufacturerFormData): Promise<EquipmentManufacturerOperationResponse> {
  if (!data.id) {
    throw new Error("更新设备厂商信息时ID不能为空")
  }

  return request<EquipmentManufacturerOperationResponse>({
    url: "/supplier/equipmentManufacturerInfo/update",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      id: data.id,
      equipmentManufacturerName: data.equipmentManufacturerName,
      functionTypeId: data.functionTypeId,
      equipmentManufacturerGroup: data.equipmentManufacturerGroup,
      contractUser: data.contractUser,
      contractUserName: data.contractUserName,
      contractTel: data.contractTel,
      contractEamil: data.contractEamil,
      contractUserPost: data.contractUserPost,
      area: data.area,
      address: data.address,
      remarks: data.remarks
    }
  })
}

/**
 * 删除设备厂商信息
 *
 * @param ids 设备厂商ID数组
 * @returns Promise<EquipmentManufacturerOperationResponse>
 *
 * @example
 * ```typescript
 * // 删除单个设备厂商
 * const result = await deleteEquipmentManufacturer(["1980467912243720194"])
 * 
 * // 删除多个设备厂商
 * const result = await deleteEquipmentManufacturer(["123", "456", "789"])
 * ```
 */
export function deleteEquipmentManufacturer(ids: string[]): Promise<EquipmentManufacturerOperationResponse> {
  return request<EquipmentManufacturerOperationResponse>({
    url: "/supplier/equipmentManufacturerInfo/delete",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      ids
    }
  })
}

/**
 * 分页查询供应商分组列表
 *
 * @param params 分页查询参数
 * @returns Promise<SupplierGroupListResponse>
 *
 * @example
 * ```typescript
 * const result = await getSupplierGroupList({
 *   pageNo: 1,
 *   pageSize: 10,
 *   functionType: 1
 * })
 * ```
 *
 * @note 使用FormData格式发送请求，确保后端能正确解析
 */
export function getSupplierGroupList(params: SupplierGroupPageParams): Promise<SupplierGroupListResponse> {
  return request<SupplierGroupListResponse>({
    url: "/supplier/eamFunctionTypeInfo/page",
    method: "get",
    params: {
      pageNo: params.pageNo,
      pageSize: params.pageSize,
      functionType: params.functionType
    }
  })
}

/**
 * 更新供应商分组
 *
 * @param data 分组表单数据（必须包含id）
 * @returns Promise<SupplierGroupOperationResponse>
 *
 * @example
 * ```typescript
 * const result = await updateSupplierGroup({
 *   id: "123",
 *   typeName: "更新后的供应商分组名称",
 *   functionType: 1
 * })
 * ```
 *
 * @throws {Error} 当未提供分组ID时抛出错误
 */
export function updateSupplierGroup(data: SupplierGroupFormData): Promise<SupplierGroupOperationResponse> {
  if (!data.id) {
    return Promise.reject(new Error("更新操作需要提供分组ID"))
  }

  return request<SupplierGroupOperationResponse>({
    url: "/supplier/eamFunctionTypeInfo/update",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      id: data.id,
      typeName: data.typeName,
      functionType: data.functionType // 从参数中获取 functionType 值
    }
  })
}

/**
 * 删除供应商分组
 *
 * @param ids 分组ID数组
 * @returns Promise<SupplierGroupOperationResponse>
 *
 * @example
 * ```typescript
 * // 删除单个分组
 * const result = await deleteSupplierGroup(["123"])
 * 
 * // 删除多个分组
 * const result = await deleteSupplierGroup(["123", "456", "789"])
 * ```
 */
export function deleteSupplierGroup(ids: string[]): Promise<SupplierGroupOperationResponse> {
  return request<SupplierGroupOperationResponse>({
    url: "/supplier/eamFunctionTypeInfo/delete",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      ids
    }
  })
}

/**
 * 获取供应商分组详情
 *
 * @param id 分组ID
 * @returns Promise<ApiResponse<SupplierGroupData>>
 *
 * @example
 * ```typescript
 * const result = await getSupplierGroupDetail("123")
 * ```
 */
export function getSupplierGroupDetail(id: string): Promise<ApiResponse<SupplierGroupData>> {
  return request<ApiResponse<SupplierGroupData>>({
    url: `/supplier/eamFunctionTypeInfo/detail/${id}`,
    method: "get"
  })
}

// ==================== 供应商信息管理 ====================

/**
 * 分页查询供应商信息列表
 *
 * @param params 分页查询参数
 * @returns Promise<SupplierInfoListResponse>
 *
 * @example
 * ```typescript
 * const result = await getSupplierInfoList({
 *   page: 0,
 *   limit: 10,
 *   functionTypeId: "1",
 *   key: "搜索关键字"
 * })
 * ```
 */
export function getSupplierInfoList(params: SupplierInfoPageParams): Promise<SupplierInfoListResponse> {
  return request<SupplierInfoListResponse>({
    url: "/supplier/eamSupplierInfo/page",
    method: "get",
    params: {
      page: params.page,
      limit: params.limit,
      functionTypeId: params.functionTypeId,
      key: params.key
    }
  })
}

/**
 * 新增供应商信息
 *
 * @param data 供应商表单数据
 * @returns Promise<SupplierInfoOperationResponse>
 *
 * @example
 * ```typescript
 * const result = await createSupplierInfo({
 *   supplierName: "供应商名称",
 *   functionTypeId: "123",
 *   supplierTypeName: "供应商类型名称",
 *   contractUser: "联系人用户ID",
 *   contractUserName: "联系人用户名称",
 *   contractTel: "联系人电话",
 *   contractEamil: "联系人邮箱",
 *   contractUserPost: "联系人职位",
 *   area: "地址",
 *   address: "详细地址",
 *   remarks: "备注"
 * })
 * ```
 */
export function createSupplierInfo(data: SupplierInfoFormData): Promise<SupplierInfoOperationResponse> {
  return request<SupplierInfoOperationResponse>({
    url: "/supplier/eamSupplierInfo/save",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      supplierName: data.supplierName,
      functionTypeId: data.functionTypeId,
      supplierTypeName: data.supplierTypeName,
      contractUser: data.contractUser,
      contractUserName: data.contractUserName,
      contractTel: data.contractTel,
      contractEamil: data.contractEamil,
      contractUserPost: data.contractUserPost,
      area: data.area,
      address: data.address,
      remarks: data.remarks
    }
  })
}

/**
 * 更新供应商信息
 * @param data 供应商信息数据
 * @returns Promise<SupplierInfoOperationResponse>
 */
export function updateSupplierInfo(data: SupplierInfoFormData): Promise<SupplierInfoOperationResponse> {
  if (!data.id) {
    throw new Error("更新供应商信息时ID不能为空")
  }

  return request({
    url: "/supplier/eamSupplierInfo/update",
    method: "POST",
    data: {
      id: data.id,
      supplierName: data.supplierName,
      functionTypeId: data.functionTypeId,
      supplierTypeName: data.supplierTypeName,
      contractUser: data.contractUser,
      contractUserName: data.contractUserName,
      contractTel: data.contractTel,
      contractEamil: data.contractEamil,
      contractUserPost: data.contractUserPost,
      area: data.area,
      address: data.address,
      remarks: data.remarks
    }
  })
}

/**
 * 删除供应商信息
 * @param ids 供应商ID数组
 * @returns Promise<SupplierInfoOperationResponse>
 * @example
 * ```typescript
 * // 删除单个供应商
 * const result = await deleteSupplierInfo(["123"])
 * 
 * // 删除多个供应商
 * const result = await deleteSupplierInfo(["123", "456", "789"])
 * ```
 */
export function deleteSupplierInfo(ids: string[]): Promise<SupplierInfoOperationResponse> {
  return request<SupplierInfoOperationResponse>({
    url: "/supplier/eamSupplierInfo/delete",
    method: "post",
    headers: {
      "Content-Type": "application/json"
    },
    data: {
      ids
    }
  })
}