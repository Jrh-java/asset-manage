<template>
  <el-dialog v-model="visible" title="选择设备类型" width="800px" :close-on-click-modal="false">
    <div class="selector-container">
      <!-- 左侧设备类型分类 -->
      <div class="left-panel">
        <el-input
          v-model="categorySearch"
          placeholder="设备类型"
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

      <!-- 右侧设备详细列表 -->
      <div class="right-panel">
        <el-input
          v-model="equipmentSearch"
          placeholder="请输入关键字"
          clearable
          class="search-input"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="equipment-table">
          <el-table :data="filteredEquipmentTypes" height="300" @row-click="selectEquipment">
            <el-table-column width="50">
              <template #default="{ row }">
                <el-radio
                  :model-value="selectedEquipment?.id === row.id"
                  @change="selectEquipment(row)"
                >
                  &nbsp;
                </el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="brand" label="品牌" />
            <el-table-column prop="model" label="设备型号" />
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

interface EquipmentType {
  id: string
  brand: string
  model: string
  categoryId: string
}

const props = defineProps<{
  modelValue: boolean
  mode?: 'create' | 'edit'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'confirm', data: { brand: string; model: string; type: string }): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const categorySearch = ref('')
const equipmentSearch = ref('')
const selectedCategory = ref<Category | null>(null)
const selectedEquipment = ref<EquipmentType | null>(null)

// 模拟数据
const categories = ref<Category[]>([
  { id: '1', name: '封切机' },
  { id: '2', name: '打孔机' },
  { id: '3', name: '雕刻机' },
  { id: '4', name: '压制设备' }
])

const equipmentTypes = ref<EquipmentType[]>([
  { id: '1', brand: '品牌一', model: 'DKSB102-G-213', categoryId: '1' },
  { id: '2', brand: '品牌二', model: 'DKSB102-G-214', categoryId: '1' },
  { id: '3', brand: '品牌三', model: 'DKSB102-G-215', categoryId: '1' },
  { id: '4', brand: '品牌四', model: 'DKSB102-G-216', categoryId: '1' },
  { id: '5', brand: '品牌五', model: 'DKSB102-G-217', categoryId: '1' },
  { id: '6', brand: '品牌六', model: 'DKSB103-H-218', categoryId: '2' },
  { id: '7', brand: '品牌七', model: 'DKSB103-H-219', categoryId: '2' }
])

const filteredCategories = computed(() => {
  if (!categorySearch.value) return categories.value
  return categories.value.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.value.toLowerCase())
  )
})

const filteredEquipmentTypes = computed(() => {
  let result = equipmentTypes.value
  
  // 按分类过滤
  if (selectedCategory.value) {
    result = result.filter(eq => eq.categoryId === selectedCategory.value!.id)
  }
  
  // 按搜索关键字过滤
  if (equipmentSearch.value) {
    const keyword = equipmentSearch.value.toLowerCase()
    result = result.filter(eq =>
      eq.brand.toLowerCase().includes(keyword) ||
      eq.model.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

function selectCategory(category: Category) {
  selectedCategory.value = category
  selectedEquipment.value = null
}

function selectEquipment(equipment: EquipmentType) {
  selectedEquipment.value = equipment
}

function cancel() {
  emit('update:modelValue', false)
}

function confirm() {
  if (!selectedEquipment.value) {
    ElMessage.warning('请选择设备类型')
    return
  }
  
  const categoryName = categories.value.find(c => c.id === selectedEquipment.value!.categoryId)?.name || ''
  
  emit('confirm', {
    brand: selectedEquipment.value.brand,
    model: selectedEquipment.value.model,
    type: categoryName
  })
  emit('update:modelValue', false)
}

// 初始化选择第一个分类
if (categories.value.length > 0) {
  selectedCategory.value = categories.value[0]
}
</script>

<style scoped>
.selector-container {
  display: flex;
  gap: 16px;
  height: 400px;
}

.left-panel {
  width: 200px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-input {
  width: 100%;
}

.category-list {
  flex: 1;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow-y: auto;
}

.category-item {
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid var(--el-border-color-lighter);
  transition: background-color 0.2s;
}

.category-item:hover {
  background-color: var(--el-fill-color-light);
}

.category-item.active {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

.category-item:last-child {
  border-bottom: none;
}

.equipment-table {
  flex: 1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>