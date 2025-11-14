<script setup lang="ts">
import { Plus, Search } from "@element-plus/icons-vue"
import { request } from "@/http/axios"
import AddPurchaseRequestDialog from "./components/AddPurchaseRequestDialog.vue"
import type { ApiResponse, PurchaseRelationItem, PurchaseRelationPageResult } from "@/http/api/device"
import { getPurchaseRelationPage } from "@/http/api/device"

// 页面加载状态
const loading = ref(false)

// 弹窗显示状态
const addDialogVisible = ref(false)

// 搜索与筛选
const searchForm = reactive({
  keyword: "",
  storeStatus: "" as "" | number
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 表格数据
const tableData = ref<PurchaseRelationItem[]>([])
// 入库操作 loading（按行标识，使用申请ID）
const storeLoadingId = ref<string | null>(null)

// 拉取分页数据
async function fetchTableData() {
  loading.value = true
  try {
    const params = {
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      key: searchForm.keyword || undefined,
      storeStatus: typeof searchForm.storeStatus === "number" ? searchForm.storeStatus : undefined
    }
    const res = await getPurchaseRelationPage(params)
    const data: PurchaseRelationPageResult | undefined = res?.result
    const rawRecords = data?.records || []
    tableData.value = rawRecords.map(r => mergeRecord(r))
    pagination.total = data?.total || 0
  } catch (error) {
    console.error("加载采购申请分页失败:", error)
    ElMessage.error("加载列表失败")
  } finally {
    loading.value = false
  }
}

// 搜索处理
function handleSearch() {
  pagination.currentPage = 1
  fetchTableData()
}

// 状态筛选变化
function handleStoreStatusChange(val: number | "") {
  searchForm.storeStatus = val
  pagination.currentPage = 1
  fetchTableData()
}

// 获取状态文本
function getFlowStatusText(status: number | string) {
  const map: Record<string, string> = {
    "1": "待审批",
    "2": "审批中",
    "3": "审批通过",
    "4": "撤销",
    "5": "驳回"
  }
  return map[String(status)] || "未知"
}

// 获取状态标签类型
function getFlowStatusTagType(status: number | string): "primary" | "success" | "warning" | "info" | "danger" {
  const map: Record<string, "primary" | "success" | "warning" | "info" | "danger"> = {
    "1": "warning",
    "2": "primary",
    "3": "success",
    "4": "info",
    "5": "danger"
  }
  return map[String(status)] || "info"
}

// 空值处理
function safeString(val: unknown): string {
  if (val === null || val === undefined) return "-"
  if (typeof val === "string" && val.trim() === "") return "-"
  return String(val)
}

// 日期格式化：YYYY-MM-DD HH:mm:ss
function formatDate(input: unknown): string {
  if (input === null || input === undefined || input === "") return "-"
  const s = String(input)
  const re = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/
  if (re.test(s)) return s
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// 记录合并：提取扩展VO中的品牌/型号/类型
function mergeRecord(r: PurchaseRelationItem): PurchaseRelationItem {
  const ext = Array.isArray(r.eamDeviceInfoExtVOS) && r.eamDeviceInfoExtVOS.length ? r.eamDeviceInfoExtVOS[0] : undefined
  return {
    ...r,
    brandName: r.brandName ?? ext?.brandName ?? undefined,
    deviceModel: r.deviceModel ?? ext?.deviceModel ?? undefined,
    deviceType: r.deviceType ?? (ext?.deviceTypeName ?? undefined)
  }
}

// 设备信息摘要
function _getDeviceSummary(row: PurchaseRelationItem) {
  const list = row.eamDeviceInfoExtVOS || []
  if (!list.length) return "-"
  return list
    .map(item => `${item.deviceTypeName || ""}/${item.brandName || ""}/${item.deviceModel || ""}×${item.quantity ?? "-"}`)
    .join("，")
}

// 提交申请
function handleSubmitRequest(row: PurchaseRelationItem) {
  ElMessageBox.confirm(
    `确定要提交采购申请 "${row.purchaseName}" 吗？`,
    "提交确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    // TODO: 接入提交接口（此处仅演示）
    ElMessage.success("提交成功")
    // 提交后可选择刷新列表
    fetchTableData()
  }).catch(() => {
    ElMessage.info("已取消提交")
  })
}

// 分页处理
function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.currentPage = 1
  fetchTableData()
}

function handleCurrentChange(page: number) {
  pagination.currentPage = page
  fetchTableData()
}

// 入库二次确认
function handleStoreConfirm(row: PurchaseRelationItem) {
  ElMessageBox.confirm(
    `确定将采购申请 “${row.purchaseName}” 执行入库吗？`,
    "入库确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    handleStore(row)
  }).catch(() => {
    ElMessage.info("已取消入库")
  })
}

// 入库请求项与载荷类型
interface StoreRelationItem {
  deviceId: string
  deviceName: string
  purchaseCount: number
}

