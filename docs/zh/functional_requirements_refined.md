<<<<<<< HEAD
## 4. 功能需求详解（精炼版）

### 4.1 商业机会管理模块 (Opportunities)

**模块概述**: 提供销售线索和商机的全生命周期管理，支持销售漏斗管理、跟进记录等功能。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-OPP-001 | 创建商机 | 高 | SALES, MANAGER | 创建新商机，填写标题、客户、预计金额、签约日期等信息，系统自动生成编号 |
| FR-OPP-002 | 编辑商机 | 高 | 负责人，MANAGER | 修改商机信息，系统记录审计日志，已关闭商机不可编辑 |
| FR-OPP-003 | 更新销售阶段 | 高 | SALES, MANAGER | 更新商机阶段（New→Contacted→Proposal→Negotiation→Won/Lost），Won 状态可创建合同 |
| FR-OPP-004 | 添加跟进记录 | 中 | SALES | 记录客户跟进情况（方式、时间、内容、下一步计划），支持附件上传 |
| FR-OPP-005 | 商机列表与筛选 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤数据 |
| FR-OPP-006 | 商机关闭 | 高 | SALES, MANAGER | 关闭商机为 Won/Lost 状态，Lost 需填写原因，Won 触发合同创建功能 |

#### 关键业务规则
- 商机标题、预计金额、客户、签约日期为必填项
- 预计金额必须 > 0，赢单概率 0-100%
- 只有 Won 状态的商机才能创建合同
- Lost 状态必须填写输单原因
- 销售代表仅查看本人商机，MANAGER 可查看本部门

#### 数据实体
**Opportunity**: id, opp_number, title, customer_id, amount, win_rate, stage, status, close_date, owner_id, source, description, lost_reason, timestamps

---

### 4.2 合同全生命周期管理模块 (Contracts)

**模块概述**: 提供合同起草、审批、签署到执行监控的全流程管理，支持里程碑定义、风险评估。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-CON-001 | 创建合同 | 高 | SALES, MANAGER | 从 Won 商机创建合同，自动带入商机信息，填写金额、日期等条款 |
| FR-CON-002 | 定义里程碑 | 高 | SALES, PM | 定义收款里程碑（名称、金额、验收标准），总额必须等于合同金额 |
| FR-CON-003 | 风险评估 | 中 | SALES, PM | 填写合同风险（类别、等级、描述、应对措施），高风险需额外审批 |
| FR-CON-004 | 提交审批 | 高 | SALES | 提交合同审批，验证完整性（信息、里程碑、风险评估、附件），状态变更为 Pending |
| FR-CON-005 | 审批合同 | 高 | MANAGER, FINANCE | 审批人查看合同详情，选择批准/驳回（需原因），记录审批意见 |
| FR-CON-006 | 签署合同 | 高 | SALES | 上传签署件，确认签署，状态变更为 Signed，**自动创建关联项目** |
| FR-CON-007 | 合同变更 | 中 | SALES, PM | 提交变更申请（类型、原因、内容），重大变更（金额>10%）需重新审批 |
| FR-CON-008 | 合同列表 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤 |

#### 关键业务规则
- 只有 Won 状态商机可创建合同
- 合同编号格式：CON-YYYY-XXXX，必须唯一
- 里程碑金额总和 = 合同总额
- 合同签署后基本信息锁定，不可修改
- 签署操作自动触发项目创建
- 合同状态流：Draft → Pending → Approved → Signed

#### 数据实体
**Contract**: id, contract_number, name, customer_id, opp_id, total_amount, status, start_date, end_date, payment_terms, owner_id, approval_info, timestamps

**Milestone**: id, contract_id, name, amount, due_date, acceptance_criteria, status(Pending/Verified/Invoiced/Paid), verified_at, invoice_id, timestamps

---

### 4.3 项目交付管理模块 (Projects)

**模块概述**: 提供项目全生命周期管理，支持团队组建、任务分配、进度跟踪、里程碑验证。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-PRO-001 | 项目自动创建 | 高 | 系统 | 合同签署时自动创建项目，同步合同名称、客户、里程碑、预算 |
| FR-PRO-002 | 团队组建 | 高 | PM | 添加项目成员，设置角色、投入时间、费率，系统计算人力成本 |
| FR-PRO-003 | 任务管理 | 中 | PM, 成员 | 创建任务（名称、描述、负责人、日期、优先级），成员更新状态和工时 |
| FR-PRO-004 | 里程碑验证 | 高 | PM | 上传验收材料，验证里程碑状态为 Verified，**触发开票通知** |
| FR-PRO-005 | 进度跟踪 | 中 | PM, 成员 | 填写工时，更新完成百分比，系统计算成本偏差、利润率，超差预警 |
| FR-PRO-006 | 风险管理 | 中 | PM, 成员 | 记录项目风险（描述、等级、概率、影响、措施），跟踪高风险项 |
| FR-PRO-007 | 文档管理 | 中 | 成员 | 上传项目文档（类型、版本），支持下载、预览、版本管理 |
| FR-PRO-008 | 项目列表 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤 |

