# Lead-to-Cash 系统技术文档

**项目名称**: Lead-to-Cash System  
**文档类型**: 技术实施与维护文档  
**适用范围**: 当前 `ltc / lead-to-cash-system` 仓库  
**生成日期**: 2026-04-09  

---

## 1. 文档目标

本文档基于当前仓库实际代码结构整理，面向以下读者：

- 项目交接人员
- 全栈开发人员
- 实施与运维人员
- 需要快速理解系统边界、模块划分、部署方式和数据流的产品/架构人员

本文档重点描述“当前项目实际上是如何实现的”，而不是理想化设计稿。

---

## 2. 项目概述

Lead-to-Cash 是一个覆盖“商机 -> 合同 -> 项目交付 -> 财务回款”的企业经营管理系统。系统围绕销售业务闭环设计，核心目标是把 CRM、合同、项目执行、发票与回款放在一个统一的数据链路中管理。

当前系统已覆盖的主要业务域：

- 客户管理
- 厂商管理
- 商机管理
- 销售合同与采购合同管理
- 项目交付管理
- 发票与收款管理
- 资金交易管理
- 收款账户配置
- 线索来源管理
- 用户与权限管理
- AI 文档处理/知识库相关能力

---

## 3. 仓库结构

项目采用 Monorepo 结构，前后端分别位于 `frontend` 与 `backend`。

```text
lead-to-cash-system/
├── backend/                # NestJS 后端
├── frontend/               # Next.js 前端
├── docs/                   # 中文/英文文档
├── database/               # 数据相关资源
├── docker-compose.yml      # 本地容器编排
└── README.md               # 项目入口说明
```

### 3.1 后端目录

```text
backend/src/
├── ai/                     # AI/知识处理能力
├── audit/                  # 审计模块
├── auth/                   # 登录鉴权/JWT
├── contracts/              # 合同管理
├── customers/              # 客户管理
├── dashboard/              # 仪表盘汇总接口
├── finance/                # 发票、收款、财务分析
├── lead-sources/           # 线索来源
├── milestones/             # 里程碑管理
├── opportunities/          # 商机管理
├── payment-accounts/       # 收款/付款账户
├── prisma/                 # Prisma 服务
├── procurements/           # 投标/采购流程
├── projects/               # 项目交付
├── users/                  # 用户管理
└── vendors/                # 厂商管理
```

### 3.2 前端目录

```text
frontend/src/app/
├── contracts/              # 合同列表、详情、采购合同新建
├── customers/              # 客户页面与弹窗
├── dashboard/              # 仪表盘与分析页
├── delivery/               # 项目交付详情
├── finance/                # 财务首页、发票、资金交易
├── login/                  # 登录
├── opportunities/          # 商机列表、详情、新建
├── settings/               # 系统配置类页面
└── system-design/          # 系统设计展示页
```

---

## 4. 技术栈

## 4.1 前端

- 框架: Next.js `16.1.1`
- 运行时: React `19.2.3`
- 语言: TypeScript
- UI 基础: Radix UI + 自定义 `ui` 组件封装
- 样式: Tailwind CSS 4
- 表单: React Hook Form + Zod
- 提示: Sonner
- 富文本: Tiptap
- 图表: ECharts、Recharts、react-simple-maps

### 4.2 后端

- 框架: NestJS `11.x`
- 语言: TypeScript
- ORM: Prisma `6.19.1`
- 数据库: SQLite
- 鉴权: Passport + JWT
- 文件上传: Multer
- AI 接入: OpenAI SDK + 本地推理服务兼容接入

### 4.3 基础设施

- 容器编排: Docker Compose
- 前端对外端口: `3002`
- 后端容器内端口: `3001`
- 后端宿主机映射端口: `3003`

---

## 5. 当前部署与运行方式

## 5.1 Docker Compose 运行模式

当前 `docker-compose.yml` 的实际运行方式：

- `backend` 采用镜像构建后运行
- `frontend` 采用源码挂载 + `npm run dev` 热更新方式运行

这意味着：

- 前端页面代码改动通常不需要重新 build 镜像
- 后端代码变更通常需要重新编译 `backend/dist` 并重启容器，或重建镜像

### 5.2 Compose 关键配置

```yaml
backend:
  ports:
    - "3003:3001"
  environment:
    - DATABASE_URL=file:./dev.db

frontend:
  ports:
    - "3002:3002"
  command: npm run dev
  volumes:
    - ./frontend/src:/app/src
    - ./frontend/public:/app/public
    - frontend_next_cache:/app/.next
```

### 5.3 本地开发建议

