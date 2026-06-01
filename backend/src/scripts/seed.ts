import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding admin user...');

  const email = 'admin@teste.com';
  const plainPassword = 'Senha@123';
  const hashedPassword = await bcrypt.hash(plainPassword, 12);

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (!existingUser) {
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: 'Administrador Principal',
        role: 'ADMIN',
        status: 'ATIVO',
        ativo: true,
        forcePasswordChange: false,
      },
    });
    console.log(`Admin user created: ${user.email}`);
  } else {
    const user = await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        role: 'ADMIN',
        status: 'ATIVO',
        ativo: true,
        forcePasswordChange: false,
      },
    });
    console.log(`Admin user updated: ${user.email}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