#### 关键业务规则
- 项目由合同签署自动触发创建，状态 Initialization
- 里程碑验证必须上传验收材料（验收单、会议纪要等）
- 验证后里程碑状态：Pending → Verified，触发财务开票通知
- 成本偏差 > 10% 触发预警
- 项目状态流：Initialization → Execution → Completed/Cancelled

#### 数据实体
**Project**: id, name, customer_id, contract_id, pm_id, status, budget, start_date, end_date, completion_pct, timestamps

**ProjectMember**: id, project_id, user_id, role, allocation_pct, rate, start_date, end_date, timestamps

**Task**: id, project_id, name, description, assignee_id, start_date, due_date, priority, status, estimated_hours, actual_hours, timestamps

---

### 4.4 财务管理模块 (Finance)

**模块概述**: 提供发票管理、收款管理、财务核销、财务报表功能，确保财务流程规范准确。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-FIN-001 | 基于里程碑开票 | 高 | FINANCE | 从 Verified 里程碑生成发票，自动带入客户、金额，状态更新为 Invoiced |
| FR-FIN-002 | 手工开票 | 中 | FINANCE | 手动创建发票（客户、金额、税率），用于非标准场景 |
| FR-FIN-003 | 发票编辑与作废 | 高 | FINANCE | Draft 状态可编辑删除，已发送发票需作废（填原因），恢复里程碑状态 |
| FR-FIN-004 | 上传电子回单 | 高 | FINANCE | 上传发票 PDF 回单，支持下载预览，保留历史版本 |
| FR-FIN-005 | 记录收款 | 高 | FINANCE | 录入收款（金额、日期、方式、账户），支持分批收款，自动更新发票和里程碑状态 |
| FR-FIN-006 | 收款核销 | 高 | FINANCE | 系统自动核销收款与发票，支持手动调整和红字冲销 |
| FR-FIN-007 | 财务报表 | 高 | FINANCE, 管理层 | 生成收入、应收、账龄、回款率报表，支持导出 Excel/PDF |
| FR-FIN-008 | 发票列表 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤 |

#### 关键业务规则
- 只有 Verified 状态里程碑可开票
- 发票金额 = 里程碑金额
- 收款 ≥ 发票金额时，发票状态：Sent → Paid，里程碑状态：Verified → Paid
- Draft 发票可直接编辑，已发送发票需先作废
- 支持分批收款和部分核销

#### 数据实体
**Invoice**: id, invoice_number, customer_id, contract_id, milestone_id, amount, tax_rate, tax_total, type, issue_date, status(Draft/Sent/Paid/Cancelled), paid_amount, timestamps

**Payment**: id, invoice_id, amount, payment_date, method, payer_account, payee_account, operator_id, timestamps

**PaymentAccount**: id, name, bank_name, account_number, type, status, timestamps

---

### 4.5 采购与招投标管理模块 (Procurement)

**模块概述**: 提供招投标管理和采购管理能力，支持投标记录、任务分配、结果跟踪。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-PRO-001 | 创建投标 | 中 | SALES, 采购 | 记录投标信息（项目、客户、招标编号、截止日、金额、保证金），上传招标文件 |
| FR-PRO-002 | 任务分配 | 中 | 负责人 | 分配投标任务（技术标书/商务报价/资质文件），设置负责人和截止日 |
| FR-PRO-003 | 结果跟踪 | 中 | 负责人 | 记录投标结果（中标/未中标/待定），填写中标金额或未中标原因 |

#### 关键业务规则
- 投标截止日 > 当前日期
- 必须上传招标文件
- 中标后自动创建关联商机

#### 数据实体
**Tender**: id, project_name, customer_name, tender_number, deadline, estimated_amount, bid_bond, owner_id, status, result, winning_amount, timestamps

---

### 4.6 客户管理模块 (Customers)

