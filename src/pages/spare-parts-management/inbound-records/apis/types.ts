/**
 * 入库记录页面相关类型定义
 */

import type { InboundRecordData } from "@/http/api/spare-parts"

/**
 * 入库记录表格显示数据接口
 * 将API返回的数据适配为页面表格需要的格式
 */
export interface InboundRecordTableData {
  /** 主键ID */
  id: string
  /** 备品备件名称 */
  partName: string
  /** 备品备件编号 */
  partCode: string
  /** 规格型号 */
  specification: string
  /** 品牌 */
  brand: string
  /** 供应商 */
  supplier: string
  /** 采购单号 */
  purchaseOrderNo: string
  /** 采购名称 */
  purchaseName: string
  /** 采购数量 */
  purchaseQuantity: number | null
  /** 采购部门 */
  purchaseDepartment: string
  /** 采购人 */
  purchaser: string
  /** 采购时间 */
  purchaseDate: string
  /** 入库数量 */
  inboundQuantity: number
  /** 仓库 */
  warehouse: string
  /** 库位 */
  location: string
  /** 入库人 */
  inboundOperator: string
  /** 入库时间 */
  inboundDate: string
}

/**
 * 将API返回的入库记录数据转换为表格显示数据
 * @param apiData API返回的原始数据
 * @returns 适配后的表格数据
 */
export function transformInboundRecordData(apiData: InboundRecordData): InboundRecordTableData {
  return {
    id: apiData.id,
    partName: apiData.sparePartsName,
    partCode: apiData.sparePartsNo,
    specification: apiData.model,
    brand: apiData.brand,
    supplier: apiData.supplierName,
    purchaseOrderNo: apiData.purchaseNo,
    purchaseName: apiData.purchaseName,
    purchaseQuantity: apiData.purchaseQuantity,
    // 注意：API数据中没有采购部门和采购人字段，这里使用创建人作为采购人
    purchaseDepartment: '采购部', // 默认值，实际应该从其他接口获取
    purchaser: apiData.crtName,
    purchaseDate: apiData.crtTime ? apiData.crtTime.split(' ')[0] : '-', // 只取日期部分，添加空值检查
    inboundQuantity: apiData.currentEnteredQuantity,
    // 仓库信息需要根据实际的仓库位置信息进行映射
    warehouse: apiData.warehouseLocationName || '未知仓库',
    location: apiData.warehouseLocationDetailName || '未知库位',
    inboundOperator: apiData.crtName,
    inboundDate: apiData.crtTime ? apiData.crtTime.split(' ')[0] : '-' // 只取日期部分，添加空值检查
  }
}