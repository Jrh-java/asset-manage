<script setup lang="ts">
import ApprovalDialog from "./components/ApprovalDialog.vue"

// 搜索表单
const searchForm = ref({
  purchaseNo: "",
  purchaseName: "",
  purchaseType: "",
  purchaseDepartment: "",
  purchaser: "",
  reporter: "",
  status: ""
})

// 表格数据
const tableData = ref([
  {
    id: 1,
    purchaseNo: "PR2024001",
    purchaseName: "办公用品采购",
    purchaseType: "office",
    purchaseAmount: 5000,
    purchaseDepartment: "行政部",
    purchaser: "张三",
    purchaseTime: "2024-01-15",
    remark: "日常办公用品补充",
    reporter: "李四",
    reportTime: "2024-01-10",
    status: "pending"
  },
  {
    id: 2,
    purchaseNo: "PR2024002",
    purchaseName: "设备维修配件",
    purchaseType: "equipment",
    purchaseAmount: 12000,
    purchaseDepartment: "技术部",
    purchaser: "王五",
    purchaseTime: "2024-01-16",
    remark: "生产设备维修所需配件",
    reporter: "赵六",
    reportTime: "2024-01-12",
    status: "approved"
  },
  {
    id: 3,
    purchaseNo: "PR2024003",
    purchaseName: "原材料采购",
    purchaseType: "material",
    purchaseAmount: 25000,
    purchaseDepartment: "生产部",
    purchaser: "孙七",
    purchaseTime: "2024-01-18",
    remark: "生产线原材料补充",
    reporter: "周八",
    reportTime: "2024-01-14",
    status: "rejected"
  }
])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 2
})

// 加载状态
const loading = ref(false)

// 审批弹窗相关
const approvalDialogVisible = ref(false)
const currentApprovalData = ref(null)

// 获取采购种类标签类型
function getPurchaseTypeTagType(type: string): "danger" | "warning" | "info" | "success" | "primary" {
  const typeMap: Record<string, "danger" | "warning" | "info" | "success" | "primary"> = {
    office: "primary",
    equipment: "warning",
    material: "success"
  }
  return typeMap[type] || "info"
}

// 获取采购种类文本
function getPurchaseTypeText(type: string) {
  const textMap: Record<string, string> = {
    office: "办公用品",
    equipment: "设备配件",
    material: "原材料"
  }
  return textMap[type] || "其他"
}

// 获取状态类型
function getStatusType(status: string): "danger" | "warning" | "info" | "success" | "primary" {
  const typeMap: Record<string, "danger" | "warning" | "info" | "success" | "primary"> = {
    pending: "warning",
    approved: "success",
    rejected: "danger"
  }
  return typeMap[status] || "info"
}

// 获取状态文本
function getStatusText(status: string) {
  const textMap: Record<string, string> = {
    pending: "待审批",
    approved: "已审批",
    rejected: "已拒绝"
  }
  return textMap[status] || "未知"
}

// 搜索
function handleSearch() {
  console.log("搜索条件:", searchForm)
  // TODO: 实现搜索逻辑
}

// 处理审批结果
function handleApprovalResult(result: any) {
  console.log("审批结果:", result)
  // 这里可以添加后续处理逻辑，比如刷新列表等
}

// 重置搜索表单
function handleReset() {
  searchForm.value = {
    purchaseNo: "",
    purchaseName: "",
    purchaseType: "",
    purchaseDepartment: "",
    purchaser: "",
    reporter: "",
    status: ""
  }
  handleSearch()
}

// 审批
function handleApprove(row: any) {
  currentApprovalData.value = row
  approvalDialogVisible.value = true
}

// 分页大小改变
function handleSizeChange(size: number) {
  pagination.pageSize = size
  // TODO: 重新加载数据
}

// 当前页改变
function handleCurrentChange(page: number) {
  pagination.currentPage = page
  // TODO: 重新加载数据
}

// 初始化
onMounted(() => {
  // TODO: 加载数据
})
</script>

<template>
  <div class="purchase-approval-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">采购审批</span>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" :inline="true" class="search-form">
          <el-form-item label="采购单号">
            <el-input v-model="searchForm.purchaseNo" placeholder="请输入采购单号" clearable />
          </el-form-item>
          <el-form-item label="采购名称">
            <el-input v-model="searchForm.purchaseName" placeholder="请输入采购名称" clearable />
          </el-form-item>
          <el-form-item label="采购种类">
            <el-select v-model="searchForm.purchaseType" placeholder="请选择采购种类" clearable>
              <el-option label="办公用品" value="office" />
              <el-option label="设备配件" value="equipment" />
              <el-option label="原材料" value="material" />
            </el-select>
          </el-form-item>
          <el-form-item label="采购部门">
            <el-input v-model="searchForm.purchaseDepartment" placeholder="请输入采购部门" clearable />
          </el-form-item>
          <el-form-item label="采购人">
            <el-input v-model="searchForm.purchaser" placeholder="请输入采购人" clearable />
          </el-form-item>
          <el-form-item label="提报人">
            <el-input v-model="searchForm.reporter" placeholder="请输入提报人" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
              <el-option label="待审批" value="pending" />
              <el-option label="已通过" value="approved" />
              <el-option label="已拒绝" value="rejected" />
            </el-select>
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
        <el-table-column prop="purchaseNo" label="采购单号" />
        <el-table-column prop="purchaseName" label="采购名称" width="180" show-overflow-tooltip />
        <el-table-column prop="purchaseType" label="采购种类" width="120">
          <template #default="{ row }">
            <el-tag :type="getPurchaseTypeTagType(row.purchaseType)">
              {{ getPurchaseTypeText(row.purchaseType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="purchaseAmount" label="采购金额(元)" width="130">
          <template #default="{ row }">
            ¥{{ row.purchaseAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="purchaseDepartment" label="采购部门" />
        <el-table-column prop="purchaser" label="采购人" width="100" />
        <el-table-column prop="purchaseTime" label="采购时间" width="150" />
        <el-table-column prop="remark" label="备注" show-overflow-tooltip />
        <el-table-column prop="reporter" label="提报人" width="100" />
        <el-table-column prop="reportTime" label="提报时间" width="150" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              @click="handleApprove(row)"
            >
              审批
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

    <!-- 审批弹窗 -->
    <ApprovalDialog
      v-model:visible="approvalDialogVisible"
      :data="currentApprovalData"
      @approve="handleApprovalResult"
      @reject="handleApprovalResult"
    />
  </div>
</template>

<style scoped lang="scss">
.purchase-approval-container {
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
