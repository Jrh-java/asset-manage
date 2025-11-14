<script setup lang="ts">
import type {
  CreateDeviceBrandParams,
  DeviceBrandData,
  DeviceBrandPageParams,
  UpdateDeviceBrandParams
} from "@/http/api/device"
import type { SupplierGroupData, SupplierGroupFormData } from "@/http/api/supplier"
import { Plus } from "@element-plus/icons-vue"
import {
  createDeviceBrand,
  deleteDeviceBrand,
  getDeviceBrandDetail,
  getDeviceBrandPage,
  updateDeviceBrand
} from "@/http/api/device"
import {
  createSupplierGroup,
  deleteSupplierGroup,
  getSupplierGroupList,
  updateSupplierGroup
} from "@/http/api/supplier"

interface Category {
  id: string
  name: string
}

// 左侧类型列表
const categories = ref<Category[]>([])

// 当前选中类型
const activeCategoryId = ref<string>("")
const activeCategoryName = computed(() => categories.value.find(c => c.id === activeCategoryId.value)?.name ?? "未选择")

// 加载设备类型列表
async function loadCategories() {
  try {
    const response = await getSupplierGroupList({
      pageNo: 1,
      pageSize: 1000,
      functionType: 3 // 设备类型分组使用 functionType = 3
    })

    if (response.code === 200 && response.result?.list) {
      categories.value = response.result.list.map((item: SupplierGroupData) => ({
        id: item.id,
        name: item.typeName
      }))

      // 设置默认选中第一个分类
      if (categories.value.length > 0 && !activeCategoryId.value) {
        activeCategoryId.value = categories.value[0].id
      }
    }
  } catch (error) {
    console.error("加载设备类型失败:", error)
    ElMessage.error("加载设备类型失败")
  }
}

function handleCategoryClick(item: Category) {
  activeCategoryId.value = item.id
}

// 右键菜单
const contextMenu = reactive<{ visible: boolean, x: number, y: number, target: Category | null }>({
  visible: false,
  x: 0,
  y: 0,
  target: null
})

function handleCategoryContextMenu(item: Category, e: MouseEvent) {
  contextMenu.visible = true
  contextMenu.x = e.clientX
  contextMenu.y = e.clientY
  contextMenu.target = item
}

function hideContextMenu() {
  contextMenu.visible = false
  contextMenu.target = null
}

onMounted(() => {
  document.addEventListener("click", hideContextMenu)
  loadCategories()
})
onBeforeUnmount(() => {
  document.removeEventListener("click", hideContextMenu)
})

// 新增类型
const addCategoryDialog = reactive<{ visible: boolean, form: { name: string }, loading: boolean }>({
  visible: false,
  form: { name: "" },
  loading: false
})

function handleAddCategory() {
  addCategoryDialog.form.name = ""
  addCategoryDialog.visible = true
}

async function handleAddCategoryConfirm() {
  const name = addCategoryDialog.form.name.trim()
  if (!name) {
    ElMessage.warning("请输入类型名称")
    return
  }

  addCategoryDialog.loading = true
  try {
    const formData: SupplierGroupFormData = {
      typeName: name,
      functionType: 3 // 设备类型分组使用 functionType = 3
    }

    const response = await createSupplierGroup(formData)
    if (response.code === 200) {
      ElMessage.success("新增分组成功")
      addCategoryDialog.visible = false
      await loadCategories()
    } else {
      ElMessage.error(response.message || "新增分组失败")
    }
  } catch (error) {
    console.error("新增分组失败:", error)
    ElMessage.error("新增分组失败")
  } finally {
    addCategoryDialog.loading = false
  }
}

// 编辑类型
const editCategoryDialog = reactive<{ visible: boolean, form: { id: string, name: string }, loading: boolean }>({
  visible: false,
  form: { id: "", name: "" },
  loading: false
})

function handleEditCategory(item: Category | null) {
  if (!item) return
  editCategoryDialog.form.id = item.id
  editCategoryDialog.form.name = item.name
  editCategoryDialog.visible = true
  hideContextMenu()
}

async function handleEditCategoryConfirm() {
  const name = editCategoryDialog.form.name.trim()
  if (!name) {
    ElMessage.warning("请输入类型名称")
    return
  }

  editCategoryDialog.loading = true
  try {
    const formData: SupplierGroupFormData = {
      id: editCategoryDialog.form.id,
      typeName: name,
      functionType: 3 // 设备类型分组使用 functionType = 3
    }

    const response = await updateSupplierGroup(formData)
    if (response.code === 200) {
      ElMessage.success("编辑分组成功")
      editCategoryDialog.visible = false
      await loadCategories()
    } else {
      ElMessage.error(response.message || "编辑分组失败")
    }
  } catch (error) {
    console.error("编辑分组失败:", error)
    ElMessage.error("编辑分组失败")
  } finally {
    editCategoryDialog.loading = false
  }
}

