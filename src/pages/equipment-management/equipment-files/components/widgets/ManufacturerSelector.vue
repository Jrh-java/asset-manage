<template>
  <el-dialog v-model="visible" title="选择设备厂商" width="800px" :close-on-click-modal="false">
    <div class="selector-container">
      <!-- 左侧设备厂商组 -->
      <div class="left-panel">
        <el-input
          v-model="categorySearch"
          placeholder="设备厂商组"
          clearable
          class="search-input"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="category-list">
          <div
            v-for="category in filteredCategories"
            :key="category.id"
            class="category-item"
            :class="{ active: selectedCategory?.id === category.id }"
            @click="selectCategory(category)"
          >
            {{ category.name }}
          </div>
        </div>
      </div>

      <!-- 右侧设备厂商列表 -->
      <div class="right-panel">
        <el-input
          v-model="manufacturerSearch"
          placeholder="请输入关键字"
          clearable
          class="search-input"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="manufacturer-table">
          <el-table :data="filteredManufacturers" height="300" @row-click="selectManufacturer">
            <el-table-column width="50">
              <template #default="{ row }">
                <el-radio
                  :model-value="selectedManufacturer?.id === row.id"
                  @change="selectManufacturer(row)"
                >
                  &nbsp;
                </el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="设备厂商名称" />
            <el-table-column prop="contact" label="联系人" />
          </el-table>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import { computed, ref } from 'vue'

interface Category {
  id: string
  name: string
}

interface Manufacturer {
  id: string
  name: string
  contact: string
  categoryId: string
}

const props = defineProps<{
  modelValue: boolean
  mode?: 'create' | 'edit'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'confirm', data: { name: string; contact: string }): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const categorySearch = ref('')
const manufacturerSearch = ref('')
const selectedCategory = ref<Category | null>(null)
const selectedManufacturer = ref<Manufacturer | null>(null)

// 模拟数据
const categories = ref<Category[]>([
  { id: '1', name: '辅助设备厂商' },
  { id: '2', name: '生产设备厂商' },
  { id: '3', name: '特种设备厂商' },
  { id: '4', name: '办公设备厂商' }
])

const manufacturers = ref<Manufacturer[]>([
  { id: '1', name: '设备厂商一', contact: '丁鹏鹏', categoryId: '1' },
  { id: '2', name: '设备厂商二', contact: '纪广', categoryId: '1' },
  { id: '3', name: '设备厂商三', contact: '庞慧', categoryId: '1' },
  { id: '4', name: '设备厂商四', contact: '欧伦', categoryId: '1' },
  { id: '5', name: '设备厂商五', contact: '李怡悦', categoryId: '1' },
  { id: '6', name: '生产设备厂商一', contact: '王经理', categoryId: '2' },
  { id: '7', name: '特种设备厂商一', contact: '张经理', categoryId: '3' }
])

const filteredCategories = computed(() => {
  if (!categorySearch.value) return categories.value
  return categories.value.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.value.toLowerCase())
  )
})

const filteredManufacturers = computed(() => {
  let result = manufacturers.value
  
  // 按分类过滤
  if (selectedCategory.value) {
    result = result.filter(manufacturer => manufacturer.categoryId === selectedCategory.value!.id)
  }
  
  // 按搜索关键字过滤
  if (manufacturerSearch.value) {
    const keyword = manufacturerSearch.value.toLowerCase()
    result = result.filter(manufacturer =>
      manufacturer.name.toLowerCase().includes(keyword) ||
      manufacturer.contact.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

function selectCategory(category: Category) {
  selectedCategory.value = category
  selectedManufacturer.value = null
}

function selectManufacturer(manufacturer: Manufacturer) {
  selectedManufacturer.value = manufacturer
}

function cancel() {
  emit('update:modelValue', false)
}

function confirm() {
  if (!selectedManufacturer.value) {
    ElMessage.warning('请选择设备厂商')
    return
  }
  
  emit('confirm', {
    name: selectedManufacturer.value.name,
    contact: selectedManufacturer.value.contact
  })
  emit('update:modelValue', false)
}

// 初始化选择第一个分类
if (categories.value.length > 0) {
  selectedCategory.value = categories.value[0]
}
</script>

<style scoped lang="scss">
.selector-container {
  display: flex;
  gap: 20px;
  height: 420px;
}

.left-panel {
  width: 280px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.right-panel {
  flex: 1;
  min-width: 0; // 防止内容溢出弹窗
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-input {
  width: 100%;
}

.category-list {
  height: 100%;
  overflow-y: auto;
}

.category-item {
  padding: 12px 16px;
  cursor: pointer;
  border-radius: 4px;
  margin-bottom: 4px;
  transition: all 0.2s;

  &:hover {
    background-color: #f5f7fa;
  }

  &.active {
    background-color: #e6f7ff;
    color: #1890ff;
    border-left: 3px solid #1890ff;
  }
}

.manufacturer-table {
  flex: 1;
  min-width: 0; // 防止表格导致右侧超宽
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>