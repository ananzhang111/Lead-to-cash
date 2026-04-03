const { PrismaClient } = require('@prisma/client');
const ExcelJS = require('exceljs');

const prisma = new PrismaClient();

async function readExcelData() {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile('/app/prisma/2026_projects.xlsx');
  
  const worksheet = workbook.getWorksheet(1);
  const headers = [];
  
  // 读取表头
  worksheet.getRow(1).eachCell((cell, colNumber) => {
    headers[colNumber - 1] = cell.value;
  });
  
  console.log('表头:', headers);
  
  const projects = [];
  
  // 读取数据行
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // 跳过表头
    
    const projectData = {};
    row.eachCell((cell, colNumber) => {
      const header = headers[colNumber - 1];
      if (header) {
        projectData[header] = cell.value;
      }
    });
    
    // 只添加有数据的行
    if (Object.values(projectData).some(val => val !== null && val !== undefined && val !== '')) {
      projects.push(projectData);
    }
  });
  
  return projects;
}

function mapIndustry(customerType) {
  if (!customerType) return '其他';
  
  const industryMap = {
    '国企': '国有企业',
    '民企': '民营企业',
    '金融': '金融业',
    '党政': '政府机构',
    '医疗': '医疗卫生',
    '教育': '教育行业'
  };
  return industryMap[customerType] || customerType;
}

function extractCity(companyName) {
  if (!companyName) return '上海';
  
  const cityMap = {
    '上海': '上海',
    '北京': '北京',
    '深圳': '深圳',
    '广州': '广州',
    '江苏': '南京',
    '浙江': '杭州',
    '广西': '南宁',
    '重庆': '重庆'
  };
  
  for (const [key, city] of Object.entries(cityMap)) {
    if (companyName.includes(key)) {
      return city;
    }
  }
  return '上海';
}

async function main() {
  console.log('=== 开始导入 2026 年项目数据 ===\n');
  
  // 读取 Excel 数据
  console.log('📖 读取 Excel 文件...');
  const projectsData = await readExcelData();
  console.log(`✅ 读取到 ${projectsData.length} 条项目数据\n`);
  
  // 显示前 3 条数据预览
  console.log('数据预览:');
  projectsData.slice(0, 3).forEach((p, i) => {
    console.log(`${i + 1}. ${p['项目名称']} - ${p['签约客户']} (¥${p['合同金额']})`);
  });
  console.log('\n');
  
  // 第一步：创建所有客户
  console.log('📝 第一步：创建客户数据...');
  const customerMap = new Map();
  
  for (const projectData of projectsData) {
    const signedCustomer = projectData['签约客户'];
    if (!signedCustomer) continue;
    
    if (!customerMap.has(signedCustomer)) {
      try {
        const customer = await prisma.customer.create({
          data: {
            companyName: signedCustomer,
            industry: mapIndustry(projectData['客户类型']),
            city: extractCity(signedCustomer),
            country: '中国'
          }
        });
        customerMap.set(signedCustomer, customer);
        console.log(`  ✅ 客户：${signedCustomer}`);
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`  ⚠️  客户已存在：${signedCustomer}`);
        } else {
          console.error(`  ❌ 客户创建失败：${signedCustomer}`, error.message);
        }
      }
    }
  }
  
  // 第二步：创建商机和合同
  console.log('\n📝 第二步：创建商机和合同...');
  let successCount = 0;
  let errorCount = 0;
  
  for (let index = 0; index < projectsData.length; index++) {
    const projectData = projectsData[index];
    const opportunityNumber = `OPP-2026-${String(index + 1).padStart(4, '0')}`;
    const contractNumber = `CTR-2026-${String(index + 1).padStart(4, '0')}`;
    
    try {
      const signedCustomer = projectData['签约客户'];
      if (!signedCustomer) {
        throw new Error('签约客户为空');
      }
      
      const customer = customerMap.get(signedCustomer);
      if (!customer) {
        throw new Error('客户不存在');
      }
      
      // 1. 创建商机
      const opportunity = await prisma.opportunity.create({
        data: {
          opportunityNumber,
          customerId: customer.id,
          title: projectData['项目名称'],
          estimatedValue: parseFloat(projectData['合同金额']) || 0,
          projectBudget: parseFloat(projectData['合同金额']) || 0,
          salesStage: 'Won',
          deliveryModel: projectData['签约模式'] === '直签' ? 'DIRECT' : 'INDIRECT',
          createdAt: new Date(projectData['签订时间'] || '2026-01-01')
        }
      });
      
      // 2. 创建合同
      const contract = await prisma.contract.create({
        data: {
          contractNumber,
          opportunityId: opportunity.id,
          contractType: 'SALES',
          totalContractValue: parseFloat(projectData['合同金额']) || 0,
          startDate: new Date(projectData['签订时间'] || '2026-01-01'),
          endDate: new Date('2026-12-31'),
          isActive: true,
          createdAt: new Date(projectData['签订时间'] || '2026-01-01')
        }
      });
      
      console.log(`✅ 导入成功：${projectData['项目名称']} (¥${(parseFloat(projectData['合同金额']) || 0).toLocaleString()})`);
      successCount++;
      
    } catch (error) {
      console.error(`❌ 导入失败：${projectData['项目名称']}`, error.message);
      errorCount++;
    }
  }
  
  console.log(`\n=== 导入完成 ===`);
  console.log(`成功：${successCount} 条`);
  console.log(`失败：${errorCount} 条`);
  console.log(`总计：${projectsData.length} 条`);
}

main()
  .catch((e) => {
    console.error('❌ 导入过程中出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
