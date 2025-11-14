<script setup lang="ts">
import type { FormInstance, FormRules, UploadProps, UploadRawFile } from "element-plus"
import type { DeviceBrandData } from "@/http/api/device"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"
import { Search, UploadFilled } from "@element-plus/icons-vue"
import { genFileId } from "element-plus"
import { getDeviceBrandPage, getEamDeviceList, savePurchaseDeviceRelation } from "@/http/api/device"
import { getSupplierGroupList } from "@/http/api/supplier"

interface Props {
  modelValue: boolean
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 表单引用
const formRef = ref<FormInstance>()
const uploadRef = ref()

// 设备类型/品牌/型号选择状态
const equipmentTypeId = ref<string>("")
const deviceTypeOptions = ref<{ label: string, value: string }[]>([])
const brandOptions = ref<{ label: string, value: string }[]>([])
const modelOptions = ref<{ label: string, value: string }[]>([])
const brandModelList = ref<DeviceBrandData[]>([])
const currentBrandId = ref<string>("")
const submitLoading = ref(false)

// 表单数据
const formData = reactive({
  purchaseName: "",
  equipmentId: "",
  equipmentName: "",
  equipmentType: "",
  brand: "",
  model: "",
  quantity: 2,
  description: "",
  purchaseDeptId: "",
  purchaseDeptName: "",
  purchaseUserId: "",
  purchaseUserName: ""
})

// 加载设备类型列表
async function loadDeviceTypes() {
  try {
    const res = await getSupplierGroupList({ pageNo: 1, pageSize: 1000, functionType: 3 })
    if ((res.code === 200 || res.code === 0) && res.result?.list) {
      deviceTypeOptions.value = (res.result.list || []).map((item: any) => ({ label: item.typeName, value: item.id }))
    }
  } catch (e) {
    console.error("加载设备类型失败", e)
  }
}

// 文件列表
const fileList = ref<any[]>([])
const userSelectorVisible = ref(false)
const deviceOptions = ref<{ label: string, value: string }[]>([])
const deviceLoading = ref(false)
const deviceMap = ref<Record<string, any>>({})

// 表单验证规则
const formRules: FormRules = {
  purchaseName: [
    { required: true, message: "请输入采购申请名称", trigger: "blur" },
    { min: 2, max: 50, message: "采购申请名称长度在 2 到 50 个字符", trigger: "blur" }
  ],
  equipmentId: [
    { required: true, message: "请选择设备名称", trigger: "change" }
  ],
  equipmentType: [
    { required: true, message: "请选择设备类型", trigger: "change" }
  ],
  quantity: [
    { required: true, message: "请输入采购数量", trigger: "blur" },
    { type: "number", min: 1, message: "采购数量不能小于1", trigger: "blur" }
  ],
  description: [
    { max: 200, message: "采购说明不能超过200个字符", trigger: "blur" }
  ],
  purchaseDeptId: [
    { required: true, message: "请选择采购部门", trigger: "change" }
  ],
  purchaseUserId: [
    { required: true, message: "请选择采购人员", trigger: "change" }
  ]
}

function handleTypeChange(id: string) {
  equipmentTypeId.value = id
  const opt = deviceTypeOptions.value.find(t => t.value === id)
  formData.equipmentType = opt?.label || ""
  // 重置品牌与型号
  formData.brand = ""
  formData.model = ""
  brandOptions.value = []
  modelOptions.value = []
  loadBrandOptions()
}

async function loadBrandOptions() {
  try {
    if (!equipmentTypeId.value) {
      brandOptions.value = []
      modelOptions.value = []
      brandModelList.value = []
      return
    }
    const res = await getDeviceBrandPage({ pageNo: 1, pageSize: 1000, functionTypeId: equipmentTypeId.value })
    if ((res.code === 200 || res.code === 0) && res.result?.list) {
      const list = (res.result.list || []) as DeviceBrandData[]
      brandModelList.value = list
      const brands = Array.from(new Set(list.map(i => i.brandName)))
      brandOptions.value = brands.map(b => ({ label: b, value: b }))
      // 若已有品牌则刷新型号选项
      if (formData.brand) {
        const models = list.filter(i => i.brandName === formData.brand).map(i => i.deviceModel)
        modelOptions.value = Array.from(new Set(models)).map(m => ({ label: m, value: m }))
      } else {
        modelOptions.value = []
      }
    } else {
      brandOptions.value = []
      modelOptions.value = []
      brandModelList.value = []
    }
  } catch (e) {
    console.error("加载品牌失败", e)
  }
}

function handleBrandChange(brand: string) {
  formData.brand = brand
  if (!brand) {
    modelOptions.value = []
    formData.model = ""
    return
  }
  const models = brandModelList.value.filter(i => i.brandName === brand).map(i => i.deviceModel)
  modelOptions.value = Array.from(new Set(models)).map(m => ({ label: m, value: m }))
  formData.model = ""
}

function handleSelectUser() {
  userSelectorVisible.value = true
}

function handleDepartmentUserConfirm(users: any[]) {
  if (users.length > 0) {
    const u = users[0]
    formData.purchaseUserId = u.userId
    formData.purchaseUserName = u.realname
    formData.purchaseDeptId = u.departId
    formData.purchaseDeptName = u.departName
  }
  userSelectorVisible.value = false
}

async function loadDeviceOptions() {
  try {
    deviceLoading.value = true
    deviceOptions.value = []
    deviceMap.value = {}

    // 需要设备类型ID、品牌名称与型号来解析 brandId
    if (!equipmentTypeId.value || !formData.brand || !formData.model) {
      deviceLoading.value = false
      return
    }

    const resBrand = await getDeviceBrandPage({ pageNo: 1, pageSize: 1000, functionTypeId: equipmentTypeId.value })
    if (!(resBrand.code === 200 || resBrand.code === 0) || !resBrand.result?.list) {
      deviceLoading.value = false
      return
    }
    const list = resBrand.result.list as DeviceBrandData[]
    const brandRecord = list.find(b => b.brandName === formData.brand && b.deviceModel === formData.model)
    const brandId = brandRecord?.id
    if (!brandId) {
      deviceLoading.value = false
      return
    }
    currentBrandId.value = brandId

    const res = await getEamDeviceList({ brandId })
    if (res.code === 200 || res.success) {
      const arr = Array.isArray(res.result) ? res.result : []
      deviceOptions.value = arr.map((item: any) => ({ label: item.deviceName, value: item.id }))
      deviceMap.value = arr.reduce((acc: Record<string, any>, cur: any) => {
        acc[cur.id] = cur
        return acc
      }, {})
    }
  } catch (error) {
    console.error("加载设备列表失败", error)
    ElMessage.error("设备列表加载失败")
  } finally {
    deviceLoading.value = false
  }
}

function clearSelectedDevice() {
  formData.equipmentId = ""
  formData.equipmentName = ""
}

function handleDeviceChange(id: string) {
  formData.equipmentId = id
  const item = deviceMap.value[id]
  formData.equipmentName = item?.deviceName || ""
}

// 文件上传超出限制
const handleExceed: UploadProps["onExceed"] = (files) => {
  uploadRef.value!.clearFiles()
  const file = files[0] as UploadRawFile
  file.uid = genFileId()
  uploadRef.value!.handleStart(file)
}

// 文件上传前检查
function beforeUpload(file: any) {
  const isValidType = /\.(rar|zip|doc|docx|pdf|jpg|jpeg|png)$/i.test(file.name)
  const isLt500K = file.size / 1024 < 500

  if (!isValidType) {
    ElMessage.error("上传文件格式不正确!")
    return false
  }
  if (!isLt500K) {
    ElMessage.error("上传文件大小不能超过 500KB!")
    return false
  }
  return true
}

// 重置表单
function resetForm() {
  formData.purchaseName = ""
  formData.equipmentId = ""
  formData.equipmentName = ""
  formData.equipmentType = ""
  formData.brand = ""
  formData.model = ""
  formData.quantity = 2
  formData.description = ""
  formData.purchaseDeptId = ""
  formData.purchaseDeptName = ""
  formData.purchaseUserId = ""
  formData.purchaseUserName = ""
  deviceOptions.value = []
  deviceMap.value = {}
  fileList.value = []
  formRef.value?.clearValidate()
}

// 关闭弹窗
function handleClose() {
  resetForm()
  visible.value = false
}

// 保存
async function buildExtDTOsAndTotal() {
  // 确保 brandId 存在，若不存在再拉取一次
  if (!currentBrandId.value && equipmentTypeId.value && formData.brand && formData.model) {
    try {
      const resBrand = await getDeviceBrandPage({ pageNo: 1, pageSize: 1000, functionTypeId: equipmentTypeId.value })
      const list = resBrand.result?.list || []
      const record = (list as DeviceBrandData[]).find(b => b.brandName === formData.brand && b.deviceModel === formData.model)
      currentBrandId.value = record?.id || ""
    } catch {}
  }

  // 拉取设备价格
  let priceMap: Record<string, number> = {}
  if (currentBrandId.value) {
    try {
      const res = await getEamDeviceList({ brandId: currentBrandId.value })
      const arr = Array.isArray(res.result) ? res.result : []
      priceMap = arr.reduce((acc: Record<string, number>, cur: any) => {
        const price = typeof cur.purchasePrice === "number" ? cur.purchasePrice : Number(cur.purchasePrice || 0)
        acc[cur.id] = Number.isNaN(price) ? 0 : price
        return acc
      }, {})
    } catch (e) {
      console.error("获取设备价格失败", e)
    }
  }

  const quantity = Number(formData.quantity) || 1
  const ids = formData.equipmentId ? [formData.equipmentId] : []
  const dtos = ids.map(id => ({
    deviceBrandId: currentBrandId.value,
    deviceId: id,
    purchaseCount: quantity,
    purchasePrice: priceMap[id] ?? 0
  }))

  const totalAmount = dtos.reduce((sum, cur) => sum + cur.purchaseCount * cur.purchasePrice, 0)
  return { dtos, totalAmount }
}

async function handleSave() {
  formRef.value?.validate(async (valid) => {
    if (!valid) {
      ElMessage.error("请完善必填信息")
      return
    }
    try {
      submitLoading.value = true
      const { dtos, totalAmount } = await buildExtDTOsAndTotal()
      const files = fileList.value.map((f: any) => ({ file: f.url || f.name || "" }))
      const payload = {
        purchaseName: formData.purchaseName,
        purchaseDeptId: formData.purchaseDeptId,
        purchaseDeptName: formData.purchaseDeptName,
        purchaseUserId: formData.purchaseUserId,
        purchaseUserName: formData.purchaseUserName,
        purchaseDate: "",
        flowStatus: "1",
        storeStatus: "1",
        totalAmount,
        purchaseType: "2",
        remarks: formData.description,
        eamPurchaseApplicationFileDTOS: files,
        eamDeviceInfoExtDTOS: dtos
      }
      const res = await savePurchaseDeviceRelation(payload)
      if (res.code === 200 || res.success) {
        ElMessage.success("保存成功")
        emit("confirm", payload)
        handleClose()
      } else {
        ElMessage.error(res.message || "保存失败")
      }
    } catch (error) {
      console.error("保存失败", error)
      ElMessage.error("保存失败")
    } finally {
      submitLoading.value = false
    }
  })
}

// 保存并提交
async function handleSaveAndSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) {
      ElMessage.error("请完善必填信息")
      return
    }
    try {
      submitLoading.value = true
      const { dtos, totalAmount } = await buildExtDTOsAndTotal()
      const files = fileList.value.map((f: any) => ({ file: f.url || f.name || "" }))
      const payload = {
        purchaseName: formData.purchaseName,
        purchaseDeptId: formData.purchaseDeptId,
        purchaseDeptName: formData.purchaseDeptName,
        purchaseUserId: formData.purchaseUserId,
        purchaseUserName: formData.purchaseUserName,
        purchaseDate: "",
        flowStatus: "1",
        storeStatus: "1",
        totalAmount,
        purchaseType: "2",
        remarks: formData.description,
        eamPurchaseApplicationFileDTOS: files,
        eamDeviceInfoExtDTOS: dtos
      }
      const res = await savePurchaseDeviceRelation(payload)
      if (res.code === 200 || res.success) {
        ElMessage.success("保存并提交成功")
        emit("confirm", payload)
        handleClose()
      } else {
        ElMessage.error(res.message || "保存并提交失败")
      }
    } catch (error) {
      console.error("保存并提交失败", error)
      ElMessage.error("保存并提交失败")
    } finally {
      submitLoading.value = false
    }
  })
}
// 监听品牌与型号变化，动态刷新设备列表
watch(() => [formData.brand, formData.model, equipmentTypeId.value], () => {
  clearSelectedDevice()
  loadDeviceOptions()
})

