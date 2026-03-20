<<<<<<< HEAD
# Lead-to-Cash 系统前后端架构图

**文档版本**: 1.0  
**更新日期**: 2026-03-11  
**系统**: Lead-to-Cash (L2C) Enterprise System

---

## 目录

1. [整体架构概览](#1-整体架构概览)
2. [前端架构](#2-前端架构)
3. [后端架构](#3-后端架构)
4. [数据流架构](#4-数据流架构)
5. [部署架构](#5-部署架构)
6. [技术栈详解](#6-技术栈详解)

---

## 1. 整体架构概览

### 1.1 系统架构图

```mermaid
graph TB
    subgraph "用户层"
        User[用户浏览器]
        Mobile[移动设备]
        ThirdParty[第三方系统]
    end

    subgraph "前端层 (Frontend)"
        NextJS[Next.js 16.1.1]
        React[React 19.2.3]
        Components[UI 组件库]
        State[状态管理]
    end

    subgraph "后端层 (Backend)"
        NestJS[NestJS Framework]
        Modules[业务模块]
        Auth[认证授权]
        API[RESTful API]
    end

    subgraph "数据层 (Data)"
        PostgreSQL[(PostgreSQL/SQLite)]
        Prisma[Prisma ORM]
        Files[文件存储]
    end

    User --> NextJS
    Mobile --> NextJS
    ThirdParty --> API
    
    NextJS --> API
    API --> Modules
    Modules --> Auth
    Modules --> Prisma
    Prisma --> PostgreSQL
    Modules --> Files

    style NextJS fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style NestJS fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PostgreSQL fill:#336791,stroke:#333,stroke-width:2px,color:#fff
```

### 1.2 Monorepo 项目结构

```
lead-to-cash-system/
├── frontend/                      # 前端应用
│   ├── src/
│   │   ├── app/                   # Next.js App Router 路由
│   │   │   ├── dashboard/         # 仪表盘页面
│   │   │   ├── opportunities/     # 商机管理
│   │   │   ├── contracts/         # 合同管理
│   │   │   ├── projects/          # 项目管理
│   │   │   ├── finance/           # 财务管理
│   │   │   ├── customers/         # 客户管理
│   │   │   ├── delivery/          # 交付管理
│   │   │   └── settings/          # 系统设置
│   │   ├── components/            # React 组件
│   │   │   ├── ui/                # Shadcn 基础组件
│   │   │   ├── layout/            # 布局组件
│   │   │   └── [业务组件]/        # 业务相关组件
│   │   └── lib/                   # 工具库
│   ├── public/                    # 静态资源
│   └── package.json
│
├── backend/                       # 后端应用
│   ├── src/
│   │   ├── auth/                  # 认证模块
│   │   ├── users/                 # 用户管理
│   │   ├── opportunities/         # 商机模块
│   │   ├── contracts/             # 合同模块
│   │   ├── projects/              # 项目模块
│   │   ├── finance/               # 财务模块
│   │   ├── procurements/          # 采购模块
│   │   ├── customers/             # 客户模块
│   │   ├── dashboard/             # 仪表盘模块
│   │   ├── milestones/            # 里程碑模块
│   │   ├── prisma/                # Prisma 服务
│   │   └── main.ts                # 入口文件
│   ├── prisma/
│   │   ├── schema.prisma          # 数据库模型定义
│   │   └── migrations/            # 数据库迁移文件
│   └── package.json
│
└── docs/                          # 项目文档
    ├── zh/                        # 中文文档
    └── en/                        # 英文文档
```

---

## 2. 前端架构

### 2.1 前端技术架构

```mermaid
graph TB
    subgraph "展示层"
        Pages[页面组件]
        Layouts[布局组件]
        Dialogs[对话框组件]
    end

    subgraph "组件层"
        BusinessComponents[业务组件]
        UIComponents[UI 基础组件]
    end

    subgraph "状态管理层"
        ReactHooks[React Hooks]
        Context[React Context]
        URLParams[URL Parameters]
    end

    subgraph "服务层"
        APIClient[Axios API Client]
        Utils[工具函数]
        I18n[国际化]
    end

    subgraph "样式层"
        Tailwind[Tailwind CSS]
        Shadcn[Shadcn UI]
    end

    Pages --> Layouts
    Pages --> Dialogs
    Pages --> BusinessComponents
    BusinessComponents --> UIComponents
    BusinessComponents --> ReactHooks
    BusinessComponents --> Context
    BusinessComponents --> APIClient
    UIComponents --> Tailwind
    UIComponents --> Shadcn
    APIClient --> Utils
    APIClient --> I18n

    style Pages fill:#61dafb,stroke:#333,stroke-width:2px
    style UIComponents fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style APIClient fill:#ff6b6b,stroke:#333,stroke-width:2px
```

### 2.2 前端模块依赖图

```mermaid
graph LR
    App[App Root] --> Layout[Sidebar Layout]
    Layout --> Dashboard[Dashboard]
    Layout --> Opportunities[Opportunities]
    Layout --> Contracts[Contracts]
    Layout --> Projects[Projects]
    Layout --> Finance[Finance]
    Layout --> Customers[Customers]
    Layout --> Delivery[Delivery]
    Layout --> Settings[Settings]
    
    Dashboard --> Charts[图表组件]
    Dashboard --> Analytics[分析组件]
    
    Opportunities --> OppList[列表视图]
    Opportunities --> OppDetail[详情视图]
    Opportunities --> OppForm[表单组件]
    
    Contracts --> ContractList[合同列表]
    Contracts --> ContractDetail[合同详情]
    Contracts --> MilestoneTemplates[里程碑模板]
    
    Projects --> ProjectList[项目列表]
    Projects --> ProjectDetail[项目详情]
    Projects --> Meetings[会议管理]
    
    Finance --> FundFlow[资金流水]
    Finance --> Invoices[发票管理]
    Finance --> Payments[收款管理]
    
    Customers --> CustomerList[客户列表]
    Customers --> CustomerForm[客户表单]
    
    Delivery --> DeliveryList[交付列表]
    Delivery --> DeliveryDetail[交付详情]
    
    Settings --> UserSettings[用户设置]
    Settings --> SystemSettings[系统设置]
    Settings --> PaymentAccounts[收款账户]
    Settings --> Vendors[供应商管理]

    style App fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style Layout fill:#61dafb,stroke:#333,stroke-width:2px
```

### 2.3 前端数据流图

```mermaid
sequenceDiagram
    participant User as 用户
    participant Component as React 组件
    participant Hooks as Custom Hooks
    participant API as API Client
    participant Backend as 后端服务

    User->>Component: 触发动作 (点击/输入)
    Component->>Hooks: 调用处理函数
    Hooks->>API: 发送请求
    API->>Backend: HTTP Request (JSON)
    Backend-->>API: HTTP Response
    API-->>Hooks: 返回数据
    Hooks->>Hooks: 状态更新
    Hooks-->>Component: 触发重新渲染
    Component-->>User: 显示结果

    Note over API,Backend: JWT Token 认证
    Note over Hooks,Component: 状态管理
```

---

## 3. 后端架构

### 3.1 后端模块架构图

```mermaid
graph TB
    subgraph "入口层"
        Main[main.ts]
        AppModule[App Module]
    end

    subgraph "认证层"
        AuthModule[Auth Module]
        AuthService[Auth Service]
        JwtStrategy[JWT Strategy]
        LocalStrategy[Local Strategy]
        Guards[Guards]
    end

    subgraph "业务模块层"
        Opportunities[Opportunities Module]
        Contracts[Contracts Module]
        Projects[Projects Module]
        Finance[Finance Module]
        Procurements[Procurements Module]
        Customers[Customers Module]
        Dashboard[Dashboard Module]
        Milestones[Milestones Module]
        Users[Users Module]
        Vendors[Vendors Module]
        PaymentAccounts[Payment Accounts Module]
    end

    subgraph "数据访问层"
        PrismaModule[Prisma Module]
        PrismaService[Prisma Service]
    end

    subgraph "基础设施层"
        FileUpload[文件上传]
        Audit[Audit 审计]
        AI[AI 服务]
    end

    Main --> AppModule
    AppModule --> AuthModule
    AppModule --> Opportunities
    AppModule --> Contracts
    AppModule --> Projects
    AppModule --> Finance
    AppModule --> Procurements
    AppModule --> Customers
    AppModule --> Dashboard
    AppModule --> Milestones
    AppModule --> Users
    AppModule --> Vendors
    AppModule --> PaymentAccounts
    AppModule --> PrismaModule
    AppModule --> FileUpload
    AppModule --> Audit
    AppModule --> AI

    AuthModule --> AuthService
    AuthService --> JwtStrategy
    AuthService --> LocalStrategy
    AuthService --> Guards

    Opportunities --> PrismaService
    Contracts --> PrismaService
    Projects --> PrismaService
    Finance --> PrismaService
    Procurements --> PrismaService
    Customers --> PrismaService
    Dashboard --> PrismaService
    Milestones --> PrismaService
    Users --> PrismaService
    Vendors --> PrismaService
    PaymentAccounts --> PrismaService

    style Main fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style AppModule fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PrismaService fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

### 3.2 后端 API 路由图

```mermaid
graph LR
    subgraph "认证路由"
        AuthAPI[/api/auth/*]
    end

    subgraph "业务路由"
        OppAPI[/api/opportunities/*]
        ContractAPI[/api/contracts/*]
        ProjectAPI[/api/projects/*]
        FinanceAPI[/api/finance/*]
        ProcurementAPI[/api/procurements/*]
        CustomerAPI[/api/customers/*]
        DashboardAPI[/api/dashboard/*]
        MilestoneAPI[/api/milestones/*]
        UserAPI[/api/users/*]
        VendorAPI[/api/vendors/*]
        PaymentAccountAPI[/api/payment-accounts/*]
    end

    subgraph "文件路由"
        UploadAPI[/api/uploads/*]
        StaticFiles[/uploads/*]
    end

    AuthAPI --> Login[登录]
    AuthAPI --> Logout[登出]
    AuthAPI --> Profile[个人信息]

    OppAPI --> OppCRUD[商机 CRUD]
    ContractAPI --> ContractCRUD[合同 CRUD]
    ProjectAPI --> ProjectCRUD[项目 CRUD]
    FinanceAPI --> FinanceCRUD[财务 CRUD]
    ProcurementAPI --> ProcurementCRUD[采购 CRUD]
    CustomerAPI --> CustomerCRUD[客户 CRUD]
    DashboardAPI --> DashboardData[仪表盘数据]
    MilestoneAPI --> MilestoneCRUD[里程碑 CRUD]
    UserAPI --> UserCRUD[用户 CRUD]
    VendorAPI --> VendorCRUD[供应商 CRUD]
    PaymentAccountAPI --> PaymentAccountCRUD[收款账户 CRUD]

    UploadAPI --> FileUpload[文件上传]
    StaticFiles --> FileDownload[文件下载]

    style AuthAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style OppAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style ContractAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style ProjectAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style FinanceAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
```

### 3.3 后端服务依赖图

```mermaid
graph TB
    subgraph "核心服务"
        AuthService[认证服务]
        PrismaService[数据库服务]
        FileService[文件服务]
    end

    subgraph "业务服务"
        OppService[商机服务]
        ContractService[合同服务]
        ProjectService[项目服务]
        FinanceService[财务服务]
        ProcurementService[采购服务]
        CustomerService[客户服务]
        MilestoneService[里程碑服务]
        UserService[用户服务]
        VendorService[供应商服务]
        DashboardService[仪表盘服务]
    end

    subgraph "辅助服务"
        AuditService[审计服务]
        AIService[AI 服务]
    end

    OppService --> AuthService
    OppService --> PrismaService
    OppService --> FileService

    ContractService --> AuthService
    ContractService --> PrismaService
    ContractService --> MilestoneService
    ContractService --> FileService

    ProjectService --> AuthService
    ProjectService --> PrismaService
    ProjectService --> ContractService

    FinanceService --> AuthService
    FinanceService --> PrismaService
    FinanceService --> ContractService
    FinanceService --> MilestoneService

    ProcurementService --> AuthService
    ProcurementService --> PrismaService
    ProcurementService --> VendorService

    CustomerService --> AuthService
    CustomerService --> PrismaService

    MilestoneService --> AuthService
    MilestoneService --> PrismaService

    UserService --> AuthService
    UserService --> PrismaService

    VendorService --> AuthService
    VendorService --> PrismaService

    DashboardService --> AuthService
    DashboardService --> PrismaService
    DashboardService --> OppService
    DashboardService --> ContractService
    DashboardService --> ProjectService
    DashboardService --> FinanceService

    ContractService --> AuditService
    FinanceService --> AuditService

    style AuthService fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PrismaService fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

---

## 4. 数据流架构

### 4.1 数据库 ER 图

```mermaid
erDiagram
    USER ||--o{ OPPORTUNITY : creates
    USER ||--o{ CONTRACT : manages
    USER ||--o{ PROJECT : leads
    USER ||--o{ INVOICE : processes
    USER ||--o{ PAYMENT : records
    USER ||--o{ MEETING : attends
    USER ||--o{ FOLLOW_UP : conducts

    CUSTOMER ||--o{ OPPORTUNITY : has
    CUSTOMER ||--o{ CONTRACT : signs
    CUSTOMER ||--o{ PROJECT : owns
    CUSTOMER ||--o{ PAYMENT_ACCOUNT : uses

    OPPORTUNITY ||--|| CONTRACT : converts_to
    CONTRACT ||--o{ MILESTONE_TEMPLATE : defines
    CONTRACT ||--o{ MILESTONE : contains
    CONTRACT ||--o{ CONTRACT_LINE_ITEM : has
    CONTRACT ||--|| PROJECT : triggers
    CONTRACT ||--o{ INVOICE : generates
    CONTRACT ||--o{ PAYMENT : receives

    PROJECT ||--o{ MEETING : schedules
    PROJECT ||--o{ DELIVERY_TASK : contains
    PROJECT ||--|| CONTRACT : fulfills

    MILESTONE ||--o{ INVOICE : triggers
    MILESTONE ||--o{ PAYMENT : settled_by

    INVOICE ||--o{ PAYMENT : paid_by
    INVOICE ||--|| PAYMENT_ACCOUNT : deposited_to

    VENDOR ||--o{ PROCUREMENT : supplies
    PROCUREMENT ||--o{ PROCUREMENT_CONTRACT : has
    PROCUREMENT ||--o{ PROCUREMENT_INVOICE : generates
    PROCUREMENT ||--o{ PROCUREMENT_PAYMENT : paid_by

    USER {
        string id PK
        string username
        string password
        string role
        string email
    }

    CUSTOMER {
        string id PK
        string name
        string industry
        string region
    }

    OPPORTUNITY {
        string id PK
        string name
        string status
        decimal amount
        string customer_id FK
    }

    CONTRACT {
        string id PK
        string contract_number
        decimal total_amount
        string status
        string opportunity_id FK
        string customer_id FK
    }

    MILESTONE {
        string id PK
        string name
        decimal amount
        string status
        string contract_id FK
    }

    PROJECT {
        string id PK
        string name
        string status
        string contract_id FK
    }

    INVOICE {
        string id PK
        string invoice_number
        decimal amount
        string status
        string contract_id FK
        string milestone_id FK
    }

    PAYMENT {
        string id PK
        decimal amount
        date payment_date
        string invoice_id FK
    }

    VENDOR {
        string id PK
        string name
        string contact_info
    }

    PROCUREMENT {
        string id PK
        string name
        decimal amount
        string vendor_id FK
    }
```

### 4.2 核心业务数据流图

#### 4.2.1 线索到回款主流程

```mermaid
sequenceDiagram
    participant Sales as 销售人员
    participant CRM as CRM 模块
    participant CLM as CLM 模块
    participant PM as PM 模块
    participant Finance as 财务模块

    Sales->>CRM: 创建商机
    CRM->>CRM: 商机跟进
    CRM->>CRM: 商机赢单 (Won)
    
    Sales->>CLM: 创建合同 (从商机)
    CLM->>CLM: 定义里程碑
    CLM->>CLM: 合同审批
    CLM->>CLM: 合同签署 (Signed)
    
    CLM->>PM: 自动创建项目
    PM->>PM: 项目执行
    PM->>PM: 里程碑完成
    
    PM->>CLM: 确认里程碑 (Verified)
    CLM->>Finance: 触发开票
    
    Finance->>Finance: 生成发票
    Finance->>Finance: 发送发票
    Finance->>Finance: 记录收款
    
    Finance->>CLM: 更新里程碑状态 (Paid)
    CLM->>PM: 通知项目结项
```

#### 4.2.2 合同创建流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Frontend as 前端
    participant Backend as 后端 API
    participant Contract as 合同服务
    participant Milestone as 里程碑服务
    participant Database as 数据库

    User->>Frontend: 填写合同信息
    Frontend->>Frontend: 表单验证
    Frontend->>Backend: POST /api/contracts
    Backend->>Contract: 创建合同
    Contract->>Contract: 验证商机状态
    Contract->>Milestone: 验证里程碑金额
    Milestone->>Database: 查询商机数据
    Database-->>Milestone: 返回数据
    Milestone-->>Contract: 验证通过
    Contract->>Database: 保存合同
    Database-->>Contract: 返回合同 ID
    Contract->>Milestone: 创建里程碑
    Milestone->>Database: 保存里程碑
    Database-->>Milestone: 保存成功
    Milestone-->>Contract: 创建完成
    Contract-->>Backend: 返回合同数据
    Backend-->>Frontend: 返回响应
    Frontend-->>User: 显示成功

    Note over Frontend,Backend: JWT 认证
    Note over Contract,Milestone: 业务规则验证
```

#### 4.2.3 发票到收款流程

```mermaid
sequenceDiagram
    participant Finance as 财务人员
    participant Frontend as 前端
    participant Backend as 后端 API
    participant Invoice as 发票服务
    participant Payment as 收款服务
    participant Database as 数据库

    Finance->>Frontend: 创建发票
    Frontend->>Backend: POST /api/finance/invoices
    Backend->>Invoice: 创建发票
    Invoice->>Database: 查询里程碑
    Database-->>Invoice: 返回里程碑数据
    Invoice->>Database: 保存发票
    Database-->>Invoice: 返回发票 ID
    Invoice->>Database: 更新里程碑状态 (Invoiced)
    Database-->>Invoice: 更新成功
    Invoice-->>Backend: 返回发票数据
    Backend-->>Frontend: 返回响应
    Frontend-->>Finance: 显示成功

    Finance->>Frontend: 录入收款
    Frontend->>Backend: POST /api/finance/payments
    Backend->>Payment: 创建收款
    Payment->>Database: 查询发票
    Database-->>Payment: 返回发票数据
    Payment->>Database: 保存收款
    Database-->>Payment: 返回收款 ID
    Payment->>Database: 更新发票状态 (Paid)
    Database-->>Payment: 更新成功
    Payment->>Database: 更新里程碑状态 (Paid)
    Database-->>Payment: 更新成功
    Payment-->>Backend: 返回收款数据
    Backend-->>Frontend: 返回响应
    Frontend-->>Finance: 显示成功

    Note over Invoice,Payment: 自动核销
    Note over Payment,Database: 更新关联状态
```

---

## 5. 部署架构

### 5.1 开发环境部署架构

```mermaid
graph TB
    subgraph "开发环境"
        DevFE[前端开发服务器<br/>localhost:3002]
        DevBE[后端开发服务器<br/>localhost:3000]
        DevDB[(SQLite 数据库<br/>dev.db)]
    end

    Browser[浏览器] --> DevFE
    DevFE --> DevBE
    DevBE --> DevDB
    DevBE --> DevUploads[本地文件存储<br/>uploads/]

    style DevFE fill:#61dafb,stroke:#333,stroke-width:2px
    style DevBE fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style DevDB fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

### 5.2 生产环境部署架构

```mermaid
graph TB
    subgraph "客户端层"
        Browser[浏览器]
        Mobile[移动设备]
    end

    subgraph "接入层"
        Nginx[Nginx 负载均衡器<br/>反向代理]
        SSL[SSL/TLS 证书]
    end

    subgraph "应用层"
        FE1[前端实例 1<br/>Next.js SSR]
        FE2[前端实例 2<br/>Next.js SSR]
        BE1[后端实例 1<br/>NestJS API]
        BE2[后端实例 2<br/>NestJS API]
    end

    subgraph "数据层"
        PrimaryDB[(PostgreSQL 主库)]
        ReplicaDB[(PostgreSQL 从库)]
    end

    subgraph "存储层"
        S3[对象存储<br/>文件存储]
        CDN[CDN 加速]
    end

    subgraph "缓存层"
        Redis[Redis 缓存]
    end

    Browser --> SSL
    Mobile --> SSL
    SSL --> Nginx
    Nginx --> FE1
    Nginx --> FE2
    FE1 --> BE1
    FE1 --> BE2
    FE2 --> BE1
    FE2 --> BE2
    BE1 --> PrimaryDB
    BE2 --> ReplicaDB
    BE1 --> Redis
    BE2 --> Redis
    BE1 --> S3
    BE2 --> S3
    S3 --> CDN
    CDN --> Browser

    style Nginx fill:#009639,stroke:#333,stroke-width:2px,color:#fff
    style FE1 fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style FE2 fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style BE1 fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style BE2 fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PrimaryDB fill:#336791,stroke:#333,stroke-width:2px,color:#fff
    style ReplicaDB fill:#336791,stroke:#333,stroke-width:2px,color:#fff
    style Redis fill:#dc382d,stroke:#333,stroke-width:2px,color:#fff
    style S3 fill:#ff9900,stroke:#333,stroke-width:2px,color:#fff
```

### 5.3 Docker 容器化部署架构

```mermaid
graph TB
    subgraph "Docker Compose"
        subgraph "Frontend Container"
            Frontend[Next.js<br/>Port: 3000]
        end

        subgraph "Backend Container"
            Backend[NestJS<br/>Port: 3001]
            Prisma[Prisma ORM]
        end

        subgraph "Database Volume"
            DBVolume[(PostgreSQL Data<br/>Volume)]
        end

        subgraph "Upload Volume"
            UploadVolume[Uploads Volume]
        end
    end

    User[用户] --> Frontend
    Frontend --> Backend
    Backend --> Prisma
    Prisma --> DBVolume
    Backend --> UploadVolume

    style Frontend fill:#61dafb,stroke:#333,stroke-width:2px
    style Backend fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style DBVolume fill:#336791,stroke:#333,stroke-width:2px,color:#fff
```

---

## 6. 技术栈详解

### 6.1 前端技术栈

```mermaid
mindmap
  root((前端技术栈))
    框架
      Next.js 16.1.1
      React 19.2.3
      TypeScript 5.x
    UI 组件
      Shadcn UI
      Radix UI
      Tailwind CSS 4.x
    状态管理
      React Hooks
      React Context
      URL Parameters
    HTTP 客户端
      Axios
    表单处理
      React Hook Form 7.x
      Zod 验证
    图表库
      ECharts 6.x
      Recharts 3.x
      D3.js
    富文本编辑器
      TipTap 3.x
    地图
      React Simple Maps
    国际化
      自研 i18n 方案
```

### 6.2 后端技术栈

```mermaid
mindmap
  root((后端技术栈))
    框架
      NestJS 11.x
      TypeScript 5.x
    数据库
      Prisma 6.x
      SQLite (开发)
      PostgreSQL (生产)
    认证授权
      Passport.js 0.7.x
      JWT 11.x
      Bcrypt 6.x
    文件上传
      Multer 2.x
    数据验证
      Class Validator 0.14.x
      Class Transformer 0.5.x
    AI 服务
      OpenAI SDK 6.x
      Xenova Transformers 2.x
    文档处理
      PDF Parse 2.x
```

### 6.3 开发工具链

```mermaid
graph LR
    subgraph "代码编辑器"
        VSCode[Visual Studio Code]
    end

    subgraph "版本控制"
        Git[Git]
        GitHub[GitHub]
    end

    subgraph "包管理"
        NPM[NPM]
    end

    subgraph "代码质量"
        ESLint[ESLint]
        Prettier[Prettier]
    end

    subgraph "构建工具"
        Webpack[Webpack]
        Turbopack[Turbopack]
    end

    subgraph "测试"
        Jest[Jest]
        Supertest[Supertest]
    end

    subgraph "容器化"
        Docker[Docker]
        DockerCompose[Docker Compose]
    end

    VSCode --> Git
    Git --> GitHub
    NPM --> ESLint
    NPM --> Prettier
    NPM --> Webpack
    NPM --> Jest
    Docker --> DockerCompose

    style VSCode fill:#007acc,stroke:#333,stroke-width:2px,color:#fff
    style Git fill:#f05032,stroke:#333,stroke-width:2px,color:#fff
    style GitHub fill:#181717,stroke:#333,stroke-width:2px,color:#fff
    style NPM fill:#cb3837,stroke:#333,stroke-width:2px,color:#fff
    style Docker fill:#0db7ed,stroke:#333,stroke-width:2px,color:#fff
```

---

## 7. 安全架构

### 7.1 认证授权流程图

```mermaid
sequenceDiagram
    participant User as 用户
    participant Frontend as 前端
    participant Backend as 后端
    participant AuthService as 认证服务
    participant Database as 数据库

    User->>Frontend: 输入用户名/密码
    Frontend->>Backend: POST /api/auth/login
    Backend->>AuthService: 验证凭据
    AuthService->>Database: 查询用户
    Database-->>AuthService: 返回用户数据
    AuthService->>AuthService: 验证密码 (bcrypt)
    AuthService->>AuthService: 生成 JWT Token
    AuthService-->>Backend: 返回 Token
    Backend-->>Frontend: 返回 Token + 用户信息
    Frontend->>Frontend: 存储 Token (localStorage)
    Frontend-->>User: 登录成功

    loop 每次 API 请求
        Frontend->>Backend: 请求 API (携带 Token)
        Backend->>Backend: JWT Guard 验证
        Backend->>AuthService: 验证 Token
        AuthService-->>Backend: Token 有效
        Backend->>Backend: 执行业务逻辑
        Backend-->>Frontend: 返回数据
    end

    Note over Frontend,Backend: Authorization: Bearer <token>
    Note over AuthService: Token 有效期：7 天
```

### 7.2 数据安全架构图

```mermaid
graph TB
    subgraph "传输层安全"
        HTTPS[HTTPS/TLS]
        CORS[CORS 策略]
    end

    subgraph "认证层安全"
        JWT[JWT Token]
        Bcrypt[密码加密]
        RBAC[RBAC 权限控制]
    end

    subgraph "应用层安全"
        Validation[输入验证]
        Sanitization[数据清理]
        AuditLog[审计日志]
    end

    subgraph "数据层安全"
        ORM[Prisma ORM]
        Parameterized[参数化查询]
        Encryption[数据加密]
    end

    HTTPS --> CORS
    CORS --> JWT
    JWT --> Bcrypt
    Bcrypt --> RBAC
    RBAC --> Validation
    Validation --> Sanitization
    Sanitization --> AuditLog
    AuditLog --> ORM
    ORM --> Parameterized
    Parameterized --> Encryption

    style HTTPS fill:#009639,stroke:#333,stroke-width:2px,color:#fff
    style JWT fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style RBAC fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style ORM fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

---

## 8. 模块依赖关系

### 8.1 后端模块依赖矩阵

| 模块 | Auth | Users | Prisma | Opportunities | Contracts | Projects | Finance | Milestones | Customers | Vendors |
|------|------|-------|--------|---------------|-----------|----------|---------|------------|-----------|---------|
| Auth | - | ✓ | ✓ | - | - | - | - | - | - | - |
| Users | ✓ | - | ✓ | - | - | - | - | - | - | - |
| Opportunities | ✓ | ✓ | ✓ | - | - | - | - | - | ✓ | - |
| Contracts | ✓ | ✓ | ✓ | ✓ | - | - | - | ✓ | ✓ | - |
| Projects | ✓ | ✓ | ✓ | - | ✓ | - | - | ✓ | ✓ | - |
| Finance | ✓ | ✓ | ✓ | - | ✓ | ✓ | - | ✓ | ✓ | - |
| Milestones | ✓ | ✓ | ✓ | - | ✓ | ✓ | - | - | - | - |
| Customers | ✓ | ✓ | ✓ | - | - | - | - | - | - | - |
| Vendors | ✓ | ✓ | ✓ | - | - | - | - | - | - | - |
| Procurements | ✓ | ✓ | ✓ | - | - | - | - | - | - | ✓ |
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | - |

### 8.2 前后端 API 接口映射图

```mermaid
graph LR
    subgraph "前端页面"
        DashboardPage[/dashboard]
        OppPage[/opportunities]
        ContractPage[/contracts]
        ProjectPage[/projects]
        FinancePage[/finance]
        CustomerPage[/customers]
    end

    subgraph "后端 API"
        DashboardAPI[/api/dashboard/*]
        OppAPI[/api/opportunities/*]
        ContractAPI[/api/contracts/*]
        ProjectAPI[/api/projects/*]
        FinanceAPI[/api/finance/*]
        CustomerAPI[/api/customers/*]
    end

    DashboardPage --> DashboardAPI
    OppPage --> OppAPI
    ContractPage --> ContractAPI
    ProjectPage --> ProjectAPI
    FinancePage --> FinanceAPI
    CustomerPage --> CustomerAPI

    style DashboardPage fill:#61dafb,stroke:#333,stroke-width:2px
    style OppPage fill:#61dafb,stroke:#333,stroke-width:2px
    style ContractPage fill:#61dafb,stroke:#333,stroke-width:2px
    style ProjectPage fill:#61dafb,stroke:#333,stroke-width:2px
    style FinancePage fill:#61dafb,stroke:#333,stroke-width:2px
    style CustomerPage fill:#61dafb,stroke:#333,stroke-width:2px

    style DashboardAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style OppAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style ContractAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style ProjectAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style FinanceAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style CustomerAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
```

---

## 9. 性能优化架构

### 9.1 前端性能优化

```mermaid
graph TB
    subgraph "代码层面"
        CodeSplitting[代码分割]
        LazyLoading[懒加载]
        TreeShaking[Tree Shaking]
    end

    subgraph "渲染层面"
        SSR[服务端渲染 SSR]
        ISR[增量静态生成 ISR]
        Memoization[React.memo]
    end

    subgraph "网络层面"
        HTTPCache[HTTP 缓存]
        CDN[CDN 加速]
        Compression[Gzip/Brotli]
    end

    subgraph "数据层面"
        Pagination[分页]
        VirtualScroll[虚拟滚动]
        Debounce[防抖节流]
    end

    CodeSplitting --> LazyLoading
    LazyLoading --> TreeShaking
    SSR --> ISR
    ISR --> Memoization
    HTTPCache --> CDN
    CDN --> Compression
    Pagination --> VirtualScroll
    VirtualScroll --> Debounce

    style SSR fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style CDN fill:#ff9900,stroke:#333,stroke-width:2px,color:#fff
```

### 9.2 后端性能优化

```mermaid
graph TB
    subgraph "数据库层面"
        Indexing[索引优化]
        ConnectionPool[连接池]
        QueryOptimization[查询优化]
    end

    subgraph "应用层面"
        Caching[Redis 缓存]
        AsyncProcessing[异步处理]
        BatchOperations[批量操作]
    end

    subgraph "架构层面"
        LoadBalancing[负载均衡]
        HorizontalScaling[水平扩展]
        Microservices[微服务化]
    end

    Indexing --> ConnectionPool
    ConnectionPool --> QueryOptimization
    QueryOptimization --> Caching
    Caching --> AsyncProcessing
    AsyncProcessing --> BatchOperations
    BatchOperations --> LoadBalancing
    LoadBalancing --> HorizontalScaling
    HorizontalScaling --> Microservices

    style Caching fill:#dc382d,stroke:#333,stroke-width:2px,color:#fff
    style LoadBalancing fill:#009639,stroke:#333,stroke-width:2px,color:#fff
```

---

## 10. 监控与日志架构

### 10.1 系统监控架构

```mermaid
graph TB
    subgraph "应用监控"
        APM[APM 性能监控]
        ErrorTracking[错误追踪]
        Uptime[正常运行时间]
    end

    subgraph "日志系统"
        AppLogs[应用日志]
        AccessLogs[访问日志]
        ErrorLogs[错误日志]
    end

    subgraph "业务监控"
        BusinessMetrics[业务指标]
        UserAnalytics[用户分析]
        ConversionFunnel[转化漏斗]
    end

    subgraph "告警系统"
        EmailAlert[邮件告警]
        SMSAlert[短信告警]
        WebhookAlert[Webhook 告警]
    end

    APM --> ErrorTracking
    ErrorTracking --> Uptime
    AppLogs --> AccessLogs
    AccessLogs --> ErrorLogs
    BusinessMetrics --> UserAnalytics
    UserAnalytics --> ConversionFunnel
    ErrorTracking --> EmailAlert
    ErrorLogs --> SMSAlert
    BusinessMetrics --> WebhookAlert

    style APM fill:#9333ea,stroke:#333,stroke-width:2px,color:#fff
    style AppLogs fill:#0ea5e9,stroke:#333,stroke-width:2px,color:#fff
    style EmailAlert fill:#dc2626,stroke:#333,stroke-width:2px,color:#fff
```

---

## 附录

### A. 端口配置

| 服务 | 默认端口 | 说明 |
|------|----------|------|
| 前端开发服务器 | 3002 | Next.js Dev Server |
| 后端开发服务器 | 3000 | NestJS Dev Server |
| 后端生产服务器 | 3001 | NestJS Prod Server (Docker) |
| 数据库 (SQLite) | N/A | 文件数据库 |
| 数据库 (PostgreSQL) | 5432 | 生产环境数据库 |
| Redis | 6379 | 缓存服务 |

### B. 环境变量配置

#### 前端环境变量
```bash
# API 配置
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_API_TIMEOUT=30000

# 功能开关
NEXT_PUBLIC_ENABLE_AI=true
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

#### 后端环境变量
```bash
# 服务器配置
PORT=3000
CORS_ORIGIN=http://localhost:3002

# 数据库配置
DATABASE_URL=file:./dev.db

# 认证配置
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# AI 服务配置
OPENAI_API_KEY=sk-xxx

# 文件上传配置
UPLOAD_MAX_SIZE=50mb
UPLOAD_DEST=uploads/
```

### C. 文件存储结构

```
uploads/
├── opportunities/      # 商机相关文件
├── contracts/          # 合同相关文件
├── projects/           # 项目相关文件
│   └── meetings/       # 会议纪要文件
├── finance/            # 财务相关文件
│   ├── invoices/       # 发票文件
│   └── payments/       # 收款凭证
├── procurements/       # 采购相关文件
│   └── procurement-docs/ # 采购文档
└── customers/          # 客户相关文件
```

---

*文档结束*
=======
# Lead-to-Cash 系统前后端架构图

**文档版本**: 1.0  
**更新日期**: 2026-03-11  
**系统**: Lead-to-Cash (L2C) Enterprise System

---

## 目录

1. [整体架构概览](#1-整体架构概览)
2. [前端架构](#2-前端架构)
3. [后端架构](#3-后端架构)
4. [数据流架构](#4-数据流架构)
5. [部署架构](#5-部署架构)
6. [技术栈详解](#6-技术栈详解)

---

## 1. 整体架构概览

### 1.1 系统架构图

```mermaid
graph TB
    subgraph "用户层"
        User[用户浏览器]
        Mobile[移动设备]
        ThirdParty[第三方系统]
    end

    subgraph "前端层 (Frontend)"
        NextJS[Next.js 16.1.1]
        React[React 19.2.3]
        Components[UI 组件库]
        State[状态管理]
    end

    subgraph "后端层 (Backend)"
        NestJS[NestJS Framework]
        Modules[业务模块]
        Auth[认证授权]
        API[RESTful API]
    end

    subgraph "数据层 (Data)"
        PostgreSQL[(PostgreSQL/SQLite)]
        Prisma[Prisma ORM]
        Files[文件存储]
    end

    User --> NextJS
    Mobile --> NextJS
    ThirdParty --> API
    
    NextJS --> API
    API --> Modules
    Modules --> Auth
    Modules --> Prisma
    Prisma --> PostgreSQL
    Modules --> Files

    style NextJS fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style NestJS fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PostgreSQL fill:#336791,stroke:#333,stroke-width:2px,color:#fff
```

### 1.2 Monorepo 项目结构

```
lead-to-cash-system/
├── frontend/                      # 前端应用
│   ├── src/
│   │   ├── app/                   # Next.js App Router 路由
│   │   │   ├── dashboard/         # 仪表盘页面
│   │   │   ├── opportunities/     # 商机管理
│   │   │   ├── contracts/         # 合同管理
│   │   │   ├── projects/          # 项目管理
│   │   │   ├── finance/           # 财务管理
│   │   │   ├── customers/         # 客户管理
│   │   │   ├── delivery/          # 交付管理
│   │   │   └── settings/          # 系统设置
│   │   ├── components/            # React 组件
│   │   │   ├── ui/                # Shadcn 基础组件
│   │   │   ├── layout/            # 布局组件
│   │   │   └── [业务组件]/        # 业务相关组件
│   │   └── lib/                   # 工具库
│   ├── public/                    # 静态资源
│   └── package.json
│
├── backend/                       # 后端应用
│   ├── src/
│   │   ├── auth/                  # 认证模块
│   │   ├── users/                 # 用户管理
│   │   ├── opportunities/         # 商机模块
│   │   ├── contracts/             # 合同模块
│   │   ├── projects/              # 项目模块
│   │   ├── finance/               # 财务模块
│   │   ├── procurements/          # 采购模块
│   │   ├── customers/             # 客户模块
│   │   ├── dashboard/             # 仪表盘模块
│   │   ├── milestones/            # 里程碑模块
│   │   ├── prisma/                # Prisma 服务
│   │   └── main.ts                # 入口文件
│   ├── prisma/
│   │   ├── schema.prisma          # 数据库模型定义
│   │   └── migrations/            # 数据库迁移文件
│   └── package.json
│
└── docs/                          # 项目文档
    ├── zh/                        # 中文文档
    └── en/                        # 英文文档
```

---

## 2. 前端架构

### 2.1 前端技术架构

```mermaid
graph TB
    subgraph "展示层"
        Pages[页面组件]
        Layouts[布局组件]
        Dialogs[对话框组件]
    end

    subgraph "组件层"
        BusinessComponents[业务组件]
        UIComponents[UI 基础组件]
    end

    subgraph "状态管理层"
        ReactHooks[React Hooks]
        Context[React Context]
        URLParams[URL Parameters]
    end

    subgraph "服务层"
        APIClient[Axios API Client]
        Utils[工具函数]
        I18n[国际化]
    end

    subgraph "样式层"
        Tailwind[Tailwind CSS]
        Shadcn[Shadcn UI]
    end

    Pages --> Layouts
    Pages --> Dialogs
    Pages --> BusinessComponents
    BusinessComponents --> UIComponents
    BusinessComponents --> ReactHooks
    BusinessComponents --> Context
    BusinessComponents --> APIClient
    UIComponents --> Tailwind
    UIComponents --> Shadcn
    APIClient --> Utils
    APIClient --> I18n

    style Pages fill:#61dafb,stroke:#333,stroke-width:2px
    style UIComponents fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style APIClient fill:#ff6b6b,stroke:#333,stroke-width:2px
```

### 2.2 前端模块依赖图

```mermaid
graph LR
    App[App Root] --> Layout[Sidebar Layout]
    Layout --> Dashboard[Dashboard]
    Layout --> Opportunities[Opportunities]
    Layout --> Contracts[Contracts]
    Layout --> Projects[Projects]
    Layout --> Finance[Finance]
    Layout --> Customers[Customers]
    Layout --> Delivery[Delivery]
    Layout --> Settings[Settings]
    
    Dashboard --> Charts[图表组件]
    Dashboard --> Analytics[分析组件]
    
    Opportunities --> OppList[列表视图]
    Opportunities --> OppDetail[详情视图]
    Opportunities --> OppForm[表单组件]
    
    Contracts --> ContractList[合同列表]
    Contracts --> ContractDetail[合同详情]
    Contracts --> MilestoneTemplates[里程碑模板]
    
    Projects --> ProjectList[项目列表]
    Projects --> ProjectDetail[项目详情]
    Projects --> Meetings[会议管理]
    
    Finance --> FundFlow[资金流水]
    Finance --> Invoices[发票管理]
    Finance --> Payments[收款管理]
    
    Customers --> CustomerList[客户列表]
    Customers --> CustomerForm[客户表单]
    
    Delivery --> DeliveryList[交付列表]
    Delivery --> DeliveryDetail[交付详情]
    
    Settings --> UserSettings[用户设置]
    Settings --> SystemSettings[系统设置]
    Settings --> PaymentAccounts[收款账户]
    Settings --> Vendors[供应商管理]

    style App fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style Layout fill:#61dafb,stroke:#333,stroke-width:2px
```

### 2.3 前端数据流图

```mermaid
sequenceDiagram
    participant User as 用户
    participant Component as React 组件
    participant Hooks as Custom Hooks
    participant API as API Client
    participant Backend as 后端服务

    User->>Component: 触发动作 (点击/输入)
    Component->>Hooks: 调用处理函数
    Hooks->>API: 发送请求
    API->>Backend: HTTP Request (JSON)
    Backend-->>API: HTTP Response
    API-->>Hooks: 返回数据
    Hooks->>Hooks: 状态更新
    Hooks-->>Component: 触发重新渲染
    Component-->>User: 显示结果

    Note over API,Backend: JWT Token 认证
    Note over Hooks,Component: 状态管理
```

---

## 3. 后端架构

### 3.1 后端模块架构图

```mermaid
graph TB
    subgraph "入口层"
        Main[main.ts]
        AppModule[App Module]
    end

    subgraph "认证层"
        AuthModule[Auth Module]
        AuthService[Auth Service]
        JwtStrategy[JWT Strategy]
        LocalStrategy[Local Strategy]
        Guards[Guards]
    end

    subgraph "业务模块层"
        Opportunities[Opportunities Module]
        Contracts[Contracts Module]
        Projects[Projects Module]
        Finance[Finance Module]
        Procurements[Procurements Module]
        Customers[Customers Module]
        Dashboard[Dashboard Module]
        Milestones[Milestones Module]
        Users[Users Module]
        Vendors[Vendors Module]
        PaymentAccounts[Payment Accounts Module]
    end

    subgraph "数据访问层"
        PrismaModule[Prisma Module]
        PrismaService[Prisma Service]
    end

    subgraph "基础设施层"
        FileUpload[文件上传]
        Audit[Audit 审计]
        AI[AI 服务]
    end

    Main --> AppModule
    AppModule --> AuthModule
    AppModule --> Opportunities
    AppModule --> Contracts
    AppModule --> Projects
    AppModule --> Finance
    AppModule --> Procurements
    AppModule --> Customers
    AppModule --> Dashboard
    AppModule --> Milestones
    AppModule --> Users
    AppModule --> Vendors
    AppModule --> PaymentAccounts
    AppModule --> PrismaModule
    AppModule --> FileUpload
    AppModule --> Audit
    AppModule --> AI

    AuthModule --> AuthService
    AuthService --> JwtStrategy
    AuthService --> LocalStrategy
    AuthService --> Guards

    Opportunities --> PrismaService
    Contracts --> PrismaService
    Projects --> PrismaService
    Finance --> PrismaService
    Procurements --> PrismaService
    Customers --> PrismaService
    Dashboard --> PrismaService
    Milestones --> PrismaService
    Users --> PrismaService
    Vendors --> PrismaService
    PaymentAccounts --> PrismaService

    style Main fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style AppModule fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PrismaService fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

### 3.2 后端 API 路由图

```mermaid
graph LR
    subgraph "认证路由"
        AuthAPI[/api/auth/*]
    end

    subgraph "业务路由"
        OppAPI[/api/opportunities/*]
        ContractAPI[/api/contracts/*]
        ProjectAPI[/api/projects/*]
        FinanceAPI[/api/finance/*]
        ProcurementAPI[/api/procurements/*]
        CustomerAPI[/api/customers/*]
        DashboardAPI[/api/dashboard/*]
        MilestoneAPI[/api/milestones/*]
        UserAPI[/api/users/*]
        VendorAPI[/api/vendors/*]
        PaymentAccountAPI[/api/payment-accounts/*]
    end

    subgraph "文件路由"
        UploadAPI[/api/uploads/*]
        StaticFiles[/uploads/*]
    end

    AuthAPI --> Login[登录]
    AuthAPI --> Logout[登出]
    AuthAPI --> Profile[个人信息]

    OppAPI --> OppCRUD[商机 CRUD]
    ContractAPI --> ContractCRUD[合同 CRUD]
    ProjectAPI --> ProjectCRUD[项目 CRUD]
    FinanceAPI --> FinanceCRUD[财务 CRUD]
    ProcurementAPI --> ProcurementCRUD[采购 CRUD]
    CustomerAPI --> CustomerCRUD[客户 CRUD]
    DashboardAPI --> DashboardData[仪表盘数据]
    MilestoneAPI --> MilestoneCRUD[里程碑 CRUD]
    UserAPI --> UserCRUD[用户 CRUD]
    VendorAPI --> VendorCRUD[供应商 CRUD]
    PaymentAccountAPI --> PaymentAccountCRUD[收款账户 CRUD]

    UploadAPI --> FileUpload[文件上传]
    StaticFiles --> FileDownload[文件下载]

    style AuthAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style OppAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style ContractAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style ProjectAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style FinanceAPI fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
```

### 3.3 后端服务依赖图

```mermaid
graph TB
    subgraph "核心服务"
        AuthService[认证服务]
        PrismaService[数据库服务]
        FileService[文件服务]
    end

    subgraph "业务服务"
        OppService[商机服务]
        ContractService[合同服务]
        ProjectService[项目服务]
        FinanceService[财务服务]
        ProcurementService[采购服务]
        CustomerService[客户服务]
        MilestoneService[里程碑服务]
        UserService[用户服务]
        VendorService[供应商服务]
        DashboardService[仪表盘服务]
    end

    subgraph "辅助服务"
        AuditService[审计服务]
        AIService[AI 服务]
    end

    OppService --> AuthService
    OppService --> PrismaService
    OppService --> FileService

    ContractService --> AuthService
    ContractService --> PrismaService
    ContractService --> MilestoneService
    ContractService --> FileService

    ProjectService --> AuthService
    ProjectService --> PrismaService
    ProjectService --> ContractService

    FinanceService --> AuthService
    FinanceService --> PrismaService
    FinanceService --> ContractService
    FinanceService --> MilestoneService

    ProcurementService --> AuthService
    ProcurementService --> PrismaService
    ProcurementService --> VendorService

    CustomerService --> AuthService
    CustomerService --> PrismaService

    MilestoneService --> AuthService
    MilestoneService --> PrismaService

    UserService --> AuthService
    UserService --> PrismaService

    VendorService --> AuthService
    VendorService --> PrismaService

    DashboardService --> AuthService
    DashboardService --> PrismaService
    DashboardService --> OppService
    DashboardService --> ContractService
    DashboardService --> ProjectService
    DashboardService --> FinanceService

    ContractService --> AuditService
    FinanceService --> AuditService

    style AuthService fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PrismaService fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

---

## 4. 数据流架构

### 4.1 数据库 ER 图

```mermaid
erDiagram
    USER ||--o{ OPPORTUNITY : creates
    USER ||--o{ CONTRACT : manages
    USER ||--o{ PROJECT : leads
    USER ||--o{ INVOICE : processes
    USER ||--o{ PAYMENT : records
    USER ||--o{ MEETING : attends
    USER ||--o{ FOLLOW_UP : conducts

    CUSTOMER ||--o{ OPPORTUNITY : has
    CUSTOMER ||--o{ CONTRACT : signs
    CUSTOMER ||--o{ PROJECT : owns
    CUSTOMER ||--o{ PAYMENT_ACCOUNT : uses

    OPPORTUNITY ||--|| CONTRACT : converts_to
    CONTRACT ||--o{ MILESTONE_TEMPLATE : defines
    CONTRACT ||--o{ MILESTONE : contains
    CONTRACT ||--o{ CONTRACT_LINE_ITEM : has
    CONTRACT ||--|| PROJECT : triggers
    CONTRACT ||--o{ INVOICE : generates
    CONTRACT ||--o{ PAYMENT : receives

    PROJECT ||--o{ MEETING : schedules
    PROJECT ||--o{ DELIVERY_TASK : contains
    PROJECT ||--|| CONTRACT : fulfills

    MILESTONE ||--o{ INVOICE : triggers
    MILESTONE ||--o{ PAYMENT : settled_by

    INVOICE ||--o{ PAYMENT : paid_by
    INVOICE ||--|| PAYMENT_ACCOUNT : deposited_to

    VENDOR ||--o{ PROCUREMENT : supplies
    PROCUREMENT ||--o{ PROCUREMENT_CONTRACT : has
    PROCUREMENT ||--o{ PROCUREMENT_INVOICE : generates
    PROCUREMENT ||--o{ PROCUREMENT_PAYMENT : paid_by

    USER {
        string id PK
        string username
        string password
        string role
        string email
    }

    CUSTOMER {
        string id PK
        string name
        string industry
        string region
    }

    OPPORTUNITY {
        string id PK
        string name
        string status
        decimal amount
        string customer_id FK
    }

    CONTRACT {
        string id PK
        string contract_number
        decimal total_amount
        string status
        string opportunity_id FK
        string customer_id FK
    }

    MILESTONE {
        string id PK
        string name
        decimal amount
        string status
        string contract_id FK
    }

    PROJECT {
        string id PK
        string name
        string status
        string contract_id FK
    }

    INVOICE {
        string id PK
        string invoice_number
        decimal amount
        string status
        string contract_id FK
        string milestone_id FK
    }

    PAYMENT {
        string id PK
        decimal amount
        date payment_date
        string invoice_id FK
    }

    VENDOR {
        string id PK
        string name
        string contact_info
    }

    PROCUREMENT {
        string id PK
        string name
        decimal amount
        string vendor_id FK
    }
```

### 4.2 核心业务数据流图

#### 4.2.1 线索到回款主流程

```mermaid
sequenceDiagram
    participant Sales as 销售人员
    participant CRM as CRM 模块
    participant CLM as CLM 模块
    participant PM as PM 模块
    participant Finance as 财务模块

    Sales->>CRM: 创建商机
    CRM->>CRM: 商机跟进
    CRM->>CRM: 商机赢单 (Won)
    
    Sales->>CLM: 创建合同 (从商机)
    CLM->>CLM: 定义里程碑
    CLM->>CLM: 合同审批
    CLM->>CLM: 合同签署 (Signed)
    
    CLM->>PM: 自动创建项目
    PM->>PM: 项目执行
    PM->>PM: 里程碑完成
    
    PM->>CLM: 确认里程碑 (Verified)
    CLM->>Finance: 触发开票
    
    Finance->>Finance: 生成发票
    Finance->>Finance: 发送发票
    Finance->>Finance: 记录收款
    
    Finance->>CLM: 更新里程碑状态 (Paid)
    CLM->>PM: 通知项目结项
```

#### 4.2.2 合同创建流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Frontend as 前端
    participant Backend as 后端 API
    participant Contract as 合同服务
    participant Milestone as 里程碑服务
    participant Database as 数据库

    User->>Frontend: 填写合同信息
    Frontend->>Frontend: 表单验证
    Frontend->>Backend: POST /api/contracts
    Backend->>Contract: 创建合同
    Contract->>Contract: 验证商机状态
    Contract->>Milestone: 验证里程碑金额
    Milestone->>Database: 查询商机数据
    Database-->>Milestone: 返回数据
    Milestone-->>Contract: 验证通过
    Contract->>Database: 保存合同
    Database-->>Contract: 返回合同 ID
    Contract->>Milestone: 创建里程碑
    Milestone->>Database: 保存里程碑
    Database-->>Milestone: 保存成功
    Milestone-->>Contract: 创建完成
    Contract-->>Backend: 返回合同数据
    Backend-->>Frontend: 返回响应
    Frontend-->>User: 显示成功

    Note over Frontend,Backend: JWT 认证
    Note over Contract,Milestone: 业务规则验证
```

#### 4.2.3 发票到收款流程

```mermaid
sequenceDiagram
    participant Finance as 财务人员
    participant Frontend as 前端
    participant Backend as 后端 API
    participant Invoice as 发票服务
    participant Payment as 收款服务
    participant Database as 数据库

    Finance->>Frontend: 创建发票
    Frontend->>Backend: POST /api/finance/invoices
    Backend->>Invoice: 创建发票
    Invoice->>Database: 查询里程碑
    Database-->>Invoice: 返回里程碑数据
    Invoice->>Database: 保存发票
    Database-->>Invoice: 返回发票 ID
    Invoice->>Database: 更新里程碑状态 (Invoiced)
    Database-->>Invoice: 更新成功
    Invoice-->>Backend: 返回发票数据
    Backend-->>Frontend: 返回响应
    Frontend-->>Finance: 显示成功

    Finance->>Frontend: 录入收款
    Frontend->>Backend: POST /api/finance/payments
    Backend->>Payment: 创建收款
    Payment->>Database: 查询发票
    Database-->>Payment: 返回发票数据
    Payment->>Database: 保存收款
    Database-->>Payment: 返回收款 ID
    Payment->>Database: 更新发票状态 (Paid)
    Database-->>Payment: 更新成功
    Payment->>Database: 更新里程碑状态 (Paid)
    Database-->>Payment: 更新成功
    Payment-->>Backend: 返回收款数据
    Backend-->>Frontend: 返回响应
    Frontend-->>Finance: 显示成功

    Note over Invoice,Payment: 自动核销
    Note over Payment,Database: 更新关联状态
```

---

## 5. 部署架构

### 5.1 开发环境部署架构

```mermaid
graph TB
    subgraph "开发环境"
        DevFE[前端开发服务器<br/>localhost:3002]
        DevBE[后端开发服务器<br/>localhost:3000]
        DevDB[(SQLite 数据库<br/>dev.db)]
    end

    Browser[浏览器] --> DevFE
    DevFE --> DevBE
    DevBE --> DevDB
    DevBE --> DevUploads[本地文件存储<br/>uploads/]

    style DevFE fill:#61dafb,stroke:#333,stroke-width:2px
    style DevBE fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style DevDB fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

### 5.2 生产环境部署架构

```mermaid
graph TB
    subgraph "客户端层"
        Browser[浏览器]
        Mobile[移动设备]
    end

    subgraph "接入层"
        Nginx[Nginx 负载均衡器<br/>反向代理]
        SSL[SSL/TLS 证书]
    end

    subgraph "应用层"
        FE1[前端实例 1<br/>Next.js SSR]
        FE2[前端实例 2<br/>Next.js SSR]
        BE1[后端实例 1<br/>NestJS API]
        BE2[后端实例 2<br/>NestJS API]
    end

    subgraph "数据层"
        PrimaryDB[(PostgreSQL 主库)]
        ReplicaDB[(PostgreSQL 从库)]
    end

    subgraph "存储层"
        S3[对象存储<br/>文件存储]
        CDN[CDN 加速]
    end

    subgraph "缓存层"
        Redis[Redis 缓存]
    end

    Browser --> SSL
    Mobile --> SSL
    SSL --> Nginx
    Nginx --> FE1
    Nginx --> FE2
    FE1 --> BE1
    FE1 --> BE2
    FE2 --> BE1
    FE2 --> BE2
    BE1 --> PrimaryDB
    BE2 --> ReplicaDB
    BE1 --> Redis
    BE2 --> Redis
    BE1 --> S3
    BE2 --> S3
    S3 --> CDN
    CDN --> Browser

    style Nginx fill:#009639,stroke:#333,stroke-width:2px,color:#fff
    style FE1 fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style FE2 fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style BE1 fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style BE2 fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style PrimaryDB fill:#336791,stroke:#333,stroke-width:2px,color:#fff
    style ReplicaDB fill:#336791,stroke:#333,stroke-width:2px,color:#fff
    style Redis fill:#dc382d,stroke:#333,stroke-width:2px,color:#fff
    style S3 fill:#ff9900,stroke:#333,stroke-width:2px,color:#fff
```

### 5.3 Docker 容器化部署架构

```mermaid
graph TB
    subgraph "Docker Compose"
        subgraph "Frontend Container"
            Frontend[Next.js<br/>Port: 3000]
        end

        subgraph "Backend Container"
            Backend[NestJS<br/>Port: 3001]
            Prisma[Prisma ORM]
        end

        subgraph "Database Volume"
            DBVolume[(PostgreSQL Data<br/>Volume)]
        end

        subgraph "Upload Volume"
            UploadVolume[Uploads Volume]
        end
    end

    User[用户] --> Frontend
    Frontend --> Backend
    Backend --> Prisma
    Prisma --> DBVolume
    Backend --> UploadVolume

    style Frontend fill:#61dafb,stroke:#333,stroke-width:2px
    style Backend fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style DBVolume fill:#336791,stroke:#333,stroke-width:2px,color:#fff
```

---

## 6. 技术栈详解

### 6.1 前端技术栈

```mermaid
mindmap
  root((前端技术栈))
    框架
      Next.js 16.1.1
      React 19.2.3
      TypeScript 5.x
    UI 组件
      Shadcn UI
      Radix UI
      Tailwind CSS 4.x
    状态管理
      React Hooks
      React Context
      URL Parameters
    HTTP 客户端
      Axios
    表单处理
      React Hook Form 7.x
      Zod 验证
    图表库
      ECharts 6.x
      Recharts 3.x
      D3.js
    富文本编辑器
      TipTap 3.x
    地图
      React Simple Maps
    国际化
      自研 i18n 方案
```

### 6.2 后端技术栈

```mermaid
mindmap
  root((后端技术栈))
    框架
      NestJS 11.x
      TypeScript 5.x
    数据库
      Prisma 6.x
      SQLite (开发)
      PostgreSQL (生产)
    认证授权
      Passport.js 0.7.x
      JWT 11.x
      Bcrypt 6.x
    文件上传
      Multer 2.x
    数据验证
      Class Validator 0.14.x
      Class Transformer 0.5.x
    AI 服务
      OpenAI SDK 6.x
      Xenova Transformers 2.x
    文档处理
      PDF Parse 2.x
```

### 6.3 开发工具链

```mermaid
graph LR
    subgraph "代码编辑器"
        VSCode[Visual Studio Code]
    end

    subgraph "版本控制"
        Git[Git]
        GitHub[GitHub]
    end

    subgraph "包管理"
        NPM[NPM]
    end

    subgraph "代码质量"
        ESLint[ESLint]
        Prettier[Prettier]
    end

    subgraph "构建工具"
        Webpack[Webpack]
        Turbopack[Turbopack]
    end

    subgraph "测试"
        Jest[Jest]
        Supertest[Supertest]
    end

    subgraph "容器化"
        Docker[Docker]
        DockerCompose[Docker Compose]
    end

    VSCode --> Git
    Git --> GitHub
    NPM --> ESLint
    NPM --> Prettier
    NPM --> Webpack
    NPM --> Jest
    Docker --> DockerCompose

    style VSCode fill:#007acc,stroke:#333,stroke-width:2px,color:#fff
    style Git fill:#f05032,stroke:#333,stroke-width:2px,color:#fff
    style GitHub fill:#181717,stroke:#333,stroke-width:2px,color:#fff
    style NPM fill:#cb3837,stroke:#333,stroke-width:2px,color:#fff
    style Docker fill:#0db7ed,stroke:#333,stroke-width:2px,color:#fff
```

---

## 7. 安全架构

### 7.1 认证授权流程图

```mermaid
sequenceDiagram
    participant User as 用户
    participant Frontend as 前端
    participant Backend as 后端
    participant AuthService as 认证服务
    participant Database as 数据库

    User->>Frontend: 输入用户名/密码
    Frontend->>Backend: POST /api/auth/login
    Backend->>AuthService: 验证凭据
    AuthService->>Database: 查询用户
    Database-->>AuthService: 返回用户数据
    AuthService->>AuthService: 验证密码 (bcrypt)
    AuthService->>AuthService: 生成 JWT Token
    AuthService-->>Backend: 返回 Token
    Backend-->>Frontend: 返回 Token + 用户信息
    Frontend->>Frontend: 存储 Token (localStorage)
    Frontend-->>User: 登录成功

    loop 每次 API 请求
        Frontend->>Backend: 请求 API (携带 Token)
        Backend->>Backend: JWT Guard 验证
        Backend->>AuthService: 验证 Token
        AuthService-->>Backend: Token 有效
        Backend->>Backend: 执行业务逻辑
        Backend-->>Frontend: 返回数据
    end

    Note over Frontend,Backend: Authorization: Bearer <token>
    Note over AuthService: Token 有效期：7 天
```

### 7.2 数据安全架构图

```mermaid
graph TB
    subgraph "传输层安全"
        HTTPS[HTTPS/TLS]
        CORS[CORS 策略]
    end

    subgraph "认证层安全"
        JWT[JWT Token]
        Bcrypt[密码加密]
        RBAC[RBAC 权限控制]
    end

    subgraph "应用层安全"
        Validation[输入验证]
        Sanitization[数据清理]
        AuditLog[审计日志]
    end

    subgraph "数据层安全"
        ORM[Prisma ORM]
        Parameterized[参数化查询]
        Encryption[数据加密]
    end

    HTTPS --> CORS
    CORS --> JWT
    JWT --> Bcrypt
    Bcrypt --> RBAC
    RBAC --> Validation
    Validation --> Sanitization
    Sanitization --> AuditLog
    AuditLog --> ORM
    ORM --> Parameterized
    Parameterized --> Encryption

    style HTTPS fill:#009639,stroke:#333,stroke-width:2px,color:#fff
    style JWT fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style RBAC fill:#4a90e2,stroke:#333,stroke-width:2px,color:#fff
    style ORM fill:#2d3748,stroke:#333,stroke-width:2px,color:#fff
```

---

## 8. 模块依赖关系

### 8.1 后端模块依赖矩阵

| 模块 | Auth | Users | Prisma | Opportunities | Contracts | Projects | Finance | Milestones | Customers | Vendors |
|------|------|-------|--------|---------------|-----------|----------|---------|------------|-----------|---------|
| Auth | - | ✓ | ✓ | - | - | - | - | - | - | - |
| Users | ✓ | - | ✓ | - | - | - | - | - | - | - |
| Opportunities | ✓ | ✓ | ✓ | - | - | - | - | - | ✓ | - |
| Contracts | ✓ | ✓ | ✓ | ✓ | - | - | - | ✓ | ✓ | - |
| Projects | ✓ | ✓ | ✓ | - | ✓ | - | - | ✓ | ✓ | - |
| Finance | ✓ | ✓ | ✓ | - | ✓ | ✓ | - | ✓ | ✓ | - |
| Milestones | ✓ | ✓ | ✓ | - | ✓ | ✓ | - | - | - | - |
| Customers | ✓ | ✓ | ✓ | - | - | - | - | - | - | - |
| Vendors | ✓ | ✓ | ✓ | - | - | - | - | - | - | - |
| Procurements | ✓ | ✓ | ✓ | - | - | - | - | - | - | ✓ |
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | - |

### 8.2 前后端 API 接口映射图

```mermaid
graph LR
    subgraph "前端页面"
        DashboardPage[/dashboard]
        OppPage[/opportunities]
        ContractPage[/contracts]
        ProjectPage[/projects]
        FinancePage[/finance]
        CustomerPage[/customers]
    end

    subgraph "后端 API"
        DashboardAPI[/api/dashboard/*]
        OppAPI[/api/opportunities/*]
        ContractAPI[/api/contracts/*]
        ProjectAPI[/api/projects/*]
        FinanceAPI[/api/finance/*]
        CustomerAPI[/api/customers/*]
    end

    DashboardPage --> DashboardAPI
    OppPage --> OppAPI
    ContractPage --> ContractAPI
    ProjectPage --> ProjectAPI
    FinancePage --> FinanceAPI
    CustomerPage --> CustomerAPI

    style DashboardPage fill:#61dafb,stroke:#333,stroke-width:2px
    style OppPage fill:#61dafb,stroke:#333,stroke-width:2px
    style ContractPage fill:#61dafb,stroke:#333,stroke-width:2px
    style ProjectPage fill:#61dafb,stroke:#333,stroke-width:2px
    style FinancePage fill:#61dafb,stroke:#333,stroke-width:2px
    style CustomerPage fill:#61dafb,stroke:#333,stroke-width:2px

    style DashboardAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style OppAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style ContractAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style ProjectAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style FinanceAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
    style CustomerAPI fill:#e0234e,stroke:#333,stroke-width:2px,color:#fff
```

---

## 9. 性能优化架构

### 9.1 前端性能优化

```mermaid
graph TB
    subgraph "代码层面"
        CodeSplitting[代码分割]
        LazyLoading[懒加载]
        TreeShaking[Tree Shaking]
    end

    subgraph "渲染层面"
        SSR[服务端渲染 SSR]
        ISR[增量静态生成 ISR]
        Memoization[React.memo]
    end

    subgraph "网络层面"
        HTTPCache[HTTP 缓存]
        CDN[CDN 加速]
        Compression[Gzip/Brotli]
    end

    subgraph "数据层面"
        Pagination[分页]
        VirtualScroll[虚拟滚动]
        Debounce[防抖节流]
    end

    CodeSplitting --> LazyLoading
    LazyLoading --> TreeShaking
    SSR --> ISR
    ISR --> Memoization
    HTTPCache --> CDN
    CDN --> Compression
    Pagination --> VirtualScroll
    VirtualScroll --> Debounce

    style SSR fill:#0070f3,stroke:#333,stroke-width:2px,color:#fff
    style CDN fill:#ff9900,stroke:#333,stroke-width:2px,color:#fff
```

### 9.2 后端性能优化

```mermaid
graph TB
    subgraph "数据库层面"
        Indexing[索引优化]
        ConnectionPool[连接池]
        QueryOptimization[查询优化]
    end

    subgraph "应用层面"
        Caching[Redis 缓存]
        AsyncProcessing[异步处理]
        BatchOperations[批量操作]
    end

    subgraph "架构层面"
        LoadBalancing[负载均衡]
        HorizontalScaling[水平扩展]
        Microservices[微服务化]
    end

    Indexing --> ConnectionPool
    ConnectionPool --> QueryOptimization
    QueryOptimization --> Caching
    Caching --> AsyncProcessing
    AsyncProcessing --> BatchOperations
    BatchOperations --> LoadBalancing
    LoadBalancing --> HorizontalScaling
    HorizontalScaling --> Microservices

    style Caching fill:#dc382d,stroke:#333,stroke-width:2px,color:#fff
    style LoadBalancing fill:#009639,stroke:#333,stroke-width:2px,color:#fff
```

---

## 10. 监控与日志架构

### 10.1 系统监控架构

```mermaid
graph TB
    subgraph "应用监控"
        APM[APM 性能监控]
        ErrorTracking[错误追踪]
        Uptime[正常运行时间]
    end

    subgraph "日志系统"
        AppLogs[应用日志]
        AccessLogs[访问日志]
        ErrorLogs[错误日志]
    end

    subgraph "业务监控"
        BusinessMetrics[业务指标]
        UserAnalytics[用户分析]
        ConversionFunnel[转化漏斗]
    end

    subgraph "告警系统"
        EmailAlert[邮件告警]
        SMSAlert[短信告警]
        WebhookAlert[Webhook 告警]
    end

    APM --> ErrorTracking
    ErrorTracking --> Uptime
    AppLogs --> AccessLogs
    AccessLogs --> ErrorLogs
    BusinessMetrics --> UserAnalytics
    UserAnalytics --> ConversionFunnel
    ErrorTracking --> EmailAlert
    ErrorLogs --> SMSAlert
    BusinessMetrics --> WebhookAlert

    style APM fill:#9333ea,stroke:#333,stroke-width:2px,color:#fff
    style AppLogs fill:#0ea5e9,stroke:#333,stroke-width:2px,color:#fff
    style EmailAlert fill:#dc2626,stroke:#333,stroke-width:2px,color:#fff
```

---

## 附录

### A. 端口配置

| 服务 | 默认端口 | 说明 |
|------|----------|------|
| 前端开发服务器 | 3002 | Next.js Dev Server |
| 后端开发服务器 | 3000 | NestJS Dev Server |
| 后端生产服务器 | 3001 | NestJS Prod Server (Docker) |
| 数据库 (SQLite) | N/A | 文件数据库 |
| 数据库 (PostgreSQL) | 5432 | 生产环境数据库 |
| Redis | 6379 | 缓存服务 |

### B. 环境变量配置

#### 前端环境变量
```bash
# API 配置
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_API_TIMEOUT=30000

# 功能开关
NEXT_PUBLIC_ENABLE_AI=true
NEXT_PUBLIC_ENABLE_ANALYTICS=true
```

#### 后端环境变量
```bash
# 服务器配置
PORT=3000
CORS_ORIGIN=http://localhost:3002

# 数据库配置
DATABASE_URL=file:./dev.db

# 认证配置
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# AI 服务配置
OPENAI_API_KEY=sk-xxx

# 文件上传配置
UPLOAD_MAX_SIZE=50mb
UPLOAD_DEST=uploads/
```

### C. 文件存储结构

```
uploads/
├── opportunities/      # 商机相关文件
├── contracts/          # 合同相关文件
├── projects/           # 项目相关文件
│   └── meetings/       # 会议纪要文件
├── finance/            # 财务相关文件
│   ├── invoices/       # 发票文件
│   └── payments/       # 收款凭证
├── procurements/       # 采购相关文件
│   └── procurement-docs/ # 采购文档
└── customers/          # 客户相关文件
```

---

*文档结束*
>>>>>>> d4dc0b6 (111112)
