import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const schedules = await prisma.coletaSchedule.findMany({
    orderBy: { startedAt: 'desc' },
    take: 10
  });
  console.log("=== ÚLTIMOS 10 SCHEDULES ===");
  console.log(JSON.stringify(schedules, null, 2));
  
  const contractsCount = await prisma.contract.count();
  console.log(`Total de contratos no banco: ${contractsCount}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
