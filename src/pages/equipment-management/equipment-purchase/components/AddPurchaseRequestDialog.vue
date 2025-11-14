<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { ArrowRight } from "@element-plus/icons-vue"
import ManufacturerSelectionDialog from "./ManufacturerSelectionDialog.vue"
import PurchaseRequestSelectionDialog from "./PurchaseRequestSelectionDialog.vue"
import PurchaserSelectionDialog from "./PurchaserSelectionDialog.vue"
import SupplierSelectionDialog from "./SupplierSelectionDialog.vue"

interface Props {
  modelValue: boolean
  data?: any
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: any): void
}

const props = withDefaults(defineProps<Props>(), {
  data: null
})

const emit = defineEmits<Emits>()

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 是否为编辑模式
const isEdit = computed(() => !!props.data)

// 表单引用
const formRef = ref<FormInstance>()

// 提交加载状态
const submitLoading = ref(false)

// 表单数据
const formData = reactive({
  purchaseName: "",
  purchaser: "",
  supplier: "",
  purchaseDate: "",
  manufacturer: "",
  description: ""
})

// 选中的采购设备列表
const selectedEquipments = ref<any[]>([])

// 表单验证规则
const formRules: FormRules = {
  purchaseName: [
    { required: true, message: "请输入采购名称", trigger: "blur" },
    { min: 2, max: 50, message: "采购名称长度在 2 到 50 个字符", trigger: "blur" }
  ],
  purchaser: [
    { required: true, message: "请选择采购人员", trigger: "blur" }
  ],
  supplier: [
    { required: true, message: "请选择供应商", trigger: "blur" }
  ],
  purchaseDate: [
    { required: true, message: "请选择采购日期", trigger: "change" }
  ],
  manufacturer: [
    { required: true, message: "请选择设备厂商", trigger: "blur" }
  ],
  description: [
    { max: 200, message: "采购说明不能超过200个字符", trigger: "blur" }
  ]
}

// 选择弹窗状态
const purchaserDialogVisible = ref(false)
const supplierDialogVisible = ref(false)
const manufacturerDialogVisible = ref(false)
const purchaseRequestDialogVisible = ref(false)

// 监听数据变化，回填表单
watch(() => props.data, (newData) => {
  if (newData && props.modelValue) {
    Object.assign(formData, newData)
    selectedEquipments.value = newData.equipments || []
  } else if (props.modelValue && !newData) {
    // 新增模式，重置表单
    resetForm()
  }
}, { immediate: true })

// 重置表单
function resetForm() {
  Object.assign(formData, {
    purchaseName: "",
    purchaser: "",
    supplier: "",
    purchaseDate: "",
    manufacturer: "",
    description: ""
  })
  selectedEquipments.value = []
  formRef.value?.clearValidate()
}

// 选择采购人员
function handleSelectPurchaser() {
  purchaserDialogVisible.value = true
}

// 选择供应商
function handleSelectSupplier() {
  supplierDialogVisible.value = true
}

// 选择设备厂商
function handleSelectManufacturer() {
  manufacturerDialogVisible.value = true
}

// 选择采购申请
function handleSelectPurchaseRequest() {
  purchaseRequestDialogVisible.value = true
}

// 采购人员选择确认
function handlePurchaserConfirm(purchaser: any) {
  formData.purchaser = purchaser.name
  purchaserDialogVisible.value = false
}

// 供应商选择确认
function handleSupplierConfirm(supplier: any) {
  formData.supplier = supplier.name
  supplierDialogVisible.value = false
}

// 设备厂商选择确认
function handleManufacturerConfirm(manufacturer: any) {
  formData.manufacturer = manufacturer.name
  manufacturerDialogVisible.value = false
}

// 采购申请选择确认
function handlePurchaseRequestConfirm(requests: any[]) {
  selectedEquipments.value = [...selectedEquipments.value, ...requests]
  purchaseRequestDialogVisible.value = false
}

// 删除设备
function removeEquipment(index: number) {
  selectedEquipments.value.splice(index, 1)
}

