<script setup lang="ts">
import type { FormInstance, FormRules } from "element-plus"
import { ArrowDown, Document, UploadFilled } from "@element-plus/icons-vue"
import type { DepartmentNode, UserInfo } from "@/http/api/system"
import { queryDepartAndPostTreeSync } from "@/http/api/system"
import { request } from "@/http/axios"
import DepartmentSelector from "@@/components/DepartmentSelector/index.vue"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"
import { getToken } from "@@/utils/cache/cookies"
import type { SavePurchaseRequestParams } from "../apis"
import { savePurchaseRequest } from "../apis"
import SelectSparePartsDialog from "./SelectSparePartsDialog.vue"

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
const formRef = ref()

// 表单数据
const formData = ref({
  purchaseName: "",
  purchaseNo: "",
  purchaseDepartment: "",
  purchaseDepartmentId: "", // 添加部门ID
  purchaser: "",
  purchaserId: "", // 添加采购人ID
  purchaseTime: "",

  remark: ""
})

// 部门数据
const departmentList = ref<DepartmentNode[]>([])

// 部门人员选择器显示状态
const departmentUserSelectorVisible = ref(false)
const departmentSelectorVisible = ref(false)

// 表单验证规则
const rules = {
  purchaseName: [
    { required: true, message: "请输入采购名称", trigger: "blur" }
  ],
  purchaseDepartment: [
    { required: true, message: "请选择采购部门", trigger: "change" }
  ],
  purchaser: [
    { required: true, message: "请选择采购人", trigger: "change" }
  ],
  purchaseTime: [
    { required: true, message: "请选择采购日期", trigger: "change" }
  ]
}

// 文件列表
const fileList = ref<any[]>([])

// 选中的备品备件
const selectedSpareParts = ref<any[]>([])

// 备品备件选择弹窗显示状态
const selectSparePartsVisible = ref(false)

// 总金额
const totalAmount = computed(() => {
  return selectedSpareParts.value.reduce((total, item) => {
    return total + (item.purchaseQuantity || 0) * (item.purchasePrice || 0)
  }, 0)
})

// 生成采购编号
function generatePurchaseNo() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0")
  return `PO${year}${month}${day}${random}`
}

// 监听弹窗显示状态
watch(visible, (newVal) => {
  if (newVal) {
    // 生成采购编号
    formData.value.purchaseNo = generatePurchaseNo()
    // 加载部门数据
    loadDepartments()
  } else {
    // 重置表单
    resetForm()
  }
})

// 加载部门数据
async function loadDepartments() {
  try {
    const response = await queryDepartAndPostTreeSync()
    if (response.success) {
      departmentList.value = response.result
    } else {
      ElMessage.error(response.message || "加载部门数据失败")
    }
  } catch (error) {
    console.error("加载部门数据失败:", error)
    ElMessage.error("加载部门数据失败")
  }
}

// 选择采购部门
function handleSelectDepartment() {
  departmentSelectorVisible.value = true
}

// 选择采购人
function handleSelectUser() {
  departmentUserSelectorVisible.value = true
}

// 部门选择确认
function handleDepartmentConfirm(departments: DepartmentNode[]) {
  if (departments.length > 0) {
    const department = departments[0] // 单选模式
    formData.value.purchaseDepartment = department.departName
    formData.value.purchaseDepartmentId = department.id
  }
  departmentSelectorVisible.value = false
}

// 部门人员选择确认
function handleDepartmentUserConfirm(users: UserInfo[]) {
  // 选择采购人
  if (users.length > 0) {
    const user = users[0] // 单选模式
    formData.value.purchaser = user.realname
    formData.value.purchaserId = user.userId
    // 同时设置部门信息
    formData.value.purchaseDepartment = user.departName
    formData.value.purchaseDepartmentId = user.departId
  }
  departmentUserSelectorVisible.value = false
}

