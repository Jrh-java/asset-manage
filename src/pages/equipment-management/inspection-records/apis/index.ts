import type { 
  ApiResponse,
  EquipmentDetailItem,
  InspectionRecordData, 
  PageResponse,
  PaginationParams,
  SearchParams
} from '../types'

// 获取质检记录列表
export function getInspectionRecordList(params: SearchParams & PaginationParams): Promise<ApiResponse<PageResponse<InspectionRecordData>>> {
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

// 获取质检记录详情
export function getInspectionRecordDetail(_id: string): Promise<ApiResponse<InspectionRecordData>> {
  // TODO: 实现真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: 'success',
        data: {} as InspectionRecordData
      })
    }, 300)
  })
}

// 获取设备明细列表
export function getEquipmentDetailList(_recordId: string): Promise<ApiResponse<EquipmentDetailItem[]>> {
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

// 导出质检记录报告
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