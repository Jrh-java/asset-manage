<script setup lang="ts">
import AddPurchaseRequestDialog from "./components/AddPurchaseRequestDialog.vue"

// 搜索表单
const searchForm = reactive({
  keyword: ""
})

// 表格数据
const tableData = ref([
  {
    id: 1,
    purchaseOrderNo: "PO202501001",
    purchaseName: "生产线设备采购",
    purchaseDate: "2025-01-15",
    purchaser: "张三",
    equipment: "自动化生产线",
    supplier: "设备供应商A",
    manufacturer: "制造商A",
    amountExcludingTax: 500000,
    taxRate: 13,
    creator: "李四",
    createTime: "2025-01-10 09:30:00"
  },
  {
    id: 2,
    purchaseOrderNo: "PO202501002",
    purchaseName: "检测设备采购",
    purchaseDate: "2025-01-20",
    purchaser: "王五",
    equipment: "质量检测仪",
    supplier: "设备供应商B",
    manufacturer: "制造商B",
    amountExcludingTax: 120000,
    taxRate: 13,
    creator: "赵六",
    createTime: "2025-01-12 14:20:00"
  },
  {
    id: 3,
    purchaseOrderNo: "PO202501003",
    purchaseName: "办公设备采购",
    purchaseDate: "2025-01-25",
    purchaser: "陈七",
    equipment: "办公电脑",
    supplier: "设备供应商C",
    manufacturer: "制造商C",
    amountExcludingTax: 80000,
    taxRate: 13,
    creator: "孙八",
    createTime: "2025-01-14 16:45:00"
  }
])

// 原始数据备份（用于搜索过滤）
const originalTableData = ref([...tableData.value])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 3
})

// 加载状态
const loading = ref(false)
const selectedRows = ref<any[]>([])

// 表格选择变化
function handleSelectionChange(selection: any[]) {
  selectedRows.value = selection
}

// 新增弹窗状态
const addDialogVisible = ref(false)

// 当前编辑数据
const currentEditData = ref<any>(null)

// 弹窗取消处理
function handleDialogCancel() {
  addDialogVisible.value = false
  currentEditData.value = null
}

// 格式化金额
function formatAmount(amount: number) {
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// 搜索
function handleSearch() {
  loading.value = true

  setTimeout(() => {
    if (searchForm.keyword.trim()) {
      const keyword = searchForm.keyword.toLowerCase()
      tableData.value = originalTableData.value.filter(item =>
        item.purchaseOrderNo.toLowerCase().includes(keyword)
        || item.purchaseName.toLowerCase().includes(keyword)
        || item.purchaser.toLowerCase().includes(keyword)
        || item.equipment.toLowerCase().includes(keyword)
        || item.supplier.toLowerCase().includes(keyword)
        || item.manufacturer.toLowerCase().includes(keyword)
      )
    } else {
      tableData.value = [...originalTableData.value]
    }

    pagination.total = tableData.value.length
    pagination.currentPage = 1
    loading.value = false
  }, 300)
}

// 重置
function handleReset() {
  searchForm.keyword = ""
  handleSearch()
}

// 新增
function handleAdd() {
  currentEditData.value = null
  addDialogVisible.value = true
}

// 编辑
function handleEdit(row: any) {
  currentEditData.value = { ...row }
  addDialogVisible.value = true
}

// 删除
function handleDelete(row: any) {
  ElMessageBox.confirm(
    `确定要删除采购申请"${row.purchaseName}"吗？`,
    "删除确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    // 从原始数据中删除
    const originalIndex = originalTableData.value.findIndex(item => item.id === row.id)
    if (originalIndex > -1) {
      originalTableData.value.splice(originalIndex, 1)
    }

    // 从当前显示数据中删除
    const currentIndex = tableData.value.findIndex(item => item.id === row.id)
    if (currentIndex > -1) {
      tableData.value.splice(currentIndex, 1)
    }

    pagination.total = tableData.value.length
    ElMessage.success("删除成功")
  }).catch(() => {
    ElMessage.info("已取消删除")
  })
}