**模块概述**: 提供客户信息管理能力，确保客户数据准确性和唯一性。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-CUS-001 | 创建客户 | 高 | SALES, 运营 | 填写客户信息（名称、税号、地址、联系人、电话、邮箱、行业），系统查重 |
| FR-CUS-002 | 编辑客户 | 高 | 负责人，ADMIN | 修改客户信息，税号不可修改，记录审计日志 |
| FR-CUS-003 | 客户列表 | 高 | 所有用户 | 支持筛选（名称、行业、来源、地区）、分页、导出 |

#### 关键业务规则
- 客户名称、税号为必填项
- 纳税人识别号必须唯一
- 税号不可修改

#### 数据实体
**Customer**: id, customer_number, name, tax_id, address, contact, phone, email, industry, source, owner_id, status, timestamps

---

### 4.7 用户与权限管理模块 (Users & Permissions)

**模块概述**: 提供用户账号管理、角色配置、权限分配，确保系统访问安全合规。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-USR-001 | 创建用户 | 高 | ADMIN | 创建用户账号（用户名、密码、姓名、邮箱、手机、角色、部门），密码加密存储 |
| FR-USR-002 | 用户登录 | 高 | 所有用户 | 输入用户名密码，验证通过后返回 JWT Token（有效期 7 天），记录登录日志 |
| FR-USR-003 | 角色权限配置 | 高 | ADMIN | 配置角色权限，立即生效，管理员角色权限不可修改 |

#### 关键业务规则
- 用户名必须唯一，密码长度 ≥ 8 位
- 密码错误 5 次锁定账号
- Token 有效期 7 天
- 权限变更立即生效

#### 数据实体
**User**: id, username, password (encrypted), name, email, phone, role_id, department, status(Active/Disabled/Locked), timestamps, last_login

**Role**: id, name, description, permissions (JSON), timestamps

---

### 4.8 仪表盘与数据分析模块 (Dashboard & Analytics)

**模块概述**: 提供数据可视化和分析能力，支持数据驱动决策。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-DAS-001 | 销售仪表盘 | 高 | SALES, MANAGER | 显示商机数、预计金额、赢单率、回款金额，销售漏斗图、趋势图、待办列表 |
| FR-DAS-002 | 项目仪表盘 | 高 | PM, 管理层 | 显示项目数、完工数、平均利润率、资源投入，状态分布图、进度图、风险预警 |
| FR-DAS-003 | 财务仪表盘 | 高 | FINANCE, 管理层 | 显示开票金额、回款金额、应收余额、逾期金额，回款趋势图、账龄分析、待开票列表 |

#### 关键业务规则
- 数据实时计算
- 按用户角色显示不同数据
- 支持定时刷新

---

## 5. 数据需求（精炼版）

### 5.1 数据库设计原则

1. **范式化**: 遵循 3NF，减少冗余
2. **索引优化**: 查询字段建立索引
3. **外键约束**: 保证数据完整性
4. **审计字段**: 所有表包含 created_at, updated_at, created_by, updated_by
5. **软删除**: 使用 status 字段代替物理删除

### 5.2 核心数据实体关系

```
User (1) ── (M) Opportunity
Customer (1) ── (M) Opportunity
Opportunity (1) ── (1) Contract
Contract (1) ── (M) Milestone
Contract (1) ── (1) Project
Project (1) ── (M) ProjectMember
Project (1) ── (M) Task
Milestone (1) ── (1) Invoice
Invoice (1) ── (M) Payment
Customer (1) ── (M) Invoice
User (1) ── (M) Payment (as operator)
```

### 5.3 数据迁移

- 提供 Excel 导入模板
- 导入前数据校验和清洗
- 迁移前备份原数据
- 失败可回滚

---

## 6. 接口需求（精炼版）

### 6.1 API 设计规范

| 项目 | 规范 |
|------|------|
| 基础路径 | `/api` |
| 认证方式 | JWT Bearer Token (Header: Authorization: Bearer <token>) |
| 数据格式 | JSON (Content-Type: application/json) |
| 字符编码 | UTF-8 |
| 版本控制 | URL 路径版本化 `/api/v1/...` |
| 响应格式 | `{ success: boolean, data: any, message?: string }` |
| 错误处理 | HTTP 状态码 + 错误信息 |

### 6.2 核心 API 端点

#### 认证模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/auth/login` | POST | 用户登录 { username, password } | ❌ |
| `/api/auth/logout` | POST | 用户登出 | ✅ |
| `/api/auth/profile` | GET | 获取当前用户信息 | ✅ |

