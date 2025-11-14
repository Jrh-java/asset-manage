<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { UserInfo } from "@/http/api/system"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"
import { Search } from "@element-plus/icons-vue"
import { generateWarehouseLocationDetailName, validateDuplicateLocationNames } from "@/http/api/warehouse"

interface LocationItem {
  id: number
  prefix: string
  shelfNumber: string
  layer: string
  position: string
  warehouseLocationDetailName?: string
}

interface FormData {
  name: string
  type: string
  manager: string
  contact: string
  address: string
  remark: string
  locations: LocationItem[]
}

interface ManagerOption {
  id: string
  name: string
  phone: string
}

// Props & Emits
interface Props {
  modelValue: boolean
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: FormData): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const formRef = ref<FormInstance>()
let locationIdCounter = 1

// 部门人员选择器相关
const showUserSelector = ref(false)
const manageUserDisplayName = ref("")

const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 管理人员选项 (Mock数据)
const managerOptions: ManagerOption[] = [
  { id: "1", name: "张三", phone: "13812345678" },
  { id: "2", name: "李四", phone: "13812345679" },
  { id: "3", name: "王五", phone: "13812345680" },
  { id: "4", name: "赵六", phone: "13812345681" }
]

// 表单数据
const formData = reactive<FormData>({
  name: "",
  type: "",
  manager: "",
  contact: "",
  address: "",
  remark: "",
  locations: [
    {
      id: locationIdCounter++,
      prefix: "",
      shelfNumber: "",
      layer: "",
      position: ""
    }
  ]
})

// 重复库位名称验证错误信息
const duplicateLocationError = ref<string>("")

// 表单验证规则
const formRules: FormRules = {
  name: [{ required: true, message: "请输入库房名称", trigger: "blur" }],
  type: [{ required: true, message: "请选择库房类型", trigger: "change" }],
  manager: [{ required: true, message: "请选择管理人员", trigger: "change" }],
  address: [{ required: false, message: "请输入库房地址", trigger: "blur" }]
}

// 库位验证规则
const locationRules = {
  prefix: [{ required: true, message: "请输入库位前缀", trigger: "blur" }],
  shelfNumber: [{ required: true, message: "请输入货架号", trigger: "blur" }],
  layer: [{ required: true, message: "请输入层数", trigger: "blur" }],
  position: [{ required: true, message: "请输入货位数", trigger: "blur" }]
}

// 自动生成库位名称
function updateLocationDetailName(location: LocationItem) {
  if (location.prefix && location.shelfNumber && location.layer && location.position) {
    location.warehouseLocationDetailName = generateWarehouseLocationDetailName(
      location.prefix,
      location.shelfNumber,
      location.layer,
      location.position
    )
  } else {
    location.warehouseLocationDetailName = ""
  }

  // 每次更新后检查重复
  validateLocationNames()
}

// 验证库位名称是否重复
function validateLocationNames() {
  const locationDTOs = formData.locations
    .filter(loc => loc.warehouseLocationDetailName)
    .map(loc => ({
      warehouseLocationDetailName: loc.warehouseLocationDetailName!,
      warehousePrefix: loc.prefix,
      shelfNum: loc.shelfNumber,
      floors: loc.layer,
      cargoSpaceNum: loc.position
    }))

  const duplicates = validateDuplicateLocationNames(locationDTOs)

  if (duplicates.length > 0) {
    duplicateLocationError.value = `检测到重复的库位名称：${duplicates.join(", ")}`
  } else {
    duplicateLocationError.value = ""
  }
}

// 检查是否可以提交表单
const canSubmit = computed(() => {
  // 检查基础表单是否有效
  const hasBasicInfo = formData.name && formData.type && formData.manager

  // 检查所有库位是否填写完整
  const allLocationsComplete = formData.locations.every(loc =>
    loc.prefix && loc.shelfNumber && loc.layer && loc.position
  )

  // 检查是否有重复库位名称
  const noDuplicates = !duplicateLocationError.value

  return hasBasicInfo && allLocationsComplete && noDuplicates
})

