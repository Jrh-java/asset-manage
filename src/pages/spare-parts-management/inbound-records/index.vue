<script setup lang="ts">
import type { InboundRecordTableData } from "./apis/types"
import { getInboundRecordPage } from "@/http/api/spare-parts"
import { transformInboundRecordData } from "./apis/types"

// 搜索表单
const searchForm = reactive({
  keyword: ""
})

// 表格数据
const tableData = ref<InboundRecordTableData[]>([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 获取仓库文本
function getWarehouseText(warehouse: string) {
  const textMap: Record<string, string> = {
    main: "主仓库",
    spare: "备件仓库",
    temp: "临时仓库"
  }
  return textMap[warehouse] || warehouse
}

// 加载数据
async function loadData() {
  loading.value = true
  try {
    const response = await getInboundRecordPage({
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.keyword || undefined
    })

    if (response.code === 200 && response.result) {
      // 转换数据格式
      tableData.value = response.result.records.map(transformInboundRecordData)
      pagination.total = response.result.total
    } else {
      ElMessage.error(response.message || "获取数据失败")
      tableData.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error("加载入库记录失败:", error)
    ElMessage.error("加载数据失败，请稍后重试")
    tableData.value = []
    pagination.total = 0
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
  Object.assign(searchForm, {
    keyword: ""
  })
  pagination.currentPage = 1
  loadData()
}

// 导出记录
function handleExport() {
  console.log("导出入库记录")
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
  <div class="inbound-records-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">入库记录</span>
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
              placeholder="请输入备品备件名称、编号、品牌、供应商等关键字进行搜索"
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
        <el-table-column prop="brand" label="品牌" width="120" />
        <el-table-column prop="supplier" label="供应商" width="150" />
        <el-table-column prop="purchaseOrderNo" label="采购单号" width="150" />
        <el-table-column prop="purchaseName" label="采购名称" width="150" />
        <el-table-column prop="purchaseQuantity" label="采购数量" width="100" />
        <el-table-column prop="purchaseDepartment" label="采购部门" width="120" />
        <el-table-column prop="purchaser" label="采购人" width="100" />
        <el-table-column prop="purchaseDate" label="采购时间" width="120" />
        <el-table-column prop="inboundQuantity" label="入库数量" width="100" />
        <el-table-column prop="warehouse" label="仓库" width="100">
          <template #default="{ row }">
            {{ getWarehouseText(row.warehouse) }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="库位" width="100" />
        <el-table-column prop="inboundOperator" label="入库人" width="100" />
        <el-table-column prop="inboundDate" label="入库时间" width="120" />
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
.inbound-records-container {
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