// 新增/编辑确认
function handleAddConfirm(data: any) {
  if (currentEditData.value) {
    // 编辑模式
    const originalIndex = originalTableData.value.findIndex(item => item.id === currentEditData.value.id)
    const currentIndex = tableData.value.findIndex(item => item.id === currentEditData.value.id)

    const updatedItem = {
      ...currentEditData.value,
      ...data
    }

    if (originalIndex > -1) {
      originalTableData.value[originalIndex] = updatedItem
    }
    if (currentIndex > -1) {
      tableData.value[currentIndex] = updatedItem
    }

    ElMessage.success("编辑成功")
  } else {
    // 新增模式
    const newId = Math.max(...originalTableData.value.map(item => item.id), 0) + 1
    const newItem = {
      id: newId,
      ...data,
      creator: "当前用户",
      createTime: new Date().toLocaleString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      })
    }

    originalTableData.value.unshift(newItem)

    // 如果当前没有搜索条件，直接添加到显示数据
    if (!searchForm.keyword.trim()) {
      tableData.value.unshift(newItem)
    } else {
      // 重新执行搜索以确保新数据符合搜索条件时能显示
      handleSearch()
      return // 搜索会重新设置 pagination.total
    }

    pagination.total = tableData.value.length
    ElMessage.success("新增成功")
  }

  addDialogVisible.value = false
  currentEditData.value = null
}

// 分页大小改变
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
}

// 当前页改变
function handleCurrentChange(page: number) {
  pagination.currentPage = page
}
</script>

<template>
  <div class="purchase-request-page">
    <div class="purchase-request-container">
      <el-card class="page-card">
        <template #header>
          <div class="card-header">
            <span class="card-title">设备采购管理</span>
            <div class="header-actions">
              <el-button type="primary" @click="handleAdd">
                新增设备采购
              </el-button>
            </div>
          </div>
        </template>

        <!-- 搜索区域 -->
        <div class="search-section">
          <el-form :model="searchForm" inline>
            <el-form-item label="">
              <el-input
                v-model="searchForm.keyword"
                placeholder="请输入采购单号、采购名称等关键词"
                clearable
                style="width: 300px"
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
        <el-table
          :data="tableData"
          v-loading="loading"
          stripe
          border
          style="width: 100%"
          @selection-change="handleSelectionChange"
        >
          <el-table-column prop="purchaseOrderNo" label="采购单号" width="150" />
          <el-table-column prop="purchaseName" label="采购名称" width="200" />
          <el-table-column prop="purchaseDate" label="采购日期" width="120" />
          <el-table-column prop="purchaser" label="采购人员" width="120" />
          <el-table-column prop="equipment" label="采购设备" width="150" />
          <el-table-column prop="supplier" label="供应商" width="150" />
          <el-table-column prop="manufacturer" label="设备厂商" width="150" />
          <el-table-column prop="amountExcludingTax" label="不含税金额(元)" width="140" align="right">
            <template #default="{ row }">
              <span>{{ formatAmount(row.amountExcludingTax) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="taxRate" label="税率" width="80" align="center">
            <template #default="{ row }">
              <span>{{ row.taxRate }}%</span>
            </template>
          </el-table-column>
          <el-table-column prop="creator" label="创建人" width="100" />
          <el-table-column prop="createTime" label="创建时间" width="160" />
          <el-table-column label="操作" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="handleDelete(row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-container">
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

    <!-- 新增/编辑设备采购弹窗 -->
    <AddPurchaseRequestDialog
      v-model="addDialogVisible"
      :edit-data="currentEditData"
      @confirm="handleAddConfirm"
      @cancel="handleDialogCancel"
    />
  </div>
</template>

<style scoped lang="scss">
.purchase-request-page {
  padding: 20px;
}

.purchase-request-container {
  .page-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .card-title {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
      }

      .header-actions {
        display: flex;
        gap: 12px;
      }
    }

    .search-section {
      margin-bottom: 20px;
      padding: 16px;
      background-color: #f5f7fa;
      border-radius: 4px;
    }

    .pagination-container {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .purchase-request-page {
    padding: 10px;
  }

  .purchase-request-container {
    .page-card {
      .card-header {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;

        .card-title {
          text-align: center;
        }
      }

      .pagination-container {
        justify-content: center;
      }
    }
  }
}
</style>
