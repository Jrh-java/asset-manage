import { request } from "@/http/axios"

export interface ApiResponse<T = any> {
  code: number
  message: string
  success: boolean
  result: T
}

export interface PageResponse<T = any> {
  list: T[]
  totalCount: number
  pageSize: number
  totalPage: number
  currPage: number
}

export interface DeviceData {
  id: string
  deviceName: string
  deviceNo: string
  deviceTypeId: string
  deviceType: string
  brandId: string
  brandName: string
  deviceModel: string
  equipmentManufacturerId: string
  equipmentManufacturerName: string
  supplierId: string
  supplierName: string
  purchaseDeptId: string
  purchaseDeptName: string
  purchaseUserId: string
  purchaseUserName: string
  purchaseUserTel: string
  purchaseDate: string
  purchasePrice: number
  file: any
  status: string
  remark: string
  crtTime: string
  crtUser: string
  crtName: string
  updTime: string
  updUser: string
  updName: string
}

export type DevicePageParams = Partial<DeviceData> & {
  /** 页码，从1开始 */
  pageNo: number
  /** 每页大小 */
  pageSize: number
  /** 搜索关键字，可选 */
  key?: string
  /** 设备状态，可选 */
  status?: string
}

export type CreateDeviceParams = Omit<DeviceData, "id" | "crtTime" | "crtUser" | "crtName" | "updTime" | "updUser" | "updName">

export type UpdateDeviceParams = Partial<DeviceData> & { id: string }

export interface DevicePageResponse extends PageResponse<DeviceData> {}

export function getDevicePage(
  params: DevicePageParams
): Promise<ApiResponse<DevicePageResponse>> {
  return request({
    url: "/device/eamDeviceInfo/page",
    method: "GET",
    params
  })
}

export function getDeviceList(
  params: Partial<DevicePageParams> = {}
): Promise<ApiResponse<DevicePageResponse>> {
  // 设置默认参数，获取大量数据用于下拉框
  const defaultParams: DevicePageParams = {
    pageNo: 1,
    pageSize: 9999,
    ...params
  }

  return request({
    url: "/device/eamDeviceInfo/page",
    method: "GET",
    params: defaultParams
  })
}

/**
 * 已入库设备分页（用于设备报修选择）
 * GET /device/eamPurchaseDeviceStoreRelation/pageDeviceStore
 * 请求参数：{ pageNo, pageSize }
 * 返回字段示例：{ records: DeviceStoreRecord[], total, size, current, pages }
 */
export interface DeviceStoreRecord {
  id: string
  deviceName?: string
  deviceNo?: string
  brandName?: string
  deviceModel?: string
  [key: string]: unknown
}

export interface DeviceStorePageResult {
  records: DeviceStoreRecord[]
  total: number
  size: number
  current: number
  pages: number
}

export function getDeviceStorePage(params: { pageNo: number; pageSize: number }): Promise<ApiResponse<DeviceStorePageResult>> {
  return request({
    url: "/device/eamPurchaseDeviceStoreRelation/pageDeviceStore",
    method: "GET",
    params
  })
}

export function createDevice(data: CreateDeviceParams) {
  return request({
    url: "/device/eamDeviceInfo/save",
    method: "POST",
    data
  })
}

export function updateDevice(data: UpdateDeviceParams) {
  return request({
    url: "/device/eamDeviceInfo/update",
    method: "POST",
    data
  })
}

export function deleteDevice(ids: string[]) {
  return request({
    url: "/device/eamDeviceInfo/delete",
    method: "POST",
    data: { ids }
  })
}

export function getDeviceDetail(id: string) {
  return request<ApiResponse<DeviceData>>({
    url: "/device/eamDeviceInfo/get",
    method: "POST",
    data: { id }
  })
}

export interface DeviceBrandData {
  /** 主键ID */
  id: string
  /** 设备类型ID */
  deviceTypeId: string
  /** 设备类型名称 */
  deviceTypeName: string
  /** 品牌名称 */
  brandName: string
  /** 设备型号 */
  deviceModel: string
  /** 备注 */
  remark: string
}

export interface DeviceBrandPageParams {
  /** 页码，从1开始 */
  pageNo: number
  /** 每页大小 */
  pageSize: number
  /** 设备类型ID */
  functionTypeId: string
  /** 搜索关键字，可选 */
  key?: string
}

export interface DeviceBrandPageResponse extends PageResponse<DeviceBrandData> {}

export interface CreateDeviceBrandParams {
  deviceTypeId: string
  deviceTypeName: string
  brandName: string
  deviceModel: string
  remark?: string
}

export interface UpdateDeviceBrandParams extends CreateDeviceBrandParams {
  id: string
}

export function getDeviceBrandPage(
  params: DeviceBrandPageParams
): Promise<ApiResponse<DeviceBrandPageResponse>> {
  return request({
    url: "/device/eamDeviceBrandInfo/page",
    method: "GET",
    params
  })
}

export function createDeviceBrand(
  data: CreateDeviceBrandParams
): Promise<ApiResponse<boolean>> {
  return request({
    url: "/device/eamDeviceBrandInfo/save",
    method: "POST",
    data
  })
}

export function updateDeviceBrand(params: UpdateDeviceBrandParams) {
  return request<ApiResponse<boolean>>({
    url: "/device/eamDeviceBrandInfo/update",
    method: "POST",
    data: params
  })
}

