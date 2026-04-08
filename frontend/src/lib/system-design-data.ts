export type StageStatus = "done" | "in_progress" | "pending";

export type DesignStage = {
  title: string;
  description: string;
  start: string;
  end: string;
  status: StageStatus;
};

export type DailyTask = {
  id: string;
  category: string;
  task: string;
  owner: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: StageStatus;
  note?: string;
};

export type ArchitectureLayer = {
  title: string;
  role: string;
  items: string[];
};

export type MilestoneFocus = {
  label: string;
  value: string;
  hint: string;
};

export type OptimizationSuggestion = {
  title: string;
  detail: string;
};

export const architectureHighlights = [
  {
    title: "系统方案",
    summary: "已完成系统性能、系统架构、业务范围等内容整理，并持续把最新开发与部署动作沉淀到系统设计页作为统一展示入口。",
  },
  {
    title: "实施方案",
    summary: "已形成实施计划、实施人员安排、实施保障等内容，当前补充到局域网访问、Docker 运行、分支交付和本地模型接入策略。",
  },
  {
    title: "环境搭建及测试",
    summary: "完成本机 Docker 集成、页面联调、关键功能验证与多轮问题修复，并完成 AI 助手前后端中文化和知识库空库兼容处理。",
  },
  {
    title: "需求开发部署及验证",
    summary: "持续修正合同、商机、系统设计页和知识库模块，并已完成 GitLab 分支推送、数据库快照提交、LM Studio 模型接入验证。",
  },
];

export const architectureLayers: ArchitectureLayer[] = [
  {
    title: "业务入口层",
    role: "负责日常业务操作、台账查看和流程推进。",
    items: ["仪表盘", "商机管理", "合同管理", "项目交付", "财务管理", "系统设计"],
  },
  {
    title: "应用服务层",
    role: "承载业务规则、状态流转、接口编排和权限控制。",
    items: ["商机与投标", "合同与采购合同", "项目交付协同", "发票与资金流水", "知识库与基础资料"],
  },
  {
    title: "技术支撑层",
    role: "负责部署、运行、测试和环境一致性。",
    items: ["Next.js 前端", "NestJS 后端", "Docker 本机集成", "GitLab 版本管理", "LM Studio 本地模型", "接口联调", "问题修复与验证"],
  },
  {
    title: "交付保障层",
    role: "沉淀上线资料、测试结果和后续优化输入。",
    items: ["技术文档", "测试报告", "上线检查", "版本归档", "数据库快照", "需求变更", "Bug 修复"],
  },
];

export const milestoneFocus: MilestoneFocus[] = [
  {
    label: "当前主线",
    value: "Docker 运行版本稳定 + AI 助手接入本地模型",
    hint: "采购合同自动关联、聊天框中文化、后端接入 LM Studio 已落地，当前聚焦页面回归验证与体验打磨",
  },
  {
    label: "近期节点",
    value: "AI 助手可用版联调完成",
    hint: "当前窗口 2026-04-02 起，已完成中文界面、兜底回答、本地模型接入与接口修复",
  },
  {
    label: "本轮新增",
    value: "采购合同联动 + 知识库 AI 助手接入",
    hint: "已完成 URL 自动带关联合同、Docker 运行版本同步、LM Studio 模型接入与中文回复验证",
  },
  {
    label: "后续重点",
    value: "回归验证 + 文档沉淀 + 二开排期",
    hint: "继续整理上线检查、AI 使用说明、数据库快照管理和后续功能优化清单",
  },
];

