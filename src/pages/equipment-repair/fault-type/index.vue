<template>
  <div class="page-container">
    <el-card class="page-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">故障类型</span>
          <el-button type="primary" @click="handleAdd">
            新增故障类型
          </el-button>
        </div>
      </template>

      <!-- 搜索区域 -->
      <div class="search-container">
        <el-form :model="searchParams" inline>
          <el-form-item label="关键词">
            <el-input
              v-model="searchParams.keyword"
              placeholder="请输入类型名称或编号"
              clearable
              style="width: 200px"
              @keyup.enter="handleSearch"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 表格区域 -->
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="typeName" label="类型名称" min-width="160" />
        <el-table-column prop="crtName" label="创建人" width="120" />
        <el-table-column prop="crtTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <FaultTypeDialog
      v-model:visible="dialogVisible"
      :form-data="currentRow"
      :is-edit="isEdit"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import type { SupplierGroupData } from '@/http/api/supplier'
import { deleteSupplierGroup, getSupplierGroupList } from '@/http/api/supplier'
import FaultTypeDialog from './components/FaultTypeDialog.vue'

// 搜索、分页参数类型
interface SearchParams { keyword: string }
interface PaginationParams { currentPage: number; pageSize: number; total: number }

// 弹窗表单类型（与 FaultTypeDialog 保持一致）
interface FaultTypeFormData { id?: string; typeName: string }

// 响应式数据（自动导入 ref/reactive/onMounted）
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentRow = ref<FaultTypeFormData | null>(null)

const searchParams = reactive<SearchParams>({ keyword: '' })
const pagination = reactive<PaginationParams>({ currentPage: 1, pageSize: 10, total: 0 })
const tableData = ref<SupplierGroupData[]>([])

// 搜索与重置
function handleSearch(): void {
  pagination.currentPage = 1
  loadData()
}
function handleReset(): void {
  searchParams.keyword = ''
  handleSearch()
}

// 新增/编辑
function handleAdd(): void {
  isEdit.value = false
  currentRow.value = null
  dialogVisible.value = true
}
function handleEdit(row: SupplierGroupData): void {
  isEdit.value = true
  currentRow.value = { id: row.id, typeName: row.typeName }
  dialogVisible.value = true
}

// 删除
async function handleDelete(row: SupplierGroupData): Promise<void> {
  try {
    await ElMessageBox.confirm(
      `确定要删除故障类型"${row.typeName}"吗？`,
      '删除确认',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    )
    await deleteSupplierGroup([row.id])
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error) {
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

// 分页交互
function handleSizeChange(size: number): void {
  pagination.pageSize = size
  loadData()
}
function handleCurrentChange(page: number): void {
  pagination.currentPage = page
  loadData()
}
function handleDialogSuccess(): void {
  dialogVisible.value = false
  loadData()
}

// 加载数据（functionType 固定为 4）
async function loadData() {
  loading.value = true
  try {
    const res = await getSupplierGroupList({
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      functionType: 4
    })
    const result = res?.result || {}
    const list: SupplierGroupData[] = (result.list as SupplierGroupData[]) || []
    const total = (result.totalCount as number) ?? (result.total as number) ?? list.length

    // 前端关键字过滤（后端未提供 key 参数）
    const keyword = searchParams.keyword.trim()
    const filtered = keyword ? list.filter(item => item.typeName?.includes(keyword)) : list

    tableData.value = filtered
    pagination.total = total
  } catch (error) {
    console.error('加载故障类型失败:', error)
    ElMessage.error('加载列表失败')
  } finally {
    loading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.page-container {
  padding: 20px;
}

.page-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .card-title {
    font-size: 18px;
    font-weight: 600;
  }
}

.search-container {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 6px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>