<script setup lang="ts">
import { Search } from "@element-plus/icons-vue"

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 搜索关键词
const searchKeyword = ref("")

// 选中的行
const selectedRow = ref<any>(null)

// 模拟采购人员数据
const purchaserData = ref([
  {
    id: 1,
    employeeNo: "EMP001",
    name: "张三",
    department: "采购部",
    position: "采购经理",
    phone: "13800138001"
  },
  {
    id: 2,
    employeeNo: "EMP002",
    name: "李四",
    department: "采购部",
    position: "采购专员",
    phone: "13800138002"
  },
  {
    id: 3,
    employeeNo: "EMP003",
    name: "王五",
    department: "采购部",
    position: "采购助理",
    phone: "13800138003"
  },
  {
    id: 4,
    employeeNo: "EMP004",
    name: "赵六",
    department: "设备部",
    position: "设备工程师",
    phone: "13800138004"
  },
  {
    id: 5,
    employeeNo: "EMP005",
    name: "陈七",
    department: "技术部",
    position: "技术经理",
    phone: "13800138005"
  }
])

// 过滤后的数据
const filteredData = computed(() => {
  if (!searchKeyword.value) {
    return purchaserData.value
  }

  const keyword = searchKeyword.value.toLowerCase()
  return purchaserData.value.filter(item =>
    item.name.toLowerCase().includes(keyword)
    || item.employeeNo.toLowerCase().includes(keyword)
    || item.department.toLowerCase().includes(keyword)
    || item.position.toLowerCase().includes(keyword)
  )
})

// 搜索处理
function handleSearch() {
  // 搜索逻辑已在计算属性中处理
}

// 行选择变化
function handleCurrentChange(currentRow: any) {
  selectedRow.value = currentRow
}

// 确认选择
function handleConfirm() {
  if (selectedRow.value) {
    emit("confirm", selectedRow.value)
  }
}

// 关闭弹窗
function handleClose() {
  visible.value = false
  selectedRow.value = null
  searchKeyword.value = ""
}

// 监听弹窗打开，重置状态
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    selectedRow.value = null
    searchKeyword.value = ""
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    title="选择采购人员"
    width="600px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="selection-dialog">
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-input
          v-model="searchKeyword"
          placeholder="请输入姓名或工号搜索"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <!-- 人员列表 -->
      <div class="list-section">
        <el-table
          :data="filteredData"
          style="width: 100%"
          highlight-current-row
          @current-change="handleCurrentChange"
          max-height="400px"
        >
          <el-table-column prop="employeeNo" label="工号" width="120" />
          <el-table-column prop="name" label="姓名" width="120" />
          <el-table-column prop="department" label="部门" />
          <el-table-column prop="position" label="职位" />
          <el-table-column prop="phone" label="联系电话" width="140" />
        </el-table>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm" :disabled="!selectedRow">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.selection-dialog {
  .search-section {
    margin-bottom: 20px;
  }

  .list-section {
    .el-table {
      border: 1px solid #ebeef5;
      border-radius: 4px;
    }
  }
}

.dialog-footer {
  text-align: right;
}
</style>
