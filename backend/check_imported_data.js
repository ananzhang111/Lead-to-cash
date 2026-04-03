const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  const customers = await prisma.customer.count();
  const opportunities = await prisma.opportunity.count();
  const contracts = await prisma.contract.count();
  
  console.log('\n=== 数据库统计 ===');
  console.log('Customers:', customers);
  console.log('Opportunities:', opportunities);
  console.log('Contracts:', contracts);
  
  // 显示最新的 5 个商机
  console.log('\n=== 最新 5 个商机 ===');
  const recentOpps = await prisma.opportunity.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { customer: true }
  });
  
  recentOpps.forEach((opp, i) => {
    console.log(`${i + 1}. ${opp.title} - ${opp.customer.companyName} (¥${opp.estimatedValue})`);
  });
  
  await prisma.$disconnect();
}

checkData();
