<script setup lang="ts">
// 说明：表单遵循 Vue3 Composition API 与 Element Plus 校验规范，
// 简化故障描述为普通输入框，不使用富文本。

// 手动导入类型（自动导入不包含类型）
import type { FormInstance, FormRules, UploadUserFile } from "element-plus"
import type { DeviceStoreRecord } from "@/http/api/device"
import type { SupplierGroupData } from "@/http/api/supplier"
import type { IsHalt, SaveRepairApplicationParams } from "@/pages/equipment-repair/fault-report/apis"
// 上传与删除依赖（内部优先）
import { getToken } from "@@/utils/cache/cookies"
// 图标（按需手动导入）
import { Plus } from "@element-plus/icons-vue"
// 内部方法（按模块顺序：device -> supplier -> apis）
import { getDeviceStorePage } from "@/http/api/device"
import { getSupplierGroupList } from "@/http/api/supplier"
import { request } from "@/http/axios"
import { saveRepairApplication } from "@/pages/equipment-repair/fault-report/apis"

// Props 与 Emits
interface DialogProps {
  visible: boolean
}

const props = defineProps<DialogProps>()
const emit = defineEmits<{
  (e: "update:visible", value: boolean): void
  (e: "success"): void
}>()

// 本地可控的显隐（v-model）
const visibleLocal = computed({
  get: () => props.visible,
  set: (val: boolean) => emit("update:visible", val)
})

// 表单数据类型
interface AddRepairApplicationFormData {
  repairName: string
  deviceId: string | number | null
  functionTypeId: string | number | ""
  faultLevel: "1" | "2" | "3" | "4"
  occurTime: string | ""
  isHalt: boolean
  faultDesc: string // 存储纯文本，限制 500 字
}

// 表单引用与数据
const formRef = ref<FormInstance | null>(null)
const submitLoading = ref(false)
const formData = ref<AddRepairApplicationFormData>({
  repairName: "",
  deviceId: null,
  functionTypeId: "",
  faultLevel: "1",
  occurTime: "",
  isHalt: false,
  faultDesc: ""
})

// 故障类型选项（后端分页接口获取 functionType=4）
const faultTypeOptions = ref<Array<{ label: string, value: string }>>([])

// 设备下拉选项
const deviceOptions = ref<Array<{ label: string, value: string | number }>>([])

// 故障描述为普通输入框，无需富文本状态

// 上传图片相关
interface ApiResponse<T = any> {
  success: boolean
  message: string
  code: number
  result: T
  timestamp?: number
}
const fileList = ref<UploadUserFile[]>([])
const previewVisible = ref(false)
const previewUrl = ref("")
// 保存成功标记，用于控制关闭时是否删除已上传文件
const savedSuccessfully = ref(false)

// 表单校验规则
const rules: FormRules<AddRepairApplicationFormData> = {
  repairName: [
    { required: true, message: "请输入报修名称", trigger: "blur" }
  ],
  deviceId: [
    { required: true, message: "请选择报修设备", trigger: "change" }
  ],
  functionTypeId: [
    { required: true, message: "请选择故障类型", trigger: "change" }
  ],
  faultLevel: [
    { required: true, message: "请选择故障等级", trigger: "change" }
  ],
  occurTime: [
    { required: true, message: "请选择故障发生时间", trigger: "change" },
    {
      validator: (_, value, callback) => {
        if (!value) return callback()
        const ts = new Date(value).getTime()
        if (Number.isNaN(ts)) return callback(new Error("时间格式不正确"))
        if (ts > Date.now()) return callback(new Error("发生时间不能晚于当前时间"))
        callback()
      },
      trigger: "change"
    }
  ],
  faultDesc: [
    {
      validator: (_, value, callback) => {
        if (value === "" || value === undefined || value === null) return callback()
        if (typeof value !== "string") return callback(new Error("描述格式不正确"))
        if (value.length > 500) return callback(new Error("故障描述最多 500 字"))
        callback()
      },
      trigger: "change"
    }
  ]
}

// 禁用未来时间选择
function disableFutureDate(date: Date): boolean {
  return date.getTime() > Date.now()
}

// 不使用富文本，无需额外格式化方法

