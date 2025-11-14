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

// 模拟供应商数据
const supplierData = ref([
  {
    id: 1,
    code: "SUP001",
    name: "设备供应商A",
    type: "equipment",
    contact: "王经理",
    phone: "13900139001",
    address: "北京市朝阳区xxx路xxx号"
  },
  {
    id: 2,
    code: "SUP002",
    name: "设备供应商B",
    type: "equipment",
    contact: "李经理",
    phone: "13900139002",
    address: "上海市浦东新区xxx路xxx号"
  },
  {
    id: 3,
    code: "SUP003",
    name: "材料供应商A",
    type: "material",
    contact: "张经理",
    phone: "13900139003",
    address: "广州市天河区xxx路xxx号"
  },
  {
    id: 4,
    code: "SUP004",
    name: "服务供应商A",
    type: "service",
    contact: "刘经理",
    phone: "13900139004",
    address: "深圳市南山区xxx路xxx号"
  },
  {
    id: 5,
    code: "SUP005",
    name: "综合供应商A",
    type: "comprehensive",
    contact: "陈经理",
    phone: "13900139005",
    address: "杭州市西湖区xxx路xxx号"
  }
])

// 过滤后的数据
const filteredData = computed(() => {
  if (!searchKeyword.value) {
    return supplierData.value
  }

  const keyword = searchKeyword.value.toLowerCase()
  return supplierData.value.filter(item =>
    item.name.toLowerCase().includes(keyword)
    || item.code.toLowerCase().includes(keyword)
    || item.contact.toLowerCase().includes(keyword)
  )
})

// 获取供应商类型标签类型
function getTypeTagType(type: string): "primary" | "success" | "warning" | "info" | "danger" {
  const typeMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    equipment: "primary",
    material: "success",
    service: "warning",
    comprehensive: "info"
  }
  return typeMap[type] || "primary"
}

// 获取供应商类型文本
function getTypeText(type: string) {
  const textMap: Record<string, string> = {
    equipment: "设备供应商",
    material: "材料供应商",
    service: "服务供应商",
    comprehensive: "综合供应商"
  }
  return textMap[type] || "未知"
}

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
    title="选择供应商"
    width="700px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="selection-dialog">
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-input
          v-model="searchKeyword"
          placeholder="请输入供应商名称或编号搜索"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <!-- 供应商列表 -->
      <div class="list-section">
        <el-table
          :data="filteredData"
          style="width: 100%"
          highlight-current-row
          @current-change="handleCurrentChange"
          max-height="400px"
        >
          <el-table-column prop="code" label="供应商编号" width="120" />
          <el-table-column prop="name" label="供应商名称" width="180" />
          <el-table-column prop="type" label="供应商类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.type)">
                {{ getTypeText(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="contact" label="联系人" width="100" />
          <el-table-column prop="phone" label="联系电话" width="140" />
          <el-table-column prop="address" label="地址" />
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
