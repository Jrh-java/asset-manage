<template>
  <el-dialog
    v-model="dialogVisible"
    title="设备到货质检"
    width="1200px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
  >
    <div class="inspection-dialog-content">
      <!-- 采购单基础信息 -->
      <div class="purchase-info-section">
        <h3 class="section-title">采购单基础信息</h3>
        <div class="info-grid">
          <div class="info-item">
            <label>采购单号</label>
            <span>{{ purchaseData?.purchaseOrderNo }}</span>
          </div>
          <div class="info-item">
            <label>采购名称</label>
            <span>{{ purchaseData?.purchaseName }}</span>
          </div>
          <div class="info-item">
            <label>采购日期</label>
            <span>{{ purchaseData?.purchaseDate }}</span>
          </div>
          <div class="info-item">
            <label>采购人员</label>
            <span>{{ purchaseData?.purchaser }}</span>
          </div>
          <div class="info-item">
            <label>供应商</label>
            <span>{{ purchaseData?.supplier }}</span>
          </div>
          <div class="info-item">
            <label>设备厂商</label>
            <span>{{ purchaseData?.manufacturer }}</span>
          </div>
          <div class="info-item">
            <label>不含税金额</label>
            <span>{{ formatAmount(purchaseData?.amount || 0) }} 元</span>
          </div>
          <div class="info-item">
            <label>税率</label>
            <span>13</span>
          </div>
          <div class="info-item">
            <label>备注</label>
            <span>-</span>
          </div>
        </div>
      </div>

      <!-- 设备信息表格 -->
      <div class="equipment-section">
        <h3 class="section-title">设备信息</h3>
        <el-table
          :data="equipmentList"
          border
          style="width: 100%"
          class="equipment-table"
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

      <!-- 质检说明 -->
      <div class="inspection-note-section">
        <h3 class="section-title">质检说明</h3>
        <el-input
          v-model="inspectionNote"
          type="textarea"
          :rows="4"
          placeholder="请输入质检说明..."
          maxlength="500"
          show-word-limit
        />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="danger" @click="handleReject">质检拒绝</el-button>
        <el-button type="primary" @click="handleApprove">质检通过</el-button>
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
  (e: 'confirm', result: { status: string; note: string }): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式数据
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const inspectionNote = ref('')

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

// 取消操作
function handleCancel() {
  dialogVisible.value = false
  inspectionNote.value = ''
}

// 质检拒绝
function handleReject() {
  if (!inspectionNote.value.trim()) {
    ElMessage.warning('请填写质检说明')
    return
  }
  
  ElMessageBox.confirm('确认质检拒绝吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    emit('confirm', {
      status: '质检不通过',
      note: inspectionNote.value
    })
    dialogVisible.value = false
    inspectionNote.value = ''
  }).catch(() => {
    // 用户取消操作
  })
}

// 质检通过
function handleApprove() {
  ElMessageBox.confirm('确认质检通过吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(() => {
    emit('confirm', {
      status: '质检通过',
      note: inspectionNote.value
    })
    dialogVisible.value = false
    inspectionNote.value = ''
  }).catch(() => {
    // 用户取消操作
  })
}

// 监听弹窗关闭，重置数据
watch(dialogVisible, (newVal) => {
  if (!newVal) {
    inspectionNote.value = ''
  }
})
</script>

<style scoped lang="scss">
.inspection-dialog-content {
  .section-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
    color: #303133;
    border-left: 4px solid #409eff;
    padding-left: 12px;
  }

  .purchase-info-section {
    margin-bottom: 24px;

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

  .equipment-section {
    margin-bottom: 24px;

    .equipment-table {
      :deep(.el-table__header) {
        background-color: #f5f7fa;
      }
    }
  }

  .inspection-note-section {
    .section-title {
      margin-bottom: 12px;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

// 响应式设计
@media (max-width: 1024px) {
  .inspection-dialog-content {
    .purchase-info-section {
      .info-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  }
}

@media (max-width: 768px) {
  .inspection-dialog-content {
    .purchase-info-section {
      .info-grid {
        grid-template-columns: 1fr;
      }
    }
  }
}
</style>