// 上传预览
function handlePreview(file: UploadUserFile): void {
  if (file.url) {
    previewUrl.value = file.url
    previewVisible.value = true
  }
}

// 上传请求头（与维修工单处理一致）
function getUploadHeaders() {
  const token = getToken()
  const testToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiZXhwIjoxNzYxMjQ1NTIyfQ.2t7SBATCis2E0HxdrzNLDNrvrP2_yt_miPWeN6FqHeo"
  return {
    "Authorization": token ? `Bearer ${token}` : undefined,
    "X-Access-Token": testToken
  }
}

// 上传前校验：仅允许图片，大小不超过 3MB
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

// 上传成功：后端返回完整 URL，写入到 file.url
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

// 上传失败
function handleUploadError(error: any, file: any) {
  console.error("文件上传失败:", error)
  ElMessage.error("文件上传失败，请稍后重试")
  file.status = "error"
}

// 变更时同步（保持最新）
function handleFileChange(_file: any, fileListParam: any[]) {
  fileList.value = [...fileListParam]
}

// 通用删除文件接口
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

// 删除文件（后端与本地同步）
async function handleFileRemove(file: any) {
  try {
    if (file?.status === "success" && file?.url) {
      await deleteCommonFile(file.url)
    }
  } catch (error) {
    console.error("[Upload] 后端文件删除失败:", file?.name, error)
    ElMessage.error("文件删除失败，请稍后重试")
  }
}

// 加载设备列表（取前 50 条）
async function loadDeviceOptions(): Promise<void> {
  try {
    const res = await getDeviceStorePage({ pageNo: 1, pageSize: 999 })
    if (res.success) {
      const records: DeviceStoreRecord[] = res.result?.records ?? []
      deviceOptions.value = records
        .map((r) => {
          const rawId = (r as any).deviceId ?? r.id
          if (rawId === null || rawId === undefined) return null
          const value = typeof rawId === "number" || typeof rawId === "string" ? rawId : String(rawId)
          const label = (r.deviceName ?? r.deviceModel ?? r.deviceNo ?? `设备(${String(value)})`)
          return { label, value }
        })
        .filter(Boolean) as Array<{ label: string, value: string | number }>
    } else {
      deviceOptions.value = []
      ElMessage.error(res.message || "设备列表加载失败")
    }
  } catch (error) {
    console.error("设备列表加载失败:", error)
    ElMessage.error("设备列表加载失败")
  }
}

// 加载故障类型（functionType 固定为 4）
async function loadFaultTypeOptions(): Promise<void> {
  try {
    const res = await getSupplierGroupList({ pageNo: 1, pageSize: 999, functionType: 4 })
    const page = res?.result || {}
    const list: SupplierGroupData[] = (page.list as SupplierGroupData[]) || []
    faultTypeOptions.value = list.map(item => ({ label: item.typeName, value: item.id }))
  } catch (error) {
    console.error("故障类型加载失败:", error)
    ElMessage.error("故障类型加载失败")
  }
}

onMounted(() => {
  loadDeviceOptions()
  loadFaultTypeOptions()
})

// 重置表单
function resetForm(): void {
  formData.value = {
    repairName: "",
    deviceId: null,
    functionTypeId: "",
    faultLevel: "1",
    occurTime: "",
    isHalt: false,
    faultDesc: ""
  }
  fileList.value = []
}

// 关闭弹窗时重置
function handleClosed(): void {
  resetForm()
}

// 取消：关闭并清空
function handleCancel(): void {
  const needDelete = !savedSuccessfully.value
  const finalize = () => {
    visibleLocal.value = false
    savedSuccessfully.value = false
  }
  if (needDelete) {
    deleteUploadedFiles().finally(() => {
      fileList.value = []
      finalize()
    })
  } else {
    finalize()
  }
}

