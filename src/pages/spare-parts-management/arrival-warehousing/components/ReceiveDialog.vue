<script setup lang="ts">
import type { SaveStoreLocationRecordParams } from "@/pages/spare-parts-management/arrival-warehousing/apis"
import type { StoreDetailData } from "@/pages/spare-parts-management/purchase-request/apis"
import WarehouseLocationSelector from "@@/components/WarehouseLocationSelector/index.vue"
import { Document } from "@element-plus/icons-vue"
import { saveStoreLocationRecord } from "@/pages/spare-parts-management/arrival-warehousing/apis"

const props = defineProps<{
  modelValue: boolean
  currentReceiveData: StoreDetailData
  receivePartsData: any[]
}>()

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void
  (e: "submitted"): void
}>()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit("update:modelValue", val)
})

const confirmDialogVisible = ref(false)
const receiveRemark = ref("")

// 仓库库位选择弹窗相关
const warehouseDialogVisible = ref(false)
const initialWarehouseId = ref("")
const initialPositionId = ref("")
const currentPartsIndex = ref(-1)

// 本地副本，避免直接改动 props
const localPartsData = ref<any[]>([])

watch(
  () => props.receivePartsData,
  (val) => {
    localPartsData.value = (val || []).map(item => ({ ...item }))
  },
  { immediate: true, deep: true }
)

function openWarehouseDialog(row: any, index: number) {
  currentPartsIndex.value = index
  const currentItem = localPartsData.value[index]
  initialWarehouseId.value = currentItem?.warehouseLocationId || ""
  initialPositionId.value = currentItem?.warehouseLocationDetailId || ""
  warehouseDialogVisible.value = true
}

function validateEnteredQuantity(row: any) {
  if (row.currentEnteredQuantity < 0) {
    ElMessage.warning("入库数量不能为负数")
    row.currentEnteredQuantity = 0
  }
  if (row.currentEnteredQuantity > row.notEnteredQuantity) {
    ElMessage.warning("入库数量不能超过未入库数量")
    row.currentEnteredQuantity = row.notEnteredQuantity
  }
}

function onWarehouseConfirm(payload: {
  warehouseLocationId: string
  warehouseLocationName: string
  warehouseLocationDetailId: string
  warehouseLocationDetailName: string
}) {
  const currentItem = localPartsData.value[currentPartsIndex.value]
  if (currentItem) {
    currentItem.warehouseLocationId = payload.warehouseLocationId
    currentItem.warehouseLocationName = payload.warehouseLocationName
    currentItem.warehouseLocationDetailId = payload.warehouseLocationDetailId
    currentItem.warehouseLocationDetailName = payload.warehouseLocationDetailName
  }
  warehouseDialogVisible.value = false
  currentPartsIndex.value = -1
}

function confirmReceive() {
  // 验证是否有输入本次入库数量
  const hasEnteredQuantity = localPartsData.value.some(item => item.currentEnteredQuantity > 0)
  if (!hasEnteredQuantity) {
    ElMessage.warning("请至少输入一个备品备件的本次入库数量")
    return
  }

  // 验证本次入库数量不能超过未入库数量
  const invalidItems = localPartsData.value.filter(item => item.currentEnteredQuantity > item.notEnteredQuantity)
  if (invalidItems.length > 0) {
    ElMessage.warning("本次入库数量不能超过未入库数量")
    return
  }

  // 显示入库确认弹窗
  confirmDialogVisible.value = true
}

