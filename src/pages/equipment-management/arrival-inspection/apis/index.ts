import type { 
  ApiResponse,
  EquipmentItem, 
  InspectionResult, 
  PageResponse,
  PaginationParams,
  PurchaseOrderData, 
  SearchParams
} from '../types'

// 获取采购单列表
export function getPurchaseOrderList(params: SearchParams & PaginationParams): Promise<ApiResponse<PageResponse<PurchaseOrderData>>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: {
          list: [],
          total: 0,
          currentPage: params.currentPage,
          pageSize: params.pageSize
        }
      })
    }, 500)
  })
}

// 获取采购单详情
export function getPurchaseOrderDetail(_id: string): Promise<ApiResponse<PurchaseOrderData>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: {} as PurchaseOrderData
      })
    }, 300)
  })
}

// 获取设备明细列表
export function getEquipmentList(_purchaseOrderId: string): Promise<ApiResponse<EquipmentItem[]>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: []
      })
    }, 300)
  })
}

// 提交质检结果
export function submitInspectionResult(_purchaseOrderId: string, _result: InspectionResult): Promise<ApiResponse<boolean>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: true
      })
    }, 500)
  })
}

// 批量质检通过
export function batchApproveInspection(_ids: string[]): Promise<ApiResponse<boolean>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: true
      })
    }, 800)
  })
}

// 导出质检报告
export function exportInspectionReport(_params: SearchParams): Promise<ApiResponse<string>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: 'report-url'
      })
    }, 1000)
  })
}