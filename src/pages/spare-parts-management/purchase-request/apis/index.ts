/**
 * 采购申请管理API接口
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
 * 分页查询参数
 */
export interface PurchaseRequestPageParams {
  /** 当前页码 */
  page: number
  /** 每页显示条数 */
  limit: number
  /** 采购类型，固定传1 */
  purchaseType: number
  /** 可选搜索关键词 */
  key?: string
}

/**
 * 采购申请保存请求参数
 */
export interface SavePurchaseRequestParams {
  /** 采购名称 */
  purchaseName?: string
  /** 采购部门ID */
  purchaseDeptId?: string
  /** 采购部门名称 */
  purchaseDeptName?: string
  /** 采购人ID */
  purchaseUserId?: string
  /** 采购人姓名 */
  purchaseUserName?: string
  /** 总金额 */
  totalAmount?: number
  /** 采购日期 */
  purchaseDate?: string
  /** 流程状态 */
  flowStatus?: string
  /** 采购类型 */
  purchaseType?: string
  /** 备注 */
  remarks?: string
  /** 采购申请文件列表 */
  eamPurchaseApplicationFileDTOS?: Array<{
    /** 文件名 */
    file: string
  }>
  /** 采购备品备件关联流程记录列表 */
  eamPurchaseSparePartsRelationFlowRecordDTOS?: Array<{
    /** 备品备件ID */
    sparePartsId: string
    /** 采购数量 */
    purchaseQuantity: number
    /** 采购单价 */
    purchaseUnitPrice: number
  }>
}

/**
 * 采购申请保存响应
 */
export interface SavePurchaseRequestResponse {
  /** 保存成功后返回的ID */
  id?: string
  /** 其他返回信息 */
  [key: string]: any
}

/**
 * 采购申请数据
 */
export interface PurchaseRequestData {
  /** 采购申请ID */
  id: string
  /** 采购名称 */
  purchaseName: string
  /** 采购编号 */
  purchaseNo: string
  /** 采购部门 */
  purchaseDeptName: string
  /** 采购人 */
  purchaseUserName: string
  /** 采购日期 */
  purchaseDate: string
  /** 审批状态 */
  flowStatus: string
  /** 入库状态 */
  storeStatus: string
  /** 总金额 */
  totalAmount: number
  /** 备注信息 */
  remarks: string
}

/**
 * 获取采购申请详情请求参数
 */
export interface GetPurchaseRequestDetailParams {
  /** 采购申请ID */
  id: string
}

/**
 * 备品备件信息
 */
export interface SparePartsInfo {
  /** 备品备件ID */
  id: string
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
  /** 采购数量 */
  purchaseQuantity: number
  /** 采购单价 */
  purchaseUnitPrice: number
}

/**
 * 文件附件信息
 */
export interface FileAttachmentInfo {
  /** 文件ID */
  id: string
  /** 文件名 */
  fileName: string
  /** 文件路径 */
  filePath: string
  /** 文件大小 */
  fileSize?: number
  /** 上传时间 */
  uploadTime?: string
}

/**
 * 采购申请详情响应数据
 */
export interface PurchaseRequestDetailData {
  /** 采购申请ID */
  id: string
  /** 采购名称 */
  purchaseName: string
  /** 采购编号 */
  purchaseNo: string
  /** 采购部门ID */
  purchaseDeptId: string
  /** 采购部门名称 */
  purchaseDeptName: string
  /** 采购人ID */
  purchaseUserId: string
  /** 采购人姓名 */
  purchaseUserName: string
  /** 采购日期 */
  purchaseDate: string
  /** 总金额 */
  totalAmount: number
  /** 流程状态 */
  flowStatus: string
  /** 入库状态 */
  storeStatus: string
  /** 采购类型 */
  purchaseType: string
  /** 备注 */
  remarks: string
  /** 创建人 */
  createBy: string
  /** 创建时间 */
  createTime: string
  /** 更新人 */
  updateBy: string
  /** 更新时间 */
  updateTime: string
  /** 备品备件信息列表 */
  eamSparePartsInfoRecordVOS: SparePartsInfo[]
  /** 文件附件列表 */
  eamPurchaseApplicationFileVOS: FileAttachmentInfo[]
}

/**
 * 分页响应数据
 */
export interface PurchaseRequestPageResponse {
  /** 总记录数 */
  totalCount: number
  /** 每页条数 */
  pageSize: number
  /** 总页数 */
  totalPage: number
  /** 当前页码 */
  currPage: number
  /** 数据列表 */
  list: PurchaseRequestData[]
}

// ==================== API接口 ====================

/**
 * 获取采购申请分页列表
 * @param params 查询参数
 * @returns 分页数据
 */
export function getPurchaseRequestPage(params: PurchaseRequestPageParams) {
  return request<ApiResponse<PurchaseRequestPageResponse>>({
    url: "/spareparts/eamPurchaseApplicationInfo/page",
    method: "POST",
    data: params
  })
}

/**
 * 保存采购申请
 * @param params 保存参数
 * @returns 保存结果
 */
export function savePurchaseRequest(params: SavePurchaseRequestParams) {
  return request<ApiResponse<SavePurchaseRequestResponse>>({
    url: "/spareparts/eamPurchaseApplicationInfo/save",
    method: "POST",
    data: params
  })
}

/**
 * 获取采购申请详情
 * @param params 查询参数
 * @returns 详情数据
 */
export function getPurchaseRequestDetail(params: GetPurchaseRequestDetailParams) {
  return request<ApiResponse<PurchaseRequestDetailData>>({
    url: "/spareparts/eamPurchaseApplicationInfo/get",
    method: "POST",
    data: params
  })
}

// ==================== 入库详情相关 ====================

/**
 * 获取入库详情请求参数
 */
export interface GetStoreDetailParams {
  /** 采购申请ID */
  id: string
}

/**
 * 备品备件入库记录信息
 */
export interface SparePartsStoreRecord {
  /** 记录ID */
  id: string
  /** 备品备件ID */
  sparePartsId: string
  /** 备品备件名称 */
  sparePartsName: string
  /** 规格型号 */
  model: string
  /** 品牌 */
  brand: string
  /** 供应商名称 */
  supplierName: string
  /** 单位 */
  unit: string
  /** 采购数量 */
  purchaseQuantity: number
  /** 未入库数量 */
  notEnteredQuantity: number
}

/**
 * 入库详情响应数据
 */
export interface StoreDetailData {
  /** 采购申请ID */
  id: string
  /** 采购申请名称 */
  purchaseName: string
  /** 采购申请编号 */
  purchaseNo: string
  /** 采购部门名称 */
  purchaseDeptName: string
  /** 采购人员姓名 */
  purchaseUserName: string
  /** 采购日期 */
  purchaseDate: string
  /** 总金额 */
  totalAmount?: number
  /** 备品备件存储记录列表 */
  eamPurchaseSparePartsRelationStoreRecordVOS: SparePartsStoreRecord[]
  /** 采购申请文件列表 */
  eamPurchaseApplicationFileVOS?: any[]
}

/**
 * 获取入库详情
 */
export function getStoreDetail(params: GetStoreDetailParams) {
  return request<ApiResponse<StoreDetailData>>({
    url: "/spareparts/eamPurchaseApplicationInfo/getStoreDetail",
    method: "POST",
    data: params
  })
}
