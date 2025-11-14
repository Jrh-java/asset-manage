import type {
  ApiResponse,
  FaultTypeData,
  FaultTypeDetailResponse,
  FaultTypeFormData,
  FaultTypeListResponse,
  FaultTypeSearchParams,
  PaginationParams
} from '../types'

// 获取故障类型列表
export function getFaultTypeList(
  searchParams: FaultTypeSearchParams,
  pagination: PaginationParams
): Promise<FaultTypeListResponse> {
  // TODO: 实际项目中替换为真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData: FaultTypeData[] = [
        {
          id: '1',
          typeName: '机械故障一',
          typeCode: '1002301',
          status: 'enabled',
          remark: '—',
          creator: '何新海',
          createTime: '2025-06-02 11:15'
        },
        {
          id: '2',
          typeName: '机械故障二',
          typeCode: '1002302',
          status: 'enabled',
          remark: '—',
          creator: '王五',
          createTime: '2025-06-19 05:52'
        }
      ]

      resolve({
        code: 200,
        message: '成功',
        data: {
          list: mockData,
          total: mockData.length,
          currentPage: pagination.currentPage,
          pageSize: pagination.pageSize
        }
      })
    }, 500)
  })
}

// 获取故障类型详情
export function getFaultTypeDetail(id: string): Promise<FaultTypeDetailResponse> {
  // TODO: 实际项目中替换为真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '成功',
        data: {
          id,
          typeName: '机械故障一',
          typeCode: '1002301',
          status: 'enabled',
          remark: '测试备注',
          creator: '何新海',
          createTime: '2025-06-02 11:15'
        }
      })
    }, 300)
  })
}

// 创建故障类型
export function createFaultType(_data: FaultTypeFormData): Promise<ApiResponse> {
  // TODO: 实际项目中替换为真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '创建成功',
        data: null
      })
    }, 1000)
  })
}

// 更新故障类型
export function updateFaultType(_id: string, _data: FaultTypeFormData): Promise<ApiResponse> {
  // TODO: 实际项目中替换为真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '更新成功',
        data: null
      })
    }, 1000)
  })
}

// 删除故障类型
export function deleteFaultType(_id: string): Promise<ApiResponse> {
  // TODO: 实际项目中替换为真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '删除成功',
        data: null
      })
    }, 500)
  })
}

// 批量删除故障类型
export function batchDeleteFaultType(_ids: string[]): Promise<ApiResponse> {
  // TODO: 实际项目中替换为真实的API调用
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '批量删除成功',
        data: null
      })
    }, 1000)
  })
}