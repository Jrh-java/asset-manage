import { request } from '@/http/axios'

// 分页查询参数
export interface SparePartsPageParams {
  pageNo: number
  pageSize: number
  key?: string
}

// 备品备件信息
export interface SparePartsInfo {
  id: string
  sparePartsName: string
  sparePartsNo: string
  model: string
  brand: string
  supplierId: string
  supplierName: string
  supplierTel: string
  lifespan: number | null
  safetyStockQuantity: number | null
  maxInventoryQuantity: number | null
  deliveryTime: number | null
  unit: string
  unitPrice: number | null
  remarks: string
  crtTime: string
  crtUser: string
  crtName: string
  updTime: string
  updUser: string
  updName: string
}

// 保存备品备件参数
export interface SaveSparePartsParams {
  sparePartsName: string
  sparePartsNo: string
  model: string
  brand: string
  supplierId: string
  supplierName: string
  supplierTel: string
  lifespan: number
  safetyStockQuantity: number
  maxInventoryQuantity: number
  deliveryTime: number
  unitPrice: number
  unit: string
  remarks: string
}

// 分页结果
export interface SparePartsPageResult {
  list: SparePartsInfo[]
  totalCount: number
  totalPage: number
  pageNo: number
  pageSize: number
}

// API响应格式
export interface ApiResponse<T = any> {
  success: boolean
  result: T
  message?: string
  code?: number
}

// 分页查询备品备件
export async function getSparePartsPage(params: SparePartsPageParams): Promise<ApiResponse<SparePartsPageResult>> {
  return request({
    method: 'GET',
    url: '/spareparts/eamSparePartsInfo/page',
    params
  })
}

// 更新备品备件参数接口
export interface UpdateSparePartsParams {
  id: string
  sparePartsName: string
  sparePartsNo: string
  model: string
  brand: string
  supplierId: string
  supplierName: string
  supplierTel: string
  lifespan: number
  safetyStockQuantity: number
  maxInventoryQuantity: number
  deliveryTime: number
  unitPrice: number
  unit: string
  remarks: string
}

// 保存备品备件
export async function saveSparePartsInfo(data: SaveSparePartsParams): Promise<ApiResponse<any>> {
  return request({
    method: 'POST',
    url: '/spareparts/eamSparePartsInfo/save',
    data
  })
}

// 更新备品备件信息
export async function updateSparePartsInfo(params: UpdateSparePartsParams): Promise<ApiResponse<null>> {
  return request({
    url: "/spareparts/eamSparePartsInfo/update",
    method: "post",
    data: params
  })
}