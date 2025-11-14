<script setup lang="ts">
import type { EquipmentManufacturerData, EquipmentManufacturerFormData, SupplierGroupData, SupplierGroupFormData } from "@/http/api/supplier"

import { CirclePlus, Delete, Download, Edit, Plus, Search, Upload } from "@element-plus/icons-vue"
import { debounce } from "lodash-es"

import { useEquipmentManufacturerGroup } from "./composables/useEquipmentManufacturerGroup"
import { useEquipmentManufacturerInfo } from "./composables/useEquipmentManufacturerInfo"

// 定义类型
interface GroupItem {
  id: string
  name: string
}

// 地区数据类型
interface AreaItem {
  name: string
  code: string
}

interface CityItem extends AreaItem {
  area: AreaItem[]
}

interface ProvinceItem extends AreaItem {
  city: CityItem[]
}

// 级联选择器数据类型
interface CascaderOption {
  value: string
  label: string
  children?: CascaderOption[]
}

// 使用设备厂商分组管理组合式函数
const {
  groupItems,
  loading: _groupLoading,
  fetchGroupList,
  addGroup,
  editGroup,
  removeGroup
} = useEquipmentManufacturerGroup()

// 使用设备厂商信息管理组合式函数
const {
  manufacturerList: _manufacturerList,
  loading: _manufacturerLoading,
  pagination,
  fetchManufacturerList,
  addManufacturer,
  updateManufacturer,
  removeManufacturer,
  handlePageChange: _handleManufacturerPageChange,
  handleSizeChange: _handleManufacturerSizeChange
} = useEquipmentManufacturerInfo()

// 创建可变的设备厂商列表
const manufacturerList = computed(() => [..._manufacturerList.value])

// 分组相关数据 - 使用API数据
const selectedGroupId = ref("")

// 地区数据
const areaData = ref<ProvinceItem[]>([])
const cascaderOptions = ref<CascaderOption[]>([])

// 搜索和分页
const searchKeyword = ref("")
const currentPage = ref(1)
const pageSize = ref(10)

// 防抖搜索
const debouncedSearch = debounce((keyword: string) => {
  // 重置到第一页
  currentPage.value = 1
  // 执行搜索
  fetchManufacturerList(selectedGroupId.value, keyword)
}, 300)

// 监听搜索关键词变化
watch(searchKeyword, (newKeyword) => {
  debouncedSearch(newKeyword)
})

// 总数 - 使用API返回的分页信息
const total = computed(() => pagination.total)

// 分组对话框
const groupDialogVisible = ref(false)
const isEditGroup = ref(false)
const groupForm = reactive({
  name: ""
})
const groupFormRef = ref()
const groupRules = {
  name: [
    { required: true, message: "请输入分组名称", trigger: "blur" }
  ]
}

