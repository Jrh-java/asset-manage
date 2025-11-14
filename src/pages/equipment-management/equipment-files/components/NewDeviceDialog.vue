<script setup lang="ts">
import type { DeviceBrandData } from "@/http/api/device"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"
import EquipmentManufacturerSelector from "@@/components/EquipmentManufacturerSelector/index.vue"
import { Search } from "@element-plus/icons-vue"
import { getToken } from "@@/utils/cache/cookies"
import { createDevice, getDeviceBrandPage } from "@/http/api/device"
import { getSupplierGroupList } from "@/http/api/supplier"
import { request } from "@/http/axios"
import SupplierSelector from "@/pages/spare-parts-management/spare-parts/components/SupplierSelector.vue"

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ (e: "update:modelValue", v: boolean): void, (e: "success"): void }>()

const visible = computed({ get: () => props.modelValue, set: (v: boolean) => emit("update:modelValue", v) })

const statusOptions = [
  { label: "使用中", value: "1" },
  { label: "闲置", value: "2" },
  { label: "报废", value: "3" }
]

const deviceFormRef = ref()
const deviceForm = ref({
  deviceName: "",
  deviceTypeId: "",
  brandName: "",
  deviceModel: "",
  manufacturerName: "",
  manufacturerId: "",
  supplierId: "",
  supplierName: "",
  purchaseDeptId: "",
  purchaseDeptName: "",
  purchaseUserId: "",
  purchaseUserName: "",
  purchaseUserTel: "",
  purchaseDate: "",
  purchasePrice: 0,
  status: "" as "1" | "2" | "3",
  remark: "",
  attachments: [] as any[]
})

const deviceRules = {
  deviceName: [{ required: true, message: "请输入设备名称", trigger: "blur" }],
  deviceTypeId: [{ required: true, message: "请选择设备类型", trigger: "change" }],
  brandName: [{ required: true, message: "请选择品牌", trigger: "change" }],
  deviceModel: [{ required: true, message: "请选择型号", trigger: "change" }],
  manufacturerName: [{ required: true, message: "请选择设备厂商", trigger: "change" }],
  supplierId: [{ required: true, message: "请选择供应商", trigger: "change" }],
  purchaseDeptId: [{ required: true, message: "请选择采购部门", trigger: "change" }],
  purchaseUserId: [{ required: true, message: "请选择采购人员", trigger: "change" }],
  purchaseDate: [{ required: true, message: "请选择采购日期", trigger: "change" }],
  purchasePrice: [{ required: true, message: "请输入采购价格", trigger: "blur" }],
  status: [{ required: true, message: "请选择当前状态", trigger: "change" }]
}

const deviceTypeOptions = ref<{ label: string, value: string }[]>([])
const brandOptions = ref<{ label: string, value: string }[]>([])
const modelOptions = ref<{ label: string, value: string }[]>([])
const brandModelList = ref<DeviceBrandData[]>([])

const userSelectorVisible = ref(false)

// 上传附件：文件列表（与采购申请弹窗保持一致的数据结构）
const fileList = ref<any[]>([])

async function loadDeviceTypes() {
  try {
    const res = await getSupplierGroupList({ pageNo: 1, pageSize: 1000, functionType: 3 })
    if (res.code === 200 && res.result?.list) {
      deviceTypeOptions.value = res.result.list.map((item: any) => ({ label: item.typeName, value: item.id }))
    }
  } catch (_e) {
    console.error("加载设备类型失败", _e)
  }
}

async function loadBrandOptions() {
  try {
    if (!deviceForm.value.deviceTypeId) {
      brandOptions.value = []
      modelOptions.value = []
      brandModelList.value = []
      return
    }
    const res = await getDeviceBrandPage({ pageNo: 1, pageSize: 1000, functionTypeId: deviceForm.value.deviceTypeId })
    if ((res.code === 200 || res.code === 0) && res.result?.list) {
      const list = (res.result.list || []) as DeviceBrandData[]
      brandModelList.value = list
      const brands = Array.from(new Set(list.map(i => i.brandName)))
      brandOptions.value = brands.map(b => ({ label: b, value: b }))
      if (deviceForm.value.brandName) {
        const models = list.filter(i => i.brandName === deviceForm.value.brandName).map(i => i.deviceModel)
        modelOptions.value = Array.from(new Set(models)).map(m => ({ label: m, value: m }))
      } else {
        modelOptions.value = []
      }
    } else {
      brandOptions.value = []
      modelOptions.value = []
      brandModelList.value = []
    }
  } catch (_e) {
    console.error("加载品牌失败", _e)
  }
}

function handleTypeChange() {
  deviceForm.value.brandName = ""
  deviceForm.value.deviceModel = ""
  loadBrandOptions()
}

