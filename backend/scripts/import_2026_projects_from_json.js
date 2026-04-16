const fs = require('fs');
const { PrismaClient, Prisma, InvoiceStatus } = require('@prisma/client');

const prisma = new PrismaClient();

const INPUT_PATH = process.argv[2] || '/app/2026_projects_import.json';

function normalizeText(value) {
  return String(value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2000-\u200b\u202f\u205f\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toDecimal(value) {
  const text = normalizeText(value);
  if (!text) return new Prisma.Decimal(0);
  return new Prisma.Decimal(text);
}

function toFloat(value) {
  return Number(normalizeText(value) || 0);
}

function mapIndustry(customerType) {
  const industryMap = {
    国企: '国有企业',
    民企: '民营企业',
    金融: '金融业',
    党政: '政府机构',
    医疗: '医疗卫生',
    教育: '教育行业',
  };
  return industryMap[normalizeText(customerType)] || normalizeText(customerType) || '其他';
}

function mapBusinessType(category2, category3) {
  const joined = `${normalizeText(category2)} ${normalizeText(category3)}`;
  if (/技术开发|开发|AI服务/.test(joined)) return 'PROJECT_DEVELOPMENT';
  if (/产品|软件|数据库|WPS|IBM产品/.test(joined)) return 'PRODUCT_SALES';
  if (/维保|服务|保障|支持/.test(joined)) return 'CONSULTING';
  return 'OTHER';
}

function mapInvoiceType(category2, category3) {
  const joined = `${normalizeText(category2)} ${normalizeText(category3)}`;
  if (/技术开发|服务|维保|保障|支持|AI服务/.test(joined)) return 'Service';
  return 'Product';
}

function extractCity(companyName) {
  const name = normalizeText(companyName);
  const cityMap = {
    上海: '上海',
    北京: '北京',
    深圳: '深圳',
    广州: '广州',
    重庆: '重庆',
    江苏: '南京',
    浙江: '杭州',
    广西: '南宁',
  };
  for (const [key, city] of Object.entries(cityMap)) {
    if (name.includes(key)) return city;
  }
  return '上海';
}

function buildBaseDate(signingTime) {
  const yearText = normalizeText(signingTime);
  const year = Number.parseInt(yearText.slice(0, 4), 10);
  if (Number.isFinite(year) && year >= 2000 && year <= 2100) {
    return new Date(`${year}-01-01T00:00:00.000Z`);
  }
  return new Date('2026-01-01T00:00:00.000Z');
}

async function clearBusinessData() {
  const tables = [
    'payments',
    'invoices',
    'expense_payouts',
    'revenue_collections',
    'capital_allocations',
    'fund_transactions',
    'project_resources',
    'project_meetings',
    'project_risks',
    'projects',
    'contract_documents',
    'contract_line_items',
    'milestones',
    'procurement_documents',
    'procurement_line_items',
    'bidding_tasks',
    'procurements',
    'attachments',
    'follow_ups',
    'contracts',
    '_OpportunityToVendor',
    '_CustomerVendors',
    'opportunities',
    'vendors',
    'customers',
  ];

  await prisma.$executeRawUnsafe('PRAGMA foreign_keys = OFF;');
  try {
    for (const table of tables) {
      await prisma.$executeRawUnsafe(`DELETE FROM "${table}";`);
    }
  } finally {
    await prisma.$executeRawUnsafe('PRAGMA foreign_keys = ON;');
  }
}

async function upsertCustomer(customerMap, companyName, customerType) {
  const normalizedName = normalizeText(companyName);
  if (!normalizedName) return null;
  if (customerMap.has(normalizedName)) return customerMap.get(normalizedName);

  const customer = await prisma.customer.create({
    data: {
      companyName: normalizedName,
      industry: mapIndustry(customerType),
      city: extractCity(normalizedName),
      country: '中国',
    },
  });

  customerMap.set(normalizedName, customer);
  return customer;
}

async function main() {
  const raw = fs.readFileSync(INPUT_PATH, 'utf8');
  const records = JSON.parse(raw);

  console.log(`读取导入文件: ${INPUT_PATH}`);
  console.log(`原始记录数: ${records.length}`);

  await clearBusinessData();
  console.log('旧业务数据已清空');

  const customerMap = new Map();
  let opportunityCount = 0;
  let contractCount = 0;
  let projectCount = 0;
  let invoiceCount = 0;
  let paymentCount = 0;

  for (let index = 0; index < records.length; index += 1) {
    const item = records[index];
    const signedCustomerName = normalizeText(item.signedCustomer);
    const endCustomerName = normalizeText(item.endCustomer) || signedCustomerName;
    const projectName = normalizeText(item.projectName);
    const category2 = normalizeText(item.category2);
    const category3 = normalizeText(item.category3);
    const remark = normalizeText(item.remark);
    const baseDate = buildBaseDate(item.signingTime);
    const contractAmount = toDecimal(item.contractAmount);
    const receivedAmount = toDecimal(item.receivedAmount);
    const unreceivedAmount = toDecimal(item.unreceivedAmount);

    const signingCustomer = await upsertCustomer(customerMap, signedCustomerName, item.customerType);
    const endCustomer = await upsertCustomer(customerMap, endCustomerName, item.customerType);

    const seq = String(index + 1).padStart(4, '0');
    const opportunity = await prisma.opportunity.create({
      data: {
        opportunityNumber: `OPP-2026-${seq}`,
        customerId: signingCustomer.id,
        endCustomerId: endCustomer ? endCustomer.id : null,
        title: projectName,
        status: 'Won',
        estimatedValue: contractAmount,
        probability: 100,
        expectedCloseDate: baseDate,
        salesStage: 'Won',
        deliveryModel: normalizeText(item.signingModel) === '直签' ? 'DIRECT' : 'INDIRECT',
        dealType: category2 || null,
        richDescription: remark || null,
        projectBudget: contractAmount,
        businessType: mapBusinessType(category2, category3),
        createdAt: baseDate,
      },
    });
    opportunityCount += 1;

    const contract = await prisma.contract.create({
      data: {
        contractNumber: `CTR-2026-${seq}`,
        contractType: 'SALES',
        opportunityId: opportunity.id,
        signingCustomerId: signingCustomer.id,
        endCustomerId: endCustomer ? endCustomer.id : null,
        status: 'Signed',
        totalContractValue: contractAmount,
        estimatedValue: contractAmount,
        wonPrice: contractAmount,
        startDate: baseDate,
        endDate: new Date('2026-12-31T00:00:00.000Z'),
        riskAssessment: remark || null,
        isActive: true,
        createdAt: baseDate,
      },
    });
    contractCount += 1;

    const project = await prisma.project.create({
      data: {
        contractId: contract.id,
        status: receivedAmount.greaterThan(0) && unreceivedAmount.equals(0) ? 'Closed' : 'Execution',
        budget: contractAmount,
        startDate: baseDate,
        endDate: new Date('2026-12-31T00:00:00.000Z'),
        description: [category2, category3, remark].filter(Boolean).join(' | ') || null,
      },
    });
    projectCount += 1;

    const invoiceStatus =
      receivedAmount.greaterThan(0) && unreceivedAmount.equals(0)
        ? InvoiceStatus.Paid
        : receivedAmount.greaterThan(0)
          ? InvoiceStatus.PartiallyPaid
          : InvoiceStatus.Issued;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-2026-${seq}`,
        contractId: contract.id,
        projectId: project.id,
        invoiceDate: baseDate,
        dueDate: new Date('2026-12-31T00:00:00.000Z'),
        amount: toFloat(item.contractAmount),
        taxRate: 0,
        taxAmount: 0,
        totalAmount: toFloat(item.contractAmount),
        type: mapInvoiceType(category2, category3),
        status: invoiceStatus,
        description: projectName,
        remarks: remark || null,
        direction: 'OUTGOING',
        createdAt: baseDate,
      },
    });
    invoiceCount += 1;

    if (receivedAmount.greaterThan(0)) {
      await prisma.payment.create({
        data: {
          paymentNumber: `PAY-2026-${seq}`,
          invoiceId: invoice.id,
          paymentDate: baseDate,
          amount: toFloat(item.receivedAmount),
          paymentMethod: 'BankTransfer',
          status: 'Confirmed',
          paymentType: 'RECEIPT',
          remarks: normalizeText(item.receivedRatio)
            ? `Excel已收款比例: ${normalizeText(item.receivedRatio)}`
            : null,
          createdAt: baseDate,
        },
      });
      paymentCount += 1;
    }
  }

  console.log(
    JSON.stringify(
      {
        customers: customerMap.size,
        opportunities: opportunityCount,
        contracts: contractCount,
        projects: projectCount,
        invoices: invoiceCount,
        payments: paymentCount,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error('导入失败:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
