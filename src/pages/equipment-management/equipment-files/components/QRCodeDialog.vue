<script setup lang="ts">
import { generateDeviceDqrBase64 } from "@/http/api/device"

interface EquipmentRow {
  name: string
  code: string
  type: string
  brand: string
  model: string
  assetCode: string
  value: number
  purchaseDate: string
  purchaser: string
  manufacturer: string
  supplier: string
  department: string
  owner: string
  status: string
  id?: string
}

const props = defineProps<{
  modelValue: boolean
  deviceInfo: EquipmentRow | null
}>()

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v)
})

// 二维码相关状态
const qrCodeSrc = ref<string | null>(null)
const loading = ref(false)
const errorMessage = ref<string | null>(null)
let abortController: AbortController | null = null

async function fetchDeviceQRCode(id: string) {
  if (!id) {
    errorMessage.value = "未提供设备ID"
    return
  }
  // 取消上一次未完成的请求
  if (abortController) abortController.abort()
  abortController = new AbortController()
  loading.value = true
  errorMessage.value = null
  qrCodeSrc.value = null
  try {
 
    const res = await generateDeviceDqrBase64(id, abortController.signal)
    const dataUrl = res?.result
  
    if (!dataUrl || typeof dataUrl !== "string") {
      throw new Error("返回数据格式不正确")
    }
    // 如果后端未包含前缀，则补上
    qrCodeSrc.value = dataUrl.startsWith("data:image") ? dataUrl : `data:image/png;base64,${dataUrl}`
  } catch (err: unknown) {
    const anyErr = err as any
    const isCanceled = anyErr?.code === "ERR_CANCELED" || anyErr?.name === "CanceledError" || anyErr?.name === "AbortError" || anyErr?.message === "canceled"
    if (!isCanceled) {
      errorMessage.value = anyErr?.message || "二维码获取失败"
    }
  } finally {
    loading.value = false
    abortController = null
  }
}

function retryFetch() {
  const id = props.deviceInfo?.id
  if (visible.value && id) fetchDeviceQRCode(id)
}

watch(() => visible.value, (val) => {
  if (import.meta.env.DEV) console.log("QRCodeDialog visible changed:", val)
  if (!val) {
    // 关闭时取消未完成的请求
    abortController?.abort()
  }
})

watch(() => props.deviceInfo?.id, (id) => {
  if (import.meta.env.DEV) console.log("QRCodeDialog deviceInfo.id changed:", id)
  if (visible.value && id) fetchDeviceQRCode(id)
})

onBeforeUnmount(() => {
  if (import.meta.env.DEV) console.log("QRCodeDialog before unmount: cancel pending")
  abortController?.abort()
})

function onDialogOpen() {
  const id = props.deviceInfo?.id
  if (import.meta.env.DEV) console.log("QRCodeDialog @open triggered with id:", id)
  if (id && !qrCodeSrc.value) fetchDeviceQRCode(id)
}

function close() {
  emit("update:modelValue", false)
}

function downloadQRCode() {
  if (!qrCodeSrc.value) {
    ElMessage.warning("暂无可下载的二维码")
    return
  }
  const a = document.createElement("a")
  a.href = qrCodeSrc.value
  const filename = props.deviceInfo?.code || props.deviceInfo?.id || "qrcode"
  a.download = `${filename}.png`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

function getStatusTagType(status: string) {
  if (status === "使用中") return "success"
  if (status === "闲置") return "warning"
  return "danger"
}
</script>

<template>
  <el-dialog v-model="visible" title="设备二维码" width="600px" :close-on-click-modal="false" @open="onDialogOpen">
    <!-- 上半部分：设备信息表格 -->
    <div class="device-info-section">
      <h4 class="section-title">
        设备信息
      </h4>
      <el-table :data="[deviceInfo]" border stripe>
        <el-table-column prop="name" label="设备名称" />
        <el-table-column prop="code" label="设备编号" />
        <el-table-column prop="type" label="设备类型" />
        <el-table-column prop="brand" label="品牌" />
      </el-table>
      <el-table :data="[deviceInfo]" border stripe style="margin-top: 8px">
        <el-table-column prop="model" label="型号" />
        <el-table-column prop="department" label="使用部门" />
        <el-table-column prop="owner" label="使用负责人" />
        <el-table-column prop="status" label="当前状态">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 下半部分：二维码图片 -->
    <div class="qrcode-section">
      <h4 class="section-title">
        设备二维码
      </h4>
      <div class="qrcode-container">
        <div class="qrcode-placeholder">
          <template v-if="loading">
            <el-skeleton animated>
              <template #template>
                <div class="qrcode-skeleton" />
              </template>
            </el-skeleton>
          </template>
          <template v-else-if="errorMessage">
            <el-empty description="二维码获取失败">
              <div class="error-message">
                {{ errorMessage }}
              </div>
              <el-button type="primary" size="small" @click="retryFetch">
                重试
              </el-button>
            </el-empty>
          </template>
          <template v-else-if="qrCodeSrc">
            <el-image :src="qrCodeSrc" fit="contain" style="width: 200px; height: 200px" />
          </template>
          <template v-else>
            <el-empty description="暂无二维码" />
          </template>
        </div>
        <div class="qrcode-info">
          <p><strong>设备编号：</strong>{{ deviceInfo?.code }}</p>
          <p><strong>扫码查看详情</strong></p>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" @click="downloadQRCode">下载二维码</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
.device-info-section {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.qrcode-section {
  text-align: center;
}

.qrcode-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.qrcode-placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  border: 2px dashed var(--el-border-color);
  border-radius: 8px;
  padding: 20px;
  background-color: var(--el-fill-color-lighter);
  min-height: 240px;
}

.qrcode-info {
  text-align: center;
}

.qrcode-info p {
  margin: 4px 0;
  color: var(--el-text-color-regular);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.qrcode-skeleton {
  width: 200px;
  height: 200px;
  border-radius: 8px;
  background-color: var(--el-fill-color);
}

.error-message {
  margin-bottom: 8px;
  color: var(--el-color-error);
}
</style>
