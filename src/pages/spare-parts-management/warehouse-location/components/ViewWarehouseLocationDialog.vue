<template>
  <el-dialog
    v-model="visible"
    title="库房库位详情"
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
            <el-form-item label="库房名称">
              <el-input :model-value="data?.warehouseName || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="库房编号">
              <el-input :model-value="data?.warehouseNum || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="库房类型">
              <el-input :model-value="getTypeText(data?.warehouseType || '')" readonly />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="管理人员">
              <el-input :model-value="data?.manageUserName || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="联系电话">
              <el-input :model-value="data?.manageUserTel || ''" readonly />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="库房地址">
              <el-input :model-value="data?.address || ''" readonly />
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
          </div>

          <div
            v-for="(location, index) in displayLocations"
            :key="index"
            class="table-row"
          >
            <div class="table-cell">
              <el-input :model-value="location.warehousePrefix" readonly />
            </div>
            <div class="table-cell">
              <el-input :model-value="location.shelfNum" readonly />
            </div>
            <div class="table-cell">
              <el-input :model-value="location.floors" readonly />
            </div>
            <div class="table-cell">
              <el-input :model-value="location.cargoSpaceNum" readonly />
            </div>
          </div>
        </div>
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

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'

import { computed, reactive, ref } from 'vue'

interface LocationItem {
  id: number
  warehousePrefix: string
  shelfNum: string
  floors: string
  cargoSpaceNum: string
}

interface WarehouseData {
  id: number
  warehouseName: string
  warehouseNum: string
  warehouseType: string
  manageUserName: string
  manageUserTel: string
  address: string
  remarks: string
  crtTime: string
  crtUser: string
  crtName: string
  updTime: string
  updUser: string
  updName: string
  warehouseLocationTotal: LocationItem[]
  warehouseLocationDetailVOS?: LocationItem[]
}

// Props & Emits
interface Props {
  modelValue: boolean
  data?: WarehouseData | null
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const visible = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

// 显示的库位数据
const displayLocations = computed(() => {
  // 优先使用 warehouseLocationDetailVOS 数据
  if (props.data?.warehouseLocationDetailVOS && props.data.warehouseLocationDetailVOS.length > 0) {
    return props.data.warehouseLocationDetailVOS
  }
  // 其次使用 warehouseLocationTotal 数据
  if (props.data?.warehouseLocationTotal && props.data.warehouseLocationTotal.length > 0) {
    return props.data.warehouseLocationTotal
  }
  // 默认显示一行空数据
  return [
    {
      id: 1,
      warehousePrefix: 'A',
      shelfNum: '1-5',
      floors: '1-6',
      cargoSpaceNum: '1-20'
    }
  ]
})

// 获取仓库类型文本
function getTypeText(type: string) {
  const textMap: Record<string, string> = {
    '1': '成品库房',
    '2': '备品备件库房',
    '3': '原材料库房',
    '4': '其他库房'
  }
  return textMap[type] || '未知'
}

// 关闭弹窗
function handleClose() {
  visible.value = false
}
</script>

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

  .location-table {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    overflow: hidden;

    .table-header {
      display: flex;
      background-color: #f5f7fa;
      border-bottom: 1px solid #e4e7ed;

      .header-cell {
        flex: 1;
        padding: 12px 16px;
        font-weight: 600;
        color: #606266;
        text-align: center;
        border-right: 1px solid #e4e7ed;

        &:last-child {
          border-right: none;
        }
      }
    }

    .table-row {
      display: flex;
      border-bottom: 1px solid #e4e7ed;

      &:last-child {
        border-bottom: none;
      }

      .table-cell {
        flex: 1;
        padding: 8px 16px;
        border-right: 1px solid #e4e7ed;
        display: flex;
        align-items: center;
        justify-content: center;

        &:last-child {
          border-right: none;
        }

        :deep(.el-input) {
          .el-input__wrapper {
            background-color: #f5f7fa;
            box-shadow: 0 0 0 1px #e4e7ed inset;

            .el-input__inner {
              text-align: center;
              color: #303133;
              cursor: default;
            }
          }
        }
      }
    }
  }
}

.dialog-footer {
  text-align: right;
}
</style>