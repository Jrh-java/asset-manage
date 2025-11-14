<template>
  <el-dialog v-model="visible" title="选择供应商" width="800px" :close-on-click-modal="false">
    <div class="selector-container">
      <!-- 左侧供应商类型 -->
      <div class="left-panel">
        <el-input
          v-model="categorySearch"
          placeholder="供应商类型"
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

      <!-- 右侧供应商列表 -->
      <div class="right-panel">
        <el-input
          v-model="supplierSearch"
          placeholder="请输入关键字"
          clearable
          class="search-input"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="supplier-table">
          <el-table :data="filteredSuppliers" height="300" @row-click="selectSupplier">
            <el-table-column width="50">
              <template #default="{ row }">
                <el-radio
                  :model-value="selectedSupplier?.id === row.id"
                  @change="selectSupplier(row)"
                >
                  &nbsp;
                </el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="供应商名称" />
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

interface Supplier {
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
const supplierSearch = ref('')
const selectedCategory = ref<Category | null>(null)
const selectedSupplier = ref<Supplier | null>(null)

// 模拟数据
const categories = ref<Category[]>([
  { id: '1', name: '设备供应商' },
  { id: '2', name: '备件供应商' },
  { id: '3', name: '维修供应商' },
  { id: '4', name: '其他供应商' }
])

const suppliers = ref<Supplier[]>([
  { id: '1', name: '供应商一', contact: '丁鹏鹏', categoryId: '1' },
  { id: '2', name: '供应商二', contact: '纪广', categoryId: '1' },
  { id: '3', name: '供应商三', contact: '庞慧', categoryId: '1' },
  { id: '4', name: '供应商四', contact: '欧伦', categoryId: '1' },
  { id: '5', name: '供应商五', contact: '李怡悦', categoryId: '1' },
  { id: '6', name: '备件供应商一', contact: '王经理', categoryId: '2' },
  { id: '7', name: '维修供应商一', contact: '张师傅', categoryId: '3' }
])

const filteredCategories = computed(() => {
  if (!categorySearch.value) return categories.value
  return categories.value.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.value.toLowerCase())
  )
})

const filteredSuppliers = computed(() => {
  let result = suppliers.value
  
  // 按分类过滤
  if (selectedCategory.value) {
    result = result.filter(supplier => supplier.categoryId === selectedCategory.value!.id)
  }
  
  // 按搜索关键字过滤
  if (supplierSearch.value) {
    const keyword = supplierSearch.value.toLowerCase()
    result = result.filter(supplier =>
      supplier.name.toLowerCase().includes(keyword) ||
      supplier.contact.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

function selectCategory(category: Category) {
  selectedCategory.value = category
  selectedSupplier.value = null
}

function selectSupplier(supplier: Supplier) {
  selectedSupplier.value = supplier
}

function cancel() {
  emit('update:modelValue', false)
}

function confirm() {
  if (!selectedSupplier.value) {
    ElMessage.warning('请选择供应商')
    return
  }
  
  emit('confirm', {
    name: selectedSupplier.value.name,
    contact: selectedSupplier.value.contact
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
  min-width: 0; // 防止右侧内容超出弹窗宽度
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

.supplier-table {
  flex: 1;
  min-width: 0; // 防止表格宽度导致溢出
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>