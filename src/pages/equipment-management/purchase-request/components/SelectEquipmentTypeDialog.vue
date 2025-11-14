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
const typeSearchKeyword = ref("")
const detailSearchKeyword = ref("")

// 选中的类型和详情
const selectedType = ref<any>(null)
const selectedDetail = ref<any>(null)

// 设备类型数据
const equipmentTypes = ref([
  { id: 1, name: "封边机" },
  { id: 2, name: "打孔机" },
  { id: 3, name: "雕刻机" },
  { id: 4, name: "压铸设备" }
])

// 设备详情数据
const equipmentDetails = ref<Record<number, any[]>>({
  1: [
    { id: 1, brand: "品牌一", model: "DKSB102-G-213" },
    { id: 2, brand: "品牌二", model: "DKSB102-G-214" },
    { id: 3, brand: "品牌三", model: "DKSB102-G-215" },
    { id: 4, brand: "品牌四", model: "DKSB102-G-216" },
    { id: 5, brand: "品牌五", model: "DKSB102-G-217" }
  ],
  2: [
    { id: 6, brand: "打孔品牌A", model: "DK-A001" },
    { id: 7, brand: "打孔品牌B", model: "DK-B002" },
    { id: 8, brand: "打孔品牌C", model: "DK-C003" }
  ],
  3: [
    { id: 9, brand: "雕刻品牌X", model: "DG-X100" },
    { id: 10, brand: "雕刻品牌Y", model: "DG-Y200" },
    { id: 11, brand: "雕刻品牌Z", model: "DG-Z300" }
  ],
  4: [
    { id: 12, brand: "压铸品牌甲", model: "YZ-JIA-01" },
    { id: 13, brand: "压铸品牌乙", model: "YZ-YI-02" },
    { id: 14, brand: "压铸品牌丙", model: "YZ-BING-03" }
  ]
})

// 过滤后的设备类型
const filteredEquipmentTypes = computed(() => {
  if (!typeSearchKeyword.value) {
    return equipmentTypes.value
  }
  return equipmentTypes.value.filter(type =>
    type.name.toLowerCase().includes(typeSearchKeyword.value.toLowerCase())
  )
})

// 当前选中类型的设备详情
const currentEquipmentDetails = computed(() => {
  if (!selectedType.value) {
    return []
  }
  return equipmentDetails.value[selectedType.value.id] || []
})

// 过滤后的设备详情
const filteredEquipmentDetails = computed(() => {
  if (!detailSearchKeyword.value) {
    return currentEquipmentDetails.value
  }
  return currentEquipmentDetails.value.filter(detail =>
    detail.brand.toLowerCase().includes(detailSearchKeyword.value.toLowerCase())
    || detail.model.toLowerCase().includes(detailSearchKeyword.value.toLowerCase())
  )
})

// 选择设备类型
function handleSelectType(type: any) {
  selectedType.value = type
  selectedDetail.value = null // 清空之前选中的详情
}

// 选择设备详情
function handleSelectDetail(detail: any) {
  selectedDetail.value = detail
}

// 重置选择
function resetSelection() {
  selectedType.value = null
  selectedDetail.value = null
  typeSearchKeyword.value = ""
  detailSearchKeyword.value = ""
}

// 关闭弹窗
function handleClose() {
  resetSelection()
  visible.value = false
}

// 确认选择
function handleConfirm() {
  if (!selectedType.value || !selectedDetail.value) {
    ElMessage.warning("请选择设备类型和品牌型号")
    return
  }

  const result = {
    type: selectedType.value.name,
    typeId: selectedType.value.id,
    brand: selectedDetail.value.brand,
    model: selectedDetail.value.model,
    detailId: selectedDetail.value.id
  }

  emit("confirm", result)
  handleClose()
}

// 监听弹窗打开，默认选中第一个类型
watch(visible, (newVal) => {
  if (newVal && equipmentTypes.value.length > 0) {
    selectedType.value = equipmentTypes.value[0]
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    title="选择设备类型"
    width="900px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="select-equipment-container">
      <!-- 左侧设备类型列表 -->
      <div class="equipment-types">
        <div class="type-header">
          <h4>设备类型</h4>
          <el-input
            v-model="typeSearchKeyword"
            placeholder="请输入关键字"
            :prefix-icon="Search"
            clearable
            size="small"
          />
        </div>
        <div class="type-list">
          <div
            v-for="type in filteredEquipmentTypes"
            :key="type.id"
            class="type-item"
            :class="{ active: selectedType?.id === type.id }"
            @click="handleSelectType(type)"
          >
            {{ type.name }}
          </div>
        </div>
      </div>

      <!-- 右侧设备详情列表 -->
      <div class="equipment-details">
        <div class="detail-header">
          <h4>品牌</h4>
          <el-input
            v-model="detailSearchKeyword"
            placeholder="请输入关键字"
            :prefix-icon="Search"
            clearable
            size="small"
          />
        </div>
        <div class="detail-content">
          <el-table
            :data="filteredEquipmentDetails"
            style="width: 100%"
            height="400"
            @row-click="handleSelectDetail"
            highlight-current-row
          >
            <el-table-column type="index" width="50" />
            <el-table-column prop="brand" label="品牌" width="120" />
            <el-table-column prop="model" label="设备型号" />
          </el-table>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm" :disabled="!selectedDetail">
          确认
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.select-equipment-container {
  display: flex;
  height: 500px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow: hidden;
}

.equipment-types {
  width: 200px;
  border-right: 1px solid var(--el-border-color);
  background-color: var(--el-bg-color-page);

  .type-header {
    padding: 15px;
    border-bottom: 1px solid var(--el-border-color);
    background-color: var(--el-bg-color);

    h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }

  .type-list {
    height: calc(100% - 80px);
    overflow-y: auto;

    .type-item {
      padding: 12px 15px;
      cursor: pointer;
      border-bottom: 1px solid var(--el-border-color-lighter);
      transition: all 0.2s;
      font-size: 14px;
      color: var(--el-text-color-regular);

      &:hover {
        background-color: var(--el-color-primary-light-9);
        color: var(--el-color-primary);
      }

      &.active {
        background-color: var(--el-color-primary);
        color: white;
      }

      &:last-child {
        border-bottom: none;
      }
    }
  }
}

.equipment-details {
  flex: 1;
  display: flex;
  flex-direction: column;

  .detail-header {
    padding: 15px;
    border-bottom: 1px solid var(--el-border-color);
    background-color: var(--el-bg-color);

    h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }

  .detail-content {
    flex: 1;
    padding: 0;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

// 滚动条样式
:deep(.type-list::-webkit-scrollbar) {
  width: 6px;
}

:deep(.type-list::-webkit-scrollbar-track) {
  background: var(--el-bg-color-page);
}

:deep(.type-list::-webkit-scrollbar-thumb) {
  background: var(--el-border-color);
  border-radius: 3px;
}

:deep(.type-list::-webkit-scrollbar-thumb:hover) {
  background: var(--el-border-color-dark);
}
</style>
