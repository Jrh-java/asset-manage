<script setup lang="ts">
import type { FormInstance, FormRules, TableColumnCtx } from "element-plus"
import type { MaintenanceItem, MaintenanceItemPageParams, MaintenanceItemSaveParams } from "@/http/api/maintenance-items"
import type { SupplierGroupData, SupplierGroupFormData } from "@/http/api/supplier"
import { Plus } from "@element-plus/icons-vue"
import { deleteMaintenanceItems, getMaintenanceItemDetail, getMaintenanceItemsPage, saveMaintenanceItem, updateMaintenanceItem } from "@/http/api/maintenance-items"
import { createSupplierGroup, deleteSupplierGroup, getSupplierGroupList, updateSupplierGroup } from "@/http/api/supplier"
import CreateMaintenanceItemDialog from "./components/CreateMaintenanceItemDialog.vue"

defineOptions({ name: "MaintenanceItems" })

// 常量：保养模块功能类型
const FUNCTION_TYPE = 5 as const

// 左侧分组列表数据结构（与供应商左侧样式一致）
interface GroupItem {
  id: string
  name: string
}

const loading = ref(false)
const saving = ref(false)
const groupItems = ref<GroupItem[]>([])
const selectedGroupId = ref<string>("")
const pagination = reactive({ pageNo: 1, pageSize: 999, total: 0 })
const isEditGroup = ref(false)
const currentGroup = ref<GroupItem | null>(null)
const contextMenuVisible = ref(false)
const contextMenuPosition = reactive({ x: 0, y: 0 })
const deleteDialogVisible = ref(false)

async function fetchGroupList() {
  loading.value = true
  try {
    const resp = await getSupplierGroupList({
      pageNo: pagination.pageNo,
      pageSize: pagination.pageSize,
      functionType: FUNCTION_TYPE
    })

    const result = (resp as any)?.result ?? {}
    const list: SupplierGroupData[] = Array.isArray(result.list) ? result.list : []

    groupItems.value = list.map(item => ({ id: item.id, name: item.typeName }))

    // 兼容分页字段
    pagination.total = result.total ?? result.totalCount ?? list.length ?? 0
    pagination.pageNo = result.pageNo ?? result.currPage ?? pagination.pageNo
    pagination.pageSize = result.pageSize ?? pagination.pageSize

    // 初次加载选中第一个分组
    if (!selectedGroupId.value && groupItems.value.length > 0) {
      selectedGroupId.value = groupItems.value[0].id
      itemsPagination.pageNo = 1
      fetchItems()
    }
  } catch (error) {
    console.error("获取保养项目分组失败:", error)
    ElMessage.error("获取保养项目分组失败")
  } finally {
    loading.value = false
  }
}

function selectGroup(groupId: string) {
  selectedGroupId.value = groupId
  // 切换分组时重置右侧分页并拉取数据
  itemsPagination.pageNo = 1
  fetchItems()
}

// 已移除左侧分页控件，避免未使用的函数

// 新增分组弹窗
const groupDialogVisible = ref(false)
const groupFormRef = ref<FormInstance | null>(null)
const groupForm = reactive({ name: "" })
const groupRules: FormRules = {
  name: [{ required: true, message: "请输入分组名称", trigger: "blur" }]
}

function handleAddGroup() {
  groupForm.name = ""
  groupDialogVisible.value = true
  isEditGroup.value = false
}

async function handleSaveGroup() {
  try {
    await groupFormRef.value?.validate()
    saving.value = true

    const data: SupplierGroupFormData = {
      typeName: groupForm.name,
      functionType: FUNCTION_TYPE
    }

    if (isEditGroup.value && currentGroup.value) {
      const res = await updateSupplierGroup({ ...data, id: currentGroup.value.id })
      const ok = (((res as any)?.code === 200) || ((res as any)?.code === 0))
      if (ok) {
        ElMessage.success("更新分组成功")
        groupDialogVisible.value = false
        await fetchGroupList()
      } else {
        ElMessage.error("更新分组失败")
      }
    } else {
      const res = await createSupplierGroup(data)
      const ok = (((res as any)?.code === 200) || ((res as any)?.code === 0))
      if (ok) {
        ElMessage.success("新增分组成功")
        groupDialogVisible.value = false
        // 刷新列表
        await fetchGroupList()
      } else {
        ElMessage.error("新增分组失败")
      }
    }
  } catch (e) {
    // 表单校验失败或接口异常
    if (e) console.warn(e)
  } finally {
    saving.value = false
  }
}

function showContextMenu(event: MouseEvent, group: GroupItem) {
  currentGroup.value = group
  contextMenuPosition.x = event.clientX
  contextMenuPosition.y = event.clientY
  contextMenuVisible.value = true
}

