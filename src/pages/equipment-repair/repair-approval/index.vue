<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">报修审批</span>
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
        <el-table-column label="报修人" min-width="100">
          <template #default="{ row }">{{ row.crtName ?? row.crtUser ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="报修时间" min-width="160">
          <template #default="{ row }">{{ formatDate(row.crtTime) }}</template>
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
        <el-table-column label="操作" fixed="right" min-width="180">
          <template #default="{ row }">
            <el-button type="success" link @click="handleApprove(row)">通过</el-button>
            <el-divider direction="vertical" />
            <el-button type="danger" link @click="handleReject(row)">驳回</el-button>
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
  </div>
</template>

<script setup lang="ts">
import type { RepairApplicationItem, RepairApplicationPageParams, RepairApplicationPageResult } from '@/pages/equipment-repair/fault-report/apis'
import { getRepairApplicationPage } from '@/pages/equipment-repair/fault-report/apis'

defineOptions({ name: 'RepairApproval' })

const searchKey = ref('')
const loading = ref(false)
const tableData = ref<RepairApplicationItem[]>([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)

function normalizeFaultLevel(val: unknown): '' | '1' | '2' | '3' | '4' {
  if (val == null) return ''
  const raw = String(val)
  const v = raw.toLowerCase()
  if (v === '4' || v === 'urgent' || raw === '紧急') return '4'
  if (v === '1' || v === 'high' || raw === '高') return '1'
  if (v === '2' || v === 'medium' || raw === '中') return '2'
  if (v === '3' || v === 'low' || raw === '低') return '3'
  return ''
}
// 已移除 getFaultLevelText，直接显示后端返回的中文故障等级
function getFaultLevelTagType(lvl: unknown): 'danger' | 'warning' | 'info' | 'success' | undefined {
  const v = normalizeFaultLevel(lvl)
  if (v === '4') return 'danger'
  if (v === '1') return 'warning'
  if (v === '2') return 'info'
  if (v === '3') return 'success'
  return undefined
}
// 已改为直接使用 isHalt 字段进行展示
function formatDate(value: unknown): string {
  const v = value as string | undefined
  if (!v) return '-'
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v
  if (/^\d{4}\s\d{2}\s\d{2}$/.test(v)) return v.replace(/\s+/g, '-')
  return String(v)
}

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    const params: RepairApplicationPageParams = {
      page: page.value,
      limit: limit.value,
      key: searchKey.value || undefined,
      dispatchWork: 'F',
      flowStatus: '1'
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

function handleApprove(row: RepairApplicationItem): void {
  ElMessageBox.confirm(`确认通过报修：${row.repairName ?? row.repairNo ?? row.id}?`, '审批确认', {
    type: 'success'
  }).then(() => {
    ElMessage.success('已通过')
  }).catch(() => {})
}

function handleReject(row: RepairApplicationItem): void {
  ElMessageBox.confirm(`确认驳回报修：${row.repairName ?? row.repairNo ?? row.id}?`, '审批确认', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('已驳回')
  }).catch(() => {})
}

onMounted(() => {
  fetchList()
})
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