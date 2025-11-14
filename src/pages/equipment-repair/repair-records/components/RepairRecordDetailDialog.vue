<script setup lang="ts">
import type { RepairApplicationItem } from "@/pages/equipment-repair/fault-report/apis"
import { request } from "@/http/axios"

const props = defineProps<{
  modelValue: boolean
  record?: RepairApplicationItem
}>()

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void
}>()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v)
})

function formatDate(value: unknown): string {
  const v = value as string | undefined
  if (!v) return "-"
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v
  if (/^\d{4}\s\d{2}\s\d{2}$/.test(v)) return v.replace(/\s+/g, "-")
  return String(v)
}

interface ApiResponse<T = any> {
  success: boolean
  message: string
  code: number
  result: T
  timestamp?: number
}

const faultImageUrls = ref<string[]>([])
const repairImageUrls = ref<string[]>([])

async function loadFaultImages(applicationId: string | number): Promise<void> {
  try {
    const resp = await request<ApiResponse<any>>({
      method: "POST",
      url: "/repair/eamRepairApplicationInfo/get",
      data: { id: String(applicationId) }
    })
    if (!resp?.success) {
      ElMessage.error(resp?.message || "故障图片加载失败")
      faultImageUrls.value = []
      return
    }
    const list: Array<{ id?: string; file?: string }> = resp.result?.eamRepairApplicationFileVOS || []
    faultImageUrls.value = list.map(it => String(it?.file || "")).filter(u => !!u)
  } catch (error) {
    console.error("故障图片加载异常:", error)
    ElMessage.error("故障图片加载失败")
    faultImageUrls.value = []
  }
}

async function loadRepairImages(orderDealRecordId: string | number): Promise<void> {
  try {
    const resp = await request<ApiResponse<any>>({
      method: "POST",
      url: "/repair/eamRepairOrderDealRecord/get",
      data: { id: String(orderDealRecordId) }
    })
    if (!resp?.success) {
      ElMessage.error(resp?.message || "维修图片加载失败")
      repairImageUrls.value = []
      return
    }
    const urls: string[] = Array.isArray(resp.result?.fileList) ? resp.result.fileList : []
    repairImageUrls.value = urls.filter(u => !!u).map(u => String(u))
  } catch (error) {
    console.error("维修图片加载异常:", error)
    ElMessage.error("维修图片加载失败")
    repairImageUrls.value = []
  }
}

watch(
  () => ({ visible: (props as any)?.modelValue, id: (props.record as any)?.id, dealId: (props.record as any)?.orderDealRecordId }),
  async ({ visible, id, dealId }) => {
    if (visible && (id || dealId)) {
      if (id) await loadFaultImages(id)
      if (dealId) await loadRepairImages(dealId)
    }
    if (!visible) {
      faultImageUrls.value = []
      repairImageUrls.value = []
    }
  },
  { immediate: true }
)
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="维修记录详情"
    width="680px"
    :close-on-click-modal="false"
  >
    <div class="detail-content">
      <el-descriptions border :column="2" label-class-name="desc-label" class="mb-16">
        <el-descriptions-item label="报修单号">{{ props.record?.repairNo ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="报修名称">{{ props.record?.repairName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="报修人">{{ props.record?.crtName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ props.record?.deviceName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备编号">{{ props.record?.deviceNo ?? (props.record as any)?.deviceModel ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="设备类型">{{ props.record?.deviceType ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="故障时间">{{ formatDate(props.record?.occurTime) }}</el-descriptions-item>
        <el-descriptions-item label="预计维修日期">{{ formatDate(props.record?.dealTime) }}</el-descriptions-item>
        <el-descriptions-item label="分派时间">{{ formatDate(props.record?.punishTime) }}</el-descriptions-item>
        <el-descriptions-item label="完成时间">{{ formatDate((props.record as any)?.finishTime) }}</el-descriptions-item>
        <el-descriptions-item label="故障等级">{{ props.record?.faultLevel ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="是否停机">{{ props.record?.isHalt === '否' ? '否' : (props.record?.isHalt === '是' ? '是' : (props.record?.isHalt == null || props.record?.isHalt === '' ? '-' : String(props.record?.isHalt))) }}</el-descriptions-item>
        <el-descriptions-item label="维修供应商">{{ (props.record as any)?.userNames ?? (props.record as any)?.repairSupplierName ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="工单状态">{{ String(props.record?.dispatchWork ?? '-') }}</el-descriptions-item>
      </el-descriptions>

      <div class="section">
        <div class="section-title">故障图片</div>
        <div v-if="faultImageUrls.length > 0" class="image-grid">
          <el-image
            v-for="(url, idx) in faultImageUrls"
            :key="url + idx"
            :src="url"
            :preview-src-list="faultImageUrls"
            preview-teleported
            fit="cover"
            class="image-item"
          />
        </div>
        <div v-else class="empty-tip">暂无故障图片</div>
      </div>

      <div class="section">
        <div class="section-title">维修图片</div>
        <div v-if="repairImageUrls.length > 0" class="image-grid">
          <el-image
            v-for="(url, idx) in repairImageUrls"
            :key="url + idx"
            :src="url"
            :preview-src-list="repairImageUrls"
            preview-teleported
            fit="cover"
            class="image-item"
          />
        </div>
        <div v-else class="empty-tip">暂无维修图片</div>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.detail-content {
  padding: 4px 8px;
}
.desc-label {
  width: 120px;
}
.mb-16 {
  margin-bottom: 16px;
}
.section {
  margin-bottom: 16px;
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}
.image-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.image-item {
  width: 100px;
  height: 100px;
  border: 1px solid #eee;
  border-radius: 4px;
  overflow: hidden;
  background: #fafafa;
}
.empty-tip {
  color: var(--el-text-color-secondary);
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>