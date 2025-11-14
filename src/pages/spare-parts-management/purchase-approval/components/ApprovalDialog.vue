<script setup lang="ts">
import { Document } from "@element-plus/icons-vue"

interface Props {
  visible: boolean
  data?: any
}

interface Emits {
  (e: "update:visible", value: boolean): void
  (e: "approve", data: any): void
  (e: "reject", data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 审批表单
const approvalForm = ref({
  opinion: ""
})

// 模拟附件数据
const attachments = ref([
  { name: "通知（关于进一步加强供应链服务平台）.pdf", size: "164kB" },
  { name: "通知（关于进一步加强供应链服务平台）.pdf", size: "164kB" },
  { name: "通知（关于进一步加强供应链服务平台）.pdf", size: "164kB" }
])

// 模拟备品备件数据
const sparePartsList = ref([
  {
    name: "备件一",
    code: "120001",
    specification: "12*12*6",
    brand: "品牌一",
    supplier: "备品供应商一",
    unit: "个",
    quantity: 400,
    unitPrice: 4.00,
    total: 1600.00
  },
  {
    name: "备件二",
    code: "120002",
    specification: "12*12*6",
    brand: "-",
    supplier: "备品供应商一",
    unit: "米",
    quantity: 500,
    unitPrice: 3.00,
    total: 1500.00
  }
])

// 计算总数量和总金额
const totalQuantity = computed(() => {
  return sparePartsList.value.reduce((sum, item) => sum + item.quantity, 0)
})

const totalAmount = computed(() => {
  return sparePartsList.value.reduce((sum, item) => sum + item.total, 0)
})

// 获取采购种类文本
function getPurchaseTypeText(type: string) {
  const typeMap: Record<string, string> = {
    office: "办公用品",
    equipment: "设备配件",
    material: "原材料"
  }
  return typeMap[type] || "其他"
}

// 关闭弹窗
function handleClose() {
  emit("update:visible", false)
  // 重置表单
  approvalForm.value.opinion = ""
}

// 审核通过
function handleApprove() {
  if (!approvalForm.value.opinion.trim()) {
    ElMessage.warning("请输入审核意见")
    return
  }

  emit("approve", {
    ...props.data,
    opinion: approvalForm.value.opinion,
    result: "approved"
  })

  ElMessage.success("审核通过")
  handleClose()
}

// 审核拒绝
function handleReject() {
  if (!approvalForm.value.opinion.trim()) {
    ElMessage.warning("请输入审核意见")
    return
  }

  emit("reject", {
    ...props.data,
    opinion: approvalForm.value.opinion,
    result: "rejected"
  })

  ElMessage.success("审核拒绝")
  handleClose()
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    title="备品备件采购审批"
    width="1200px"
    :before-close="handleClose"
    destroy-on-close
    @update:model-value="$emit('update:visible', $event)"
  >
    <!-- 基本信息 -->
    <div class="approval-section">
      <div class="section-header">
        <span class="section-title">基本信息</span>
      </div>
      <el-row :gutter="20" class="info-row">
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购名称</span>
            <span class="value">{{ data?.purchaseName || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购单号</span>
            <span class="value">{{ data?.purchaseNo || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购部门</span>
            <span class="value">{{ data?.purchaseDepartment || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购种类</span>
            <span class="value">{{ getPurchaseTypeText(data?.purchaseType) }}</span>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购金额(元)</span>
            <span class="value">{{ data?.purchaseAmount?.toLocaleString() || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="info-item">
            <span class="label">提报人</span>
            <span class="value">{{ data?.reporter || '-' }}</span>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="info-row">
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购人</span>
            <span class="value">{{ data?.purchaser || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="info-item">
            <span class="label">采购时间</span>
            <span class="value">{{ data?.purchaseTime || '-' }}</span>
          </div>
        </el-col>
        <el-col :span="16">
          <div class="info-item">
            <span class="label">提报时间</span>
            <span class="value">{{ data?.reportTime || '-' }}</span>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 采购附件 -->
    <div class="approval-section">
      <div class="section-header">
        <span class="section-title">采购附件</span>
      </div>
      <div class="attachment-list">
        <div class="attachment-item" v-for="(item, index) in attachments" :key="index">
          <el-icon class="file-icon">
            <Document />
          </el-icon>
          <span class="file-name">{{ item.name }}</span>
          <span class="file-size">{{ item.size }}</span>
          <div class="file-actions">
            <el-button type="primary" link size="small">
              在线预览
            </el-button>
            <el-button type="primary" link size="small">
              下载
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 采购备品备件 -->
    <div class="approval-section">
      <div class="section-header">
        <span class="section-title">采购备品备件</span>
      </div>
      <el-table :data="sparePartsList" border style="width: 100%">
        <el-table-column prop="name" label="备品备件名称" width="150" />
        <el-table-column prop="code" label="备品备件编号" width="120" />
        <el-table-column prop="specification" label="规格型号" width="120" />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="supplier" label="供应商" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="quantity" label="采购数量" width="100" />
        <el-table-column prop="unitPrice" label="采购单价（元）" width="120">
          <template #default="{ row }">
            {{ row.unitPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="total" label="合计（元）" width="120">
          <template #default="{ row }">
            {{ row.total.toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>
      <div class="table-summary">
        <span class="summary-label">合计:</span>
        <span class="summary-quantity">{{ totalQuantity }}</span>
        <span class="summary-amount">{{ totalAmount.toFixed(2) }}</span>
      </div>
    </div>

    <!-- 审核意见 -->
    <div class="approval-section">
      <div class="section-header">
        <span class="section-title">审核意见</span>
      </div>
      <el-form :model="approvalForm" label-width="80px">
        <el-form-item>
          <el-input
            v-model="approvalForm.opinion"
            type="textarea"
            :rows="4"
            placeholder="请输入..."
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="danger" @click="handleReject">
          审核拒绝
        </el-button>
        <el-button type="primary" @click="handleApprove">
          审核通过
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.approval-section {
  margin-bottom: 24px;

  .section-header {
    margin-bottom: 16px;

    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }
  }
}

.info-row {
  margin-bottom: 16px;

  .info-item {
    display: flex;
    flex-direction: column;

    .label {
      font-size: 12px;
      color: #909399;
      margin-bottom: 4px;
    }

    .value {
      font-size: 14px;
      color: #303133;
      font-weight: 500;
    }
  }
}

.attachment-list {
  .attachment-item {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background-color: #f5f7fa;
    border-radius: 4px;
    margin-bottom: 8px;

    .file-icon {
      color: #f56c6c;
      font-size: 20px;
      margin-right: 12px;
    }

    .file-name {
      flex: 1;
      font-size: 14px;
      color: #303133;
    }

    .file-size {
      font-size: 12px;
      color: #909399;
      margin-right: 16px;
    }

    .file-actions {
      display: flex;
      gap: 8px;
    }
  }
}

.table-summary {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 12px 16px;
  background-color: #fafafa;
  border: 1px solid #ebeef5;
  border-top: none;
  gap: 16px;

  .summary-label {
    font-weight: 600;
    color: #303133;
  }

  .summary-quantity {
    color: #f56c6c;
    font-weight: 600;
  }

  .summary-amount {
    color: #f56c6c;
    font-weight: 600;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-dialog__header) {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-dialog__body) {
  padding: 24px;
}

:deep(.el-dialog__footer) {
  padding: 16px 24px 20px;
  border-top: 1px solid #ebeef5;
}
</style>
