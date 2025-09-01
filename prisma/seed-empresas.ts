import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🏢 Criando dados de exemplo para Empresas/Frotas/Motoristas...');

  // Criar empresas
  const empresas = await Promise.all([
    prisma.empresa.upsert({
      where: { cnpj: '12.345.678/0001-99' },
      update: {},
      create: {
        nome: 'São Paulo Guincho Express',
        cnpj: '12.345.678/0001-99',
        endereco: 'Av. Paulista, 1234 - São Paulo/SP',
        telefone: '(11) 3333-4444',
        email: 'contato@spguincho.com.br',
        status: 'ativa'
      }
    }),
    prisma.empresa.upsert({
      where: { cnpj: '98.765.432/0001-11' },
      update: {},
      create: {
        nome: 'Rio Guincho 24 Horas',
        cnpj: '98.765.432/0001-11',
        endereco: 'Av. Copacabana, 567 - Rio de Janeiro/RJ',
        telefone: '(21) 2222-5555',
        email: 'contato@rioguincho.com.br',
        status: 'ativa'
      }
    }),
    prisma.empresa.upsert({
      where: { cnpj: '11.222.333/0001-44' },
      update: {},
      create: {
        nome: 'Minas Reboque Ltda',
        cnpj: '11.222.333/0001-44',
        endereco: 'Rua das Flores, 890 - Belo Horizonte/MG',
        telefone: '(31) 1111-7777',
        email: 'contato@minasreboque.com.br',
        status: 'ativa'
      }
    }),
  ]);

  console.log(`✅ ${empresas.length} empresas criadas!`);

  // Criar frotas para as empresas
  const frotas = await Promise.all([
    // São Paulo Guincho Express
    prisma.frota.upsert({
      where: { placa: 'ABC-1234' },
      update: {},
      create: {
        empresaId: empresas[0].id,
        tipoGuincho: 'leve',
        veiculoTipo: 'carro',
        placa: 'ABC-1234',
        licencaValida: true,
        status: 'disponivel'
      }
    }),
    prisma.frota.upsert({
      where: { placa: 'DEF-5678' },
      update: {},
      create: {
        empresaId: empresas[0].id,
        tipoGuincho: 'pesado',
        veiculoTipo: 'caminhao',
        placa: 'DEF-5678',
        licencaValida: true,
        status: 'disponivel'
      }
    }),
    prisma.frota.upsert({
      where: { placa: 'GHI-9012' },
      update: {},
      create: {
        empresaId: empresas[0].id,
        tipoGuincho: 'plataforma',
        veiculoTipo: 'van',
        placa: 'GHI-9012',
        licencaValida: true,
        status: 'disponivel'
      }
    }),

    // Rio Guincho 24 Horas
    prisma.frota.upsert({
      where: { placa: 'JKL-3456' },
      update: {},
      create: {
        empresaId: empresas[1].id,
        tipoGuincho: 'leve',
        veiculoTipo: 'carro',
        placa: 'JKL-3456',
        licencaValida: true,
        status: 'disponivel'
      }
    }),
    prisma.frota.upsert({
      where: { placa: 'MNO-7890' },
      update: {},
      create: {
        empresaId: empresas[1].id,
        tipoGuincho: 'munck',
        veiculoTipo: 'caminhao',
        placa: 'MNO-7890',
        licencaValida: true,
        status: 'disponivel'
      }
    }),

    // Minas Reboque Ltda
    prisma.frota.upsert({
      where: { placa: 'PQR-1357' },
      update: {},
      create: {
        empresaId: empresas[2].id,
        tipoGuincho: 'leve',
        veiculoTipo: 'moto',
        placa: 'PQR-1357',
        licencaValida: true,
        status: 'disponivel'
      }
    }),
    prisma.frota.upsert({
      where: { placa: 'STU-2468' },
      update: {},
      create: {
        empresaId: empresas[2].id,
        tipoGuincho: 'pesado',
        veiculoTipo: 'van',
        placa: 'STU-2468',
        licencaValida: true,
        status: 'disponivel'
      }
    }),
  ]);

  console.log(`✅ ${frotas.length} frotas criadas!`);

  // Criar motoristas independentes
  const motoristas = await Promise.all([
    prisma.motorista.upsert({
      where: { documento: '123.456.789-10' },
      update: {},
      create: {
        nome: 'João Silva',
        documento: '123.456.789-10',
        tipoGuincho: 'leve',
        veiculoTipo: 'carro',
        contaBancaria: '12345-6',
        online: true,
        status: 'ativo'
      }
    }),
    prisma.motorista.upsert({
      where: { documento: '987.654.321-00' },
      update: {},
      create: {
        nome: 'Maria Santos',
        documento: '987.654.321-00',
        tipoGuincho: 'leve',
        veiculoTipo: 'moto',
        contaBancaria: '98765-4',
        online: false,
        status: 'ativo'
      }
    }),
    prisma.motorista.upsert({
      where: { documento: '456.789.123-45' },
      update: {},
      create: {
        nome: 'Carlos Oliveira',
        documento: '456.789.123-45',
        tipoGuincho: 'pesado',
        veiculoTipo: 'caminhao',
        contaBancaria: '55555-1',
        online: true,
        status: 'ativo'
      }
    }),
    prisma.motorista.upsert({
      where: { documento: '789.123.456-78' },
      update: {},
      create: {
        nome: 'Ana Costa',
        documento: '789.123.456-78',
        tipoGuincho: 'plataforma',
        veiculoTipo: 'van',
        contaBancaria: '77777-9',
        online: true,
        status: 'ativo'
      }
    }),
  ]);

  console.log(`✅ ${motoristas.length} motoristas independentes criados!`);

  console.log('\n📊 Resumo dos dados criados:');
  console.log('┌─────────────────────┬─────────┐');
  console.log('│ Tipo                │ Qtd     │');
  console.log('├─────────────────────┼─────────┤');
  console.log(`│ Empresas            │ ${empresas.length.toString().padStart(7)} │`);
  console.log(`│ Frotas              │ ${frotas.length.toString().padStart(7)} │`);
  console.log(`│ Motoristas Indep.   │ ${motoristas.length.toString().padStart(7)} │`);
  console.log('└─────────────────────┴─────────┘');

  console.log('\n✅ Seed executado com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