#### 商机模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/opportunities` | GET | 获取商机列表（支持筛选、分页） | ✅ |
| `/api/opportunities` | POST | 创建商机 | ✅ |
| `/api/opportunities/:id` | GET | 获取商机详情 | ✅ |
| `/api/opportunities/:id` | PUT | 更新商机 | ✅ |
| `/api/opportunities/:id/stage` | PUT | 更新销售阶段 { stage, reason } | ✅ |
| `/api/opportunities/:id/followups` | POST | 添加跟进记录 | ✅ |
| `/api/opportunities/:id/close` | PUT | 关闭商机 { status: Won/Lost, reason } | ✅ |

#### 合同模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/contracts` | GET | 获取合同列表 | ✅ |
| `/api/contracts` | POST | 创建合同 | ✅ |
| `/api/contracts/:id` | GET | 获取合同详情 | ✅ |
| `/api/contracts/:id/milestones` | POST | 添加里程碑 | ✅ |
| `/api/contracts/:id/submit` | PUT | 提交审批 | ✅ |
| `/api/contracts/:id/approve` | PUT | 审批合同 { approved: boolean, comment } | ✅ |
| `/api/contracts/:id/sign` | PUT | 确认签署（上传签署件） | ✅ |

#### 项目模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/projects` | GET | 获取项目列表 | ✅ |
| `/api/projects/:id` | GET | 获取项目详情 | ✅ |
| `/api/projects/:id/members` | POST | 添加项目成员 | ✅ |
| `/api/projects/:id/tasks` | POST | 创建任务 | ✅ |
| `/api/projects/:id/milestones/:mid/verify` | PUT | 验证里程碑（上传验收材料） | ✅ |
| `/api/projects/:id/progress` | PUT | 更新项目进度 { completion_pct } | ✅ |

#### 财务模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/finance/invoices` | GET | 获取发票列表 | ✅ |
| `/api/finance/invoices` | POST | 创建发票 | ✅ |
| `/api/finance/invoices/:id` | GET | 获取发票详情 | ✅ |
| `/api/finance/invoices/:id/cancel` | PUT | 作废发票 { reason } | ✅ |
| `/api/finance/invoices/:id/receipt` | POST | 上传电子回单 | ✅ |
| `/api/finance/invoices/:id/payments` | POST | 记录收款 { amount, date, method, ... } | ✅ |
| `/api/finance/reports` | GET | 生成财务报表 { type, dateRange, ... } | ✅ |

#### 客户模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/customers` | GET | 获取客户列表 | ✅ |
| `/api/customers` | POST | 创建客户 | ✅ |
| `/api/customers/:id` | GET | 获取客户详情 | ✅ |
| `/api/customers/:id` | PUT | 更新客户 | ✅ |

#### 用户模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/users` | GET | 获取用户列表 | ✅ |
| `/api/users` | POST | 创建用户 | ✅ |
| `/api/roles` | GET | 获取角色列表 | ✅ |
| `/api/roles/:id/permissions` | PUT | 配置角色权限 | ✅ |

#### 仪表盘模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/dashboard/sales` | GET | 获取销售仪表盘数据 | ✅ |
| `/api/dashboard/projects` | GET | 获取项目仪表盘数据 | ✅ |
| `/api/dashboard/finance` | GET | 获取财务仪表盘数据 | ✅ |

### 6.3 外部接口

| 接口类型 | 用途 | 协议/平台 | 必需性 |
|----------|------|-----------|--------|
| 邮件服务 | 系统通知、审批提醒 | SMTP | 必需 |
| 短信服务 | 重要告警、验证码 | 阿里云/腾讯云 | 可选 |
| 对象存储 | 文件存储 | AWS S3/阿里云 OSS | 可选（开发环境使用本地存储） |

### 6.4 文件上传接口

所有文件上传统一使用以下端点：

```
POST /api/uploads
Content-Type: multipart/form-data

Parameters:
- file: 文件
- module: 模块标识 (opportunities/contracts/projects/finance)
- entityId: 关联实体 ID

Response:
{
  success: true,
  data: {
    fileId: "xxx",
    fileName: "xxx.pdf",
    fileSize: 12345,
    url: "/uploads/xxx.pdf"
  }
}
```

**限制**:
- 最大文件大小：50MB
- 支持格式：PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, JPG, PNG
- 存储路径：`uploads/{module}/{entityId}/{filename}`

---

**文档版本**: 1.1 (精炼版)  
**更新日期**: 2026-03-11  
**说明**: 本文档为功能需求文档的精炼版本，保留了核心功能需求、业务规则、数据实体和 API 接口定义，适用于快速查阅和开发参考。
=======
## 4. 功能需求详解（精炼版）

### 4.1 商业机会管理模块 (Opportunities)

