import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const coletaDiarias = await prisma.coletaDiaria.findMany({
    orderBy: { data: 'desc' },
    take: 10
  });
  console.log("=== ÚLTIMOS 10 REGISTROS DE COLETA DIÁRIA ===");
  console.log(coletaDiarias);

  const totalContracts = await prisma.contract.count();
  console.log("Total contratos no banco:", totalContracts);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
