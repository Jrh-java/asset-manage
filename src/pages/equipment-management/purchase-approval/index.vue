<script setup lang="ts">
import { Search } from "@element-plus/icons-vue"
import ApprovalDialog from "./components/ApprovalDialog.vue"

// 页面加载状态
const loading = ref(false)

// 弹窗显示状态
const approvalDialogVisible = ref(false)
const currentApprovalData = ref<any>(null)

// 搜索表单
const searchForm = reactive({
  keyword: ""
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref([
  {
    id: 1,
    purchaseNo: "GSL-0018-001",
    purchaseName: "生产线设备采购申请",
    equipmentName: "自动化生产线",
    equipmentType: "生产设备",
    brand: "西门子",
    model: "SIMATIC S7-1500",
    description: "用于提升生产效率的自动化设备",
    department: "生产部",
    applicant: "张三",
    applyTime: "2025-01-15 14:30:00",
    status: "submitted",
    hasAttachment: true,
    attachments: [
      { name: "设备技术参数.pdf", size: "164KB", url: "#" },
      { name: "设备报价单.pdf", size: "128KB", url: "#" }
    ]
  },
  {
    id: 2,
    purchaseNo: "GSL-0018-002",
    purchaseName: "检测设备采购申请",
    equipmentName: "质量检测仪",
    equipmentType: "检测设备",
    brand: "海克斯康",
    model: "GLOBAL S",
    description: "产品质量检测专用设备",
    department: "质检部",
    applicant: "李四",
    applyTime: "2025-01-14 10:15:00",
    status: "submitted",
    hasAttachment: true,
    attachments: [
      { name: "检测设备说明书.pdf", size: "256KB", url: "#" }
    ]
  },
  {
    id: 3,
    purchaseNo: "GSL-0018-003",
    purchaseName: "办公设备采购申请",
    equipmentName: "多功能打印机",
    equipmentType: "办公设备",
    brand: "佳能",
    model: "imageRUNNER C3020",
    description: "办公室日常使用的打印设备",
    department: "行政部",
    applicant: "王五",
    applyTime: "2025-01-13 16:45:00",
    status: "submitted",
    hasAttachment: false,
    attachments: []
  }
])

// 过滤后的表格数据
const filteredTableData = computed(() => {
  if (!searchForm.keyword) {
    return tableData.value
  }
  return tableData.value.filter(item =>
    item.purchaseNo.toLowerCase().includes(searchForm.keyword.toLowerCase())
    || item.purchaseName.toLowerCase().includes(searchForm.keyword.toLowerCase())
    || item.equipmentName.toLowerCase().includes(searchForm.keyword.toLowerCase())
    || item.department.toLowerCase().includes(searchForm.keyword.toLowerCase())
    || item.applicant.toLowerCase().includes(searchForm.keyword.toLowerCase())
  )
})

// 搜索处理
function handleSearch() {
  pagination.currentPage = 1
  // 这里可以添加实际的搜索逻辑
}

// 审批处理
function handleApproval(row: any) {
  currentApprovalData.value = row
  approvalDialogVisible.value = true
}

// 审批确认
function handleApprovalConfirm(data: any) {
  // 这里处理审批逻辑
  console.log("审批结果:", data)
  ElMessage.success(`审批${data.action === "approve" ? "通过" : "拒绝"}成功`)
  // 刷新表格数据
  // loadTableData()
}

// 分页处理
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
  // loadTableData()
}

function handleCurrentChange(page: number) {
  pagination.currentPage = page
  // loadTableData()
}

// 初始化数据
onMounted(() => {
  pagination.total = tableData.value.length
})
</script>

<template>
  <div class="app-container">
    <el-card shadow="never">
      <!-- 搜索区域 -->
      <template #header>
        <div class="card-header">
          <div class="search-section">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入关键词搜索"
              style="width: 300px; margin-right: 10px;"
              :prefix-icon="Search"
              clearable
              @keyup.enter="handleSearch"
            />
            <el-button type="primary" :icon="Search" @click="handleSearch">
              搜索
            </el-button>
          </div>
        </div>
      </template>

      <!-- 数据表格 -->
      <div class="table-container">
        <el-table
          :data="filteredTableData"
          style="width: 100%"
          stripe
          border
          v-loading="loading"
        >
          <el-table-column prop="purchaseNo" label="采购申请单号" width="150" />
          <el-table-column prop="purchaseName" label="采购申请名称" width="180" show-overflow-tooltip />
          <el-table-column prop="equipmentName" label="采购设备" width="150" show-overflow-tooltip />
          <el-table-column prop="equipmentType" label="设备类型" width="120" />
          <el-table-column prop="brand" label="品牌" width="120" />
          <el-table-column prop="model" label="设备型号" />
          <el-table-column prop="description" label="采购说明" width="180" show-overflow-tooltip />
          <el-table-column prop="department" label="申请部门" width="120" />
          <el-table-column prop="applicant" label="申请人" width="100" />
          <el-table-column prop="applyTime" label="申请时间" />
          <el-table-column label="操作(审批)" width="120" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                @click="handleApproval(row)"
              >
                审批
              </el-button>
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

    <!-- 审批弹窗 -->
    <ApprovalDialog
      v-model="approvalDialogVisible"
      :approval-data="currentApprovalData"
      @confirm="handleApprovalConfirm"
    />
  </div>
</template>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;

  .search-section {
    display: flex;
    align-items: center;
    gap: 10px;
  }
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: stretch;

    .search-section {
      justify-content: center;
    }
  }
}
</style>
