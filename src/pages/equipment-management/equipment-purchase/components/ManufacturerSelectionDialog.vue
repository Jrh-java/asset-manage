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

// 模拟设备厂商数据
const manufacturerData = ref([
  {
    id: 1,
    code: "MFG001",
    name: "制造商A",
    brand: "BrandA",
    category: "automation",
    contact: "销售经理",
    phone: "400-1234-001",
    country: "德国"
  },
  {
    id: 2,
    code: "MFG002",
    name: "制造商B",
    brand: "BrandB",
    category: "testing",
    contact: "区域经理",
    phone: "400-1234-002",
    country: "日本"
  },
  {
    id: 3,
    code: "MFG003",
    name: "制造商C",
    brand: "BrandC",
    category: "office",
    contact: "客户经理",
    phone: "400-1234-003",
    country: "美国"
  },
  {
    id: 4,
    code: "MFG004",
    name: "制造商D",
    brand: "BrandD",
    category: "production",
    contact: "技术经理",
    phone: "400-1234-004",
    country: "中国"
  },
  {
    id: 5,
    code: "MFG005",
    name: "制造商E",
    brand: "BrandE",
    category: "medical",
    contact: "业务经理",
    phone: "400-1234-005",
    country: "瑞士"
  }
])

// 过滤后的数据
const filteredData = computed(() => {
  if (!searchKeyword.value) {
    return manufacturerData.value
  }

  const keyword = searchKeyword.value.toLowerCase()
  return manufacturerData.value.filter(item =>
    item.name.toLowerCase().includes(keyword)
    || item.brand.toLowerCase().includes(keyword)
    || item.code.toLowerCase().includes(keyword)
    || item.country.toLowerCase().includes(keyword)
  )
})

// 获取设备类别标签类型
function getCategoryTagType(category: string): "primary" | "success" | "warning" | "info" | "danger" {
  const typeMap: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    automation: "primary",
    testing: "success",
    office: "info",
    production: "warning",
    medical: "danger"
  }
  return typeMap[category] || "primary"
}

// 获取设备类别文本
function getCategoryText(category: string) {
  const textMap: Record<string, string> = {
    automation: "自动化设备",
    testing: "检测设备",
    office: "办公设备",
    production: "生产设备",
    medical: "医疗设备"
  }
  return textMap[category] || "其他设备"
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
    title="选择设备厂商"
    width="700px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="selection-dialog">
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-input
          v-model="searchKeyword"
          placeholder="请输入厂商名称或品牌搜索"
          clearable
          @input="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <!-- 厂商列表 -->
      <div class="list-section">
        <el-table
          :data="filteredData"
          style="width: 100%"
          highlight-current-row
          @current-change="handleCurrentChange"
          max-height="400px"
        >
          <el-table-column prop="code" label="厂商编号" width="120" />
          <el-table-column prop="name" label="厂商名称" width="180" />
          <el-table-column prop="brand" label="主要品牌" width="120" />
          <el-table-column prop="category" label="设备类别" width="120">
            <template #default="{ row }">
              <el-tag :type="getCategoryTagType(row.category)">
                {{ getCategoryText(row.category) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="contact" label="联系人" width="100" />
          <el-table-column prop="phone" label="联系电话" width="140" />
          <el-table-column prop="country" label="国家/地区" />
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
