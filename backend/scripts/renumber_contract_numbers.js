const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function getPrefix(contractType) {
  return contractType === 'PROCUREMENT' ? 'PCR' : 'CTR';
}

function getYear(contract) {
  const match = contract.contractNumber && contract.contractNumber.match(/^(CTR|PCR)-(\d{4})-/);
  if (match) return match[2];
  return String(new Date(contract.createdAt).getFullYear());
}

async function main() {
  const contracts = await prisma.contract.findMany({
    where: {
      contractType: { in: ['SALES', 'PROCUREMENT'] },
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: {
      id: true,
      contractType: true,
      contractNumber: true,
      createdAt: true,
    },
  });

  const grouped = new Map();
  for (const contract of contracts) {
    const year = getYear(contract);
    const key = `${contract.contractType}:${year}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(contract);
  }

  const tempUpdates = [];
  const finalUpdates = [];

  for (const [key, items] of grouped.entries()) {
    const [contractType, year] = key.split(':');
    const prefix = getPrefix(contractType);

    items.forEach((contract, index) => {
      const seq = String(index + 1).padStart(4, '0');
      tempUpdates.push({
        id: contract.id,
        contractNumber: `${prefix}-${year}-TMP-${contract.id.slice(0, 8)}`,
      });
      finalUpdates.push({
        id: contract.id,
        contractNumber: `${prefix}-${year}-${seq}`,
      });
    });
  }

  await prisma.$transaction(
    tempUpdates.map((item) =>
      prisma.contract.update({
        where: { id: item.id },
        data: { contractNumber: item.contractNumber },
      }),
    ),
  );

  await prisma.$transaction(
    finalUpdates.map((item) =>
      prisma.contract.update({
        where: { id: item.id },
        data: { contractNumber: item.contractNumber },
      }),
    ),
  );

  console.log(`Renumbered ${finalUpdates.length} contracts.`);
  for (const item of finalUpdates.slice(0, 20)) {
    console.log(item.id, '=>', item.contractNumber);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
