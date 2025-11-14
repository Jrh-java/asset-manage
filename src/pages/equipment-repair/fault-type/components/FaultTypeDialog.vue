<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { createSupplierGroup, updateSupplierGroup } from "@/http/api/supplier"

// 表单数据类型（仅保留类型名称）
interface FaultTypeFormData {
  id?: string
  typeName: string
}

// Props 定义
interface Props {
  visible: boolean
  formData?: FaultTypeFormData | null
  isEdit: boolean
}

// Emits 定义
interface Emits {
  (e: "update:visible", value: boolean): void
  (e: "success"): void
}

// Props 和 Emits
const props = withDefaults(defineProps<Props>(), {
  visible: false,
  formData: null,
  isEdit: false
})
const emit = defineEmits<Emits>()

// 响应式数据（自动导入 ref/reactive/watch）
const formRef = ref<FormInstance>()
const loading = ref(false)
const formData = reactive<FaultTypeFormData>({
  typeName: ""
})

// 表单验证规则（仅类型名称）
const formRules: FormRules = {
  typeName: [
    { required: true, message: "请输入类型名称", trigger: "blur" },
    { min: 1, max: 50, message: "长度在 1 到 50 个字符", trigger: "blur" }
  ]
}

// 弹窗打开时重置并回填
watch(
  () => props.visible,
  (opened) => {
    if (opened) {
      resetForm()
      if (props.isEdit && props.formData) {
        Object.assign(formData, props.formData)
      }
    }
  }
)

// 重置表单
function resetForm() {
  formData.typeName = ""
  formRef.value?.clearValidate()
}

function handleClose() {
  emit("update:visible", false)
}

// 确认提交：根据 isEdit 调用新增或更新接口，确保 functionType=4
async function handleConfirm() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
    loading.value = true

    if (props.isEdit && formData.id) {
      await updateSupplierGroup({ id: formData.id, typeName: formData.typeName, functionType: 4 })
      ElMessage.success("编辑成功")
    } else {
      await createSupplierGroup({ typeName: formData.typeName, functionType: 4 })
      ElMessage.success("新增成功")
    }

    emit("success")
  } catch (error) {
    console.error("保存故障类型失败:", error)
    ElMessage.error("保存失败，请稍后重试")
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑故障类型' : '新增故障类型'"
    width="400px"
    :close-on-click-modal="false"
    @update:model-value="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="80px"
    >
      <el-form-item label="类型名称" prop="typeName">
        <el-input
          v-model="formData.typeName"
          placeholder="请输入类型名称"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.dialog-footer {
  text-align: right;
}
</style>
