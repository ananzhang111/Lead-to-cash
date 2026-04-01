'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/lib/i18n/I18nContext';
import {
    LayoutDashboard,
    FileText,
    Truck,
    CreditCard,
    LogOut,
    Briefcase,
    Users,
    Settings,
    Building2,
    Wallet,
    Database,
    ChevronDown,
    ChevronRight,
    Server,
    Blocks,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';

export default function Sidebar() {
    const pathname = usePathname();
    const { t } = useI18n();
    const { logout, user } = useAuth();
    const [dataManagementExpanded, setDataManagementExpanded] = useState(false);

    const getRoleLabel = (role?: string) => {
        switch (role) {
            case 'ADMIN':
                return '系统管理员';
            case 'MANAGER':
                return '经理/审批人';
            case 'SALES':
                return '销售';
            case 'PRE_SALES':
                return '售前';
            case 'COMMERCIAL':
                return '商务';
            case 'TECHNICAL':
                return '技术';
            case 'DEVELOPER':
                return '开发';
            case 'USER':
                return '普通用户';
            default:
                return role || '角色';
        }
    };

    const mainNavItems = [
        { name: t("nav.dashboard"), href: '/', icon: LayoutDashboard },
        { name: t("nav.opportunities"), href: '/opportunities', icon: Briefcase },
        { name: t("nav.contracts"), href: '/contracts', icon: FileText },
        { name: t("nav.delivery"), href: '/delivery', icon: Truck },
        { name: t("nav.finance"), href: '/finance', icon: CreditCard },
        { name: '\u7cfb\u7edf\u8bbe\u8ba1', href: '/system-design', icon: Blocks },
        { name: '\u77e5\u8bc6\u5e93\u7ba1\u7406', href: '/settings/knowledge-base', icon: Database },
    ];

    const dataManagementItems = [
        { name: '\u5ba2\u6237\u7ba1\u7406', href: '/customers', icon: Users },
        { name: '\u5382\u5546\u7ba1\u7406', href: '/settings/vendors', icon: Building2 },
        { name: '\u6536\u6b3e\u8d26\u6237\u914d\u7f6e', href: '/settings/payment-accounts', icon: Wallet },
        { name: '\u5185\u90e8\u4eba\u5458\u7ba1\u7406', href: '/settings/users', icon: Settings },
    ];

    const isDataManagementActive = dataManagementItems.some((item) =>
        pathname.startsWith(item.href)
    );

    useEffect(() => {
        if (isDataManagementActive) {
            setDataManagementExpanded(true);
        }
    }, [isDataManagementActive]);

    const activeItem = [...mainNavItems, ...dataManagementItems]
        .filter((item) => item.href === '/' ? pathname === '/' : pathname.startsWith(item.href))
        .sort((a, b) => b.href.length - a.href.length)[0];

    return (
        <div className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-slate-900 text-white">
            <div className="p-6">
                <h1 className="flex items-center gap-2 text-xl font-bold">
                    <Briefcase className="text-blue-400" />
                    RightMagic LTC
                </h1>
            </div>

            <nav className="flex-1 space-y-2 px-4">
                {mainNavItems.map((item) => {
                    const isActive = activeItem?.href === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors ${
                                isActive
                                    ? 'bg-blue-600 text-white'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`}
                        >
                            <item.icon className="h-5 w-5" />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}

                <div className="pt-4">
                    <button
                        onClick={() => setDataManagementExpanded(!dataManagementExpanded)}
                        className="w-full rounded-lg px-4 py-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Server className="h-5 w-5" />
                                <span>{'\u4fe1\u606f\u6570\u636e\u7ba1\u7406'}</span>
                            </div>
                            {dataManagementExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                            ) : (
                                <ChevronRight className="h-4 w-4" />
                            )}
                        </div>
                    </button>

                    {dataManagementExpanded && (
                        <div className="ml-4 mt-2 space-y-1 border-l-2 border-slate-700 pl-4">
                            {dataManagementItems.map((item) => {
                                const isActive = activeItem?.href === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                                            isActive
                                                ? 'bg-blue-600 text-white'
                                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        <span>{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </nav>

            <div className="border-t border-slate-800 p-4">
                <div className="mb-4 px-4">
                    <div className="text-sm font-medium text-white">{user?.username || 'User'}</div>
                    <div className="text-xs text-slate-500">{getRoleLabel(user?.role)}</div>
                </div>
                <Button
                    variant="ghost"
                    className="w-full justify-start text-red-400 hover:bg-slate-800 hover:text-red-300"
                    onClick={logout}
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("nav.logout") || "Logout"}
                </Button>
            </div>
        </div>
    );
}
