import type { OutboundRecordData } from "@/http/api/spare-parts"

/**
 * 出库记录表格数据接口
 */
export interface OutboundRecordTableData {
  /** 备品备件名称 */
  partName: string
  /** 备品备件编号 */
  partCode: string
  /** 规格型号 */
  specification: string
  /** 供应商 */
  supplier: string
  /** 采购单号 */
  purchaseOrderNo: string
  /** 采购名称 */
  purchaseName: string
  /** 采购部门 */
  purchaseDepartment: string
  /** 出库仓库 */
  outboundWarehouse: string
  /** 出库库位 */
  outboundLocation: string
  /** 出库数量 */
  outboundQuantity: number
  /** 出库设备 */
  outboundEquipment: string
  /** 出库部位 */
  outboundPart: string
  /** 领用人 */
  recipient: string
  /** 领用时间 */
  requisitionTime: string
}

/**
 * 将API返回的出库记录数据转换为表格显示数据
 * @param data API返回的出库记录数据
 * @returns 表格显示数据
 */
export function transformOutboundRecordData(data: OutboundRecordData): OutboundRecordTableData {
  return {
    partName: data.sparePartsName || "-",
    partCode: data.sparePartsNo || "-",
    specification: data.model || "-",
    supplier: data.supplierName || "-",
    purchaseOrderNo: data.purchaseNo || "-",
    purchaseName: data.purchaseName || "-",
    purchaseDepartment: data.purchaseDeptName || "-",
    outboundWarehouse: data.warehouseLocationName || "-",
    outboundLocation: data.warehouseLocationDetailName || "-",
    outboundQuantity: data.outboundQuantity || 0,
    outboundEquipment: data.deviceName || "-",
    outboundPart: "-", // API中没有对应字段，使用默认值
    recipient: data.crtName || "-", // 使用创建者名称作为领用人
    requisitionTime: data.crtTime ? new Date(data.crtTime).toLocaleString() : "-"
  }
}