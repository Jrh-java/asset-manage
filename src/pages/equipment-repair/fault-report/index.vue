<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">故障报修</span>
          <el-button type="primary" @click="handleAdd">新增故障报修</el-button>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-container">
        <el-form :model="searchParams" inline>
          <el-form-item label="关键词">
            <el-input
              v-model="searchParams.key"
              placeholder="请输入维修名称或单号"
              clearable
              style="width: 240px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchParams.flowStatus"
              placeholder="请选择状态"
              clearable
              style="width: 160px"
            >
              <el-option label="待审批" :value="1" />
              <el-option label="审批中" :value="2" />
              <el-option label="审批通过" :value="3" />
              <el-option label="撤销" :value="4" />
              <el-option label="驳回" :value="5" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域（对齐审批页列与样式） -->
      <el-table :data="tableData" border v-loading="loading" style="width: 100%">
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
        <el-table-column label="设备类型" min-width="120">
          <template #default="{ row }">{{ (row as any).deviceType ?? row.deviceTypeName ?? '-' }}</template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 弹窗组件挂载在页面根容器下 -->
    <AddFaultReportDialog
      v-model:visible="dialogVisible"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script setup lang="ts">
// 导入私有 API（类型优先于值导入）
import type { RepairApplicationItem, RepairApplicationPageResult } from '@/pages/equipment-repair/fault-report/apis'
import { getRepairApplicationPage } from '@/pages/equipment-repair/fault-report/apis'
// 组件导入（值导入放在类型导入之后）
import AddFaultReportDialog from './components/AddFaultReportDialog.vue'

// 搜索与分页参数类型
interface SearchParams { key: string; flowStatus?: number }
interface PaginationParams { currentPage: number; pageSize: number; total: number }

// 响应式数据（自动导入 ref/reactive/onMounted）
const loading = ref(false)
const searchParams = reactive<SearchParams>({ key: '', flowStatus: undefined })
const pagination = reactive<PaginationParams>({ currentPage: 1, pageSize: 10, total: 0 })
const tableData = ref<RepairApplicationItem[]>([])

// 弹窗显隐与交互
const dialogVisible = ref(false)
function handleAdd(): void {
  dialogVisible.value = true
}
function handleDialogSuccess(): void {
  dialogVisible.value = false
  loadData()
}

// （移除未使用的空值处理方法 safeString，避免未使用变量告警）

// 日期格式化：YYYY-MM-DD HH:mm:ss
function formatDate(input: unknown): string {
  if (input === null || input === undefined || input === '') return '-'
  const s = String(input)
  const re = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/
  if (re.test(s)) return s
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// （去除状态列）无需状态标签映射，避免未使用函数引发校验告警

// 直接使用后端返回的中文故障等级显示（紧急/高/中/低）
function getFaultLevelTagType(lvl: unknown): 'danger' | 'warning' | 'info' | 'success' | undefined {
  const v = String(lvl ?? '').trim()
  if (v === '紧急' || v === '4' || v.toLowerCase() === 'urgent') return 'danger'
  if (v === '高' || v === '1' || v.toLowerCase() === 'high') return 'warning'
  if (v === '中' || v === '2' || v.toLowerCase() === 'medium') return 'info'
  if (v === '低' || v === '3' || v.toLowerCase() === 'low') return 'success'
  return undefined
}
// 已改为直接使用 isHalt 字段进行展示

// 加载数据
async function loadData(): Promise<void> {
  loading.value = true
  try {
    const res = await getRepairApplicationPage({
      page: pagination.currentPage,
      limit: pagination.pageSize,
      key: searchParams.key || undefined,
      flowStatus: typeof searchParams.flowStatus === 'number' ? searchParams.flowStatus : undefined
    })
    const data: RepairApplicationPageResult | undefined = res?.result
    tableData.value = data?.records || []
    pagination.total = data?.total || 0
  } catch (error) {
    console.error('加载维修申请分页失败:', error)
    ElMessage.error('加载列表失败')
  } finally {
    loading.value = false
  }
}

// 交互函数（使用 function 声明以通过顶层函数检查）
function handleSearch(): void {
  pagination.currentPage = 1
  loadData()
}
function handleReset(): void {
  searchParams.key = ''
  searchParams.flowStatus = undefined
  handleSearch()
}
function handleSizeChange(size: number): void {
  pagination.pageSize = size
  loadData()
}
function handleCurrentChange(page: number): void {
  pagination.currentPage = page
  loadData()
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.page-container {
  padding: 20px;
}
.page-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .card-title {
    font-size: 18px;
    font-weight: 600;
  }
}

.search-container {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>