<script setup lang="ts">
import type { FormRules } from "element-plus"
import type { DeviceData } from "@/http/api/device"
import type { OutboundSaveParams, StoreLocationRecordData } from "@/http/api/spare-parts"
import { getDeviceList } from "@/http/api/device"
import { getStoreLocationRecordsList, saveOutbound } from "@/http/api/spare-parts"

interface Props {
  visible: boolean
  partInfo: {
    partName: string
    partCode: string
    purchaseName: string
    purchaseOrderNumber: string
    realTimeStock: number
    storeRecordId: string
    purchaseApplicationId: string
    sparePartsId: string
    currentEnteredTotalQuantity: number
  }
}

interface Emits {
  (e: "update:visible", value: boolean): void
  (e: "submit", data: any): void
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  partInfo: () => ({
    partName: "",
    partCode: "",
    purchaseName: "",
    purchaseOrderNumber: "",
    realTimeStock: 0,
    storeRecordId: "",
    purchaseApplicationId: "",
    sparePartsId: "",
    currentEnteredTotalQuantity: 0
  })
})

const emit = defineEmits<Emits>()

const formRef = ref()

const form = reactive({
  outboundQuantity: 1,
  useEquipment: "",
  outboundLocation: "",
  remark: ""
})

const rules: FormRules = {
  outboundQuantity: [
    { required: true, message: "请输入出库数量", trigger: "blur" },
    { type: "number", min: 1, message: "出库数量必须大于0", trigger: "blur" },
    {
      validator: (rule: any, value: number, callback: any) => {
        if (!selectedLocationRecord.value) {
          callback(new Error("请先选择出库库位"))
          return
        }
        const maxQuantity = selectedLocationRecord.value.currentEnteredQuantity
        if (value > maxQuantity) {
          callback(new Error(`出库数量不能超过库存数量 ${maxQuantity}`))
          return
        }
        callback()
      },
      trigger: "blur"
    }
  ],
  useEquipment: [
    { required: true, message: "请选择使用设备", trigger: "change" }
  ],
  outboundLocation: [
    { required: true, message: "请选择出库库位", trigger: "change" }
  ],
  outboundReason: [
    { required: true, message: "请输入出库原因", trigger: "blur" }
  ]
}

// 库位选项列表
const locationOptions = ref<Array<{
  label: string
  value: string
  record: StoreLocationRecordData
}>>([])

// 设备选项列表
const deviceOptions = ref<Array<{
  label: string
  value: string
  record: DeviceData
}>>([])

// 加载状态
const loadingLocations = ref(false)
const loadingDevices = ref(false)
const submitting = ref(false)

// 选中的库位记录信息
const selectedLocationRecord = ref<StoreLocationRecordData | null>(null)
// 选中的设备记录信息
const selectedDeviceRecord = ref<DeviceData | null>(null)

const visible = computed({
  get: () => props.visible,
  set: value => emit("update:visible", value)
})

// 加载库位记录列表
async function loadLocationOptions() {
  if (!props.partInfo.storeRecordId) {
    console.warn("缺少storeRecordId，无法加载库位选项")
    return
  }

  loadingLocations.value = true
  try {
    const response = await getStoreLocationRecordsList({
      storeRecordId: props.partInfo.storeRecordId
    })

    if (response.code === 200 && response.result) {
      locationOptions.value = response.result.map((item: StoreLocationRecordData) => ({
        label: `${item.warehouseLocationName}-${item.warehouseLocationDetailName}`,
        value: item.warehouseLocationDetailId,
        record: item
      }))
    } else {
      ElMessage.error(response.message || "加载库位选项失败")
    }
  } catch (error) {
    console.error("加载库位选项失败:", error)
    ElMessage.error("加载库位选项失败")
  } finally {
    loadingLocations.value = false
  }
}

// 加载设备列表
async function loadDeviceOptions() {
  loadingDevices.value = true
  try {
    const response = await getDeviceList({
      pageNo: 1,
      pageSize: 9999
    })

    if (response.success && response.result && response.result.list) {
      deviceOptions.value = response.result.list.map((item: DeviceData) => ({
        label: `${item.deviceName}-${item.deviceModel}`,
        value: item.id,
        record: item
      }))
    } else {
      ElMessage.error(response.message || "加载设备选项失败")
    }
  } catch (error) {
    console.error("加载设备选项失败:", error)
    ElMessage.error("加载设备选项失败")
  } finally {
    loadingDevices.value = false
  }
}

// 监听弹窗显示状态，显示时加载库位选项和设备选项
watch(() => props.visible, (newVisible) => {
  if (newVisible) {
    loadLocationOptions()
    loadDeviceOptions()
  }
})

function handleClose() {
  emit("update:visible", false)
  resetForm()
}

function resetForm() {
  form.outboundQuantity = 1
  form.useEquipment = ""
  form.outboundLocation = ""
  form.remark = ""
  formRef.value?.clearValidate()
}

