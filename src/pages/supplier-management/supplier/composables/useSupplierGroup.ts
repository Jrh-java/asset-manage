import type { SupplierGroupData, SupplierGroupFormData, SupplierGroupPageParams } from '@/http/api/supplier'
import { createSupplierGroup, deleteSupplierGroup, getSupplierGroupList, updateSupplierGroup } from '@/http/api/supplier'

/**
 * 供应商分组管理组合式函数
 */
export function useSupplierGroup() {
  // 分组列表数据
  const groupList = ref<SupplierGroupData[]>([])
  
  // 加载状态
  const loading = ref(false)
  
  // 分页参数
  const pagination = reactive({
    pageNo: 1,
    pageSize: 10,
    total: 0
  })

  /**
   * 获取分组列表
   */
  async function fetchGroupList() {
    try {
      loading.value = true
      const params: SupplierGroupPageParams = {
        pageNo: pagination.pageNo,
        pageSize: pagination.pageSize,
        functionType: 1
      }
      
      const response = await getSupplierGroupList(params)
      
      // axios.ts已经统一处理了响应格式和错误，这里只需要处理业务逻辑
      groupList.value = response.result.list || []
      pagination.total = response.result.totalCount || response.result.total || 0
    } catch (error) {
      console.error('获取分组列表失败:', error)
      // axios.ts已经显示了错误消息，这里不需要重复显示
    } finally {
      loading.value = false
    }
  }

  /**
   * 新增分组
   */
  async function addGroup(formData: SupplierGroupFormData) {
    try {
      loading.value = true
      // 确保function为1（供应商分组）
      const data = { ...formData, functionType: 1 }
      await createSupplierGroup(data)
      
      // axios.ts已经统一处理了响应格式和错误，这里只需要处理业务逻辑
      ElMessage.success('新增分组成功')
      await fetchGroupList() // 刷新列表
      return true
    } catch (error) {
      console.error('新增分组失败:', error)
      // axios.ts已经显示了错误消息，这里不需要重复显示
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新分组
   */
  async function editGroup(formData: SupplierGroupFormData) {
    try {
      loading.value = true
      // 确保function为1（供应商分组）
      const data = { ...formData, functionType: 1 }
      await updateSupplierGroup(data)
      
      // axios.ts已经统一处理了响应格式和错误，这里只需要处理业务逻辑
      ElMessage.success('更新分组成功')
      await fetchGroupList() // 刷新列表
      return true
    } catch (error) {
      console.error('更新分组失败:', error)
      // axios.ts已经显示了错误消息，这里不需要重复显示
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 删除分组
   */
  async function removeGroup(ids: string[]) {
    try {
      loading.value = true
      await deleteSupplierGroup(ids)
      
      // axios.ts已经统一处理了响应格式和错误，这里只需要处理业务逻辑
      ElMessage.success('删除分组成功')
      await fetchGroupList() // 刷新列表
      return true
    } catch (error) {
      console.error('删除分组失败:', error)
      // axios.ts已经显示了错误消息，这里不需要重复显示
      return false
    } finally {
      loading.value = false
    }
  }

  /**
   * 分页改变处理
   */
  function handlePageChange(page: number) {
    pagination.pageNo = page
    fetchGroupList()
  }

  /**
   * 每页条数改变处理
   */
  function handleSizeChange(size: number) {
    pagination.pageSize = size
    pagination.pageNo = 1
    fetchGroupList()
  }

  /**
   * 转换API数据为组件需要的格式
   */
  function transformToGroupItem(data: SupplierGroupData) {
    return {
      id: data.id,
      name: data.typeName
    }
  }

  /**
   * 获取组件格式的分组列表
   */
  const groupItems = computed(() => {
    return groupList.value.map(transformToGroupItem)
  })

  return {
    // 数据
    groupList,
    groupItems,
    loading,
    pagination,
    
    // 方法
    fetchGroupList,
    addGroup,
    editGroup,
    removeGroup,
    handlePageChange,
    handleSizeChange,
    transformToGroupItem
  }
}