**模块概述**: 提供销售线索和商机的全生命周期管理，支持销售漏斗管理、跟进记录等功能。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-OPP-001 | 创建商机 | 高 | SALES, MANAGER | 创建新商机，填写标题、客户、预计金额、签约日期等信息，系统自动生成编号 |
| FR-OPP-002 | 编辑商机 | 高 | 负责人，MANAGER | 修改商机信息，系统记录审计日志，已关闭商机不可编辑 |
| FR-OPP-003 | 更新销售阶段 | 高 | SALES, MANAGER | 更新商机阶段（New→Contacted→Proposal→Negotiation→Won/Lost），Won 状态可创建合同 |
| FR-OPP-004 | 添加跟进记录 | 中 | SALES | 记录客户跟进情况（方式、时间、内容、下一步计划），支持附件上传 |
| FR-OPP-005 | 商机列表与筛选 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤数据 |
| FR-OPP-006 | 商机关闭 | 高 | SALES, MANAGER | 关闭商机为 Won/Lost 状态，Lost 需填写原因，Won 触发合同创建功能 |

#### 关键业务规则
- 商机标题、预计金额、客户、签约日期为必填项
- 预计金额必须 > 0，赢单概率 0-100%
- 只有 Won 状态的商机才能创建合同
- Lost 状态必须填写输单原因
- 销售代表仅查看本人商机，MANAGER 可查看本部门

#### 数据实体
**Opportunity**: id, opp_number, title, customer_id, amount, win_rate, stage, status, close_date, owner_id, source, description, lost_reason, timestamps

---

### 4.2 合同全生命周期管理模块 (Contracts)

**模块概述**: 提供合同起草、审批、签署到执行监控的全流程管理，支持里程碑定义、风险评估。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-CON-001 | 创建合同 | 高 | SALES, MANAGER | 从 Won 商机创建合同，自动带入商机信息，填写金额、日期等条款 |
| FR-CON-002 | 定义里程碑 | 高 | SALES, PM | 定义收款里程碑（名称、金额、验收标准），总额必须等于合同金额 |
| FR-CON-003 | 风险评估 | 中 | SALES, PM | 填写合同风险（类别、等级、描述、应对措施），高风险需额外审批 |
| FR-CON-004 | 提交审批 | 高 | SALES | 提交合同审批，验证完整性（信息、里程碑、风险评估、附件），状态变更为 Pending |
| FR-CON-005 | 审批合同 | 高 | MANAGER, FINANCE | 审批人查看合同详情，选择批准/驳回（需原因），记录审批意见 |
| FR-CON-006 | 签署合同 | 高 | SALES | 上传签署件，确认签署，状态变更为 Signed，**自动创建关联项目** |
| FR-CON-007 | 合同变更 | 中 | SALES, PM | 提交变更申请（类型、原因、内容），重大变更（金额>10%）需重新审批 |
| FR-CON-008 | 合同列表 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤 |

#### 关键业务规则
- 只有 Won 状态商机可创建合同
- 合同编号格式：CON-YYYY-XXXX，必须唯一
- 里程碑金额总和 = 合同总额
- 合同签署后基本信息锁定，不可修改
- 签署操作自动触发项目创建
- 合同状态流：Draft → Pending → Approved → Signed

#### 数据实体
**Contract**: id, contract_number, name, customer_id, opp_id, total_amount, status, start_date, end_date, payment_terms, owner_id, approval_info, timestamps

**Milestone**: id, contract_id, name, amount, due_date, acceptance_criteria, status(Pending/Verified/Invoiced/Paid), verified_at, invoice_id, timestamps

---

### 4.3 项目交付管理模块 (Projects)

**模块概述**: 提供项目全生命周期管理，支持团队组建、任务分配、进度跟踪、里程碑验证。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-PRO-001 | 项目自动创建 | 高 | 系统 | 合同签署时自动创建项目，同步合同名称、客户、里程碑、预算 |
| FR-PRO-002 | 团队组建 | 高 | PM | 添加项目成员，设置角色、投入时间、费率，系统计算人力成本 |
| FR-PRO-003 | 任务管理 | 中 | PM, 成员 | 创建任务（名称、描述、负责人、日期、优先级），成员更新状态和工时 |
| FR-PRO-004 | 里程碑验证 | 高 | PM | 上传验收材料，验证里程碑状态为 Verified，**触发开票通知** |
| FR-PRO-005 | 进度跟踪 | 中 | PM, 成员 | 填写工时，更新完成百分比，系统计算成本偏差、利润率，超差预警 |
| FR-PRO-006 | 风险管理 | 中 | PM, 成员 | 记录项目风险（描述、等级、概率、影响、措施），跟踪高风险项 |
| FR-PRO-007 | 文档管理 | 中 | 成员 | 上传项目文档（类型、版本），支持下载、预览、版本管理 |
| FR-PRO-008 | 项目列表 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤 |

