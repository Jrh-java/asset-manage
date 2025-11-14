<template>
  <el-dialog
    v-model="visible"
    title="编辑库房库位"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      class="edit-form"
    >
      <!-- 基础信息区域 -->
      <div class="form-section">
        <h4 class="section-title">
          基础信息
        </h4>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="库房名称" prop="warehouseName" required>
              <el-input v-model="formData.warehouseName" placeholder="请输入" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="库房类型" prop="warehouseType" required>
              <el-select v-model="formData.warehouseType" placeholder="请选择" style="width: 100%">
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
            <el-form-item label="管理人员" prop="manageUserName" required>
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
            <el-form-item label="联系电话" prop="manageUserTel">
              <el-input
                v-model="formData.manageUserTel"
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
            v-for="(location, index) in formData.warehouseLocationTotal"
            :key="location.id"
            class="table-row"
          >
            <div class="table-cell">
              <el-form-item
                :prop="`warehouseLocationTotal.${index}.warehousePrefix`"
                :rules="locationRules.warehousePrefix"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.warehousePrefix"
                  placeholder="A"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <el-form-item
                :prop="`warehouseLocationTotal.${index}.shelfNum`"
                :rules="locationRules.shelfNum"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.shelfNum"
                  placeholder="1"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <el-form-item
                :prop="`warehouseLocationTotal.${index}.floors`"
                :rules="locationRules.floors"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.floors"
                  placeholder="1"
                  @input="updateLocationDetailName(location)"
                />
              </el-form-item>
            </div>
            <div class="table-cell">
              <el-form-item
                :prop="`warehouseLocationTotal.${index}.cargoSpaceNum`"
                :rules="locationRules.cargoSpaceNum"
                class="inline-form-item"
              >
                <el-input
                  v-model="location.cargoSpaceNum"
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
                  :disabled="formData.warehouseLocationTotal.length === 1"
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

    <!-- 部门人员选择弹窗 -->
    <DepartmentUserSelector
      v-model="showUserSelector"
      :multiple="false"
      @confirm="handleUserConfirm"
    />
  </el-dialog>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import type { UserInfo } from "@/http/api/system"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"
import { Search } from "@element-plus/icons-vue"

interface LocationItem {
  id: number
  warehousePrefix: string
  shelfNum: string
  floors: string
  cargoSpaceNum: string
}

interface FormData {
  warehouseName: string
  warehouseType: string
  manageUserName: string
  manageUserTel: string
  address: string
  remarks: string
  warehouseLocationTotal: LocationItem[]
}

interface ManagerOption {
  id: string
  name: string
  phone: string
}

interface EditData {
  id: number
  warehouseName: string
  warehouseType: string
  manageUserName: string
  manageUserTel: string
  address: string
  remarks?: string
  locationCount?: number
  
  warehouseLocationTotal?: LocationItem[]
  warehouseLocationDetailVOS?: LocationItem[]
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

]

// 表单数据
const formData = reactive<FormData>({
  warehouseName: "",
  warehouseType: "",
  manageUserName: "",
  manageUserTel: "",
  address: "",
  remarks: "",
  warehouseLocationTotal: [
    {
      id: locationIdCounter++,
      warehousePrefix: "",
      shelfNum: "",
      floors: "",
      cargoSpaceNum: ""
    }
  ]
})

// 表单验证规则
const formRules: FormRules = {
  warehouseName: [{ required: true, message: "请输入库房名称", trigger: "blur" }],
  warehouseType: [{ required: true, message: "请选择库房类型", trigger: "change" }],
  manageUserName: [{ required: true, message: "请选择管理人员", trigger: "change" }],
  address: [{ required: false, message: "请输入库房地址", trigger: "blur" }]
}

// 库位验证规则
const locationRules = {
  warehousePrefix: [{ required: true, message: "请输入库位前缀", trigger: "blur" }],
  shelfNum: [{ required: true, message: "请输入货架号", trigger: "blur" }],
  floors: [{ required: true, message: "请输入层数", trigger: "blur" }],
  cargoSpaceNum: [{ required: true, message: "请输入货位数", trigger: "blur" }]
}

// 监听数据变化，回填表单
watch(() => props.data, (newData) => {
  if (newData && props.modelValue) {
    fillFormData(newData)
  }
}, { immediate: true })

