<script setup lang="ts">
import type {
  RepairApplicationItem,
  RepairApplicationPageParams,
  RepairApplicationPageResult
} from "@/pages/equipment-repair/fault-report/apis"
import { getRepairApplicationPage } from "@/pages/equipment-repair/fault-report/apis"
import RepairRecordDetailDialog from "./components/RepairRecordDetailDialog.vue"

const searchKey = ref("")
const faultLevelFilter = ref<"all" | "1" | "2" | "3" | "4">("all")
const loading = ref(false)
const tableData = ref<RepairApplicationItem[]>([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)

// 详情弹窗
const detailVisible = ref(false)
const selectedRecord = ref<RepairApplicationItem | null>(null)

function normalizeFaultLevel(val: unknown): "" | "1" | "2" | "3" | "4" {
  if (val == null) return ""
  const raw = String(val)
  const v = raw.toLowerCase()
  if (v === "4" || v === "urgent" || raw === "紧急") return "4"
  if (v === "1" || v === "high" || raw === "高") return "1"
  if (v === "2" || v === "medium" || raw === "中") return "2"
  if (v === "3" || v === "low" || raw === "低") return "3"
  return ""
}

function getFaultLevelTagType(lvl: unknown): "danger" | "warning" | "info" | "success" | undefined {
  const v = normalizeFaultLevel(lvl)
  if (v === "4") return "danger"
  if (v === "1") return "warning"
  if (v === "2") return "info"
  if (v === "3") return "success"
  return undefined
}

function formatDate(value: unknown): string {
  const v = value as string | undefined
  if (!v) return "-"
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v
  if (/^\d{4}\s\d{2}\s\d{2}$/.test(v)) return v.replace(/\s+/g, "-")
  return String(v)
}

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    const params: RepairApplicationPageParams = {
      page: page.value,
      limit: limit.value,
      key: searchKey.value || undefined,
      flowStatus: "3",
      dispatchWork: "T"
    }
    const fl = faultLevelFilter.value
    if (fl !== "all") params.faultLevel = fl
    const resp = await getRepairApplicationPage(params)
    const data: RepairApplicationPageResult = (resp.result as RepairApplicationPageResult) || {
      records: [],
      total: 0,
      size: limit.value,
      current: page.value,
      pages: 1
    }
    tableData.value = data.records || []
    total.value = Number(data.total || 0)
  } catch (e) {
    ElMessage.error("列表加载失败")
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
  searchKey.value = ""
  faultLevelFilter.value = "all"
  handleSearch()
}
function handleSizeChange(): void {
  page.value = 1
  fetchList()
}
function handlePageChange(): void {
  fetchList()
}

function handleDetail(row: RepairApplicationItem): void {
  selectedRecord.value = row
  detailVisible.value = true
}

onMounted(() => {
  fetchList()
})

watch(detailVisible, (visible) => {
  if (!visible) {
    selectedRecord.value = null
  }
})
</script>

<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">维修记录</span>
          <div class="actions">
            <el-input
              v-model="searchKey"
              placeholder="关键词搜索"
              clearable
              style="width: 260px"
              @keyup.enter="handleSearch"
            />
            <el-select v-model="faultLevelFilter" placeholder="故障等级" style="width: 160px" @change="handleSearch">
              <el-option label="全部" value="all" />
              <el-option label="紧急" value="4" />
              <el-option label="高" value="1" />
              <el-option label="中" value="2" />
              <el-option label="低" value="3" />
            </el-select>
            <el-button type="primary" @click="handleSearch">
              搜索
            </el-button>
            <el-button @click="handleReset">
              重置
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" border>
        <el-table-column prop="repairNo" label="报修单号" min-width="110" />
        <el-table-column prop="repairName" label="报修名称" min-width="160" />
        <el-table-column prop="crtName" label="报修人" min-width="100" />
        <el-table-column label="故障时间" min-width="160">
          <template #default="{ row }">
            {{ formatDate(row.occurTime) }}
          </template>
        </el-table-column>
        <el-table-column label="故障等级" min-width="100">
          <template #default="{ row }">
            <el-tag :type="getFaultLevelTagType(row.faultLevel)">
              {{ row.faultLevel ?? '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="是否停机" min-width="100">
          <template #default="{ row }">
            {{ row.isHalt === '否' ? '否' : (row.isHalt === '是' ? '是' : (row.isHalt == null || row.isHalt === '' ? '-' : String(row.isHalt))) }}
          </template>
        </el-table-column>
        <el-table-column prop="deviceName" label="设备名称" min-width="140" />
        <el-table-column label="设备编号" min-width="120">
          <template #default="{ row }">
            {{ row.deviceNo ?? row.deviceModel ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="deviceType" label="设备类型" min-width="120" />
        <el-table-column label="维修相关人员" min-width="150">
          <template #default="{ row }">
            {{ row.userNames ?? row.repairSupplierName ?? '-' }}
          </template>
        </el-table-column>
        <el-table-column label="预计维修日期" min-width="140">
          <template #default="{ row }">
            {{ formatDate(row.dealTime) }}
          </template>
        </el-table-column>

        <el-table-column label="分派时间" min-width="160">
          <template #default="{ row }">
            {{ formatDate(row.punishTime) }}
          </template>
        </el-table-column>
        <el-table-column label="完成时间" min-width="160">
          <template #default="{ row }">
            {{ formatDate((row as any).finishTime) }}
          </template>
        </el-table-column>
        <el-table-column label="工单状态" min-width="100">
          <template #default="{ row }">
            {{ String(row.dispatchWork ?? '-') }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="120" align="center">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleDetail(row)"
            >
              详情
            </el-button>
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

      <RepairRecordDetailDialog v-model="detailVisible" :record="selectedRecord ?? undefined" />
    </el-card>
  </div>
</template>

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
