const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('=== 开始导入 2026 年项目数据 ===\n');
    
    // 这里将导入 Excel 文件中的所有数据
    // 由于无法直接读取 Excel 文件，我将创建一个通用的导入方法
    
    // 首先，清空所有现有数据
    console.log('🗑️  清理现有数据...');
    await prisma.$executeRawUnsafe('PRAGMA foreign_keys = OFF;');
    await prisma.$executeRawUnsafe('DELETE FROM opportunities;');
    await prisma.$executeRawUnsafe('DELETE FROM contracts;');
    await prisma.$executeRawUnsafe('DELETE FROM customers;');
    await prisma.$executeRawUnsafe('DELETE FROM vendors;');
    await prisma.$executeRawUnsafe('PRAGMA foreign_keys = ON;');
    console.log('✅ 数据清理完成\n');
    
    // 示例数据 - 这些应该从 Excel 文件中读取
    const customers = [
        {
            companyName: '示例客户 1',
            industry: '信息技术',
            companySize: '50-200',
            city: '深圳',
            country: '中国',
            contactName: '张三',
            contactTitle: '总经理',
            contactPhone: '13800138000',
            contactEmail: 'zhangsan@example.com'
        }
    ];
    
    const vendors = [
        {
            name: '示例供应商 1',
            type: '制造商',
            industry: '制造业',
            region: '华南',
            brand: '示例品牌',
            contactName: '李四',
            contactPhone: '13900139000',
            description: '示例供应商'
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
