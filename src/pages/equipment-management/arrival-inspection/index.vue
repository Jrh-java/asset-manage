<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">设备到货质检</span>
          <div class="header-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="请输入采购单号或设备名称"
              style="width: 300px; margin-right: 16px"
              clearable
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>
      </template>

      <div class="table-container">
        <el-table
          :data="tableData"
          class="arrival-inspection-table"
          stripe
          border
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="purchaseOrderNo" label="采购单号" width="120" fixed="left" />
          <el-table-column prop="purchaseName" label="采购名称" width="150" />
          <el-table-column prop="purchaseDate" label="采购日期" width="120" />
          <el-table-column prop="purchaser" label="采购人员" width="100" />
          <el-table-column prop="equipmentName" label="采购设备" width="150" />
          <el-table-column prop="supplier" label="供应商" width="120" />
          <el-table-column prop="manufacturer" label="设备厂商" width="120" />
          <el-table-column prop="amount" label="不含税金额(元)" width="130" align="right">
            <template #default="{ row }">
              <span>{{ formatAmount(row.amount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="creator" label="创建人" width="100" />
          <el-table-column prop="createTime" label="创建时间" width="160" />
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <div class="action-buttons">
                <span class="action-link primary" @click="handleInspection(row)">到货质检</span>
                <span class="action-link success" @click="handleViewDetail(row)">详情</span>
              </div>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 到货质检弹窗 -->
    <InspectionDialog
      v-model="inspectionDialogVisible"
      :purchase-data="selectedPurchaseData"
      @confirm="handleInspectionConfirm"
    />

    <!-- 详情弹窗 -->
    <DetailDialog
      v-model="detailDialogVisible"
      :purchase-data="selectedPurchaseData"
    />
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import DetailDialog from './components/DetailDialog.vue'
import InspectionDialog from './components/InspectionDialog.vue'

interface PurchaseOrderData {
  id: string
  purchaseOrderNo: string
  purchaseName: string
  purchaseDate: string
  purchaser: string
  equipmentName: string
  supplier: string
  manufacturer: string
  amount: number
  creator: string
  createTime: string
  status: '待质检' | '质检中' | '质检通过' | '质检不通过'
}

// 响应式数据
const loading = ref(false)
const searchKeyword = ref('')
const tableData = ref<PurchaseOrderData[]>([])
const inspectionDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const selectedPurchaseData = ref<PurchaseOrderData | null>(null)

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 模拟数据
const mockData: PurchaseOrderData[] = [
  {
    id: '1',
    purchaseOrderNo: '1002301',
    purchaseName: '设备采购001',
    purchaseDate: '2024-01-11',
    purchaser: '张伟',
    equipmentName: '设备一、设备二',
    supplier: '供应商一',
    manufacturer: '设备厂商一',
    amount: 65000,
    creator: '傅彩清',
    createTime: '2025-06-02 11:16',
    status: '待质检'
  },
  {
    id: '2',
    purchaseOrderNo: '1002302',
    purchaseName: '设备采购001',
    purchaseDate: '2024-01-11',
    purchaser: '张伟',
    equipmentName: '设备一',
    supplier: '供应商一',
    manufacturer: '设备厂商一',
    amount: 65000,
    creator: '王五',
    createTime: '2025-08-19 05:52',
    status: '待质检'
  },
  {
    id: '3',
    purchaseOrderNo: '1002303',
    purchaseName: '设备采购001',
    purchaseDate: '2024-01-11',
    purchaser: '张伟',
    equipmentName: '设备一',
    supplier: '供应商一',
    manufacturer: '设备厂商一',
    amount: 65000,
    creator: '王乐康',
    createTime: '2025-11-25 14:26',
    status: '待质检'
  },
  {
    id: '4',
    purchaseOrderNo: '1002304',
    purchaseName: '设备采购001',
    purchaseDate: '2024-01-11',
    purchaser: '张伟',
    equipmentName: '设备一',
    supplier: '供应商一',
    manufacturer: '设备厂商一',
    amount: 66000,
    creator: '张三',
    createTime: '2025-08-31 07:53',
    status: '待质检'
  },
  {
    id: '5',
    purchaseOrderNo: '1002305',
    purchaseName: '设备采购001',
    purchaseDate: '2024-01-11',
    purchaser: '张伟',
    equipmentName: '设备一',
    supplier: '供应商一',
    manufacturer: '设备厂商一',
    amount: 66000,
    creator: '王涛',
    createTime: '2025-07-28 09:40',
    status: '待质检'
  }
]

// 初始化数据
function initData() {
  loading.value = true
  setTimeout(() => {
    tableData.value = mockData
    pagination.total = mockData.length
    loading.value = false
  }, 500)
}

// 搜索处理
function handleSearch() {
  if (!searchKeyword.value.trim()) {
    tableData.value = mockData
    return
  }
  
  const keyword = searchKeyword.value.toLowerCase()
  tableData.value = mockData.filter(item => 
    item.purchaseOrderNo.toLowerCase().includes(keyword) ||
    item.equipmentName.toLowerCase().includes(keyword)
  )
  pagination.total = tableData.value.length
}

// 格式化金额
function formatAmount(amount: number) {
  return amount.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 到货质检处理
function handleInspection(row: PurchaseOrderData) {
  selectedPurchaseData.value = row
  inspectionDialogVisible.value = true
}

// 查看详情处理
function handleViewDetail(row: PurchaseOrderData) {
  selectedPurchaseData.value = row
  detailDialogVisible.value = true
}

// 质检确认处理
function handleInspectionConfirm(_result: any) {
  ElMessage.success('质检结果已保存')
  // 这里可以更新表格数据状态
  initData()
}

// 分页处理
function handleSizeChange(size: number) {
  pagination.pageSize = size
  initData()
}

function handleCurrentChange(page: number) {
  pagination.currentPage = page
  initData()
}

// 页面初始化
onMounted(() => {
  initData()
})
</script>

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
    align-items: center;
  }
}

.table-container {
  .arrival-inspection-table {
    min-width: 1400px;
  }
  
  .action-buttons {
    display: flex;
    gap: 12px;
    flex-wrap: nowrap;
  }
  
  .action-link {
    cursor: pointer;
    font-size: 14px;
    text-decoration: none;
    padding: 4px 8px;
    border-radius: 4px;
    transition: all 0.3s ease;
    white-space: nowrap;
    
    &:hover {
      opacity: 0.8;
    }
    
    &.primary {
      color: #409eff;
      &:hover {
        background-color: #ecf5ff;
      }
    }
    
    &.success {
      color: #67c23a;
      &:hover {
        background-color: #f0f9ff;
      }
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .table-container {
    overflow-x: auto;
    
    .action-buttons {
      flex-direction: column;
      gap: 8px;
    }
  }
  
  .card-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start !important;
  }
  
  .header-actions {
    width: 100%;
    
    .el-input {
      width: 100% !important;
    }
  }
}
</style>