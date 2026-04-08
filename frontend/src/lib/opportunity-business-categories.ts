export type BusinessTypeLevel1Value = "PRODUCT_SALES" | "CONSULTING" | "OTHER";

export const BUSINESS_TYPE_CATEGORIES: Record<
    BusinessTypeLevel1Value,
    {
        label: string;
        children: Array<{
            label: string;
            children: string[];
        }>;
    }
> = {
    PRODUCT_SALES: {
        label: "产品销售",
        children: [
            { label: "自有产品销售", children: ["低代码产品"] },
            {
                label: "代理软件产品销售",
                children: [
                    "东方通中间件",
                    "WPS办公软件",
                    "数科OFD软件",
                    "英方备份软件",
                    "统信操作系统",
                    "达梦数据库",
                    "方向标邮箱",
                    "亿邮邮箱",
                    "万里数据库",
                    "鸿数数据脱敏",
                    "信安世纪软件",
                ],
            },
            {
                label: "代理硬件产品销售",
                children: ["IBM产品", "计算机类", "服务器类", "打印机类"],
            },
        ],
    },
    CONSULTING: {
        label: "技术服务",
        children: [
            {
                label: "技术开发服务",
                children: ["办公系统服务", "IBM产品服务", "低代码服务", "AI服务", "WPS产品服务", "其他"],
            },
            {
                label: "技术外包服务",
                children: ["办公系统服务"],
            },
            {
                label: "代理产品原厂服务",
                children: ["WPS商业版", "WPS开发", "亿邮开发", "东方通维保", "英方维保", "信安世纪维保", "深信服维保", "其他"],
            },
        ],
    },
    OTHER: {
        label: "组合（产品+服务）",
        children: [
            {
                label: "自有产品及服务",
                children: ["低代码产品（含开发服务）"],
            },
            {
                label: "代理产品及服务",
                children: [
                    "WPS产品（含开发服务）",
                    "中间件产品（含人天服务）",
                    "统信产品（含人天服务）",
                    "英方产品（含人天服务）",
                    "腾讯产品（含开发服务）",
                ],
            },
        ],
    },
};

export function getBusinessTypeLevel1Label(value?: string) {
    if (!value || !(value in BUSINESS_TYPE_CATEGORIES)) return value || "";
    return BUSINESS_TYPE_CATEGORIES[value as BusinessTypeLevel1Value].label;
}

export function getBusinessTypeLevel2Options(level1?: string) {
    if (!level1 || !(level1 in BUSINESS_TYPE_CATEGORIES)) return [];
    return BUSINESS_TYPE_CATEGORIES[level1 as BusinessTypeLevel1Value].children.map((item) => item.label);
}

export function getBusinessTypeLevel3Options(level1?: string, level2?: string) {
    if (!level1 || !(level1 in BUSINESS_TYPE_CATEGORIES) || !level2) return [];
    const group = BUSINESS_TYPE_CATEGORIES[level1 as BusinessTypeLevel1Value].children.find((item) => item.label === level2);
    return group?.children ?? [];
}