// 文件变化处理
function handleFileChange(file: any, fileListParam: any[]) {
  console.log("文件变化:", file, fileListParam)
  // 同步 Element Plus 组件的文件列表到我们的响应式变量
  fileList.value = [...fileListParam]
}

// 获取上传请求头
function getUploadHeaders() {
  const token = getToken()
  // TODO: 测试阶段使用固定token，后期需要替换为动态token
  const testToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6ImFkbWluIiwiZXhwIjoxNzYxMjQ1NTIyfQ.2t7SBATCis2E0HxdrzNLDNrvrP2_yt_miPWeN6FqHeo"
  
  return {
    "Authorization": token ? `Bearer ${token}` : undefined,
    "X-Access-Token": testToken
  }
}

// 文件上传前处理
function beforeUpload(file: any) {
  const isValidType = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/x-rar-compressed'].includes(file.type)
  const isLt500K = file.size / 1024 < 500

  if (!isValidType) {
    ElMessage.error('上传文件格式不正确!')
    return false
  }
  if (!isLt500K) {
    ElMessage.error('上传文件大小不能超过 500KB!')
    return false
  }
  return true
}

// 文件上传成功处理
function handleUploadSuccess(response: any, _file: any, _fileList: any[]) {
  if (response.success) {
    ElMessage.success('文件上传成功')
    // 保存服务器返回的文件链接到 url 字段
    _file.url = response.message
    _file.status = 'success'
    // 同步更新我们的响应式文件列表
    fileList.value = [..._fileList]
  } else {
    ElMessage.error(response.message || '文件上传失败')
    _file.status = 'error'
  }
}

// 文件上传失败处理
function handleUploadError(error: any, file: any) {
  console.error('文件上传失败:', error)
  ElMessage.error('文件上传失败，请稍后重试')
  file.status = 'error'
}

// 文件删除处理
async function handleFileRemove(file: any) {
  // 若已上传成功且服务端返回了 url，先调用通用删除接口
  try {
    if (file?.status === 'success' && file?.url) {
      await deleteCommonFile(file.url)
      console.log(`文件删除成功: ${file.name}`)
    }
  } catch (error) {
    console.error(`文件删除失败: ${file?.name}`, error)
    ElMessage.error('文件删除失败，请稍后重试')
  }
  const index = fileList.value.findIndex(item => item.uid === file.uid)
  if (index > -1) fileList.value.splice(index, 1)
}

// 选择备品备件
function handleSelectSpareParts() {
  selectSparePartsVisible.value = true
}

// 备品备件选择确认
function handleSparePartsConfirm(parts: any[]) {
  // 合并新选择的备品备件，避免重复
  parts.forEach((newPart) => {
    const existingIndex = selectedSpareParts.value.findIndex(
      existing => existing.id === newPart.id
    )
    if (existingIndex === -1) {
      selectedSpareParts.value.push({
        ...newPart,
        purchaseQuantity: 1,
        purchasePrice: newPart.unitPrice || 0 // 使用备品备件的单价作为默认采购单价
      })
    }
  })
}

// 删除备品备件
function handleRemoveSparePart(index: number) {
  selectedSpareParts.value.splice(index, 1)
}

// 更新总金额
function updateTotalAmount() {
  // 触发计算属性重新计算
}

// 删除已上传的文件
async function deleteUploadedFiles() {
  if (fileList.value.length === 0) return

  const deletePromises = fileList.value
    .filter(file => file.status === 'success' && file.url)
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

// 通用删除文件：调用 /sys/common/deleteFile（DELETE），与上传组件使用方式保持一致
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
      url: '/sys/common/deleteFile',
      method: 'DELETE',
      params: { filePath, fileUrl: filePath }
    })
    if (resp?.success) return true
    console.error('[Upload] 通用删除文件失败:', resp)
    return false
  } catch (error) {
    console.error('[Upload] 通用删除文件异常:', error)
    return false
  }
}

