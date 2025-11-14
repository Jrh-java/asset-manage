# API 开发规范文档

## 概述

本文档定义了项目中API接口的统一开发规范，包括接口响应格式、调用方式、错误处理等标准，确保API的一致性和可维护性。

## 目录结构

```
src/http/api/
├── index.ts          # 统一导出文件
├── types.ts          # 类型定义文件
├── supplier.ts       # 供应商管理API
└── README.md         # 本规范文档
```

## 接口响应格式规范

### 1. 统一响应结构

所有API接口必须遵循以下响应格式：

```typescript
interface ApiResponse<T = any> {
  code: number          // 状态码：200或0表示成功
  message: string       // 响应消息
  result: T            // 业务数据（使用result而非data）
}
```

### 2. 成功状态码

接口成功时支持以下两种状态码：
- `200`: HTTP标准成功状态码
- `0`: 业务层面成功状态码

### 3. 分页响应格式

分页接口的响应数据结构：

```typescript
interface PageResponse<T = any> {
  list: T[]            // 数据列表
  total?: number       // 总条数（优先使用）
  totalCount?: number  // 总条数（兼容字段）
  pageNo?: number      // 当前页码
  pageSize?: number    // 每页条数
}
```

## API调用方式规范

### 1. JSON格式调用

适用于大部分接口，Content-Type为`application/json`：

```typescript
const response = await request.post('/api/supplier/group/create', {
  typeName: '供应商分组名称',
  remark: '备注信息'
})
```

### 2. FormData格式调用

适用于文件上传或特殊需求，Content-Type为`multipart/form-data`：

```typescript
const formData = new FormData()
formData.append('pageNo', '1')
formData.append('pageSize', '10')
formData.append('function', '1')

const response = await request.post('/api/supplier/group/list', formData)
```

## 类型定义规范

### 1. 基础类型

```typescript
// 基础分页参数
interface BasePageParams {
  pageNo: number
  pageSize: number
}

// 通用响应类型
type DataResponse<T> = ApiResponse<T>
type ListResponse<T> = ApiResponse<T[]>
type PageListResponse<T> = ApiResponse<PageResponse<T>>
type OperationSuccessResponse = ApiResponse<{ success: boolean }>
```

### 2. 业务类型

每个业务模块应定义自己的类型：

```typescript
// 供应商分组数据类型
interface SupplierGroupData {
  id: string
  typeName: string
  remark?: string
  createTime?: string
  updateTime?: string
}

// 供应商分组表单数据类型
interface SupplierGroupFormData {
  id?: string
  typeName: string
  remark?: string
}
```

## API函数规范

### 1. 函数命名

- 获取列表：`get{Module}List`
- 获取详情：`get{Module}Detail`
- 创建：`create{Module}`
- 更新：`update{Module}`
- 删除：`delete{Module}`

### 2. 函数实现

```typescript
/**
 * 获取供应商分组列表
 * @param params 分页参数
 * @returns 分组列表响应
 */
export async function getSupplierGroupList(
  params: SupplierGroupPageParams
): Promise<SupplierGroupListResponse> {
  // 使用FormData格式
  const formData = new FormData()
  formData.append('pageNo', params.pageNo.toString())
  formData.append('pageSize', params.pageSize.toString())
  formData.append('function', params.function.toString())
  
  return request.post('/supplier/group/list', formData)
}
```

### 3. 错误处理

API函数应包含适当的错误处理：

```typescript
try {
  const response = await apiFunction(params)
  
  if (response.code === 200 || response.code === 0) {
    // 处理成功响应
    return response.result
  } else {
    // 处理业务错误
    ElMessage.error(response.message || '操作失败')
    throw new Error(response.message)
  }
} catch (error) {
  // 处理网络错误或其他异常
  console.error('API调用失败:', error)
  ElMessage.error('网络请求失败')
  throw error
}
```

## 导入导出规范

### 1. 统一导出

所有API接口和类型通过`src/http/api/index.ts`统一导出：

```typescript
// 导入API函数和类型
import type { SupplierGroupData } from '@/http/api/supplier'
import { API, getSupplierGroupList } from '@/http/api/supplier'

// 使用函数形式
const response1 = await getSupplierGroupList(params)

// 使用对象形式
const response2 = await API.supplier.group.list(params)
```

### 2. 模块化组织

API按业务模块组织，每个模块独立文件：

```typescript
// 供应商管理API集合
export const SupplierAPI = {
  group: {
    create: createSupplierGroup,
    delete: deleteSupplierGroup,
    detail: getSupplierGroupDetail,
    list: getSupplierGroupList,
    update: updateSupplierGroup
  }
}
```

## 最佳实践

### 1. 类型安全

- 所有API函数必须定义明确的参数和返回值类型
- 使用TypeScript泛型提高类型复用性
- 避免使用`any`类型，优先使用`unknown`

### 2. 错误处理

- 统一错误处理机制
- 提供友好的错误提示
- 记录详细的错误日志

### 3. 性能优化

- 合理使用缓存机制
- 避免重复请求
- 实现请求取消功能

### 4. 文档维护

- 及时更新API文档
- 添加详细的注释说明
- 提供使用示例

## 版本历史

- v1.0.0 (2024-01-XX): 初始版本，定义基础API规范
- 后续版本将根据项目需求持续更新完善

## 联系方式

如有疑问或建议，请联系开发团队。