// 确认提交
async function handleConfirm() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (selectedEquipments.value.length === 0) {
      ElMessage.warning("请至少选择一个采购设备")
      return
    }

    submitLoading.value = true

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000))

    const submitData = {
      ...formData,
      equipments: selectedEquipments.value
    }

    emit("confirm", submitData)
    ElMessage.success(isEdit.value ? "修改成功" : "新增成功")
  } catch (error) {
    console.error("表单验证失败:", error)
    ElMessage.error("请检查表单填写是否正确")
  } finally {
    submitLoading.value = false
  }
}

// 关闭弹窗
function handleClose() {
  visible.value = false
  resetForm()
}
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑设备采购' : '新增设备采购'"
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
      <div class="form-section">
        <h4 class="section-title">
          基础信息
        </h4>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购名称" prop="purchaseName">
              <el-input v-model="formData.purchaseName" placeholder="请输入采购名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购人员" prop="purchaser">
              <el-input
                v-model="formData.purchaser"
                placeholder="请选择采购人员"
                readonly
                @click="handleSelectPurchaser"
                style="cursor: pointer"
              >
                <template #suffix>
                  <el-icon><ArrowRight /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplier">
              <el-input
                v-model="formData.supplier"
                placeholder="请选择供应商"
                readonly
                @click="handleSelectSupplier"
                style="cursor: pointer"
              >
                <template #suffix>
                  <el-icon><ArrowRight /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购日期" prop="purchaseDate">
              <el-date-picker
                v-model="formData.purchaseDate"
                type="date"
                placeholder="请选择采购日期"
                style="width: 100%"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备厂商" prop="manufacturer">
              <el-input
                v-model="formData.manufacturer"
                placeholder="请选择设备厂商"
                readonly
                @click="handleSelectManufacturer"
                style="cursor: pointer"
              >
                <template #suffix>
                  <el-icon><ArrowRight /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购说明" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                :rows="3"
                placeholder="请输入采购说明"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <div class="form-section">
        <div class="section-header">
          <h4 class="section-title">
            选择采购设备
          </h4>
          <el-button type="primary" @click="handleSelectPurchaseRequest">
            选择采购申请
          </el-button>
        </div>
        <el-table :data="selectedEquipments" border style="width: 100%">
          <el-table-column prop="requestNo" label="采购申请单号" width="150" />
          <el-table-column prop="equipmentName" label="设备名称" />
          <el-table-column prop="equipmentType" label="设备类型" />
          <el-table-column prop="brand" label="品牌" />
          <el-table-column prop="model" label="型号" />
          <el-table-column prop="quantity" label="申请数量" width="100" />
          <el-table-column prop="department" label="申请部门" />
          <el-table-column prop="applicant" label="申请人" />
          <el-table-column prop="applyTime" label="申请时间" width="150" />
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" size="small" @click="removeEquipment($index)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm" :loading="submitLoading">
          {{ isEdit ? '保存' : '新增' }}
        </el-button>
      </div>
    </template>

    <!-- 采购人员选择弹窗 -->
    <PurchaserSelectionDialog
      v-model="purchaserDialogVisible"
      @confirm="handlePurchaserConfirm"
    />

    <!-- 供应商选择弹窗 -->
    <SupplierSelectionDialog
      v-model="supplierDialogVisible"
      @confirm="handleSupplierConfirm"
    />

    <!-- 设备厂商选择弹窗 -->
    <ManufacturerSelectionDialog
      v-model="manufacturerDialogVisible"
      @confirm="handleManufacturerConfirm"
    />

    <!-- 采购申请选择弹窗 -->
    <PurchaseRequestSelectionDialog
      v-model="purchaseRequestDialogVisible"
      @confirm="handlePurchaseRequestConfirm"
    />
  </el-dialog>
</template>

<style scoped lang="scss">
.purchase-form {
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

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;

      .section-title {
        margin: 0;
        border-bottom: none;
        padding-bottom: 0;
      }
    }
  }

  .el-input[readonly] {
    cursor: pointer;

    :deep(.el-input__inner) {
      cursor: pointer;
    }
  }
}

.dialog-footer {
  text-align: right;
}

// 响应式设计
@media (max-width: 768px) {
  .purchase-form {
    .form-section {
      .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
      }
    }
  }
}
</style>
