const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const signedContracts = await prisma.contract.findMany({
    where: {
      status: 'Signed',
      contractType: 'SALES',
    },
    select: {
      id: true,
      contractNumber: true,
      documents: {
        select: {
          id: true,
          stage: true,
        },
      },
    },
  });

  const contractsToReset = signedContracts.filter(
    (contract) => !contract.documents.some((doc) => doc.stage === 'completion'),
  );

  if (contractsToReset.length === 0) {
    console.log('No contracts needed status reset.');
    return;
  }

  await prisma.$transaction(
    contractsToReset.map((contract) =>
      prisma.contract.update({
        where: { id: contract.id },
        data: { status: 'Draft' },
      }),
    ),
  );

  console.log(`Reset ${contractsToReset.length} contracts from Signed to Draft.`);
  contractsToReset.forEach((contract) => {
    console.log(contract.contractNumber);
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
