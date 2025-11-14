<template>
  <el-dialog
    :model-value="props.visible"
    title="备件详情"
    width="80%"
    @close="handleClose"
  >
    <el-tabs v-model="activeTab" class="detail-tabs">
      <!-- 基础信息标签页 -->
      <el-tab-pane label="基础信息" name="basic">
        <div class="basic-info-section" v-loading="basicInfoLoading">
          <el-form :model="basicInfo" label-width="120px" class="detail-form">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="备品备件名称">
                  <el-input :value="basicInfo.sparePartsName" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="备品备件编号">
                  <el-input :value="basicInfo.sparePartsNo" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="规格型号">
                  <el-input :value="basicInfo.model" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="品牌">
                  <el-input :value="basicInfo.brand" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="供应商">
                  <el-input :value="basicInfo.supplierName" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="供应商电话">
                  <el-input :value="basicInfo.supplierTel" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="寿命时长 (天)">
                  <el-input :value="basicInfo.lifespan?.toString()" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="交货时间 (天)">
                  <el-input :value="basicInfo.deliveryTime?.toString()" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="安全库存数量">
                  <el-input :value="basicInfo.safetyStockQuantity?.toString()" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="最高库存上限">
                  <el-input :value="basicInfo.maxInventoryQuantity?.toString()" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="单位">
                  <el-input :value="basicInfo.unit" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="单价 (元)">
                  <el-input :value="basicInfo.unitPrice?.toString()" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="创建人">
                  <el-input :value="basicInfo.crtName" readonly />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建时间">
                  <el-input :value="basicInfo.crtTime" readonly />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="备注">
                  <el-input :value="basicInfo.remarks" readonly type="textarea" :rows="3" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-tab-pane>

      <!-- 采购批次标签页 -->
      <el-tab-pane label="采购批次" name="purchase">
        <div class="search-section">
          <el-form :model="purchaseSearchForm" inline>
            <el-form-item>
              <el-input
                v-model="purchaseSearchForm.keyword"
                placeholder="请输入关键词搜索"
                clearable
                style="width: 300px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handlePurchaseSearch">
                搜索
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <el-table :data="purchaseBatchData" border style="width: 100%" v-loading="purchaseBatchLoading">
          <el-table-column prop="purchaseNo" label="采购单号" />
          <el-table-column prop="purchaseName" label="采购名称" />
          <el-table-column prop="purchaseQuantity" label="采购数量" />
          <el-table-column prop="totalAmount" label="采购金额(元)" />
          <el-table-column prop="purchaseDeptName" label="采购部门" />
          <el-table-column prop="purchaseUserName" label="采购人" />
          <el-table-column prop="purchaseDate" label="采购时间" />
          <el-table-column prop="warehouseLocationName" label="仓库" />
          <el-table-column prop="warehouseLocationDetailName" label="库位" />
          <el-table-column label="操作" width="150">
            <template #default="scope">
              <el-button type="primary" size="small" @click="handleOutbound(scope.row)">
                出库
              </el-button>
              <el-button type="warning" size="small" @click="handleTransfer(scope.row)">
                移库
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 采购批次分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="purchaseBatchPagination.pageNo"
            :page-size="purchaseBatchPagination.pageSize"
            :total="purchaseBatchPagination.total"
            layout="total, prev, pager, next, jumper"
            @current-change="handlePurchaseBatchPageChange"
          />
        </div>
      </el-tab-pane>

      <!-- 出库信息标签页 -->
      <el-tab-pane label="出库信息" name="outbound">
        <div class="search-section">
          <el-form :model="outboundSearchForm" inline>
            <el-form-item>
              <el-input
                v-model="outboundSearchForm.keyword"
                placeholder="请输入关键词搜索"
                clearable
                style="width: 300px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleOutboundSearch">
                搜索
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <el-table :data="outboundRecordData" border style="width: 100%" v-loading="outboundRecordLoading">
          <el-table-column prop="purchaseNo" label="采购单号" />
          <el-table-column prop="purchaseName" label="采购主题" />
          <el-table-column prop="purchaseQuantity" label="采购数量" />
          <el-table-column prop="purchaseDeptName" label="采购部门" />
          <el-table-column prop="warehouseLocationName" label="仓库" />
          <el-table-column prop="warehouseLocationDetailName" label="库位" />
          <el-table-column prop="outboundQuantity" label="出库数量" />
          <el-table-column prop="deviceName" label="出库设备" />
          <el-table-column prop="crtTime" label="领用时间" />
        </el-table>
        
        <!-- 出库记录分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="outboundRecordPagination.pageNo"
            :page-size="outboundRecordPagination.pageSize"
            :total="outboundRecordPagination.total"
            layout="total, prev, pager, next, jumper"
            @current-change="handleOutboundRecordPageChange"
          />
        </div>
      </el-tab-pane>

      <!-- 移库信息标签页 -->
      <el-tab-pane label="移库信息" name="transfer">
        <div class="search-section">
          <el-form :model="transferSearchForm" inline>
            <el-form-item>
              <el-input
                v-model="transferSearchForm.keyword"
                placeholder="请输入关键词搜索"
                clearable
                style="width: 300px"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleTransferSearch">
                搜索
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <el-table :data="transferData" border style="width: 100%">
          <el-table-column prop="purchaseOrderNo" label="采购单号" />
          <el-table-column prop="purchaseSubject" label="采购主题" />
          <el-table-column prop="department" label="采购部门" />
          <el-table-column prop="stockQuantity" label="库存数量" />
          <el-table-column prop="sourceWarehouse" label="原仓库" />
          <el-table-column prop="sourcePosition" label="原库位" />
          <el-table-column prop="transferQuantity" label="移库数量" />
          <el-table-column prop="targetWarehouse" label="目标仓库" />
          <el-table-column prop="targetPosition" label="目标库位" />
          <el-table-column prop="transferPerson" label="移库人" />
          <el-table-column prop="transferTime" label="移库时间" />
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script setup lang="ts">
import type { FormRules } from "element-plus"
import type { 
  GetSparePartsBasicInfoParams,
  OutboundRecordLogData,
  PurchaseBatchData,
  SparePartsBasicInfo
} from "@/http/api/spare-parts"
import { 
  getOutboundRecordLogPage,
  getPurchaseBatchPage,
  getSparePartsBasicInfo
} from "@/http/api/spare-parts"

