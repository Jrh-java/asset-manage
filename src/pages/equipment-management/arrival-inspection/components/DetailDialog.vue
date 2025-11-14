<template>
  <el-dialog
    v-model="dialogVisible"
    title="质检详情"
    width="1000px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="detail-dialog-content">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 基础信息标签页 -->
        <el-tab-pane label="基础信息" name="basic">
          <div class="basic-info-content">
            <div class="info-section">
              <h4 class="info-section-title">采购信息</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>采购名称</label>
                  <span>{{ purchaseData?.purchaseName || '设备采购001' }}</span>
                </div>
                <div class="info-item">
                  <label>采购单号</label>
                  <span>{{ purchaseData?.purchaseOrderNo || '10023001' }}</span>
                </div>
                <div class="info-item">
                  <label>采购日期</label>
                  <span>{{ purchaseData?.purchaseDate || '2025-12-01' }}</span>
                </div>
                <div class="info-item">
                  <label>采购人员</label>
                  <span>{{ purchaseData?.purchaser || '张三' }}</span>
                </div>
                <div class="info-item">
                  <label>采购部门</label>
                  <span>生产部</span>
                </div>
                <div class="info-item">
                  <label>设备厂商</label>
                  <span>{{ purchaseData?.manufacturer || '设备厂商一' }}</span>
                </div>
                <div class="info-item">
                  <label>供应商</label>
                  <span>{{ purchaseData?.supplier || '供应商一' }}</span>
                </div>
                <div class="info-item">
                  <label>不含税金额</label>
                  <span>{{ formatAmount(purchaseData?.amount || 6500000) }} 元</span>
                </div>
                <div class="info-item">
                  <label>税率</label>
                  <span>13</span>
                </div>
              </div>
            </div>

            <div class="info-section">
              <h4 class="info-section-title">系统信息</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>申请人</label>
                  <span>{{ purchaseData?.creator || '张三' }}</span>
                </div>
                <div class="info-item">
                  <label>申请时间</label>
                  <span>{{ purchaseData?.createTime || '2025-12-01 13:32' }}</span>
                </div>
                <div class="info-item">
                  <label>创建人</label>
                  <span>李四</span>
                </div>
                <div class="info-item">
                  <label>创建时间</label>
                  <span>2025-12-01 13:32</span>
                </div>
                <div class="info-item">
                  <label>修改人</label>
                  <span>李四</span>
                </div>
                <div class="info-item">
                  <label>修改时间</label>
                  <span>2025-12-01 13:32</span>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 设备信息标签页 -->
        <el-tab-pane label="设备信息" name="equipment">
          <div class="equipment-info-content">
            <el-table
              :data="equipmentList"
              border
              style="width: 100%"
              class="equipment-detail-table"
            >
              <el-table-column prop="equipmentName" label="采购设备" width="120" />
              <el-table-column prop="quantity" label="采购数量" width="100" align="center" />
              <el-table-column prop="equipmentType" label="设备类型" width="120" />
              <el-table-column prop="brand" label="品牌" width="100" />
              <el-table-column prop="model" label="设备型号" width="120" />
              <el-table-column prop="purchaseOrderNo" label="采购申请单号" width="140" />
              <el-table-column prop="applicant" label="申请人" width="100" />
              <el-table-column prop="applicationTime" label="申请时间" width="160" />
              <el-table-column prop="amount" label="不含税金额(元)" width="130" align="right">
                <template #default="{ row }">
                  <span>{{ formatAmount(row.amount) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="taxRate" label="税率" width="80" align="center" />
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
interface PurchaseOrderData {
  id: string
  purchaseOrderNo: string
  purchaseName: string
  purchaseDate: string
  purchaser: string
  equipmentName: string
  supplier: string
  manufacturer: string
  amount: number
  creator: string
  createTime: string
  status: '待质检' | '质检中' | '质检通过' | '质检不通过'
}

interface EquipmentItem {
  id: string
  equipmentName: string
  quantity: number
  equipmentType: string
  brand: string
  model: string
  purchaseOrderNo: string
  applicant: string
  applicationTime: string
  amount: number
  taxRate: number
}

interface Props {
  modelValue: boolean
  purchaseData: PurchaseOrderData | null
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const activeTab = ref('basic')

// 模拟设备列表数据
const equipmentList = ref<EquipmentItem[]>([
  {
    id: '1',
    equipmentName: '设备二',
    quantity: 2,
    equipmentType: '电子设备',
    brand: '品牌一',
    model: 'GSL-G018',
    purchaseOrderNo: '1002301',
    applicant: '傅彩清',
    applicationTime: '2025-06-02 11:16',
    amount: 65000000,
    taxRate: 13
  },
  {
    id: '2',
    equipmentName: '设备一',
    quantity: 1,
    equipmentType: '雕刻机',
    brand: '品牌一',
    model: 'GSL-G018',
    purchaseOrderNo: '1002302',
    applicant: '王五',
    applicationTime: '2025-08-19 05:52',
    amount: 65000000,
    taxRate: 13
  },
  {
    id: '3',
    equipmentName: '设备一',
    quantity: 1,
    equipmentType: '封边机',
    brand: '品牌一',
    model: 'GSL-G018',
    purchaseOrderNo: '1002303',
    applicant: '王乐康',
    applicationTime: '2025-11-25 14:26',
    amount: 65000000,
    taxRate: 13
  }
])

// 格式化金额
function formatAmount(amount: number) {
  return amount.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 关闭弹窗
function handleClose() {
  dialogVisible.value = false
}

// 监听弹窗关闭，重置标签页
watch(dialogVisible, (newVal) => {
  if (!newVal) {
    activeTab.value = 'basic'
  }
})
</script>

<style scoped lang="scss">
.detail-dialog-content {
  .basic-info-content {
    .info-section {
      margin-bottom: 32px;

      &:last-child {
        margin-bottom: 0;
      }

      .info-section-title {
        font-size: 16px;
        font-weight: 600;
        margin-bottom: 16px;
        color: #303133;
        border-left: 4px solid #409eff;
        padding-left: 12px;
      }

      .info-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;

        .info-item {
          display: flex;
          align-items: center;

          label {
            width: 100px;
            font-weight: 500;
            color: #606266;
            margin-right: 12px;
            flex-shrink: 0;
          }

          span {
            color: #303133;
            word-break: break-all;
          }
        }
      }
    }
  }

  .equipment-info-content {
    .equipment-detail-table {
      :deep(.el-table__header) {
        background-color: #f5f7fa;
      }
    }
  }

  :deep(.el-tabs__content) {
    padding: 20px;
  }

  :deep(.el-tabs--border-card) {
    border: 1px solid #dcdfe6;
    border-radius: 4px;
  }

  :deep(.el-tabs--border-card > .el-tabs__header) {
    background-color: #f5f7fa;
    border-bottom: 1px solid #dcdfe6;
  }

  :deep(.el-tabs--border-card > .el-tabs__header .el-tabs__item) {
    border: none;
    color: #606266;
    
    &.is-active {
      color: #409eff;
      background-color: #fff;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

// 响应式设计
@media (max-width: 1024px) {
  .detail-dialog-content {
    .basic-info-content {
      .info-section {
        .info-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .detail-dialog-content {
    .basic-info-content {
      .info-section {
        .info-grid {
          grid-template-columns: 1fr;
        }
      }
    }
  }
}
</style>