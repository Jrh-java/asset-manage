<template>
  <el-dialog
    v-model="dialogVisible"
    title="质检记录详情"
    width="1000px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div v-if="recordData" class="detail-content">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 基础信息标签页 -->
        <el-tab-pane label="基础信息" name="basic">
          <div class="info-grid">
            <div class="info-row">
              <div class="info-item">
                <span class="label">采购单号</span>
                <span class="value">{{ recordData.purchaseOrderNo }}</span>
              </div>
              <div class="info-item">
                <span class="label">采购单号</span>
                <span class="value">{{ recordData.purchaseOrderNo }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-item">
                <span class="label">采购日期</span>
                <span class="value">{{ recordData.purchaseDate }}</span>
              </div>
              <div class="info-item">
                <span class="label">采购人员</span>
                <span class="value">{{ recordData.purchaser }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-item">
                <span class="label">采购名称</span>
                <span class="value">{{ recordData.purchaseName }}</span>
              </div>
              <div class="info-item">
                <span class="label">供应商</span>
                <span class="value">{{ recordData.supplier }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-item">
                <span class="label">设备厂商</span>
                <span class="value">{{ recordData.manufacturer }}</span>
              </div>
              <div class="info-item">
                <span class="label">不含税金额</span>
                <span class="value">{{ formatAmount(recordData.amount) }}元</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-item">
                <span class="label">税率</span>
                <span class="value">{{ recordData.taxRate }}%</span>
              </div>
              <div class="info-item">
                <span class="label">备注</span>
                <span class="value">{{ recordData.inspectionNote || '-' }}</span>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 质检信息标签页 -->
        <el-tab-pane label="质检信息" name="inspection">
          <div class="info-grid">
            <div class="info-row">
              <div class="info-item">
                <span class="label">操作人</span>
                <span class="value">{{ recordData.inspector }}</span>
              </div>
              <div class="info-item">
                <span class="label">操作时间</span>
                <span class="value">{{ recordData.inspectionTime }}</span>
              </div>
            </div>
          </div>

          <!-- 设备明细表格 -->
          <div class="equipment-section">
            <h4 class="section-title">设备明细</h4>
            <el-table
              :data="equipmentList"
              border
              stripe
              style="width: 100%"
            >
              <el-table-column prop="equipmentName" label="采购设备" width="120" />
              <el-table-column prop="quantity" label="采购数量" width="100" align="center" />
              <el-table-column prop="equipmentType" label="设备类型" width="120" />
              <el-table-column prop="brand" label="品牌" width="100" />
              <el-table-column prop="equipmentNo" label="设备编号" width="120" />
              <el-table-column prop="purchaseOrderNo" label="采购申请单号" width="140" />
              <el-table-column prop="applicant" label="申请人" width="100" />
              <el-table-column prop="applicationTime" label="申请时间" width="150" />
              <el-table-column prop="amount" label="不含税金额(元)" width="130" align="right">
                <template #default="{ row }">
                  {{ formatAmount(row.amount) }}
                </template>
              </el-table-column>
              <el-table-column prop="taxRate" label="税率" width="80" align="center">
                <template #default="{ row }">
                  {{ row.taxRate }}%
                </template>
              </el-table-column>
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
interface Props {
  modelValue: boolean
  recordData: any
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗显示状态
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 当前激活的标签页
const activeTab = ref('basic')

// 设备明细数据
const equipmentList = ref([
  {
    equipmentName: '设备一',
    quantity: 2,
    equipmentType: '电子设备',
    brand: '品牌一',
    equipmentNo: 'GSL-G018',
    purchaseOrderNo: '1002301',
    applicant: '傅彦清',
    applicationTime: '2025-06-02 11:16',
    amount: 65000.000,
    taxRate: 13
  },
  {
    equipmentName: '设备一',
    quantity: 1,
    equipmentType: '精密机械',
    brand: '品牌一',
    equipmentNo: 'GSL-G018',
    purchaseOrderNo: '1002302',
    applicant: '王五',
    applicationTime: '2025-08-19 09:52',
    amount: 65000.000,
    taxRate: 13
  },
  {
    equipmentName: '设备一',
    quantity: 1,
    equipmentType: '打印机',
    brand: '品牌一',
    equipmentNo: 'GSL-G018',
    purchaseOrderNo: '1002303',
    applicant: '王东雄',
    applicationTime: '2025-11-25 14:26',
    amount: 65000.000,
    taxRate: 13
  }
])

// 格式化金额
function formatAmount(amount: number): string {
  return amount.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 关闭弹窗
function handleClose(): void {
  dialogVisible.value = false
}

// 监听弹窗打开，重置标签页
watch(dialogVisible, (newVal) => {
  if (newVal) {
    activeTab.value = 'basic'
  }
})
</script>

<style scoped lang="scss">
.detail-content {
  .info-grid {
    .info-row {
      display: flex;
      margin-bottom: 16px;

      .info-item {
        flex: 1;
        display: flex;
        align-items: center;
        padding: 0 12px;

        .label {
          width: 100px;
          color: #606266;
          font-size: 14px;
          margin-right: 12px;
          flex-shrink: 0;
        }

        .value {
          color: #303133;
          font-size: 14px;
          word-break: break-all;
        }
      }
    }
  }

  .equipment-section {
    margin-top: 24px;

    .section-title {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>