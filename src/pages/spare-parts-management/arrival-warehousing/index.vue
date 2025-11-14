<script setup lang="ts">
import { Search } from "@element-plus/icons-vue"
import type { PurchaseRequestData, StoreDetailData } from "../purchase-request/apis"
import { getPurchaseRequestPage, getStoreDetail } from "../purchase-request/apis"
import ReceiveDialog from "./components/ReceiveDialog.vue"

// 搜索表单
const searchForm = ref({
  keyword: "",
  storeStatus: ""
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

// 入库弹窗相关
const receiveDialogVisible = ref(false)
const currentReceiveData = ref<StoreDetailData>({
  id: "",
  purchaseName: "",
  purchaseNo: "",
  purchaseDeptName: "",
  purchaseUserName: "",
  purchaseDate: "",
  eamPurchaseSparePartsRelationStoreRecordVOS: []
})
const receivePartsData = ref<any[]>([])
const receiveLoading = ref(false)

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
      key: searchForm.value.keyword || undefined,
      storeStatus: searchForm.value.storeStatus || undefined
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

// 重置
function handleReset() {
  searchForm.value.keyword = ""
  searchForm.value.storeStatus = ""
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

// 入库
async function handleReceive(row: any) {
  try {
    receiveLoading.value = true
    receiveDialogVisible.value = true

    // 调用详情接口获取入库详情
    const response = await getStoreDetail({ id: row.id })

    if (response.success && response.result) {
      currentReceiveData.value = response.result
      // 将备品备件数据转换为表格显示格式
      receivePartsData.value = response.result.eamPurchaseSparePartsRelationStoreRecordVOS.map((item, index) => ({
        id: index + 1,
        storeRecordId: item.id, // 存储记录ID，用于提交时传递
        sparePartsId: item.sparePartsId,
        name: item.sparePartsName,
        model: item.model,
        brand: item.brand,
        supplier: item.supplierName,
        unit: item.unit,
        purchaseQty: item.purchaseQuantity,
        purchaseQuantity: item.purchaseQuantity, // 保留原始采购数量字段
        notEnteredQuantity: item.notEnteredQuantity,
        currentEnteredQuantity: 0, // 本次入库数量，默认为0
        // 新增仓库库位相关字段
        warehouseLocationId: "",
        warehouseLocationName: "",
        warehouseLocationDetailId: "",
        warehouseLocationDetailName: ""
      }))
    } else {
      ElMessage.error(response.message || "获取入库详情失败")
      receiveDialogVisible.value = false
    }
  } catch (error) {
    console.error("获取入库详情失败:", error)
    ElMessage.error("获取入库详情失败，请稍后重试")
    receiveDialogVisible.value = false
  } finally {
    receiveLoading.value = false
  }
}

// 子组件入库提交回调：刷新列表
function onReceiveSubmitted() {
  loadData()
}






// 初始化
onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="arrival-warehousing-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">到货入库</span>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item label="">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入采购单号/采购名称"
              clearable
              style="width: 300px"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="入库状态">
            <el-select
              v-model="searchForm.storeStatus"
              placeholder="请选择状态"
              clearable
              style="width: 200px"
              @change="handleSearch"
            >
              <el-option label="全部" value="" />
              <el-option label="未入库" value="1" />
              <el-option label="部分入库" value="2" />
              <el-option label="全部入库" value="3" />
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
        <el-table-column prop="totalAmount" label="采购金额(元)">
          <template #default="{ row }">
            ¥{{ row.totalAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="purchaseDeptName" label="采购部门" />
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
            <el-button
              v-if="row.storeStatus !== '3'"
              type="success"
              size="small"
              @click="handleReceive(row)"
            >
              入库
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

    <ReceiveDialog
      v-model="receiveDialogVisible"
      :current-receive-data="currentReceiveData"
      :receive-parts-data="receivePartsData"
      @submitted="onReceiveSubmitted"
    />
  </div>
</template>

<style scoped lang="scss">
.arrival-warehousing-container {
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

// 入库弹窗样式
.approval-info {
  margin-bottom: 20px;

  .info-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;

    .info-item {
      display: flex;
      align-items: center;

      .label {
        color: #666;
        margin-right: 8px;
        white-space: nowrap;
      }

      .value {
        color: #333;
        font-weight: 500;
      }
    }
  }
}

.attachment-section {
  margin-bottom: 20px;

  h4 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
  }

  .attachment-list {
    display: flex;
    gap: 20px;

    .attachment-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: #f5f7fa;
      border-radius: 4px;

      .filename {
        color: #333;
        font-size: 12px;
      }

      .filesize {
        color: #999;
        font-size: 12px;
      }

      .attachment-actions {
        display: flex;
        gap: 8px;
      }
    }
  }
}

.parts-section {
  margin-bottom: 20px;

  h4 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
  }

  .parts-total {
    margin-top: 12px;
    text-align: right;
    font-size: 14px;
  }
}

.remark-section {
  h4 {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
  }
}

// 仓库库位弹窗样式
.warehouse-content {
  display: flex;
  height: 400px;

  .warehouse-left {
    width: 250px;
    border-right: 1px solid #e4e7ed;
    padding-right: 16px;

    .warehouse-search {
      margin-bottom: 16px;
    }

    .warehouse-list {
      .warehouse-item {
        padding: 8px 12px;
        cursor: pointer;
        border-radius: 4px;
        margin-bottom: 4px;

        &:hover {
          background-color: #f5f7fa;
        }

        &.active {
          background-color: #e1f3ff;
          color: #409eff;
        }
      }
    }
  }

  .warehouse-right {
    flex: 1;
    padding-left: 16px;

    .position-search {
      margin-bottom: 16px;
    }

    .warehouse-tip {
      margin-top: 16px;
      padding: 12px;
      background-color: #f0f9ff;
      border-radius: 4px;

      p {
        margin: 0;
        font-size: 12px;
        color: #666;
        line-height: 1.5;
      }
    }
  }
}
</style>