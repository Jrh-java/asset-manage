<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">维修派工</span>
          <div class="actions">
            <el-input
              v-model="searchKey"
              placeholder="报修单号/报修主题"
              clearable
              style="width: 240px"
              @keyup.enter="handleSearch"
            />
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </div>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" border>
        <el-table-column prop="repairNo" label="报修单号" min-width="110" />
        <el-table-column prop="repairName" label="报修名称" min-width="160" />
        <el-table-column label="状态" min-width="100">
          <template #default="{ row }">
            <el-tag type="info">{{ getStatusText(row) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="crtName" label="报修人" min-width="100" />
        <!-- <el-table-column label="报修部门" min-width="120">
          <template #default="{ row }">{{ row.deptName ?? row.applyDeptName ?? '-' }}</template>
        </el-table-column> -->
        <el-table-column label="报修时间" min-width="160">
          <template #default="{ row }">{{ formatDate(row.crtTime) }}</template>
        </el-table-column>
        <el-table-column label="故障时间" min-width="160">
          <template #default="{ row }">{{ formatFaultDate(row.occurTime) }}</template>
        </el-table-column>
        <el-table-column label="故障等级" min-width="100">
          <template #default="{ row }">
            <el-tag :type="getFaultLevelTagType(row.faultLevel)">{{ row.faultLevel ?? '-' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="是否停机" min-width="100">
          <template #default="{ row }">{{ row.isHalt === '否' ? '否' : (row.isHalt === '是' ? '是' : (row.isHalt == null || row.isHalt === '' ? '-' : String(row.isHalt))) }}</template>
        </el-table-column>
        <el-table-column prop="deviceName" label="设备名称" min-width="140" />
        <el-table-column label="设备编号" min-width="120">
          <template #default="{ row }">{{ row.deviceNo ?? row.deviceModel ?? '-' }}</template>
        </el-table-column>
        <el-table-column prop="deviceType" label="设备类型" min-width="120" />
        <el-table-column label="操作" fixed="right" min-width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleInternalDispatch(row)">内部派工</el-button>
            <el-divider direction="vertical" />
            <el-button type="warning" link @click="handleOutsourceRepair(row)">委外维修</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="limit"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 弹窗组件集成 -->
    <InternalDispatchDialog
      v-model:visible="dispatchDialogVisible"
      :record="currentRow"
      @confirm="handleInternalConfirm"
    />

    <OutsourceRepairDialog
      v-model:visible="outsourceDialogVisible"
      :record="currentRow"
      @confirm="handleOutsourceConfirm"
    />
  </div>

</template>

<script setup lang="ts">
import type { EquipmentManufacturerData } from '@/http/api/supplier'
import type { UserInfo } from '@/http/api/system'
import type { RepairApplicationItem, RepairApplicationPageParams, RepairApplicationPageResult } from '@/pages/equipment-repair/fault-report/apis'
import { getRepairApplicationPage } from '@/pages/equipment-repair/fault-report/apis'
import { saveRepairman } from '@/pages/equipment-repair/repair-dispatch/apis'
import InternalDispatchDialog from './components/InternalDispatchDialog.vue'
import OutsourceRepairDialog from './components/OutsourceRepairDialog.vue'

const searchKey = ref('')
const loading = ref(false)
const tableData = ref<RepairApplicationItem[]>([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)

// 派工弹窗相关状态
const dispatchDialogVisible = ref(false)
const currentRow = ref<RepairApplicationItem | null>(null)
const outsourceDialogVisible = ref(false)

function getStatusText(row: RepairApplicationItem): string {
  const s = (row as any).flowStatus
  if (s === 0 || s === '0') return '待审核'
  if (s === 1 || s === '1') return '待派工'
  if (s === 2 || s === '2') return '已派工'
  if (s === 3 || s === '3') return '已完成'
  return typeof s === 'string' ? s : '-'
}

function normalizeFaultLevel(lvl: unknown): 'urgent' | 'high' | 'medium' | 'low' | 'unknown' {
  const raw = String(lvl ?? '')
  const v = raw.toLowerCase()
  // 英文/数字
  if (v === '4' || v === 'urgent') return 'urgent'
  if (v === '1' || v === 'high') return 'high'
  if (v === '2' || v === 'medium') return 'medium'
  if (v === '3' || v === 'low') return 'low'
  // 中文
  if (raw === '紧急') return 'urgent'
  if (raw === '高') return 'high'
  if (raw === '中') return 'medium'
  if (raw === '低') return 'low'
  return 'unknown'
}

// 已移除 getFaultLevelText，直接显示后端返回的中文故障等级

function getFaultLevelTagType(lvl: unknown): 'danger' | 'warning' | 'success' | 'info' {
  switch (normalizeFaultLevel(lvl)) {
    case 'urgent':
      return 'danger'
    case 'high':
      return 'warning'
    case 'medium':
      return 'info'
    case 'low':
      return 'success'
    default:
      return 'info'
  }
}

// 已改为直接使用 isHalt 字段进行展示

function formatDate(value: unknown): string {
  const v = value as string | undefined
  if (!v) return '-'
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v
  if (/^\d{4}\s\d{2}\s\d{2}$/.test(v)) return v.replace(/\s+/g, '-')
  return String(v)
}
function formatFaultDate(value: unknown): string {
  return formatDate(value)
}

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    const params: RepairApplicationPageParams = {
      page: page.value,
      limit: limit.value,
      key: searchKey.value || undefined,
      dispatchWork: 'F',
      flowStatus: '3'
    }
    const resp = await getRepairApplicationPage(params)
    const data: RepairApplicationPageResult = (resp.result as RepairApplicationPageResult) || { records: [], total: 0, size: limit.value, current: page.value, pages: 0 }
    tableData.value = data.records || []
    total.value = Number(data.total || 0)
  } catch (e) {
    ElMessage.error('列表加载失败')
    console.error(e)
  } finally {
    loading.value = false
  }
}

function handleSearch(): void {
  page.value = 1
  fetchList()
}
function handleReset(): void {
  searchKey.value = ''
  handleSearch()
}
function handleSizeChange(): void {
  page.value = 1
  fetchList()
}
function handlePageChange(): void {
  fetchList()
}

function handleInternalDispatch(row: RepairApplicationItem): void {
  currentRow.value = row
  dispatchDialogVisible.value = true
}
function handleOutsourceRepair(row: RepairApplicationItem): void {
  currentRow.value = row
  outsourceDialogVisible.value = true
}

onMounted(() => {
  fetchList()
})

// 子组件事件回调（调用派工保存接口）
async function handleInternalConfirm(payload: { record: RepairApplicationItem | null; users: UserInfo[]; planRepairDate: string }): Promise<void> {
  const repairApplicationId = String(payload.record?.id || currentRow.value?.id || '')
  const userIds = payload.users.map(u => String(u.userId || '')).filter(Boolean).join(',')
  const dealTime = payload.planRepairDate || ''

  if (!repairApplicationId) {
    ElMessage.error('缺少维修申请ID')
    return
  }
  if (!userIds) {
    ElMessage.error('请选择至少一位维修人员')
    return
  }

  try {
    const resp = await saveRepairman({
      repairApplicationId,
      userIds,
      userType: 1,
      dealTime
    })
    if (resp.success) {
      ElMessage.success('内部派工保存成功')
      dispatchDialogVisible.value = false
      fetchList()
    } else {
      ElMessage.error(resp.message || '内部派工保存失败')
    }
  } catch (error) {
    console.error('内部派工保存失败', error)
    ElMessage.error('内部派工保存失败')
  }
}

async function handleOutsourceConfirm(payload: { record: RepairApplicationItem | null; supplier: EquipmentManufacturerData; planRepairDate: string }): Promise<void> {
  const repairApplicationId = String(payload.record?.id || currentRow.value?.id || '')
  const userIds = String(payload.supplier?.id || '')
  const dealTime = payload.planRepairDate || ''

  if (!repairApplicationId) {
    ElMessage.error('缺少维修申请ID')
    return
  }
  if (!userIds) {
    ElMessage.error('请选择委外供应商')
    return
  }

  try {
    const resp = await saveRepairman({
      repairApplicationId,
      userIds,
      userType: 2,
      dealTime
    })
    if (resp.success) {
      ElMessage.success('委外维修保存成功')
      outsourceDialogVisible.value = false
      fetchList()
    } else {
      ElMessage.error(resp.message || '委外维修保存失败')
    }
  } catch (error) {
    console.error('委外维修保存失败', error)
    ElMessage.error('委外维修保存失败')
  }
}
</script>

<style scoped lang="scss">
.page-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.table-footer {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0;
}
</style>