export const designStages: DesignStage[] = [
  {
    title: "系统方案",
    description: "完成系统性能、系统架构、业务范围等内容。",
    start: "2026-03-11",
    end: "2026-03-11",
    status: "done",
  },
  {
    title: "实施方案",
    description: "完成实施计划、实施人员安排、实施保障等内容。",
    start: "2026-03-11",
    end: "2026-03-11",
    status: "done",
  },
  {
    title: "环境搭建及测试",
    description: "完成网页、归档系统测试环境部署、系统功能验证和问题修复。",
    start: "2026-03-11",
    end: "2026-03-13",
    status: "done",
  },
  {
    title: "需求开发部署及验证",
    description: "测试验证新开发功能，及时处理测试发现的问题，并补充采购合同联动、AI 助手中文化、Docker 运行版本同步与本地模型接入。",
    start: "2026-03-16",
    end: "2026-04-02",
    status: "done",
  },
  {
    title: "v1.0系统上线试运行",
    description: "以当前 Docker 版本为试运行基线，继续完善技术文档、AI 使用说明、测试报告和回归清单。",
    start: "2026-03-19",
    end: "2026-04-05",
    status: "in_progress",
  },
  {
    title: "需求变更，新增需求以及 bug 修复",
    description: "上线试运行至少两个星期，验收后进行项目验收，同步完善技术文档。",
    start: "2026-03-27",
    end: "2026-04-10",
    status: "pending",
  },
  {
    title: "需求变更后测试",
    description: "测试运行至少一周，输出测试报告。",
    start: "2026-04-13",
    end: "2026-04-17",
    status: "pending",
  },
];

