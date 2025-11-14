<script setup lang="ts">
import type { UpdateWarehouseLocationParams, WarehouseLocationInfo, WarehouseLocationPageParams, WarehouseLocationSaveRequest } from "@/http/api/warehouse"
import { deleteWarehouseLocation, getWarehouseLocationDetail, getWarehouseLocationList, saveWarehouseLocationInfo, updateWarehouseLocation } from "@/http/api/warehouse"
import AddWarehouseLocationDialog from "./components/AddWarehouseLocationDialog.vue"
import EditWarehouseLocationDialog from "./components/EditWarehouseLocationDialog.vue"
import ViewWarehouseLocationDialog from "./components/ViewWarehouseLocationDialog.vue"

// 搜索表单
const searchForm = reactive({
  warehouseName: "",
  warehouseNum: ""
})

// 表格数据
const tableData = ref<WarehouseLocationInfo[]>([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 获取列表数据
async function getList() {
  try {
    loading.value = true
    const params: WarehouseLocationPageParams = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      warehouseName: searchForm.warehouseName || undefined,
      warehouseNum: searchForm.warehouseNum || undefined
    }

    const response = await getWarehouseLocationList(params)

    if (response.code === 200 || response.code === 0) {
      tableData.value = response.result.list
      pagination.total = response.result.totalCount
    } else {
      ElMessage.error(response.message || "获取数据失败")
    }
  } catch (error) {
    console.error("获取列表数据失败:", error)
    ElMessage.error("获取数据失败")
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  getList()
})

// 获取仓库类型标签类型
function getTypeTagType(type: string): "primary" | "success" | "warning" | "info" | "danger" {
  const typeMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    1: "success",
    2: "warning",
    3: "primary",
    4: "info"
  }
  return typeMap[type] || "primary"
}

// 获取仓库类型文本
function getTypeText(type: string) {
  const textMap: Record<string, string> = {
    1: "成品库房",
    2: "备品备件库房",
    3: "原材料库房",
    4: "其他库房"
  }
  return textMap[type] || "未知"
}

// 自动搜索（防抖）
const searchTimer = ref<NodeJS.Timeout | null>(null)

function handleAutoSearch() {
  if (searchTimer.value) {
    clearTimeout(searchTimer.value)
  }
  
  searchTimer.value = setTimeout(() => {
    pagination.currentPage = 1
    getList()
  }, 300) // 300ms 防抖延迟
}

// 监听搜索表单变化
watch(() => searchForm.warehouseName, () => {
  handleAutoSearch()
})

// 新增弹窗
const addDialogVisible = ref(false)

// 详情弹窗
const viewDialogVisible = ref(false)
const currentViewData = ref<any>(null)

// 编辑弹窗
const editDialogVisible = ref(false)
const currentEditData = ref<any>(null)

// 新增库房库位
function handleAdd() {
  addDialogVisible.value = true
}

// 新增确认回调
async function handleAddConfirm(data: any) {
  try {
    // 构建符合API要求的参数
    const saveParams: WarehouseLocationSaveRequest = {
      warehouseName: data.name,
      warehouseType: data.type,
      manageUser: data.manager,
      manageUserName: data.manager, // 这里可能需要根据实际情况调整
      manageUserTel: data.contact,
      address: data.address,
      remarks: data.remark || "",
      warehouseLocationDetailDTOS: data.locations?.map((loc: any) => ({
        warehouseLocationDetailName: `${loc.prefix}${loc.shelfNumber}-${loc.layer}-${loc.position}`,
        warehousePrefix: loc.prefix,
        shelfNum: loc.shelfNumber,
        floors: loc.layer,
        cargoSpaceNum: loc.position
      })) || []
    }

    const response = await saveWarehouseLocationInfo(saveParams)
    if (response.code === 200 || response.code === 0) {
      ElMessage.success("新增成功")
      addDialogVisible.value = false
      await getList()
    } else {
      ElMessage.error(response.message || "新增失败")
    }
  } catch (error) {
    console.error("新增库房库位失败:", error)
    ElMessage.error("新增失败")
  }
}

// 查看
async function handleView(row: WarehouseLocationInfo) {
  try {
    const response = await getWarehouseLocationDetail({ id: row.id })

    if (response.code === 200 || response.code === 0) {
      currentViewData.value = response.result
      viewDialogVisible.value = true
    } else {
      ElMessage.error(response.message || "获取详情失败")
    }
  } catch (error) {
    console.error("获取详情失败:", error)
    ElMessage.error("获取详情失败")
  }
}

