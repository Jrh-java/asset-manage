<script setup lang="ts">
import type { SupplierGroupData, SupplierGroupFormData, SupplierInfoData, SupplierInfoFormData } from "@/http/api/supplier"

import { CirclePlus, Delete, Download, Edit, Plus, Search, Upload } from "@element-plus/icons-vue"
import { debounce } from "lodash-es"

import { useSupplierGroup } from "./composables/useSupplierGroup"
import { useSupplierInfo } from "./composables/useSupplierInfo"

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

// 使用供应商分组管理组合式函数
const {
  groupItems,
  loading: _groupLoading,
  fetchGroupList,
  addGroup,
  editGroup,
  removeGroup
} = useSupplierGroup()

// 使用供应商信息管理组合式函数
const {
  supplierList,
  loading: _supplierLoading,
  pagination,
  fetchSupplierList,
  addSupplier,
  updateSupplier,
  removeSupplier,
  handlePageChange: _handleSupplierPageChange,
  handleSizeChange: _handleSupplierSizeChange
} = useSupplierInfo()

// 分组相关数据 - 使用API数据
const selectedGroupId = ref("")

// 地区数据
const areaData = ref<ProvinceItem[]>([])
const cascaderOptions = ref<CascaderOption[]>([])

// 搜索和分页
const searchKeyword = ref("")

// 防抖搜索
const debouncedSearch = debounce((keyword: string) => {
  // 执行搜索
  fetchSupplierList(selectedGroupId.value, keyword)
}, 300)

// 监听搜索关键词变化
watch(searchKeyword, (newKeyword) => {
  debouncedSearch(newKeyword)
})

// 当前页的供应商列表 - 直接使用API返回的数据
const _currentSuppliers = computed(() => supplierList.value)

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

// 供应商对话框
const supplierDialogVisible = ref(false)
const isEditSupplier = ref(false)
const supplierForm = reactive({
  name: "",
  category: "",
  contact: "",
  phone: "",
  email: "",
  position: "",
  address: "",
  region: [] as string[], // 改为数组存储省市区代码
  remark: "",
  groupId: "1"
})
const supplierFormRef = ref()
const supplierRules = {
  name: [
    { required: true, message: "请输入供应商名称", trigger: "blur" }
  ],
  category: [
    { required: true, message: "请选择供应商类型", trigger: "change" }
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
const currentSupplier = ref<SupplierInfoData | null>(null)

// 删除确认对话框
const deleteDialogVisible = ref(false)
const deleteType = ref<"group" | "supplier">("group")
const deleteTarget = ref<GroupItem | SupplierInfoData | null>(null)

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

// 根据名称获取地区名称（保留以备后用）
function _getRegionNames(names: string[]) {
  if (!names || names.length !== 3) return { province: "", city: "", area: "" }

  const [provinceName, cityName, areaName] = names
  const province = areaData.value.find(p => p.name === provinceName)
  if (!province) return { province: "", city: "", area: "" }

  const city = province.city.find(c => c.name === cityName)
  if (!city) return { province: province.name, city: "", area: "" }

  const area = city.area.find(a => a.name === areaName)
  return {
    province: province.name,
    city: city.name,
    area: area?.name || ""
  }
}

// 根据code获取地区名称（保留以备后用）
function _getRegionNamesByCodes(codes: string[]): { province: string; city: string; area: string } {
  if (!codes || codes.length === 0) return { province: "", city: "", area: "" }

  const [provinceCode, cityCode, areaCode] = codes
  
  // 查找省份
  const province = areaData.value.find(p => p.code === provinceCode)
  if (!province) return { province: "", city: "", area: "" }

  if (codes.length === 1) {
    return { province: province.name, city: "", area: "" }
  }

  // 查找城市
  const city = province.city.find(c => c.code === cityCode)
  if (!city) return { province: province.name, city: "", area: "" }

  if (codes.length === 2) {
    return { province: province.name, city: city.name, area: "" }
  }

  // 查找区县
  const area = city.area.find(a => a.code === areaCode)
  return {
    province: province.name,
    city: city.name,
    area: area?.name || ""
  }
}

// 根据地区名称获取代码（保留以备后用）
function _getRegionCodes(provinceName: string, cityName: string, areaName: string): string[] {
  const province = areaData.value.find(p => p.name === provinceName)
  if (!province) return []

  const city = province.city.find(c => c.name === cityName)
  if (!city) return [province.code]

  const area = city.area.find(a => a.name === areaName)
  if (!area) return [province.code, city.code]

  return [province.code, city.code, area.code]
}

// 根据地区字符串解析省市区信息（保留以备后用）
function _parseAreaString(areaString: string): { province: string; city: string; area: string } {
  if (!areaString) return { province: "", city: "", area: "" }
  
  // 尝试从地区数据中匹配
  for (const province of areaData.value) {
    for (const city of province.city) {
      for (const area of city.area) {
        // 如果area字段包含完整地址，尝试匹配区县名称
        if (areaString.includes(area.name)) {
          return {
            province: province.name,
            city: city.name,
            area: area.name
          }
        }
      }
      // 如果没有匹配到区县，尝试匹配城市
      if (areaString.includes(city.name)) {
        return {
          province: province.name,
          city: city.name,
          area: ""
        }
      }
    }
    // 如果没有匹配到城市，尝试匹配省份
    if (areaString.includes(province.name)) {
      return {
        province: province.name,
        city: "",
        area: ""
      }
    }
  }
  
  // 如果都没有匹配到，返回空值
  return { province: "", city: "", area: "" }
}

// 方法
function selectGroup(groupId: string) {
  selectedGroupId.value = groupId
  // 切换分组时重新加载供应商列表
  fetchSupplierList(groupId, searchKeyword.value)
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
      functionType: 1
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
          fetchSupplierList(selectedGroupId.value, searchKeyword.value)
        }
      }
    }
  } catch {
    // 表单验证失败
  }
}

