<script setup lang="ts">
import { Document } from "@element-plus/icons-vue"

interface Props {
  modelValue: boolean
  approvalData: any
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", data: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗显示状态
const dialogVisible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 审批表单
const approvalForm = reactive({
  comment: ""
})

// 关闭弹窗
function handleClose() {
  approvalForm.comment = ""
}

// 取消
function handleCancel() {
  dialogVisible.value = false
}

// 审核拒绝
function handleReject() {
  if (!approvalForm.comment.trim()) {
    ElMessage.warning("请输入审批意见")
    return
  }

  ElMessageBox.confirm(
    "确定要拒绝此采购申请吗？",
    "审核确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    emit("confirm", {
      action: "reject",
      comment: approvalForm.comment,
      data: props.approvalData
    })
    dialogVisible.value = false
  }).catch(() => {
    // 取消操作
  })
}

// 审核通过
function handleApprove() {
  if (!approvalForm.comment.trim()) {
    ElMessage.warning("请输入审批意见")
    return
  }

  ElMessageBox.confirm(
    "确定要通过此采购申请吗？",
    "审核确认",
    {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    }
  ).then(() => {
    emit("confirm", {
      action: "approve",
      comment: approvalForm.comment,
      data: props.approvalData
    })
    dialogVisible.value = false
  }).catch(() => {
    // 取消操作
  })
}

// 预览附件
function handlePreview(attachment: any) {
  ElMessage.info(`预览文件: ${attachment.name}`)
  // 这里可以实现文件预览逻辑
}

// 下载附件
function handleDownload(attachment: any) {
  ElMessage.success(`正在下载: ${attachment.name}`)
  // 这里可以实现文件下载逻辑
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="设备采购申请审批"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 基本信息展示 -->
    <div class="approval-content">
      <div class="basic-info">
        <h3 class="section-title">
          基本信息
        </h3>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="info-item">
              <span class="label">采购申请单号：</span>
              <span class="value">{{ approvalData?.purchaseNo }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="label">采购申请名称：</span>
              <span class="value">{{ approvalData?.purchaseName }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="info-item">
              <span class="label">设备名称：</span>
              <span class="value">{{ approvalData?.equipmentName }}</span>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="info-item">
              <span class="label">设备类型/品牌/型号：</span>
              <span class="value">{{ approvalData?.equipmentType }}/{{ approvalData?.brand }}/{{ approvalData?.model }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <div class="info-item">
              <span class="label">采购数量：</span>
              <span class="value">2</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <span class="label">申请部门：</span>
              <span class="value">{{ approvalData?.department }}</span>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="info-item">
              <span class="label">申请人：</span>
              <span class="value">{{ approvalData?.applicant }}</span>
            </div>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <div class="info-item">
              <span class="label">申请时间：</span>
              <span class="value">{{ approvalData?.applyTime }}</span>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 采购说明 -->
      <div class="description-section">
        <h3 class="section-title">
          采购说明
        </h3>
        <div class="description-content">
          {{ approvalData?.description || '暂无说明' }}
        </div>
      </div>

      <!-- 设备参数附件 -->
      <div class="attachments-section">
        <h3 class="section-title">
          设备参数
        </h3>
        <div class="attachments-list" v-if="approvalData?.attachments?.length">
          <div
            v-for="(attachment, index) in approvalData.attachments"
            :key="index"
            class="attachment-item"
          >
            <div class="attachment-info">
              <el-icon class="file-icon">
                <Document />
              </el-icon>
              <div class="file-details">
                <div class="file-name">
                  {{ attachment.name }}
                </div>
                <div class="file-size">
                  {{ attachment.size }}
                </div>
              </div>
            </div>
            <div class="attachment-actions">
              <el-button
                type="primary"
                size="small"
                link
                @click="handlePreview(attachment)"
              >
                在线预览
              </el-button>
              <el-button
                type="primary"
                size="small"
                link
                @click="handleDownload(attachment)"
              >
                下载
              </el-button>
            </div>
          </div>
        </div>
        <div v-else class="no-attachments">
          暂无附件
        </div>
      </div>

      <!-- 审批意见 -->
      <div class="approval-section">
        <h3 class="section-title">
          审批意见
        </h3>
        <el-input
          v-model="approvalForm.comment"
          type="textarea"
          :rows="4"
          placeholder="请输入审批意见"
          maxlength="500"
          show-word-limit
        />
      </div>
    </div>

    <!-- 操作按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">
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

<style lang="scss" scoped>
.approval-content {
  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #ebeef5;
  }

  .basic-info {
    margin-bottom: 24px;

    .info-item {
      display: flex;
      align-items: center;
      margin-bottom: 12px;

      .label {
        font-weight: 500;
        color: #606266;
        min-width: 120px;
      }

      .value {
        color: #303133;
        flex: 1;
      }
    }
  }

  .description-section {
    margin-bottom: 24px;

    .description-content {
      background-color: #f5f7fa;
      padding: 16px;
      border-radius: 4px;
      color: #606266;
      line-height: 1.6;
      min-height: 60px;
    }
  }

  .attachments-section {
    margin-bottom: 24px;

    .attachments-list {
      .attachment-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        background-color: #f5f7fa;
        border-radius: 4px;
        margin-bottom: 8px;

        .attachment-info {
          display: flex;
          align-items: center;
          gap: 12px;

          .file-icon {
            font-size: 24px;
            color: #f56c6c;
          }

          .file-details {
            .file-name {
              font-weight: 500;
              color: #303133;
              margin-bottom: 4px;
            }

            .file-size {
              font-size: 12px;
              color: #909399;
            }
          }
        }

        .attachment-actions {
          display: flex;
          gap: 8px;
        }
      }
    }

    .no-attachments {
      text-align: center;
      color: #909399;
      padding: 32px;
      background-color: #f5f7fa;
      border-radius: 4px;
    }
  }

  .approval-section {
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

@media (max-width: 768px) {
  .approval-content {
    .basic-info {
      .info-item {
        flex-direction: column;
        align-items: flex-start;

        .label {
          margin-bottom: 4px;
        }
      }
    }

    .attachments-section {
      .attachments-list {
        .attachment-item {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;

          .attachment-actions {
            align-self: flex-end;
          }
        }
      }
    }
  }
}
</style>
