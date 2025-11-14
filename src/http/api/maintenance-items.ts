import type { ApiResponse, PageResponse } from "@/http/api/supplier";
import { request } from "@/http/axios";

export type MaintenanceItem = {
  id?: string;
  itemName?: string;
  inspectionMethod?: string;
  inspectionTool?: string;
  inspectionBanlance?: string;
  judgmentCriteria?: number | string;
  functionTypeId?: string;
  functionTypeName?: string;
  standardUpper?: number;
  standardLower?: number;
  standardUpperLimit?: number | string;
  standardLowerLimit?: number | string;
  excutorId?: string;
  excutorName?: string;
  remarks?: string;
} & Record<string, unknown>;

export interface MaintenanceItemPageParams {
  pageNo: number;
  pageSize: number;
  functionTypeId: string;
}

export interface MaintenanceItemSaveParams {
  id?: string; // 存在则视为编辑
  itemName: string;
  inspectionMethod?: string;
  inspectionTool?: string;
  inspectionBanlance?: string;
  judgmentCriteria?: number;
  functionTypeId: string;
  functionTypeName: string;
  standardUpper?: number; // 兼容旧字段
  standardLower?: number; // 兼容旧字段
  standardUpperLimit?: number | string; // 标准上限（支持数值或文本）
  standardLowerLimit?: number | string; // 标准下限（支持数值或文本）
  excutorId?: string;
  excutorName?: string;
  remarks?: string;
}

export function getMaintenanceItemsPage(
  params: MaintenanceItemPageParams
): Promise<ApiResponse<PageResponse<MaintenanceItem>>> {
  return request({
    url: "/manufacturer/eamMaintenanceItems/page",
    method: "get",
    params,
  });
}

export function saveMaintenanceItem(
  data: MaintenanceItemSaveParams
): Promise<ApiResponse<boolean>> {
  return request({
    url: "/manufacturer/eamMaintenanceItems/save",
    method: "post",
    headers: { "Content-Type": "application/json" },
    data,
  });
}

export function getMaintenanceItemDetail(
  id: string
): Promise<ApiResponse<MaintenanceItem>> {
  return request({
    url: "/manufacturer/eamMaintenanceItems/get",
    method: "post",
    headers: { "Content-Type": "application/json" },
    data: { id },
  });
}

export function updateMaintenanceItem(
  data: MaintenanceItemSaveParams & { id: string }
): Promise<ApiResponse<boolean>> {
  return request({
    url: "/manufacturer/eamMaintenanceItems/update",
    method: "post",
    headers: { "Content-Type": "application/json" },
    data,
  });
}

export function deleteMaintenanceItems(
  ids: string[]
): Promise<ApiResponse<boolean>> {
  return request({
    url: "/manufacturer/eamMaintenanceItems/delete",
    method: "post",
    headers: { "Content-Type": "application/json" },
    data: { ids },
  });
}