function handleBrandChange() {
  modelOptions.value = []
  loadBrandOptions()
}

function handleSupplierSelect(supplier: any) {
  deviceForm.value.supplierId = supplier.id
  deviceForm.value.supplierName = supplier.supplierName
}

function handleManufacturerSelect(manufacturer: any) {
  deviceForm.value.manufacturerId = manufacturer.id
  deviceForm.value.manufacturerName = manufacturer.equipmentManufacturerName
}

function handleSelectUser() {
  userSelectorVisible.value = true
}

function handleDepartmentUserConfirm(users: any[]) {
  if (users.length > 0) {
    const u = users[0]
    deviceForm.value.purchaseUserId = u.userId
    deviceForm.value.purchaseUserName = u.realname
    deviceForm.value.purchaseDeptId = u.departId
    deviceForm.value.purchaseDeptName = u.departName
    deviceForm.value.purchaseUserTel = u.phone || ""
  }
  userSelectorVisible.value = false
}

function close() {
  // 取消时先清理已上传文件
  deleteUploadedFiles().finally(() => {
    emit("update:modelValue", false)
  })
}

async function submitNewDevice() {
  try {
    await deviceFormRef.value?.validate()

    // 解析 deviceType 名称
    const typeOption = deviceTypeOptions.value.find(t => t.value === deviceForm.value.deviceTypeId)
    const deviceTypeName = typeOption?.label || ""

    // 解析 brandId（根据品牌与型号匹配）
    const brandRecord = brandModelList.value.find(b => b.brandName === deviceForm.value.brandName && b.deviceModel === deviceForm.value.deviceModel)
    const brandId = brandRecord?.id || ""

    const payload = {
      deviceName: deviceForm.value.deviceName,
      deviceTypeId: deviceForm.value.deviceTypeId,
      deviceType: deviceTypeName,
      brandId,
      brandName: deviceForm.value.brandName,
      deviceModel: deviceForm.value.deviceModel,
      equipmentManufacturerId: deviceForm.value.manufacturerId,
      equipmentManufacturerName: deviceForm.value.manufacturerName,
      supplierId: deviceForm.value.supplierId,
      supplierName: deviceForm.value.supplierName,
      purchaseDeptId: deviceForm.value.purchaseDeptId,
      purchaseDeptName: deviceForm.value.purchaseDeptName,
      purchaseUserId: deviceForm.value.purchaseUserId,
      purchaseUserName: deviceForm.value.purchaseUserName,
      purchaseUserTel: deviceForm.value.purchaseUserTel,
      purchaseDate: deviceForm.value.purchaseDate,
      purchasePrice: deviceForm.value.purchasePrice,
      status: deviceForm.value.status,
      remark: deviceForm.value.remark
    } as any

    await createDevice(payload)
    ElMessage.success("新增成功")
    emit("update:modelValue", false)
    emit("success")
  } catch {
    // 验证失败或接口异常
  }
}

onMounted(() => {
  loadDeviceTypes()
})

// 文件变化处理（同步 Element Plus 文件列表）
function handleFileChange(_file: any, fileListParam: any[]) {
  fileList.value = [...fileListParam]
}

// 获取上传请求头（参考采购申请实现）
function getUploadHeaders() {
  const token = getToken()
  const testToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiZXhwIjoxNzYxMjQ1NTIyfQ.2t7SBATCis2E0HxdrzNLDNrvrP2_yt_miPWeN6FqHeo"
  return {
    Authorization: token ? `Bearer ${token}` : undefined,
    "X-Access-Token": testToken
  }
}

// 上传前校验（参考采购申请的格式与大小限制）
function beforeUpload(file: any) {
  const validTypes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/zip",
    "application/x-rar-compressed"
  ]
  const isValidType = validTypes.includes(file.type)
  const isLt500K = file.size / 1024 < 500
  if (!isValidType) {
    ElMessage.error("上传文件格式不正确！")
    return false
  }
  if (!isLt500K) {
    ElMessage.error("上传文件大小不能超过 500KB！")
    return false
  }
  return true
}

// 上传成功处理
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

// 上传失败处理
function handleUploadError(error: any, file: any) {
  console.error("文件上传失败:", error)
  ElMessage.error("文件上传失败，请稍后重试")
  file.status = "error"
}

// 通用删除文件：调用 /sys/common/deleteFile（DELETE）
interface ApiResponse<T = any> {
  success: boolean
  message: string
  code: number
  result: T
  timestamp?: number
}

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

