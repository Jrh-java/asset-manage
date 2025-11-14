<template>
  <el-dialog
    v-model="visible"
    title="采购申请详情"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="detail-content">
      <!-- 基础信息 -->
      <div class="form-section">
        <div class="section-title">
          基础信息
        </div>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购名称：</label>
              <span class="detail-value">{{ detailData.purchaseName || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购编号：</label>
              <span class="detail-value">{{ detailData.purchaseNo || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购部门：</label>
              <span class="detail-value">{{ detailData.purchaseDeptName || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购人：</label>
              <span class="detail-value">{{ detailData.purchaseUserName || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购日期：</label>
              <span class="detail-value">{{ detailData.purchaseDate || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购金额：</label>
              <span class="detail-value">
                {{ detailData.totalAmount ? `¥${detailData.totalAmount.toLocaleString()}` : '-' }}
              </span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">采购类型：</label>
              <span class="detail-value">
                <el-tag v-if="detailData.purchaseType" :type="getPurchaseTypeTagType(detailData.purchaseType)">
                  {{ getPurchaseTypeText(detailData.purchaseType) }}
                </el-tag>
                <span v-else>-</span>
              </span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">流程状态：</label>
              <span class="detail-value">
                <el-tag v-if="detailData.flowStatus" :type="getStatusType(detailData.flowStatus)">
                  {{ getStatusText(detailData.flowStatus) }}
                </el-tag>
                <span v-else>-</span>
              </span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <div class="detail-item">
              <label class="detail-label">备注：</label>
              <span class="detail-value">{{ detailData.remarks || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 审批信息 -->
      <div class="form-section">
        <div class="section-title">
          审批信息
        </div>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">创建人：</label>
              <span class="detail-value">{{ detailData.createBy || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">创建时间：</label>
              <span class="detail-value">{{ detailData.createTime || '-' }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">更新人：</label>
              <span class="detail-value">{{ detailData.updateBy || '-' }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">更新时间：</label>
              <span class="detail-value">{{ detailData.updateTime || '-' }}</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 采购附件 -->
      <div v-if="detailData.eamPurchaseApplicationFileVOS && detailData.eamPurchaseApplicationFileVOS.length > 0" class="form-section">
        <div class="section-title">
          采购附件
        </div>
        <div class="attachment-list">
          <div v-for="file in detailData.eamPurchaseApplicationFileVOS" :key="file.id" class="attachment-item">
            <el-icon><Document /></el-icon>
            <span class="file-name">{{ file.fileName }}</span>
            <el-button type="primary" size="small" text @click="downloadFile(file)">下载</el-button>
          </div>
        </div>
      </div>

      <!-- 采购备品备件 -->
      <div v-if="detailData.eamSparePartsInfoRecordVOS && detailData.eamSparePartsInfoRecordVOS.length > 0" class="form-section">
        <div class="section-title">
          采购备品备件
        </div>
        <el-table :data="detailData.eamSparePartsInfoRecordVOS" style="width: 100%" max-height="300">
          <el-table-column prop="sparePartsName" label="备品备件名称" width="150" />
          <el-table-column prop="sparePartsCode" label="备品备件编号" width="120" />
          <el-table-column prop="specification" label="规格型号" width="120" />
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column prop="supplier" label="供应商" width="120" />
          <el-table-column prop="unit" label="单位" width="80" />
          <el-table-column prop="purchaseQuantity" label="采购数量" width="100" />
          <el-table-column label="采购单价(元)" width="120">
            <template #default="{ row }">
              ¥{{ row.purchasePrice ? row.purchasePrice.toLocaleString() : 0 }}
            </template>
          </el-table-column>
          <el-table-column label="小计(元)" width="120">
            <template #default="{ row }">
              ¥{{ ((row.purchaseQuantity || 0) * (row.purchasePrice || 0)).toLocaleString() }}
            </template>
          </el-table-column>
        </el-table>
        <div class="total-amount">
          <span>总金额：¥{{ totalAmount.toLocaleString() }}</span>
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
import { Document } from "@element-plus/icons-vue"
import { getPurchaseRequestDetail } from "../apis"
import type { PurchaseRequestDetailData } from "../apis"

interface Props {
  modelValue: boolean
  id?: string
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 详情数据
const detailData = ref<Partial<PurchaseRequestDetailData>>({})

// 加载状态
const loading = ref(false)

// 监听弹窗显示状态，当弹窗打开时加载数据
watch(visible, (newVisible) => {
  if (newVisible && props.id) {
    loadDetailData()
  }
})

// 加载详情数据
async function loadDetailData() {
  if (!props.id) return
  
  loading.value = true
  try {
    const response = await getPurchaseRequestDetail({ id: props.id })
    if (response.success && response.result) {
      detailData.value = response.result
    } else {
      ElMessage.error(response.message || '获取采购申请详情失败')
    }
  } catch (error) {
    console.error('获取采购申请详情失败:', error)
    ElMessage.error('获取采购申请详情失败')
  } finally {
    loading.value = false
  }
}

// 总金额
const totalAmount = computed(() => {
  if (!detailData.value.eamSparePartsInfoRecordVOS) return 0
  return detailData.value.eamSparePartsInfoRecordVOS.reduce((total: number, item: any) => {
    return total + (item.purchaseQuantity || 0) * (item.purchasePrice || 0)
  }, 0)
})

// 下载文件
function downloadFile(file: any) {
  // 这里可以实现文件下载逻辑
  console.log('下载文件:', file)
  ElMessage.info('文件下载功能待实现')
}

// 获取采购类型标签类型
function getPurchaseTypeTagType(type: string): 'primary' | 'success' | 'warning' | 'info' | 'danger' {
  const typeMap: Record<string, 'primary' | 'success' | 'warning' | 'info' | 'danger'> = {
    equipment: 'primary',
    'office-supplies': 'success',
    'spare-parts': 'warning',
    'raw-materials': 'info',
    'safety-equipment': 'danger'
  }
  return typeMap[type] || 'primary'
}

// 获取采购类型文本
function getPurchaseTypeText(type: string) {
  const textMap: Record<string, string> = {
    equipment: '设备采购',
    'office-supplies': '办公用品',
    'spare-parts': '备品备件',
    'raw-materials': '原材料',
    'safety-equipment': '安全防护'
  }
  return textMap[type] || '未知'
}

// 获取状态类型
function getStatusType(status: string): 'danger' | 'warning' | 'info' | 'success' | 'primary' {
  const typeMap: Record<string, 'danger' | 'warning' | 'info' | 'success' | 'primary'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    purchased: 'info'
  }
  return typeMap[status] || 'info'
}

// 获取状态文本
function getStatusText(status: string) {
  const textMap: Record<string, string> = {
    pending: '待审批',
    approved: '已审批',
    rejected: '已拒绝',
    purchased: '已采购'
  }
  return textMap[status] || '未知'
}

// 关闭弹窗
function handleClose() {
  visible.value = false
}
</script>

<style scoped lang="scss">
.detail-content {
  max-height: 600px;
  overflow-y: auto;
}

.form-section {
  margin-bottom: 30px;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e4e7ed;
  }
}

.detail-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 15px;
  min-height: 32px;

  .detail-label {
    width: 120px;
    color: #606266;
    font-weight: 500;
    flex-shrink: 0;
    line-height: 32px;
  }

  .detail-value {
    flex: 1;
    color: #303133;
    line-height: 32px;
    word-break: break-all;

    &.reject-reason {
      color: #f56c6c;
    }
  }
}

.attachment-list {
  .attachment-item {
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