function hideContextMenu() {
  contextMenuVisible.value = false
}

function handleEditGroup() {
  if (currentGroup.value) {
    isEditGroup.value = true
    groupForm.name = currentGroup.value.name
    groupDialogVisible.value = true
    contextMenuVisible.value = false
  }
}

function handleDeleteGroup() {
  if (currentGroup.value) {
    deleteDialogVisible.value = true
    contextMenuVisible.value = false
  }
}

async function confirmDelete() {
  if (!currentGroup.value) return
  saving.value = true
  try {
    const res = await deleteSupplierGroup([currentGroup.value.id])
    const ok = (((res as any)?.code === 200) || ((res as any)?.code === 0))
    if (ok) {
      ElMessage.success("删除成功")
      // 如果删除的是当前选中分组，重置选中
      if (selectedGroupId.value === currentGroup.value.id) {
        selectedGroupId.value = ""
      }
      await fetchGroupList()
    } else {
      ElMessage.error("删除失败")
    }
  } finally {
    saving.value = false
    deleteDialogVisible.value = false
  }
}

function cancelDelete() {
  deleteDialogVisible.value = false
}

const contextMenuStyle = computed(() => ({
  left: `${contextMenuPosition.x}px`,
  top: `${contextMenuPosition.y}px`
}))

// 右侧：保养项目分页与数据
const itemsLoading = ref(false)
const items = ref<MaintenanceItem[]>([])
const itemsPagination = reactive({ pageNo: 1, pageSize: 10, total: 0 })

const selectedGroupName = computed(() => {
  const g = groupItems.value.find(i => i.id === selectedGroupId.value)
  return g?.name || ""
})

interface TableCol {
  prop: string
  label: string
  minWidth?: number
  formatter?: (row: any, column: TableColumnCtx<any>, cellValue: any, index: number) => any
}

function formatJudgmentCriteria(_row: any, _column: TableColumnCtx<any>, cellValue: any): string {
  const v = Number(cellValue)
  if (Number.isNaN(v)) return String(cellValue ?? "")
  return v === 1 ? "直接确认" : v === 2 ? "填写值" : String(cellValue ?? "")
}
function formatStandardUpper(row: any): string {
  const v = row?.standardUpper ?? row?.standardUpperLimit
  return v == null ? "" : String(v)
}

function formatStandardLower(row: any): string {
  const v = row?.standardLower ?? row?.standardLowerLimit
  return v == null ? "" : String(v)
}

function formatExecutorName(row: any): string {
  const v = row?.excutorName ?? row?.executorName
  return v == null ? "" : String(v)
}

const fixedColumns: TableCol[] = [
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "inspectionMethod", label: "检验方法", minWidth: 140 },
  { prop: "inspectionTool", label: "检验工具", minWidth: 140 },
  { prop: "inspectionBanlance", label: "检验标准", minWidth: 140 },
  { prop: "judgmentCriteria", label: "判断标准", minWidth: 120, formatter: formatJudgmentCriteria },
  { prop: "standardUpper", label: "标准上限", minWidth: 140, formatter: row => formatStandardUpper(row) },
  { prop: "standardLower", label: "标准下限", minWidth: 140, formatter: row => formatStandardLower(row) },
  { prop: "excutorName", label: "执行人", minWidth: 120, formatter: row => formatExecutorName(row) },
  { prop: "remarks", label: "备注", minWidth: 160 }
]

const tableColumns = computed(() => fixedColumns)

async function fetchItems() {
  if (!selectedGroupId.value) {
    items.value = []
    itemsPagination.total = 0
    return
  }
  itemsLoading.value = true
  try {
    const resp = await getMaintenanceItemsPage({
      pageNo: itemsPagination.pageNo,
      pageSize: itemsPagination.pageSize,
      functionTypeId: selectedGroupId.value
    } as MaintenanceItemPageParams)
    const result = (resp as any)?.result ?? {}
    const list: MaintenanceItem[] = Array.isArray(result.list) ? result.list : []
    items.value = list
    itemsPagination.total = result.total ?? result.totalCount ?? list.length ?? 0
    itemsPagination.pageNo = result.pageNo ?? result.currPage ?? itemsPagination.pageNo
    itemsPagination.pageSize = result.pageSize ?? itemsPagination.pageSize
  } catch (error) {
    console.error("获取保养项目失败", error)
    ElMessage.error("获取保养项目失败")
  } finally {
    itemsLoading.value = false
  }
}

function _handleItemsPageChange(page: number) {
  itemsPagination.pageNo = page
  fetchItems()
}

