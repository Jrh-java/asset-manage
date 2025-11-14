<script setup lang="ts">
import type { EquipmentManufacturerData, SupplierGroupData } from "@/http/api/supplier"
import { Search } from "@element-plus/icons-vue"
import { debounce } from "lodash-es"
import { getEquipmentManufacturerList, getSupplierGroupList } from "@/http/api/supplier"

interface Props {
  manufacturerId?: string
  manufacturerName?: string
  /** 初始分组ID（可选）。若为空将默认选中首个分组 */
  functionTypeId?: string
  placeholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  manufacturerId: "",
  manufacturerName: "",
  functionTypeId: "",
  placeholder: "请选择设备厂商"
})

const emit = defineEmits<{
  (e: "select", item: EquipmentManufacturerData): void
}>()

const visible = ref(false)
const displayName = computed(() => props.manufacturerName || "")
const searchKeyword = ref("")
const selectedItem = ref<EquipmentManufacturerData | null>(null)

// 分组数据
const groupItems = ref<SupplierGroupData[]>([])
const selectedGroupId = ref<string>("")
const groupLoading = ref(false)

// 厂商列表
const manufacturerList = ref<EquipmentManufacturerData[]>([])
const loading = ref(false)
const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0
})

const debouncedFetch = debounce(() => {
  fetchList()
}, 300)

onUnmounted(() => {
  debouncedFetch.cancel?.()
})

watch(searchKeyword, () => {
  pagination.page = 1
  debouncedFetch()
})

function openDialog() {
  visible.value = true
  pagination.page = 1
  selectedItem.value = null
  fetchGroupList()
}

async function fetchGroupList() {
  try {
    groupLoading.value = true
    const res = await getSupplierGroupList({ pageNo: 1, pageSize: 1000, functionType: 2 })
    if ((res.code === 200 || res.code === 0) && res.result?.list) {
      groupItems.value = res.result.list
      const initId = (props.functionTypeId || "").trim()
      const exists = initId && groupItems.value.find(g => g.id === initId)
      selectedGroupId.value = exists ? initId : (groupItems.value[0]?.id || "")
      pagination.page = 1
      await fetchList()
    } else {
      groupItems.value = []
      selectedGroupId.value = ""
      manufacturerList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error("获取设备厂商分组失败", error)
    ElMessage.error("获取设备厂商分组失败")
    groupItems.value = []
  } finally {
    groupLoading.value = false
  }
}

function selectGroup(id: string) {
  if (selectedGroupId.value !== id) {
    selectedGroupId.value = id
    pagination.page = 1
    selectedItem.value = null
    fetchList()
  }
}

async function fetchList() {
  if (!selectedGroupId.value) {
    manufacturerList.value = []
    pagination.total = 0
    return
  }
  try {
    loading.value = true
    const res = await getEquipmentManufacturerList({
      page: pagination.page,
      limit: pagination.limit,
      functionTypeId: selectedGroupId.value,
      key: searchKeyword.value || undefined
    })
    if (res.code === 200 || res.code === 0) {
      const result = res.result
      manufacturerList.value = result.list || []
      pagination.total = result.totalCount || result.total || 0
    } else {
      manufacturerList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error("获取设备厂商列表失败", error)
    ElMessage.error("获取设备厂商列表失败")
    manufacturerList.value = []
  } finally {
    loading.value = false
  }
}

function handlePick(row: EquipmentManufacturerData) {
  selectedItem.value = row
}

function confirmPick() {
  if (selectedItem.value) {
    emit("select", selectedItem.value)
    visible.value = false
  }
}

function handleSizeChange(size: number) {
  pagination.limit = size
  pagination.page = 1
  fetchList()
}

function handlePageChange(page: number) {
  pagination.page = page
  fetchList()
}
</script>

<template>
  <div class="equipment-manufacturer-selector">
    <el-input
      :model-value="displayName"
      :placeholder="placeholder"
      readonly
      class="selector-input"
      @click="openDialog"
    >
      <template #suffix>
        <el-icon><Search /></el-icon>
      </template>
    </el-input>

    <el-dialog
      v-model="visible"
      title="选择设备厂商"
      width="900px"
      :close-on-click-modal="false"
    >
      <div class="selector-container">
        <!-- 左侧：设备厂商分组列表 -->
        <div class="left-panel">
          <el-card class="group-panel" shadow="never">
            <template #header>
              <div class="panel-header">
                设备厂商分组
              </div>
            </template>
            <div class="group-list" v-loading="groupLoading">
              <div
                v-for="group in groupItems"
                :key="group.id"
                class="group-item"
                :class="{ active: selectedGroupId === group.id }"
                @click="selectGroup(group.id)"
              >
                <span class="group-name">{{ group.typeName }}</span>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 右侧：厂商列表与搜索 -->
        <div class="right-panel">
          <div class="dialog-toolbar">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索厂商/联系人/设备"
              class="search-input"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>

          <el-table
            :data="manufacturerList"
            stripe
            border
            height="300"
            class="manufacturer-table"
            v-loading="loading"
            highlight-current-row
            @row-click="handlePick"
          >
            <el-table-column prop="equipmentManufacturerName" label="厂商名称" width="180" />
            <el-table-column prop="equipmentManufacturerGroup" label="分组" width="140" />
            <el-table-column prop="contractUserName" label="联系人" width="120" />
            <el-table-column prop="contractTel" label="联系电话" width="150" />
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.limit"
              :page-sizes="[10, 20, 50, 100]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handlePageChange"
            />
          </div>
        </div>
      </div>

      <template #footer>
        <el-button @click="visible = false">
          取消
        </el-button>
        <el-button type="primary" :disabled="!selectedItem" @click="confirmPick">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.selector-container {
  display: flex;
  gap: 20px;
  height: 420px;
}

.left-panel {
  width: 280px;
  flex-shrink: 0;
}

.right-panel {
  flex: 1;
  min-width: 0; // 防止右侧内容超出弹窗
}

.panel-header {
  display: flex;
  align-items: center;
  font-weight: 600;
}

.group-list {
  height: 100%;
  overflow-y: auto;
}

.group-item {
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

.dialog-toolbar {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.search-input {
  width: 240px;
}

.manufacturer-table {
  margin-bottom: 12px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
  margin-bottom: 12px; // 与底部按钮留出间距
}
</style>
