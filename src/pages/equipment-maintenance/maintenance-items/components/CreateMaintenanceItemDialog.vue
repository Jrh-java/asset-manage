<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { MaintenanceItemSaveParams } from "@/http/api/maintenance-items"
import type { UserInfo } from "@/http/api/system"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"

interface Props {
  visible: boolean
  functionTypeId: string
  functionTypeName: string
  initialData?: Partial<MaintenanceItemSaveParams>
  externalSubmitting?: boolean
}

const { visible, functionTypeId, functionTypeName, initialData, externalSubmitting = false } = defineProps<Props>()
const emit = defineEmits<{
  (e: "update:visible", v: boolean): void
  (e: "submit", payload: MaintenanceItemSaveParams): void
}>()

const localVisible = computed({
  get: () => visible,
  set: (v: boolean) => emit("update:visible", v)
})

const formRef = ref<FormInstance>()
const submitting = ref(false)
const userSelectorVisible = ref(false)
const isFillValue = computed(() => form.judgmentCriteria === 2)

// 兼容后端不同字段命名的安全读取工具
function pickString(obj: unknown, keys: string[]): string {
  const rec = obj as Record<string, unknown>
  for (const k of keys) {
    const v = rec?.[k]
    if (v != null) return String(v)
  }
  return ""
}

function pickNumOrStr(obj: unknown, keys: string[]): number | string | undefined {
  const rec = obj as Record<string, unknown>
  for (const k of keys) {
    const v = rec?.[k]
    if (typeof v === "number" || typeof v === "string") return v as number | string
  }
  return undefined
}

const form = reactive<MaintenanceItemSaveParams>({
  id: pickString(initialData ?? {}, ["id"]),
  itemName: pickString(initialData ?? {}, ["itemName"]),
  inspectionMethod: pickString(initialData ?? {}, ["inspectionMethod"]),
  inspectionTool: pickString(initialData ?? {}, ["inspectionTool"]),
  inspectionBanlance: pickString(initialData ?? {}, ["inspectionBanlance"]),
  judgmentCriteria: Number((initialData?.judgmentCriteria ?? 1) as number),
  functionTypeId,
  functionTypeName,
  standardUpperLimit: pickNumOrStr(initialData ?? {}, ["standardUpperLimit", "standardUpper"]),
  standardLowerLimit: pickNumOrStr(initialData ?? {}, ["standardLowerLimit", "standardLower"]),
  excutorId: pickString(initialData ?? {}, ["excutorId", "executorId"]),
  excutorName: pickString(initialData ?? {}, ["excutorName", "executorName"]),
  remarks: pickString(initialData ?? {}, ["remarks"])
})

const rules: FormRules = {
  itemName: [{ required: true, message: "请输入项目名称", trigger: "blur" }],
  judgmentCriteria: [{ required: true, message: "请选择判断标准", trigger: "change" }],
  functionTypeId: [{ required: true, message: "缺少分组ID", trigger: "change" }],
  functionTypeName: [{ required: true, message: "缺少分组名称", trigger: "change" }]
}

const dialogTitle = computed(() => (form.id ? "编辑保养项目" : "新增保养项目"))

function handleCancel(): void {
  emit("update:visible", false)
}

async function handleConfirm(): Promise<void> {
  if (!formRef.value) return
  try {
    submitting.value = true
    await formRef.value.validate()
    emit("submit", { ...form })
  } finally {
    submitting.value = false
  }
}

function openUserSelector() {
  userSelectorVisible.value = true
}

function onUserConfirm(users: UserInfo[]) {
  const u = users?.[0]
  if (u) {
    // 兼容不同字段命名（id/userId、realname/username）
    form.excutorId = pickString(u, ["id", "userId"])
    form.excutorName = pickString(u, ["realname", "username"])
  }
  userSelectorVisible.value = false
}

