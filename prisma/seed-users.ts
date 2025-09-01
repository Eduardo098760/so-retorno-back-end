import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('👑 Criando Super Admin...');

  // Criar Super Admin
  const superAdminPassword = await bcrypt.hash('superadmin123', 10);
  
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@guincho.com' },
    update: {},
    create: {
      email: 'superadmin@guincho.com',
      password: superAdminPassword,
      name: 'Super Administrador',
      role: 'ADMIN',
      userRole: 'SUPER_ADMIN',
      phone: '(11) 99999-9999'
    }
  });

  console.log('✅ Super Admin criado!');

  // Criar Admin para empresa São Paulo Guincho Express
  const empresaSP = await prisma.empresa.findFirst({
    where: { cnpj: '12.345.678/0001-99' }
  });

  if (empresaSP) {
    const adminEmpresaPassword = await bcrypt.hash('admin123', 10);
    
    const adminEmpresa = await prisma.user.upsert({
      where: { email: 'admin@spguincho.com.br' },
      update: {},
      create: {
        email: 'admin@spguincho.com.br',
        password: adminEmpresaPassword,
        name: 'Admin SP Guincho',
        role: 'ADMIN',
        userRole: 'ADMIN_EMPRESA',
        empresaId: empresaSP.id,
        phone: '(11) 3333-4444'
      }
    });

    console.log('✅ Admin Empresa criado!');
  }

  // Criar Admin para empresa Rio Guincho 24 Horas
  const empresaRJ = await prisma.empresa.findFirst({
    where: { cnpj: '98.765.432/0001-11' }
  });

  if (empresaRJ) {
    const adminEmpresaPassword = await bcrypt.hash('admin123', 10);
    
    const adminEmpresa = await prisma.user.upsert({
      where: { email: 'admin@rioguincho.com.br' },
      update: {},
      create: {
        email: 'admin@rioguincho.com.br',
        password: adminEmpresaPassword,
        name: 'Admin Rio Guincho',
        role: 'ADMIN',
        userRole: 'ADMIN_EMPRESA',
        empresaId: empresaRJ.id,
        phone: '(21) 2222-5555'
      }
    });

    console.log('✅ Admin Empresa RJ criado!');
  }

  console.log('\n📊 Usuários de exemplo criados:');
  console.log('┌─────────────────────────┬──────────────────────┬──────────────────┐');
  console.log('│ Email                   │ Senha                │ Role             │');
  console.log('├─────────────────────────┼──────────────────────┼──────────────────┤');
  console.log('│ superadmin@guincho.com  │ superadmin123        │ SUPER_ADMIN      │');
  console.log('│ admin@spguincho.com.br  │ admin123             │ ADMIN_EMPRESA    │');
  console.log('│ admin@rioguincho.com.br │ admin123             │ ADMIN_EMPRESA    │');
  console.log('└─────────────────────────┴──────────────────────┴──────────────────┘');

  console.log('\n✅ Seed de usuários executado com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
