<template>
  <div class="supplier-selector">
    <!-- 供应商ID输入框 -->
    <el-input
      :model-value="supplierId"
      placeholder="请选择供应商"
      readonly
      @click="handleOpenDialog"
    >
      <template #suffix>
        <el-icon class="cursor-pointer">
          <Search />
        </el-icon>
      </template>
    </el-input>

    <!-- 供应商选择弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="选择供应商"
      width="1200px"
      :before-close="handleClose"
      destroy-on-close
    >
      <div class="supplier-dialog-content">
        <!-- 左侧供应商分组面板 -->
        <div class="left-panel">
          <el-card class="group-panel">
            <template #header>
              <div class="panel-header">
                <span>供应商分组</span>
              </div>
            </template>
            <div class="group-list">
              <div
                v-for="group in groupItems"
                :key="group.id"
                class="group-item"
                :class="{ active: selectedGroupId === group.id }"
                @click="selectGroup(group.id)"
              >
                <span>{{ group.name }}</span>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 右侧供应商列表面板 -->
        <div class="right-panel">
          <el-card class="supplier-panel">
            <template #header>
              <div class="panel-header">
                <span>供应商列表</span>
                <div class="header-actions">
                  <el-input
                    v-model="searchKeyword"
                    placeholder="搜索供应商"
                    style="width: 200px;"
                    :prefix-icon="Search"
                    clearable
                  />
                </div>
              </div>
            </template>

            <el-table
              :data="supplierList.slice()"
              style="width: 100%"
              stripe
              border
              v-loading="loading"
              @row-click="handleSelectSupplier"
            >
              <el-table-column prop="supplierName" label="供应商名称" width="150" />
              <el-table-column prop="supplierTypeName" label="供应商类型" width="120" />
              <el-table-column prop="contractUser" label="联系人" width="100" />
              <el-table-column prop="contractTel" label="联系电话" width="130" />
              <el-table-column prop="contractEamil" label="联系邮箱" width="180" />
              <el-table-column prop="address" label="地址" show-overflow-tooltip />
              <el-table-column label="操作" width="80" fixed="right">
                <template #default="{ row }">
                  <el-button
                    type="primary"
                    size="small"
                    @click.stop="handleSelectSupplier(row)"
                  >
                    选择
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="pagination.page"
                v-model:page-size="pagination.limit"
                :page-sizes="[10, 20, 50, 100]"
                :total="pagination.total"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
              />
            </div>
          </el-card>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">
            取消
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import type { SupplierInfoData } from "@/http/api/supplier"
import { Search } from "@element-plus/icons-vue"
import { debounce } from "lodash-es"
import { useSupplierGroup } from "@/pages/supplier-management/supplier/composables/useSupplierGroup"
import { useSupplierInfo } from "@/pages/supplier-management/supplier/composables/useSupplierInfo"

// Props & Emits
interface Props {
  supplierId?: string
  supplierName?: string
  supplierTel?: string
}

interface Emits {
  (e: "select", supplier: SupplierInfoData): void
}

const _props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 弹窗状态
const dialogVisible = ref(false)

// 使用供应商分组管理组合式函数
const {
  groupItems,
  loading: groupLoading,
  fetchGroupList
} = useSupplierGroup()

// 使用供应商信息管理组合式函数
const {
  supplierList,
  loading: supplierLoading,
  pagination,
  fetchSupplierList,
  handlePageChange,
  handleSizeChange: _handleSupplierSizeChange
} = useSupplierInfo()

// 加载状态
const loading = computed(() => groupLoading.value || supplierLoading.value)

// 分组相关数据
const selectedGroupId = ref("")

// 搜索关键词
const searchKeyword = ref("")

// 防抖搜索
const debouncedSearch = debounce((keyword: string) => {
  if (selectedGroupId.value) {
    fetchSupplierList(selectedGroupId.value, keyword)
  }
}, 300)

// 监听搜索关键词变化
watch(searchKeyword, (newKeyword) => {
  debouncedSearch(newKeyword)
})

// 方法
function handleOpenDialog() {
  dialogVisible.value = true
  // 打开弹窗时初始化数据
  initializeData()
}

function handleClose() {
  dialogVisible.value = false
  // 重置搜索关键词
  searchKeyword.value = ""
}

async function initializeData() {
  // 加载分组数据
  await fetchGroupList()
  // 自动选中第一个分组
  if (groupItems.value.length > 0) {
    selectedGroupId.value = groupItems.value[0].id
    // 加载第一个分组的供应商数据
    await fetchSupplierList(selectedGroupId.value, searchKeyword.value)
  }
}

function selectGroup(groupId: string) {
  selectedGroupId.value = groupId
  // 切换分组时重新加载供应商列表
  fetchSupplierList(groupId, searchKeyword.value)
}

function handleSelectSupplier(supplier: SupplierInfoData) {
  emit("select", supplier)
  handleClose()
}

function handleSizeChange(size: number) {
  _handleSupplierSizeChange(size)
}

function handleCurrentChange(page: number) {
  handlePageChange(page)
}
</script>

<style scoped lang="scss">
.supplier-selector {
  .cursor-pointer {
    cursor: pointer;
  }
}

.supplier-dialog-content {
  display: flex;
  gap: 20px;
  height: 600px;

  .left-panel {
    width: 300px;
    flex-shrink: 0;

    .group-panel {
      height: 100%;

      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 600;
      }

      .group-list {
        max-height: 500px;
        overflow-y: auto;

        .group-item {
          padding: 12px 16px;
          margin-bottom: 8px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 1px solid transparent;

          &:hover {
            background-color: var(--el-color-primary-light-9);
            border-color: var(--el-color-primary-light-7);
          }

          &.active {
            background-color: var(--el-color-primary-light-8);
            border-color: var(--el-color-primary);
            color: var(--el-color-primary);
            font-weight: 600;
          }

          span {
            display: block;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
    }
  }

  .right-panel {
    flex: 1;
    display: flex;
    flex-direction: column;

    .supplier-panel {
      height: 100%;
      display: flex;
      flex-direction: column;

      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-weight: 600;

        .header-actions {
          display: flex;
          gap: 10px;
        }
      }

      :deep(.el-card__body) {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 20px;
      }

      .el-table {
        flex: 1;

        :deep(.el-table__row) {
          cursor: pointer;

          &:hover {
            background-color: var(--el-color-primary-light-9);
          }
        }
      }

      .pagination-container {
        margin-top: 20px;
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