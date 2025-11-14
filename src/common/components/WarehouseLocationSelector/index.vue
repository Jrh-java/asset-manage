<template>
  <el-dialog
    v-model="visible"
    title="选择仓库库位"
    width="800px"
    :close-on-click-modal="false"
    append-to-body
  >
    <div class="warehouse-content">
      <div class="warehouse-left">
        <div class="warehouse-search">
          <el-input
            v-model="warehouseSearch"
            placeholder="仓库"
            style="width: 200px"
            @change="loadWarehouseList"
            clearable
          >
            <template #suffix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        <div class="warehouse-list" v-loading="warehouseLoading">
          <div
            v-for="warehouse in warehouseList"
            :key="warehouse.id"
            class="warehouse-item"
            :class="{ active: selectedWarehouse?.id === warehouse.id }"
            @click="selectWarehouse(warehouse)"
          >
            {{ warehouse.warehouseName }}
          </div>
        </div>
      </div>
      <div class="warehouse-right">
        <div class="position-search">
          <el-input
            v-model="positionSearch"
            placeholder="请输入关键字"
            style="width: 200px"
            clearable
          >
            <template #suffix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
        <!-- 用 RadioGroup 统一绑定单选值，避免类型冲突 -->
        <el-radio-group v-model="selectedPositionId">
          <el-table :data="filteredPositionList" style="width: 100%" v-loading="positionLoading">
            <el-table-column width="50">
              <template #default="{ row }">
                <el-radio :label="row.id" />
              </template>
            </el-table-column>
            <el-table-column prop="name" label="库位名称" />
            <el-table-column prop="rack" label="货架号" />
            <el-table-column prop="layer" label="层号" />
            <el-table-column prop="position" label="货位" />
            <el-table-column label="操作">
              <template #default="{ row }">
                <el-button 
                  type="primary" 
                  link 
                  @click="selectPosition(row)"
                >
                  选择
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-radio-group>
        <div class="warehouse-tip">
          <p>选择入库仓库与入库库位</p>
          <p>设为默认后，下次再入库该产品时，在上一步直接默认入该仓库库位</p>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" @click="confirmSelectLocation">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { WarehouseLocationInfo, WarehouseLocationPageParams } from "@/http/api/warehouse"
import { Search } from "@element-plus/icons-vue"
import { getWarehouseLocationDetail, getWarehouseLocationList } from "@/http/api/warehouse"

interface PositionItem {
  id: string
  name: string
  rack: string | number
  layer: string | number
  position: string | number
  warehouseLocationDetailName: string
}

interface Props {
  modelValue: boolean
  initialWarehouseId?: string
  initialPositionId?: string
  restoreSelectionOnOpen?: boolean
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (
    e: "confirm",
    payload: {
      warehouseLocationId: string
      warehouseLocationName: string
      warehouseLocationDetailId: string
      warehouseLocationDetailName: string
    }
  ): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  initialWarehouseId: "",
  initialPositionId: "",
  restoreSelectionOnOpen: true
})

const emit = defineEmits<Emits>()

const visible = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit("update:modelValue", val)
})

// 搜索与选择状态
const warehouseSearch = ref("")
const positionSearch = ref("")
const selectedWarehouse = ref<WarehouseLocationInfo | null>(null)
// 使用库位ID进行单选绑定，避免对象绑定导致的类型错误
const selectedPositionId = ref<string>("")
const selectedPosition = computed<PositionItem | null>(() => {
  const id = selectedPositionId.value
  return positionList.value.find(p => p.id === id) || null
})

// 列表与加载状态
const warehouseList = ref<WarehouseLocationInfo[]>([])
const positionList = ref<PositionItem[]>([])
const warehouseLoading = ref(false)
const positionLoading = ref(false)

const filteredPositionList = computed(() => {
  if (!positionSearch.value) return positionList.value
  const key = positionSearch.value.toLowerCase()
  return positionList.value.filter(p =>
    `${p.name}${p.rack}${p.layer}${p.position}`.toLowerCase().includes(key)
  )
})