// 自动生成库位名称
function updateLocationDetailName(location: LocationItem) {
  // 当所有字段都有值时，自动生成库位详情名称
  if (location.warehousePrefix && location.shelfNum && location.floors && location.cargoSpaceNum) {
    // 这里可以添加库位名称生成逻辑，目前保持简单
    console.log(`库位名称: ${location.warehousePrefix}-${location.shelfNum}-${location.floors}-${location.cargoSpaceNum}`)
  }
}

// 填充表单数据
function fillFormData(data: EditData) {
  formData.warehouseName = data.warehouseName
  formData.warehouseType = data.warehouseType
  
  // 根据管理人员姓名找到对应的ID
  const manager = managerOptions.find(m => m.name === data.manageUserName)
  formData.manageUserName = manager ? manager.id : ""
  manageUserDisplayName.value = data.manageUserName // 显示管理人员姓名
  formData.manageUserTel = data.manageUserTel
  formData.address = data.address
  formData.remarks = data.remarks || ""
  
  // 如果有库位数据则使用，否则使用默认的一行
  if (data.warehouseLocationDetailVOS && data.warehouseLocationDetailVOS.length > 0) {
    formData.warehouseLocationTotal = data.warehouseLocationDetailVOS.map(loc => ({
      id: locationIdCounter++,
      warehousePrefix: loc.warehousePrefix || "",
      shelfNum: loc.shelfNum || "",
      floors: loc.floors || "",
      cargoSpaceNum: loc.cargoSpaceNum || ""
    }))
  } else {
    // 根据库位总数生成模拟数据
    formData.warehouseLocationTotal = [
      {
        id: locationIdCounter++,
        warehousePrefix: "A",
        shelfNum: "1",
        floors: "1", 
        cargoSpaceNum: "1"
      }
    ]
  }
}

// 管理人员选择变化
function _handleManagerChange(managerId: string) {
  const selectedManager = managerOptions.find(m => m.id === managerId)
  if (selectedManager) {
    formData.manageUserTel = selectedManager.phone
  }
}

// 处理人员选择确认
function handleUserConfirm(users: UserInfo[]) {
  if (users.length > 0) {
    const selectedUser = users[0]
    formData.manageUserName = selectedUser.userId
    manageUserDisplayName.value = selectedUser.realname
    formData.manageUserTel = selectedUser.phone || ""
  }
  showUserSelector.value = false
}

// 新增库位
function handleAddLocation() {
  formData.warehouseLocationTotal.push({
    id: locationIdCounter++,
    warehousePrefix: "",
    shelfNum: "",
    floors: "",
    cargoSpaceNum: ""
  })
}

// 移除库位
function handleRemoveLocation(index: number) {
  if (formData.warehouseLocationTotal.length === 1) {
    return
  }

  ElMessageBox.confirm("确定要移除这个库位吗？", "移除确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    formData.warehouseLocationTotal.splice(index, 1)
    ElMessage.success("移除成功")
  }).catch(() => {
    // 用户取消
  })
}

// 重置表单
function resetForm() {
  formData.warehouseName = ""
  formData.warehouseType = ""
  formData.manageUserName = ""
  manageUserDisplayName.value = "" // 重置显示名称
  formData.manageUserTel = ""
  formData.address = ""
  formData.remarks = ""
  formData.warehouseLocationTotal = [
    {
      id: locationIdCounter++,
      warehousePrefix: "",
      shelfNum: "",
      floors: "",
      cargoSpaceNum: ""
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
  formRef.value?.validate((valid) => {
    if (valid) {
      // 构建符合API要求的数据格式
      const submitData = {
        ...formData,
        warehouseLocationDetailDTOS: formData.warehouseLocationTotal.map(loc => ({
          warehouseLocationDetailName: `${loc.warehousePrefix}-${loc.shelfNum}-${loc.floors}-${loc.cargoSpaceNum}`,
          warehousePrefix: loc.warehousePrefix,
          shelfNum: loc.shelfNum,
          floors: loc.floors,
          cargoSpaceNum: loc.cargoSpaceNum
        }))
      }
      emit("confirm", submitData)
      ElMessage.success("保存成功")
      handleClose()
    } else {
      ElMessage.error("请完善必填信息")
    }
  })
}
</script>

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
      display: flex !important;
      background-color: #f5f7fa;
      border-bottom: 1px solid #e4e7ed;
      justify-content: space-between;

      .header-cell {
        padding: 12px 16px;
        font-weight: 600;
        color: #606266;
        text-align: center;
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
}

.dialog-footer {
  text-align: right;
}
</style>