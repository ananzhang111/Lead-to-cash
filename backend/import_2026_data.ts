import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('=== 开始导入 2026 年项目数据 ===\n');
    
    // 示例数据
    const customers = [
        {
            companyName: '深圳信息科技公司',
            industry: '信息技术',
            companySize: '50-200',
            city: '深圳',
            country: '中国',
            contactName: '张三',
            contactTitle: '总经理',
            contactPhone: '13800138000',
            contactEmail: 'zhangsan@example.com'
        },
        {
            companyName: '北京创新软件公司',
            industry: '软件开发',
            companySize: '200-500',
            city: '北京',
            country: '中国',
            contactName: '李四',
            contactTitle: '技术总监',
            contactPhone: '13900139000',
            contactEmail: 'lisi@bjcx.com'
        }
    ];
    
    const vendors = [
        {
            name: '上海制造供应商',
            industry: '制造业',
            city: '上海',
            country: '中国',
            contactName: '王五',
            contactPhone: '13700137000',
            contactEmail: 'wangwu@shzz.com'
        }
    ];
    
    // 导入客户
    console.log('📝 导入客户数据...');
    for (const customerData of customers) {
        const customer = await prisma.customer.create({
            data: customerData
        });
        console.log('✅ 客户创建成功:', customer.companyName);
    }
    
    // 导入供应商
    console.log('\n📝 导入供应商数据...');
    for (const vendorData of vendors) {
        const vendor = await prisma.vendor.create({
            data: vendorData
        });
        console.log('✅ 供应商创建成功:', vendor.name);
    }
    
    console.log('\n=== 数据导入完成 ===');
}

main()
    .catch((e) => {
        console.error('❌ 导入失败:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