// 删除类型
async function handleDeleteCategory(item: Category | null) {
  if (!item) return
  hideContextMenu()

  try {
    await ElMessageBox.confirm(
      `确定要删除分组"${item.name}"吗？`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteSupplierGroup([item.id])
    if (response.code === 200) {
      ElMessage.success("删除分组成功")
      await loadCategories()

      // 如果删除的是当前选中的分组，重置选中状态
      if (activeCategoryId.value === item.id) {
        activeCategoryId.value = categories.value.length > 0 ? categories.value[0].id : ""
      }
    } else {
      ElMessage.error(response.message || "删除分组失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除分组失败:", error)
      ElMessage.error("删除分组失败")
    }
  }
}

// 右侧品牌列表
const brand = reactive({
  loading: false,
  data: [] as DeviceBrandData[],
  searchForm: {
    key: ""
  },
  pagination: {
    pageNo: 1,
    pageSize: 10,
    total: 0
  }
})

async function loadBrandData() {
  if (!activeCategoryId.value) return

  brand.loading = true
  try {
    const params: DeviceBrandPageParams = {
      pageNo: brand.pagination.pageNo,
      pageSize: brand.pagination.pageSize,
      functionTypeId: activeCategoryId.value,
      key: brand.searchForm.key || undefined
    }
    const response = await getDeviceBrandPage(params)
    if (response.code === 200 && response.result) {
      brand.data = response.result.list
      brand.pagination.total = response.result.totalCount
    } else {
      brand.data = []
      brand.pagination.total = 0
    }
  } catch (error) {
    console.error("加载品牌数据失败:", error)
    ElMessage.error("加载品牌数据失败")
  } finally {
    brand.loading = false
  }
}

watch(activeCategoryId, () => {
  brand.pagination.pageNo = 1
  brand.searchForm.key = ""
  loadBrandData()
}, { immediate: true })

function handleBrandSearch() {
  brand.pagination.pageNo = 1
  loadBrandData()
}

function handleBrandReset() {
  brand.searchForm.key = ""
  handleBrandSearch()
}

function handleBrandSizeChange(size: number) {
  brand.pagination.pageSize = size
  loadBrandData()
}

function handleBrandCurrentChange(page: number) {
  brand.pagination.pageNo = page
  loadBrandData()
}

// 新增品牌
const addBrandDialog = reactive({
  visible: false,
  loading: false,
  form: {
    brandName: "",
    deviceModel: "",
    remark: ""
  }
})

function handleAddBrand() {
  addBrandDialog.form.brandName = ""
  addBrandDialog.form.deviceModel = ""
  addBrandDialog.form.remark = ""
  addBrandDialog.visible = true
}

async function handleAddBrandConfirm() {
  if (!addBrandDialog.form.brandName) {
    ElMessage.warning("请输入品牌名称")
    return
  }
  if (!addBrandDialog.form.deviceModel) {
    ElMessage.warning("请输入设备型号")
    return
  }

  addBrandDialog.loading = true
  try {
    const params: CreateDeviceBrandParams = {
      deviceTypeId: activeCategoryId.value,
      deviceTypeName: activeCategoryName.value,
      brandName: addBrandDialog.form.brandName,
      deviceModel: addBrandDialog.form.deviceModel,
      remark: addBrandDialog.form.remark
    }
    const response = await createDeviceBrand(params)
    if (response.code === 200) {
      ElMessage.success("新增成功")
      addBrandDialog.visible = false
      await loadBrandData()
    } else {
      ElMessage.error(response.message || "新增失败")
    }
  } catch (error) {
    console.error("新增品牌失败:", error)
    ElMessage.error("新增失败")
  } finally {
    addBrandDialog.loading = false
  }
}

// 编辑品牌
const editBrandDialog = reactive({
  visible: false,
  loading: false,
  form: {
    id: "",
    brandName: "",
    deviceModel: "",
    remark: ""
  }
})

async function handleEditBrand(row: DeviceBrandData) {
  try {
    const response = await getDeviceBrandDetail(row.id)
    if (response.code === 200 && response.result) {
      const { id, brandName, deviceModel, remark } = response.result
      editBrandDialog.form.id = id
      editBrandDialog.form.brandName = brandName
      editBrandDialog.form.deviceModel = deviceModel
      editBrandDialog.form.remark = remark
      editBrandDialog.visible = true
    } else {
      ElMessage.error(response.message || "获取详情失败")
    }
  } catch (error) {
    console.error("获取品牌详情失败:", error)
    ElMessage.error("获取详情失败")
  }
}

async function handleEditBrandConfirm() {
  if (!editBrandDialog.form.brandName) {
    ElMessage.warning("请输入品牌名称")
    return
  }
  if (!editBrandDialog.form.deviceModel) {
    ElMessage.warning("请输入设备型号")
    return
  }

  editBrandDialog.loading = true
  try {
    const params: UpdateDeviceBrandParams = {
      id: editBrandDialog.form.id,
      deviceTypeId: activeCategoryId.value,
      deviceTypeName: activeCategoryName.value,
      brandName: editBrandDialog.form.brandName,
      deviceModel: editBrandDialog.form.deviceModel,
      remark: editBrandDialog.form.remark
    }
    const response = await updateDeviceBrand(params)
    if (response.code === 200) {
      ElMessage.success("更新成功")
      editBrandDialog.visible = false
      await loadBrandData()
    } else {
      ElMessage.error(response.message || "更新失败")
    }
  } catch (error) {
    console.error("更新品牌失败:", error)
    ElMessage.error("更新失败")
  } finally {
    editBrandDialog.loading = false
  }
}

// 删除品牌
async function handleDeleteBrand(row: DeviceBrandData) {
  try {
    await ElMessageBox.confirm(
      `确定要删除品牌 "${row.brandName} - ${row.deviceModel}" 吗？`,
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }
    )

    const response = await deleteDeviceBrand([row.id])
    if (response.code === 200) {
      ElMessage.success("删除成功")
      await loadBrandData()
    } else {
      ElMessage.error(response.message || "删除失败")
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除品牌失败:", error)
      ElMessage.error("删除失败")
    }
  }
}
</script>

