<script setup lang="ts">
import type { MoveSparePartsParams, SparePartsInventoryData, SparePartsInventoryPageParams } from "@/http/api/spare-parts"
import { getSparePartsInventoryPage, getStoreLocationRecordsList, moveSpareParts } from "@/http/api/spare-parts"
import DetailDialog from "./components/DetailDialog.vue"
import OutboundDialog from "./components/OutboundDialog.vue"
import PurchaseRequestDialog from "./components/PurchaseRequestDialog.vue"
import TransferDialog from "./components/TransferDialog.vue"

// 搜索表单
const searchForm = reactive({
  searchText: ""
})

// 表格数据
const tableData = ref<SparePartsInventoryData[]>([])

// 多选相关
const selectedRows = ref<any[]>([])

// 采购申请弹窗
const purchaseDialogVisible = ref(false)

// 详情弹窗
const detailDialogVisible = ref(false)
const currentSparePartsId = ref("")

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 3
})

// 加载状态
const loading = ref(false)

// 弹窗状态
const transferDialogVisible = ref(false)
const outboundDialogVisible = ref(false)

// 当前操作的备件信息 - 用于移库和出库
const currentTransferPartInfo = ref<SparePartsInventoryData | null>(null)

// 计算属性：为选中的备件添加采购信息
const selectedRowsWithPurchaseInfo = computed(() => {
  return selectedRows.value.map(item => ({
    ...item,
    purchaseQuantity: 1,
    purchasePrice: 0
  }))
})

// 获取库存样式类
function getStockClass(row: any) {
  if (row.currentEnteredQuantity === 0) {
    return "stock-out"
  } else if (row.isWarn === '是') {
    return "stock-low"
  }
  return "stock-normal"
}

// 多选变化处理
function handleSelectionChange(selection: any[]) {
  selectedRows.value = selection
}

// 采购申请
function handlePurchaseRequest() {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请先选择要采购的备件")
    return
  }
  purchaseDialogVisible.value = true
}

// 处理采购申请提交
function handlePurchaseSubmit(data: any) {
  if (data.type) {
    // 处理组件内部的更新操作
    if (data.type === "updateQuantity" || data.type === "updatePrice" || data.type === "removePart") {
      selectedRows.value = data.parts
    }
  } else {
    // 处理最终提交
    console.log("采购申请数据:", data)
    ElMessage.success("采购申请提交成功")
    purchaseDialogVisible.value = false
    // 清空选择
    selectedRows.value = []
  }
}

// 表格数据
// 加载数据
async function loadTableData() {
  loading.value = true
  try {
    const params: SparePartsInventoryPageParams = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.searchText || undefined
    }
    
    const response = await getSparePartsInventoryPage(params)
    
    if (response.code === 200 && response.result) {
      tableData.value = response.result.records || []
      pagination.total = response.result.total || 0
      pagination.currentPage = response.result.current || 1
      pagination.pageSize = response.result.size || 10
    } else {
      ElMessage.error(response.message || "加载数据失败")
    }
  } catch (error) {
    console.error("加载实时库存数据失败:", error)
    ElMessage.error("加载数据失败")
  } finally {
    loading.value = false
  }
}

// 查看详情
function handleViewDetail(row: any) {
  currentSparePartsId.value = row.id.toString()
  detailDialogVisible.value = true
}

// 移库
function handleTransfer(row: SparePartsInventoryData) {
  currentTransferPartInfo.value = row
  transferDialogVisible.value = true
}

// 出库
function handleOutbound(row: SparePartsInventoryData) {
  currentTransferPartInfo.value = row
  outboundDialogVisible.value = true
}

// 处理移库提交
async function handleTransferSubmit(data: any) {
  if (!currentTransferPartInfo.value) return

  const storeLocationRecords = await getStoreLocationRecordsList({ storeRecordId: currentTransferPartInfo.value.id.toString() });
  const purchaseQuantity = storeLocationRecords.result?.[0]?.purchaseQuantity || 0;

  const params: MoveSparePartsParams = {
    ...data,
    storeRecordId: currentTransferPartInfo.value.storeRecordId || currentTransferPartInfo.value.id.toString(),
    purchaseQuantity,
    currentEnteredQuantity: currentTransferPartInfo.value.currentEnteredQuantity,
    purchaseApplicationId: currentTransferPartInfo.value.purchaseApplicationId || "",
    sparePartsId: currentTransferPartInfo.value.id.toString()
  }

  try {
    await moveSpareParts(params)
    ElMessage.success("移库成功")
    loadTableData()
  } catch (error) {
    console.error("移库失败:", error)
  }
}

// 处理出库提交
function handleOutboundSubmit(data: any) {
  console.log("出库数据:", data)
  ElMessage.success("出库操作成功")
  // TODO: 调用出库API
}

