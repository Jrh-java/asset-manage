<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"

interface FormData {
  id?: string
  sparePartsName: string
  sparePartsNo: string
  model: string
  brand: string
  supplierId: string
  supplierName: string
  supplierTel: string
  lifespan: number | null
  safetyStockQuantity: number | null
  maxInventoryQuantity: number | null
  unitPrice: number | null
  unit: string
  remarks: string
}

interface EditData {
  id: string
  sparePartsName: string
  sparePartsNo: string
  model: string
  brand: string
  supplierId: string
  supplierName: string
  supplierTel: string
  lifespan: number | null
  safetyStockQuantity: number | null
  maxInventoryQuantity: number | null
  unit: string
  unitPrice: number | null
  remarks: string
  crtTime: string
  crtUser: string
  crtName: string
  updTime: string
  updUser: string
  updName: string
}

// Props & Emits
interface Props {
  modelValue: boolean
  data?: EditData | null
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: FormData): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const formRef = ref<FormInstance>()

const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 表单数据
const formData = reactive<FormData>({
  id: undefined,
  sparePartsName: "",
  sparePartsNo: "",
  model: "",
  brand: "",
  supplierId: "",
  supplierName: "",
  supplierTel: "",
  lifespan: null,
  safetyStockQuantity: null,
  maxInventoryQuantity: null,
  unitPrice: null,
  unit: "",
  remarks: ""
})

// 表单验证规则
const formRules: FormRules = {
  sparePartsName: [{ required: true, message: "请输入备品备件名称", trigger: "blur" }],
  sparePartsNo: [{ required: true, message: "请输入备件编号", trigger: "blur" }],
  model: [{ required: true, message: "请输入规格型号", trigger: "blur" }],
  supplierId: [{ required: true, message: "请输入供应商ID", trigger: "blur" }],
  supplierName: [{ required: true, message: "请输入供应商名称", trigger: "blur" }],
  supplierTel: [
    { required: true, message: "请输入供应商联系电话", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }
  ],
  lifespan: [
    { required: true, message: "请输入寿命时长", trigger: "blur" },
    { type: "number", min: 0, message: "寿命时长不能小于0", trigger: "blur" }
  ],
  safetyStockQuantity: [
    { required: true, message: "请输入安全库存数量", trigger: "blur" },
    { type: "number", min: 0, message: "安全库存数量不能小于0", trigger: "blur" }
  ],
  maxInventoryQuantity: [
    { required: true, message: "请输入最高库存数量", trigger: "blur" },
    { type: "number", min: 0, message: "最高库存数量不能小于0", trigger: "blur" }
  ],
  unitPrice: [
    { required: true, message: "请输入单价", trigger: "blur" },
    { type: "number", min: 0, message: "单价不能小于0", trigger: "blur" }
  ],
  unit: [{ required: true, message: "请选择单位", trigger: "change" }]
}

// 监听弹窗显示状态，每次打开时重新填充数据
watch(() => props.modelValue, (isVisible) => {
  if (isVisible && props.data) {
    fillFormData(props.data)
  }
})

// 同时监听数据变化
watch(() => props.data, (newData) => {
  if (newData && props.modelValue) {
    fillFormData(newData)
  }
})

// 填充表单数据
function fillFormData(data: EditData) {
  formData.id = data.id
  formData.sparePartsName = data.sparePartsName
  formData.sparePartsNo = data.sparePartsNo
  formData.model = data.model
  formData.brand = data.brand
  formData.supplierId = data.supplierId
  formData.supplierName = data.supplierName
  formData.supplierTel = data.supplierTel
  formData.lifespan = data.lifespan
  formData.safetyStockQuantity = data.safetyStockQuantity
  formData.maxInventoryQuantity = data.maxInventoryQuantity
  formData.unitPrice = data.unitPrice
  formData.unit = data.unit
  formData.remarks = data.remarks
}

// 重置表单
function resetForm() {
  formData.id = undefined
  formData.sparePartsName = ""
  formData.sparePartsNo = ""
  formData.model = ""
  formData.brand = ""
  formData.supplierId = ""
  formData.supplierName = ""
  formData.supplierTel = ""
  formData.lifespan = null
  formData.safetyStockQuantity = null
  formData.maxInventoryQuantity = null
  formData.unitPrice = null
  formData.unit = ""
  formData.remarks = ""
  formRef.value?.clearValidate()
}

// 关闭弹窗
function handleClose() {
  visible.value = false
  // 延迟重置表单，避免影响关闭动画
  nextTick(() => {
    resetForm()
  })
}

// 提交表单
function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (valid) {
      emit("confirm", { ...formData })
      ElMessage.success("保存成功")
      handleClose()
    } else {
      ElMessage.error("请完善必填信息")
    }
  })
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="编辑备品备件"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      class="edit-form"
    >
      <!-- 基础信息区域 -->
      <div class="form-section">
        <h4 class="section-title">
          基础信息
        </h4>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="备品备件名称" prop="sparePartsName" required>
              <el-input v-model="formData.sparePartsName" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备件编号" prop="sparePartsNo" required>
              <el-input v-model="formData.sparePartsNo" placeholder="请输入" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="model" required>
              <el-input v-model="formData.model" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brand">
              <el-input v-model="formData.brand" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="供应商ID" prop="supplierId" required>
              <el-input v-model="formData.supplierId" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商名称" prop="supplierName" required>
              <el-input v-model="formData.supplierName" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商联系电话" prop="supplierTel" required>
              <el-input v-model="formData.supplierTel" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="寿命时长 (天)" prop="lifespan" required>
              <el-input-number
                v-model="formData.lifespan"
                :min="0"
                placeholder="请输入"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="安全库存数量" prop="safetyStockQuantity" required>
              <el-input-number
                v-model="formData.safetyStockQuantity"
                :min="0"
                placeholder="请输入"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最高库存数量" prop="maxInventoryQuantity" required>
              <el-input-number
                v-model="formData.maxInventoryQuantity"
                :min="0"
                placeholder="请输入"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单价 (元)" prop="unitPrice" required>
              <el-input-number
                v-model="formData.unitPrice"
                :min="0"
                :precision="2"
                placeholder="请输入"
                controls-position="right"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit" required>
              <el-select v-model="formData.unit" placeholder="请选择" style="width: 100%">
                <el-option label="个" value="个" />
                <el-option label="千克" value="千克" />
                <el-option label="米" value="米" />
                <el-option label="升" value="升" />
                <el-option label="套" value="套" />
                <el-option label="台" value="台" />
                <el-option label="只" value="只" />
                <el-option label="张" value="张" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remarks">
              <el-input
                v-model="formData.remarks"
                type="textarea"
                :rows="3"
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleSubmit">
          保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.edit-form {
  .form-section {
    margin-bottom: 30px;

    .section-title {
      margin: 0 0 20px 0;
      font-size: 16px;
      font-weight: 600;
      color: #303133;
      border-bottom: 1px solid #e4e7ed;
      padding-bottom: 10px;
    }
  }

  .el-form-item {
    margin-bottom: 20px;
  }
}

.dialog-footer {
  text-align: right;
}
</style>