// 确定：校验并提交
async function handleOk(): Promise<void> {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    submitLoading.value = true
    const payload: SaveRepairApplicationParams = {
      repairName: formData.value.repairName,
      deviceId: formData.value.deviceId as string | number,
      functionTypeId: formData.value.functionTypeId as string | number,
      faultLevel: formData.value.faultLevel,
      occurTime: formData.value.occurTime || undefined,
      isHalt: (formData.value.isHalt ? "T" : "F") as IsHalt,
      faultDesc: formData.value.faultDesc || undefined,
      // 仅提交成功上传的文件 URL（与维修工单处理保持一致）
      fileList: fileList.value
        .filter((f: any) => f?.status === "success" && f?.url)
        .map((f: any) => String(f.url))
        .filter(Boolean)
    }

    const resp = await saveRepairApplication(payload)
    if (!resp.success) {
      throw new Error(resp.message || "保存失败")
    }

    ElMessage.success("新增故障报修提交成功")
    savedSuccessfully.value = true
    visibleLocal.value = false
    emit("success")
  } catch (error) {
    if (String(error).includes("Validation")) return
    ElMessage.error((error as Error)?.message || "提交失败，请稍后重试")
  } finally {
    submitLoading.value = false
  }
}

// 关闭前删除已上传成功的文件（仅在未保存时触发）
async function deleteUploadedFiles() {
  if (fileList.value.length === 0) return
  const promises = fileList.value
    .filter((f: any) => f.status === "success" && f.url)
    .map((f: any) => deleteCommonFile(f.url))
  await Promise.all(promises)
}
</script>

<template>
  <el-dialog
    v-model="visibleLocal"
    title="新增故障报修"
    width="800px"
    :close-on-click-modal="false"
    :destroy-on-close="true"
    @close="handleCancel"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="110px"
      class="form-layout"
    >
      <!-- 报修名称 -->
      <el-form-item label="报修名称" prop="repairName">
        <el-input v-model="formData.repairName" placeholder="请输入报修名称" maxlength="50" show-word-limit />
      </el-form-item>

      <!-- 报修设备 -->
      <el-form-item label="报修设备" prop="deviceId">
        <el-select v-model="formData.deviceId" placeholder="请选择设备" filterable style="width: 100%">
          <el-option
            v-for="opt in deviceOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>

      <!-- 故障类型 -->
      <el-form-item label="故障类型" prop="functionTypeId">
        <el-select v-model="formData.functionTypeId" placeholder="请选择故障类型" style="width: 100%" filterable>
          <el-option
            v-for="opt in faultTypeOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>

      <!-- 故障等级 -->
      <el-form-item label="故障等级" prop="faultLevel">
        <el-radio-group v-model="formData.faultLevel">
          <el-radio label="1">
            高
          </el-radio>
          <el-radio label="2">
            中
          </el-radio>
          <el-radio label="3">
            低
          </el-radio>
          <el-radio label="4">
            紧急
          </el-radio>
        </el-radio-group>
      </el-form-item>

      <!-- 故障发生时间 -->
      <el-form-item label="发生时间" prop="occurTime">
        <el-date-picker
          v-model="formData.occurTime"
          type="datetime"
          placeholder="请选择故障发生时间"
          value-format="YYYY-MM-DD HH:mm:ss"
          :disabled-date="disableFutureDate"
        />
      </el-form-item>

      <!-- 是否停机 -->
      <el-form-item label="是否停机" prop="isHalt">
        <el-switch v-model="formData.isHalt" />
      </el-form-item>

      <!-- 故障描述（简易输入框） -->
      <el-form-item label="故障描述" prop="faultDesc">
        <el-input
          v-model="formData.faultDesc"
          type="textarea"
          :rows="4"
          placeholder="请输入故障描述"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <!-- 故障图片 -->
      <el-form-item label="故障图片">
        <el-upload
          v-model:file-list="fileList"
          list-type="picture-card"
          action="/api/v1/sys/common/upload"
          :headers="getUploadHeaders()"
          :data="{ biz: 'fault-report' }"
          accept="image/*"
          multiple
          :before-upload="beforeUpload"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-change="handleFileChange"
          :on-preview="handlePreview"
          :on-remove="handleFileRemove"
        >
          <el-icon><Plus /></el-icon>
        </el-upload>
        <el-dialog v-model="previewVisible" width="500px" title="图片预览">
          <img :src="previewUrl" alt="预览" style="width: 100%">
        </el-dialog>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">
          取 消
        </el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleOk">
          确 定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.form-layout {
  padding-top: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.desc-tip {
  margin-top: 6px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
</style>
