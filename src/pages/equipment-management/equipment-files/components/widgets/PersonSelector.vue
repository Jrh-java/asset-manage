<template>
  <el-dialog v-model="visible" :title="dialogTitle" width="800px" :close-on-click-modal="false">
    <div class="selector-container">
      <!-- 左侧组织架构 -->
      <div class="left-panel">
        <el-input
          v-model="orgSearch"
          placeholder="组织架构"
          clearable
          class="search-input"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="org-tree">
          <el-tree
            :data="filteredOrgTree"
            :props="treeProps"
            node-key="id"
            :expand-on-click-node="false"
            @node-click="selectOrg"
          >
            <template #default="{ node, data }">
              <span class="tree-node">
                <el-icon v-if="!data.isLeaf"><Folder /></el-icon>
                <el-icon v-else><User /></el-icon>
                <span>{{ node.label }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>

      <!-- 右侧人员列表 -->
      <div class="right-panel">
        <el-input
          v-model="personSearch"
          placeholder="请输入关键字"
          clearable
          class="search-input"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <div class="person-table">
          <el-table :data="filteredPersons" height="300" @row-click="selectPerson">
            <el-table-column width="50">
              <template #default="{ row }">
                <el-radio
                  :model-value="selectedPerson?.id === row.id"
                  @change="selectPerson(row)"
                >
                  &nbsp;
                </el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="姓名" />
            <el-table-column prop="employeeId" label="编号" />
            <el-table-column prop="role" label="角色" />
          </el-table>
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { Folder, Search, User } from '@element-plus/icons-vue'
import { computed, ref } from 'vue'

interface OrgNode {
  id: string
  label: string
  children?: OrgNode[]
  isLeaf?: boolean
}

interface Person {
  id: string
  name: string
  employeeId: string
  role: string
  orgId: string
}

const props = defineProps<{
  modelValue: boolean
  mode?: 'create' | 'edit'
  type?: 'purchaser' | 'owner'
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'confirm', data: { name: string; employeeId: string; role: string }): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const dialogTitle = computed(() => {
  return props.type === 'purchaser' ? '选择采购人员' : '选择采购人员'
})

const orgSearch = ref('')
const personSearch = ref('')
const selectedOrg = ref<OrgNode | null>(null)
const selectedPerson = ref<Person | null>(null)

const treeProps = {
  children: 'children',
  label: 'label'
}

// 模拟组织架构数据
const orgTree = ref<OrgNode[]>([
  {
    id: '1',
    label: '灵感智能工作室',
    children: [
      {
        id: '2',
        label: '采购部',
        children: [
          { id: '3', label: '采购一部', isLeaf: true },
          { id: '4', label: '采购二部', isLeaf: true }
        ]
      },
      {
        id: '5',
        label: '设计部',
        isLeaf: true
      },
      {
        id: '6',
        label: '产品部',
        isLeaf: true
      },
      {
        id: '7',
        label: '销售部',
        isLeaf: true
      }
    ]
  }
])

// 模拟人员数据
const persons = ref<Person[]>([
  { id: '1', name: '丁鹏鹏', employeeId: '100001', role: '采购人员', orgId: '3' },
  { id: '2', name: '纪广', employeeId: '100002', role: '采购人员', orgId: '3' },
  { id: '3', name: '庞慧', employeeId: '100003', role: '采购人员', orgId: '3' },
  { id: '4', name: '欧伦', employeeId: '100004', role: '采购人员', orgId: '3' },
  { id: '5', name: '李怡悦', employeeId: '100005', role: '采购人员', orgId: '3' },
  { id: '6', name: '王设计', employeeId: '200001', role: '设计师', orgId: '5' },
  { id: '7', name: '李产品', employeeId: '300001', role: '产品经理', orgId: '6' }
])

const filteredOrgTree = computed(() => {
  if (!orgSearch.value) return orgTree.value
  // 简化的搜索逻辑，实际应该递归过滤树结构
  return orgTree.value
})

const filteredPersons = computed(() => {
  let result = persons.value
  
  // 按组织过滤
  if (selectedOrg.value && selectedOrg.value.isLeaf) {
    result = result.filter(person => person.orgId === selectedOrg.value!.id)
  }
  
  // 按搜索关键字过滤
  if (personSearch.value) {
    const keyword = personSearch.value.toLowerCase()
    result = result.filter(person =>
      person.name.toLowerCase().includes(keyword) ||
      person.employeeId.toLowerCase().includes(keyword) ||
      person.role.toLowerCase().includes(keyword)
    )
  }
  
  return result
})

function selectOrg(data: OrgNode) {
  if (data.isLeaf) {
    selectedOrg.value = data
    selectedPerson.value = null
  }
}

function selectPerson(person: Person) {
  selectedPerson.value = person
}

function cancel() {
  emit('update:modelValue', false)
}

function confirm() {
  if (!selectedPerson.value) {
    ElMessage.warning('请选择人员')
    return
  }
  
  emit('confirm', {
    name: selectedPerson.value.name,
    employeeId: selectedPerson.value.employeeId,
    role: selectedPerson.value.role
  })
  emit('update:modelValue', false)
}
</script>

<style scoped>
.selector-container {
  display: flex;
  gap: 16px;
  height: 400px;
}

.left-panel {
  width: 200px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.right-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.search-input {
  width: 100%;
}

.org-tree {
  flex: 1;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  overflow-y: auto;
  padding: 8px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 6px;
}

.person-table {
  flex: 1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>