onMounted(() => {
  loadDeviceTypes()
})
</script>

<template>
  <el-dialog
    v-model="visible"
    title="设备采购申请"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      class="purchase-form"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="采购申请名称" prop="purchaseName" required>
            <el-input
              v-model="formData.purchaseName"
              placeholder="请输入采购申请名称"
              maxlength="50"
              show-word-limit
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购数量" prop="quantity" required>
            <el-input-number
              v-model="formData.quantity"
              :min="1"
              :max="9999"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="采购人员" prop="purchaseUserId" required>
            <el-input
              v-model="formData.purchaseUserName"
              placeholder="请选择采购人员"
              readonly
              @click="handleSelectUser"
            >
              <template #suffix>
                <el-icon class="cursor-pointer">
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购部门" prop="purchaseDeptId" required>
            <el-input
              v-model="formData.purchaseDeptName"
              placeholder="将自动联动采购部门"
              disabled
            >
              <template #suffix>
                <el-icon>
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="设备类型" prop="equipmentType" required>
            <el-select
              v-model="equipmentTypeId"
              placeholder="请选择设备类型"
              filterable
              clearable
              @change="handleTypeChange"
            >
              <el-option v-for="t in deviceTypeOptions" :key="t.value" :label="t.label" :value="t.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备品牌" prop="brand">
            <el-select
              v-model="formData.brand"
              placeholder="请选择品牌"
              :disabled="!equipmentTypeId"
              filterable
              clearable
              @change="handleBrandChange"
            >
              <el-option v-for="b in brandOptions" :key="b.value" :label="b.label" :value="b.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="设备型号" prop="model">
            <el-select
              v-model="formData.model"
              placeholder="请选择型号"
              :disabled="!formData.brand"
              filterable
              clearable
            >
              <el-option v-for="m in modelOptions" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备名称" prop="equipmentId" required>
            <el-select
              v-model="formData.equipmentId"
              placeholder="请选择设备名称"
              :disabled="!formData.brand || !formData.model"
              :loading="deviceLoading"
              filterable
              clearable
              @change="handleDeviceChange"
            >
              <el-option
                v-for="opt in deviceOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="采购说明" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="4"
          placeholder="请输入采购说明"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="参数文件" prop="attachments">
        <el-upload
          ref="uploadRef"
          v-model:file-list="fileList"
          :auto-upload="false"
          :limit="5"
          :on-exceed="handleExceed"
          :before-upload="beforeUpload"
          multiple
          drag
        >
          <el-icon class="el-icon--upload">
            <UploadFilled />
          </el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持扩展名：.rar .zip .doc .docx .pdf .jpg ...
              <br>
              单个文件大小不超过500kb以内
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>

    <!-- 选择器组件挂载（封装在弹窗内部） -->
    <DepartmentUserSelector
      v-model="userSelectorVisible"
      :multiple="false"
      @confirm="handleDepartmentUserConfirm"
    />

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose" :disabled="submitLoading">
          取消
        </el-button>
        <el-button type="primary" @click="handleSave" :loading="submitLoading">
          保存
        </el-button>
        <el-button type="success" @click="handleSaveAndSubmit" :loading="submitLoading">
          保存并提交
        </el-button>
      </div>
    </template>

    <!-- 移除类型选择弹窗，改为内联下拉选择 -->
  </el-dialog>
</template>

<style lang="scss" scoped>
.purchase-form {
  .el-form-item {
    margin-bottom: 20px;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cursor-pointer {
  cursor: pointer;
}

:deep(.el-upload-dragger) {
  padding: 20px;
}

:deep(.el-upload__tip) {
  margin-top: 10px;
  color: var(--el-text-color-regular);
  font-size: 12px;
  line-height: 1.4;
}
</style>
