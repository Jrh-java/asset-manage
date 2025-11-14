<script setup lang="ts">
import type { RepairApplicationItem, RepairApplicationPageParams, RepairApplicationPageResult } from "@/pages/equipment-repair/fault-report/apis"
import RepairOrderProcessDialog from "@/pages/equipment-repair/components/RepairOrderProcessDialog.vue"
import { getRepairApplicationPage } from "@/pages/equipment-repair/fault-report/apis"

const searchKey = ref("")
const faultLevelFilter = ref<"all" | "1" | "2" | "3" | "4">("all")
const loading = ref(false)
const tableData = ref<RepairApplicationItem[]>([])
const page = ref(1)
const limit = ref(10)
const total = ref(0)

// 工单处理弹窗
const processVisible = ref(false)
const currentOrder = ref<RepairApplicationItem | null>(null)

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

// 已移除 getFaultLevelText，直接显示后端返回的中文故障等级
function getFaultLevelTagType(lvl: unknown): "danger" | "warning" | "info" | "success" | undefined {
  const v = normalizeFaultLevel(lvl)
  if (v === "4") return "danger"
  if (v === "1") return "warning"
  if (v === "2") return "info"
  if (v === "3") return "success"
  return undefined
}
// 已改为直接使用 isHalt 字段进行展示
function formatDate(value: unknown): string {
  const v = value as string | undefined
  if (!v) return "-"
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v
  if (/^\d{4}\s\d{2}\s\d{2}$/.test(v)) return v.replace(/\s+/g, "-")
  return String(v)
}
// 移除旧的工单状态映射函数，直接使用后端字段 dispatchWork 展示

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    const params: RepairApplicationPageParams = {
      page: page.value,
      limit: limit.value,
      key: searchKey.value || undefined,
      flowStatus: "3",
      dispatchWork: "T",
      userType: "2"
    }
    const fl = faultLevelFilter.value
    if (fl !== "all") params.faultLevel = fl
    const resp = await getRepairApplicationPage(params)
    const data: RepairApplicationPageResult = (resp.result as RepairApplicationPageResult) || { records: [], total: 0, size: limit.value, current: page.value, pages: 1 }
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

function handleProcess(row: RepairApplicationItem): void {
  currentOrder.value = row
  processVisible.value = true
}

function handleSubmitted(payload: unknown): void {
  // 此处可对接后端提交接口；当前先提示成功
  console.log("工单处理提交:", payload)
  ElMessage.success("工单处理提交成功")
}

onMounted(() => {
  fetchList()
})

// 弹窗关闭（提交或取消）后刷新当前分页列表，并清空当前工单
watch(processVisible, (visible) => {
  if (!visible) {
    fetchList()
    currentOrder.value = null
  }
})
</script>

<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">委外维修工单</span>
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
        <!-- <el-table-column label="报修部门" min-width="120">
          <template #default="{ row }">{{ row.deptName ?? row.applyDeptName ?? '-' }}</template>
        </el-table-column> -->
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
        <el-table-column label="维修供应商" min-width="150">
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
        <!-- 完成时间列：统一使用 formatDate 格式化显示，后端可能返回 null/空字符串时显示 '-' -->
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
            <!-- finishTime 不为空时隐藏按钮；为空或 null 时显示按钮（保持与数据同步） -->
            <el-button
              v-if="(row as any).finishTime == null || (row as any).finishTime === ''"
              type="primary"
              size="small"
              @click="handleProcess(row)"
            >
              工单处理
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
      <!-- 维修工单处理弹窗 -->
      <RepairOrderProcessDialog v-model="processVisible" :order="currentOrder ?? undefined" @submitted="handleSubmitted" />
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