export const dailyTasks: DailyTask[] = [
  { id: "1.1", category: "项目启动阶段（方案设计）", task: "项目时间安排规划", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-13", actualStart: "2026-03-11", actualEnd: "2026-03-13", status: "done" },
  { id: "1.2", category: "项目启动阶段（方案设计）", task: "项目方案计划", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-13", actualStart: "2026-03-11", actualEnd: "2026-03-13", status: "done" },
  { id: "1.3", category: "项目启动阶段（方案设计）", task: "v1.0正式试运行前服务器部署", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-13", actualStart: "2026-03-11", actualEnd: "2026-03-19", status: "in_progress" },
  { id: "2.1", category: "环境搭建和功能验证", task: "商机来源新增（连接商机新增线索来源接口）", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done" },
  { id: "2.1.1", category: "环境搭建和功能验证", task: "厂商管理编辑模块字段调整", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done", note: "环境部署后测试端口" },
  { id: "2.1.2", category: "环境搭建和功能验证", task: "商机合同列表点击查看才能进入详情", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done" },
  { id: "2.1.3", category: "环境搭建和功能验证", task: "合同详情内的里程碑加输入框，关联采购合同加上传按钮", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done" },
  { id: "2.2", category: "环境搭建和功能验证", task: "投标状态（草稿和进行中删除）", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done" },
  { id: "2.3", category: "环境搭建和功能验证", task: "合同状态改成草稿和签订", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done" },
  { id: "2.4", category: "环境搭建和功能验证", task: "修复合同金额乱码", owner: "陈禹冰、张怀安", plannedStart: "2026-03-11", plannedEnd: "2026-03-11", actualStart: "2026-03-11", actualEnd: "2026-03-11", status: "done" },
  { id: "2.4.1", category: "功能优化 / 二次开发 / 集成对接", task: "合同类型的选择", owner: "陈禹冰、张怀安", plannedStart: "2026-03-12", plannedEnd: "2026-03-12", actualStart: "2026-03-12", actualEnd: "2026-03-12", status: "done" },
  { id: "2.4.2", category: "功能优化 / 二次开发 / 集成对接", task: "文档添加输入框、上传按钮", owner: "陈禹冰、张怀安", plannedStart: "2026-03-12", plannedEnd: "2026-03-12", actualStart: "2026-03-12", actualEnd: "2026-03-12", status: "done" },
  { id: "2.4.3", category: "功能优化 / 二次开发 / 集成对接", task: "修复网页报错", owner: "陈禹冰、张怀安", plannedStart: "2026-03-12", plannedEnd: "2026-03-12", actualStart: "2026-03-12", actualEnd: "2026-03-12", status: "done" },
  { id: "2.4.4", category: "功能优化 / 二次开发 / 集成对接", task: "合并发票和财务", owner: "陈禹冰、张怀安", plannedStart: "2026-03-12", plannedEnd: "2026-03-12", actualStart: "2026-03-12", actualEnd: "2026-03-12", status: "done" },
  { id: "2.4.5", category: "功能优化 / 二次开发 / 集成对接", task: "不能重复提交合同", owner: "陈禹冰、张怀安", plannedStart: "2026-03-12", plannedEnd: "2026-03-12", actualStart: "2026-03-12", actualEnd: "2026-03-12", status: "done" },
  { id: "2.5", category: "功能优化 / 二次开发 / 集成对接", task: "在左边侧栏加一条系统设计", owner: "陈禹冰、张怀安", plannedStart: "2026-03-18", plannedEnd: "2026-03-18", actualStart: "2026-03-18", actualEnd: "2026-03-18", status: "done" },
  { id: "2.6", category: "功能优化 / 二次开发 / 集成对接", task: "在本机上用 Docker 集成项目", owner: "陈禹冰、张怀安", plannedStart: "2026-03-18", plannedEnd: "2026-03-18", actualStart: "2026-03-18", actualEnd: "2026-03-18", status: "done" },
  { id: "2.7", category: "功能优化 / 二次开发 / 集成对接", task: "商机详情页交易类型改为受控下拉并修复编辑回显", owner: "陈禹冰、张怀安", plannedStart: "2026-03-25", plannedEnd: "2026-03-25", actualStart: "2026-03-25", actualEnd: "2026-03-25", status: "done" },
  { id: "2.8", category: "功能优化 / 二次开发 / 集成对接", task: "合同详情创建人改为输入框可编辑", owner: "陈禹冰、张怀安", plannedStart: "2026-03-25", plannedEnd: "2026-03-25", actualStart: "2026-03-25", actualEnd: "2026-03-25", status: "done" },
  { id: "2.9", category: "功能优化 / 二次开发 / 集成对接", task: "商机来源分布图中文化并兼容对象型来源数据", owner: "陈禹冰、张怀安", plannedStart: "2026-03-25", plannedEnd: "2026-03-25", actualStart: "2026-03-25", actualEnd: "2026-03-25", status: "done" },
  { id: "2.10", category: "功能优化 / 二次开发 / 集成对接", task: "GitLab 仓库接入、SSH 配置、代码推送并合并到 main", owner: "陈禹冰、张怀安", plannedStart: "2026-03-25", plannedEnd: "2026-03-25", actualStart: "2026-03-25", actualEnd: "2026-03-25", status: "done" },
  { id: "2.11", category: "功能优化 / 二次开发 / 集成对接", task: "系统设计页按最新开发进展同步阶段状态、里程碑与任务台账", owner: "陈禹冰、张怀安", plannedStart: "2026-03-26", plannedEnd: "2026-03-26", actualStart: "2026-03-26", actualEnd: "2026-03-26", status: "done" },
  { id: "2.12", category: "功能优化 / 二次开发 / 集成对接", task: "从销售合同进入新建采购合同时自动带出当前关联销售合同并继承客户信息", owner: "陈禹冰、张怀安", plannedStart: "2026-04-02", plannedEnd: "2026-04-02", actualStart: "2026-04-02", actualEnd: "2026-04-02", status: "done", note: "修复 URL 参数预选、下拉回显和详情兜底加载" },
  { id: "2.13", category: "功能优化 / 二次开发 / 集成对接", task: "知识库 AI 助手前后端中文化，增加常见问题快捷入口与基础规则回复", owner: "陈禹冰、张怀安", plannedStart: "2026-04-02", plannedEnd: "2026-04-02", actualStart: "2026-04-02", actualEnd: "2026-04-02", status: "done", note: "欢迎语、输入框、错误提示与规则回复均已改为中文" },
  { id: "2.14", category: "功能优化 / 二次开发 / 集成对接", task: "修复 AI 聊天在知识库为空时接口断开问题，并完成 Docker 运行版本同步", owner: "陈禹冰、张怀安", plannedStart: "2026-04-02", plannedEnd: "2026-04-02", actualStart: "2026-04-02", actualEnd: "2026-04-02", status: "done", note: "知识库空库时跳过 embedding 检索，/ai/chat 已正常返回 JSON" },
  { id: "2.15", category: "功能优化 / 二次开发 / 集成对接", task: "接入 LM Studio 本地模型，后端改为通过 OpenAI 兼容接口调用 qwen2.5-vl-7b-instruct", owner: "陈禹冰、张怀安", plannedStart: "2026-04-02", plannedEnd: "2026-04-02", actualStart: "2026-04-02", actualEnd: "2026-04-02", status: "done", note: "已验证 backend 容器可访问 host.docker.internal:1234/v1/models" },
  { id: "3.1", category: "上线检查和验证", task: "上线前常规 / 安全检查阶段（上线前一天完成）", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.1.1", category: "上线检查和验证", task: "部署到服务器", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.1.2", category: "上线检查和验证", task: "网页能否正常运行", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.1.3", category: "上线检查和验证", task: "服务器检查", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.1.4", category: "上线检查和验证", task: "功能配置检查", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.1.5", category: "上线检查和验证", task: "系统运行状态及功能检查", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.1.6", category: "上线检查和验证", task: "Bug 修复", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-16", actualEnd: "2026-03-26", status: "done" },
  { id: "3.2", category: "上线检查和验证", task: "上线阶段", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", actualStart: "2026-03-19", actualEnd: "2026-03-26", status: "done" },
  { id: "4.1", category: "上线后需求收集", task: "上线复盘和总结", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", actualStart: "2026-03-19", actualEnd: "2026-03-26", status: "done" },
  { id: "4.2", category: "上线后需求收集", task: "上线后运维保障，发现问题及时解决", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", actualStart: "2026-03-19", actualEnd: "2026-03-26", status: "done" },
  { id: "4.3", category: "上线后需求收集", task: "整理变更需求，新增需求", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", actualStart: "2026-03-19", actualEnd: "2026-03-26", status: "done" },
  { id: "4.4", category: "上线后需求收集", task: "编写上线相关技术文档", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", actualStart: "2026-03-19", actualEnd: "2026-03-26", status: "done" },
  { id: "4.5", category: "上线后需求收集", task: "编写测试用例", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", actualStart: "2026-03-19", actualEnd: "2026-03-26", status: "done" },
  { id: "4.6", category: "上线后需求收集", task: "SQLite 数据库快照提交并推送到 v1 分支，补充分支交付留痕", owner: "陈禹冰、张怀安", plannedStart: "2026-04-02", plannedEnd: "2026-04-02", actualStart: "2026-04-02", actualEnd: "2026-04-02", status: "done", note: "已提交 backend/prisma/dev.db 并推送到远程 v1" },
  { id: "5.1", category: "功能优化 / 二次开发 / 集成对接", task: "二开需求确认，二次开发需求排期", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "5.2", category: "功能优化 / 二次开发 / 集成对接", task: "需求沟通及修改", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "5.3", category: "功能优化 / 二次开发 / 集成对接", task: "方案编写", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "5.4", category: "功能优化 / 二次开发 / 集成对接", task: "集成开发", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "5.5", category: "功能优化 / 二次开发 / 集成对接", task: "集成测试", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "5.6", category: "功能优化 / 二次开发 / 集成对接", task: "基础信息模块的完善（客户、厂商、内部人员、知识库）", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
];

export const optimizationSuggestions: OptimizationSuggestion[] = [
  {
    title: "补 AI 使用与排障说明",
    detail: "现在已经接入 LM Studio 本地模型，建议把模型加载、Docker 环境变量、接口验证和常见故障整理成一页操作说明，降低后续维护成本。",
  },
  {
    title: "把版本与数据库快照纳入页面",
    detail: "既然已经完成 GitLab 分支推送和 SQLite 数据库快照提交，建议在系统设计页增加分支、提交点、数据库快照和发布时间，形成交付留痕。",
  },
  {
    title: "补一张局域网 + Docker + 本地模型架构图",
    detail: "现在已有系统分层、Docker 集成和本地模型接入，下一步建议把前端、后端、SQLite、LM Studio、局域网访问地址与容器关系整理成图示。",
  },
];