// 加载仓库列表
async function loadWarehouseList() {
  try {
    warehouseLoading.value = true
    const params: WarehouseLocationPageParams = {
      pageNo: 1,
      pageSize: 100,
      warehouseName: warehouseSearch.value || undefined
    }
    const response = await getWarehouseLocationList(params)
    if (response.code === 200 || response.code === 0) {
      warehouseList.value = response.result.list || []
    } else {
      ElMessage.error(response.message || "获取仓库列表失败")
      warehouseList.value = []
    }
  } catch (error) {
    console.error("获取仓库列表失败:", error)
    ElMessage.error("获取仓库列表失败，请稍后重试")
    warehouseList.value = []
  } finally {
    warehouseLoading.value = false
  }
}

// 加载库位详情
async function loadPositionList(warehouseId: string) {
  try {
    positionLoading.value = true
    const response = await getWarehouseLocationDetail({ id: warehouseId })

    if (response.code === 200 || response.code === 0) {
      const details = response.result.warehouseLocationDetailVOS || []
      positionList.value = details.map((detail: any) => ({
        id: detail.id,
        name: detail.warehouseLocationDetailName,
        rack: detail.shelfNum,
        layer: detail.floors,
        position: detail.cargoSpaceNum,
        warehouseLocationDetailName: detail.warehouseLocationDetailName
      }))
    } else {
      ElMessage.error(response.message || "获取库位详情失败")
      positionList.value = []
    }
  } catch (error) {
    console.error("获取库位详情失败:", error)
    ElMessage.error("获取库位详情失败，请稍后重试")
    positionList.value = []
  } finally {
    positionLoading.value = false
  }
}

function selectWarehouse(warehouse: WarehouseLocationInfo) {
  selectedWarehouse.value = warehouse
  selectedPositionId.value = ""
  loadPositionList(warehouse.id)
}

function selectPosition(position: PositionItem) {
  selectedPositionId.value = position.id
}

function resetState() {
  selectedWarehouse.value = null
  selectedPositionId.value = ""
  warehouseSearch.value = ""
  positionSearch.value = ""
  positionList.value = []
}

async function initSelectionOnOpen() {
  // 载入仓库列表
  await loadWarehouseList()
  if (!props.restoreSelectionOnOpen) return
  if (props.initialWarehouseId) {
    const wh = warehouseList.value.find(w => w.id === props.initialWarehouseId)
    if (wh) {
      selectedWarehouse.value = wh
      await loadPositionList(wh.id)
      if (props.initialPositionId) {
        const pos = positionList.value.find(p => p.id === props.initialPositionId)
        if (pos) selectedPositionId.value = pos.id
      }
    }
  } else {
    resetState()
  }
}

watch(
  () => props.modelValue,
  async (newVal) => {
    if (newVal) {
      await initSelectionOnOpen()
    } else {
      resetState()
    }
  }
)

function confirmSelectLocation() {
  if (!selectedWarehouse.value || !selectedPosition.value) {
    ElMessage.warning("请选择仓库和库位")
    return
  }
  emit("confirm", {
    warehouseLocationId: selectedWarehouse.value.id,
    warehouseLocationName: selectedWarehouse.value.warehouseName,
    warehouseLocationDetailId: selectedPosition.value.id,
    warehouseLocationDetailName: selectedPosition.value.warehouseLocationDetailName
  })
  emit("update:modelValue", false)
  resetState()
}
</script>

<style scoped lang="scss">
.warehouse-content {
  display: flex;
  gap: 16px;
}

.warehouse-left {
  width: 240px;
  border-right: 1px solid #ebeef5;
  padding-right: 16px;
}

.warehouse-search,
.position-search {
  margin-bottom: 12px;
}

.warehouse-list {
  max-height: 400px;
  overflow: auto;
}

.warehouse-item {
  padding: 8px 10px;
  cursor: pointer;
  border-radius: 4px;
}

.warehouse-item:hover {
  background-color: #f5f7fa;
}

.warehouse-item.active {
  background-color: #ecf5ff;
  color: #409eff;
}

.warehouse-right {
  flex: 1;
}

.warehouse-tip {
  margin-top: 10px;
  color: #909399;
  font-size: 12px;
}

.dialog-footer {
  text-align: right;
}
</style>