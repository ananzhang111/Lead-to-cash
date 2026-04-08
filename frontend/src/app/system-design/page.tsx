'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  architectureHighlights,
  architectureLayers,
  dailyTasks,
  designStages,
  milestoneFocus,
  optimizationSuggestions,
  StageStatus,
} from '@/lib/system-design-data';
import {
  Activity,
  Blocks,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  GitBranch,
  Layers3,
  Sparkles,
} from 'lucide-react';

const statusLabelMap: Record<StageStatus, string> = {
  done: '已完成',
  in_progress: '进行中',
  pending: '未开始',
};

function getStatusClass(status: StageStatus) {
  if (status === 'done') return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  if (status === 'in_progress') return 'border-amber-200 bg-amber-50 text-amber-700';
  return 'border-slate-200 bg-slate-100 text-slate-700';
}

const groupedTasks = dailyTasks.reduce<Record<string, typeof dailyTasks>>((acc, task) => {
  if (!acc[task.category]) acc[task.category] = [];
  acc[task.category].push(task);
  return acc;
}, {});

const completedCount = dailyTasks.filter((task) => task.status === 'done').length;
const inProgressCount = dailyTasks.filter((task) => task.status === 'in_progress').length;
const pendingCount = dailyTasks.filter((task) => task.status === 'pending').length;
const totalCount = dailyTasks.length;
const completionRate = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

const stageStats = [
  { label: '总任务数', value: String(totalCount), note: '来自最新项目计划表' },
  { label: '已完成', value: String(completedCount), note: '当前已落地并关闭' },
  { label: '进行中', value: String(inProgressCount), note: '当前需要持续跟进' },
  { label: '完成率', value: `${completionRate}%`, note: '按任务状态自动估算' },
];

const sectionIcons = [Blocks, GitBranch, FolderKanban, Layers3];