async function confirmSubmitWarehouse() {
  try {
    // 验证是否选择了仓库库位
    const itemsWithLocation = localPartsData.value.filter(
      item => item.currentEnteredQuantity > 0 && item.warehouseLocationId && item.warehouseLocationDetailId
    )

    if (itemsWithLocation.length === 0) {
      ElMessage.warning("请为入库的备品备件选择仓库库位")
      return
    }

    // 准备提交数据
    const eamPurchaseSparePartsStoreLocationRecordDTOS = itemsWithLocation.map(item => ({
      storeRecordId: item.storeRecordId, // 存储记录ID
      sparePartsId: item.sparePartsId, // 备品备件ID
      purchaseQuantity: item.purchaseQuantity, // 采购数量
      notEnteredQuantity: item.notEnteredQuantity - item.currentEnteredQuantity,
      currentEnteredQuantity: item.currentEnteredQuantity,
      warehouseLocationId: item.warehouseLocationId,
      warehouseLocationName: item.warehouseLocationName,
      warehouseLocationDetailId: item.warehouseLocationDetailId,
      warehouseLocationDetailName: item.warehouseLocationDetailName
    }))

    const submitData: SaveStoreLocationRecordParams = {
      purchaseApplicationId: props.currentReceiveData.id,
      storeStatus: "1", // 入库状态
      storeDesc: receiveRemark.value || "",
      eamPurchaseSparePartsStoreLocationRecordDTOS
    }

    const response = await saveStoreLocationRecord(submitData)

    if (response.success) {
      ElMessage.success("入库成功")
      confirmDialogVisible.value = false
      emit("update:modelValue", false)
      emit("submitted")
    } else {
      ElMessage.error(response.message || "入库失败")
    }
  } catch (error) {
    console.error("入库失败:", error)
    ElMessage.error("入库失败，请重试")
  }
}

// 附件列表（兼容后端仅返回 file 字段）
const attachments = computed(() => {
  const list = props.currentReceiveData?.eamPurchaseApplicationFileVOS || []
  return list.map((f: any) => ({
    id: f.id,
    url: f.file,
    name: getFileNameFromUrl(f.file)
  }))
})

function getFileNameFromUrl(url: string): string {
  if (!url) return "未知文件"
  try {
    const u = new URL(url)
    const pathname = u.pathname || ""
    const last = pathname.lastIndexOf("/")
    return last >= 0 ? decodeURIComponent(pathname.substring(last + 1)) : url
  } catch {
    const last = url.lastIndexOf("/")
    return last >= 0 ? decodeURIComponent(url.substring(last + 1)) : url
  }
}

function previewFile(file: { url: string }) {
  if (file?.url) {
    window.open(file.url, "_blank")
  } else {
    ElMessage.info("附件缺少链接")
  }
}

