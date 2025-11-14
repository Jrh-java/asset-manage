<template>
  <div class="transfer-records-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">移库记录</span>
          <el-button type="primary" @click="handleExport">导出记录</el-button>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item>
            <el-input v-model="searchForm.keyword" placeholder="请输入关键词搜索" clearable style="width: 300px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域 -->
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="sparePartsName" label="备品备件名称" width="200" />
        <el-table-column prop="sparePartsNo" label="备品备件编号" width="150" />
        <el-table-column prop="model" label="规格型号" width="150" />
        <el-table-column prop="brand" label="品牌" width="120" />
        <el-table-column prop="supplierName" label="供应商" width="150" />
        <el-table-column prop="purchaseNo" label="采购单号" width="150" />
        <el-table-column prop="purchaseName" label="采购名称" width="150" />
        <el-table-column prop="moveQuantity" label="移库数量" width="100" />
        <el-table-column prop="warehouseLocationName" label="原库房" width="120" />
        <el-table-column prop="warehouseLocationDetailName" label="原库位" width="100" />
        <el-table-column prop="targetWarehouseLocationName" label="目标库房" width="120" />
        <el-table-column prop="targetWarehouseLocationDetailName" label="目标库位" width="100" />
        <el-table-column prop="crtName" label="操作人" width="100" />
        <el-table-column prop="crtTime" label="操作时间" width="150" />
        <el-table-column prop="description" label="备注" width="150" show-overflow-tooltip />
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
</template>

<script setup lang="ts">
import type { MoveRecordData, MoveRecordPageParams } from "@/http/api/spare-parts"
import { getMoveRecordPage } from "@/http/api/spare-parts"

interface SearchForm {
  keyword: string
}

// 搜索表单
const searchForm = reactive<SearchForm>({
  keyword: ''
})

// 表格数据
const tableData = ref<MoveRecordData[]>([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 加载数据
async function loadData() {
  loading.value = true
  try {
    const params: MoveRecordPageParams = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.keyword || undefined
    }
    const response = await getMoveRecordPage(params)
    if (response.code === 200) {
      tableData.value = response.result.records
      pagination.total = response.result.total
    } else {
      ElMessage.error(response.message || '获取数据失败')
    }
  } catch (error) {
    console.error('加载移库记录失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
function handleSearch() {
  pagination.currentPage = 1
  loadData()
}

// 重置搜索
function handleReset() {
  searchForm.keyword = ''
  pagination.currentPage = 1
  loadData()
}

// 导出记录
function handleExport() {
  console.log('导出移库记录')
  ElMessage.success('导出成功')
  // TODO: 实现导出逻辑
}

// 分页大小改变
function handleSizeChange(size: number) {
  pagination.pageSize = size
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
.transfer-records-container {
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