// 编辑
async function handleEdit(row: WarehouseLocationInfo) {
  try {
    const response = await getWarehouseLocationDetail({ id: row.id })

    if (response.code === 200 || response.code === 0) {
      currentEditData.value = response.result
      editDialogVisible.value = true
    } else {
      ElMessage.error(response.message || "获取详情失败")
    }
  } catch (error) {
    console.error("获取详情失败:", error)
    ElMessage.error("获取详情失败")
  }
}

// 编辑确认
async function handleEditConfirm(data: any) {
  try {
    // 构建符合API要求的参数
    const updateParams: UpdateWarehouseLocationParams = {
      id: currentEditData.value?.id || "",
      warehouseName: data.warehouseName,
      warehouseType: data.warehouseType,
      manageUser: data.manageUserName,
      manageUserName: data.manageUserName,
      manageUserTel: data.manageUserTel,
      address: data.address,
      remarks: data.remarks || "",
      warehouseLocationDetailDTOS: data.warehouseLocationDetailDTOS || [],
      warehouseNum: data.warehouseNum || ""
    }

    const response = await updateWarehouseLocation(updateParams)
    if (response.code === 200) {
      ElMessage.success("更新成功")
      editDialogVisible.value = false
      await getList()
    } else {
      ElMessage.error(response.message || "更新失败")
    }
  } catch (error) {
    console.error("更新库房库位失败:", error)
    ElMessage.error("更新失败")
  }
}

// 删除
async function handleDelete(row: WarehouseLocationInfo) {
  ElMessageBox.confirm("确定要删除这个库房库位吗？", "删除确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    try {
      const response = await deleteWarehouseLocation({ ids: [row.id] })

      if (response.code === 200 || response.code === 0) {
        ElMessage.success("删除成功")
        // 刷新列表数据
        getList()
      } else {
        ElMessage.error(response.message || "删除失败")
      }
    } catch (error) {
      console.error("删除失败:", error)
      ElMessage.error("删除失败")
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 分页大小改变
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
  getList()
}

// 当前页改变
function handleCurrentChange(page: number) {
  pagination.currentPage = page
  getList()
}

// 初始化
onMounted(() => {
  // TODO: 加载数据
})
</script>

<template>
  <div class="warehouse-location-page">
    <div class="warehouse-location-container">
      <el-card class="page-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">库房库位管理</span>
            <div class="header-actions">
              <el-button type="primary" @click="handleAdd">
                新增库房库位
              </el-button>
            </div>
          </div>
        </template>

        <!-- 搜索区域 -->
        <div class="search-section">
          <el-form :model="searchForm" inline>
            <el-form-item label="仓库名称">
              <el-input 
                v-model="searchForm.warehouseName" 
                placeholder="请输入仓库名称" 
                clearable 
              />
            </el-form-item>
            <el-form-item label="仓库编号">
              <el-input 
                v-model="searchForm.warehouseNum" 
                placeholder="请输入仓库编号" 
                clearable 
              />
            </el-form-item>
          </el-form>
        </div>

        <!-- 表格区域 -->
        <el-table :data="tableData" style="width: 100%" v-loading="loading">
          <el-table-column prop="warehouseName" label="库房名称" width="150" />
          <el-table-column prop="warehouseNum" label="库房编号" />
          <el-table-column prop="warehouseType" label="仓库类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.warehouseType)">
                {{ getTypeText(row.warehouseType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="manageUserName" label="管理人员" width="120" />
          <el-table-column prop="manageUserTel" label="联系电话" width="130" />
          <el-table-column prop="address" label="库房地址" show-overflow-tooltip />
          <el-table-column prop="warehouseLocationTotal" label="库位总数" width="100" />
          <el-table-column prop="remarks" label="备注" show-overflow-tooltip />
          <el-table-column prop="crtName" label="创建人" width="100" />
          <el-table-column prop="crtTime" label="创建时间" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleView(row)">
                详情
              </el-button>
              <el-button type="warning" size="small" @click="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleDelete(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-section">
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增库房库位弹窗 -->
    <AddWarehouseLocationDialog v-model="addDialogVisible" @confirm="handleAddConfirm" />

    <!-- 编辑弹窗 -->
    <EditWarehouseLocationDialog v-model="editDialogVisible" :data="currentEditData" @confirm="handleEditConfirm" />

    <!-- 详情弹窗 -->
    <ViewWarehouseLocationDialog v-model="viewDialogVisible" :data="currentViewData" />
  </div>
</template>

<style scoped lang="scss">
.warehouse-location-container {
  padding: 20px;
}

.page-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .card-title {
      font-size: 18px;
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
}

.search-section {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