function handleAddSupplier() {
  isEditSupplier.value = false
  Object.assign(supplierForm, {
    name: "",
    category: "",
    contact: "",
    phone: "",
    email: "",
    position: "",
    address: "",
    region: [],
    remark: "",
    groupId: selectedGroupId.value || "1"
  })
  supplierDialogVisible.value = true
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

function handleEditSupplier(supplier: SupplierInfoData) {
  isEditSupplier.value = true
  currentSupplier.value = supplier

  // 根据存储的area code值解析地区层级关系
  const regionCodes = parseAreaCodeToHierarchy(supplier.area)

  Object.assign(supplierForm, {
    name: supplier.supplierName,
    category: supplier.supplierTypeName,
    contact: supplier.contractUser,
    phone: supplier.contractTel,
    email: supplier.contractEamil,
    position: supplier.contractUserPost,
    address: supplier.address,
    region: regionCodes, // 使用解析出的地区代码层级
    remark: supplier.remarks,
    groupId: supplier.functionTypeId
  })

  supplierDialogVisible.value = true
}

async function handleDeleteSupplier(supplier: SupplierInfoData) {
  deleteType.value = "supplier"
  deleteTarget.value = supplier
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
          fetchSupplierList(selectedGroupId.value, searchKeyword.value)
        } else {
          selectedGroupId.value = ""
        }
      }
    }
  } else {
    const supplier = deleteTarget.value as SupplierInfoData
    // 调用删除供应商API
    const success = await removeSupplier([supplier.id])
    if (success) {
      ElMessage.success("删除成功")
      // 重新加载供应商列表
      await fetchSupplierList(selectedGroupId.value, searchKeyword.value)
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

async function handleSaveSupplier() {
  try {
    await supplierFormRef.value.validate()

    if (isEditSupplier.value && currentSupplier.value) {
      // 编辑供应商 - 使用更新接口
      // 获取最后一个区县的code作为area字段
      const areaCode = supplierForm.region.length > 0 ? supplierForm.region[supplierForm.region.length - 1] : ""
      
      const supplierData: SupplierInfoFormData = {
        id: currentSupplier.value.id,
        supplierName: supplierForm.name,
        functionTypeId: supplierForm.groupId,
        supplierTypeName: supplierForm.category,
        contractUser: supplierForm.contact,
        contractUserName: supplierForm.contact,
        contractTel: supplierForm.phone,
        contractEamil: supplierForm.email,
        contractUserPost: supplierForm.position,
        area: areaCode, // 只保存code值
        address: supplierForm.address,
        remarks: supplierForm.remark
      }

      const success = await updateSupplier(supplierData)
      if (success) {
        ElMessage.success("更新成功")
        // 重新加载供应商列表
        await fetchSupplierList(selectedGroupId.value, searchKeyword.value)
      }
    } else {
      // 新增供应商
      // 获取最后一个区县的code作为area字段
      const areaCode = supplierForm.region.length > 0 ? supplierForm.region[supplierForm.region.length - 1] : ""
      
      const supplierData: SupplierInfoFormData = {
        supplierName: supplierForm.name,
        functionTypeId: supplierForm.groupId,
        supplierTypeName: supplierForm.category,
        contractUser: supplierForm.contact,
        contractUserName: supplierForm.contact,
        contractTel: supplierForm.phone,
        contractEamil: supplierForm.email,
        contractUserPost: supplierForm.position,
        area: areaCode, // 只保存code值
        address: supplierForm.address,
        remarks: supplierForm.remark
      }

      const success = await addSupplier(supplierData)
      if (success) {
        ElMessage.success("新增成功")
        // 重新加载供应商列表
        await fetchSupplierList(selectedGroupId.value, searchKeyword.value)
      }
    }

    supplierDialogVisible.value = false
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
  _handleSupplierSizeChange(size)
}

function handleCurrentChange(page: number) {
  _handleSupplierPageChange(page)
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
    // 加载第一个分组的供应商数据
    fetchSupplierList(selectedGroupId.value, searchKeyword.value)
  }
})

onUnmounted(() => {
  document.removeEventListener("click", hideContextMenu)
})
</script>

<template>
  <div class="supplier-container">
    <div class="layout-container">
      <!-- 左侧供应商分组管理面板 -->
      <div class="left-panel">
        <el-card class="group-panel">
          <template #header>
            <div class="panel-header">
              <span>供应商分组</span>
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

      <!-- 右侧供应商详情展示区 -->
      <div class="right-panel">
        <el-card class="supplier-panel">
          <template #header>
            <div class="panel-header">
              <span>供应商列表</span>
              <div class="header-actions">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索供应商/联系人/设备"
                  style="width: 200px; margin-right: 10px;"
                  :prefix-icon="Search"
                  clearable
                />
                <el-button type="primary" :icon="Plus" @click="handleAddSupplier">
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
            :data="[...supplierList]"
            style="width: 100%"
            stripe
            border
          >
            <el-table-column type="selection" width="55" />
            <el-table-column prop="supplierName" label="设备厂商名称" width="150" />
            <el-table-column prop="supplierTypeName" label="生产设备类型" width="150" />
            <el-table-column prop="contractUser" label="联系人" width="100" />
            <el-table-column prop="contractTel" label="联系电话" width="130" />
            <el-table-column prop="contractEamil" label="联系人邮箱" width="180" />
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
                <el-button type="primary" link size="small" @click="handleEditSupplier(row)">
                  编辑
                </el-button>
                <el-button type="danger" link size="small" @click="handleDeleteSupplier(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.limit"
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

    <!-- 新增/编辑供应商对话框 -->
    <el-dialog
      v-model="supplierDialogVisible"
      :title="isEditSupplier ? '编辑供应商' : '新增供应商'"
      width="600px"
    >
      <el-form :model="supplierForm" :rules="supplierRules" ref="supplierFormRef" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="name">
              <el-input v-model="supplierForm.name" placeholder="请输入供应商名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商类型" prop="category">
              <el-select v-model="supplierForm.category" placeholder="请选择供应商类型" style="width: 100%">
                <el-option label="精密测量设备" value="精密测量设备" />
                <el-option label="光学测量设备" value="光学测量设备" />
                <el-option label="压力容器设备" value="压力容器设备" />
                <el-option label="起重运输设备" value="起重运输设备" />
                <el-option label="办公桌椅设备" value="办公桌椅设备" />
                <el-option label="计算机设备" value="计算机设备" />
                <el-option label="电力变压器" value="电力变压器" />
                <el-option label="配电控制设备" value="配电控制设备" />
                <el-option label="数控加工设备" value="数控加工设备" />
                <el-option label="液压传动设备" value="液压传动设备" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="supplierForm.contact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人职位" prop="position">
              <el-input v-model="supplierForm.position" placeholder="请输入联系人职位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="supplierForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人邮箱" prop="email">
              <el-input v-model="supplierForm.email" placeholder="请输入联系人邮箱" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="省市区" prop="region">
              <el-cascader
                v-model="supplierForm.region"
                :options="cascaderOptions"
                placeholder="请选择省市区"
                style="width: 100%"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="16">
            <el-form-item label="详细地址" prop="address">
              <el-input v-model="supplierForm.address" placeholder="请输入详细地址" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属分组" prop="groupId">
              <el-select v-model="supplierForm.groupId" placeholder="请选择分组" style="width: 100%">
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
        <el-form-item label="备注">
          <el-input
            v-model="supplierForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="supplierDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSaveSupplier">确认</el-button>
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
        <el-icon class="warning-icon" size="48" color="#E6A23C">
          <Warning />
        </el-icon>
        <div class="delete-message">
          <p v-if="deleteType === 'group'">
            确定要删除分组 <strong>"{{ (deleteTarget as GroupItem)?.name }}"</strong> 吗？
          </p>
          <p v-else>
            确定要删除供应商 <strong>"{{ (deleteTarget as SupplierInfoData)?.supplierName }}"</strong> 吗？
          </p>
          <p class="warning-text">
            此操作不可撤销，请谨慎操作。
          </p>
        </div>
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
.supplier-container {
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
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
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;

    &:hover {
      background-color: #f5f7fa;
    }
  }
}

.delete-content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 20px 0;

  .warning-icon {
    flex-shrink: 0;
    margin-top: 4px;
  }

  .delete-message {
    flex: 1;

    p {
      margin: 0 0 8px 0;
      font-size: 16px;
      line-height: 1.5;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .warning-text {
      color: #909399;
      font-size: 14px;
      margin-top: 12px;
    }

    strong {
      color: #e6a23c;
    }
  }
}
</style>