function _handleItemsSizeChange(size: number) {
  itemsPagination.pageSize = size
  itemsPagination.pageNo = 1
  fetchItems()
}

// 新增/编辑弹窗
const createDialogVisible = ref(false)
const dialogInitialData = ref<Partial<MaintenanceItemSaveParams> | undefined>(undefined)
const saveLoading = ref(false)

function openCreateItem() {
  dialogInitialData.value = undefined
  createDialogVisible.value = true
}

async function openEditItem(row: MaintenanceItem) {
  try {
    const resp = await getMaintenanceItemDetail(String(row.id ?? ""))
    const detail = (resp as any)?.result ?? {}
    dialogInitialData.value = {
      id: String(detail.id ?? row.id ?? ""),
      itemName: String((detail.itemName ?? row.itemName ?? "") as string),
      inspectionMethod: String((detail.inspectionMethod ?? row.inspectionMethod ?? "") as string),
      inspectionTool: String((detail.inspectionTool ?? row.inspectionTool ?? "") as string),
      inspectionBanlance: String((detail.inspectionBanlance ?? row.inspectionBanlance ?? "") as string),
      judgmentCriteria: Number((detail.judgmentCriteria ?? row.judgmentCriteria ?? 1) as number),
      functionTypeId: selectedGroupId.value,
      functionTypeName: selectedGroupName.value,
      // 使用 Limit 字段，兼容旧字段作为回退
      standardUpperLimit: (detail as any).standardUpperLimit ?? (detail as any).standardUpper ?? (row as any).standardUpperLimit ?? (row as any).standardUpper,
      standardLowerLimit: (detail as any).standardLowerLimit ?? (detail as any).standardLower ?? (row as any).standardLowerLimit ?? (row as any).standardLower,
      // 兼容后端可能返回的 excutorId/excutorName 命名
      excutorId: String(((detail as any).excutorId ?? (detail as any).executorId ?? (row as any).excutorId ?? (row as any).executorId ?? "") as string),
      excutorName: String(((detail as any).excutorName ?? (detail as any).executorName ?? (row as any).excutorName ?? (row as any).executorName ?? "") as string),
      remarks: String((detail.remarks ?? row.remarks ?? "") as string)
    }
    createDialogVisible.value = true
  } catch (error) {
    console.error("获取保养项目详情失败", error)
    ElMessage.error("获取保养项目详情失败")
  }
}

async function handleDialogSubmit(payload: MaintenanceItemSaveParams) {
  if (!payload.functionTypeId || !payload.functionTypeName) {
    ElMessage.error("缺少分组信息")
    return
  }
  saveLoading.value = true
  try {
    let resp
    if (payload.id) {
      resp = await updateMaintenanceItem(payload as MaintenanceItemSaveParams & { id: string })
    } else {
      resp = await saveMaintenanceItem(payload)
    }
    const ok = (((resp as any)?.code === 200) || ((resp as any)?.code === 0) || (resp as any)?.success === true)
    if (ok) {
      ElMessage.success(payload.id ? "编辑成功" : "新增成功")
      createDialogVisible.value = false
      // 刷新当前分页数据
      fetchItems()
    } else {
      ElMessage.error((resp as any)?.message || "保存失败")
    }
  } catch (error) {
    console.error("保存保养项目失败", error)
    ElMessage.error("保存保养项目失败")
  } finally {
    saveLoading.value = false
  }
}

async function handleDeleteItem(row: MaintenanceItem) {
  const id = String(row.id || "")
  if (!id) {
    ElMessage.error("缺少保养项目ID")
    return
  }
  try {
    await ElMessageBox.confirm("确定删除该保养项目吗？删除后不可恢复。", "删除确认", { type: "warning" })
    const resp = await deleteMaintenanceItems([id])
    const ok = (((resp as any)?.code === 200) || ((resp as any)?.code === 0) || (resp as any)?.success === true)
    if (ok) {
      ElMessage.success("删除成功")
      fetchItems()
    } else {
      ElMessage.error((resp as any)?.message || "删除失败")
    }
  } catch (error) {
    if (String(error).includes("cancel")) return
    console.error("删除保养项目失败", error)
    ElMessage.error("删除保养项目失败")
  }
}

onMounted(() => {
  document.addEventListener("click", hideContextMenu)
  fetchGroupList()
  fetchItems()
})

onUnmounted(() => {
  document.removeEventListener("click", hideContextMenu)
})
</script>