// 监听库位选择变化
function handleLocationChange(value: string) {
  const option = locationOptions.value.find(opt => opt.value === value)
  selectedLocationRecord.value = option ? option.record : null
  // 重置出库数量，触发重新验证
  if (form.outboundQuantity > 0) {
    nextTick(() => {
      formRef.value?.validateField('outboundQuantity')
    })
  }
}

// 处理出库数量变化
function handleQuantityChange(value: number | undefined) {
  if (value && selectedLocationRecord.value && value > selectedLocationRecord.value.currentEnteredQuantity) {
    ElMessage.warning(`出库数量不能超过库存数量 ${selectedLocationRecord.value.currentEnteredQuantity}`)
  }
}

// 监听设备选择变化
function handleDeviceChange(value: string) {
  const option = deviceOptions.value.find(opt => opt.value === value)
  selectedDeviceRecord.value = option ? option.record : null
}

// 提交表单
async function handleSubmit() {
  if (!formRef.value) return

  try {
    await formRef.value.validate()

    if (!selectedLocationRecord.value) {
      ElMessage.error("请选择库位")
      return
    }

    if (!selectedDeviceRecord.value) {
      ElMessage.error("请选择设备")
      return
    }

    submitting.value = true

    const params: OutboundSaveParams = {
      storeRecordId: props.partInfo.storeRecordId,
      purchaseApplicationId: props.partInfo.purchaseApplicationId,
      sparePartsId: props.partInfo.sparePartsId,
      outboundQuantity: form.outboundQuantity,
      currentEnteredTotalQuantity: props.partInfo.currentEnteredTotalQuantity,
      currentEnteredQuantity: selectedLocationRecord.value.currentEnteredQuantity,
      deviceId: selectedDeviceRecord.value.id,
      deviceName: selectedDeviceRecord.value.deviceName,
      storeLocationRecordId: selectedLocationRecord.value.id,
      desc: form.remark || ""
    }

    const response = await saveOutbound(params)

    if (response.code === 200) {
      ElMessage.success("出库成功")
      emit("submit", {
        ...form,
        partInfo: props.partInfo,
        selectedLocation: selectedLocationRecord.value,
        selectedDevice: selectedDeviceRecord.value
      })
      handleClose()
    } else {
      ElMessage.error(response.message || "出库失败")
    }
  } catch (error) {
    console.error("出库失败:", error)
    ElMessage.error("出库失败，请重试")
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="出库"
    width="600px"
    :before-close="handleClose"
  >
    <div class="outbound-info">
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <span class="label">备品备件名称：</span>
            <span class="value">{{ partInfo.partName }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <span class="label">备件编号：</span>
            <span class="value">{{ partInfo.partCode }}</span>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <span class="label">采购名称：</span>
            <span class="value">{{ partInfo.purchaseName }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="info-item">
            <span class="label">采购单号：</span>
            <span class="value">{{ partInfo.purchaseOrderNumber }}</span>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="info-item">
            <span class="label">实时库存：</span>
            <span class="value">{{ partInfo.realTimeStock }}</span>
          </div>
        </el-col>
      </el-row>
    </div>

    <el-divider />

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
      class="outbound-form"
    >
      <el-form-item label="出库数量" prop="outboundQuantity">
        <el-input-number
          v-model="form.outboundQuantity"
          :min="1"
          :max="selectedLocationRecord?.currentEnteredQuantity || 999999"
          placeholder="请输入出库数量"
          style="width: 100%"
          @change="handleQuantityChange"
        />
        <div v-if="selectedLocationRecord" class="quantity-hint">
          可用库存: {{ selectedLocationRecord.currentEnteredQuantity }}
        </div>
      </el-form-item>
      <el-form-item label="使用设备" prop="useEquipment">
        <el-select
          v-model="form.useEquipment"
          placeholder="请选择使用设备"
          style="width: 100%"
          :loading="loadingDevices"
          filterable
          clearable
          @change="handleDeviceChange"
        >
          <el-option
            v-for="option in deviceOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="出库库位" prop="outboundLocation">
        <el-select
          v-model="form.outboundLocation"
          placeholder="请选择出库库位"
          style="width: 100%"
          :loading="loadingLocations"
          @change="handleLocationChange"
        >
          <el-option
            v-for="option in locationOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          >
            <div class="location-option">
              <span class="location-name">{{ option.record.warehouseLocationName }}-{{ option.record.warehouseLocationDetailName }}</span>
              <span class="location-stock">库存: {{ option.record.currentEnteredQuantity }}</span>
            </div>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          取消
        </el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.outbound-info {
  margin-bottom: 20px;

  .info-item {
    display: flex;
    margin-bottom: 12px;

    .label {
      color: #606266;
      font-weight: 500;
      min-width: 80px;
    }

    .value {
      color: #303133;
      flex: 1;
    }
  }
}

.outbound-form {
  .el-form-item {
    margin-bottom: 20px;
  }
}

.dialog-footer {
  text-align: right;
}

.quantity-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.location-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;

  .location-name {
    flex: 1;
    color: #303133;
  }

  .location-stock {
    color: #909399;
    font-size: 12px;
    margin-left: 10px;
  }
}
</style>