<script setup lang="ts">
interface Props {
  modelValue: boolean
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: any[]): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 表格引用
const tableRef = ref()

// 搜索表单
const searchForm = reactive({
  equipmentName: ""
})

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 选中的行
const selectedRows = ref<any[]>([])

// 表格数据
const tableData = ref([
  {
    requestNo: "1002301",
    equipmentName: "设备一",
    equipmentType: "电子据",
    brand: "品牌一",
    model: "GSL-G018",
    quantity: 2,
    department: "生产部",
    applicant: "傅彭海",
    applyTime: "2025-06-02 11:16"
  },
  {
    requestNo: "1002302",
    equipmentName: "设备一",
    equipmentType: "雕刻机",
    brand: "品牌一",
    model: "GSL-G018",
    quantity: 1,
    department: "生产部",
    applicant: "王五",
    applyTime: "2025-08-19 05:52"
  },
  {
    requestNo: "1002303",
    equipmentName: "设备一",
    equipmentType: "封边机",
    brand: "品牌一",
    model: "GSL-G018",
    quantity: 2,
    department: "生产部",
    applicant: "王乐康",
    applyTime: "2025-11-25 14:26"
  },
  {
    requestNo: "1002304",
    equipmentName: "设备一",
    equipmentType: "雕刻机",
    brand: "品牌一",
    model: "GSL-G018",
    quantity: 1,
    department: "生产部",
    applicant: "张三",
    applyTime: "2025-09-01 07:53"
  },
  {
    requestNo: "1002305",
    equipmentName: "设备一",
    equipmentType: "封边机",
    brand: "品牌一",
    model: "GSL-G018",
    quantity: 1,
    department: "生产部",
    applicant: "王浩",
    applyTime: "2025-07-28 09:40"
  }
])

// 原始数据（用于搜索过滤）
const originalTableData = ref([...tableData.value])

// 初始化分页总数
pagination.total = originalTableData.value.length

// 处理选择变化
function handleSelectionChange(selection: any[]) {
  selectedRows.value = selection
}

// 搜索
function handleSearch() {
  let filteredData = [...originalTableData.value]

  if (searchForm.equipmentName) {
    filteredData = filteredData.filter(item =>
      item.equipmentName.includes(searchForm.equipmentName)
    )
  }

  tableData.value = filteredData
  pagination.total = filteredData.length
  pagination.currentPage = 1
}

// 重置搜索
function handleReset() {
  Object.assign(searchForm, {
    equipmentName: ""
  })
  tableData.value = [...originalTableData.value]
  pagination.total = originalTableData.value.length
  pagination.currentPage = 1
}

// 分页大小变化
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
}

// 当前页变化
function handleCurrentChange(page: number) {
  pagination.currentPage = page
}

// 确认选择
function handleConfirm() {
  if (selectedRows.value.length === 0) {
    ElMessage.warning("请至少选择一条记录")
    return
  }

  emit("confirm", selectedRows.value)
  handleClose()
}

// 关闭弹窗
function handleClose() {
  visible.value = false
  selectedRows.value = []
  tableRef.value?.clearSelection()
}

// 监听弹窗打开，重置状态
watch(visible, (newVal) => {
  if (newVal) {
    handleReset()
    selectedRows.value = []
    nextTick(() => {
      tableRef.value?.clearSelection()
    })
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    title="选择采购申请"
    width="1200px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="selection-dialog">
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :model="searchForm" inline>
          <el-form-item label="设备名称">
            <el-input
              v-model="searchForm.equipmentName"
              placeholder="请输入设备名称"
              clearable
              @keyup.enter="handleSearch"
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

      <!-- 数据表格 -->
      <el-table
        ref="tableRef"
        :data="tableData"
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="requestNo" label="采购申请单号" width="150" />
        <el-table-column prop="equipmentName" label="设备名称" />
        <el-table-column prop="equipmentType" label="设备类型" />
        <el-table-column prop="brand" label="品牌" />
        <el-table-column prop="model" label="型号" />
        <el-table-column prop="quantity" label="申请数量" width="100" />
        <el-table-column prop="department" label="申请部门" />
        <el-table-column prop="applicant" label="申请人" />
        <el-table-column prop="applyTime" label="申请时间" width="150" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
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
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm" :disabled="selectedRows.length === 0">
          确认选择 ({{ selectedRows.length }})
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.selection-dialog {
  .search-section {
    margin-bottom: 20px;
    padding: 20px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
  }
}

.dialog-footer {
  text-align: right;
}

// 响应式设计
@media (max-width: 768px) {
  .selection-dialog {
    .search-section {
      padding: 15px;
    }

    .pagination-container {
      justify-content: center;
    }
  }
}
</style>
