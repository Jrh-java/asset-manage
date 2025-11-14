<template>
  <div class="spare-parts-page">
    <div class="spare-parts-container">
      <el-card class="page-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">备品备件管理</span>
            <div class="header-actions">
              <el-button type="primary" @click="handleAdd">新增备品备件</el-button>
            </div>
          </div>
        </template>
        
        <!-- 搜索区域 -->
        <div class="search-section">
          <el-form :model="searchForm" inline>
            <el-form-item label="名称/编号/品牌">
              <el-input v-model="searchForm.keyword" placeholder="请输入名称/编号/品牌" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 表格区域 -->
        <div class="table-container">
          <el-table :data="tableData" style="width: 100%" v-loading="loading">
            <el-table-column prop="sparePartsName" label="备品备件名称" width="150" />
            <el-table-column prop="sparePartsNo" label="备品备件编号" width="120" />
            <el-table-column prop="model" label="规格型号"/>
            <el-table-column prop="brand" label="品牌" width="120" />
            <el-table-column prop="supplierName" label="供应商" />
            <el-table-column prop="supplierTel" label="供应商联系电话" width="130" />
            <el-table-column prop="safetyStockQuantity" label="安全库存数量" width="150" />
            <el-table-column prop="maxInventoryQuantity" label="最大库存数量" width="150" />
            <el-table-column prop="unit" label="单位" width="100" />
            <el-table-column prop="unitPrice" label="单价 (元)" width="100" />
            <el-table-column prop="remarks" label="备注"  show-overflow-tooltip />
            <el-table-column label="操作"  fixed="right" width="200">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="handleView(row)">详情</el-button>
                <el-button type="warning" size="small" @click="handleEdit(row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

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
    
    <!-- 新增弹窗 -->
    <AddSparePartsDialog 
      v-model="addDialogVisible" 
      @confirm="handleAddConfirm" 
    />
    
    <!-- 查看详情弹窗 -->
    <ViewSparePartsDialog 
      v-model="viewDialogVisible" 
      :data="currentRowData"
    />
    
    <!-- 编辑弹窗 -->
    <EditSparePartsDialog 
      v-model="editDialogVisible" 
      :data="currentRowData"
      @confirm="handleEditConfirm" 
    />
  </div>
</template>

<script setup lang="ts">

import type { SparePartsInfo, SparePartsPageParams } from './apis'
import { getSparePartsPage, saveSparePartsInfo, updateSparePartsInfo } from "./apis"
import AddSparePartsDialog from './components/AddSparePartsDialog.vue'
import EditSparePartsDialog from './components/EditSparePartsDialog.vue'
import ViewSparePartsDialog from './components/ViewSparePartsDialog.vue'

// 搜索表单
const searchForm = reactive({
  keyword: ''
})

// 表格数据
const tableData = ref<SparePartsInfo[]>([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 弹窗状态
const addDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const editDialogVisible = ref(false)

// 当前选中的数据
const currentRowData = ref<SparePartsInfo | null>(null)

// 加载数据
async function loadData() {
  try {
    loading.value = true
    const params: SparePartsPageParams = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.keyword || undefined
    }
    
    const response = await getSparePartsPage(params)
    
    if (response.success) {
      tableData.value = response.result.list
      pagination.total = response.result.totalCount
    } else {
      ElMessage.error(response.message || '获取数据失败')
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
function handleSearch() {
  pagination.currentPage = 1
  loadData()
}

// 重置
function handleReset() {
  searchForm.keyword = ''
  pagination.currentPage = 1
  loadData()
}

// 新增
function handleAdd() {
  addDialogVisible.value = true
}

// 新增确认
async function handleAddConfirm(data: any) {
  try {
    const response = await saveSparePartsInfo(data)
    
    if (response.success) {
      ElMessage.success('新增备品备件成功')
      // 刷新表格数据
      loadData()
    } else {
      ElMessage.error(response.message || '新增失败')
    }
  } catch (error) {
    console.error('新增备品备件失败:', error)
    ElMessage.error('新增失败')
  }
}

// 编辑确认
async function handleEditConfirm(data: any) {
  try {
    await updateSparePartsInfo(data)
    ElMessage.success('更新成功')
    // 刷新表格数据
    loadData()
  } catch (error) {
    console.error('更新失败:', error)
    ElMessage.error('更新失败，请重试')
  }
}

// 查看详情
function handleView(row: SparePartsInfo) {
  console.log('查看详情:', row)
  currentRowData.value = row
  viewDialogVisible.value = true
}

// 编辑
function handleEdit(row: SparePartsInfo) {
  console.log('编辑备品备件:', row)
  currentRowData.value = row
  editDialogVisible.value = true
}

// 删除
function handleDelete(row: SparePartsInfo) {
  ElMessageBox.confirm('确定要删除这个备品备件吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    console.log('删除备品备件:', row)
    ElMessage.success('删除成功')
    // TODO: 实现删除逻辑
    loadData()
  })
}

// 分页大小改变
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadData()
}

// 当前页改变
function handleCurrentChange(page: number) {
  pagination.currentPage = page
  loadData()
}

// 初始化
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.spare-parts-container {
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

.table-container {
  width: 100%;
  overflow-x: auto;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>