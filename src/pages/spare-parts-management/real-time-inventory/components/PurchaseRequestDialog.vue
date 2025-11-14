<template>
  <el-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    title="备品备件采购申请"
    width="80%"
    :before-close="handleClose"

  >
    <div class="purchase-request-form">
      <!-- 基础信息表单 -->
      <div class="form-section">
        <h3>基础信息</h3>
        <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="采购名称" prop="purchaseName">
                <el-input v-model="formData.purchaseName" placeholder="请输入采购名称" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="采购单号" prop="purchaseNumber">
                <el-input v-model="formData.purchaseNumber" placeholder="请输入采购单号" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="采购部门" prop="department">
                <el-select v-model="formData.department" placeholder="请选择采购部门" style="width: 100%">
                  <el-option label="设备部" value="设备部" />
                  <el-option label="维修部" value="维修部" />
                  <el-option label="采购部" value="采购部" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="采购人" prop="purchaser">
                <el-input v-model="formData.purchaser" placeholder="请输入采购人" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="采购日期" prop="purchaseDate">
                <el-date-picker
                  v-model="formData.purchaseDate"
                  type="date"
                  placeholder="请选择采购日期"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="备注">
                <el-input v-model="formData.remark" placeholder="请输入备注" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <!-- 附件上传 -->
      <div class="form-section">
        <h3>采购附件</h3>
        <el-upload
          class="upload-demo"
          drag
          action="#"
          multiple
          :auto-upload="false"
          :file-list="fileList"
          :on-change="handleFileChange"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              支持格式：.rar .zip .doc .docx .pdf .jpg .png，单个文件大小不超过500MB
            </div>
          </template>
        </el-upload>
      </div>

      <!-- 已选择的备品备件 -->
      <div class="form-section">
        <h3>采购备品备件</h3>
        <el-table :data="selectedParts" border style="width: 100%">
          <el-table-column prop="partName" label="备品备件名称" width="150" />
          <el-table-column prop="partCode" label="备品备件编号" width="120" />
          <el-table-column prop="specification" label="规格型号" width="120" />
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column prop="supplier" label="供应商" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column label="采购数量" width="120">
            <template #default="{ row, $index }">
              <el-input-number
                v-model="row.purchaseQuantity"
                :min="1"
                :max="9999"
                size="small"
                @change="updatePurchaseQuantity($index, $event)"
              />
            </template>
          </el-table-column>
          <el-table-column label="采购单价 (元)" width="140">
            <template #default="{ row, $index }">
              <el-input-number
                v-model="row.purchasePrice"
                :min="0"
                :precision="2"
                size="small"
                @change="updatePurchasePrice($index, $event)"
              />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" size="small" @click="removePart($index)">
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">提交申请</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

interface Props {
  modelValue: boolean
  selectedParts: any[]
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit', data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const formRef = ref<FormInstance>()
const fileList = ref<any[]>([])

const formData = ref({
  purchaseName: '',
  purchaseNumber: '',
  purchaser: '',
  purchaseDate: '',
  department: '',
  remark: ''
})

const rules: FormRules = {
  purchaseName: [{ required: true, message: '请输入采购名称', trigger: 'blur' }],
  purchaseNumber: [{ required: true, message: '请输入采购单号', trigger: 'blur' }],
  purchaser: [{ required: true, message: '请输入采购人', trigger: 'blur' }],
  purchaseDate: [{ required: true, message: '请选择采购日期', trigger: 'change' }],
  department: [{ required: true, message: '请选择采购部门', trigger: 'change' }]
}

// 处理文件变化
function handleFileChange(_file: any, _fileList: any[]) {
  // 处理文件上传逻辑
}

// 更新采购数量
function updatePurchaseQuantity(index: number, value: number | undefined) {
  if (value !== undefined && props.selectedParts[index]) {
    emit('update:modelValue', false)
    // 通知父组件更新数据
    const updatedParts = [...props.selectedParts]
    updatedParts[index].purchaseQuantity = value
    emit('submit', { type: 'updateQuantity', index, value, parts: updatedParts })
  }
}

// 更新采购单价
function updatePurchasePrice(index: number, value: number | undefined) {
  if (value !== undefined && props.selectedParts[index]) {
    // 通知父组件更新数据
    const updatedParts = [...props.selectedParts]
    updatedParts[index].purchasePrice = value
    emit('submit', { type: 'updatePrice', index, value, parts: updatedParts })
  }
}

// 移除备件
function removePart(index: number) {
  const updatedParts = [...props.selectedParts]
  updatedParts.splice(index, 1)
  emit('submit', { type: 'removePart', index, parts: updatedParts })
}

// 关闭弹窗
function handleClose() {
  emit('update:modelValue', false)
}

// 提交表单
function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (valid) {
      const submitData = {
        ...formData.value,
        attachments: fileList.value,
        parts: props.selectedParts
      }
      emit('submit', submitData)
    }
  })
}
</script>

<style scoped lang="scss">
.purchase-request-dialog {
  .section-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
    color: #303133;
    border-left: 4px solid #409eff;
    padding-left: 12px;
  }

  .form-section {
    margin-bottom: 30px;
  }

  .attachment-section {
    margin-bottom: 30px;

    .upload-demo {
      .el-upload-dragger {
        width: 100%;
      }
    }
  }

  .parts-section {
    .el-table {
      margin-top: 16px;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>