interface Props {
  visible: boolean
  sparePartsId: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const activeTab = ref('basic')

// 基础信息相关
const basicInfoLoading = ref(false)
const basicInfo = ref<SparePartsBasicInfo>({
  id: '',
  sparePartsName: '',
  sparePartsNo: '',
  model: '',
  brand: '',
  supplierId: '',
  supplierName: '',
  supplierTel: '',
  lifespan: 0,
  safetyStockQuantity: 0,
  maxInventoryQuantity: 0,
  deliveryTime: 0,
  unit: '',
  unitPrice: 0,
  remarks: '',
  crtTime: '',
  crtUser: '',
  crtName: '',
  updTime: '',
  updUser: '',
  updName: ''
})

// 采购批次相关
const purchaseBatchLoading = ref(false)
const purchaseBatchData = ref<PurchaseBatchData[]>([])
const purchaseBatchPagination = reactive({
  pageNo: 1,
  pageSize: 10,
  total: 0
})

// 出库信息相关
const outboundRecordLoading = ref(false)
const outboundRecordData = ref<OutboundRecordLogData[]>([])
const outboundRecordPagination = reactive({
  pageNo: 1,
  pageSize: 10,
  total: 0
})

// 搜索表单数据
const purchaseSearchForm = ref({
  keyword: ''
})

const outboundSearchForm = ref({
  keyword: ''
})

const transferSearchForm = ref({
  keyword: ''
})

// 移库信息数据（暂时保留原有模拟数据）
const transferData = ref([
  {
    purchaseOrderNo: 'PO2024060201',
    purchaseSubject: '生产设备配件',
    department: '生产部',
    stockQuantity: 100,
    sourceWarehouse: '仓库一',
    sourcePosition: 'A-1-1-1',
    transferQuantity: 20,
    targetWarehouse: '仓库三',
    targetPosition: 'C-1-2-1',
    transferPerson: '孙七',
    transferTime: '2024-06-02 16:45'
  },
  {
    purchaseOrderNo: 'PO2024060202',
    purchaseSubject: '维修工具套装',
    department: '维修部',
    stockQuantity: 45,
    sourceWarehouse: '仓库二',
    sourcePosition: 'B-2-3-1',
    transferQuantity: 10,
    targetWarehouse: '仓库一',
    targetPosition: 'A-3-1-2',
    transferPerson: '周八',
    transferTime: '2024-06-03 09:15'
  }
])

// 监听弹窗显示状态，加载数据
watch(() => props.visible, (newVal) => {
  if (newVal && props.sparePartsId) {
    loadBasicInfo()
    if (activeTab.value === 'purchase') {
      loadPurchaseBatchData()
    } else if (activeTab.value === 'outbound') {
      loadOutboundRecordData()
    }
  }
})

// 监听标签页切换
watch(activeTab, (newTab) => {
  if (props.visible && props.sparePartsId) {
    if (newTab === 'purchase') {
      loadPurchaseBatchData()
    } else if (newTab === 'outbound') {
      loadOutboundRecordData()
    }
  }
})

// 加载基础信息
async function loadBasicInfo() {
  if (!props.sparePartsId) return
  
  try {
    basicInfoLoading.value = true
    const { getSparePartsBasicInfo } = await import("@/http/api/spare-parts")
    const response = await getSparePartsBasicInfo({ id: props.sparePartsId })
    
    if (response.code === 200 && response.result) {
      basicInfo.value = response.result
    } else {
      ElMessage.error(response.message || '获取基础信息失败')
    }
  } catch (error) {
    console.error('获取基础信息失败:', error)
    ElMessage.error('获取基础信息失败')
  } finally {
    basicInfoLoading.value = false
  }
}

// 加载采购批次数据
async function loadPurchaseBatchData() {
  if (!props.sparePartsId) return
  
  try {
    purchaseBatchLoading.value = true
    const { getPurchaseBatchPage } = await import("@/http/api/spare-parts")
    const response = await getPurchaseBatchPage({
      pageNo: purchaseBatchPagination.pageNo,
      pageSize: purchaseBatchPagination.pageSize,
      sparePartsId: props.sparePartsId
    })
    
    if (response.code === 200 && response.result) {
      purchaseBatchData.value = response.result.records
      purchaseBatchPagination.total = response.result.total
    } else {
      ElMessage.error(response.message || '获取采购批次数据失败')
    }
  } catch (error) {
    console.error('获取采购批次数据失败:', error)
    ElMessage.error('获取采购批次数据失败')
  } finally {
    purchaseBatchLoading.value = false
  }
}

// 加载出库记录数据
async function loadOutboundRecordData() {
  if (!props.sparePartsId) return
  
  try {
    outboundRecordLoading.value = true
    const { getOutboundRecordLogPage } = await import("@/http/api/spare-parts")
    const response = await getOutboundRecordLogPage({
      pageNo: outboundRecordPagination.pageNo,
      pageSize: outboundRecordPagination.pageSize,
      sparePartsId: props.sparePartsId
    })
    
    if (response.code === 200 && response.result) {
      outboundRecordData.value = response.result.records
      outboundRecordPagination.total = response.result.total
    } else {
      ElMessage.error(response.message || '获取出库记录数据失败')
    }
  } catch (error) {
    console.error('获取出库记录数据失败:', error)
    ElMessage.error('获取出库记录数据失败')
  } finally {
    outboundRecordLoading.value = false
  }
}

// 采购批次分页变化
function handlePurchaseBatchPageChange(page: number) {
  purchaseBatchPagination.pageNo = page
  loadPurchaseBatchData()
}

// 出库记录分页变化
function handleOutboundRecordPageChange(page: number) {
  outboundRecordPagination.pageNo = page
  loadOutboundRecordData()
}

function handleClose() {
  emit('update:visible', false)
}

function handlePurchaseSearch() {
  // 重置分页并重新加载数据
  purchaseBatchPagination.pageNo = 1
  loadPurchaseBatchData()
}

function handleOutboundSearch() {
  // 重置分页并重新加载数据
  outboundRecordPagination.pageNo = 1
  loadOutboundRecordData()
}

function handleTransferSearch() {
  // 实际项目中这里应该调用 API 进行搜索
  console.log('搜索移库信息数据', transferSearchForm.value.keyword)
}

function handleOutbound(row: any) {
  // 处理出库操作
  console.log('出库操作', row)
  ElMessage.success('出库操作成功')
}

function handleTransfer(row: any) {
  // 处理移库操作
  console.log('移库操作', row)
  ElMessage.success('移库操作成功')
}
</script>

<style scoped lang="scss">
.detail-tabs {
  .search-section {
    margin-bottom: 20px;
    padding: 16px;
    background-color: #f5f7fa;
    border-radius: 4px;
  }

  .basic-info-section {
    padding: 20px;
  }

  .detail-form {
    .el-input {
      background-color: #f5f7fa;
    }
  }
}
</style>