// 设备厂商对话框
const manufacturerDialogVisible = ref(false)
const isEditManufacturer = ref(false)
const manufacturerForm = reactive({
  name: "",
  contact: "",
  phone: "",
  email: "",
  position: "",
  address: "",
  region: [] as string[], // 改为数组存储省市区代码
  remark: "",
  groupId: "2"
})
const manufacturerFormRef = ref()
const manufacturerRules = {
  name: [
    { required: true, message: "请输入厂商名称", trigger: "blur" }
  ],
  contact: [
    { required: true, message: "请输入联系人", trigger: "blur" }
  ],
  phone: [
    { required: true, message: "请输入联系电话", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号码", trigger: "blur" }
  ],
  email: [
    { required: true, message: "请输入联系人邮箱", trigger: "blur" },
    { type: "email" as const, message: "请输入正确的邮箱格式", trigger: "blur" }
  ],
  position: [
    { required: true, message: "请输入联系人职位", trigger: "blur" }
  ],
  address: [
    { required: true, message: "请输入详细地址", trigger: "blur" }
  ],
  region: [
    { required: true, message: "请选择省市区", trigger: "change" },
    {
      validator: (rule: any, value: string[], callback: any) => {
        if (!value || value.length !== 3) {
          callback(new Error("请选择完整的省市区"))
        } else {
          callback()
        }
      },
      trigger: "change"
    }
  ],
  groupId: [
    { required: true, message: "请选择所属分组", trigger: "change" }
  ]
}

// 右键菜单
const contextMenuVisible = ref(false)
const contextMenuPosition = reactive({ x: 0, y: 0 })
const currentGroup = ref<GroupItem | null>(null)
const currentManufacturer = ref<EquipmentManufacturerData | null>(null)

// 删除确认对话框
const deleteDialogVisible = ref(false)
const deleteType = ref<"group" | "manufacturer">("group")
const deleteTarget = ref<GroupItem | EquipmentManufacturerData | null>(null)

// 计算属性
const contextMenuStyle = computed(() => ({
  left: `${contextMenuPosition.x}px`,
  top: `${contextMenuPosition.y}px`
}))

// 加载地区数据
async function loadAreaData() {
  try {
    const response = await fetch("/area.json")
    const data = await response.json()

    // 验证数据格式
    if (!Array.isArray(data)) {
      throw new TypeError("地区数据格式错误：不是数组")
    }

    // 验证每个省份的数据结构
    for (const province of data) {
      if (!province.city || !Array.isArray(province.city)) {
        console.warn(`省份 ${province.name} 的city字段不是数组，已修正为空数组`)
        province.city = []
      }

      // 验证每个城市的数据结构
      for (const city of province.city) {
        if (!city.area || !Array.isArray(city.area)) {
          console.warn(`城市 ${city.name} 的area字段不是数组，已修正为空数组`)
          city.area = []
        }
      }
    }

    areaData.value = data

    // 转换为级联选择器格式
    cascaderOptions.value = data.map((province: ProvinceItem) => ({
      value: province.code,
      label: province.name,
      children: Array.isArray(province.city)
        ? province.city.map((city: CityItem) => ({
            value: city.code,
            label: city.name,
            children: Array.isArray(city.area)
              ? city.area.map((area: AreaItem) => ({
                  value: area.code,
                  label: area.name
                }))
              : []
          }))
        : []
    }))
  } catch (error) {
    console.error("加载地区数据失败:", error)
    ElMessage.error("加载地区数据失败")
    // 设置默认空数据
    areaData.value = []
    cascaderOptions.value = []
  }
}

// 根据code值解析地区层级关系
function parseAreaCodeToHierarchy(areaCode: string): string[] {
  if (!areaCode) return []

  // 确保areaData已加载
  if (!areaData.value || areaData.value.length === 0) {
    console.warn("地区数据未加载")
    return []
  }

  // 遍历所有省份
  for (const province of areaData.value) {
    // 检查province.city是否存在且为数组
    if (!province.city || !Array.isArray(province.city)) {
      console.warn(`省份 ${province.name} 的city字段不是数组:`, province.city)
      continue
    }

    // 遍历所有城市
    for (const city of province.city) {
      // 检查city.area是否存在且为数组
      if (!city.area || !Array.isArray(city.area)) {
        console.warn(`城市 ${city.name} 的area字段不是数组:`, city.area)
        continue
      }

      // 遍历所有区县
      for (const area of city.area) {
        if (area.code === areaCode) {
          // 找到匹配的区县，返回完整的层级代码
          return [province.code, city.code, area.code]
        }
      }
      // 检查是否匹配城市代码
      if (city.code === areaCode) {
        return [province.code, city.code]
      }
    }
    // 检查是否匹配省份代码
    if (province.code === areaCode) {
      return [province.code]
    }
  }

  return []
}

// 方法
function selectGroup(groupId: string) {
  selectedGroupId.value = groupId
  // 切换分组时重新加载设备厂商列表
  fetchManufacturerList(groupId, searchKeyword.value)
}

function handleAddGroup() {
  isEditGroup.value = false
  groupForm.name = ""
  groupDialogVisible.value = true
}

function handleEditGroup() {
  if (currentGroup.value) {
    isEditGroup.value = true
    groupForm.name = currentGroup.value.name
    groupDialogVisible.value = true
    contextMenuVisible.value = false
  }
}

async function handleDeleteGroup() {
  if (currentGroup.value) {
    deleteType.value = "group"
    deleteTarget.value = currentGroup.value
    deleteDialogVisible.value = true
    contextMenuVisible.value = false
  }
}

async function handleSaveGroup() {
  try {
    await groupFormRef.value.validate()

    const formData: SupplierGroupFormData = {
      typeName: groupForm.name,
      functionType: 2 // 设备厂商使用functionType为2
    }

    if (isEditGroup.value && currentGroup.value) {
      // 编辑分组 - 添加id字段
      const updateData = {
        ...formData,
        id: currentGroup.value.id
      }
      const success = await editGroup(updateData)
      if (success) {
        groupDialogVisible.value = false
      }
    } else {
      // 新增分组
      const success = await addGroup(formData)
      if (success) {
        groupDialogVisible.value = false
        // 新增分组成功后，如果当前没有选中的分组，自动选中第一个
        if (!selectedGroupId.value && groupItems.value.length > 0) {
          selectedGroupId.value = groupItems.value[0].id
          fetchManufacturerList(selectedGroupId.value, searchKeyword.value)
        }
      }
    }
  } catch {
    // 表单验证失败
  }
}

function handleAddManufacturer() {
  isEditManufacturer.value = false
  Object.assign(manufacturerForm, {
    name: "",
    contact: "",
    phone: "",
    email: "",
    position: "",
    address: "",
    region: [],
    remark: "",
    groupId: selectedGroupId.value || "2"
  })
  manufacturerDialogVisible.value = true
}

function handleEditManufacturer(manufacturer: EquipmentManufacturerData) {
  isEditManufacturer.value = true
  currentManufacturer.value = manufacturer

  // 根据存储的area code值解析地区层级关系
  const regionCodes = parseAreaCodeToHierarchy(manufacturer.area)

  Object.assign(manufacturerForm, {
    name: manufacturer.equipmentManufacturerName,
    contact: manufacturer.contractUserName,
    phone: manufacturer.contractTel,
    email: manufacturer.contractEamil,
    position: manufacturer.contractUserPost,
    address: manufacturer.address,
    region: regionCodes, // 使用解析出的地区代码层级
    remark: manufacturer.remarks,
    groupId: manufacturer.functionTypeId
  })

  manufacturerDialogVisible.value = true
}

async function handleDeleteManufacturer(manufacturer: EquipmentManufacturerData) {
  deleteType.value = "manufacturer"
  deleteTarget.value = manufacturer
  deleteDialogVisible.value = true
}

// 确认删除
async function confirmDelete() {
  if (!deleteTarget.value) return

  if (deleteType.value === "group") {
    const group = deleteTarget.value as GroupItem
    // 调用删除分组API
    const success = await removeGroup([group.id])
    if (success) {
      // 如果删除的是当前选中的分组，切换到第一个分组
      if (selectedGroupId.value === group.id) {
        if (groupItems.value.length > 0) {
          selectedGroupId.value = groupItems.value[0].id
          fetchManufacturerList(selectedGroupId.value, searchKeyword.value)
        } else {
          selectedGroupId.value = ""
        }
      }
    }
  } else {
    const manufacturer = deleteTarget.value as EquipmentManufacturerData
    // 调用删除设备厂商API
    const success = await removeManufacturer([manufacturer.id])
    if (success) {
      ElMessage.success("删除成功")
      // 重新加载设备厂商列表
      await fetchManufacturerList(selectedGroupId.value, searchKeyword.value)
    }
  }

  deleteDialogVisible.value = false
  deleteTarget.value = null
}

// 取消删除
function cancelDelete() {
  deleteDialogVisible.value = false
  deleteTarget.value = null
}

async function handleSaveManufacturer() {
  try {
    await manufacturerFormRef.value.validate()

    if (isEditManufacturer.value && currentManufacturer.value) {
      // 编辑设备厂商 - 使用更新接口
      // 获取最后一个区县的code作为area字段
      const areaCode = manufacturerForm.region.length > 0 ? manufacturerForm.region[manufacturerForm.region.length - 1] : ""

      const manufacturerData: EquipmentManufacturerFormData = {
        id: currentManufacturer.value.id,
        equipmentManufacturerName: manufacturerForm.name,
        functionTypeId: manufacturerForm.groupId,
        equipmentManufacturerGroup: groupItems.value.find(g => g.id === manufacturerForm.groupId)?.name || "",
        contractUser: manufacturerForm.contact,
        contractUserName: manufacturerForm.contact,
        contractTel: manufacturerForm.phone,
        contractEamil: manufacturerForm.email,
        contractUserPost: manufacturerForm.position,
        area: areaCode, // 只保存code值
        address: manufacturerForm.address,
        remarks: manufacturerForm.remark
      }

      const success = await updateManufacturer(manufacturerData)
      if (success) {
        ElMessage.success("更新成功")
        // 重新加载设备厂商列表
        await fetchManufacturerList(selectedGroupId.value, searchKeyword.value)
      }
    } else {
      // 新增设备厂商
      // 获取最后一个区县的code作为area字段
      const areaCode = manufacturerForm.region.length > 0 ? manufacturerForm.region[manufacturerForm.region.length - 1] : ""

      const manufacturerData: EquipmentManufacturerFormData = {
        equipmentManufacturerName: manufacturerForm.name,
        functionTypeId: manufacturerForm.groupId,
        equipmentManufacturerGroup: groupItems.value.find(g => g.id === manufacturerForm.groupId)?.name || "",
        contractUser: manufacturerForm.contact,
        contractUserName: manufacturerForm.contact,
        contractTel: manufacturerForm.phone,
        contractEamil: manufacturerForm.email,
        contractUserPost: manufacturerForm.position,
        area: areaCode, // 只保存code值
        address: manufacturerForm.address,
        remarks: manufacturerForm.remark
      }

      const success = await addManufacturer(manufacturerData)
      if (success) {
        ElMessage.success("新增成功")
        // 重新加载设备厂商列表
        await fetchManufacturerList(selectedGroupId.value, searchKeyword.value)
      }
    }

    manufacturerDialogVisible.value = false
  } catch {
    // 表单验证失败
  }
}

function showContextMenu(event: MouseEvent, group: GroupItem) {
  currentGroup.value = group
  contextMenuPosition.x = event.clientX
  contextMenuPosition.y = event.clientY
  contextMenuVisible.value = true
}

function hideContextMenu() {
  contextMenuVisible.value = false
}

function handleSizeChange(size: number) {
  _handleManufacturerSizeChange(size)
}

function handleCurrentChange(page: number) {
  _handleManufacturerPageChange(page)
}

// 生命周期
onMounted(async () => {
  document.addEventListener("click", hideContextMenu)
  loadAreaData()
  // 初始化时加载分组数据
  await fetchGroupList()
  // 分组数据加载完成后，自动选中第一个分组
  if (groupItems.value.length > 0) {
    selectedGroupId.value = groupItems.value[0].id
    // 加载第一个分组的设备厂商数据
    fetchManufacturerList(selectedGroupId.value, searchKeyword.value)
  }
})

onUnmounted(() => {
  document.removeEventListener("click", hideContextMenu)
})
</script>

<template>
  <div class="equipment-manufacturer-container">
    <div class="layout-container">
      <!-- 左侧设备厂商分组管理面板 -->
      <div class="left-panel">
        <el-card class="group-panel">
          <template #header>
            <div class="panel-header">
              <span>设备厂商分组</span>
              <el-button
                type="primary"
                size="small"
                :icon="Plus"
                @click="handleAddGroup"
              >
                新增分组
              </el-button>
            </div>
          </template>
          <div class="group-list">
            <div
              v-for="group in groupItems"
              :key="group.id"
              class="group-item"
              :class="{ active: selectedGroupId === group.id }"
              @click="selectGroup(group.id)"
              @contextmenu.prevent="showContextMenu($event, group)"
            >
              <span>{{ group.name }}</span>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧设备厂商详情展示区 -->
      <div class="right-panel">
        <el-card class="manufacturer-panel">
          <template #header>
            <div class="panel-header">
              <span>设备厂商列表</span>
              <div class="header-actions">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索厂商/联系人/设备"
                  style="width: 200px; margin-right: 10px;"
                  :prefix-icon="Search"
                  clearable
                />
                <el-button type="primary" :icon="Plus" @click="handleAddManufacturer">
                  新增
                </el-button>
                <el-button :icon="Download">
                  导入
                </el-button>
                <el-button :icon="Upload">
                  导出
                </el-button>
              </div>
            </div>
          </template>

          <el-table
            :data="manufacturerList"
            style="width: 100%"
            stripe
            border
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="equipmentManufacturerName" label="设备厂商名称" width="120" />
            <el-table-column prop="equipmentManufacturerGroup" label="设备厂商分组" width="150" />
            <el-table-column prop="contractUserName" label="联系人" width="100" />
            <el-table-column prop="contractTel" label="联系电话" width="130" />
            <el-table-column prop="contractEamil" label="联系人邮箱" width="150" />
            <el-table-column prop="contractUserPost" label="联系人职位" width="120" />
            <el-table-column label="联系人地址" width="200">
              <template #default="{ row }">
                {{ row.address }}
              </template>
            </el-table-column>
            <el-table-column prop="remarks" label="备注" />
            <el-table-column prop="crtName" label="创建人" width="80" />
            <el-table-column prop="crtTime" label="创建时间" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="handleEditManufacturer(row)">
                  编辑
                </el-button>
                <el-button type="danger" link size="small" @click="handleDeleteManufacturer(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50, 100]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </div>
    </div>

    <!-- 新增/编辑分组对话框 -->
    <el-dialog
      v-model="groupDialogVisible"
      :title="isEditGroup ? '编辑分组' : '新增分组'"
      width="400px"
    >
      <el-form :model="groupForm" :rules="groupRules" ref="groupFormRef" label-width="80px">
        <el-form-item label="分组名称" prop="name">
          <el-input v-model="groupForm.name" placeholder="请输入分组名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="groupDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveGroup">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增/编辑设备厂商对话框 -->
    <el-dialog
      v-model="manufacturerDialogVisible"
      :title="isEditManufacturer ? '编辑设备厂商' : '新增设备厂商'"
      width="600px"
    >
      <el-form :model="manufacturerForm" :rules="manufacturerRules" ref="manufacturerFormRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="厂商名称" prop="name">
              <el-input v-model="manufacturerForm.name" placeholder="请输入厂商名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备厂商组" prop="groupId">
              <el-select v-model="manufacturerForm.groupId" placeholder="请选择设备厂商分组" style="width: 100%">
                <el-option
                  v-for="group in groupItems"
                  :key="group.id"
                  :label="group.name"
                  :value="group.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="manufacturerForm.contact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="manufacturerForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="manufacturerForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人职位" prop="position">
              <el-input v-model="manufacturerForm.position" placeholder="请输入联系人职位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="省市区" prop="region">
              <el-cascader
                v-model="manufacturerForm.region"
                :options="cascaderOptions"
                placeholder="请选择省市区"
                style="width: 100%"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="详细地址" prop="address">
              <el-input v-model="manufacturerForm.address" placeholder="请输入详细地址" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="manufacturerForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="manufacturerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveManufacturer">确认</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 右键菜单 -->
    <div
      v-if="contextMenuVisible"
      class="context-menu"
      :style="contextMenuStyle"
    >
      <div class="menu-item" @click="handleEditGroup">
        <el-icon><Edit /></el-icon>
        <span>编辑</span>
      </div>
      <div class="menu-item" @click="handleDeleteGroup">
        <el-icon><Delete /></el-icon>
        <span>删除</span>
      </div>
    </div>

    <!-- 删除确认对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="删除确认"
      width="400px"
      :close-on-click-modal="false"
    >
      <div class="delete-content">
        <el-icon class="warning-icon">
          <CirclePlus />
        </el-icon>
        <span>确定要删除该{{ deleteType === 'group' ? '分组' : '设备厂商' }}吗？</span>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelDelete">取消</el-button>
          <el-button type="danger" @click="confirmDelete">确认删除</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.equipment-manufacturer-container {
  height: 100%;
  padding: 20px;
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
.manufacturer-panel {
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

.manufacturer-panel {
  height: 100%;

  .header-actions {
    display: flex;
    align-items: center;
  }
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.context-menu {
  position: fixed;
  background: white;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  box-shadow: var(--el-box-shadow);
  z-index: 9999;
  min-width: 120px;

  .menu-item {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--el-color-primary-light-9);
    }

    &:first-child {
      border-radius: 6px 6px 0 0;
    }

    &:last-child {
      border-radius: 0 0 6px 6px;
    }
  }
}

.delete-content {
  display: flex;
  align-items: center;
  gap: 12px;

  .warning-icon {
    color: var(--el-color-warning);
    font-size: 20px;
  }
}
</style>
