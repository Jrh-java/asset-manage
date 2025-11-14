<template>
  <el-dialog v-model="visible" title="选择采购申请" width="900px" :close-on-click-modal="false">
    <!-- 采购单选择区域 -->
    <div class="purchase-order-section">
      <div class="section-title">采购申请</div>
      <div class="search-bar">
        <el-input
          v-model="searchKeyword"
          placeholder="设备名称"
          clearable
          class="search-input"
          @input="onSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
      
      <el-table 
        :data="filteredPurchaseOrders" 
        border 
        :height="200"
        @selection-change="onPurchaseOrderSelectionChange"
      >
        <el-table-column type="selection" :width="48" />
        <el-table-column prop="orderNo" label="采购单号" :min-width="100" />
        <el-table-column prop="orderName" label="采购名称" :min-width="120" />
        <el-table-column prop="orderDate" label="采购日期" :width="100" />
        <el-table-column prop="purchaser" label="采购人员" :width="80" />
        <el-table-column prop="equipment" label="采购设备" :min-width="120" />
        <el-table-column prop="supplier" label="供应商" :min-width="120" />
        <el-table-column prop="creator" label="创建人" :width="80" />
        <el-table-column prop="createTime" label="创建时间" :min-width="140" />
      </el-table>
    </div>

    <!-- 提示信息 -->
    <div class="tip-section" v-if="selectedPurchaseOrders.length === 0">
      <div class="tip-message">只显示已经过审核通过的采购单</div>
    </div>

    <!-- 采购设备区域 -->
    <div class="equipment-section" v-if="selectedPurchaseOrders.length > 0">
      <div class="section-title">
        采购设备
        <el-button 
          v-if="selectedEquipment.length > 0" 
          type="danger" 
          size="small" 
          plain
          @click="deleteSelectedEquipment"
        >
          删除选中
        </el-button>
      </div>
      
      <el-table 
        :data="currentEquipmentList" 
        border 
        :height="280" 
        @selection-change="onEquipmentSelectionChange"
      >
        <el-table-column type="selection" :width="48" />
        <el-table-column prop="name" label="设备名称" :min-width="120" />
        <el-table-column prop="quantity" label="采购数量" :width="90" />
        <el-table-column prop="type" label="设备类型" :min-width="110" />
        <el-table-column prop="brand" label="品牌" :min-width="100" />
        <el-table-column prop="model" label="设备型号" :min-width="110" />
        <el-table-column prop="applicant" label="申请人" :width="90" />
        <el-table-column prop="applyTime" label="申请时间" :min-width="140" />
      </el-table>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" @click="confirm" :disabled="currentEquipmentList.length === 0">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { computed, ref, watch } from 'vue'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'confirm', payload: any[]): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v: boolean) => emit('update:modelValue', v)
})

const searchKeyword = ref('')

const purchaseOrders = ref([
  {
    orderNo: 'PO001',
    orderName: '办公设备采购',
    orderDate: '2024-01-15',
    purchaser: '张三',
    equipment: '电脑、打印机',
    supplier: '科技有限公司',
    creator: '李四',
    createTime: '2024-01-10 09:00',
    items: [
      {
        name: '设备一',
        quantity: 1,
        type: '电子类',
        brand: 'GSL',
        model: 'GSL-0916',
        applicant: '张三',
        applyTime: dayjs().format('YYYY-MM-DD HH:mm')
      },
      {
        name: '设备二',
        quantity: 2,
        type: '机电类',
        brand: 'KV',
        model: 'KVX0001',
        applicant: '李四',
        applyTime: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm')
      }
    ]
  },
  {
    orderNo: 'PO002',
    orderName: '生产设备采购',
    orderDate: '2024-01-20',
    purchaser: '王五',
    equipment: '液压设备',
    supplier: '机械制造公司',
    creator: '赵六',
    createTime: '2024-01-18 14:30',
    items: [
      {
        name: '设备三',
        quantity: 1,
        type: '液压类',
        brand: 'HM',
        model: 'HM0991',
        applicant: '王五',
        applyTime: dayjs().format('YYYY-MM-DD HH:mm')
      }
    ]
  }
])

const filteredPurchaseOrders = computed(() => {
  if (!searchKeyword.value) {
    return purchaseOrders.value
  }
  return purchaseOrders.value.filter(order => 
    order.equipment.includes(searchKeyword.value) ||
    order.orderName.includes(searchKeyword.value)
  )
})

const selectedPurchaseOrders = ref<any[]>([])
const selectedEquipment = ref<any[]>([])
const equipmentList = ref<any[]>([])

const currentEquipmentList = computed(() => {
  return equipmentList.value
})

// 监听采购单选择变化，更新设备列表
watch(selectedPurchaseOrders, (newOrders) => {
  equipmentList.value = newOrders.flatMap(order => order.items || [])
  selectedEquipment.value = [] // 清空设备选择
}, { immediate: true })

function onSearch() {
  // 搜索逻辑已在 computed 中处理
}

function onPurchaseOrderSelectionChange(list: any[]) {
  selectedPurchaseOrders.value = list
}

function onEquipmentSelectionChange(list: any[]) {
  selectedEquipment.value = list
}

function deleteSelectedEquipment() {
  if (selectedEquipment.value.length === 0) return
  
  // 从设备列表中移除选中的设备
  const selectedIds = selectedEquipment.value.map(item => 
    `${item.name}-${item.model}-${item.applicant}`
  )
  
  equipmentList.value = equipmentList.value.filter(item => 
    !selectedIds.includes(`${item.name}-${item.model}-${item.applicant}`)
  )
  
  selectedEquipment.value = []
  ElMessage.success('已删除选中设备')
}

function close() {
  emit('update:modelValue', false)
}
function confirm() {
  const payload = currentEquipmentList.value
  const mapped = payload.map((it) => ({
    name: it.name,
    type: it.type,
    brand: it.brand,
    model: it.model,
    quantity: it.quantity,
    applicant: it.applicant,
    applyTime: it.applyTime
  }))
  emit('confirm', mapped)
  emit('update:modelValue', false)
}
</script>

<style scoped>
.purchase-order-section,
.equipment-section {
  margin-bottom: 20px;
}

.section-title {
  margin: 12px 0;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-bar {
  margin-bottom: 12px;
}

.search-input {
  width: 300px;
}

.tip-section {
  text-align: center;
  padding: 20px;
  color: #909399;
}

.tip-message {
  font-size: 14px;
}
</style>