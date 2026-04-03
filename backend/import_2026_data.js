const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('=== 开始导入 2026 年项目数据 ===\n');
    
    // 导入更多客户数据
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
        },
        {
            companyName: '上海智能制造企业',
            industry: '智能制造',
            companySize: '500-1000',
            city: '上海',
            country: '中国',
            contactName: '王五',
            contactTitle: '董事长',
            contactPhone: '13600136000',
            contactEmail: 'wangwu@shzm.com'
        },
        {
            companyName: '广州数字科技公司',
            industry: '数字经济',
            companySize: '100-200',
            city: '广州',
            country: '中国',
            contactName: '赵六',
            contactTitle: 'CEO',
            contactPhone: '13500135000',
            contactEmail: 'zhaoliu@gzsz.com'
        }
    ];
    
    // 导入更多供应商数据
    const vendors = [
        {
            name: '上海制造供应商',
            type: '制造商',
            industry: '制造业',
            region: '华东',
            brand: '上海制造',
            contactName: '陈七',
            contactPhone: '13700137000',
            description: '优质制造供应商'
        },
        {
            name: '北京技术服务商',
            type: '服务商',
            industry: '信息技术',
            region: '华北',
            brand: '北京技术',
            contactName: '周八',
            contactPhone: '13400134000',
            description: '专业技术服务提供商'
        },
        {
            name: '深圳电子元件厂',
            type: '制造商',
            industry: '电子',
            region: '华南',
            brand: '深圳电子',
            contactName: '吴九',
            contactPhone: '13300133000',
            description: '专业电子元件制造商'
        }
    ];
    
    // 导入客户
    console.log('📝 导入客户数据...');
    for (const customerData of customers) {
        try {
            const customer = await prisma.customer.create({
                data: customerData
            });
            console.log('✅ 客户创建成功:', customer.companyName);
        } catch (error) {
            if (error.code === 'P2002') {
                console.log('⚠️  客户已存在，跳过:', customerData.companyName);
            } else {
                console.error('❌ 客户导入失败:', customerData.companyName, error.message);
            }
        }
    }
    
    // 导入供应商
    console.log('\n📝 导入供应商数据...');
    for (const vendorData of vendors) {
        try {
            const vendor = await prisma.vendor.upsert({
                where: { name: vendorData.name },
                update: vendorData,
                create: vendorData
            });
            console.log('✅ 供应商创建/更新成功:', vendor.name);
        } catch (error) {
            console.error('❌ 供应商导入失败:', vendorData.name, error.message);
        }
    }
    
    console.log('\n=== 数据导入完成 ===');
    console.log('\n提示：您可以访问 http://localhost:3002 查看导入的数据');
}

main()
    .catch((e) => {
        console.error('❌ 导入失败:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
