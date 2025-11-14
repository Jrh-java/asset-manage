<script setup lang="ts">
import { computed, ref, watch } from "vue"

import { Search } from "@element-plus/icons-vue"
import dayjs from "dayjs"

import type { DeviceData, UpdateDeviceParams } from "@/http/api/device"
import { getDeviceDetail, updateDevice } from "@/http/api/device"

import DepartmentUserSelector from "@@/components/DepartmentUserSelector/index.vue"
import EquipmentManufacturerSelector from "@@/components/EquipmentManufacturerSelector/index.vue"
import SupplierSelector from "@/pages/spare-parts-management/spare-parts/components/SupplierSelector.vue"

const props = defineProps<{
  modelValue: boolean
  deviceId?: string
}>()

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void
  (e: "success"): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit("update:modelValue", v)
})

const statusOptions = [
  { label: "使用中", value: "1" },
  { label: "闲置", value: "2" },
  { label: "报废", value: "3" }
]

const form = ref<Partial<DeviceData>>({
  deviceName: "",
  deviceNo: "",
  deviceTypeId: "",
  deviceType: "",
  brandId: "",
  brandName: "",
  deviceModel: "",
  equipmentManufacturerId: "",
  equipmentManufacturerName: "",
  supplierId: "",
  supplierName: "",
  purchaseDeptId: "",
  purchaseDeptName: "",
  purchaseUserId: "",
  purchaseUserName: "",
  purchaseUserTel: "",
  purchaseDate: dayjs().format("YYYY-MM-DD"),
  purchasePrice: 0,
  status: "1",
  remark: ""
})

const userSelectorVisible = ref(false)

async function fetchDeviceDetails() {
  if (!props.deviceId) return
  try {
    const res = await getDeviceDetail(props.deviceId)
    if (res.success) {
      Object.assign(form.value, res.result)
    }
  } catch (error) {
    console.error("获取设备详情失败", error)
  }
}

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      fetchDeviceDetails()
    }
  }
)

function handleSupplierSelect(supplier: any) {
  form.value.supplierId = supplier.id
  form.value.supplierName = supplier.supplierName
}

function handleManufacturerSelect(manufacturer: any) {
  form.value.equipmentManufacturerId = manufacturer.id
  form.value.equipmentManufacturerName = manufacturer.equipmentManufacturerName
}

function handleSelectUser() {
  userSelectorVisible.value = true
}

function handleDepartmentUserConfirm(users: any[]) {
  if (users.length > 0) {
    const u = users[0]
    form.value.purchaseUserId = u.userId
    form.value.purchaseUserName = u.realname
    form.value.purchaseDeptId = u.departId
    form.value.purchaseDeptName = u.departName
    form.value.purchaseUserTel = u.phone || ""
  }
  userSelectorVisible.value = false
}

function close() {
  emit("update:modelValue", false)
}

async function confirm() {
  if (!props.deviceId) {
    ElMessage.error("设备 ID 不存在")
    return
  }
  try {
    await updateDevice({ ...form.value, id: props.deviceId } as UpdateDeviceParams)
    ElMessage.success("更新成功")
    emit("success")
    close()
  } catch (error) {
    console.error("更新设备失败", error)
  }
}
</script>

<template>
  <el-dialog v-model="visible" title="编辑设备" width="900px" :close-on-click-modal="false">
    <el-form :model="form" label-width="120px" class="form-grid">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备名称">
            <el-input v-model="form.deviceName" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备编号">
            <el-input v-model="form.deviceNo" placeholder="请输入设备编号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备类型">
            <el-input v-model="form.deviceType" placeholder="请选择设备类型" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="品牌">
            <el-input v-model="form.brandName" placeholder="请输入品牌" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="型号">
            <el-input v-model="form.deviceModel" placeholder="请输入型号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备厂商">
            <EquipmentManufacturerSelector
              :manufacturer-id="form.equipmentManufacturerId"
              :manufacturer-name="form.equipmentManufacturerName"
              @select="handleManufacturerSelect"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="供应商">
            <SupplierSelector :supplier-id="form.supplierId" :supplier-name="form.supplierName" @select="handleSupplierSelect" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购日期">
            <el-date-picker v-model="form.purchaseDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购人员">
            <el-input v-model="form.purchaseUserName" placeholder="请选择采购人员" readonly @click="handleSelectUser">
              <template #suffix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购部门">
            <el-input v-model="form.purchaseDeptName" placeholder="将自动联动采购部门" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购价格(元)">
            <el-input-number v-model="form.purchasePrice" :min="0" :precision="2" :step="0.01" controls-position="right" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当前状态">
            <el-select v-model="form.status" style="width: 100%">
              <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="请输入" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" @click="confirm">确认</el-button>
      </span>
    </template>

    <DepartmentUserSelector v-model="userSelectorVisible" :multiple="false" @confirm="handleDepartmentUserConfirm" />
  </el-dialog>
</template>

<style scoped>
.form-grid :deep(.el-form-item) {
  margin-bottom: 12px;
}
</style>
