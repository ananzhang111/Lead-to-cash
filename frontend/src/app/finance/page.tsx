'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DollarSign, FileText, TrendingUp, AlertCircle, Search, ChevronDown, ChevronRight, Building2 } from 'lucide-react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { AgingChart } from '@/components/finance/AgingChart';
import { ProjectHealthTable } from '@/components/finance/ProjectHealthTable';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface InvoiceGroup {
    id: string;
    title: string;
    subtitle: string;
    customer: string;
    totalAmount: number;
    invoices: any[];
}

export default function FinancePage() {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [invoicesLoading, setInvoicesLoading] = useState(true);
    const [invoiceGroups, setInvoiceGroups] = useState<InvoiceGroup[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetchDashboardData();
        fetchInvoices();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const data = await api.get('/finance/dashboard');
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchInvoices = async () => {
        try {
            const data = await api.get('/finance/invoices');

            const groups: { [key: string]: InvoiceGroup } = {};
            const noContractId = 'no-contract';

            data.forEach((invoice: any) => {
                const contract = invoice.contract;
                const groupId = contract?.id || noContractId;

                if (!groups[groupId]) {
                    groups[groupId] = {
                        id: groupId,
                        title: contract?.opportunity?.title || contract?.contractNumber || '无关联合同项目',
                        subtitle: contract?.contractNumber || '-',
                        customer: contract?.opportunity?.customer?.companyName || '未知客户',
                        totalAmount: 0,
                        invoices: [],
                    };
                }

                groups[groupId].invoices.push(invoice);
                groups[groupId].totalAmount += Number(invoice.totalAmount);
            });

            const sortedGroups = Object.values(groups).map(g => {
                g.invoices.sort((a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime());
                return g;
            }).sort((a, b) => {
                const lastDateA = a.invoices[0] ? new Date(a.invoices[0].invoiceDate).getTime() : 0;
                const lastDateB = b.invoices[0] ? new Date(b.invoices[0].invoiceDate).getTime() : 0;
                return lastDateB - lastDateA;
            });

            setInvoiceGroups(sortedGroups);
            setExpandedGroups(new Set(sortedGroups.map(g => g.id)));
        } catch (error) {
            console.error('Failed to fetch invoices:', error);
        } finally {
            setInvoicesLoading(false);
        }
    };

    const toggleGroup = (groupId: string) => {
        const next = new Set(expandedGroups);
        if (next.has(groupId)) {
            next.delete(groupId);
        } else {
            next.add(groupId);
        }
        setExpandedGroups(next);
    };

    const getStatusBadge = (status: string) => {
        const variants: any = {
            Draft: 'secondary',
            Issued: 'default',
            PartiallyPaid: 'warning',
            Paid: 'success',
            Overdue: 'destructive',
            Cancelled: 'outline'
        };
        const labels: any = {
            Draft: '草稿',
            Issued: '已开票',
            PartiallyPaid: '部分收款',
            Paid: '已收款',
            Overdue: '已逾期',
            Cancelled: '已作废'
        };

        return <Badge variant={variants[status] || 'outline'}>{labels[status] || status}</Badge>;
    };

    const filteredGroups = invoiceGroups.filter(group => {
        if (!searchTerm) return true;
        const lowerTerm = searchTerm.toLowerCase();
        if (group.title.toLowerCase().includes(lowerTerm) ||
            group.customer.toLowerCase().includes(lowerTerm)) {
            return true;
        }
        return group.invoices.some(inv => inv.invoiceNumber.toLowerCase().includes(lowerTerm));
    });

    if (loading || invoicesLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-lg">加载中...</div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">财务管理</h1>
                    <p className="text-muted-foreground mt-1">发票、收款与财务概览</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/finance/funds">
                        <Button variant="outline">
                            <TrendingUp className="mr-2 h-4 w-4" />
                            资金管理
                        </Button>
                    </Link>
                    <Link href="/finance/invoices/new">
                        <Button>
                            <FileText className="mr-2 h-4 w-4" />
                            创建发票
                        </Button>
                    </Link>
                </div>
            </div>

            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="overview">财务概览</TabsTrigger>
                    <TabsTrigger value="invoices">发票管理</TabsTrigger>
                    <TabsTrigger value="aging">账龄分析</TabsTrigger>
                    <TabsTrigger value="projects">项目健康度</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">待开票金额</CardTitle>
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-amber-600">
                            ¥{dashboardData?.pendingInvoiceAmount?.toLocaleString() || 0}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {dashboardData?.readyToInvoiceMilestones?.length || 0} 个里程碑待开票
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">应收账款</CardTitle>
                        <TrendingUp className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">
                            ¥{dashboardData?.outstandingAmount?.toLocaleString() || 0}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            已开票未收款
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">已收款金额</CardTitle>
                        <DollarSign className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            ¥{dashboardData?.paidAmount?.toLocaleString() || 0}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            本期已收款
                        </p>
                    </CardContent>
                </Card>
            </div>

            {dashboardData?.readyToInvoiceMilestones && dashboardData.readyToInvoiceMilestones.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>待开票里程碑</CardTitle>
                        <CardDescription>以下里程碑已验收，可进行开票</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {dashboardData.readyToInvoiceMilestones.map((milestone: any) => (
                                <div
                                    key={milestone.id}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                                >
                                    <div className="flex-1">
                                        <div className="font-medium">{milestone.name}</div>
                                        <div className="text-sm text-muted-foreground">
                                            {milestone.contract?.opportunity?.customer?.companyName || '未知客户'}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <div className="font-bold text-lg">¥{Number(milestone.amount).toLocaleString()}</div>
                                            <div className="text-xs text-muted-foreground">{milestone.status}</div>
                                        </div>
                                        <Link href={`/finance/invoices/new?milestoneId=${milestone.id}`}>
                                            <Button size="sm">开票</Button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-3">
                    {dashboardData?.agingAnalysis && (
                        <AgingChart data={dashboardData.agingAnalysis} />
                    )}
                </div>

                <div className="col-span-4">
                    <Card className="h-full">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>最近发票</CardTitle>
                                    <CardDescription>最近创建的发票记录</CardDescription>
                                </div>
                                <a href="#invoice-list">
                                    <Button variant="outline" size="sm">查看全部</Button>
                                </a>
                            </div>
                        </CardHeader>
                        <CardContent>
                            {dashboardData?.recentInvoices && dashboardData.recentInvoices.length > 0 ? (
                                <div className="space-y-3">
                                    {dashboardData.recentInvoices.slice(0, 5).map((invoice: any) => (
                                        <div
                                            key={invoice.id}
                                            className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
                                        >
                                            <div className="flex-1">
                                                <div className="font-medium text-sm">{invoice.invoiceNumber}</div>
                                                <div className="text-xs text-muted-foreground truncate w-40">
                                                    {invoice.contract?.opportunity?.customer?.companyName || '未知客户'}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="text-right">
                                                    <div className="font-bold text-sm">¥{invoice.totalAmount?.toLocaleString()}</div>
                                                    <div className={`text-[10px] ${invoice.status === 'Paid' ? 'text-green-600' :
                                                        invoice.status === 'Overdue' ? 'text-red-600' :
                                                            invoice.status === 'PartiallyPaid' ? 'text-amber-600' :
                                                                'text-muted-foreground'
                                                        }`}>
                                                        {invoice.status}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-muted-foreground">
                                    暂无发票记录
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <div className="w-full">
                {dashboardData?.projectHealth && (
                    <ProjectHealthTable projects={dashboardData.projectHealth} />
                )}
            </div>

            <Card id="invoice-list">
                <div className="p-4 border-b">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                        <Input
                            placeholder="搜索合同、客户、发票号..."
                            className="pl-9"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[40%]">合同 / 发票</TableHead>
                                <TableHead className="w-[20%]">客户</TableHead>
                                <TableHead className="w-[15%]">金额</TableHead>
                                <TableHead className="w-[10%]">状态</TableHead>
                                <TableHead className="w-[15%] text-right">开票日期</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredGroups.map(group => {
                                const isExpanded = expandedGroups.has(group.id);
                                return (
                                    <React.Fragment key={group.id}>
                                        <TableRow
                                            className="bg-slate-50/80 hover:bg-slate-100 cursor-pointer group"
                                            onClick={() => toggleGroup(group.id)}
                                        >
                                            <TableCell className="font-medium">
                                                <div className="flex items-center gap-2">
                                                    {isExpanded ? (
                                                        <ChevronDown className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
                                                    )}
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-semibold text-slate-900">{group.title}</span>
                                                        <span className="text-xs text-slate-500">{group.subtitle}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2 text-slate-600">
                                                    <Building2 className="h-3 w-3" />
                                                    {group.customer}
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-semibold text-slate-700">
                                                ¥{group.totalAmount.toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="bg-white">
                                                    {group.invoices.length} 笔发票
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right text-slate-500 text-sm">
                                                -
                                            </TableCell>
                                        </TableRow>

                                        {isExpanded && group.invoices.map(invoice => (
                                            <TableRow key={invoice.id} className="hover:bg-slate-50">
                                                <TableCell className="pl-10 relative">
                                                    <div className="absolute left-6 top-0 bottom-0 w-px bg-slate-200" />
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-px bg-slate-200" />
                                                        <FileText className="h-3 w-3 text-slate-400" />
                                                        <Link href={`/finance/invoices/${invoice.id}`} className="text-blue-600 hover:underline text-sm font-medium">
                                                            {invoice.invoiceNumber}
                                                        </Link>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-slate-500 text-sm" />
                                                <TableCell className="text-slate-900 font-medium">
                                                    ¥{Number(invoice.totalAmount).toLocaleString()}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(invoice.status)}
                                                </TableCell>
                                                <TableCell className="text-right text-sm text-slate-500">
                                                    {new Date(invoice.invoiceDate).toLocaleDateString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </React.Fragment>
                                );
                            })}

                            {filteredGroups.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                                        暂无发票记录
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
                </TabsContent>

                {/* Invoices Tab */}
                <TabsContent value="invoices" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <div>
                                    <CardTitle>发票管理</CardTitle>
                                    <CardDescription>按合同分组查看所有发票记录</CardDescription>
                                </div>
                                <Link href="/finance/invoices/new">
                                    <Button>
                                        <FileText className="mr-2 h-4 w-4" />
                                        创建发票
                                    </Button>
                                </Link>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                                    <Input
                                        placeholder="搜索合同、客户、发票号..."
                                        className="pl-9"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40%]">合同 / 发票</TableHead>
                                        <TableHead className="w-[20%]">客户</TableHead>
                                        <TableHead className="w-[15%]">金额</TableHead>
                                        <TableHead className="w-[10%]">状态</TableHead>
                                        <TableHead className="w-[15%] text-right">开票日期</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredGroups.map(group => {
                                        const isExpanded = expandedGroups.has(group.id);
                                        return (
                                            <React.Fragment key={group.id}>
                                                <TableRow
                                                    className="bg-slate-50/80 hover:bg-slate-100 cursor-pointer group"
                                                    onClick={() => toggleGroup(group.id)}
                                                >
                                                    <TableCell className="font-medium">
                                                        <div className="flex items-center gap-2">
                                                            {isExpanded ? (
                                                                <ChevronDown className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
                                                            ) : (
                                                                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-600" />
                                                            )}
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-semibold text-slate-900">{group.title}</span>
                                                                <span className="text-xs text-slate-500">{group.subtitle}</span>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2 text-slate-600">
                                                            <Building2 className="h-3 w-3" />
                                                            {group.customer}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        ¥{group.totalAmount.toLocaleString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {group.invoices.length}张发票
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right text-sm text-slate-600">
                                                        {new Date(group.invoices[0]?.invoiceDate || Date.now()).toLocaleDateString()}
                                                    </TableCell>
                                                </TableRow>
                                                {isExpanded && (
                                                    <TableRow>
                                                        <TableCell colSpan={5} className="p-0">
                                                            <div className="border-t bg-slate-50/50">
                                                                {group.invoices.map((invoice, idx) => (
                                                                    <div
                                                                        key={invoice.id}
                                                                        className="flex items-center justify-between p-3 hover:bg-slate-100 border-b last:border-b-0"
                                                                    >
                                                                        <div className="flex-1 flex items-center gap-3">
                                                                            <div className="w-8" />
                                                                            <FileText className="h-4 w-4 text-blue-500" />
                                                                            <Link
                                                                                href={`/finance/invoices/${invoice.id}`}
                                                                                className="font-mono text-sm hover:underline"
                                                                            >
                                                                                {invoice.invoiceNumber}
                                                                            </Link>
                                                                        </div>
                                                                        <div className="text-sm text-slate-600">
                                                                            {new Date(invoice.invoiceDate).toLocaleDateString()}
                                                                        </div>
                                                                        <div className="text-sm font-medium">
                                                                            ¥{invoice.totalAmount?.toLocaleString()}
                                                                        </div>
                                                                        <div>
                                                                            {getStatusBadge(invoice.status)}
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <Link
                                                                                href={`/finance/invoices/${invoice.id}`}
                                                                                className="text-blue-600 hover:underline text-sm"
                                                                            >
                                                                                查看
                                                                            </Link>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}

                                    {filteredGroups.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                                                暂无发票记录
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Aging Tab */}
                <TabsContent value="aging" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>账龄分析</CardTitle>
                            <CardDescription>应收账款分布情况</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {dashboardData && (
                                <AgingChart data={dashboardData.agingData} />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Projects Tab */}
                <TabsContent value="projects" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>项目健康度</CardTitle>
                            <CardDescription>各项目财务健康状况</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {dashboardData?.projectHealth && (
                                <ProjectHealthTable projects={dashboardData.projectHealth} />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
