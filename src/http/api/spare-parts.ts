/**
 * 备品备件管理API接口
 *
 * 本文件包含备品备件管理相关的所有API接口和类型定义
 * 遵循统一的API调用规范和响应格式
 * 实现自包含的模块设计，所有备品备件相关逻辑集中管理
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
 * 分页响应基础接口
 */
export interface PageResponse<T = any> {
  /** 数据列表 */
  records: T[]
  /** 当前页码 */
  current: number
  /** 每页数量 */
  size: number
  /** 总记录数 */
  total: number
  /** 总页数 */
  pages: number
}

// ==================== 实时库存相关类型 ====================

/**
 * 实时库存数据接口
 */
export interface SparePartsInventoryData {
  /** 主键ID */
  id: string | number
  /** 备品备件名称 */
  sparePartsName: string
  /** 备品备件编号 */
  sparePartsNo: string
  /** 规格型号 */
  model: string
  /** 品牌 */
  brand: string
  /** 供应商名称 */
  supplierName: string
  /** 单位 */
  unit: string
  /** 当前入库数量（实时库存） */
  currentEnteredQuantity: number
  /** 是否过期 */
  isExpired: string
  /** 是否预警 */
  isWarn: string
  /** 采购申请ID */
  purchaseApplicationId?: string
  /** 采购名称 */
  purchaseName?: string
  /** 采购单号 */
  purchaseNo?: string
  /** 存储记录ID，用于获取库位信息 */
  storeRecordId?: string
}

/**
 * 实时库存分页查询参数
 */
export interface SparePartsInventoryPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页显示数量 */
  pageSize: number
  /** 搜索关键词 */
  key?: string
}

/**
 * 实时库存分页响应数据
 */
export interface SparePartsInventoryPageResponse extends PageResponse<SparePartsInventoryData> {}

// ==================== 入库记录相关类型 ====================

/**
 * 入库记录数据接口
 */
export interface InboundRecordData {
  /** 主键ID */
  id: string
  /** 采购申请ID */
  purchaseApplicationId: string
  /** 采购名称 */
  purchaseName: string
  /** 采购单号 */
  purchaseNo: string
  /** 备品备件ID */
  sparePartsId: string
  /** 备品备件名称 */
  sparePartsName: string
  /** 备品备件编号 */
  sparePartsNo: string
  /** 规格型号 */
  model: string
  /** 品牌 */
  brand: string
  /** 供应商ID */
  supplierId: string
  /** 供应商名称 */
  supplierName: string
  /** 单位 */
  unit: string | null
  /** 采购数量 */
  purchaseQuantity: number | null
  /** 当前入库数量 */
  currentEnteredQuantity: number
  /** 仓库位置ID */
  warehouseLocationId: string | null
  /** 仓库位置名称 */
  warehouseLocationName: string | null
  /** 仓库详细位置ID */
  warehouseLocationDetailId: string | null
  /** 仓库详细位置名称 */
  warehouseLocationDetailName: string | null
  /** 创建时间 */
  crtTime: string
  /** 创建用户ID */
  crtUser: string
  /** 创建用户名称 */
  crtName: string
  /** 更新时间 */
  updTime: string | null
  /** 更新用户ID */
  updUser: string | null
  /** 更新用户名称 */
  updName: string | null
}

/**
 * 入库记录分页查询参数
 */
export interface InboundRecordPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页显示数量 */
  pageSize: number
  /** 搜索关键词 */
  key?: string
}

/**
 * 入库记录分页响应数据
 */
export interface InboundRecordPageResponse extends PageResponse<InboundRecordData> {}

// ==================== 出库记录相关类型 ====================

/**
 * 出库记录数据接口
 */
export interface OutboundRecordData {
  /** 主键ID */
  id: string
  /** 采购申请单ID */
  purchaseApplicationId: string
  /** 采购名称 */
  purchaseName: string
  /** 采购编号 */
  purchaseNo: string
  /** 采购部门名称 */
  purchaseDeptName: string
  /** 采购数量 */
  purchaseQuantity: number
  /** 备品备件ID */
  sparePartsId: string
  /** 备品备件名称 */
  sparePartsName: string
  /** 备品备件编号 */
  sparePartsNo: string
  /** 规格型号 */
  model: string
  /** 品牌 */
  brand: string
  /** 供应商ID */
  supplierId: string
  /** 供应商名称 */
  supplierName: string
  /** 出库数量 */
  outboundQuantity: number
  /** 库房ID */
  warehouseLocationId: string
  /** 库房名称 */
  warehouseLocationName: string
  /** 库位ID */
  warehouseLocationDetailId: string
  /** 库位名称 */
  warehouseLocationDetailName: string
  /** 设备ID */
  deviceId: string
  /** 设备名称 */
  deviceName: string
  /** 创建时间 */
  crtTime: string
  /** 创建者账户 */
  crtUser: string
  /** 创建者名称 */
  crtName: string
  /** 修改时间 */
  updTime: string | null
  /** 修改者账户 */
  updUser: string | null
  /** 修改者名称 */
  updName: string | null
}

