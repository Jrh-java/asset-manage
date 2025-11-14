<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { RepairApplicationItem } from "@/pages/equipment-repair/fault-report/apis"
import { getToken } from "@@/utils/cache/cookies"
import { Document, UploadFilled } from "@element-plus/icons-vue"
import { request } from "@/http/axios"

interface Props {
  modelValue: boolean
  order?: RepairApplicationItem | null
}

interface SelectedSparePart {
  id: string
  inventoryRecordId?: string
  sparePartsName: string
  sparePartsNo?: string
  model: string
  maxInventoryQuantity: number | null
  unit?: string
  unitPrice?: number | null
  changeQty: number | null
}

// 备件库存接口返回结构
interface InventoryRecord {
  id: string
  sparePartsId: string
  sparePartsName: string
  sparePartsNo?: string
  model: string
  brand?: string
  supplierId?: string
  supplierName?: string
  outboundQuantity?: number | null
  deviceId?: string | number
  deviceName?: string
}

interface ApiResponse<T = any> {
  success: boolean
  message: string
  code: number
  result: T
  timestamp?: number
}

const props = withDefaults(defineProps<Props>(), {
  order: null
})
const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void
  (e: "submitted", payload: unknown): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: v => emit("update:modelValue", v)
})

const formRef = ref<FormInstance>()
const form = reactive({
  faultReason: "",
  processMethod: "", // 1: 更换备件, 2: 现场维修, 3: 提报售后
  description: "",
  spareParts: [] as SelectedSparePart[]
})

const rules: FormRules = {
  faultReason: [{ required: true, message: "请输入故障原因", trigger: "blur" }],
  processMethod: [{ required: true, message: "请选择处理方式", trigger: "change" }]
}
// 备件下拉选项与选择的ID集合
const spareOptions = ref<Array<{ label: string, value: string, raw: InventoryRecord }>>([])
const selectedSpareIds = ref<string[]>([])

// 上传文件列表（与采购申请弹窗保持一致的数据结构）
const fileList = ref<any[]>([])
// 保存成功标记：用于区分关闭弹窗时是否需要删除未保存图片
const savedSuccessfully = ref(false)
// 保存过程加载状态
const saving = ref(false)

// 文件变化处理（同步 Element Plus 文件列表）
function handleFileChange(_file: any, fileListParam: any[]) {
  fileList.value = [...fileListParam]
}

// 获取上传请求头（复制采购申请实现）
function getUploadHeaders() {
  const token = getToken()
  const testToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiZXhwIjoxNzYxMjQ1NTIyfQ.2t7SBATCis2E0HxdrzNLDNrvrP2_yt_miPWeN6FqHeo"
  return {
    "Authorization": token ? `Bearer ${token}` : undefined,
    "X-Access-Token": testToken
  }
}

// 文件上传前校验（类型与大小限制保持一致）
function beforeUpload(file: any) {
  const isImage = typeof file?.type === "string" ? file.type.startsWith("image/") : /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(String(file?.name || ""))
  const isLt3M = file.size / 1024 / 1024 < 3
  if (!isImage) {
    ElMessage.error("仅允许上传图片文件（JPG/PNG/GIF 等）")
    return false
  }
  if (!isLt3M) {
    ElMessage.error("上传图片大小不能超过 3MB！")
    return false
  }
  return true
}

// 上传成功处理（与采购申请一致）
function handleUploadSuccess(response: any, _file: any, _fileList: any[]) {
  if (response?.success) {
    ElMessage.success("文件上传成功")
    _file.url = response.message
    _file.status = "success"
    fileList.value = [..._fileList]
  } else {
    ElMessage.error(response?.message || "文件上传失败")
    _file.status = "error"
  }
}

// 上传失败处理（与采购申请一致）
function handleUploadError(error: any, file: any) {
  console.error("文件上传失败:", error)
  ElMessage.error("文件上传失败，请稍后重试")
  file.status = "error"
}

// 通用删除文件：调用 /sys/common/deleteFile（DELETE）
async function deleteCommonFile(filePath: string): Promise<boolean> {
  try {
    const resp = await request<ApiResponse>({
      url: "/sys/common/deleteFile",
      method: "DELETE",
      params: { filePath, fileUrl: filePath }
    })
    if (resp?.success) return true
    console.error("[Upload] 通用删除文件失败:", resp)
    return false
  } catch (error) {
    console.error("[Upload] 通用删除文件异常:", error)
    return false
  }
}