<template>
  <div class="page-container">
    <div class="layout-container">
      <!-- 左侧：设备类型列表 -->
      <div class="left-panel">
        <el-card class="group-panel">
          <template #header>
            <div class="panel-header">
              <span>设备类型</span>
              <el-button
                type="primary"
                size="small"
                :icon="Plus"
                @click="handleAddCategory"
              >
                新增分组
              </el-button>
            </div>
          </template>
          <div class="group-list">
            <div
              v-for="item in categories"
              :key="item.id"
              class="group-item"
              :class="{ active: item.id === activeCategoryId }"
              @click="handleCategoryClick(item)"
              @contextmenu.prevent="handleCategoryContextMenu(item, $event)"
            >
              <span>{{ item.name }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧：设备类型详情 -->
      <div class="right-panel">
        <el-card class="supplier-panel">
          <template #header>
            <div class="panel-header">
              <span>设备品牌型号</span>
              <div class="header-actions">
                <el-tag type="success" style="margin-right: 12px">
                  当前：{{ activeCategoryName }}
                </el-tag>
                <el-button type="primary" @click="handleAddBrand" :disabled="!activeCategoryId">
                  <el-icon><Plus /></el-icon>
                  新增品牌型号
                </el-button>
              </div>
            </div>
          </template>

          <div v-if="activeCategoryId" class="brand-content">
            <!-- 搜索 -->
            <div class="search-section">
              <el-form :model="brand.searchForm" inline>
                <el-form-item>
                  <el-input v-model="brand.searchForm.key" placeholder="请输入品牌或型号" clearable style="width: 240px" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="handleBrandSearch">
                    搜索
                  </el-button>
                  <el-button @click="handleBrandReset">
                    重置
                  </el-button>
                </el-form-item>
              </el-form>
            </div>

            <!-- 表格 -->
            <el-table :data="brand.data" v-loading="brand.loading" class="brand-table">
              <el-table-column prop="brandName" label="品牌名称" />
              <el-table-column prop="deviceModel" label="设备型号" />
              <el-table-column prop="remark" label="备注" show-overflow-tooltip />
              <el-table-column label="操作" width="140" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link @click="handleEditBrand(row)">
                    编辑
                  </el-button>
                  <el-button type="danger" link @click="handleDeleteBrand(row)">
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页 -->
            <div class="pagination-section">
              <el-pagination
                v-model:current-page="brand.pagination.pageNo"
                v-model:page-size="brand.pagination.pageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="brand.pagination.total"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleBrandSizeChange"
                @current-change="handleBrandCurrentChange"
              />
            </div>
          </div>

          <div v-else class="empty-content">
            <el-empty description="请先选择左侧的设备类型" />
          </div>
        </el-card>
      </div>
    </div>

    <!-- 右键菜单 -->
    <div
      v-if="contextMenu.visible"
      class="context-menu"
      :style="{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }"
    >
      <div class="menu-item" @click="handleEditCategory(contextMenu.target)">
        编辑
      </div>
      <div class="menu-item danger" @click="handleDeleteCategory(contextMenu.target)">
        删除
      </div>
    </div>

    <!-- 新增类型 -->
    <el-dialog v-model="addCategoryDialog.visible" title="新增设备类型" width="420px">
      <el-form :model="addCategoryDialog.form" label-width="90px">
        <el-form-item label="类型名称">
          <el-input v-model="addCategoryDialog.form.name" placeholder="请输入设备类型名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addCategoryDialog.visible = false">
          取消
        </el-button>
        <el-button type="primary" @click="handleAddCategoryConfirm">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 编辑类型 -->
    <el-dialog v-model="editCategoryDialog.visible" title="编辑设备类型" width="420px">
      <el-form :model="editCategoryDialog.form" label-width="90px">
        <el-form-item label="类型名称">
          <el-input v-model="editCategoryDialog.form.name" placeholder="请输入设备类型名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editCategoryDialog.visible = false">
          取消
        </el-button>
        <el-button type="primary" @click="handleEditCategoryConfirm">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 新增品牌 -->
    <el-dialog v-model="addBrandDialog.visible" title="新增品牌型号" width="480px">
      <el-form :model="addBrandDialog.form" label-width="90px">
        <el-form-item label="品牌名称">
          <el-input v-model="addBrandDialog.form.brandName" placeholder="请输入品牌名称" />
        </el-form-item>
        <el-form-item label="设备型号">
          <el-input v-model="addBrandDialog.form.deviceModel" placeholder="请输入设备型号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="addBrandDialog.form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addBrandDialog.visible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="addBrandDialog.loading" @click="handleAddBrandConfirm">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 编辑品牌 -->
    <el-dialog v-model="editBrandDialog.visible" title="编辑品牌型号" width="480px">
      <el-form :model="editBrandDialog.form" label-width="90px">
        <el-form-item label="品牌名称">
          <el-input v-model="editBrandDialog.form.brandName" placeholder="请输入品牌名称" />
        </el-form-item>
        <el-form-item label="设备型号">
          <el-input v-model="editBrandDialog.form.deviceModel" placeholder="请输入设备型号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="editBrandDialog.form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editBrandDialog.visible = false">
          取消
        </el-button>
        <el-button type="primary" :loading="editBrandDialog.loading" @click="handleEditBrandConfirm">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.page-container {
  padding: 20px;
  height: calc(100vh - 120px);
}

.layout-container {
  display: flex;
  gap: 20px;
  height: 100%;
}

.left-panel {
  width: 280px;
  flex-shrink: 0;
}

.right-panel {
  flex: 1;
  min-width: 0;
}

.group-panel,
.supplier-panel {
  height: 100%;

  :deep(.el-card__body) {
    height: calc(100% - 60px);
    overflow: hidden;
  }
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
}

.group-list {
  height: 100%;
  overflow-y: auto;
}

.group-item {
  padding: 12px 16px;
  cursor: pointer;
  border-radius: 4px;
  margin-bottom: 4px;
  transition: all 0.2s;

  &:hover {
    background-color: #f5f7fa;
  }

  &.active {
    background-color: #e6f7ff;
    color: #1890ff;
    border-left: 3px solid #1890ff;
  }
}

.supplier-panel {
  :deep(.el-card__body) {
    padding: 16px;
    display: flex;
    flex-direction: column;
  }
}

.brand-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.brand-table {
  flex: 1;
  overflow-y: auto;
}

.search-section {
  margin-bottom: 16px;
}

.pagination-section {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.empty-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.context-menu {
  position: fixed;
  background: white;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  z-index: 9999;
  min-width: 100px;

  .menu-item {
    padding: 8px 16px;
    cursor: pointer;
    font-size: 14px;
    color: #606266;

    &:hover {
      background-color: #f5f7fa;
    }

    &.danger {
      color: #f56c6c;

      &:hover {
        background-color: #fef0f0;
      }
    }
  }
}
</style>
