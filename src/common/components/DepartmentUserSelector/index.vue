<script setup lang="ts">
import type { ElTree } from "element-plus"
import type { DepartmentNode, UserInfo } from "@/http/api/system"
import { OfficeBuilding } from "@element-plus/icons-vue"
import { queryByOrgCodeForAddressList, queryDepartAndPostTreeSync } from "@/http/api/system"

// Props & Emits
interface Props {
  modelValue: boolean
  multiple?: boolean // 是否支持多选
}

interface Emits {
  (e: "update:modelValue", value: boolean): void
  (e: "confirm", users: UserInfo[]): void
}

const props = withDefaults(defineProps<Props>(), {
  multiple: true
})
const emit = defineEmits<Emits>()

// 响应式数据
const treeRef = ref<InstanceType<typeof ElTree>>()
const departmentTree = ref<DepartmentNode[]>([])
const selectedDepartment = ref<DepartmentNode | null>(null)
const userList = ref<UserInfo[]>([])
const selectedUsers = ref<UserInfo[]>([])
const userLoading = ref(false)

// 分页数据
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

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
  selectedDepartment.value = data
  pagination.current = 1
  loadUserList()
}

// 加载人员列表
async function loadUserList() {
  if (!selectedDepartment.value) return

  userLoading.value = true
  try {
    const response = await queryByOrgCodeForAddressList({
      orgCode: selectedDepartment.value.orgCode,
      pageNo: pagination.current,
      pageSize: pagination.size
    })

    if (response.success) {
      userList.value = response.result.records || []
      pagination.total = response.result.total || 0

      // 如果当前页没有数据且不是第一页，自动跳转到第一页
      if (userList.value.length === 0 && pagination.current > 1) {
        pagination.current = 1
        loadUserList()
      }
    } else {
      ElMessage.error(response.message || "加载人员数据失败")
      userList.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error("加载人员数据失败:", error)
    ElMessage.error("网络错误，请稍后重试")
    userList.value = []
    pagination.total = 0
  } finally {
    userLoading.value = false
  }
}

// 处理人员选择变化
function handleSelectionChange(selection: UserInfo[]) {
  selectedUsers.value = selection
}

// 处理分页大小变化
function handleSizeChange(size: number) {
  pagination.size = size
  pagination.current = 1
  loadUserList()
}

// 处理当前页变化
function handleCurrentChange(current: number) {
  pagination.current = current
  loadUserList()
}

// 重置数据
function resetData() {
  selectedDepartment.value = null
  userList.value = []
  selectedUsers.value = []
  pagination.current = 1
  pagination.total = 0
}

// 关闭弹窗
function handleClose() {
  resetData()
  visible.value = false
}

// 确认选择
function handleConfirm() {
  if (!props.multiple && selectedUsers.value.length > 1) {
    ElMessage.warning("单选模式下只能选择一个人员")
    return
  }

  if (selectedUsers.value.length === 0) {
    ElMessage.warning("请选择人员")
    return
  }

  emit("confirm", selectedUsers.value)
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
    title="选择部门人员"
    width="1000px"
    :before-close="handleClose"
    destroy-on-close
  >
    <div class="department-user-selector">
      <div class="left-panel">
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
              <span class="tree-node">
                <el-icon class="tree-icon">
                  <OfficeBuilding />
                </el-icon>
                <span class="node-label">{{ data.departName }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>

      <div class="right-panel">
        <div class="panel-title">
          人员列表
          <span v-if="selectedDepartment" class="department-info">
            （{{ selectedDepartment.departName }}）
          </span>
        </div>
        <div class="table-container">
          <el-table
            v-loading="userLoading"
            :data="userList"
            style="width: 100%"
            height="400"
            @selection-change="handleSelectionChange"
          >
            <el-table-column
              type="selection"
              width="55"
            />
            <el-table-column
              prop="realname"
              label="姓名"
              width="120"
            />
            <el-table-column
              prop="departName"
              label="部门"
              width="150"
            />
            <el-table-column
              prop="post"
              label="职位"
              width="120"
            />
            <el-table-column
              prop="phone"
              label="联系电话"
              width="130"
            />
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.current"
              v-model:page-size="pagination.size"
              :page-sizes="[10, 20, 50, 100]"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" @click="handleConfirm">
          确定（已选{{ selectedUsers.length }}人）
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.department-user-selector {
  display: flex;
  height: 500px;
  gap: 20px;

  .left-panel {
    width: 300px;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    display: flex;
    flex-direction: column;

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

        .is-current > .el-tree-node__content {
          background-color: #e1f3ff;
          color: #409eff;
        }
      }

      .tree-node {
        display: flex;
        align-items: center;
        gap: 8px;

        .tree-icon {
          color: #909399;
        }

        .node-label {
          font-size: 14px;
        }
      }
    }
  }

  .right-panel {
    flex: 1;
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    display: flex;
    flex-direction: column;

    .panel-title {
      padding: 12px 16px;
      background-color: #f5f7fa;
      border-bottom: 1px solid #e4e7ed;
      font-weight: 600;
      color: #303133;

      .department-info {
        font-weight: normal;
        color: #909399;
      }
    }

    .table-container {
      flex: 1;
      padding: 16px;
      display: flex;
      flex-direction: column;

      .pagination-container {
        margin-top: 16px;
        display: flex;
        justify-content: center;
      }
    }
  }
}

.dialog-footer {
  text-align: right;
}
</style>