<template>
  <div class="maintenance-items">
    <div class="layout-container">
      <!-- 左侧分组面板（参考供应商页面左侧样式） -->
      <div class="left-panel">
        <el-card class="group-panel" shadow="never">
          <template #header>
            <div class="panel-header">
              <span>保养项目分组</span>
              <el-button type="primary" size="small" :icon="Plus" @click="handleAddGroup">
                新增分组
              </el-button>
            </div>
          </template>

          <div class="group-list" v-loading="loading">
            <div
              v-for="group in groupItems"
              :key="group.id"
              class="group-item"
              :class="{ active: selectedGroupId === group.id }"
              @click="selectGroup(group.id)"
              @contextmenu.prevent="showContextMenu($event, group)"
            >
              <span>{{ group.name }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧内容：保养项目列表与新增 -->
      <div class="right-panel">
        <el-card shadow="never" class="items-panel">
          <template #header>
            <div class="card-header">
              <span>保养项目</span>
              <div class="header-actions">
                <el-button type="primary" :icon="Plus" @click="openCreateItem" :disabled="!selectedGroupId">
                  新增保养项目
                </el-button>
              </div>
            </div>
          </template>

          <div class="table-container">
            <el-table :data="items" border stripe v-loading="itemsLoading" class="items-table">
              <el-table-column
                v-for="col in tableColumns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
                :formatter="col.formatter"
              />
              <el-table-column label="操作" fixed="right" width="140">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="openEditItem(row)">
                    编辑
                  </el-button>
                  <el-button type="danger" link size="small" @click="handleDeleteItem(row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div class="table-footer">
            <el-pagination
              v-model:current-page="itemsPagination.pageNo"
              v-model:page-size="itemsPagination.pageSize"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              :total="itemsPagination.total"
              @size-change="_handleItemsSizeChange"
              @current-change="_handleItemsPageChange"
            />
          </div>
        </el-card>
      </div>
    </div>

    <!-- 新增分组弹窗 -->
    <el-dialog v-model="groupDialogVisible" title="新增分组" width="420px" :close-on-click-modal="false">
      <el-form ref="groupFormRef" :model="groupForm" :rules="groupRules" label-width="88px">
        <el-form-item label="分组名称" prop="name">
          <el-input v-model="groupForm.name" placeholder="请输入分组名称" maxlength="30" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="groupDialogVisible = false">
            取消
          </el-button>
          <el-button type="primary" :loading="saving" @click="handleSaveGroup">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 删除确认弹窗 -->
    <el-dialog v-model="deleteDialogVisible" title="删除确认" width="420px" :close-on-click-modal="false">
      <div>确定要删除该分组吗？删除后不可恢复。</div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelDelete">
            取消
          </el-button>
          <el-button type="danger" :loading="saving" @click="confirmDelete">
            删除
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 右键菜单 -->
    <div v-if="contextMenuVisible" class="context-menu" :style="contextMenuStyle">
      <div class="context-item" @click="handleEditGroup">
        编辑
      </div>
      <div class="context-item danger" @click="handleDeleteGroup">
        删除
      </div>
    </div>
    <!-- 新增/编辑保养项目弹窗 -->
    <CreateMaintenanceItemDialog
      v-model:visible="createDialogVisible"
      :function-type-id="selectedGroupId"
      :function-type-name="selectedGroupName"
      :initial-data="dialogInitialData"
      :external-submitting="saveLoading"
      @submit="handleDialogSubmit"
    />
  </div>
</template>

<style scoped lang="scss">
.maintenance-items {
  padding: 16px;
}

.layout-container {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 16px;
  height: 100%;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}
.group-panel {
  height: 100%;
}
.group-list {
  display: flex;
  flex-direction: column;
}

.group-item {
  padding: 10px 12px;
  cursor: pointer;
  border-radius: 6px;
  transition: background-color 0.2s ease;
}

.group-item:hover {
  background-color: var(--el-fill-color-light);
}

.group-item.active {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

.group-pagination {
  margin-top: 12px;
  display: flex;
  justify-content: center;
}

.card-header {
  font-size: 16px;
  font-weight: 600;
}

.desc {
  color: var(--el-text-color-secondary);
}

.items-panel {
  height: 100%;
  :deep(.el-card__body) {
    height: calc(100% - 60px);
    display: flex;
    flex-direction: column;
  }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.items-table {
  flex: 1;
}

.table-container {
  overflow: auto;
}

/* 让横向滚动发生在表格容器内部 */
.items-table {
  min-width: 1200px;
}

.table-footer {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0;
}

.context-menu {
  position: fixed;
  z-index: 2000;
  min-width: 120px;
  background: var(--el-bg-color);
  box-shadow: var(--el-box-shadow-light);
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  overflow: hidden;
}

.context-item {
  padding: 8px 12px;
  cursor: pointer;
}

.context-item:hover {
  background-color: var(--el-fill-color-light);
}

.context-item.danger {
  color: var(--el-color-danger);
}
</style>
