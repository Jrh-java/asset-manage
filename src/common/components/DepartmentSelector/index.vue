<script setup lang="ts">
import type { ElTree } from "element-plus"
import type { DepartmentNode } from "@/http/api/system"
import { Check, OfficeBuilding } from "@element-plus/icons-vue"
import { queryDepartAndPostTreeSync } from "@/http/api/system"

// Props & Emits
interface Props {
  modelValue: boolean
  multiple?: boolean // 是否支持多选部门
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", departments: DepartmentNode[]): void
}

const props = withDefaults(defineProps<Props>(), {
  multiple: false
})
const emit = defineEmits<Emits>()

// 响应式数据
const treeRef = ref<InstanceType<typeof ElTree>>()
const departmentTree = ref<DepartmentNode[]>([])
const selectedDepartments = ref<DepartmentNode[]>([])

// 弹窗显示状态
const visible = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
})

// 树组件配置
const treeProps = {
  children: "children",
  label: "departName",
  isLeaf: "isLeaf"
}

// 监听弹窗显示状态
watch(visible, (newVal, oldVal) => {
  // 只有当弹窗从关闭状态变为打开状态时才执行
  if (newVal && !oldVal) {
    loadTopDepartments()
    resetData()
  }
}, {
  immediate: false,
  flush: 'post'
})

// 加载顶级部门
async function loadTopDepartments() {
  try {
    const response = await queryDepartAndPostTreeSync()
    if (response.success) {
      departmentTree.value = response.result
    } else {
      ElMessage.error(response.message || "加载部门数据失败")
    }
  } catch (error) {
    console.error("加载部门数据失败:", error)
    ElMessage.error("加载部门数据失败")
  }
}

// 懒加载子部门
async function loadDepartmentChildren(node: any, resolve: (data: DepartmentNode[]) => void) {
  try {
    const response = await queryDepartAndPostTreeSync(node.data.id)
    if (response.success) {
      resolve(response.result)
    } else {
      ElMessage.error(response.message || "加载子部门失败")
      resolve([])
    }
  } catch (error) {
    console.error("加载子部门失败:", error)
    ElMessage.error("加载子部门失败")
    resolve([])
  }
}

// 点击部门节点
function handleDepartmentClick(data: DepartmentNode) {
  if (props.multiple) {
    // 多选模式：切换选中状态
    const index = selectedDepartments.value.findIndex(dept => dept.id === data.id)
    if (index > -1) {
      selectedDepartments.value.splice(index, 1)
    } else {
      selectedDepartments.value.push(data)
    }
  } else {
    // 单选模式：直接替换
    selectedDepartments.value = [data]
  }
}

// 检查部门是否被选中
function isDepartmentSelected(data: DepartmentNode): boolean {
  return selectedDepartments.value.some(dept => dept.id === data.id)
}

// 重置数据
function resetData() {
  selectedDepartments.value = []
}

// 关闭弹窗
function handleClose() {
  resetData()
  visible.value = false
}

// 确认选择
function handleConfirm() {
  if (selectedDepartments.value.length === 0) {
    ElMessage.warning("请选择部门")
    return
  }

  emit("confirm", selectedDepartments.value)
  handleClose()
}

// 取消选择
function _handleCancel() {
  handleClose()
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="选择部门"
    width="600px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="department-selector">
      <div class="panel">
        <div class="panel-title">
          部门树
        </div>
        <div class="tree-container">
          <el-tree
            ref="treeRef"
            :data="departmentTree"
            :props="treeProps"
            :load="loadDepartmentChildren"
            lazy
            node-key="id"
            :expand-on-click-node="false"
            @node-click="handleDepartmentClick"
          >
            <template #default="{ data }">
              <span 
                class="tree-node"
                :class="{ 'is-selected': isDepartmentSelected(data) }"
              >
                <el-icon class="tree-icon">
                  <OfficeBuilding />
                </el-icon>
                <span class="node-label">{{ data.departName }}</span>
                <el-icon 
                  v-if="isDepartmentSelected(data)" 
                  class="selected-icon"
                  color="#409eff"
                >
                  <Check />
                </el-icon>
              </span>
            </template>
          </el-tree>
        </div>
      </div>

      <div v-if="selectedDepartments.length > 0" class="selected-info">
        <div class="selected-title">已选择的部门：</div>
        <div class="selected-list">
          <el-tag
            v-for="dept in selectedDepartments"
            :key="dept.id"
            type="primary"
            closable
            @close="handleDepartmentClick(dept)"
          >
            {{ dept.departName }}
          </el-tag>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm">
          确定（已选{{ selectedDepartments.length }}个部门）
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.department-selector {
  .panel {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    height: 400px;

    .panel-title {
      padding: 12px 16px;
      background-color: #f5f7fa;
      border-bottom: 1px solid #e4e7ed;
      font-weight: 600;
      color: #303133;
    }

    .tree-container {
      flex: 1;
      padding: 16px;
      overflow-y: auto;

      :deep(.el-tree) {
        .el-tree-node__content {
          height: 36px;

          &:hover {
            background-color: #f5f7fa;
          }
        }

        .el-tree-node__expand-icon {
          color: #c0c4cc;
        }
      }

      .tree-node {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        cursor: pointer;

        &.is-selected {
          color: #409eff;
          font-weight: 600;
        }

        .tree-icon {
          color: #909399;
        }

        .node-label {
          font-size: 14px;
          flex: 1;
        }

        .selected-icon {
          margin-left: auto;
        }
      }
    }
  }

  .selected-info {
    margin-top: 16px;
    padding: 12px;
    background-color: #f5f7fa;
    border-radius: 4px;

    .selected-title {
      font-size: 14px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 8px;
    }

    .selected-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  }
}

.dialog-footer {
  text-align: right;
}
</style>