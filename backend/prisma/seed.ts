import path from 'path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding LeadMaxx roles, demo accounts, channels, and baseline configuration...');

  const roleDefinitions = [
    {
      name: 'CRO',
      description: 'Chief Revenue Officer — full visibility across attribution, insights, planner, sales, and agent governance.',
    },
    {
      name: 'MARKETING_OPS',
      description: 'Marketing Operations — data imports, campaign management, expenditure tracking, lead management, and exports.',
    },
    {
      name: 'SALES_REP',
      description: 'Sales Representative — assigned leads, sales activities, and deal pipeline outcomes.',
    },
  ];

  const roleMap = new Map<string, string>();
  for (const r of roleDefinitions) {
    const record = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: r,
    });
    roleMap.set(r.name, record.id);
  }

  const demoPasswordHash = await hashPassword('LeadMaxx!2026');

  const demoUsers = [
    {
      email: 'cro@nexora.io',
      fullName: 'Vikram Rao',
      title: 'Chief Revenue Officer',
      role: 'CRO',
    },
    {
      email: 'marketing@nexora.io',
      fullName: 'Ananya Iyer',
      title: 'Marketing Operations Lead',
      role: 'MARKETING_OPS',
    },
    {
      email: 'sales1@nexora.io',
      fullName: 'Rohan Kulkarni',
      title: 'Enterprise Account Executive',
      role: 'SALES_REP',
    },
    {
      email: 'sales2@nexora.io',
      fullName: 'Meera Nair',
      title: 'Senior Account Executive',
      role: 'SALES_REP',
    },
  ];

  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        fullName: u.fullName,
        title: u.title,
        isActive: true,
        deletedAt: null,
      },
      create: {
        email: u.email,
        passwordHash: demoPasswordHash,
        fullName: u.fullName,
        title: u.title,
      },
    });

    const roleId = roleMap.get(u.role)!;
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: user.id,
          roleId,
        },
      },
      update: {},
      create: {
        userId: user.id,
        roleId,
      },
    });
  }

  const channels = [
    {
      code: 'META_ADS',
      name: 'Meta Ads',
      classification: 'ATL',
      connectorType: 'CSV_IMPORT',
      baseQualityScore: 8,
    },
    {
      code: 'GOOGLE_ADS',
      name: 'Google Ads',
      classification: 'TTL',
      connectorType: 'CSV_IMPORT',
      baseQualityScore: 12,
    },
    {
      code: 'LINKEDIN_ADS',
      name: 'LinkedIn Ads',
      classification: 'BTL',
      connectorType: 'CSV_IMPORT',
      baseQualityScore: 14,
    },
    {
      code: 'WEBSITE_FORMS',
      name: 'Website Forms',
      classification: 'BTL',
      connectorType: 'WEBHOOK',
      baseQualityScore: 13,
    },
    {
      code: 'OFFLINE_EVENTS',
      name: 'Offline Events',
      classification: 'BTL',
      connectorType: 'CSV_IMPORT',
      baseQualityScore: 15,
    },
    {
      code: 'UNKNOWN',
      name: 'Unknown / Unattributed',
      classification: 'BTL',
      connectorType: 'CSV_IMPORT',
      baseQualityScore: 4,
    },
  ];

  for (const ch of channels) {
    await prisma.channel.upsert({
      where: { code: ch.code },
      update: {
        name: ch.name,
        classification: ch.classification,
        connectorType: ch.connectorType,
        baseQualityScore: ch.baseQualityScore,
      },
      create: ch,
    });
  }

  await prisma.scoringConfiguration.upsert({
    where: { version: 1 },
    update: {},
    create: {
      version: 1,
      isActive: true,
      rationale: 'Initial B2B IT Services weighted scoring configuration for Nexora Technologies.',
      weights: {
        companyFitMax: 30,
        roleRelevanceMax: 25,
        engagementMax: 30,
        sourceQualityMax: 15,
        targetIndustries: [
          'Financial Services',
          'Healthcare',
          'Manufacturing',
          'Retail & E-Commerce',
          'Enterprise IT',
        ],
        decisionMakerKeywords: [
          'CTO',
          'CIO',
          'Chief',
          'VP',
          'Director',
          'Head of',
          'Procurement',
        ],
      },
    },
  });

  await prisma.crmConnection.upsert({
    where: { provider: 'MOCK_CRM' },
    update: {},
    create: {
      provider: 'MOCK_CRM',
      displayName: 'LeadMaxx Simulated Enterprise CRM',
      isSimulated: true,
      status: 'CONNECTED',
      configMetadata: {
        mode: 'sandbox-simulator',
        supportedEntities: ['LEAD', 'DEAL_OUTCOME'],
      },
    },
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