export default function SystemDesignPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(30,64,175,0.14),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="relative overflow-hidden rounded-[32px] border border-slate-200/80 bg-white/90 p-8 shadow-[0_24px_80px_-32px_rgba(15,23,42,0.35)] backdrop-blur">
          <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.18),_transparent_58%)] lg:block" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <Badge className="w-fit border border-blue-200 bg-blue-50 px-3 py-1 text-blue-700 hover:bg-blue-50">
                系统设计
              </Badge>
              <div className="space-y-3">
                <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-slate-950">
                  LTC 系统设计与项目推进总览
                </h1>
                <p className="max-w-3xl text-sm leading-7 text-slate-600">
                  现在这页已经同步最近一轮真实进展：采购合同联动修复、AI 助手中文化、Docker 运行版本更新、LM Studio 本地模型接入，以及 GitLab / 数据库快照交付留痕。
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {stageStats.map((item) => (
                  <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <div className="text-xs tracking-[0.24em] text-slate-400">{item.label}</div>
                    <div className="mt-2 text-3xl font-semibold text-slate-950">{item.value}</div>
                    <div className="mt-1 text-xs text-slate-500">{item.note}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {milestoneFocus.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-5 text-white shadow-sm"
                >
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</div>
                  <div className="mt-3 text-lg font-semibold leading-7">{item.value}</div>
                  <div className="mt-2 text-sm leading-6 text-slate-300">{item.hint}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <Sparkles className="h-5 w-5 text-blue-600" />
                系统设计优化建议
              </CardTitle>
              <CardDescription>基于当前已经落地的开发、部署和 AI 接入动作，下一步还值得继续补强的点。</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              {optimizationSuggestions.map((item) => (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="text-base font-semibold text-slate-900">{item.title}</div>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <Activity className="h-5 w-5 text-blue-600" />
                进度分布
              </CardTitle>
              <CardDescription>把最近一轮开发、部署、AI 接入和后续计划拆开看，页面会更有管理感。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
                  <span>总体完成度</span>
                  <span>{completionRate}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500" style={{ width: `${completionRate}%` }} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="text-sm text-emerald-700">已完成</div>
                  <div className="mt-2 text-2xl font-semibold text-emerald-900">{completedCount}</div>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                  <div className="text-sm text-amber-700">进行中</div>
                  <div className="mt-2 text-2xl font-semibold text-amber-900">{inProgressCount}</div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-100 p-4">
                  <div className="text-sm text-slate-700">未开始</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-900">{pendingCount}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <GitBranch className="h-5 w-5 text-blue-600" />
                系统架构与实施主线
              </CardTitle>
              <CardDescription>用更接近交付文档的方式，把系统设计主线和技术支撑层分开说明。</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {architectureHighlights.map((item, index) => {
                const Icon = sectionIcons[index % sectionIcons.length];
                return (
                  <div key={item.title} className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.summary}</p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <Layers3 className="h-5 w-5 text-blue-600" />
                架构分层
              </CardTitle>
              <CardDescription>把“系统设计”模块本身做成可读的结构说明，而不是只展示任务清单。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {architectureLayers.map((layer) => (
                <div key={layer.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-base font-semibold text-slate-900">{layer.title}</div>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{layer.role}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {layer.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 shadow-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <CalendarClock className="h-5 w-5 text-blue-600" />
                阶段计划轨道
              </CardTitle>
              <CardDescription>按阶段排布，比单纯表格更容易看出整体节奏。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {designStages.map((stage, index) => (
                <div key={stage.title} className="relative rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  {index < designStages.length - 1 && (
                    <div className="absolute left-[30px] top-[64px] h-[calc(100%-34px)] w-px bg-slate-200" />
                  )}
                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white">
                      {stage.status === 'done' ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-xs">{index + 1}</span>}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-base font-semibold text-slate-900">{stage.title}</h3>
                        <Badge className={getStatusClass(stage.status)}>{statusLabelMap[stage.status]}</Badge>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{stage.description}</p>
                      <div className="mt-3 text-xs tracking-wide text-slate-500">
                        {stage.start} 至 {stage.end}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <ClipboardList className="h-5 w-5 text-blue-600" />
                任务分组视图
              </CardTitle>
              <CardDescription>先按类别把任务聚拢，长表格之前先给人看清结构。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(groupedTasks).map(([category, tasks]) => (
                <div key={category} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-slate-900">{category}</h3>
                    <div className="text-xs text-slate-500">{tasks.length} 项</div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {tasks.slice(0, 4).map((task) => (
                      <div key={task.id} className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="text-xs font-mono text-slate-400">{task.id}</div>
                            <div className="text-sm font-medium text-slate-900">{task.task}</div>
                          </div>
                          <Badge className={getStatusClass(task.status)}>{statusLabelMap[task.status]}</Badge>
                        </div>
                      </div>
                    ))}
                    {tasks.length > 4 && (
                      <div className="text-xs text-slate-500">其余 {tasks.length - 4} 项已在下方完整台账中展开。</div>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <Card className="border-slate-200/80 bg-white/90 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)]">
          <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-950">
                <FolderKanban className="h-5 w-5 text-blue-600" />
                每日推进完整台账
              </CardTitle>
            <CardDescription>这里已补上采购合同联动、AI 助手接入本地模型、Docker 运行版本同步和数据库快照分支提交等最新事项。</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-3xl border border-slate-200">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>序号</TableHead>
                    <TableHead>阶段</TableHead>
                    <TableHead>事项</TableHead>
                    <TableHead>负责人</TableHead>
                    <TableHead>计划时间</TableHead>
                    <TableHead>实际时间</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dailyTasks.map((task) => (
                    <TableRow key={task.id} className="align-top">
                      <TableCell className="font-mono text-xs text-slate-500">{task.id}</TableCell>
                      <TableCell className="min-w-[180px] text-slate-700">{task.category}</TableCell>
                      <TableCell className="min-w-[280px] font-medium text-slate-900">{task.task}</TableCell>
                      <TableCell className="text-slate-700">{task.owner}</TableCell>
                      <TableCell className="text-slate-600">
                        {task.plannedStart} 至 {task.plannedEnd}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {task.actualStart || '-'}
                        {task.actualEnd ? ` 至 ${task.actualEnd}` : ''}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusClass(task.status)}>{statusLabelMap[task.status]}</Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">{task.note || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
