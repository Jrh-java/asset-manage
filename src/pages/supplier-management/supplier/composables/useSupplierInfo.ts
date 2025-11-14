/**
 * 供应商信息管理组合式函数
 * 
 * 提供供应商信息的增删改查功能
 * 包括分页查询、新增、删除等操作
 */

import type { 
  SupplierInfoData, 
  SupplierInfoFormData, 
  SupplierInfoPageParams 
} from '@/http/api/supplier'
import { 
  createSupplierInfo, 
  deleteSupplierInfo, 
  getSupplierInfoList,
  updateSupplierInfo
} from '@/http/api/supplier'

/**
 * 供应商信息管理组合式函数
 */
export function useSupplierInfo() {
  // 响应式数据
  const supplierList = ref<SupplierInfoData[]>([])
  const loading = ref(false)
  const pagination = reactive({
    page: 1,
    limit: 10,
    total: 0,
    totalPage: 0
  })

  /**
   * 获取供应商信息列表
   * @param functionTypeId 功能类型ID
   * @param key 搜索关键字
   */
  async function fetchSupplierList(functionTypeId: string, key?: string) {
    try {
      loading.value = true
      
      const params: SupplierInfoPageParams = {
        page: pagination.page,
        limit: pagination.limit,
        functionTypeId,
        key
      }

      const response = await getSupplierInfoList(params)
      
      if (response.code === 200 || response.code === 0) {
        const result = response.result
        supplierList.value = result.list || []
        pagination.total = result.totalCount || result.total || 0
        pagination.totalPage = result.totalPage || 0
      } else {
        ElMessage.error(response.message || '获取供应商列表失败')
        supplierList.value = []
      }
    } catch (error) {
      console.error('获取供应商列表失败:', error)
      ElMessage.error('获取供应商列表失败')
      supplierList.value = []
    } finally {
      loading.value = false
    }
  }

  /**
   * 新增供应商
   * @param data 供应商表单数据
   * @returns 是否成功
   */
  async function addSupplier(data: SupplierInfoFormData): Promise<boolean> {
    try {
      loading.value = true
      
      const response = await createSupplierInfo(data)
      
      if (response.code === 200 || response.code === 0) {
        ElMessage.success('新增供应商成功')
        return true
      } else {
        ElMessage.error(response.message || '新增供应商失败')
        return false
      }
    } catch (error) {
      console.error('新增供应商失败:', error)
      ElMessage.error('新增供应商失败')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新供应商
   * @param data 供应商表单数据
   * @returns 是否成功
   */
  async function updateSupplier(data: SupplierInfoFormData): Promise<boolean> {
    try {
      loading.value = true
      
      const response = await updateSupplierInfo(data)
      
      if (response.code === 200 || response.code === 0) {
        ElMessage.success('更新供应商成功')
        return true
      } else {
        ElMessage.error(response.message || '更新供应商失败')
        return false
      }
    } catch (error) {
      console.error('更新供应商失败:', error)
      ElMessage.error('更新供应商失败')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 删除供应商
   * @param ids 供应商ID数组
   * @returns 是否成功
   */
  async function removeSupplier(ids: string[]): Promise<boolean> {
    try {
      loading.value = true
      
      const response = await deleteSupplierInfo(ids)
      
      if (response.code === 200 || response.code === 0) {
        ElMessage.success('删除供应商成功')
        return true
      } else {
        ElMessage.error(response.message || '删除供应商失败')
        return false
      }
    } catch (error) {
      console.error('删除供应商失败:', error)
      ElMessage.error('删除供应商失败')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 处理页码变化
   * @param page 新页码
   */
  function handlePageChange(page: number) {
    pagination.page = page - 1 // 转换为从0开始的页码
  }

  /**
   * 处理每页大小变化
   * @param size 新的每页大小
   */
  function handleSizeChange(size: number) {
    pagination.limit = size
    pagination.page = 0 // 重置到第一页
  }

  return {
    // 响应式数据
    supplierList: readonly(supplierList),
    loading: readonly(loading),
    pagination: readonly(pagination),
    
    // 方法
    fetchSupplierList,
    addSupplier,
    updateSupplier,
    removeSupplier,
    handlePageChange,
    handleSizeChange
  }
}