/**
 * 出库记录分页查询参数
 */
export interface OutboundRecordPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页显示数量 */
  pageSize: number
  /** 搜索关键词 */
  key?: string
}

/**
 * 出库记录分页响应数据
 */
export interface OutboundRecordPageResponse extends PageResponse<OutboundRecordData> {}

// ==================== 库位记录相关类型 ====================

/**
 * 库位记录数据接口
 */
export interface StoreLocationRecordData {
  /** 主键ID */
  id: string
  /** 存储记录ID */
  storeRecordId: string
  /** 采购数量 */
  purchaseQuantity: number
  /** 当前入库数量 */
  currentEnteredQuantity: number
  /** 仓库位置ID */
  warehouseLocationId: string
  /** 仓库位置名称 */
  warehouseLocationName: string
  /** 仓库位置详细ID */
  warehouseLocationDetailId: string
  /** 仓库位置详细名称 */
  warehouseLocationDetailName: string
}

/**
 * 获取库位记录列表参数接口
 */
export interface GetStoreLocationRecordsParams {
  /** 存储记录ID */
  storeRecordId: string
}

// ==================== API接口函数 ====================

/**
 * 分页查询实时库存信息
 * @param params 查询参数
 * @returns 分页数据
 */
export function getSparePartsInventoryPage(
  params: SparePartsInventoryPageParams
): Promise<ApiResponse<SparePartsInventoryPageResponse>> {
  return request<ApiResponse<SparePartsInventoryPageResponse>>({
    url: "/spareparts/eamPurchaseSparePartsRelationStoreRecord/page",
    method: "get",
    params
  })
}

/**
 * 分页查询入库记录信息
 * @param params 查询参数
 * @returns 分页数据
 */
export function getInboundRecordPage(
  params: InboundRecordPageParams
): Promise<ApiResponse<InboundRecordPageResponse>> {
  return request<ApiResponse<InboundRecordPageResponse>>({
    url: "/spareparts/eamPurchaseSparePartsRelationStoreRecord/logPage",
    method: "get",
    params
  })
}

/**
 * 分页查询出库记录信息
 * @param params 查询参数
 * @returns 分页数据
 */
export function getOutboundRecordPage(
  params: OutboundRecordPageParams
): Promise<ApiResponse<OutboundRecordPageResponse>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsInventoryRecordLog/page",
    method: "get",
    params
  })
}

/**
 * 获取库位记录列表
 * @param params 查询参数
 * @returns 库位记录列表
 */
export function getStoreLocationRecordsList(
  params: GetStoreLocationRecordsParams
): Promise<ApiResponse<StoreLocationRecordData[]>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsRelationStoreRecord/getStoreLocationRecordsList",
    method: "get",
    params
  })
}

// ==================== 出库保存相关类型 ====================

/**
 * 出库保存请求参数接口
 */
export interface OutboundSaveParams {
  /** 备品备件入库ID */
  storeRecordId: string
  /** 采购申请单ID */
  purchaseApplicationId: string
  /** 备品备件ID */
  sparePartsId: string
  /** 出库数量 */
  outboundQuantity: number
  /** 当前入库总数量 */
  currentEnteredTotalQuantity: number
  /** 当前入库数量 */
  currentEnteredQuantity: number
  /** 设备ID */
  deviceId: string
  /** 设备名称 */
  deviceName: string
  /** 入库记录位置ID */
  storeLocationRecordId: string
  /** 出库说明，可选 */
  desc?: string
}

/**
 * 出库保存响应类型
 */
export type OutboundSaveResponse = ApiResponse<boolean>

/**
 * 出库保存接口
 * @param data 出库保存参数
 * @returns 出库保存响应
 */
export function saveOutbound(
  data: OutboundSaveParams
): Promise<OutboundSaveResponse> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsInventoryRecordLog/save",
    method: "post",
    data
  })
}

// ==================== 备品备件详情相关类型 ====================

/**
 * 备品备件基础信息接口
 */
