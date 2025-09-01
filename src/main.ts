import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configuração CORS mais permissiva para desenvolvimento
  app.enableCors({
    origin: [
      'http://localhost:3000',  // Next.js dev server
      'http://localhost:3001',  // Porta alternativa
      'http://localhost:4000',  // Porta alternativa
      'http://localhost:5000',  // Porta alternativa
      'http://127.0.0.1:3000',  // Localhost alternativo
      'http://127.0.0.1:3001',  // Localhost alternativo
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
  });
  
  const port = process.env.PORT || 3003; // Temporariamente na 3003 para evitar conflito
  await app.listen(port);
  console.log(`🚀 Servidor rodando em http://localhost:${port}`);
  console.log(`🔗 CORS configurado para frontend`);
  console.log(`✅ Rota raiz disponível em http://localhost:${port}/`);
}
bootstrap();