// 搜索
function handleSearch() {
  pagination.currentPage = 1
  loadTableData()
}

// 重置
function handleReset() {
  searchForm.searchText = ""
  pagination.currentPage = 1
  loadTableData()
}

// 分页大小改变
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
  loadTableData()
}

// 当前页改变
function handleCurrentChange(page: number) {
  pagination.currentPage = page
  loadTableData()
}

// 初始化
onMounted(() => {
  loadTableData()
})
</script>

<template>
  <div class="real-time-inventory-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">实时库存</span>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item>
            <el-input
              v-model="searchForm.searchText"
              placeholder="请输入备品备件编号或品牌"
              clearable
              style="width: 300px;"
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

      <!-- 采购申请按钮 -->
      <div class="action-section">
        <el-button
          type="primary"
          :disabled="selectedRows.length === 0"
          @click="handlePurchaseRequest"
        >
          采购申请 ({{ selectedRows.length }})
        </el-button>
      </div>

      <!-- 表格区域 -->
      <el-table
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="sparePartsName" label="备品备件名称" width="200" />
        <el-table-column prop="sparePartsNo" label="备品备件编号" />
        <el-table-column prop="model" label="规格型号" width="150" />
        <el-table-column prop="brand" label="品牌" width="120" />
        <el-table-column prop="supplierName" label="供应商" width="150" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="currentEnteredQuantity" label="实时库存">
          <template #default="{ row }">
            <span :class="getStockClass(row)">{{ row.currentEnteredQuantity }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="isExpired" label="是否过期" width="130">
          <template #default="{ row }">
            <el-tag :type="row.isExpired === '是' ? 'danger' : 'success'">
              {{ row.isExpired }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isWarn" label="是否预警" width="130">
          <template #default="{ row }">
            <el-tag :type="row.isWarn === '是' ? 'warning' : 'success'">
              {{ row.isWarn }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="success" size="small" @click="handleTransfer(row)">
              移库
            </el-button>
            <el-button type="warning" size="small" @click="handleOutbound(row)">
              出库
            </el-button>
            <el-button type="primary" size="small" @click="handleViewDetail(row)">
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

    <!-- 采购申请弹窗 -->
    <PurchaseRequestDialog
      v-model="purchaseDialogVisible"
      :selected-parts="selectedRowsWithPurchaseInfo"
      @submit="handlePurchaseSubmit"
    />

    <!-- 详情弹窗 -->
    <DetailDialog
      v-model:visible="detailDialogVisible"
      :spare-parts-id="currentSparePartsId"
    />

    <!-- 移库弹窗 -->
    <TransferDialog
      v-model:visible="transferDialogVisible"
      :part-info="{
        partName: currentTransferPartInfo?.sparePartsName || '',
        partCode: currentTransferPartInfo?.sparePartsNo || '',
        purchaseName: currentTransferPartInfo?.purchaseName || '',
        purchaseOrderNumber: currentTransferPartInfo?.purchaseNo || '',
        realTimeStock: currentTransferPartInfo?.currentEnteredQuantity || 0,
        storeRecordId: currentTransferPartInfo?.storeRecordId || currentTransferPartInfo?.id.toString() || '',
        purchaseApplicationId: currentTransferPartInfo?.purchaseApplicationId || '',
        sparePartsId: currentTransferPartInfo?.id.toString() || '',
        currentEnteredQuantity: currentTransferPartInfo?.currentEnteredQuantity || 0
      }"
      @submit="handleTransferSubmit"
    />

    <!-- 出库弹窗 -->
    <OutboundDialog
      v-model:visible="outboundDialogVisible"
      :part-info="{
        partName: currentTransferPartInfo?.sparePartsName || '',
        partCode: currentTransferPartInfo?.sparePartsNo || '',
        purchaseName: currentTransferPartInfo?.purchaseName || '',
        purchaseOrderNumber: currentTransferPartInfo?.purchaseNo || '',
        realTimeStock: currentTransferPartInfo?.currentEnteredQuantity || 0,
        storeRecordId: currentTransferPartInfo?.storeRecordId || currentTransferPartInfo?.id.toString() || '',
        purchaseApplicationId: currentTransferPartInfo?.purchaseApplicationId || '',
        sparePartsId: currentTransferPartInfo?.id.toString() || '',
        currentEnteredTotalQuantity: currentTransferPartInfo?.currentEnteredQuantity || 0
      }"
      @submit="handleOutboundSubmit"
    />
  </div>
</template>

<style scoped lang="scss">
.real-time-inventory-container {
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

.action-section {
  margin-bottom: 20px;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
}

.stock-normal {
  color: #67c23a;
  font-weight: bold;
}

.stock-low {
  color: #e6a23c;
  font-weight: bold;
}

.stock-out {
  color: #f56c6c;
  font-weight: bold;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
