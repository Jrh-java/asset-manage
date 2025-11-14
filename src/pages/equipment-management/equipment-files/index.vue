<script setup lang="ts">
import type { DeviceData } from "@/http/api/device"
import { Search } from "@element-plus/icons-vue"
import { onMounted, reactive, ref } from "vue"
import { deleteDevice as apiDeleteDevice, getDevicePage } from "@/http/api/device"
import ArrivalDialog from "./components/ArrivalDialog.vue"
import DeviceDetailDialog from "./components/DeviceDetailDialog.vue"
import EditDeviceDialog from "./components/EditDeviceDialog.vue"
import NewDeviceDialog from "./components/NewDeviceDialog.vue"
import QRCodeDialog from "./components/QRCodeDialog.vue"

type StatusType = DeviceData["status"]

const statusMap: Record<StatusType, { type: "success" | "warning" | "danger", text: string }> = {
  1: { type: "success", text: "使用中" },
  2: { type: "warning", text: "闲置" },
  3: { type: "danger", text: "报废" }
}

const statusOptions: { label: string, value: StatusType }[] = [
  { label: "使用中", value: "1" },
  { label: "闲置", value: "2" },
  { label: "报废", value: "3" }
]

const filters = reactive({ keyword: "", status: "" as "" | StatusType })
const arrivalDialogVisible = ref(false)
const newDeviceDialogVisible = ref(false)
const qrCodeDialogVisible = ref(false)
const editDialogVisible = ref(false)
const deviceDetailDialogVisible = ref(false)
const selectedDevice = ref<DeviceData | null>(null)
const selectedDevices = ref<DeviceData[]>([])

const tableData = ref<DeviceData[]>([])
const total = ref(0)
const pagination = reactive({
  pageNo: 1,
  pageSize: 10
})

async function fetchDeviceData() {
  try {
    const res = await getDevicePage({
      ...pagination,
      key: filters.keyword,
      status: filters.status
    })
    if (res.success) {
      tableData.value = res.result.list
      total.value = res.result.totalCount
    }
  } catch (error) {
    console.error("获取设备数据失败", error)
  }
}

function onFilter() {
  pagination.pageNo = 1
  fetchDeviceData()
}

function showDeviceDetails(device: DeviceData) {
  selectedDevice.value = device
  deviceDetailDialogVisible.value = true
}

function showQRCode(device: DeviceData) {
  selectedDevice.value = device
  if (import.meta.env.DEV) {
    console.log("showQRCode called with device:", {
      id: device.id,
      deviceNo: device.deviceNo,
      deviceName: device.deviceName
    })
  }
  qrCodeDialogVisible.value = true
}

function handleSelectionChange(selection: DeviceData[]) {
  selectedDevices.value = selection
}

