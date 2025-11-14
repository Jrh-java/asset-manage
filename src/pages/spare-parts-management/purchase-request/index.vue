<script setup lang="ts">
import type { PurchaseRequestData } from "./apis"

import { Plus, Search } from "@element-plus/icons-vue"

import { getPurchaseRequestPage } from "./apis"
import AddPurchaseRequestDialog from "./components/AddPurchaseRequestDialog.vue"
import ViewPurchaseRequestDialog from "./components/ViewPurchaseRequestDialog.vue"

// 弹窗显示状态
const addDialogVisible = ref(false)
const viewDialogVisible = ref(false)

// 当前查看的数据
const currentViewId = ref<string>('')

// 搜索表单
const searchForm = ref({
  keyword: ""
})

// 表格数据
const tableData = ref<PurchaseRequestData[]>([])

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 申请流程状态类型 (1.待审批 2.审批中 3.审批通过 4.撤销 5.驳回)
function getFlowStatusType(status: string) {
  switch (status) {
    case "1":
      return "warning" // 待审批
    case "2":
      return "primary" // 审批中
    case "3":
      return "success" // 审批通过
    case "4":
      return "info" // 撤销
    case "5":
      return "danger" // 驳回
    default:
      return "info"
  }
}

// 申请流程状态文本 (1.待审批 2.审批中 3.审批通过 4.撤销 5.驳回)
function getFlowStatusText(status: string) {
  switch (status) {
    case "1":
      return "待审批"
    case "2":
      return "审批中"
    case "3":
      return "审批通过"
    case "4":
      return "撤销"
    case "5":
      return "驳回"
    default:
      return "未知"
  }
}

// 入库状态类型 (1.未入库 2.部分入库 3.全部入库)
function getStoreStatusType(status: string) {
  switch (status) {
    case "1":
      return "warning" // 未入库
    case "2":
      return "primary" // 部分入库
    case "3":
      return "success" // 全部入库
    default:
      return "info"
  }
}

// 入库状态文本 (1.未入库 2.部分入库 3.全部入库)
function getStoreStatusText(status: string) {
  switch (status) {
    case "1":
      return "未入库"
    case "2":
      return "部分入库"
    case "3":
      return "全部入库"
    default:
      return "未知"
  }
}

// 加载数据
async function loadData() {
  try {
    loading.value = true
    const params = {
      page: pagination.currentPage,
      limit: pagination.pageSize,
      purchaseType: 1,
      key: searchForm.value.keyword || undefined
    }

    const response = await getPurchaseRequestPage(params)

    if (response.success && response.result) {
      tableData.value = response.result.list || []
      pagination.total = response.result.totalCount || 0
    } else {
      ElMessage.error(response.message || "获取数据失败")
      tableData.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error("加载数据失败:", error)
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

// 重置搜索
function handleReset() {
  searchForm.value.keyword = ""
  pagination.currentPage = 1
  loadData()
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

// 新增
function handleAdd() {
  addDialogVisible.value = true
}

// 新增确认
function handleAddConfirm(data: any) {
  console.log("新增采购申请数据:", data)
  ElMessage.success("新增采购申请成功")
  // 重新加载数据
  loadData()
}

// 查看
function handleView(row: PurchaseRequestData) {
  currentViewId.value = row.id
  viewDialogVisible.value = true
}

// 初始化
onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="purchase-request-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">采购申请</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增申请
          </el-button>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item label="关键词搜索">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入采购单号或采购名称"
              clearable
              style="width: 300px"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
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
        <el-table-column prop="purchaseName" label="采购名称" show-overflow-tooltip />
        <el-table-column prop="totalAmount" label="采购金额(元)" width="130">
          <template #default="{ row }">
            ¥{{ row.totalAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="purchaseDeptName" label="采购部门" width="120" />
        <el-table-column prop="purchaseUserName" label="采购人" width="100" />
        <el-table-column prop="purchaseDate" label="采购时间" />
        <el-table-column prop="flowStatus" label="审批状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getFlowStatusType(row.flowStatus)">
              {{ getFlowStatusText(row.flowStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="storeStatus" label="入库状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStoreStatusType(row.storeStatus)">
              {{ getStoreStatusText(row.storeStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remarks" label="备注" show-overflow-tooltip />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleView(row)">
              详情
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

    <!-- 新增采购申请弹窗 -->
    <AddPurchaseRequestDialog
      v-model="addDialogVisible"
      @confirm="handleAddConfirm"
    />

    <!-- 查看采购申请详情弹窗 -->
    <ViewPurchaseRequestDialog
      v-model="viewDialogVisible"
      :id="currentViewId"
    />
  </div>
</template>

<style scoped lang="scss">
.purchase-request-container {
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