// 是否为图片（用于渲染缩略图）
function isImage(file: any): boolean {
  const type = file?.type
  const urlOrName = file?.url || file?.name
  return (typeof type === "string" && type.startsWith("image/")) || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(String(urlOrName || ""))
}

// 文件删除（与采购申请一致，不弹确认框）
async function handleFileRemove(file: any) {
  console.log("[Upload] 用户点击删除文件:", { name: file?.name, url: file?.url, status: file?.status })
  try {
    if (file?.status === "success" && file?.url) {
      await deleteCommonFile(file.url)
      console.log("[Upload] 后端文件删除成功:", file.name)
    } else {
      console.log("[Upload] 文件未上传成功或无URL，跳过后端删除")
    }
  } catch (error) {
    console.error("[Upload] 后端文件删除失败:", file?.name, error)
    ElMessage.error("文件删除失败，请稍后重试")
  }
  const index = fileList.value.findIndex(item => item.uid === file.uid)
  if (index > -1) fileList.value.splice(index, 1)
}

// 关闭前删除已上传文件（与采购申请一致）
async function deleteUploadedFiles() {
  console.log("[Upload] 弹窗关闭，开始批量删除已上传文件")
  if (fileList.value.length === 0) return
  const deletePromises = fileList.value
    .filter(file => file.status === "success" && file.url)
    .map(async (file) => {
      try {
        await deleteCommonFile(file.url)
        console.log(`文件删除成功: ${file.name}`)
      } catch (error) {
        console.error(`文件删除失败: ${file.name}`, error)
      }
    })
  await Promise.all(deletePromises)
}

function formatDate(value: unknown): string {
  const v = value as string | undefined
  if (!v) return "-"
  if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v
  if (/^\d{4}\s\d{2}\s\d{2}$/.test(v)) return v.replace(/\s+/g, "-")
  return String(v)
}

const baseInfo = computed(() => {
  const o = props.order as RepairApplicationItem | undefined
  return {
    repairNo: o?.repairNo ?? "-",
    repairName: o?.repairName ?? "-",
    deptName: (o?.deptName ?? o?.applyDeptName) ?? "-",
    deviceName: o?.deviceName ?? "-",
    deviceNo: (o?.deviceNo ?? o?.deviceModel) ?? "-",
    occurTime: formatDate(o?.occurTime),
    faultLevel: o?.faultLevel ?? "-"
  }
})
// 从工单中提取 deviceId（兼容多种字段命名）
const deviceId = computed<string | number | null>(() => {
  const o = props.order as any
  const val = o?.deviceId ?? o?.deviceID ?? o?.device_id ?? null
  return val ?? null
})

// 加载备件选项（根据设备ID）
async function loadSpareOptions(): Promise<void> {
  const id = deviceId.value
  if (!id) {
    spareOptions.value = []
    return
  }
  try {
    const resp = await request<ApiResponse<InventoryRecord[]>>({
      method: "GET",
      url: "/spareparts/eamPurchaseSparePartsInventoryRecordLog/getInventoryRecordToRepair",
      params: { deviceId: id }
    })
    if (resp.success) {
      const list = resp.result || []
      spareOptions.value = list.map(r => ({
        label: `${r.sparePartsName}-${r.model}`,
        value: r.sparePartsId,
        raw: r
      }))
    } else {
      spareOptions.value = []
      ElMessage.error(resp.message || "备件选项加载失败")
    }
  } catch (error) {
    console.error("备件选项加载失败:", error)
    ElMessage.error("备件选项加载失败")
  }
}

// 同步表格数据到选择结果
function syncSparePartsFromSelection(ids: string[]): void {
  const rawMap = new Map(spareOptions.value.map(o => [o.value, o.raw]))
  const next: SelectedSparePart[] = []
  ids.forEach((sid) => {
    const raw = rawMap.get(sid)
    if (!raw) return
    const existed = form.spareParts.find(p => p.id === sid)
    next.push({
      id: sid,
      inventoryRecordId: raw.id,
      sparePartsName: raw.sparePartsName,
      sparePartsNo: raw.sparePartsNo,
      model: raw.model,
      maxInventoryQuantity: raw.outboundQuantity ?? null,
      unit: existed?.unit ?? undefined,
      unitPrice: existed?.unitPrice ?? null,
      changeQty: existed?.changeQty ?? 1
    })
  })
  form.spareParts = next
}

watch(selectedSpareIds, (ids) => {
  syncSparePartsFromSelection(ids)
})

watch(deviceId, () => {
  // 设备变化时重载备件选项并清空选择
  selectedSpareIds.value = []
  form.spareParts = []
  loadSpareOptions()
}, { immediate: true })