interface StoreRelationPayload {
  purchaseApplicationId: string
  eamPurchaseDeviceStoreRelationDTOS: StoreRelationItem[]
}

// JSON Schema（简化实现，用于本地校验清晰报错）
const _storePayloadSchema = {
  type: "object",
  required: ["purchaseApplicationId", "eamPurchaseDeviceStoreRelationDTOS"],
  properties: {
    purchaseApplicationId: { type: "string" },
    eamPurchaseDeviceStoreRelationDTOS: {
      type: "array",
      items: {
        type: "object",
        required: ["deviceId", "deviceName", "purchaseCount"],
        properties: {
          deviceId: { type: "string" },
          deviceName: { type: "string" },
          purchaseCount: { type: "number" }
        }
      }
    }
  }
} as const

function buildStorePayload(row: PurchaseRelationItem): StoreRelationPayload {
  const purchaseApplicationId = row.purchaseApplicationId
  const extList = Array.isArray(row.eamDeviceInfoExtVOS) ? row.eamDeviceInfoExtVOS : []

  // 映射扩展VO为设备入库项；若扩展为空则退化为单条（向后兼容）
  const items: StoreRelationItem[] =
    extList.length > 0
      ? extList.map(ext => {
          const count = Number(ext?.quantity)
          return {
            deviceId: String(row.deviceId || "").trim(),
            deviceName: String(row.deviceName || "").trim(),
            purchaseCount: Number.isFinite(count) && count > 0 ? count : 1
          }
        })
      : [{
          deviceId: String(row.deviceId || "").trim(),
          deviceName: String(row.deviceName || "").trim(),
          purchaseCount: 1
        }]

  // 过滤缺少必填字段的项（保底至少一条有效项）
  const validItems = items.filter(it => it.deviceId && it.deviceName)

  return {
    purchaseApplicationId,
    eamPurchaseDeviceStoreRelationDTOS: validItems.length > 0 ? validItems : [{
      deviceId: String(row.deviceId || "").trim(),
      deviceName: String(row.deviceName || "").trim(),
      purchaseCount: 1
    }]
  }
}

function validateStorePayload(payload: StoreRelationPayload) {
  const errors: string[] = []
  // 根对象校验
  if (typeof payload !== "object" || payload === null) {
    errors.push("载荷必须是对象")
    return { valid: false, errors }
  }
  // purchaseApplicationId
  if (!payload.purchaseApplicationId || typeof payload.purchaseApplicationId !== "string") {
    errors.push("purchaseApplicationId 为必填字符串")
  }
  // 数组校验
  const items = (payload as any).eamPurchaseDeviceStoreRelationDTOS
  if (!Array.isArray(items) || items.length === 0) {
    errors.push("eamPurchaseDeviceStoreRelationDTOS 必须为非空数组")
  } else {
    items.forEach((it: any, idx: number) => {
      if (!it || typeof it !== "object") {
        errors.push(`第 ${idx + 1} 条设备项必须为对象`)
        return
      }
      if (!it.deviceId || typeof it.deviceId !== "string") {
        errors.push(`第 ${idx + 1} 条设备项缺少 deviceId`)
      }
      if (!it.deviceName || typeof it.deviceName !== "string") {
        errors.push(`第 ${idx + 1} 条设备项缺少 deviceName`)
      }
      const count = it.purchaseCount
      if (typeof count !== "number" || !Number.isFinite(count) || count <= 0) {
        errors.push(`第 ${idx + 1} 条设备项 purchaseCount 必须为有效数值`)
      }
    })
  }
  return { valid: errors.length === 0, errors }
}

// 入库处理：审批通过显示按钮时触发保存请求
async function handleStore(row: PurchaseRelationItem) {
  // 保持原有必填校验逻辑
  const purchaseApplicationId = row.purchaseApplicationId
  if (!purchaseApplicationId) {
    ElMessage.error("缺少申请ID，无法入库")
    return
  }
  if (!row.deviceId || !row.deviceName) {
    ElMessage.error("缺少设备信息，无法入库")
    return
  }

  // 构造载荷并进行 JSON Schema 校验
  const payload = buildStorePayload(row)
  const { valid, errors } = validateStorePayload(payload)
  if (!valid) {
    ElMessage.error(errors[0] || "入库参数校验失败")
    return
  }

  try {
    storeLoadingId.value = purchaseApplicationId
    const res = await request<ApiResponse<boolean>>({
      url: "/device/eamPurchaseDeviceStoreRelation/save",
      method: "POST",
      data: payload
    })
    if ((res && (res.success || res.code === 200 || res.code === 0))) {
      ElMessage.success("入库成功")
      fetchTableData()
    } else {
      ElMessage.error((res && res.message) || "入库失败，请稍后重试")
    }
  } catch (e) {
    console.error("入库失败:", e)
    ElMessage.error("入库失败，请稍后重试")
  } finally {
    storeLoadingId.value = null
  }
}