export interface SparePartsBasicInfo {
  /** 主键ID */
  id: string
  /** 备品备件名称 */
  sparePartsName: string
  /** 备品备件编号 */
  sparePartsNo: string
  /** 规格型号 */
  model: string
  /** 品牌 */
  brand: string
  /** 供应商ID */
  supplierId: string
  /** 供应商名称 */
  supplierName: string
  /** 供应商电话 */
  supplierTel: string
  /** 寿命时长 */
  lifespan: number
  /** 安全库存数量 */
  safetyStockQuantity: number
  /** 最高库存上限 */
  maxInventoryQuantity: number
  /** 交货时间 */
  deliveryTime: number
  /** 单位 */
  unit: string
  /** 单价 */
  unitPrice: number
  /** 备注 */
  remarks: string
  /** 创建时间 */
  crtTime: string
  /** 创建用户ID */
  crtUser: string
  /** 创建用户名称 */
  crtName: string
  /** 更新时间 */
  updTime: string
  /** 更新用户ID */
  updUser: string
  /** 更新用户名称 */
  updName: string
}

/**
 * 获取备品备件基础信息参数
 */
export interface GetSparePartsBasicInfoParams {
  /** 备品备件ID */
  id: string
}

/**
 * 采购批次数据接口
 */
export interface PurchaseBatchData {
  /** 采购申请ID */
  purchaseApplicationId: string
  /** 采购名称 */
  purchaseName: string
  /** 采购单号 */
  purchaseNo: string
  /** 采购部门ID */
  purchaseDeptId: string
  /** 采购部门名称 */
  purchaseDeptName: string
  /** 采购用户ID */
  purchaseUserId: string
  /** 采购用户名称 */
  purchaseUserName: string
  /** 采购日期 */
  purchaseDate: string
  /** 采购数量 */
  purchaseQuantity: number
  /** 总金额 */
  totalAmount: number
  /** 仓库位置ID */
  warehouseLocationId: string
  /** 仓库位置名称 */
  warehouseLocationName: string
  /** 仓库详细位置ID */
  warehouseLocationDetailId: string
  /** 仓库详细位置名称 */
  warehouseLocationDetailName: string
}

/**
 * 采购批次分页查询参数
 */
export interface PurchaseBatchPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页显示数量 */
  pageSize: number
  /** 备品备件ID */
  sparePartsId: string
}

/**
 * 采购批次分页响应数据
 */
export interface PurchaseBatchPageResponse extends PageResponse<PurchaseBatchData> {}

/**
 * 出库记录日志数据接口
 */
export interface OutboundRecordLogData {
  /** 主键ID */
  id: string
  /** 采购申请ID */
  purchaseApplicationId: string
  /** 采购名称 */
  purchaseName: string
  /** 采购单号 */
  purchaseNo: string
  /** 采购部门名称 */
  purchaseDeptName: string
  /** 采购数量 */
  purchaseQuantity: number | null
  /** 备品备件ID */
  sparePartsId: string | null
  /** 备品备件名称 */
  sparePartsName: string | null
  /** 备品备件编号 */
  sparePartsNo: string | null
  /** 规格型号 */
  model: string | null
  /** 品牌 */
  brand: string | null
  /** 供应商ID */
  supplierId: string | null
  /** 供应商名称 */
  supplierName: string | null
  /** 出库数量 */
  outboundQuantity: number
  /** 仓库位置ID */
  warehouseLocationId: string | null
  /** 仓库位置名称 */
  warehouseLocationName: string | null
  /** 仓库详细位置ID */
  warehouseLocationDetailId: string | null
  /** 仓库详细位置名称 */
  warehouseLocationDetailName: string | null
  /** 设备ID */
  deviceId: string | null
  /** 设备名称 */
  deviceName: string
  /** 创建时间 */
  crtTime: string | null
  /** 创建用户ID */
  crtUser: string | null
  /** 创建用户名称 */
  crtName: string | null
  /** 更新时间 */
  updTime: string | null
  /** 更新用户ID */
  updUser: string | null
  /** 更新用户名称 */
  updName: string | null
}

/**
 * 出库记录日志分页查询参数
 */
export interface OutboundRecordLogPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页显示数量 */
  pageSize: number
  /** 备品备件ID */
  sparePartsId: string
}

/**
 * 出库记录日志分页响应数据
 */
export interface OutboundRecordLogPageResponse extends PageResponse<OutboundRecordLogData> {}

// ==================== 备品备件详情API接口函数 ====================

/**
 * 获取备品备件基础信息
 * @param params 查询参数
 * @returns 基础信息数据
 */
export function getSparePartsBasicInfo(
  params: GetSparePartsBasicInfoParams
): Promise<ApiResponse<SparePartsBasicInfo>> {
  return request({
    url: "/spareparts/eamSparePartsInfo/get",
    method: "post",
    data: params
  })
}