function removePart(id: string): void {
  const idx = form.spareParts.findIndex(p => p.id === id)
  if (idx > -1) form.spareParts.splice(idx, 1)
  selectedSpareIds.value = selectedSpareIds.value.filter(sid => sid !== id)
}

function clampQty(part: SelectedSparePart): void {
  const stock = Number(part.maxInventoryQuantity ?? 0)
  const val = Number(part.changeQty ?? 0)
  if (!Number.isFinite(val) || val < 1) part.changeQty = 1
  if (stock > 0 && Number(part.changeQty) > stock) part.changeQty = stock
}

async function handleSubmit(): Promise<void> {
  await formRef.value?.validate()
  if (form.processMethod === "1") {
    if (form.spareParts.length === 0) {
      ElMessage.warning("请选择备品备件")
      return
    }
    for (const p of form.spareParts) {
      const stock = Number(p.maxInventoryQuantity ?? 0)
      const qty = Number(p.changeQty ?? 0)
      if (!Number.isFinite(qty) || qty < 1) {
        ElMessage.error("更换数量必须为正整数")
        return
      }
      if (stock > 0 && qty > stock) {
        ElMessage.error(`更换数量不能超过库存(${stock})`)
        return
      }
    }
  }
  // 处理方式枚举校验
  const DEAL_WAYS = new Set(["1", "2", "3"]) // 1:更换备件 2:现场维修 3:提报售后
  if (!DEAL_WAYS.has(form.processMethod)) {
    ElMessage.error("处理方式枚举值不合法")
    return
  }

  // 组织保存参数
  const repairApplicationId = (props.order as any)?.id
  if (!repairApplicationId) {
    ElMessage.error("缺少工单ID，无法保存")
    return
  }

  const files = fileList.value
    .filter(f => f?.status === "success" && f?.url)
    .map(f => String(f.url))

  const payload = {
    repairApplicationId: String(repairApplicationId),
    faultCause: form.faultReason,
    dealWay: form.processMethod,
    remarks: form.description,
    eamRepairUseStoreRecordDTOS: form.spareParts.map(p => ({
      inventoryRecordId: String(p.inventoryRecordId ?? ""),
      sparePartsId: String(p.id),
      useCount: String(Number(p.changeQty ?? 0)),
      // 新增库存数量：取自出库数量 outboundQuantity（已映射为 maxInventoryQuantity）
      inventoryCount: String(Number((p as any).maxInventoryQuantity ?? 0))
    })),
    fileList: files
  }

  saving.value = true
  try {
    const resp = await request<ApiResponse>({
      method: "POST",
      url: "/repair/eamRepairOrderDealRecord/save",
      data: payload
    })
    if (resp?.success) {
      ElMessage.success("工单处理保存成功")
      console.log("[Save] 提交参数:", payload)
      emit("submitted", payload)
      savedSuccessfully.value = true
      visible.value = false
    } else {
      ElMessage.error(resp?.message || "工单处理保存失败")
      console.error("[Save] 保存失败:", resp)
    }
  } catch (error) {
    ElMessage.error("工单处理保存异常")
    console.error("[Save] 请求异常:", error)
  } finally {
    saving.value = false
  }
}

