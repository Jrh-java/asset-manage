<script setup lang="ts">
import type { ApiResponse, SparePartsInfo, SparePartsPageParams, SparePartsPageResult } from "@/pages/spare-parts-management/spare-parts/apis"
import { Search } from "@element-plus/icons-vue"
import { getSparePartsPage } from "@/pages/spare-parts-management/spare-parts/apis"

// 使用与 API 一致的数据结构
interface SparePart {
  id: string
  sparePartsName: string
  sparePartsNo: string
  model: string
  brand: string
  supplierName: string
  supplierId: string
  supplierTel: string
  safetyStockQuantity: number | null
  maxInventoryQuantity: number | null
  deliveryTime: number | null
  unit: string
  unitPrice: number | null
  remarks: string
}

interface Props {
  modelValue: boolean
  selectedParts?: SparePart[]
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", parts: SparePart[]): void
}

const props = withDefaults(defineProps<Props>(), {
  selectedParts: () => []
})
const emit = defineEmits<Emits>()

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 搜索表单
const searchForm = ref({
  keyword: ""
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 加载状态
const loading = ref(false)

// 备品备件列表
const sparePartsList = ref<SparePart[]>([])

// 已选择的备品备件ID列表
const selectedIds = ref<string[]>([])

// 已选择的备品备件列表
const selectedPartsList = computed(() => {
  return sparePartsList.value.filter(item => selectedIds.value.includes(item.id))
})

// 表格多选变化处理
function handleSelectionChange(selection: SparePart[]) {
  selectedIds.value = selection.map(item => item.id)
}

// 加载数据
async function loadData() {
  try {
    loading.value = true
    const params: SparePartsPageParams = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.value.keyword || undefined
    }

    const response = await getSparePartsPage(params)

    if (response.success) {
      sparePartsList.value = response.result.list.map(item => ({
        id: item.id,
        sparePartsName: item.sparePartsName,
        sparePartsNo: item.sparePartsNo,
        model: item.model,
        brand: item.brand,
        supplierName: item.supplierName,
        supplierId: item.supplierId,
        supplierTel: item.supplierTel,
        safetyStockQuantity: item.safetyStockQuantity,
        maxInventoryQuantity: item.maxInventoryQuantity,
        deliveryTime: item.deliveryTime,
        unit: item.unit,
        unitPrice: item.unitPrice,
        remarks: item.remarks
      }))
      pagination.total = response.result.totalCount
    } else {
      ElMessage.error(response.message || "获取数据失败")
    }
  } catch (error) {
    console.error("加载数据失败:", error)
    ElMessage.error("获取数据失败")
  } finally {
    loading.value = false
  }
}

// 初始化已选择的备品备件
watch(() => props.selectedParts, (newParts) => {
  if (newParts && newParts.length > 0) {
    selectedIds.value = newParts.map(part => part.id)
  }
}, { immediate: true })

// 监听弹窗显示状态，每次打开时加载数据
watch(() => props.modelValue, (newValue) => {
  if (newValue) {
    loadData()
  }
})

// 检查是否已选择
function isSelected(id: string): boolean {
  return selectedIds.value.includes(id)
}

// 表格行类名
function getRowClassName({ row }: { row: SparePart }) {
  return isSelected(row.id) ? "selected-row" : ""
}

// 表格行点击 - 改为切换选择状态
function handleRowClick(row: SparePart) {
  const checked = !isSelected(row.id)
  if (checked) {
    if (!selectedIds.value.includes(row.id)) {
      selectedIds.value.push(row.id)
    }
  } else {
    const index = selectedIds.value.indexOf(row.id)
    if (index > -1) {
      selectedIds.value.splice(index, 1)
    }
  }
}

// 选择变化处理 - 移除未使用的函数

// 移除已选择的备品备件
function handleRemoveSelected(id: string) {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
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

// 清空选择
function handleClear() {
  selectedIds.value = []
}

// 关闭弹窗
function handleClose() {
  visible.value = false
}

// 确认选择
function handleConfirm() {
  if (selectedPartsList.value.length === 0) {
    ElMessage.warning("请至少选择一个备品备件")
    return
  }

  emit("confirm", selectedPartsList.value)
  visible.value = false
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="选择备品备件"
    width="1200px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="select-spare-parts-container">
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item label="关键词搜索">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入关键词"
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
            <el-button type="success" @click="handleClear">
              清空
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="content-section">
        <!-- 左侧：备品备件列表 -->
        <div class="left-panel">
          <div class="panel-title">
            备品备件列表
          </div>
          <el-table
            :data="sparePartsList"
            v-loading="loading"
            height="320"
            :row-class-name="getRowClassName"
            @row-click="handleRowClick"
            @selection-change="handleSelectionChange"
          >
            <!-- <el-table-column type="selection" width="55" /> -->
            <el-table-column prop="sparePartsName" label="备品备件名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="sparePartsNo" label="备品备件编号" width="100" show-overflow-tooltip />
            <el-table-column prop="model" label="规格型号" width="120" show-overflow-tooltip />
            <el-table-column prop="brand" label="品牌" width="100" show-overflow-tooltip />
            <el-table-column prop="unitPrice" label="单价(元)" width="100" show-overflow-tooltip>
              <template #default="{ row }">
                <span>{{ row.unitPrice ? `¥${row.unitPrice}` : '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="supplierName" label="供应商" width="120" show-overflow-tooltip />
          </el-table>

          <!-- 分页 -->
          <div v-if="pagination.total > 0" class="pagination-section">
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.pageSize"
              :page-sizes="[10, 20, 50]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next"
              small
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>

        <!-- 右侧：已选择的备品备件 -->
        <div class="right-panel">
          <div class="panel-title">
            已选择的备品备件
          </div>
          <el-table
            :data="selectedPartsList"
            height="320"
            :empty-text="selectedPartsList.length === 0 ? '暂未选择备品备件' : ''"
          >
            <el-table-column prop="sparePartsName" label="备品备件名称" min-width="150" show-overflow-tooltip />
            <el-table-column prop="sparePartsNo" label="备品备件编号" width="120" show-overflow-tooltip />
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ row }">
                <el-button
                  type="danger"
                  size="small"
                  text
                  @click="handleRemoveSelected(row.id)"
                >
                  移除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 提示信息 -->
      <div v-if="selectedPartsList.length > 0" class="tip-section">
        <el-alert
          title="选择同一供应商的备品备件形成该采购申请单"
          type="warning"
          :closable="false"
          show-icon
        />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.select-spare-parts-container {
  .search-section {
    margin-bottom: 20px;
    padding: 15px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .content-section {
    display: flex;
    gap: 20px;
    height: 400px;

    .left-panel,
    .right-panel {
      flex: 1;
      border: 1px solid #e4e7ed;
      border-radius: 4px;
      overflow: hidden;

      .panel-title {
        padding: 12px;
        background-color: #f5f7fa;
        border-bottom: 1px solid #e4e7ed;
        font-weight: 600;
        font-size: 14px;
        color: #606266;
        text-align: center;
      }

      .pagination-section {
        padding: 10px;
        border-top: 1px solid #e4e7ed;
        background-color: #f5f7fa;
        display: flex;
        justify-content: center;
      }
    }
  }

  .tip-section {
    margin-top: 20px;
  }
}

.dialog-footer {
  text-align: right;
}

// 表格选中行样式
:deep(.selected-row) {
  background-color: #e1f3d8 !important;

  &:hover {
    background-color: #d4edda !important;
  }
}

// 表格行悬停样式
:deep(.el-table__row) {
  cursor: pointer;
}
</style>
