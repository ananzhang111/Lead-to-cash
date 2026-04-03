const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function renumberAll() {
  console.log('=== 开始重新编号 ===\n');
  
  // 第一步：清空所有商机编号
  console.log('📝 第一步：清空所有商机编号...');
  const opportunities = await prisma.opportunity.findMany({
    orderBy: { createdAt: 'asc' }
  });
  
  for (const opp of opportunities) {
    await prisma.opportunity.update({
      where: { id: opp.id },
      data: { opportunityNumber: null }
    });
  }
  console.log(`✅ 已清空 ${opportunities.length} 个商机编号\n`);
  
  // 第二步：重新分配商机编号
  console.log('📝 第二步：重新分配商机编号...');
  for (let index = 0; index < opportunities.length; index++) {
    const opp = opportunities[index];
    const newNumber = `OPP-2026-${String(index + 1).padStart(4, '0')}`;
    
    await prisma.opportunity.update({
      where: { id: opp.id },
      data: { opportunityNumber: newNumber }
    });
    
    console.log(`✅ 商机：${opp.title.substring(0, 30)}... -> ${newNumber}`);
  }
  
  console.log(`\n=== 商机编号完成 (${opportunities.length}条) ===\n`);
  
  // 第三步：重新分配合同编号 (使用临时编号避免冲突)
  console.log('📝 第三步：重新分配合同编号...');
  const contracts = await prisma.contract.findMany({
    orderBy: { createdAt: 'asc' },
    where: { contractType: 'SALES' }
  });
  
  // 先给所有合同一个唯一的临时编号
  for (let index = 0; index < contracts.length; index++) {
    const contract = contracts[index];
    const tempNumber = `TEMP-CTR-${contract.id.substring(0, 8)}`;
    
    await prisma.contract.update({
      where: { id: contract.id },
      data: { contractNumber: tempNumber }
    });
  }
  console.log(`✅ 已设置 ${contracts.length} 个临时合同编号\n`);
  
  // 然后重新分配正式编号
  for (let index = 0; index < contracts.length; index++) {
    const contract = contracts[index];
    const newNumber = `CTR-2026-${String(index + 1).padStart(4, '0')}`;
    
    await prisma.contract.update({
      where: { id: contract.id },
      data: { contractNumber: newNumber }
    });
    
    console.log(`✅ 合同：${contract.title?.substring(0, 30) || 'N/A'}... -> ${newNumber}`);
  }
  
  console.log(`\n=== 合同编号完成 (${contracts.length}条) ===\n`);
  console.log('=== 全部完成 ===');
}

renumberAll()
  .catch((e) => {
    console.error('❌ 重新编号过程中出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
