import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🏷️ Criando tabela de preços padrão...');

  // Regras de preço padrão
  const regrasPreco = [
    // GUINCHO LEVE
    {
      categoriaGuincho: 'leve',
      tipoVeiculo: 'carro',
      valorSaida: 250.00,
      kmInclusoSaida: 40,
      valorKm: 5.00
    },
    {
      categoriaGuincho: 'leve',
      tipoVeiculo: 'moto',
      valorSaida: 180.00,
      kmInclusoSaida: 40,
      valorKm: 3.50
    },
    {
      categoriaGuincho: 'leve',
      tipoVeiculo: 'van',
      valorSaida: 300.00,
      kmInclusoSaida: 40,
      valorKm: 6.00
    },

    // GUINCHO PESADO
    {
      categoriaGuincho: 'pesado',
      tipoVeiculo: 'caminhao',
      valorSaida: 500.00,
      kmInclusoSaida: 40,
      valorKm: 12.00
    },
    {
      categoriaGuincho: 'pesado',
      tipoVeiculo: 'van',
      valorSaida: 400.00,
      kmInclusoSaida: 40,
      valorKm: 8.00
    },

    // GUINCHO PLATAFORMA
    {
      categoriaGuincho: 'plataforma',
      tipoVeiculo: 'carro',
      valorSaida: 350.00,
      kmInclusoSaida: 40,
      valorKm: 7.00
    },
    {
      categoriaGuincho: 'plataforma',
      tipoVeiculo: 'van',
      valorSaida: 450.00,
      kmInclusoSaida: 40,
      valorKm: 9.00
    },

    // GUINCHO MUNCK
    {
      categoriaGuincho: 'munck',
      tipoVeiculo: 'caminhao',
      valorSaida: 800.00,
      kmInclusoSaida: 40,
      valorKm: 15.00
    },
    {
      categoriaGuincho: 'munck',
      tipoVeiculo: 'van',
      valorSaida: 600.00,
      kmInclusoSaida: 40,
      valorKm: 12.00
    }
  ];

  for (const regra of regrasPreco) {
    await prisma.pricingRule.upsert({
      where: {
        categoriaGuincho_tipoVeiculo: {
          categoriaGuincho: regra.categoriaGuincho,
          tipoVeiculo: regra.tipoVeiculo
        }
      },
      update: regra,
      create: regra
    });

    console.log(`✅ Regra criada: ${regra.categoriaGuincho} + ${regra.tipoVeiculo} - Saída: R$ ${regra.valorSaida} - Km: R$ ${regra.valorKm}`);
  }

  console.log('✅ Tabela de preços criada com sucesso!');
  console.log('\n📋 Resumo das regras:');
  console.log('┌─────────────┬─────────────┬─────────────┬─────────────┬─────────────┐');
  console.log('│ Categoria   │ Tipo        │ Valor Saída │ KM Inclusos │ Valor/KM    │');
  console.log('├─────────────┼─────────────┼─────────────┼─────────────┼─────────────┤');
  
  for (const regra of regrasPreco) {
    console.log(`│ ${regra.categoriaGuincho.padEnd(11)} │ ${regra.tipoVeiculo.padEnd(11)} │ R$ ${regra.valorSaida.toFixed(2).padEnd(8)} │ ${regra.kmInclusoSaida.toString().padEnd(11)} │ R$ ${regra.valorKm.toFixed(2).padEnd(8)} │`);
  }
  
  console.log('└─────────────┴─────────────┴─────────────┴─────────────┴─────────────┘');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao criar tabela de preços:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