// 初始化数据
onMounted(() => {
  fetchTableData()
})

// 新增采购弹窗确认
function handleAddConfirm(_payload?: unknown) {
  // TODO: 按需调用新增接口，当前仅展示成功提示与刷新列表
  ElMessage.success("新增采购申请成功")
  addDialogVisible.value = false
  fetchTableData()
}
</script>

<template>
  <div class="app-container">
    <el-card shadow="never">
      <!-- 搜索区域 -->
      <template #header>
        <div class="card-header">
          <div class="search-section">
            <el-input
              v-model="searchForm.keyword"
              placeholder="请输入关键词搜索"
              style="width: 300px; margin-right: 10px;"
              :prefix-icon="Search"
              clearable
              @keyup.enter="handleSearch"
            />
            <el-button type="primary" :icon="Search" @click="handleSearch">
              搜索
            </el-button>
            <el-select
              v-model="searchForm.storeStatus"
              placeholder="申请状态"
              style="width: 160px; margin-left: 10px;"
              @change="handleStoreStatusChange"
              clearable
            >
              <el-option label="全部" value="" />
              <el-option label="待审批" :value="1" />
              <el-option label="审批中" :value="2" />
              <el-option label="审批通过" :value="3" />
              <el-option label="撤销" :value="4" />
              <el-option label="驳回" :value="5" />
            </el-select>
          </div>
          <div class="action-section">
            <el-button type="primary" :icon="Plus" @click="addDialogVisible = true">
              新增采购申请
            </el-button>
          </div>
        </div>
      </template>

      <!-- 数据表格 -->
      <div class="table-container">
        <el-table
          :data="tableData"
          style="width: 100%"
          stripe
          border
          v-loading="loading"
        >
          <el-table-column prop="purchaseNo" label="采购申请单号" width="160" />
          <el-table-column prop="purchaseName" label="采购申请名称" width="200" show-overflow-tooltip />
          <!-- <el-table-column label="设备信息" show-overflow-tooltip>
            <template #default="{ row }">
              {{ getDeviceSummary(row) }}
            </template>
          </el-table-column> -->
          <el-table-column label="品牌名称" min-width="140">
            <template #default="{ row }">
              {{ safeString(row.brandName) }}
            </template>
          </el-table-column>
          <el-table-column label="设备型号" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.deviceModel) }}
            </template>
          </el-table-column>
          <el-table-column label="设备类型" min-width="140">
            <template #default="{ row }">
              {{ safeString(row.deviceType) }}
            </template>
          </el-table-column>
          <el-table-column prop="deviceName" label="设备名称" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.deviceName) }}
            </template>
          </el-table-column>
          <el-table-column prop="deviceId" label="设备ID" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.deviceId) }}
            </template>
          </el-table-column>
          <el-table-column prop="purchaseDeptName" label="采购部门" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.purchaseDeptName) }}
            </template>
          </el-table-column>
          <el-table-column prop="purchaseUserName" label="采购人员" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.purchaseUserName) }}
            </template>
          </el-table-column>
          <el-table-column prop="crtTime" label="创建时间" width="180">
            <template #default="{ row }">
              {{ formatDate(row.crtTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="crtUser" label="创建用户ID" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.crtUser) }}
            </template>
          </el-table-column>
          <el-table-column prop="purchaseApplicationId" label="采购申请ID" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.purchaseApplicationId) }}
            </template>
          </el-table-column>
          <el-table-column prop="remarks" label="备注" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{ safeString(row.remarks) }}
            </template>
          </el-table-column>
          <el-table-column prop="flowStatus" label="申请状态" width="120">
            <template #default="{ row }">
              <el-tag :type="getFlowStatusTagType(row.flowStatus)">
                {{ getFlowStatusText(row.flowStatus) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <div class="operation-buttons">
                <el-button
                  type="success"
                  size="small"
                  @click="handleSubmitRequest(row)"
                >
                  提交申请
                </el-button>
                <!-- 入库按钮：审批通过时显示 -->
                <el-button
                  v-if="String(row.flowStatus) === '3'"
                  type="primary"
                  size="small"
                  :loading="storeLoadingId === row.purchaseApplicationId"
                  @click="handleStoreConfirm(row)"
                >
                  入库
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增采购申请弹窗 -->
    <AddPurchaseRequestDialog
      v-model="addDialogVisible"
      @confirm="handleAddConfirm"
    />
  </div>
</template>

<style lang="scss" scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;

  .search-section {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .action-section {
    display: flex;
    align-items: center;
    gap: 10px;
  }
}

.table-container {
  overflow-x: auto;
  margin-bottom: 20px;
}

.operation-buttons {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .card-header {
    flex-direction: column;
    align-items: stretch;

    .search-section,
    .action-section {
      justify-content: center;
    }
  }

  .operation-buttons {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