前端：

```bash
cd frontend
npm install
npm run dev
```

后端：

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```

---

## 6. 系统架构说明

系统采用前后端分离架构：

```text
Browser
  ↓
Next.js Frontend (3002)
  ↓ HTTP / JSON
NestJS Backend (3001/3003)
  ↓ Prisma
SQLite (backend/prisma/dev.db)
  ↓
本地上传文件目录 /uploads
```

### 6.1 前端职责

- 页面路由与交互
- 表单验证与引导
- 业务流程编排
- 统一提示与状态展示
- 调用后端 REST API

### 6.2 后端职责

- 业务规则校验
- 数据持久化
- 模块间数据汇总
- 文件上传落盘
- 发票、项目、商机、合同等状态流转

### 6.3 数据层职责

Prisma 负责：

- 模型定义
- 关联查询
- 类型安全
- 数据迁移/同步（当前更多使用 `prisma db push`）

---

## 7. 后端模块说明

后端根模块位于 [app.module.ts](/Users/blossom/Desktop/lead项目/lead-to-cash-system/backend/src/app.module.ts)，当前注册模块如下：

- `CustomersModule`
- `OpportunitiesModule`
- `ContractsModule`
- `MilestonesModule`
- `ProcurementsModule`
- `AuthModule`
- `UsersModule`
- `AuditModule`
- `DashboardModule`
- `ProjectsModule`
- `FinanceModule`
- `VendorsModule`
- `PaymentAccountsModule`
- `AiModule`
- `LeadSourcesModule`

下面按业务域说明。

### 7.1 Auth / Users

职责：

- 登录认证
- JWT 发放与验证
- 用户基本资料与角色管理

典型用途：

- 登录页认证
- 页面访问鉴权
- 合同拟稿人、审批人、销售负责人等人员字段绑定

### 7.2 Customers

职责：

- 客户主数据维护
- 客户联系人信息维护
- 作为商机、合同、发票等上游主体

关键关系：

- 一个客户可关联多个商机
- 一个客户可作为签约客户
- 一个客户可作为最终客户

### 7.3 Vendors

职责：

- 厂商/供应商主数据维护
- 作为商机的合作厂商
- 作为采购合同的关联厂商

近期系统实现特点：

- 采购合同会从“关联销售合同 -> 商机厂商”自动继承厂商
- 采购合同详情页的“签约客户”语义已被改造成“关联厂商”

### 7.4 Opportunities

职责：

- 创建与维护商机
- 管理客户、厂商、业务分类、预算与成本信息
- 作为销售合同的上游来源

字段覆盖较多，包含：

- 项目名称
- 客户
- 商机金额、概率、预计成交日期
- 销售阶段、决策链、竞争对手、销售负责人
- 一级/二级/三级业务分类
- 富文本描述
- 项目预算、商务费用、人力成本、毛利率等

### 7.5 Contracts

职责：

- 管理销售合同和采购合同
- 管理签约客户、最终客户、关联厂商
- 管理合同附件、付款信息、合同条款、分项报价
- 管理里程碑与合同状态流转

合同类型：

- `SALES`
- `PROCUREMENT`

关键特性：

- 销售合同从商机生成
- 采购合同可以关联销售合同
- 采购合同支持从关联合同商机继承厂商与最终客户

### 7.6 Milestones

职责：

- 合同里程碑管理
- 与开票和收款流程联动

典型状态：

- `Pending`
- `Verified`
- `Invoiced`
- `Paid`

### 7.7 Projects

职责：

- 基于已签约合同生成项目
- 管理资源、会议、风险、财务成本
- 提供项目经营健康度数据

关键说明：

- 项目页部分统计依赖合同、发票、回款、成本字段汇总
- 当前前端已做空值兜底，允许项目在未正确关联合同时也能打开页面

### 7.8 Finance

职责：

- 发票创建、作废、状态流转
- 收款记录录入
- 发票电子回单上传
- 项目经营健康度分析
- 财务首页汇总统计

近期实现要点：

- 发票创建时会自动带上 `projectId`
- 项目详情页查询发票时已兼容按 `contractId` 回填历史数据
- 收款编号生成增加了并发重试机制，避免唯一键冲突

### 7.9 Procurements

职责：

- 投标/采购过程记录
- 与商机、厂商、费用、保证金等信息联动

近期实现要点：

- 投标管理中的“保证金是否退回”已支持后端保存
- 页面文案中“附件文件”等名称已被按业务语义逐步调整

### 7.10 Payment Accounts

职责：

- 公司收款/付款账户维护
- 合同、发票、收款等流程中复用账户信息

### 7.11 Dashboard

职责：

- 聚合首页仪表盘统计
- 输出财务、项目、发票、账龄、项目经营健康度等面板数据

### 7.12 AI

职责：

- 文档解析
- 知识处理
- 嵌入/模型推理相关能力

当前注意事项：

- `pdf-parse` 已改为按需加载，避免服务启动阶段因 PDF 依赖导致直接崩溃

---

## 8. 前端页面模块说明

### 8.1 商机管理

主要页面：

- 商机列表 `/opportunities`
- 新建商机 `/opportunities/new`
- 商机详情 `/opportunities/[id]`

功能：

- 选择已有客户或新增客户
- 选择已有厂商或新增厂商
- 商机详情多标签管理
- 基于商机生成销售合同
- 投标管理、保证金、投标文件、结果登记

近期实现：

- 客户与厂商选择已支持下拉内搜索
- 商机详情页已对齐新建商机页字段结构

### 8.2 合同管理

主要页面：

- 合同列表 `/contracts`
- 合同详情 `/contracts/[id]`
- 新建采购合同 `/contracts/procurement/new`

功能：

- 树形/列表两种合同视图
- 销售合同与采购合同联动展示
- 合同详情编辑
- 签约客户/关联厂商选择
- 生成/同步项目交付

近期实现：

- 合同列表已增加“最终客户”和“签约客户”分列展示
- 合同详情页签约客户下拉已支持顶部搜索
- 采购合同详情页“签约客户”已改为“关联厂商”

### 8.3 项目交付

主要页面：

- 项目详情 `/delivery/[id]`

功能：

- 项目概览
- 财务运营
- 团队分配
- 沟通计划
- 风险跟踪
- 里程碑监控

近期实现：

- 页面已补充对缺失 `contract` 的空值兜底
- 相关发票支持显示按合同回填的历史数据

### 8.4 财务管理

主要页面：

- 财务首页 `/finance`
- 发票列表 `/finance/invoices`
- 发票详情 `/finance/invoices/[id]`
- 新建发票 `/finance/invoices/new`
- 资金交易 `/finance/funds`
- 新建资金交易 `/finance/funds/new`

功能：

- 发票查看、作废、确认开具
- 收款录入与回单上传
- 项目经营健康度分析
- 资金流向配置

近期实现：

- 全局 toast 时长已统一延长
- 新建资金交易页成功/失败提示已改为 toast，不再使用 alert
- 发票详情页“下载PDF”按钮已接通为下载电子回单

### 8.5 Settings

主要页面：

- 用户管理
- 厂商管理
- 收款账户配置
- 线索来源
- 知识库管理

---

## 9. 数据库设计概要

数据库定义位于 [schema.prisma](/Users/blossom/Desktop/lead项目/lead-to-cash-system/backend/prisma/schema.prisma)，当前数据库提供者为 SQLite。

### 9.1 关键模型

#### Customer

保存客户主体信息、联系人、行业、规模、城市等。

#### Vendor

保存厂商/供应商信息，可与商机关联，也可作为采购合同的厂商主体。

#### Opportunity

商机核心模型，包含：

- 客户
- 最终客户
- 金额、概率、状态
- 销售与业务分类信息
- 富文本描述
- 财务预算字段
- 厂商多对多关系

#### Contract

合同核心模型，兼容销售合同与采购合同。

重要字段包括：

- `contractType`
- `opportunityId`
- `signingCustomerId`
- `vendorId`
- `relatedSalesContractId`
- `endCustomerId`
- `totalContractValue`
- `wonPrice`
- `paymentAccount`
- `riskAssessment`

#### Milestone

里程碑与开票、验收、付款联动。

#### Project

项目执行实体，与合同 1:1 或近似 1:1 关系。

#### Invoice / Payment

财务结算链路核心模型：

- 发票支持关联合同、项目、里程碑
- 收款支持关联发票

### 9.2 当前数据库特点

- 开发环境默认 `file:./dev.db`
- 当前大量 schema 变更依赖 `prisma db push`
- 运行中需注意容器内 `schema.prisma` 与数据库文件的同步问题

---

## 10. 关键业务链路

### 10.1 商机 -> 销售合同

1. 创建商机
2. 填写客户、厂商、业务分类、金额等
3. 商机成熟后生成销售合同
4. 合同继承商机客户、金额、厂商联系人等信息

### 10.2 销售合同 -> 采购合同

1. 从销售合同发起新建采购合同
2. 自动带出关联合同
3. 自动继承最终客户
4. 自动尝试从“关联合同商机厂商”带出关联厂商

### 10.3 合同 -> 项目交付

1. 合同状态推进为签署完成
2. 调用“生成/同步项目交付”
3. 生成对应项目
4. 项目使用合同、里程碑、财务字段作为上游数据源

### 10.4 里程碑 -> 发票 -> 收款

1. 里程碑验收
2. 财务根据里程碑开票
3. 发票生成时自动关联项目与合同
4. 录入收款
5. 发票状态根据已收金额流转

---

## 11. API 风格与约定

系统 API 以 REST 风格为主，前端通过统一 `api` 工具调用。

典型接口路径：

- `/customers`
- `/vendors`
- `/opportunities`
- `/contracts`
- `/projects`
- `/finance/invoices`
- `/finance/payments`
- `/finance/dashboard`

接口特点：

- 以 JSON 为主
- 上传文件使用 `multipart/form-data`
- JWT 鉴权保护大部分接口

---

## 12. 当前实现中的重要约束与注意事项

### 12.1 前端热更新模式

当前 Docker 前端不是静态产物，而是源码挂载 + `next dev` 模式。

优点：

- 页面改动实时生效

注意：

- 新增依赖或配置变更时，仍可能需要重新构建容器

### 12.2 后端部署方式

当前实际维护中常见做法是：

1. 本地执行 `npm run build`
2. 将 `backend/dist` 同步到容器
3. 重启后端容器

这种方式适合快速修复，但长期建议补充标准化发布脚本。

### 12.3 SQLite 作为默认数据库

优点：

- 开发门槛低

风险：

- 并发能力有限
- 对生产环境支撑有限

建议：

- 生产环境迁移到 PostgreSQL/MySQL

### 12.4 历史数据兼容

系统当前已存在多处“新逻辑兼容旧数据”的实现，例如：

- 发票只关联合同、未关联项目的历史数据回填
- 采购合同厂商继承逻辑兼容商机无厂商场景
- 项目交付页兼容缺失合同关联的数据

---

## 13. 已落地的重要修复记录

以下是当前仓库近期已体现的重要实现与修复方向：

- 前端 Docker 改为热更新源码挂载模式
- Prisma schema 与 SQLite 结构不同步问题已被多次修复
- `pdf-parse` 改为按需加载，避免后端启动崩溃
- 发票创建会自动补 `projectId`
- 项目发票列表已兼容按 `contractId` 找历史发票
- 收款编号生成已加唯一约束冲突重试
- 商机详情“商机详情”Tab 已与新建商机页对齐
- 采购合同详情页已将“签约客户”替换为“关联厂商”
- 合同列表增加“最终客户”和“签约客户”列
- 多处下拉选择已增加内嵌搜索框
- 财务首页项目经营健康度已在“回款进度”中补充成本指标

---

## 14. 运维与排障建议

### 14.1 页面改了但浏览器没变化

优先检查：

- 是否仍在使用旧 Docker 前端产物
- 当前前端容器是否是源码挂载 dev 模式
- 浏览器是否缓存，需要硬刷新

### 14.2 后端接口 500

优先检查：

- Prisma schema 是否和数据库同步
- 容器中使用的 schema 是否与本地一致
- 新增字段是否已 `db push`

### 14.3 某些数据“看起来丢了”

常见原因不是数据真丢，而是：

- 查询条件只查 `projectId`，没有兼容 `contractId`
- 页面依赖字段为空
- 前端旧包未更新

### 14.4 文件下载/上传问题

需检查：

- 后端 `/uploads` 路径是否存在
- 容器挂载权限
- 前端是否使用了正确的 API 域名

---

## 15. 后续建议

### 15.1 技术层面

- 为关键页面补充统一错误边界
- 为财务、合同、项目模块补充接口级测试
- 为高频修复流程补充发布脚本
- 引入标准化迁移流程，减少仅靠 `db push`

### 15.2 文档层面

建议将本文档继续拆分为：

- 模块级接口文档
- 前端页面说明书
- 发布运维手册
- 常见问题排障手册

---

## 16. 文档结论

当前 `ltc / lead-to-cash-system` 仓库已经形成了一个可运行的业务闭环系统，覆盖商机、合同、项目、财务四大核心域。系统最大的技术特点是：

- 前后端均采用 TypeScript
- 业务实体关系清晰，合同与项目、发票关联紧密
- 前端页面开发速度快，适合高频业务调整
- 当前运行方式更偏“实施型项目快速迭代”，后续可继续朝标准化工程化收敛

本文档可作为当前仓库交接、实施、维护与二次开发的基础参考文档。