function deleteSelectedDevices() {
  if (selectedDevices.value.length === 0) {
    ElMessage.warning("请至少选择一个设备")
    return
  }
  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedDevices.value.length} 个设备吗？此操作不可撤销。`,
    "删除确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  )
    .then(async () => {
      const ids = selectedDevices.value.map(d => d.id)
      await apiDeleteDevice(ids)
      ElMessage.success("删除成功")
      fetchDeviceData() // Refresh list
    })
    .catch(() => {
      ElMessage.info("已取消删除")
    })
}

function editDevice(device: DeviceData) {
  selectedDevice.value = device
  editDialogVisible.value = true
}

function deleteDevice(id: string) {
  ElMessageBox.confirm(
    `确定要删除设备吗？此操作不可撤销。`,
    "删除确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  )
    .then(async () => {
      await apiDeleteDevice([id])
      ElMessage.success("删除成功")
      fetchDeviceData() // Refresh list
    })
    .catch(() => {
      ElMessage.info("已取消删除")
    })
}

function handleArrivalConfirm(list: any[]) {
  // TODO: Implement arrival confirmation logic
  console.log("arrival confirm", list)
  arrivalDialogVisible.value = false
}

// 页面初始化
onMounted(() => {
  console.log("页面加载完成")
  fetchDeviceData()
})
</script>

<template>
  <div class="equipment-files-page">
    <!-- 顶部功能区 -->
    <el-card class="toolbar-card" shadow="never">
      <div class="toolbar">
        <div class="toolbar-left">
          <el-input
            v-model="filters.keyword"
            placeholder="关键词搜索：名称/编号/品牌/型号"
            clearable
            class="keyword-input"
            @input="onFilter"
            @clear="onFilter"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
          <label class="toolbar-label" for="status-select">状态</label>
          <el-select
            id="status-select"
            v-model="filters.status"
            placeholder="当前状态"
            clearable
            class="status-select"
            @change="onFilter"
          >
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>
        <div class="toolbar-right">
          <el-button type="primary" plain class="action-btn" @click="newDeviceDialogVisible = true">
            新增设备
          </el-button>
          <el-button type="danger" plain class="action-btn" :disabled="selectedDevices.length === 0" @click="deleteSelectedDevices">
            批量删除
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- 中部数据表格 -->
    <el-card class="table-card" shadow="never">
      <div class="table-container">
        <el-table :data="tableData" border stripe class="equipment-table" @selection-change="handleSelectionChange">
          <el-table-column type="selection" width="55" />
          <el-table-column label="设备名称" prop="deviceName" width="150" />
          <el-table-column label="设备编号" prop="deviceNo" width="150" />
          <el-table-column label="设备类型" prop="deviceType" width="150" />
          <el-table-column label="品牌" prop="brandName" width="150" />
          <el-table-column label="型号" prop="deviceModel" width="150" />
          <el-table-column label="资产原值" prop="purchasePrice" width="150" />
          <el-table-column label="设备状态" prop="status" width="150">
            <template #default="scope">
              <el-tag :type="statusMap[scope.row.status as StatusType].type">
                {{ statusOptions.find(s => s.value === scope.row.status)?.label }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="采购日期" prop="purchaseDate" width="180" />
          <el-table-column label="采购人" prop="purchaseUserName" width="180" />
          <el-table-column label="设备厂商" prop="equipmentManufacturerName" width="180" />
          <el-table-column label="供应商" prop="supplierName" width="180" />
          <el-table-column label="采购部门" prop="purchaseDeptName" width="180" />
          <el-table-column prop="purchaseDate" label="采购日期" width="180" />
          <el-table-column prop="warranty" label="保修期 (月)" width="120" />
          <el-table-column label="操作" width="320" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="showQRCode(row)">
                二维码
              </el-button>
              <el-button type="info" size="small" @click="showDeviceDetails(row)">
                详情
              </el-button>
              <el-button type="primary" size="small" @click="editDevice(row)">
                编辑
              </el-button>
              <el-button type="danger" size="small" @click="deleteDevice(row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchDeviceData"
          @current-change="fetchDeviceData"
        />
      </div>
    </el-card>

    <!-- 弹窗组件 -->
    <ArrivalDialog v-model="arrivalDialogVisible" @confirm="handleArrivalConfirm" />
    <NewDeviceDialog v-model="newDeviceDialogVisible" @success="fetchDeviceData" />
    <EditDeviceDialog v-model="editDialogVisible" :device-id="selectedDevice?.id" @success="fetchDeviceData" />
    <DeviceDetailDialog v-model="deviceDetailDialogVisible" :device-id="selectedDevice?.id" />
    <QRCodeDialog v-model="qrCodeDialogVisible" :device-info="selectedDevice ? {
      id: selectedDevice.id,
      name: selectedDevice.deviceName,
      code: selectedDevice.deviceNo,
      type: selectedDevice.deviceType,
      brand: selectedDevice.brandName,
      model: selectedDevice.deviceModel,
      assetCode: '', // No corresponding field in DeviceData
      value: selectedDevice.purchasePrice,
      purchaseDate: selectedDevice.purchaseDate,
      purchaser: selectedDevice.purchaseUserName,
      manufacturer: selectedDevice.equipmentManufacturerName,
      supplier: selectedDevice.supplierName,
      department: selectedDevice.purchaseDeptName,
      owner: selectedDevice.purchaseUserName,
      status: statusMap[selectedDevice.status as StatusType].text
    } : null" />
  </div>
</template>

<style scoped>
/* 顶部工具栏布局样式 */
.toolbar-card {
  margin-bottom: 12px;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.keyword-input {
  width: 320px;
  max-width: 60vw;
}
.status-select {
  width: 160px;
}
.toolbar-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
}
.toolbar-right {
  margin-left: auto;
  display: flex;
  align-items: center;
}
.action-btn {
  white-space: nowrap;
}

/* 表格与分页布局优化 */
.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
</style>
