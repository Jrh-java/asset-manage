<template>
  <el-dialog
    v-model="visible"
    title="移库"
    width="600px"
    :before-close="handleClose"
  >
    <div class="transfer-info">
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
      class="transfer-form"
    >
      <el-form-item label="移库数量" prop="transferQuantity">
        <el-input-number
          v-model="form.transferQuantity"
          :min="1"
          :max="partInfo.realTimeStock"
          placeholder="请输入移库数量"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="起始库位" prop="sourceLocation">
        <el-select
          v-model="form.sourceLocation"
          placeholder="请选择起始库位"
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
      <el-form-item label="目标库位" prop="targetWarehouse">
        <div class="warehouse-location-display">
          <span v-if="form.targetWarehouseLocationName && form.targetWarehouseLocationDetailName" class="location-text">
            {{ form.targetWarehouseLocationName }} - {{ form.targetWarehouseLocationDetailName }}
          </span>
          <el-button type="primary" link @click="openTargetSelector">
            {{ form.targetWarehouseLocationName ? '修改' : '选择' }}
          </el-button>
        </div>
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
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </el-dialog>
  <WarehouseLocationSelector
     v-model="targetSelectorVisible"
     :initial-warehouse-id="selectedLocationRecord?.warehouseLocationId || ''"
     @confirm="onTargetConfirm"
   />
</template>

<script setup lang="ts">
import type { StoreLocationRecordData } from "@/http/api/spare-parts"
import WarehouseLocationSelector from "@@/components/WarehouseLocationSelector/index.vue"
import { getStoreLocationRecordsList } from "@/http/api/spare-parts"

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
    currentEnteredQuantity: number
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
    currentEnteredQuantity: 0
  })
})

const emit = defineEmits<Emits>()

const formRef = ref()

const form = reactive({
  transferQuantity: 1,
  sourceLocation: "",
  // 使用目标库位详情 ID 作为校验字段
  targetWarehouse: "",
  targetWarehouseLocationId: "",
  targetWarehouseLocationName: "",
  targetWarehouseLocationDetailName: "",
  remark: ""
})

const rules = {
  transferQuantity: [
    { required: true, message: "请输入移库数量", trigger: "blur" }
  ],
  sourceLocation: [
    { required: true, message: "请选择起始库位", trigger: "change" }
  ],
  targetWarehouse: [
    { required: true, message: "请选择目标仓库", trigger: "change" }
  ]
}

const visible = computed({
  get: () => props.visible,
  set: (value) => emit("update:visible", value)
})

// 库位选项列表
const locationOptions = ref<Array<{
  label: string
  value: string
  record: StoreLocationRecordData
}>>([])

// 加载状态
const loadingLocations = ref(false)

// 选中的库位记录信息
const selectedLocationRecord = ref<StoreLocationRecordData | null>(null)

function handleClose() {
  emit("update:visible", false)
  resetForm()
}

// 获取库位列表
async function getLocationOptions() {
  if (!props.partInfo.storeRecordId) return
  
  try {
    loadingLocations.value = true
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
    console.error("获取库位列表失败:", error)
    ElMessage.error("获取库位列表失败")
  } finally {
    loadingLocations.value = false
  }
}

// 处理库位选择变化
function handleLocationChange(locationId: string) {
  const option = locationOptions.value.find(opt => opt.value === locationId)
  selectedLocationRecord.value = option?.record || null
}

function resetForm() {
  form.transferQuantity = 1
  form.sourceLocation = ""
  form.targetWarehouse = ""
  form.remark = ""
  formRef.value?.clearValidate()
}

// 监听对话框显示状态，获取库位列表
watch(
  () => props.visible,
  (newVisible) => {
    if (newVisible) {
      getLocationOptions()
    }
  }
)

const targetSelectorVisible = ref(false)

function openTargetSelector() {
  targetSelectorVisible.value = true
}

function onTargetConfirm(payload: {
  warehouseLocationId: string
  warehouseLocationName: string
  warehouseLocationDetailId: string
  warehouseLocationDetailName: string
}) {
  form.targetWarehouseLocationId = payload.warehouseLocationId
  form.targetWarehouseLocationName = payload.warehouseLocationName
  form.targetWarehouse = payload.warehouseLocationDetailId
  form.targetWarehouseLocationDetailName = payload.warehouseLocationDetailName
  targetSelectorVisible.value = false
}

function handleSubmit() {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      if (!selectedLocationRecord.value) {
        ElMessage.warning("请选择一个有效的起始库位")
        return
      }

      const sourceRecord = selectedLocationRecord.value

      const submissionData = {
        moveQuantity: form.transferQuantity,
        description: form.remark,
        storeLocationRecordId: sourceRecord.id,
        warehouseLocationId: sourceRecord.warehouseLocationId,
        warehouseLocationName: sourceRecord.warehouseLocationName,
        warehouseLocationDetailId: sourceRecord.warehouseLocationDetailId,
        warehouseLocationDetailName: sourceRecord.warehouseLocationDetailName,
        targetWarehouseLocationId: form.targetWarehouseLocationId,
        targetWarehouseLocationName: form.targetWarehouseLocationName,
        targetWarehouseLocationDetailId: form.targetWarehouse,
        targetWarehouseLocationDetailName: form.targetWarehouseLocationDetailName
      }

      emit("submit", submissionData)
      handleClose()
    }
  })
}
</script>

<style scoped lang="scss">
.transfer-info {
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

.transfer-form {
  .el-form-item {
    margin-bottom: 20px;
  }
}

.dialog-footer {
  text-align: right;
}

.location-option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .location-name {
    font-weight: 500;
  }
  
  .location-stock {
    color: #909399;
    font-size: 12px;
  }
}

.warehouse-location-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.location-text {
  color: #303133;
}
</style>