#### 关键业务规则
- 项目由合同签署自动触发创建，状态 Initialization
- 里程碑验证必须上传验收材料（验收单、会议纪要等）
- 验证后里程碑状态：Pending → Verified，触发财务开票通知
- 成本偏差 > 10% 触发预警
- 项目状态流：Initialization → Execution → Completed/Cancelled

#### 数据实体
**Project**: id, name, customer_id, contract_id, pm_id, status, budget, start_date, end_date, completion_pct, timestamps

**ProjectMember**: id, project_id, user_id, role, allocation_pct, rate, start_date, end_date, timestamps

**Task**: id, project_id, name, description, assignee_id, start_date, due_date, priority, status, estimated_hours, actual_hours, timestamps

---

### 4.4 财务管理模块 (Finance)

**模块概述**: 提供发票管理、收款管理、财务核销、财务报表功能，确保财务流程规范准确。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-FIN-001 | 基于里程碑开票 | 高 | FINANCE | 从 Verified 里程碑生成发票，自动带入客户、金额，状态更新为 Invoiced |
| FR-FIN-002 | 手工开票 | 中 | FINANCE | 手动创建发票（客户、金额、税率），用于非标准场景 |
| FR-FIN-003 | 发票编辑与作废 | 高 | FINANCE | Draft 状态可编辑删除，已发送发票需作废（填原因），恢复里程碑状态 |
| FR-FIN-004 | 上传电子回单 | 高 | FINANCE | 上传发票 PDF 回单，支持下载预览，保留历史版本 |
| FR-FIN-005 | 记录收款 | 高 | FINANCE | 录入收款（金额、日期、方式、账户），支持分批收款，自动更新发票和里程碑状态 |
| FR-FIN-006 | 收款核销 | 高 | FINANCE | 系统自动核销收款与发票，支持手动调整和红字冲销 |
| FR-FIN-007 | 财务报表 | 高 | FINANCE, 管理层 | 生成收入、应收、账龄、回款率报表，支持导出 Excel/PDF |
| FR-FIN-008 | 发票列表 | 高 | 所有用户 | 支持多条件筛选、排序、分页、导出，按权限过滤 |

#### 关键业务规则
- 只有 Verified 状态里程碑可开票
- 发票金额 = 里程碑金额
- 收款 ≥ 发票金额时，发票状态：Sent → Paid，里程碑状态：Verified → Paid
- Draft 发票可直接编辑，已发送发票需先作废
- 支持分批收款和部分核销

#### 数据实体
**Invoice**: id, invoice_number, customer_id, contract_id, milestone_id, amount, tax_rate, tax_total, type, issue_date, status(Draft/Sent/Paid/Cancelled), paid_amount, timestamps

**Payment**: id, invoice_id, amount, payment_date, method, payer_account, payee_account, operator_id, timestamps

**PaymentAccount**: id, name, bank_name, account_number, type, status, timestamps

---

### 4.5 采购与招投标管理模块 (Procurement)

**模块概述**: 提供招投标管理和采购管理能力，支持投标记录、任务分配、结果跟踪。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-PRO-001 | 创建投标 | 中 | SALES, 采购 | 记录投标信息（项目、客户、招标编号、截止日、金额、保证金），上传招标文件 |
| FR-PRO-002 | 任务分配 | 中 | 负责人 | 分配投标任务（技术标书/商务报价/资质文件），设置负责人和截止日 |
| FR-PRO-003 | 结果跟踪 | 中 | 负责人 | 记录投标结果（中标/未中标/待定），填写中标金额或未中标原因 |

#### 关键业务规则
- 投标截止日 > 当前日期
- 必须上传招标文件
- 中标后自动创建关联商机

#### 数据实体
**Tender**: id, project_name, customer_name, tender_number, deadline, estimated_amount, bid_bond, owner_id, status, result, winning_amount, timestamps

---

### 4.6 客户管理模块 (Customers)

**模块概述**: 提供客户信息管理能力，确保客户数据准确性和唯一性。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-CUS-001 | 创建客户 | 高 | SALES, 运营 | 填写客户信息（名称、税号、地址、联系人、电话、邮箱、行业），系统查重 |
| FR-CUS-002 | 编辑客户 | 高 | 负责人，ADMIN | 修改客户信息，税号不可修改，记录审计日志 |
| FR-CUS-003 | 客户列表 | 高 | 所有用户 | 支持筛选（名称、行业、来源、地区）、分页、导出 |

