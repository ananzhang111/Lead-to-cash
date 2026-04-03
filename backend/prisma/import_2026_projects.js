const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 2026 年项目数据 - 前 10 个作为示例
const projectsData = [
  {
    signedCustomer: '上海尉征电子有限公司',
    projectName: '上海尉征小型机及外设产品原厂服务',
    signingModel: '直签',
    customerType: '民企',
    category2: '代理产品销售',
    contractAmount: 53170.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '上海新金山工业投资发展有限公司',
    projectName: '上海新金山工业投资发展有限公司 WPS 旗舰版采购',
    signingModel: '直签',
    customerType: '国企',
    category2: '代理原厂服务',
    contractAmount: 29950.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '上海云琅信息技术有限公司',
    projectName: '上海云琅小型机及外设产品原厂服务',
    signingModel: '直签',
    customerType: '民企',
    category2: '代理产品销售',
    contractAmount: 215000.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '上海科技网络通信有限公司',
    projectName: '上海科技网（长三角一体化）WPS 商业高级版续费',
    signingModel: '非直签',
    customerType: '国企',
    category2: '代理原厂服务',
    contractAmount: 31866.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '江苏博云科技股份有限公司',
    projectName: '江苏博云（江苏江阴农村商业银行）2026 年度中间件维保合同',
    signingModel: '非直签',
    customerType: '金融',
    category2: '代理原厂服务',
    contractAmount: 71000.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '北京宇信智臻信息技术有限公司',
    projectName: '北京宇信智臻（太平金科 2025-2026 年）应用运行监控平台维护项目服务合同',
    signingModel: '非直签',
    customerType: '金融',
    category2: '代理原厂服务',
    contractAmount: 339240.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '伟仕佳杰（重庆）科技有限公司',
    projectName: '伟仕佳杰（松阳县教育局）WPS 技术服务费',
    signingModel: '非直签',
    customerType: '国企',
    category2: '代理原厂服务',
    contractAmount: 4958.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '银行间市场清算所股份有限公司',
    projectName: '银行间市场清算所英方 HA 软件采购项目',
    signingModel: '直签',
    customerType: '金融',
    category2: '代理产品销售',
    contractAmount: 588800.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '上海五昊信息科技有限公司',
    projectName: '上海五昊（上海临港）WPS 商业高级版采购',
    signingModel: '非直签',
    customerType: '国企',
    category2: '代理原厂服务',
    contractAmount: 30797.00,
    signingTime: '2026-01-01'
  },
  {
    signedCustomer: '上海嘉定工业区绿色经济发展有限公司',
    projectName: '上海嘉定工业区绿色经济 WPS 商业旗舰版采购',
    signingModel: '直签',
    customerType: '国企',
    category2: '代理原厂服务',
    contractAmount: 1198.00,
    signingTime: '2026-01-01'
  }
];

async function main() {
  console.log('=== 开始导入 2026 年项目数据 ===\n');
  
  // 第一步：创建所有客户
  console.log('\n📝 第一步：创建客户数据...');
  const customerMap = new Map();
  
  for (const projectData of projectsData) {
    if (!customerMap.has(projectData.signedCustomer)) {
      try {
        const customer = await prisma.customer.create({
          data: {
            companyName: projectData.signedCustomer,
            industry: mapIndustry(projectData.customerType),
            city: extractCity(projectData.signedCustomer),
            country: '中国'
          }
        });
        customerMap.set(projectData.signedCustomer, customer);
        console.log(`  ✅ 客户：${projectData.signedCustomer}`);
      } catch (error) {
        if (error.code === 'P2002') {
          console.log(`  ⚠️  客户已存在：${projectData.signedCustomer}`);
        } else {
          console.error(`  ❌ 客户创建失败：${projectData.signedCustomer}`, error.message);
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
      const customer = customerMap.get(projectData.signedCustomer);
      if (!customer) {
        throw new Error('客户不存在');
      }
      
      // 2. 创建商机
      const opportunity = await prisma.opportunity.create({
        data: {
          opportunityNumber,
          customerId: customer.id,
          title: projectData.projectName,
          estimatedValue: projectData.contractAmount,
          projectBudget: projectData.contractAmount,
          salesStage: 'Won',
          deliveryModel: projectData.signingModel === '直签' ? 'DIRECT' : 'INDIRECT',
          createdAt: new Date(projectData.signingTime)
        }
      });
      
      // 3. 创建合同
      const contract = await prisma.contract.create({
        data: {
          contractNumber,
          opportunityId: opportunity.id,
          contractType: 'SALES',
          totalContractValue: projectData.contractAmount,
          startDate: new Date(projectData.signingTime),
          endDate: new Date('2026-12-31'),
          isActive: true,
          createdAt: new Date(projectData.signingTime)
        }
      });
      
      console.log(`✅ 导入成功：${projectData.projectName} (¥${projectData.contractAmount.toLocaleString()})`);
      successCount++;
      
    } catch (error) {
      console.error(`❌ 导入失败：${projectData.projectName}`, error.message);
      errorCount++;
    }
  }
  
  console.log(`\n=== 导入完成 ===`);
  console.log(`成功：${successCount} 条`);
  console.log(`失败：${errorCount} 条`);
  console.log(`总计：${projectsData.length} 条`);
}

function mapIndustry(customerType) {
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
  const cityMap = {
    '上海': '上海',
    '北京': '北京',
    '深圳': '深圳',
    '广州': '广州',
    '江苏': '南京',
    '浙江': '杭州',
    '广西': '南宁'
  };
  
  for (const [key, city] of Object.entries(cityMap)) {
    if (companyName.includes(key)) {
      return city;
    }
  }
  return '上海';
}

main()
  .catch((e) => {
    console.error('❌ 导入过程中出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
