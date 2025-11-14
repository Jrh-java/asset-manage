<script setup lang="ts">
import dayjs from "dayjs"
import { computed, ref, watch } from "vue"

import type { DeviceData } from "@/http/api/device"
import { getDeviceDetail } from "@/http/api/device"

const props = defineProps<{
  modelValue: boolean
  deviceId?: string
}>()

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void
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

function close() {
  emit("update:modelValue", false)
}
</script>

<template>
  <el-dialog v-model="visible" title="设备详情" width="900px" :close-on-click-modal="false">
    <el-form :model="form" label-width="120px" class="form-grid">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备名称">
            <el-input v-model="form.deviceName" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备编号">
            <el-input v-model="form.deviceNo" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备类型">
            <el-input v-model="form.deviceType" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="品牌">
            <el-input v-model="form.brandName" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="型号">
            <el-input v-model="form.deviceModel" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="设备厂商">
            <el-input v-model="form.equipmentManufacturerName" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="供应商">
            <el-input v-model="form.supplierName" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购日期">
            <el-input v-model="form.purchaseDate" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购人员">
            <el-input v-model="form.purchaseUserName" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购部门">
            <el-input v-model="form.purchaseDeptName" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="采购价格(元)">
            <el-input-number v-model="form.purchasePrice" :min="0" :precision="2" controls-position="right" style="width: 100%" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当前状态">
            <el-select v-model="form.status" style="width: 100%" disabled>
              <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="form.remark" type="textarea" :rows="2" readonly />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="close">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped>
.form-grid :deep(.el-form-item) {
  margin-bottom: 12px;
}
</style>