#### 关键业务规则
- 客户名称、税号为必填项
- 纳税人识别号必须唯一
- 税号不可修改

#### 数据实体
**Customer**: id, customer_number, name, tax_id, address, contact, phone, email, industry, source, owner_id, status, timestamps

---

### 4.7 用户与权限管理模块 (Users & Permissions)

**模块概述**: 提供用户账号管理、角色配置、权限分配，确保系统访问安全合规。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-USR-001 | 创建用户 | 高 | ADMIN | 创建用户账号（用户名、密码、姓名、邮箱、手机、角色、部门），密码加密存储 |
| FR-USR-002 | 用户登录 | 高 | 所有用户 | 输入用户名密码，验证通过后返回 JWT Token（有效期 7 天），记录登录日志 |
| FR-USR-003 | 角色权限配置 | 高 | ADMIN | 配置角色权限，立即生效，管理员角色权限不可修改 |

#### 关键业务规则
- 用户名必须唯一，密码长度 ≥ 8 位
- 密码错误 5 次锁定账号
- Token 有效期 7 天
- 权限变更立即生效

#### 数据实体
**User**: id, username, password (encrypted), name, email, phone, role_id, department, status(Active/Disabled/Locked), timestamps, last_login

**Role**: id, name, description, permissions (JSON), timestamps

---

### 4.8 仪表盘与数据分析模块 (Dashboard & Analytics)

**模块概述**: 提供数据可视化和分析能力，支持数据驱动决策。

#### 核心功能需求

| 需求 ID | 功能名称 | 优先级 | 用户角色 | 功能简述 |
|---------|----------|--------|----------|----------|
| FR-DAS-001 | 销售仪表盘 | 高 | SALES, MANAGER | 显示商机数、预计金额、赢单率、回款金额，销售漏斗图、趋势图、待办列表 |
| FR-DAS-002 | 项目仪表盘 | 高 | PM, 管理层 | 显示项目数、完工数、平均利润率、资源投入，状态分布图、进度图、风险预警 |
| FR-DAS-003 | 财务仪表盘 | 高 | FINANCE, 管理层 | 显示开票金额、回款金额、应收余额、逾期金额，回款趋势图、账龄分析、待开票列表 |

#### 关键业务规则
- 数据实时计算
- 按用户角色显示不同数据
- 支持定时刷新

---

## 5. 数据需求（精炼版）

### 5.1 数据库设计原则

1. **范式化**: 遵循 3NF，减少冗余
2. **索引优化**: 查询字段建立索引
3. **外键约束**: 保证数据完整性
4. **审计字段**: 所有表包含 created_at, updated_at, created_by, updated_by
5. **软删除**: 使用 status 字段代替物理删除

### 5.2 核心数据实体关系

```
User (1) ── (M) Opportunity
Customer (1) ── (M) Opportunity
Opportunity (1) ── (1) Contract
Contract (1) ── (M) Milestone
Contract (1) ── (1) Project
Project (1) ── (M) ProjectMember
Project (1) ── (M) Task
Milestone (1) ── (1) Invoice
Invoice (1) ── (M) Payment
Customer (1) ── (M) Invoice
User (1) ── (M) Payment (as operator)
```

### 5.3 数据迁移

- 提供 Excel 导入模板
- 导入前数据校验和清洗
- 迁移前备份原数据
- 失败可回滚

---

## 6. 接口需求（精炼版）

### 6.1 API 设计规范

| 项目 | 规范 |
|------|------|
| 基础路径 | `/api` |
| 认证方式 | JWT Bearer Token (Header: Authorization: Bearer <token>) |
| 数据格式 | JSON (Content-Type: application/json) |
| 字符编码 | UTF-8 |
| 版本控制 | URL 路径版本化 `/api/v1/...` |
| 响应格式 | `{ success: boolean, data: any, message?: string }` |
| 错误处理 | HTTP 状态码 + 错误信息 |

### 6.2 核心 API 端点

#### 认证模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/auth/login` | POST | 用户登录 { username, password } | ❌ |
| `/api/auth/logout` | POST | 用户登出 | ✅ |
| `/api/auth/profile` | GET | 获取当前用户信息 | ✅ |

