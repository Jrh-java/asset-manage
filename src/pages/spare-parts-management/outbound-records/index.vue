<script setup lang="ts">
import type { OutboundRecordTableData } from "./apis/types"
import { getOutboundRecordPage } from "@/http/api/spare-parts"
import { transformOutboundRecordData } from "./apis/types"

interface SearchForm {
  keyword: string
}

// 搜索表单
const searchForm = reactive<SearchForm>({
  keyword: ""
})

// 表格数据
const tableData = ref<OutboundRecordTableData[]>([])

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
  try {
    loading.value = true
    const response = await getOutboundRecordPage({
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.keyword || undefined
    })

    if (response.code === 200 && response.result) {
      const { records, total } = response.result
      tableData.value = (records || []).map(transformOutboundRecordData)
      pagination.total = total || 0
    } else {
      ElMessage.error(response.message || "获取出库记录失败")
    }
  } catch (error) {
    console.error("获取出库记录失败:", error)
    ElMessage.error("获取出库记录失败")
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
  searchForm.keyword = ""
  pagination.currentPage = 1
  loadData()
}

// 导出记录
function handleExport() {
  console.log("导出出库记录")
  ElMessage.success("导出成功")
  // TODO: 实现导出逻辑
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

<template>
  <div class="outbound-records-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">出库记录</span>
          <el-button type="primary" @click="handleExport">
            导出记录
          </el-button>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item>
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入备品备件名称、编号、供应商、领用人等关键字进行搜索"
              clearable
              style="width: 400px;"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              搜索
            </el-button>
            <el-button @click="handleReset">
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域 -->
      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="partName" label="备品备件名称" width="200" />
        <el-table-column prop="partCode" label="备品备件编号" width="150" />
        <el-table-column prop="specification" label="规格型号" width="150" />
        <el-table-column prop="supplier" label="供应商" width="150" />
        <el-table-column prop="purchaseOrderNo" label="采购单号" width="150" />
        <el-table-column prop="purchaseName" label="采购名称" width="150" />
        <el-table-column prop="purchaseDepartment" label="采购部门" width="120" />
        <el-table-column prop="outboundWarehouse" label="出库仓库" width="120" />
        <el-table-column prop="outboundLocation" label="出库库位" width="100" />
        <el-table-column prop="outboundQuantity" label="出库数量" width="100" />
        <el-table-column prop="outboundEquipment" label="出库设备" width="150" />
        <el-table-column prop="outboundPart" label="出库部位" width="120" />
        <el-table-column prop="recipient" label="领用人" width="100" />
        <el-table-column prop="requisitionTime" label="领用时间" width="120" />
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

<style scoped lang="scss">
.outbound-records-container {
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
