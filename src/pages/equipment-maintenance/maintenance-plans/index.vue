<template>
  <div class="maintenance-plans page-container">
    <el-card shadow="never" class="plans-card">
      <template #header>
        <div class="card-header">
          <span>保养计划</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="toCreate">新增计划</el-button>
          </div>
        </div>
      </template>

      <div class="toolbar">
        <el-input
          v-model="query.key"
          placeholder="计划名称/计划编号/年度"
          clearable
          @keyup.enter="handleSearch"
          class="toolbar-item"
        >
          <template #append>
            <el-button @click="handleSearch">查询</el-button>
          </template>
        </el-input>

        <el-select
          v-model="query.excuteStatus"
          placeholder="显示：全部状态"
          clearable
          class="toolbar-item"
          @change="handleStatusChange"
        >
          <el-option label="待执行" :value="1" />
          <el-option label="执行中" :value="2" />
          <el-option label="已停止" :value="3" />
        </el-select>
      </div>

      <div class="table-wrapper">
        <el-table :data="tableData" border stripe v-loading="loading" class="plans-table">
          <el-table-column prop="planName" label="计划名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="planNo" label="计划编号" min-width="140" show-overflow-tooltip />
          <el-table-column prop="planYear" label="保养年度" min-width="120" sortable />
          <el-table-column prop="maintenanceLevel" label="保养层级" min-width="120" />
          <el-table-column prop="maintenanceType" label="保养方式" min-width="120" />
          <el-table-column prop="maintenanceDate" label="保养开始日期" min-width="140" sortable />
          <el-table-column prop="deviceName" label="保养设备" min-width="160" show-overflow-tooltip />
          <el-table-column prop="maintenanceItems" label="保养项目" min-width="220" show-overflow-tooltip />
          <el-table-column prop="remarks" label="备注" min-width="160" show-overflow-tooltip />
          <el-table-column label="计划状态" min-width="120">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row.excuteStatus)">{{ statusLabel(row.excuteStatus) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="crtName" label="创建人" min-width="120" />
          <el-table-column prop="crtTime" label="创建时间" min-width="160" sortable />
        </el-table>
      </div>

      <div class="table-footer">
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import type { ApiResponse } from "@/http/api/types"
import { Plus } from "@element-plus/icons-vue"
import { request } from "@/http/axios"

defineOptions({ name: "MaintenancePlans" })

interface MaintenancePlan {
  id?: string
  planName?: string
  planNo?: string
  planYear?: string | number
  maintenanceLevel?: string
  maintenanceType?: string
  maintenanceDate?: string
  deviceName?: string
  maintenanceItems?: string
  remarks?: string
  excuteStatus?: number | string
  crtName?: string
  crtTime?: string
}

interface MaintenancePlanPageResult {
  records?: MaintenancePlan[]
  total?: number
  totalCount?: number
  pageNo?: number
  pageSize?: number
  currPage?: number
}

const router = useRouter()
const loading = ref(false)
const tableData = ref<MaintenancePlan[]>([])

const query = reactive<{ key: string; excuteStatus?: number | undefined }>({ key: "", excuteStatus: undefined })
const pagination = reactive({ pageNo: 1, pageSize: 10, total: 0 })

async function fetchList() {
  loading.value = true
  try {
    const resp = await request<ApiResponse<MaintenancePlanPageResult>>({
      url: "/manufacturer/eamMaintenancePlanInfo/page",
      method: "get",
      params: {
        pageNo: pagination.pageNo,
        pageSize: pagination.pageSize,
        excuteStatus: query.excuteStatus,
        key: query.key || undefined
      }
    })
    const result = (resp as any)?.result ?? {}
    const list: MaintenancePlan[] = Array.isArray(result.records) ? result.records : []
    tableData.value = list
    pagination.total = result.total ?? result.totalCount ?? list.length ?? 0
    pagination.pageNo = result.pageNo ?? result.currPage ?? pagination.pageNo
    pagination.pageSize = result.pageSize ?? pagination.pageSize
  } catch (error) {
    console.error("获取保养计划失败", error)
    ElMessage.error("获取保养计划失败")
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.pageNo = 1
  fetchList()
}

function handleStatusChange() {
  pagination.pageNo = 1
  fetchList()
}

function handlePageChange(page: number) {
  pagination.pageNo = page
  fetchList()
}

function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.pageNo = 1
  fetchList()
}

function statusLabel(v: any): string {
  const n = Number(v)
  return n === 1 ? "待执行" : n === 2 ? "执行中" : n === 3 ? "已停止" : String(v ?? "")
}

function statusTagType(v: any): "success" | "info" | "warning" | "danger" | undefined {
  const n = Number(v)
  if (n === 1) return "warning"
  if (n === 2) return "success"
  if (n === 3) return "danger"
  return undefined
}

function toCreate() {
  router.push({ path: "/equipment-maintenance/maintenance-plans", query: { action: "create" } })
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped lang="scss">
.page-container {
  padding: 16px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 16px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.toolbar-item {
  max-width: 320px;
}

.table-wrapper {
  overflow: auto;
}

.plans-table {
  min-width: 1200px;
}

.table-footer {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0;
}
</style>