// 弹窗打开或初始数据变化时，同步表单数据
watch(
  () => [visible, initialData],
  () => {
    if (!visible) return
    const init = initialData ?? {}
    form.id = pickString(init, ["id"])
    form.itemName = pickString(init, ["itemName"])
    form.inspectionMethod = pickString(init, ["inspectionMethod"])
    form.inspectionTool = pickString(init, ["inspectionTool"])
    form.inspectionBanlance = pickString(init, ["inspectionBanlance"])
    form.judgmentCriteria = Number((((init as any).judgmentCriteria ?? 1) as number))
    // 分组信息优先使用初始数据，其次使用父组件传入的 props
    form.functionTypeId = pickString(init, ["functionTypeId"]) || functionTypeId
    form.functionTypeName = pickString(init, ["functionTypeName"]) || functionTypeName
    form.standardUpperLimit = pickNumOrStr(init, ["standardUpperLimit", "standardUpper"])
    form.standardLowerLimit = pickNumOrStr(init, ["standardLowerLimit", "standardLower"])
    // 兼容 excutor/executor 字段命名
    form.excutorId = pickString(init, ["excutorId", "executorId"])
    form.excutorName = pickString(init, ["excutorName", "executorName"])
    form.remarks = pickString(init, ["remarks"])
  },
  { immediate: true }
)
</script>

<template>
  <el-dialog
    v-model="localVisible"
    :title="dialogTitle"
    width="720px"
    :close-on-click-modal="false"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
      <div class="form-grid">
        <el-form-item label="项目名称" prop="itemName">
          <el-input v-model="form.itemName" placeholder="请输入项目名称" />
        </el-form-item>

        <el-form-item label="检验方法" prop="inspectionMethod">
          <el-input v-model="form.inspectionMethod" placeholder="请输入检验方法" />
        </el-form-item>

        <el-form-item label="检验工具" prop="inspectionTool">
          <el-input v-model="form.inspectionTool" placeholder="请输入检验工具" />
        </el-form-item>

        <el-form-item label="检验标准" prop="inspectionBanlance">
          <el-input v-model="form.inspectionBanlance" placeholder="请输入检验标准" />
        </el-form-item>

        <el-form-item label="判断标准" prop="judgmentCriteria">
          <el-radio-group v-model="form.judgmentCriteria">
            <el-radio :label="1">
              直接确认
            </el-radio>
            <el-radio :label="2">
              填写值
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="所属分组ID" prop="functionTypeId">
          <el-input v-model="form.functionTypeId" disabled />
        </el-form-item>

        <el-form-item label="所属分组名称" prop="functionTypeName">
          <el-input v-model="form.functionTypeName" disabled />
        </el-form-item>

        <el-form-item label="标准上限" prop="standardUpperLimit">
          <el-input-number v-if="isFillValue" v-model="form.standardUpperLimit" :min="0" :controls="false" placeholder="" />
          <el-input v-else v-model="form.standardUpperLimit" placeholder="请输入标准上限（文本）" />
        </el-form-item>

        <el-form-item label="标准下限" prop="standardLowerLimit">
          <el-input-number v-if="isFillValue" v-model="form.standardLowerLimit" :min="0" :controls="false" placeholder="" />
          <el-input v-else v-model="form.standardLowerLimit" placeholder="请输入标准下限（文本）" />
        </el-form-item>

        <el-form-item label="执行人" prop="excutorName">
          <el-input v-model="form.excutorName" placeholder="点击选择执行人" readonly @click="openUserSelector" />
        </el-form-item>

        <el-form-item class="col-span-2" label="备注" prop="remarks">
          <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">
          取 消
        </el-button>
        <el-button type="primary" :loading="externalSubmitting || submitting" @click="handleConfirm">
          确 认
        </el-button>
      </div>
    </template>
    <!-- 人员选择弹窗组件 -->
    <DepartmentUserSelector v-model="userSelectorVisible" :multiple="false" @confirm="onUserConfirm" />
  </el-dialog>
</template>

<style scoped lang="scss">
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 20px;
}
.col-span-2 {
  grid-column: span 2;
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

</style>