/**
 * 分页查询采购批次信息
 * @param params 查询参数
 * @returns 采购批次分页数据
 */
export function getPurchaseBatchPage(
  params: PurchaseBatchPageParams
): Promise<ApiResponse<PurchaseBatchPageResponse>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsRelationStoreRecord/storeBatchPage",
    method: "get",
    params
  })
}

/**
 * 分页查询出库记录日志
 * @param params 查询参数
 * @returns 出库记录日志分页数据
 */
export function getOutboundRecordLogPage(
  params: OutboundRecordLogPageParams
): Promise<ApiResponse<OutboundRecordLogPageResponse>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsInventoryRecordLog/pageInventoryRecordLog",
    method: "get",
    params
  })
}

/**
 * 分页查询移库记录信息
 * @param params 查询参数
 * @returns 分页数据
 */
export function getMoveRecordPage(
  params: MoveRecordPageParams
): Promise<ApiResponse<MoveRecordPageResponse>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsMoveRecordLog/page",
    method: "get",
    params
  })
}

// ==================== 移库保存相关类型 ====================

/**
 * 移库保存请求参数接口
 */
export interface MoveSparePartsParams {
  /** 实时库存记录ID */
  storeRecordId: string
  /** 采购库存数量 */
  purchaseQuantity: number
  /** 当前入库数量 */
  currentEnteredQuantity: number
  /** 采购申请单ID */
  purchaseApplicationId: string
  /** 备品备件ID */
  sparePartsId: string
  /** 备品备件库存位置ID */
  storeLocationRecordId: string
  /** 移库数量 */
  moveQuantity: number
  /** 源库房ID */
  warehouseLocationId: string
  /** 源库房名称 */
  warehouseLocationName: string
  /** 目标库房ID */
  targetWarehouseLocationId: string
  /** 目标库房名称 */
  targetWarehouseLocationName: string
  /** 源库位ID */
  warehouseLocationDetailId: string
  /** 源库位名称 */
  warehouseLocationDetailName: string
  /** 目标库位ID */
  targetWarehouseLocationDetailId: string
  /** 目标库位名称 */
  targetWarehouseLocationDetailName: string
  /** 移库说明 */
  description?: string
}

/**
 * 移库保存接口
 * @param data 移库保存参数
 * @returns 移库保存响应
 */
export function moveSpareParts(data: MoveSparePartsParams): Promise<ApiResponse<boolean>> {
  return request({
    url: "/spareparts/eamPurchaseSparePartsMoveRecordLog/save",
    method: "post",
    data
  })
}

// ==================== 移库记录相关类型 ====================

/**
 * 移库记录数据接口
 */
export interface MoveRecordData {
  /** 主键ID */
  id: string
  /** 采购申请单ID */
  purchaseApplicationId: string
  /** 采购名称 */
  purchaseName: string
  /** 采购编号 */
  purchaseNo: string
  /** 备品备件ID */
  sparePartsId: string
  /** 备品备件名称 */
  sparePartsName: string
  /** 备品备件编号 */
  sparePartsNo: string
  /** 规格型号 */
  model: string
  /** 品牌 */
  brand: string
  /** 供应商ID */
  supplierId: string
  /** 供应商名称 */
  supplierName: string
  /** 移库数量 */
  moveQuantity: number
  /** 库房ID */
  warehouseLocationId: string
  /** 库房名称 */
  warehouseLocationName: string
  /** 目标库房ID */
  targetWarehouseLocationId: string
  /** 目标库房名称 */
  targetWarehouseLocationName: string
  /** 库位ID */
  warehouseLocationDetailId: string
  /** 库位名称 */
  warehouseLocationDetailName: string
  /** 目标库位ID */
  targetWarehouseLocationDetailId: string
  /** 目标库位名称 */
  targetWarehouseLocationDetailName: string
  /** 出库说明 */
  description: string | null
  /** 创建时间 */
  crtTime: string
  /** 创建者账户 */
  crtUser: string
  /** 创建者名称 */
  crtName: string
  /** 修改时间 */
  updTime: string | null
  /** 修改者账户 */
  updUser: string | null
  /** 修改者名称 */
  updName: string | null
}

/**
 * 移库记录分页查询参数
 */
export interface MoveRecordPageParams {
  /** 当前页码 */
  pageNo: number
  /** 每页显示数量 */
  pageSize: number
  /** 搜索关键词 */
  key?: string
}

/**
 * 移库记录分页响应数据
 */
export interface MoveRecordPageResponse extends PageResponse<MoveRecordData> {}