// 管理人员选择变化
function _handleManagerChange(managerId: string) {
  const selectedManager = managerOptions.find(m => m.id === managerId)
  if (selectedManager) {
    formData.contact = selectedManager.phone
  }
}

// 处理人员选择确认
function handleUserConfirm(users: UserInfo[]) {
  if (users.length > 0) {
    const selectedUser = users[0]
    formData.manager = selectedUser.userId
    manageUserDisplayName.value = selectedUser.realname
    formData.contact = selectedUser.phone || ""
  }
  showUserSelector.value = false
}

// 新增库位
function handleAddLocation() {
  formData.locations.push({
    id: locationIdCounter++,
    prefix: "",
    shelfNumber: "",
    layer: "",
    position: ""
  })
}

// 移除库位
function handleRemoveLocation(index: number) {
  if (formData.locations.length === 1) {
    return
  }

  ElMessageBox.confirm("确定要移除这个库位吗？", "移除确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    formData.locations.splice(index, 1)
    ElMessage.success("移除成功")
  }).catch(() => {
    // 用户取消
  })
}

// 重置表单
function resetForm() {
  formData.name = ""
  formData.type = ""
  formData.manager = ""
  manageUserDisplayName.value = "" // 重置显示名称
  formData.contact = ""
  formData.address = ""
  formData.remark = ""
  formData.locations = [
    {
      id: locationIdCounter++,
      prefix: "",
      shelfNumber: "",
      layer: "",
      position: ""
    }
  ]
  formRef.value?.clearValidate()
}

// 关闭弹窗
function handleClose() {
  resetForm()
  visible.value = false
}

