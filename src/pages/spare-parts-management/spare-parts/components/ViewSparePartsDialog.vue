<script setup lang="ts">
interface SparePartsData {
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
  deliveryTime: number | string | null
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
  data?: SparePartsData | null
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 关闭弹窗
function handleClose() {
  visible.value = false
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="备品备件详情"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="view-form">
      <!-- 系统信息展示栏 -->
      <div class="system-info">
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="info-item">
              <span class="label">创建人</span>
              <span class="value">{{ data?.crtName || '张三' }}</span>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="info-item">
              <span class="label">创建时间</span>
              <span class="value">{{ data?.crtTime || '2025-12-01 13:32' }}</span>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="info-item">
              <span class="label">更新时间</span>
              <span class="value">{{ data?.updTime || '2025-12-01 13:32' }}</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 基础信息区域 -->
      <div class="form-section">
        <h4 class="section-title">
          基础信息
        </h4>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="备品备件名称">
              <el-input :model-value="data?.sparePartsName || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备品备件编号">
              <el-input :model-value="data?.sparePartsNo || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="规格型号">
              <el-input :model-value="data?.model || ''" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="品牌">
              <el-input :model-value="data?.brand || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商">
              <el-input :model-value="data?.supplierName || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="供应商联系电话">
              <el-input :model-value="data?.supplierTel || ''" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="寿命时长 (天)">
              <el-input :model-value="data?.lifespan?.toString() || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="安全库存数量">
              <el-input :model-value="data?.safetyStockQuantity?.toString() || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最高库存数量">
              <el-input :model-value="data?.maxInventoryQuantity?.toString() || ''" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="单价 (元)">
              <el-input :model-value="data?.unitPrice?.toString() || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单位">
              <el-input :model-value="data?.unit || ''" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                :model-value="data?.remarks || ''"
                type="textarea"
                :rows="3"
                readonly
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          关闭
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.view-form {
  .system-info {
    background-color: #f5f7fa;
    padding: 16px 20px;
    border-radius: 4px;
    margin-bottom: 30px;
    border: 1px solid #e4e7ed;

    .info-item {
      display: flex;
      align-items: center;
      height: 32px;

      .label {
        color: #606266;
        font-size: 14px;
        margin-right: 8px;
        min-width: 60px;
      }

      .value {
        color: #303133;
        font-size: 14px;
        font-weight: 500;
      }
    }
  }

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

    :deep(.el-form-item) {
      margin-bottom: 20px;

      .el-form-item__label {
        color: #606266;
        font-weight: 500;
      }

      .el-input__wrapper {
        background-color: #f5f7fa;
        box-shadow: 0 0 0 1px #e4e7ed inset;

        .el-input__inner {
          color: #303133;
          cursor: default;
        }
      }

      .el-textarea__inner {
        background-color: #f5f7fa;
        color: #303133;
        cursor: default;
      }
    }
  }
}

.dialog-footer {
  text-align: right;
}
</style>
