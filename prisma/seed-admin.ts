import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Criando administrador padrão...');

  // Verificar se já existe admin
  const existingAdmin = await prisma.admin.findFirst();
  
  if (existingAdmin) {
    console.log('✅ Administrador já existe no sistema');
    return;
  }

  // Hash da senha padrão
  const defaultPassword = 'admin123456';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  // Criar admin padrão
  const admin = await prisma.admin.create({
    data: {
      email: 'admin@app-guincho.com',
      password: hashedPassword,
      name: 'Administrador Sistema',
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('✅ Administrador criado com sucesso!');
  console.log('📧 Email:', admin.email);
  console.log('🔑 Senha:', defaultPassword);
  console.log('⚠️  IMPORTANTE: Altere a senha após o primeiro login!');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao criar administrador:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
