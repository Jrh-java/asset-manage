# 资产管理系统

一个基于 Vue 3 + TypeScript + Element Plus 构建的现代化资产管理后台系统，提供完整的资产管理解决方案。

## ✨ 特性

- 🚀 **现代化技术栈**：基于 Vue 3.5+ + TypeScript + Vite 7+ 构建
- 🎨 **精美UI组件**：使用 Element Plus 组件库，界面美观易用
- 📱 **响应式设计**：支持多种设备尺寸，完美适配移动端
- 🔐 **权限管理**：完整的角色权限体系，支持页面级和按钮级权限控制
- 🎯 **TypeScript**：全面的类型支持，提升开发体验和代码质量
- 📦 **组件化开发**：高度模块化的组件设计，易于维护和扩展
- 🔧 **开发工具**：集成 ESLint、Husky 等开发工具，保证代码质量
- 🌈 **主题定制**：支持多主题切换，满足不同场景需求

## 🛠️ 技术栈

### 核心框架
- **Vue 3.5+** - 渐进式 JavaScript 框架
- **TypeScript** - JavaScript 的超集，提供静态类型检查
- **Vite 7+** - 下一代前端构建工具

### UI 组件库
- **Element Plus** - 基于 Vue 3 的组件库
- **@element-plus/icons-vue** - Element Plus 图标库
- **UnoCSS** - 原子化 CSS 引擎

### 路由和状态管理
- **Vue Router 4** - Vue.js 官方路由管理器
- **Pinia** - Vue 的状态管理库

### 工具库
- **Axios** - HTTP 客户端
- **Day.js** - 轻量级日期处理库
- **Lodash-es** - JavaScript 实用工具库
- **VXE Table** - 功能强大的表格组件
- **NProgress** - 页面加载进度条

### 开发工具
- **ESLint** - 代码质量检查工具
- **Husky** - Git hooks 工具
- **Vitest** - 单元测试框架
- **Sass** - CSS 预处理器

## 📁 项目结构

```
asset-manage/
├── public/                 # 静态资源
│   ├── favicon.ico        # 网站图标
│   ├── app-loading.css    # 首屏加载样式
│   └── detect-ie.js       # IE 浏览器检测
├── src/
│   ├── common/            # 通用模块
│   │   ├── apis/          # 通用接口
│   │   ├── assets/        # 静态资源
│   │   ├── components/    # 通用组件
│   │   ├── composables/   # 组合式函数
│   │   ├── constants/     # 常量定义
│   │   └── utils/         # 工具函数
│   ├── http/              # HTTP 请求配置
│   ├── layouts/           # 布局组件
│   ├── pages/             # 页面组件
│   │   ├── dashboard/     # 仪表盘
│   │   ├── login/         # 登录页面
│   │   ├── demo/          # 示例页面
│   │   └── error/         # 错误页面
│   ├── pinia/             # 状态管理
│   ├── plugins/           # 插件配置
│   ├── router/            # 路由配置
│   ├── App.vue            # 根组件
│   └── main.ts            # 入口文件
├── types/                 # 类型定义
├── tests/                 # 测试文件
└── 配置文件...
```

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd asset-manage

# 安装依赖
pnpm install
```

### 开发

```bash
# 启动开发服务器
pnpm dev
```

### 构建

```bash
# 构建生产环境
pnpm build

# 构建预发布环境
pnpm build:staging

# 预览构建结果
pnpm preview
```

### 代码检查

```bash
# 运行 ESLint 检查并自动修复
pnpm lint

# 运行单元测试
pnpm test
```

## 🎯 核心功能

### 1. 仪表盘
- 资产概览统计
- 数据可视化图表
- 快速操作入口

### 2. 权限管理
- 基于角色的权限控制（RBAC）
- 页面级权限验证
- 按钮级权限控制
- 动态路由生成

### 3. 组件示例
- Element Plus 组件展示
- UnoCSS 样式演示
- VXE Table 表格功能
- 组合式函数示例

### 4. 用户体验
- 响应式布局设计
- 加载状态提示
- 错误页面处理
- 路由缓存优化

## 🔧 配置说明

### 环境变量

项目支持多环境配置，通过 `.env` 文件管理：

- `.env` - 所有环境通用配置
- `.env.development` - 开发环境配置
- `.env.production` - 生产环境配置
- `.env.staging` - 预发布环境配置

### 主要配置项

```bash
# 项目标题
VITE_APP_TITLE = 资产管理系统

# 路由模式 (hash | html5)
VITE_ROUTER_HISTORY = hash
```

## 📝 开发规范

### 代码风格
- 使用 TypeScript 进行开发
- 遵循 Vue 3 Composition API 规范
- 使用 ESLint 进行代码检查
- 组件命名采用 PascalCase
- 文件命名采用 kebab-case

### Git 提交规范
```
type: description

类型说明：
- feat: 新功能
- fix: 修复错误
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构
- test: 测试相关
- chore: 构建过程或辅助工具的变动
```


