import { request } from "../axios"

// 部门节点数据结构
export interface DepartmentNode {
  key: string
  value: string
  title: string
  isLeaf: boolean
  id: string
  parentId: string
  departName: string
  orgCode: string
  children: DepartmentNode[]
}

// 部门查询响应结构
export interface DepartmentResponse {
  success: boolean
  message: string
  code: number
  result: DepartmentNode[]
  timestamp: number
}

// 人员信息数据结构
export interface UserInfo {
  post: string
  phone: string
  departId: string
  userId: string
  departName: string
  realname: string
}

// 人员查询响应结构
export interface UserResponse {
  success: boolean
  message: string
  code: number
  result: {
    records: UserInfo[]
    total: number
    size: number
    current: number
    pages: number
  }
  timestamp: number
}

// 人员查询参数
export interface UserQueryParams {
  orgCode: string
  column?: string
  order?: string
  pageNo?: number
  pageSize?: number
}

/**
 * 部门查询接口
 * @param pid 父部门ID，不传时查询顶级部门
 * @returns 部门树数据
 */
export function queryDepartAndPostTreeSync(pid?: string) {
  const params = pid ? { pid } : {}
  return request<DepartmentResponse>({
    url: "/sys/sysDepart/queryDepartAndPostTreeSync",
    method: "GET",
    params
  })
}

/**
 * 人员查询接口
 * @param params 查询参数
 * @returns 人员列表数据
 */
export function queryByOrgCodeForAddressList(params: UserQueryParams) {
  return request<UserResponse>({
    url: "/sys/user/queryByOrgCodeForAddressList",
    method: "GET",
    params
  })
}