function handleCancel(): void {
  console.log("[Dialog] 关闭弹窗，执行文件清理逻辑")
  const needDelete = !savedSuccessfully.value
  const finalize = () => {
    visible.value = false
    // 重置保存标记，避免下次误判
    savedSuccessfully.value = false
  }
  if (needDelete) {
    deleteUploadedFiles().finally(() => {
      // 清空本地文件列表
      fileList.value = []
      finalize()
    })
  } else {
    finalize()
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="维修工单处理"
    width="900px"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <!-- 上部：基础信息 -->
    <el-card shadow="never" class="top-info">
      <el-descriptions :column="3" size="small" border>
        <el-descriptions-item label="报修单号">
          {{ baseInfo.repairNo }}
        </el-descriptions-item>
        <el-descriptions-item label="报修名称">
          {{ baseInfo.repairName }}
        </el-descriptions-item>
        <el-descriptions-item label="故障等级">
          {{ baseInfo.faultLevel }}
        </el-descriptions-item>
        <el-descriptions-item label="设备名称">
          {{ baseInfo.deviceName }}
        </el-descriptions-item>
        <el-descriptions-item label="设备编号">
          {{ baseInfo.deviceNo }}
        </el-descriptions-item>
        <el-descriptions-item label="报修时间">
          {{ baseInfo.occurTime }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 中部：处理表单 -->
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" class="process-form">
      <el-form-item label="故障原因" prop="faultReason">
        <el-input v-model="form.faultReason" placeholder="请输入故障原因" />
      </el-form-item>

      <el-form-item label="处理方式" prop="processMethod">
        <el-select v-model="form.processMethod" placeholder="请选择">
          <el-option label="更换备件" value="1" />
          <el-option label="现场维修" value="2" />
          <el-option label="提报售后" value="3" />
        </el-select>
      </el-form-item>

      <!-- 更换备件逻辑 -->
      <template v-if="form.processMethod === '1'">
        <div class="spare-actions">
          <el-select
            v-model="selectedSpareIds"
            multiple
            filterable
            collapse-tags
            clearable
            placeholder="请选择备品备件"
            style="width: 100%"
            :disabled="!deviceId"
            @visible-change="(v) => v && loadSpareOptions()"
          >
            <el-option
              v-for="opt in spareOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>
        <el-table :data="form.spareParts" border height="220">
          <el-table-column prop="sparePartsName" label="备件名称" min-width="160" />
          <el-table-column prop="model" label="规格型号" min-width="140" />
          <el-table-column label="备件库存" min-width="120">
            <template #default="{ row }">
              {{ row.maxInventoryQuantity ?? '-' }}
            </template>
          </el-table-column>
          <el-table-column label="更换数量" min-width="140">
            <template #default="{ row }">
              <el-input-number
                v-model="row.changeQty"
                :min="1"
                :max="Number(row.maxInventoryQuantity ?? 0) || 999999"
                controls-position="right"
                @change="() => clampQty(row)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" align="center">
            <template #default="{ row }">
              <el-button type="danger" text size="small" @click="removePart(row.id)">
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>

      <!-- 底部：说明与图片 -->
      <el-form-item label="维修说明">
        <el-input v-model="form.description" type="textarea" placeholder="请输入维修说明" />
      </el-form-item>
      <el-form-item label="维修图片">
        <el-upload
          class="upload-demo"
          drag
          action="/api/v1/sys/common/upload"
          multiple
          accept="image/*"
          :data="{ biz: 'repair-order-process' }"
          :headers="getUploadHeaders()"
          :file-list="fileList"
          :show-file-list="false"
          :before-upload="beforeUpload"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
        >
          <el-icon class="el-icon--upload">
            <UploadFilled />
          </el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              仅支持图片（JPG/PNG/GIF 等），单个图片大小不超过 3MB
            </div>
          </template>
        </el-upload>

        <div v-if="fileList.length > 0" class="file-list">
          <div v-for="file in fileList" :key="file.uid" class="file-item">
            <div class="thumb-wrapper">
              <el-image
                v-if="file.status === 'success' && isImage(file)"
                :src="file.url"
                :preview-src-list="[file.url]"
                preview-teleported
                fit="cover"
                class="thumb"
              />
              <el-icon v-else>
                <Document />
              </el-icon>
            </div>
            <span class="file-name">{{ file.name }}</span>
            <el-progress
              v-if="file.status === 'uploading'"
              :percentage="file.percentage || 0"
              :stroke-width="2"
              style="width: 100px; margin: 0 10px;"
            />
            <el-button type="danger" size="small" text @click="handleFileRemove(file)">
              删除
            </el-button>
          </div>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">
          取消
        </el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">
          提交
        </el-button>
      </div>
    </template>

    <!-- 备件下拉选择（多选）已替换弹窗 -->
  </el-dialog>
</template>

<style scoped lang="scss">
.top-info {
  margin-bottom: 12px;
}
.process-form {
  margin-top: 8px;
}
.spare-actions {
  margin-bottom: 8px;
}
.dialog-footer {
  text-align: right;
}

.upload-demo {
  .el-upload-dragger {
    width: 100%;
    height: 120px;
  }
}

.file-list {
  margin-top: 15px;

  .file-item {
    display: flex;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .thumb-wrapper {
      width: 44px;
      height: 44px;
      flex: 0 0 44px;
      margin-right: 8px;
      border: 1px solid #f0f0f0;
      border-radius: 4px;
      overflow: hidden;
      background: #fafafa;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .thumb {
      width: 44px;
      height: 44px;
      object-fit: cover;
    }

    .file-name {
      flex: 1;
      margin-left: 8px;
      color: #606266;
      word-break: break-all;
    }
  }

  @media (max-width: 576px) {
    .file-item {
      flex-wrap: wrap;
    }
    .file-name {
      width: 100%;
      margin: 6px 0 0 0;
    }
  }
}
</style>
