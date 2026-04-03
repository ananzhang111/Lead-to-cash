const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyRenumbering() {
  console.log('=== 验证重新编号结果 ===\n');
  
  // 检查商机编号
  console.log('📋 商机编号 (前 10 个):');
  const opportunities = await prisma.opportunity.findMany({
    orderBy: { opportunityNumber: 'asc' },
    take: 10,
    select: {
      opportunityNumber: true,
      title: true,
      createdAt: true
    }
  });
  
  opportunities.forEach((opp, i) => {
    console.log(`${i + 1}. ${opp.opportunityNumber} - ${opp.title.substring(0, 40)}...`);
  });
  
  // 检查合同编号
  console.log('\n📋 合同编号 (前 10 个):');
  const contracts = await prisma.contract.findMany({
    orderBy: { contractNumber: 'asc' },
    take: 10,
    where: { contractType: 'SALES' },
    select: {
      contractNumber: true,
      createdAt: true
    }
  });
  
  contracts.forEach((contract, i) => {
    console.log(`${i + 1}. ${contract.contractNumber}`);
  });
  
  // 统计
  const totalOpps = await prisma.opportunity.count();
  const totalContracts = await prisma.contract.count({
    where: { contractType: 'SALES' }
  });
  
  console.log(`\n=== 统计 ===`);
  console.log(`商机总数：${totalOpps}`);
  console.log(`合同总数：${totalContracts}`);
  
  // 检查编号是否连续
  console.log('\n=== 编号连续性检查 ===');
  const oppNumbers = opportunities.map(o => o.opportunityNumber);
  const hasDuplicates = new Set(oppNumbers).size !== oppNumbers.length;
  console.log(`商机编号重复：${hasDuplicates ? '❌ 有重复' : '✅ 无重复'}`);
  
  const contractNumbers = contracts.map(c => c.contractNumber);
  const hasContractDuplicates = new Set(contractNumbers).size !== contractNumbers.length;
  console.log(`合同编号重复：${hasContractDuplicates ? '❌ 有重复' : '✅ 无重复'}`);
}

verifyRenumbering()
  .catch((e) => {
    console.error('❌ 验证过程中出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
