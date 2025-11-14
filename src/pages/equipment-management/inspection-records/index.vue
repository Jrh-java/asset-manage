<script setup lang="ts">
import { Download, Refresh, Search } from "@element-plus/icons-vue"
import DetailDialog from "./components/DetailDialog.vue"

// 搜索表单
const searchForm = ref({
  keyword: "",
  inspectionResult: "",
  inspectionDateRange: [] as string[]
})

// 表格数据
const tableData = ref([
  {
    id: "1",
    purchaseOrderNo: "1002301",
    purchaseName: "设备采购001",
    purchaseDate: "2024-01-11",
    purchaser: "张明",
    equipmentName: "设备一",
    supplier: "供应商一",
    manufacturer: "中百厂商",
    amount: 65000.00,
    taxRate: 13,
    inspector: "傅彦清",
    inspectionTime: "2025-08-02 11:16",
    inspectionResult: "通过",
    inspectionNote: ""
  },
  {
    id: "2",
    purchaseOrderNo: "1002302",
    purchaseName: "设备采购001",
    purchaseDate: "2024-01-11",
    purchaser: "张明",
    equipmentName: "设备一",
    supplier: "供应商一",
    manufacturer: "中百厂商",
    amount: 65000.00,
    taxRate: 13,
    inspector: "王五",
    inspectionTime: "2025-08-19 09:52",
    inspectionResult: "通过",
    inspectionNote: ""
  },
  {
    id: "3",
    purchaseOrderNo: "1002303",
    purchaseName: "设备采购001",
    purchaseDate: "2024-01-11",
    purchaser: "张明",
    equipmentName: "设备一",
    supplier: "供应商一",
    manufacturer: "中百厂商",
    amount: 65000.00,
    taxRate: 13,
    inspector: "王东雄",
    inspectionTime: "2025-11-25 14:26",
    inspectionResult: "通过",
    inspectionNote: ""
  },
  {
    id: "4",
    purchaseOrderNo: "1002304",
    purchaseName: "设备采购001",
    purchaseDate: "2024-01-11",
    purchaser: "张明",
    equipmentName: "设备一",
    supplier: "供应商一",
    manufacturer: "中百厂商",
    amount: 65000.00,
    taxRate: 13,
    inspector: "张三",
    inspectionTime: "2025-08-01 07:53",
    inspectionResult: "通过",
    inspectionNote: ""
  },
  {
    id: "5",
    purchaseOrderNo: "1002305",
    purchaseName: "设备采购001",
    purchaseDate: "2024-01-11",
    purchaser: "张明",
    equipmentName: "设备一",
    supplier: "供应商一",
    manufacturer: "中百厂商",
    amount: 65000.00,
    taxRate: 13,
    inspector: "王雷",
    inspectionTime: "2025-07-28 09:40",
    inspectionResult: "拒绝",
    inspectionNote: "有瑕疵"
  }
])

// 分页信息
const pagination = ref({
  currentPage: 1,
  pageSize: 20,
  total: 5
})

// 加载状态
const loading = ref(false)

// 详情弹窗
const detailDialogVisible = ref(false)
const currentRecord = ref(null)

// 格式化金额
function formatAmount(amount: number): string {
  return amount.toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 搜索
function handleSearch(): void {
  loading.value = true
  // TODO: 实现搜索逻辑
  setTimeout(() => {
    loading.value = false
  }, 500)
}

// 重置
function handleReset(): void {
  searchForm.value = {
    keyword: "",
    inspectionResult: "",
    inspectionDateRange: []
  }
  handleSearch()
}

// 导出
function handleExport(): void {
  ElMessage.success("导出功能开发中...")
}

// 查看详情
function handleViewDetail(row: any): void {
  currentRecord.value = row
  detailDialogVisible.value = true
}

// 分页大小改变
function handleSizeChange(size: number): void {
  pagination.value.pageSize = size
  handleSearch()
}

// 当前页改变
function handleCurrentChange(page: number): void {
  pagination.value.currentPage = page
  handleSearch()
}

// 初始化数据
onMounted(() => {
  handleSearch()
})
</script>

<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">设备到货质检记录</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item label="关键词">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入采购单号/采购名称/设备名称"
              clearable
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item label="质检结果">
            <el-select
              v-model="searchForm.inspectionResult"
              placeholder="请选择质检结果"
              clearable
              style="width: 150px"
            >
              <el-option label="质检通过" value="质检通过" />
              <el-option label="质检不通过" value="质检不通过" />
            </el-select>
          </el-form-item>
          <el-form-item label="质检时间">
            <el-date-picker
              v-model="searchForm.inspectionDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 240px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          v-loading="loading"
          :data="tableData"
          border
          stripe
          style="width: 100%"
        >
          <el-table-column prop="purchaseOrderNo" label="采购单号" width="120" />
          <el-table-column prop="purchaseName" label="采购名称" width="150" />
          <el-table-column prop="purchaseDate" label="采购日期" width="110" />
          <el-table-column prop="purchaser" label="采购人员" width="100" />
          <el-table-column prop="equipmentName" label="采购设备" width="120" />
          <el-table-column prop="supplier" label="供应商" width="120" />
          <el-table-column prop="manufacturer" label="设备厂商" width="120" />
          <el-table-column prop="amount" label="不含税金额(元)" width="130" align="right">
            <template #default="{ row }">
              {{ formatAmount(row.amount) }}
            </template>
          </el-table-column>
          <el-table-column prop="taxRate" label="税率" width="80" align="center">
            <template #default="{ row }">
              {{ row.taxRate }}%
            </template>
          </el-table-column>
          <el-table-column prop="inspector" label="质检人" width="100" />
          <el-table-column prop="inspectionTime" label="质检时间" width="150" />
          <el-table-column prop="inspectionResult" label="质检结果" width="100" align="center">
            <template #default="{ row }">
              <el-tag
                :type="row.inspectionResult === '通过' ? 'success' : 'danger'"
                size="small"
              >
                {{ row.inspectionResult }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="inspectionNote" label="质检说明" width="150" show-overflow-tooltip />
          <el-table-column label="操作" width="80" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                size="small"
                @click="handleViewDetail(row)"
              >
                详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页区域 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <DetailDialog
      v-model="detailDialogVisible"
      :record-data="currentRecord"
    />
  </div>
</template>

<style scoped lang="scss">
.page-container {
  padding: 20px;
}

.page-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .card-title {
    font-size: 18px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }
}

.search-section {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.table-section {
  margin-bottom: 20px;
}

.pagination-section {
  display: flex;
  justify-content: flex-end;
}
</style>
