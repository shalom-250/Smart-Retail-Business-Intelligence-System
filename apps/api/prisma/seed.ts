import { PrismaClient, UserRole } from '@prisma/client';
import { randomBytes, scryptSync } from 'crypto';

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'kigali-fresh' },
    update: {},
    create: {
      name: 'Kigali Fresh Supermarket',
      slug: 'kigali-fresh',
      currency: 'RWF',
    },
  });

  const remera = await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'REM-01' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Remera Branch',
      code: 'REM-01',
      location: 'Remera, Gasabo, Kigali',
      phone: '+250 788 100 001',
    },
  });

  const kicukiro = await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: tenant.id, code: 'KIC-02' } },
    update: {},
    create: {
      tenantId: tenant.id,
      name: 'Kicukiro Branch',
      code: 'KIC-02',
      location: 'Kicukiro, Kigali',
      phone: '+250 788 100 002',
    },
  });

  const passwordHash = hashPassword('Srbis@2026!');

  const users = [
    {
      email: 'owner@kigalifresh.rw',
      fullName: 'Jean Paul Habimana',
      role: UserRole.BUSINESS_OWNER,
      branchId: null,
    },
    {
      email: 'admin@kigalifresh.rw',
      fullName: 'Claire Mukamana',
      role: UserRole.BUSINESS_ADMIN,
      branchId: null,
    },
    {
      email: 'cashier.remera@kigalifresh.rw',
      fullName: 'Aline Uwimana',
      role: UserRole.CASHIER,
      branchId: remera.id,
    },
    {
      email: 'cashier.kicukiro@kigalifresh.rw',
      fullName: 'Eric Nshimiyimana',
      role: UserRole.CASHIER,
      branchId: kicukiro.id,
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: u.email } },
      update: {},
      create: {
        tenantId: tenant.id,
        branchId: u.branchId,
        email: u.email,
        fullName: u.fullName,
        passwordHash,
        role: u.role,
      },
    });
  }

  console.log('Seeded tenant:', tenant.slug, 'branches:', remera.code, kicukiro.code);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