// 重置表单
function resetForm() {
  formData.value = {
    purchaseName: "",
    purchaseNo: "",
    purchaseDepartment: "",
    purchaseDepartmentId: "",
    purchaser: "",
    purchaserId: "",
    purchaseTime: "",
    remark: ""
  }
  fileList.value = []
  selectedSpareParts.value = []
  formRef.value?.resetFields()
}

// 关闭弹窗
async function handleClose() {
  // 如果有已上传的文件，先删除它们
  await deleteUploadedFiles()
  visible.value = false
}

// 确认提交
async function handleConfirm() {
  try {
    await formRef.value?.validate()

    if (selectedSpareParts.value.length === 0) {
      ElMessage.warning("请至少选择一个备品备件")
      return
    }

    // 检查是否所有备品备件都设置了采购数量和单价
    const invalidParts = selectedSpareParts.value.filter(
      part => !part.purchaseQuantity || !part.purchasePrice
    )
    if (invalidParts.length > 0) {
      ElMessage.warning("请完善所有备品备件的采购数量和单价")
      return
    }

    // 构建符合接口要求的请求参数
    const submitData: SavePurchaseRequestParams = {}

    // 基础信息字段映射
    if (formData.value.purchaseName) {
      submitData.purchaseName = formData.value.purchaseName
    }
    if (formData.value.purchaseDepartmentId) {
      submitData.purchaseDeptId = formData.value.purchaseDepartmentId
    }
    if (formData.value.purchaseDepartment) {
      submitData.purchaseDeptName = formData.value.purchaseDepartment
    }
    if (formData.value.purchaserId) {
      submitData.purchaseUserId = formData.value.purchaserId
    }
    if (formData.value.purchaser) {
      submitData.purchaseUserName = formData.value.purchaser
    }
    if (formData.value.purchaseTime) {
      submitData.purchaseDate = formData.value.purchaseTime
    }
    if (formData.value.remark) {
      submitData.remarks = formData.value.remark
    }

    // 总金额
    submitData.totalAmount = totalAmount.value

    // 固定字段
    submitData.flowStatus = "1"
    submitData.purchaseType = "1"

    // 文件数据映射 - 传递服务器返回的文件路径
    if (fileList.value.length > 0) {
      submitData.eamPurchaseApplicationFileDTOS = fileList.value
        .filter(file => file.status === 'success' && file.url) // 只包含上传成功的文件
        .map(file => ({
          file: file.url // 使用服务器返回的文件路径
        }))
    }

    // 备品备件数据映射
    if (selectedSpareParts.value.length > 0) {
      submitData.eamPurchaseSparePartsRelationFlowRecordDTOS = selectedSpareParts.value.map(part => ({
        sparePartsId: part.id,
        purchaseQuantity: part.purchaseQuantity,
        purchaseUnitPrice: part.purchasePrice
      }))
    }

    // 调用保存接口
    const response = await savePurchaseRequest(submitData)
    
    if (response.success) {
      ElMessage.success("采购申请提交成功")
      emit("confirm", response.result)
      visible.value = false
    } else {
      ElMessage.error(response.message || "提交失败，请稍后重试")
    }
  } catch (error) {
    console.error("提交采购申请失败:", error)
    ElMessage.error("提交失败，请稍后重试")
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="备品备件采购申请"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
      <!-- 基础信息表单 -->
      <div class="form-section">
        <div class="section-title">
          基础信息
        </div>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购名称" prop="purchaseName">
              <el-input v-model="formData.purchaseName" placeholder="请输入采购名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购编号" prop="purchaseNo">
              <el-input v-model="formData.purchaseNo" placeholder="系统自动生成" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购部门" prop="purchaseDepartment">
              <el-input 
                v-model="formData.purchaseDepartment" 
                placeholder="请选择采购部门" 
                readonly
                @click="handleSelectDepartment"
              >
                <template #suffix>
                  <el-icon style="cursor: pointer;">
                    <ArrowDown />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采购人" prop="purchaser">
              <el-input 
                v-model="formData.purchaser" 
                placeholder="请选择采购人" 
                readonly
                @click="handleSelectUser"
              >
                <template #suffix>
                  <el-icon style="cursor: pointer;">
                    <ArrowDown />
                  </el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采购日期" prop="purchaseTime">
              <el-date-picker
                v-model="formData.purchaseTime"
                type="datetime"
                placeholder="请选择采购日期"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </div>

      <!-- 采购附件 -->
      <div class="form-section">
        <div class="section-title">
          采购附件
        </div>
        <el-upload
          class="upload-demo"
          drag
          action="/api/v1/sys/common/upload"
          multiple
          :data="{ biz: 'purchase-request' }"
          :headers="getUploadHeaders()"
          :file-list="fileList"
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
              支持格式：.rar .zip .doc .docx .pdf .jpg...
              单个文件大小不超过500kb以内
            </div>
          </template>
        </el-upload>
        <div v-if="fileList.length > 0" class="file-list">
          <div v-for="file in fileList" :key="file.uid" class="file-item">
            <el-icon><Document /></el-icon>
            <span class="file-name">{{ file.name }}</span>
            <el-progress
              v-if="file.status === 'uploading'"
              :percentage="file.percentage || 0"
              :stroke-width="2"
              style="width: 100px; margin: 0 10px;"
            />
            <el-button
              type="danger"
              size="small"
              text
              @click="handleFileRemove(file)"
            >
              删除
            </el-button>
          </div>
        </div>
      </div>

      <!-- 采购备品备件 -->
      <div class="form-section">
        <div class="section-title">
          采购备品备件
          <el-button type="primary" size="small" @click="handleSelectSpareParts">
            选择备品备件
          </el-button>
        </div>
        <el-table :data="selectedSpareParts" style="width: 100%" max-height="300">
          <el-table-column prop="sparePartsName" label="备品备件名称" width="150" />
          <el-table-column prop="sparePartsNo" label="备品备件编号" width="120" />
          <el-table-column prop="model" label="规格型号" width="120" />
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column prop="supplierName" label="供应商" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column label="采购数量" width="120">
            <template #default="{ row }">
              <el-input-number
                v-model="row.purchaseQuantity"
                :min="1"
                :max="9999"
                size="small"
                controls-position="right"
                :controls="false"
                @change="updateTotalAmount"
              />
            </template>
          </el-table-column>
          <el-table-column label="采购单价(元)" width="120">
            <template #default="{ row }">
              <span>¥{{ (row.purchasePrice || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button
                type="danger"
                size="small"
                text
                @click="handleRemoveSparePart($index)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="selectedSpareParts.length === 0" class="empty-state">
          <el-empty description="暂无选择的备品备件，请点击上方按钮选择" :image-size="100" />
        </div>
        <div v-if="selectedSpareParts.length > 0" class="total-amount">
          <span>总金额：¥{{ totalAmount.toLocaleString() }}</span>
        </div>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm">
          确认
        </el-button>
      </div>
    </template>

    <!-- 备品备件选择弹窗 -->
    <SelectSparePartsDialog
      v-model="selectSparePartsVisible"
      :selected-parts="selectedSpareParts"
      @confirm="handleSparePartsConfirm"
    />
  </el-dialog>

  <!-- 部门人员选择器 -->
  <DepartmentUserSelector
    v-model="departmentUserSelectorVisible"
    :multiple="false"
    @confirm="handleDepartmentUserConfirm"
  />

  <!-- 部门选择器 -->
  <DepartmentSelector
    v-model="departmentSelectorVisible"
    :multiple="false"
    @confirm="handleDepartmentConfirm"
  />
</template>

<style scoped lang="scss">
.form-section {
  margin-bottom: 30px;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e4e7ed;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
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

    .file-name {
      flex: 1;
      margin-left: 8px;
      color: #606266;
    }
  }
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

.total-amount {
  text-align: right;
  margin-top: 15px;
  font-size: 16px;
  font-weight: 600;
  color: #e6a23c;
}

.dialog-footer {
  text-align: right;
}

</style>