// 提交表单
function handleSubmit() {
  if (!canSubmit.value) {
    ElMessage.error("请完善必填信息并确保没有重复的库位名称")
    return
  }

  // 只触发 confirm 事件，由父组件处理 API 调用
  emit("confirm", formData)
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="新增库房库位"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      class="add-form"
    >
      <!-- 基础信息区域 -->
      <div class="form-section">
        <h4 class="section-title">
          基础信息
        </h4>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="库房名称" prop="name" required>
              <el-input v-model="formData.name" placeholder="请输入" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="库房类型" prop="type" required>
              <el-select v-model="formData.type" placeholder="请选择" style="width: 100%">
                <el-option label="成品库房" value="1" />
                <el-option label="备品备件库房" value="2" />
                <el-option label="原材料库房" value="3" />
                <el-option label="其他库房" value="4" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="管理人员" prop="manager" required>
              <el-input
                v-model="manageUserDisplayName"
                placeholder="请选择管理人员"
                readonly
                style="cursor: pointer;"
                @click="showUserSelector = true"
              >
                <template #suffix>
                  <el-icon style="cursor: pointer;">
                    <Search />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系电话" prop="contact">
              <el-input
                v-model="formData.contact"
                placeholder="选择管理人员后自动填充"
                readonly
                style="background-color: #f5f7fa;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="库房地址" prop="address">
              <el-input v-model="formData.address" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input
                v-model="formData.remark"
                type="textarea"
                :rows="3"
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <!-- 库位管理区域 -->
      <div class="form-section">
        <h4 class="section-title">
          库位管理
        </h4>

        <div class="location-table">
          <div class="table-header">
            <div class="header-cell">
              库位前缀
            </div>
            <div class="header-cell">
              货架号
            </div>
            <div class="header-cell">
              层数
            </div>
            <div class="header-cell">
              货位数
            </div>
            <div class="header-cell">
              操作
            </div>
          </div>

          <div
            v-for="(location, index) in formData.locations"
            :key="location.id"
            class="table-row"
          >
            <div class="table-cell">
              <el-form-item
                :prop="`locations.${index}.prefix`"
                :rules="locationRules.prefix"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.prefix"
                  placeholder="A"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <el-form-item
                :prop="`locations.${index}.shelfNumber`"
                :rules="locationRules.shelfNumber"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.shelfNumber"
                  placeholder="1"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <el-form-item
                :prop="`locations.${index}.layer`"
                :rules="locationRules.layer"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.layer"
                  placeholder="1"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <el-form-item
                :prop="`locations.${index}.position`"
                :rules="locationRules.position"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.position"
                  placeholder="1"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <div class="button-wrapper">
                <el-button
                  type="danger"
                  size="small"
                  :disabled="formData.locations.length === 1"
                  @click="handleRemoveLocation(index)"
                >
                  移除
                </el-button>
              </div>
            </div>
          </div>
        </div>

        <div class="add-location-btn">
          <el-button type="primary" plain @click="handleAddLocation">
            + 新增库位
          </el-button>
        </div>

        <!-- 重复库位名称错误提示 -->
        <div v-if="duplicateLocationError" class="error-message">
          <el-alert
            :title="duplicateLocationError"
            type="error"
            :closable="false"
            show-icon
          />
        </div>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" :disabled="!canSubmit" @click="handleSubmit">
          确认
        </el-button>
      </div>
    </template>

    <!-- 部门人员选择弹窗 -->
    <DepartmentUserSelector
      v-model="showUserSelector"
      :multiple="false"
      @confirm="handleUserConfirm"
    />
  </el-dialog>
</template>

<style scoped lang="scss">
.add-form {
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

  .location-info {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background-color: #e1f3ff;
    border: 1px solid #b3d8ff;
    border-radius: 4px;
    margin-bottom: 20px;
    color: #409eff;

    .el-icon {
      margin-right: 8px;
    }
  }

  .location-table {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    overflow: hidden;

    .table-header {
      display: flex;
      background-color: #f5f7fa;
      border-bottom: 1px solid #e4e7ed;

      .header-cell {
        padding: 12px 16px;
        font-weight: 600;
        color: #606266;
        text-align: center;
        border-right: 1px solid #e4e7ed;
        min-height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;

        &:nth-child(1) {
          flex: 2;
        } // 库位前缀
        &:nth-child(2) {
          flex: 2;
        } // 货架号
        &:nth-child(3) {
          flex: 2;
        } // 层数
        &:nth-child(4) {
          flex: 2;
        } // 货位数
        &:nth-child(5) {
          flex: 1.5;
          margin-top: 8px;
        } // 操作

        &:last-child {
          border-right: none;
        }
      }
    }

    .table-row {
      display: flex !important;
      border-bottom: 1px solid #e4e7ed;
      justify-content: space-between;

      &:last-child {
        border-bottom: none;
      }

      .table-cell {
        padding: 8px 16px;
        border-right: 1px solid #e4e7ed;
        display: flex !important;
        align-items: center;
        justify-content: center;

        &:nth-child(1) {
          flex: 2;
        } // 库位前缀
        &:nth-child(2) {
          flex: 2;
        } // 货架号
        &:nth-child(3) {
          flex: 2;
        } // 层数
        &:nth-child(4) {
          flex: 2;
        } // 货位数
        &:nth-child(5) {
          flex: 1.5;
        } // 操作

        &:last-child {
          border-right: none;
        }

        .inline-form-item {
          margin: 0 auto;
          width: 100%;

          :deep(.el-form-item__content) {
            margin-left: 0 !important;
          }

          :deep(.el-input) {
            height: 40px;
          }

          :deep(.el-input__wrapper) {
            min-height: 40px;
          }
        }

        .button-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100%;
        }
      }
    }
  }

  .add-location-btn {
    margin-top: 16px;
    text-align: center;
  }

  .error-message {
    margin-top: 16px;
  }
}

.dialog-footer {
  text-align: right;
}
</style>