// 文件删除（不弹确认框）
async function handleFileRemove(file: any) {
  try {
    if (file?.status === "success" && file?.url) {
      await deleteCommonFile(file.url)
      console.log(`[Upload] 文件删除成功: ${file.name}`)
    }
  } catch (error) {
    console.error(`[Upload] 文件删除失败: ${file?.name}`, error)
    ElMessage.error("文件删除失败，请稍后重试")
  }
  const index = fileList.value.findIndex(item => item.uid === file.uid)
  if (index > -1) fileList.value.splice(index, 1)
}

// 关闭前删除已上传文件
async function deleteUploadedFiles() {
  if (fileList.value.length === 0) return
  const deletePromises = fileList.value
    .filter(f => f.status === "success" && f.url)
    .map(async (f) => {
      try {
        await deleteCommonFile(f.url)
        console.log(`[Upload] 文件删除成功: ${f.name}`)
      } catch (error) {
        console.error(`[Upload] 文件删除失败: ${f.name}`, error)
      }
    })
  await Promise.all(deletePromises)
}
</script>

<template>
  <el-dialog v-model="visible" title="新增设备" width="900px" :close-on-click-modal="false" @close="close">
    <el-form :model="deviceForm" :rules="deviceRules" ref="deviceFormRef" label-width="120px">
      <div class="form-section">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备名称" prop="deviceName">
              <el-input v-model="deviceForm.deviceName" placeholder="请输入设备名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前状态" prop="status">
              <el-select v-model="deviceForm.status" placeholder="请选择设备状态">
                <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备类型" prop="deviceTypeId">
              <el-select v-model="deviceForm.deviceTypeId" placeholder="请选择设备类型" @change="handleTypeChange">
                <el-option v-for="t in deviceTypeOptions" :key="t.value" :label="t.label" :value="t.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brandName">
              <el-select v-model="deviceForm.brandName" placeholder="请选择品牌" @change="handleBrandChange">
                <el-option v-for="b in brandOptions" :key="b.value" :label="b.label" :value="b.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="型号" prop="deviceModel">
              <el-select v-model="deviceForm.deviceModel" placeholder="请选择型号">
                <el-option v-for="m in modelOptions" :key="m.value" :label="m.label" :value="m.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备厂商" prop="manufacturerName">
              <EquipmentManufacturerSelector
                :manufacturer-id="deviceForm.manufacturerId"
                :manufacturer-name="deviceForm.manufacturerName"
                @select="handleManufacturerSelect"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplierId">
              <SupplierSelector :supplier-id="deviceForm.supplierId" :supplier-name="deviceForm.supplierName" @select="handleSupplierSelect" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购日期" prop="purchaseDate">
              <el-date-picker v-model="deviceForm.purchaseDate" type="date" placeholder="请选择采购日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="采购人员" prop="purchaseUserId">
              <el-input v-model="deviceForm.purchaseUserName" placeholder="请选择采购人员" readonly @click="handleSelectUser">
                <template #suffix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购部门" prop="purchaseDeptId">
              <el-input v-model="deviceForm.purchaseDeptName" placeholder="将自动联动采购部门" disabled>
                <template #suffix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="采购价格(元)" prop="purchasePrice">
              <el-input-number v-model="deviceForm.purchasePrice" :min="0" :precision="2" :step="0.01" controls-position="right" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="deviceForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-section">
        <div class="section-title">
          附件（可选）
        </div>
        <el-upload
          class="upload-demo"
          drag
          action="/api/v1/sys/common/upload"
          multiple
          :data="{ biz: 'device-files' }"
          :headers="getUploadHeaders()"
          :file-list="fileList"
          :before-upload="beforeUpload"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
        >
          <div class="el-upload__text">
            将文件拖到此处，或点击上传
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持格式：.rar .zip .doc .docx .pdf .jpg .png .gif，单个文件≤500KB
            </div>
          </template>
        </el-upload>

        <div v-if="fileList.length > 0" class="file-list">
          <div v-for="file in fileList" :key="file.uid" class="file-item">
            <el-icon><Search /></el-icon>
            <span class="file-name">{{ file.name }}</span>
            <el-progress
              v-if="file.status === 'uploading'"
              :percentage="file.percentage || 0"
              :stroke-width="2"
              style="width: 100px; margin: 0 10px;"
            />
            <el-button type="danger" size="small" text @click="handleFileRemove(file)">删除</el-button>
          </div>
        </div>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="close">
        取消
      </el-button>
      <el-button type="primary" @click="submitNewDevice">
        确认
      </el-button>
    </template>

    <!-- 选择器组件挂载（封装在弹窗内部） -->
    <DepartmentUserSelector v-model="userSelectorVisible" :multiple="false" @confirm="handleDepartmentUserConfirm" />
  </el-dialog>
</template>

<style scoped>
.form-section {
  margin-bottom: 16px;
}
.section-title {
  font-weight: 600;
  margin-bottom: 8px;
}
</style>