#### 商机模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/opportunities` | GET | 获取商机列表（支持筛选、分页） | ✅ |
| `/api/opportunities` | POST | 创建商机 | ✅ |
| `/api/opportunities/:id` | GET | 获取商机详情 | ✅ |
| `/api/opportunities/:id` | PUT | 更新商机 | ✅ |
| `/api/opportunities/:id/stage` | PUT | 更新销售阶段 { stage, reason } | ✅ |
| `/api/opportunities/:id/followups` | POST | 添加跟进记录 | ✅ |
| `/api/opportunities/:id/close` | PUT | 关闭商机 { status: Won/Lost, reason } | ✅ |

#### 合同模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/contracts` | GET | 获取合同列表 | ✅ |
| `/api/contracts` | POST | 创建合同 | ✅ |
| `/api/contracts/:id` | GET | 获取合同详情 | ✅ |
| `/api/contracts/:id/milestones` | POST | 添加里程碑 | ✅ |
| `/api/contracts/:id/submit` | PUT | 提交审批 | ✅ |
| `/api/contracts/:id/approve` | PUT | 审批合同 { approved: boolean, comment } | ✅ |
| `/api/contracts/:id/sign` | PUT | 确认签署（上传签署件） | ✅ |

#### 项目模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/projects` | GET | 获取项目列表 | ✅ |
| `/api/projects/:id` | GET | 获取项目详情 | ✅ |
| `/api/projects/:id/members` | POST | 添加项目成员 | ✅ |
| `/api/projects/:id/tasks` | POST | 创建任务 | ✅ |
| `/api/projects/:id/milestones/:mid/verify` | PUT | 验证里程碑（上传验收材料） | ✅ |
| `/api/projects/:id/progress` | PUT | 更新项目进度 { completion_pct } | ✅ |

#### 财务模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/finance/invoices` | GET | 获取发票列表 | ✅ |
| `/api/finance/invoices` | POST | 创建发票 | ✅ |
| `/api/finance/invoices/:id` | GET | 获取发票详情 | ✅ |
| `/api/finance/invoices/:id/cancel` | PUT | 作废发票 { reason } | ✅ |
| `/api/finance/invoices/:id/receipt` | POST | 上传电子回单 | ✅ |
| `/api/finance/invoices/:id/payments` | POST | 记录收款 { amount, date, method, ... } | ✅ |
| `/api/finance/reports` | GET | 生成财务报表 { type, dateRange, ... } | ✅ |

#### 客户模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/customers` | GET | 获取客户列表 | ✅ |
| `/api/customers` | POST | 创建客户 | ✅ |
| `/api/customers/:id` | GET | 获取客户详情 | ✅ |
| `/api/customers/:id` | PUT | 更新客户 | ✅ |

#### 用户模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/users` | GET | 获取用户列表 | ✅ |
| `/api/users` | POST | 创建用户 | ✅ |
| `/api/roles` | GET | 获取角色列表 | ✅ |
| `/api/roles/:id/permissions` | PUT | 配置角色权限 | ✅ |

#### 仪表盘模块
| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/dashboard/sales` | GET | 获取销售仪表盘数据 | ✅ |
| `/api/dashboard/projects` | GET | 获取项目仪表盘数据 | ✅ |
| `/api/dashboard/finance` | GET | 获取财务仪表盘数据 | ✅ |

### 6.3 外部接口

| 接口类型 | 用途 | 协议/平台 | 必需性 |
|----------|------|-----------|--------|
| 邮件服务 | 系统通知、审批提醒 | SMTP | 必需 |
| 短信服务 | 重要告警、验证码 | 阿里云/腾讯云 | 可选 |
| 对象存储 | 文件存储 | AWS S3/阿里云 OSS | 可选（开发环境使用本地存储） |

### 6.4 文件上传接口

所有文件上传统一使用以下端点：

```
POST /api/uploads
Content-Type: multipart/form-data

Parameters:
- file: 文件
- module: 模块标识 (opportunities/contracts/projects/finance)
- entityId: 关联实体 ID

Response:
{
  success: true,
  data: {
    fileId: "xxx",
    fileName: "xxx.pdf",
    fileSize: 12345,
    url: "/uploads/xxx.pdf"
  }
}
```

**限制**:
- 最大文件大小：50MB
- 支持格式：PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, JPG, PNG
- 存储路径：`uploads/{module}/{entityId}/{filename}`

---

**文档版本**: 1.1 (精炼版)  
**更新日期**: 2026-03-11  
**说明**: 本文档为功能需求文档的精炼版本，保留了核心功能需求、业务规则、数据实体和 API 接口定义，适用于快速查阅和开发参考。
>>>>>>> d4dc0b6 (111112)
