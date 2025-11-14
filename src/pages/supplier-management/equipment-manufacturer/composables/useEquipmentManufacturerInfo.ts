/**
 * 设备厂商信息管理组合式函数
 * 
 * 提供设备厂商信息的增删改查功能
 * 包括分页查询、新增、删除等操作
 */

import type { 
  EquipmentManufacturerData, 
  EquipmentManufacturerFormData, 
  EquipmentManufacturerPageParams 
} from '@/http/api/supplier'
import { 
  createEquipmentManufacturer, 
  deleteEquipmentManufacturer, 
  getEquipmentManufacturerList,
  updateEquipmentManufacturer
} from '@/http/api/supplier'

/**
 * 设备厂商信息管理组合式函数
 */
export function useEquipmentManufacturerInfo() {
  // 响应式数据
  const manufacturerList = ref<EquipmentManufacturerData[]>([])
  const loading = ref(false)
  const pagination = reactive({
    page: 1,
    limit: 10,
    total: 0,
    totalPage: 0
  })

  /**
   * 获取设备厂商信息列表
   * @param functionTypeId 功能类型ID
   * @param key 搜索关键字
   */
  async function fetchManufacturerList(functionTypeId: string, key?: string) {
    try {
      loading.value = true
      
      const params: EquipmentManufacturerPageParams = {
        page: pagination.page,
        limit: pagination.limit,
        functionTypeId,
        key
      }

      const response = await getEquipmentManufacturerList(params)
      
      if (response.code === 200 || response.code === 0) {
        const result = response.result
        manufacturerList.value = result.list || []
        pagination.total = result.totalCount || result.total || 0
        pagination.totalPage = result.totalPage || 0
      } else {
        ElMessage.error(response.message || '获取设备厂商列表失败')
        manufacturerList.value = []
      }
    } catch (error) {
      console.error('获取设备厂商列表失败:', error)
      ElMessage.error('获取设备厂商列表失败')
      manufacturerList.value = []
    } finally {
      loading.value = false
    }
  }

  /**
   * 新增设备厂商
   * @param data 设备厂商表单数据
   * @returns 是否成功
   */
  async function addManufacturer(data: EquipmentManufacturerFormData): Promise<boolean> {
    try {
      loading.value = true
      
      const response = await createEquipmentManufacturer(data)
      
      if (response.code === 200 || response.code === 0) {
        ElMessage.success('新增设备厂商成功')
        return true
      } else {
        ElMessage.error(response.message || '新增设备厂商失败')
        return false
      }
    } catch (error) {
      console.error('新增设备厂商失败:', error)
      ElMessage.error('新增设备厂商失败')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新设备厂商
   * @param data 设备厂商表单数据
   * @returns 是否成功
   */
  async function updateManufacturer(data: EquipmentManufacturerFormData): Promise<boolean> {
    try {
      loading.value = true
      
      const response = await updateEquipmentManufacturer(data)
      
      if (response.code === 200 || response.code === 0) {
        ElMessage.success('更新设备厂商成功')
        return true
      } else {
        ElMessage.error(response.message || '更新设备厂商失败')
        return false
      }
    } catch (error) {
      console.error('更新设备厂商失败:', error)
      ElMessage.error('更新设备厂商失败')
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 删除设备厂商
   * @param ids 设备厂商ID数组
   * @returns 是否成功
   */
  async function removeManufacturer(ids: string[]): Promise<boolean> {
    try {
      loading.value = true
      
      const response = await deleteEquipmentManufacturer(ids)
      
      if (response.code === 200 || response.code === 0) {
        ElMessage.success('删除设备厂商成功')
        return true
      } else {
        ElMessage.error(response.message || '删除设备厂商失败')
        return false
      }
    } catch (error) {
      console.error('删除设备厂商失败:', error)
      ElMessage.error('删除设备厂商失败')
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
    pagination.page = page
  }

  /**
   * 处理每页大小变化
   * @param size 新的每页大小
   */
  function handleSizeChange(size: number) {
    pagination.limit = size
    pagination.page = 1 // 重置到第一页
  }

  return {
    // 响应式数据
    manufacturerList: readonly(manufacturerList),
    loading: readonly(loading),
    pagination: readonly(pagination),
    
    // 方法
    fetchManufacturerList,
    addManufacturer,
    updateManufacturer,
    removeManufacturer,
    handlePageChange,
    handleSizeChange
  }
}