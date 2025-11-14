<template>
  <div class="demo-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>部门人员选择器示例</span>
        </div>
      </template>
      
      <div class="demo-content">
        <el-space direction="vertical" size="large" style="width: 100%">
          <div>
            <el-button type="primary" @click="showSingleSelector">
              单选模式
            </el-button>
            <el-button type="success" @click="showMultipleSelector">
              多选模式
            </el-button>
          </div>
          
          <div v-if="selectedUsers.length > 0">
            <h4>已选择的人员：</h4>
            <el-table :data="selectedUsers" border style="width: 100%">
              <el-table-column prop="realname" label="姓名" />
              <el-table-column prop="departName" label="部门" />
              <el-table-column prop="phone" label="电话" />
              <el-table-column prop="post" label="职位" />
            </el-table>
          </div>
        </el-space>
      </div>
    </el-card>
    
    <!-- 部门人员选择器 -->
    <DepartmentUserSelector
      v-model="selectorVisible"
      :multiple="isMultiple"
      @confirm="handleUserSelect"
    />
  </div>
</template>

<script setup lang="ts">
import type { UserInfo } from "@/http/api/system"
import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"

// 响应式数据
const selectorVisible = ref(false)
const isMultiple = ref(true)
const selectedUsers = ref<UserInfo[]>([])

// 显示单选选择器
function showSingleSelector() {
  isMultiple.value = false
  selectorVisible.value = true
}

// 显示多选选择器
function showMultipleSelector() {
  isMultiple.value = true
  selectorVisible.value = true
}

// 处理用户选择
function handleUserSelect(users: UserInfo[]) {
  selectedUsers.value = users
  ElMessage.success(`已选择 ${users.length} 个人员`)
}
</script>

<style scoped lang="scss">
.demo-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.demo-content {
  min-height: 400px;
}
</style>