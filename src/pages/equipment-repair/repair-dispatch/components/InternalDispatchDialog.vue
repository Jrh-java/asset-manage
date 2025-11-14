<template>
  <el-dialog
    v-model="visibleProxy"
    title="内部派工"
    width="800px"
    :close-on-click-modal="false"
    :destroy-on-close="true"
  >
    <div class="dispatch-content">
      <!-- 报修图片预览（如果有） -->
      <div class="section">
        <div class="section-title">报修图片</div>
        <div v-if="imageUrls.length" class="image-grid">
          <el-image
            v-for="(url, idx) in imageUrls"
            :key="idx"
            :src="url"
            fit="cover"
            :preview-src-list="imageUrls"
            :initial-index="idx"
          />
        </div>
        <div v-else class="placeholder">暂无图片</div>
      </div>

      <!-- 维修人员选择 -->
      <div class="section">
        <div class="section-title">维修人员</div>
        <div class="person-select">
          <el-input
            :model-value="selectedUserText"
            placeholder="请选择维修人员"
            readonly
            clearable
            @click="showUserSelector = true"
            @clear="handleUserClear"
            style="width: 280px"
          />
        </div>
      </div>

      <!-- 维修时间选择 -->
      <div class="section">
        <div class="section-title">维修时间</div>
        <el-date-picker
          v-model="planRepairDate"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选择预计维修时间"
        />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleProxy = false">取 消</el-button>
        <el-button type="primary" @click="handleConfirm">确 定</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 部门人员选择器弹窗 -->
  <DepartmentUserSelector
    v-model="showUserSelector"
    :multiple="true"
    @confirm="handleUserConfirm"
  />
</template>

<script setup lang="ts">
// 类型导入（internal-type 优先）
import type { UserInfo } from '@/http/api/system'
import type { RepairApplicationItem } from '@/pages/equipment-repair/fault-report/apis'
// 组件导入（external/sibling）
import DepartmentUserSelector from '@@/components/DepartmentUserSelector/index.vue'

interface Props {
  visible: boolean
  /** 当前记录，用于提取图片等信息 */
  record: RepairApplicationItem | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'confirm', payload: { record: RepairApplicationItem | null; users: UserInfo[]; planRepairDate: string }): void
}>()

// v-model:visible 代理
const visibleProxy = computed({
  get: () => props.visible,
  set: (val: boolean) => emit('update:visible', val)
})

// 本地状态
const showUserSelector = ref(false)
const selectedUsers = ref<UserInfo[]>([])
const planRepairDate = ref<string>('')
const selectedUserText = computed<string>(() => {
  const names = selectedUsers.value.map(u => u.realname).filter(Boolean)
  return names.join('、')
})

// 根据记录提取图片列表
const imageUrls = computed<string[]>(() => {
  const row = props.record as any
  if (!row) return []
  const candidates: unknown[] = [row?.fileList, row?.images, row?.imageUrls, row?.pictures, row?.attachments].filter(Boolean)
  if (!candidates.length) return []
  const first = candidates[0]
  if (Array.isArray(first)) {
    return first
      .map((it: any) => (typeof it === 'string' ? it : it?.url || it?.path || it?.link))
      .filter((u: any) => typeof u === 'string')
  }
  return []
})

function handleUserConfirm(users: UserInfo[]): void {
  selectedUsers.value = Array.isArray(users) ? users : []
  showUserSelector.value = false
}

function handleUserClear(): void {
  selectedUsers.value = []
}

function handleConfirm(): void {
  if (!selectedUsers.value.length) {
    ElMessage.warning('请选择维修人员')
    return
  }
  if (!planRepairDate.value) {
    ElMessage.warning('请选择预计维修时间')
    return
  }
  emit('confirm', {
    record: props.record,
    users: selectedUsers.value,
    planRepairDate: planRepairDate.value
  })
}
</script>

<style scoped lang="scss">
.dispatch-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-title {
  font-weight: 600;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.image-grid :deep(.el-image) {
  width: 100%;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
}

.person-select {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>