function downloadFile(file: { url: string, name: string }) {
  if (!file?.url) {
    ElMessage.info("附件缺少链接")
    return
  }
  const a = document.createElement("a")
  a.href = file.url
  a.download = file.name || "附件"
  a.target = "_blank"
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="到货入库"
    width="1200px"
    :close-on-click-modal="false"
  >
    <!-- 备品备件采购审批信息 -->
    <div class="approval-info">
      <div class="info-row">
        <div class="info-item">
          <span class="label">采购名称</span>
          <span class="value">{{ currentReceiveData.purchaseName }}</span>
        </div>
        <div class="info-item">
          <span class="label">采购单号</span>
          <span class="value">{{ currentReceiveData.purchaseNo }}</span>
        </div>
        <div class="info-item">
          <span class="label">采购部门</span>
          <span class="value">{{ currentReceiveData.purchaseDeptName }}</span>
        </div>
        <div class="info-item">
          <span class="label">采购种类</span>
          <span class="value">备品备件</span>
        </div>
        <div class="info-item">
          <span class="label">采购金额（元）</span>
          <span class="value">¥{{ currentReceiveData.totalAmount?.toLocaleString() }}</span>
        </div>
        <div class="info-item">
          <span class="label">采购人</span>
          <span class="value">{{ currentReceiveData.purchaseUserName }}</span>
        </div>
        <div class="info-item">
          <span class="label">采购时间</span>
          <span class="value">{{ currentReceiveData.purchaseDate }}</span>
        </div>
      </div>
    </div>

    <!-- 采购附件 -->
    <div v-if="attachments.length > 0" class="attachment-section">
      <h4>采购附件</h4>
      <div class="attachment-list">
        <div
          v-for="file in attachments"
          :key="file.id"
          class="attachment-item"
        >
          <el-icon><Document /></el-icon>
          <span class="filename">{{ file.name }}</span>
          <div class="attachment-actions">
            <!-- <el-button type="primary" link @click="previewFile(file)">
              在线预览
            </el-button> -->
            <el-button type="primary" link @click="downloadFile(file)">
              下载
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 采购备品备件 -->
    <div class="parts-section">
      <h4>采购备品备件</h4>
      <el-table :data="localPartsData" style="width: 100%">
        <el-table-column prop="name" label="备品备件名称" width="150" />
        <el-table-column prop="model" label="规格型号" width="120" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="supplier" label="供应商" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="purchaseQty" label="采购数量" width="100" />
        <el-table-column prop="notEnteredQuantity" label="未入库数量" width="100" />
        <el-table-column label="本次入库数量" width="120">
          <template #default="{ row }">
            <el-input-number
              v-model="row.currentEnteredQuantity"
              :min="0"
              :max="row.notEnteredQuantity"
              :precision="0"
              size="small"
              style="width: 100px"
              @change="validateEnteredQuantity(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="入库库位" width="150">
          <template #default="{ row, $index }">
            <div class="warehouse-location-display">
              <span v-if="row.warehouseLocationName && row.warehouseLocationDetailName" class="location-text">
                {{ row.warehouseLocationName }} - {{ row.warehouseLocationDetailName }}
              </span>
              <el-button type="primary" link @click="openWarehouseDialog(row, $index)">
                {{ row.warehouseLocationName ? '修改' : '选择' }}
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 到货入库说明 -->
    <div class="remark-section">
      <h4>到货入库说明</h4>
      <el-input
        v-model="receiveRemark"
        type="textarea"
        :rows="3"
        placeholder="请输入"
      />
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">
          取消
        </el-button>
        <el-button type="primary" @click="confirmReceive">
          确认入库
        </el-button>
      </div>
    </template>

    <!-- 选择仓库库位弹窗（通用组件） -->
    <WarehouseLocationSelector
      v-model="warehouseDialogVisible"
      :initial-warehouse-id="initialWarehouseId"
      :initial-position-id="initialPositionId"
      @confirm="onWarehouseConfirm"
    />

    <!-- 入库确认弹窗 -->
    <el-dialog
      v-model="confirmDialogVisible"
      title="入库确认"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="confirm-content">
        <p style="margin-bottom: 16px; font-size: 16px; color: #606266;">
          确认要入库以下备品备件吗？
        </p>
        <el-table :data="localPartsData.filter(item => item.currentEnteredQuantity > 0)" style="width: 100%">
          <el-table-column prop="name" label="备品备件名称" width="150" />
          <el-table-column prop="model" label="规格型号" width="120" />
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column prop="supplier" label="供应商" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="currentEnteredQuantity" label="本次入库数量" width="120" />
          <el-table-column label="入库库位" width="150">
            <template #default="{ row }">
              <span class="location-text">
                {{ row.warehouseLocationName }} - {{ row.warehouseLocationDetailName }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="confirmDialogVisible = false">
            取消
          </el-button>
          <el-button type="primary" @click="confirmSubmitWarehouse">
            确认提交
          </el-button>
        </div>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<style scoped lang="scss">
.approval-info {
  padding: 12px 0 4px;
}
.info-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.info-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.label {
  color: #909399;
}
.value {
  color: #303133;
}

.attachment-section {
  margin-top: 12px;
}
.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.filename {
  color: #606266;
}
.attachment-actions {
  margin-left: auto;
}

.parts-section {
  margin-top: 16px;
}

.remark-section {
  margin-top: 16px;
}

.warehouse-location-display {
  display: flex;
  align-items: center;
  gap: 8px;
}
.location-text {
  color: #606266;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