export function deleteDeviceBrand(ids: string[]) {
  return request<ApiResponse<boolean>>({
    url: "/device/eamDeviceBrandInfo/delete",
    method: "POST",
    data: { ids }
  })
}

export function getDeviceBrandDetail(id: string) {
  return request<ApiResponse<DeviceBrandData>>({
    url: "/device/eamDeviceBrandInfo/get",
    method: "POST",
    data: { id }
  })
}

/**
 * 设备列表（用于下拉选择）
 * GET /device/eamDeviceInfo/eamDeviceList
 * 返回 result 为设备数组
 */
export interface EamDeviceItem {
  id: string
  deviceName: string
  deviceNo?: string
  brandId?: string
  brandName?: string
  deviceModel?: string
  [key: string]: unknown
}

export function getEamDeviceList(params: { brandId?: string, [key: string]: any }) {
  return request<ApiResponse<EamDeviceItem[]>>({
    url: "/device/eamDeviceInfo/eamDeviceList",
    method: "GET",
    params
  })
}

/**
 * 保存设备采购申请与设备关系
 * POST /device/eamPurchaseDeviceRelation/save
 */
export interface EamPurchaseApplicationFileDTO {
  file: string
}

export interface EamDeviceInfoExtDTO {
  deviceBrandId: string
  deviceId: string
  purchaseCount: number
  purchasePrice: number
}

export interface SavePurchaseDeviceRelationParams {
  purchaseName: string
  purchaseDeptId: string
  purchaseDeptName: string
  purchaseUserId: string
  purchaseUserName: string
  purchaseDate: string
  flowStatus: string
  storeStatus: string
  totalAmount: number
  purchaseType: string
  remarks: string
  eamPurchaseApplicationFileDTOS: EamPurchaseApplicationFileDTO[]
  eamDeviceInfoExtDTOS: EamDeviceInfoExtDTO[]
}

export function savePurchaseDeviceRelation(data: SavePurchaseDeviceRelationParams) {
  return request<ApiResponse<boolean>>({
    url: "/device/eamPurchaseDeviceRelation/save",
    method: "POST",
    data
  })
}

/**
 * 生成设备二维码（Base64）
 * @param id 设备ID
 * @param signal 可选的中止信号（用于取消请求）
 * @returns Base64 数据URL或纯Base64字符串（后端可能已包含前缀）
 */
export function generateDeviceDqrBase64(id: string, signal?: AbortSignal) {
  return request<ApiResponse<string>>({
    url: "/device/eamDeviceInfo/generateDeviceDqrBase64",
    method: "POST",
    data: { id },
    signal
  })
}

/** 采购申请-设备关联分页 */
export interface PurchaseDeviceInfoExtVO {
  /** 设备类型名称 */
  deviceTypeName?: string
  /** 品牌名称 */
  brandName?: string
  /** 设备型号 */
  deviceModel?: string
  /** 数量 */
  quantity?: number
  /** 其余字段 */
  [key: string]: unknown
}

export interface PurchaseRelationItem {
  /** 采购申请ID */
  purchaseApplicationId: string
  /** 采购名称 */
  purchaseName: string
  /** 采购编号 */
  purchaseNo: string
  /** 流程状态（1待审批、2审批中、3审批通过、4撤销、5驳回） */
  flowStatus: number | string
  /** 品牌名称（兼容后端返回或扩展映射） */
  brandName?: string
  /** 设备型号（兼容后端返回或扩展映射） */
  deviceModel?: string
  /** 设备类型名称（兼容后端返回或扩展映射） */
  deviceType?: string
  /** 设备名称（兼容后端返回或扩展映射） */
  deviceName?: string
  /** 设备ID（兼容后端返回或扩展映射） */
  deviceId?: string
  /** 采购部门名称（兼容后端返回或扩展映射） */
  purchaseDeptName?: string
  /** 采购用户名称（兼容后端返回或扩展映射） */
  purchaseUserName?: string
  /** 备注信息（兼容后端返回或扩展映射） */
  remarks?: string
  /** 创建时间（兼容后端返回或扩展映射） */
  crtTime?: string
  /** 创建用户ID（兼容后端返回或扩展映射） */
  crtUser?: string
  /** 设备信息扩展 */
  eamDeviceInfoExtVOS: PurchaseDeviceInfoExtVO[]
}

export interface PurchaseRelationPageResult {
  /** 记录列表 */
  records: PurchaseRelationItem[]
  /** 总条数 */
  total: number
  /** 每页大小 */
  size: number
  /** 当前页 */
  current: number
  /** 总页数 */
  pages: number
}

export interface PurchaseRelationPageParams {
  pageNo: number
  pageSize: number
  /** 申请状态过滤（1:待审批 2:审批中 3:审批通过 4:撤销 5:驳回） */
  storeStatus?: number
  /** 搜索关键词 */
  key?: string
}

/**
 * 获取采购申请与设备关联分页
 */
export function getPurchaseRelationPage(
  params: PurchaseRelationPageParams
): Promise<ApiResponse<PurchaseRelationPageResult>> {
  return request({
    url: "/device/eamPurchaseDeviceRelation/page",
    method: "GET",
    params
  })
}