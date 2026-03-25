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
    summary: "完成系统性能、系统架构、业务范围等内容，形成项目总体方案基础。",
  },
  {
    title: "实施方案",
    summary: "完成实施计划、实施人员安排、实施保障等内容，支撑项目交付推进。",
  },
  {
    title: "环境搭建及测试",
    summary: "完成网页、归档系统测试环境部署、系统功能验证和问题修复。",
  },
  {
    title: "需求开发部署及验证",
    summary: "测试验证新开发功能，及时处理测试发现的问题，并形成技术文档初版。",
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
    items: ["Next.js 前端", "NestJS 后端", "Docker 本机集成", "接口联调", "问题修复与验证"],
  },
  {
    title: "交付保障层",
    role: "沉淀上线资料、测试结果和后续优化输入。",
    items: ["技术文档", "测试报告", "上线检查", "需求变更", "Bug 修复"],
  },
];

export const milestoneFocus: MilestoneFocus[] = [
  {
    label: "当前主线",
    value: "需求开发部署及验证",
    hint: "功能验证、问题处理、技术文档初版同步推进",
  },
  {
    label: "近期节点",
    value: "v1.0 系统上线试运行",
    hint: "计划窗口 2026-03-19 至 2026-03-27",
  },
  {
    label: "本轮新增",
    value: "系统设计页 + Docker 集成",
    hint: "来自 2026-03-18 最新更新",
  },
  {
    label: "后续重点",
    value: "上线后需求收集与二开排期",
    hint: "进入试运行后转入优化与集成阶段",
  },
];

export const designStages: DesignStage[] = [
  {
    title: "系统方案",
    description: "完成系统性能、系统架构、业务范围等内容。",
    start: "2026-03-11",
    end: "2026-03-11",
    status: "in_progress",
  },
  {
    title: "实施方案",
    description: "完成实施计划、实施人员安排、实施保障等内容。",
    start: "2026-03-11",
    end: "2026-03-11",
    status: "in_progress",
  },
  {
    title: "环境搭建及测试",
    description: "完成网页、归档系统测试环境部署、系统功能验证和问题修复。",
    start: "2026-03-11",
    end: "2026-03-13",
    status: "in_progress",
  },
  {
    title: "需求开发部署及验证",
    description: "测试验证新开发功能，及时处理测试发现的问题：技术文档（从代码提取到项目的部署上线）初版。",
    start: "2026-03-16",
    end: "2026-03-20",
    status: "in_progress",
  },
  {
    title: "v1.0系统上线试运行",
    description: "由运营申请上线试运行流程，完善技术文档以及业务的测试报告。",
    start: "2026-03-19",
    end: "2026-03-27",
    status: "pending",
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
  { id: "4.1", category: "上线检查和验证", task: "上线前常规 / 安全检查阶段（上线前一天完成）", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.1.1", category: "上线检查和验证", task: "部署到服务器", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.1.3", category: "上线检查和验证", task: "网页能否正常运行", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.1.4", category: "上线检查和验证", task: "服务器检查", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.1.5", category: "上线检查和验证", task: "功能配置检查", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.1.7", category: "上线检查和验证", task: "系统运行状态及功能检查", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.1.8", category: "上线检查和验证", task: "Bug 修复", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "4.2", category: "上线检查和验证", task: "上线阶段", owner: "陈禹冰、张怀安", plannedStart: "2026-03-16", plannedEnd: "2026-03-19", status: "pending" },
  { id: "5.1", category: "上线后需求收集", task: "上线复盘和总结", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", status: "pending" },
  { id: "5.2", category: "上线后需求收集", task: "上线后运维保障，发现问题及时解决", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", status: "pending" },
  { id: "5.3", category: "上线后需求收集", task: "整理变更需求，新增需求", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", status: "pending" },
  { id: "5.4", category: "上线后需求收集", task: "编写上线相关技术文档", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", status: "pending" },
  { id: "5.5", category: "上线后需求收集", task: "编写测试用例", owner: "陈禹冰、张怀安", plannedStart: "2026-03-19", plannedEnd: "2026-03-27", status: "pending" },
  { id: "3.1", category: "功能优化 / 二次开发 / 集成对接", task: "二开需求确认，二次开发需求排期", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "3.3.1", category: "功能优化 / 二次开发 / 集成对接", task: "需求沟通及修改", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "3.3.2", category: "功能优化 / 二次开发 / 集成对接", task: "方案编写", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "3.3.3", category: "功能优化 / 二次开发 / 集成对接", task: "集成开发", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "3.3.4", category: "功能优化 / 二次开发 / 集成对接", task: "集成测试", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
  { id: "3.4", category: "功能优化 / 二次开发 / 集成对接", task: "基础信息模块的完善（客户、厂商、内部人员、知识库）", owner: "陈禹冰、张怀安", plannedStart: "2026-03-27", plannedEnd: "2026-04-10", status: "pending" },
];

export const optimizationSuggestions: OptimizationSuggestion[] = [
  {
    title: "把技术资料拆成固定栏目",
    detail: "建议继续补上“系统架构说明 / 部署说明 / 测试报告 / 变更记录”四块，让系统设计页从进度台账升级为正式交付资料入口。",
  },
  {
    title: "增加阶段过滤和任务检索",
    detail: "当前台账内容已经比较多，下一步适合加入按阶段、状态、负责人筛选，避免表格继续变长后难以定位。",
  },
  {
    title: "补一张正式架构图",
    detail: "现在已经有架构分层描述，下一步建议把前端、后端、数据库、Docker、局域网部署拓扑整理成可视化架构图。",
  },
];
