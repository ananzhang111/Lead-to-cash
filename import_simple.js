const fetch = require('node-fetch');

const API_BASE_URL = 'http://localhost:3003';

// 示例数据 - 您可以根据 Excel 文件的内容修改这些数据
const sampleData = {
    customers: [
        {
            companyName: '示例客户公司 1',
            industry: '信息技术',
            companySize: '50-200',
            city: '深圳',
            country: '中国',
            contactName: '张三',
            contactTitle: '总经理',
            contactPhone: '13800138000',
            contactEmail: 'zhangsan@example.com'
        }
    ],
    vendors: [
        {
            name: '示例供应商 1',
            industry: '制造业',
            city: '上海',
            country: '中国',
            contactName: '李四',
            contactPhone: '13900139000',
            contactEmail: 'lisi@vendor.com'
        }
    ]
};

async function importData() {
    console.log('=== 开始导入数据 ===\n');
    
    try {
        // 导入客户数据
        console.log('📝 导入客户数据...');
        for (const customer of sampleData.customers) {
            const response = await fetch(`${API_BASE_URL}/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(customer)
            });
            
            if (response.ok) {
                const result = await response.json();
                console.log('✅ 客户导入成功:', customer.companyName);
            } else {
                console.error('❌ 客户导入失败:', customer.companyName, response.statusText);
            }
        }
        
        // 导入供应商数据
        console.log('\n📝 导入供应商数据...');
        for (const vendor of sampleData.vendors) {
            const response = await fetch(`${API_BASE_URL}/vendors`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(vendor)
            });
            
            if (response.ok) {
                const result = await response.json();
                console.log('✅ 供应商导入成功:', vendor.name);
            } else {
                console.error('❌ 供应商导入失败:', vendor.name, response.statusText);
            }
        }
        
        console.log('\n=== 数据导入完成 ===');
    } catch (error) {
        console.error('❌ 导入过程中出错:', error.message);
    }
}

importData();
