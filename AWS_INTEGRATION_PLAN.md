# 🚀 Plano de Integração com Banco AWS

## 📋 Visão Geral

Este plano detalha a migração do banco SQLite local para um banco de dados gerenciado na AWS, incluindo configuração, migração de dados e deploy da aplicação.

## 🎯 Objetivos

- ✅ Migrar do SQLite para PostgreSQL na AWS RDS
- ✅ Configurar ambiente de produção na AWS
- ✅ Implementar backup e monitoramento
- ✅ Garantir alta disponibilidade e segurança
- ✅ Configurar CI/CD para deploy automático

## 🏗️ Arquitetura Proposta

### 1. Banco de Dados
- **AWS RDS PostgreSQL** - Banco principal
- **Multi-AZ** - Alta disponibilidade
- **Read Replicas** - Performance de leitura
- **Backup automático** - 7-30 dias de retenção

### 2. Infraestrutura
- **AWS EC2** ou **AWS Fargate** - Hospedagem da aplicação
- **AWS Application Load Balancer** - Distribuição de tráfego
- **AWS VPC** - Rede privada e segura
- **AWS CloudWatch** - Monitoramento e logs

### 3. Segurança
- **AWS Secrets Manager** - Gerenciamento de credenciais
- **AWS Security Groups** - Firewall de rede
- **SSL/TLS** - Criptografia em trânsito
- **Encryption at Rest** - Criptografia em repouso

## 📊 Fase 1: Preparação do Ambiente Local

### 1.1 Instalar Dependências PostgreSQL

```bash
npm install pg @types/pg
```

### 1.2 Atualizar Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Resto do schema permanece igual...
```

### 1.3 Variáveis de Ambiente

```env
# Desenvolvimento Local
DATABASE_URL="postgresql://username:password@localhost:5432/guincho_dev"

# Produção AWS
DATABASE_URL="postgresql://username:password@rds-endpoint.amazonaws.com:5432/guincho_prod"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="sua_access_key"
AWS_SECRET_ACCESS_KEY="sua_secret_key"
```

## 🔧 Fase 2: Configuração AWS RDS

### 2.1 Criar Instância RDS PostgreSQL

#### Usando AWS CLI:
```bash
aws rds create-db-instance \
    --db-instance-identifier guincho-prod-db \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --engine-version 15.4 \
    --master-username guinchouser \
    --master-user-password "SenhaSegura123!" \
    --allocated-storage 20 \
    --storage-type gp2 \
    --storage-encrypted \
    --vpc-security-group-ids sg-xxxxxxxxx \
    --db-subnet-group-name default \
    --backup-retention-period 7 \
    --multi-az \
    --publicly-accessible \
    --port 5432
```

#### Usando Terraform (Recomendado):
```hcl
resource "aws_db_instance" "guincho_db" {
  identifier     = "guincho-prod-db"
  engine         = "postgres"
  engine_version = "15.4"
  instance_class = "db.t3.micro"
  
  allocated_storage     = 20
  max_allocated_storage = 100
  storage_type          = "gp2"
  storage_encrypted     = true
  
  db_name  = "guincho_prod"
  username = "guinchouser"
  password = var.db_password
  
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.main.name
  
  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  multi_az               = true
  publicly_accessible    = false
  
  skip_final_snapshot = false
  final_snapshot_identifier = "guincho-db-final-snapshot"
  
  tags = {
    Name        = "Guincho Production DB"
    Environment = "production"
  }
}
```

### 2.2 Configurar Security Groups

```hcl
resource "aws_security_group" "rds" {
  name_prefix = "rds-guincho-"
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.app.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "RDS Security Group"
  }
}
```

## 📦 Fase 3: Migração de Dados

### 3.1 Script de Migração Local para AWS

```bash
#!/bin/bash

echo "🔄 Iniciando migração de dados..."

# 1. Backup do SQLite atual
echo "📋 Fazendo backup do SQLite..."
cp prisma/dev.db prisma/backup-$(date +%Y%m%d-%H%M%S).db

# 2. Executar migrations no PostgreSQL
echo "🚀 Executando migrations no PostgreSQL..."
npx prisma migrate deploy

# 3. Seed inicial (se necessário)
echo "🌱 Executando seed..."
npx prisma db seed

echo "✅ Migração concluída!"
```

### 3.2 Script de Seed Personalizado

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Criar usuário admin
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@guincho.com' },
    update: {},
    create: {
      email: 'admin@guincho.com',
      password: hashedPassword,
      userRole: 'SUPER_ADMIN',
      name: 'Administrador do Sistema'
    },
  });

  console.log('✅ Usuário admin criado:', admin);

  // Criar empresa exemplo
  const empresa = await prisma.empresa.upsert({
    where: { cnpj: '12345678000199' },
    update: {},
    create: {
      nome: 'Guincho Express LTDA',
      cnpj: '12345678000199',
      email: 'contato@guinchoexpress.com',
      telefone: '11999999999',
      endereco: 'Rua das Flores, 123',
      cidade: 'São Paulo',
      estado: 'SP',
      cep: '01234567'
    },
  });

  console.log('✅ Empresa exemplo criada:', empresa);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## 🚀 Fase 4: Deploy da Aplicação

### 4.1 Dockerfile Otimizado

```dockerfile
# Multi-stage build para reduzir tamanho da imagem
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --only=production && npm cache clean --force
RUN npx prisma generate

COPY . .
RUN npm run build

# Imagem de produção
FROM node:18-alpine AS production

WORKDIR /app

# Criar usuário não-root
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Copiar arquivos necessários
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma
COPY --chown=nestjs:nodejs package*.json ./

USER nestjs

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

CMD ["node", "dist/main.js"]
```

### 4.2 Docker Compose para Desenvolvimento

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/guincho_dev
      - NODE_ENV=development
    depends_on:
      - db
    volumes:
      - .:/app
      - /app/node_modules

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=guincho_dev
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### 4.3 Kubernetes Deployment (Para AWS EKS)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: guincho-api
  labels:
    app: guincho-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: guincho-api
  template:
    metadata:
      labels:
        app: guincho-api
    spec:
      containers:
      - name: guincho-api
        image: your-ecr-repo/guincho-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: database-secret
              key: url
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: jwt-secret
              key: secret
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: guincho-api-service
spec:
  selector:
    app: guincho-api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

## 🔐 Fase 5: Configuração de Segurança

### 5.1 AWS Secrets Manager

```typescript
// src/config/secrets.service.ts
import { Injectable } from '@nestjs/common';
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

@Injectable()
export class SecretsService {
  private client: SecretsManagerClient;

  constructor() {
    this.client = new SecretsManagerClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
  }

  async getSecret(secretName: string): Promise<string> {
    try {
      const command = new GetSecretValueCommand({
        SecretId: secretName,
      });
      
      const response = await this.client.send(command);
      return response.SecretString;
    } catch (error) {
      console.error('Erro ao buscar secret:', error);
      throw error;
    }
  }

  async getDatabaseUrl(): Promise<string> {
    const secret = await this.getSecret('guincho/database');
    const secretObj = JSON.parse(secret);
    
    return \`postgresql://\${secretObj.username}:\${secretObj.password}@\${secretObj.host}:\${secretObj.port}/\${secretObj.dbname}\`;
  }
}
```

### 5.2 Configuração SSL/TLS

```typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    httpsOptions: process.env.NODE_ENV === 'production' ? {
      key: fs.readFileSync('/etc/ssl/private/server.key'),
      cert: fs.readFileSync('/etc/ssl/certs/server.crt'),
    } : undefined,
  });

  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3001'],
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(\`🚀 Servidor rodando em https://localhost:\${port}\`);
}
bootstrap();
```

## 📊 Fase 6: Monitoramento e Logs

### 6.1 CloudWatch Integration

```typescript
// src/monitoring/cloudwatch.service.ts
import { Injectable } from '@nestjs/common';
import { CloudWatchClient, PutMetricDataCommand } from '@aws-sdk/client-cloudwatch';

@Injectable()
export class CloudWatchService {
  private client: CloudWatchClient;

  constructor() {
    this.client = new CloudWatchClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
  }

  async putMetric(metricName: string, value: number, unit: string = 'Count') {
    const command = new PutMetricDataCommand({
      Namespace: 'Guincho/API',
      MetricData: [
        {
          MetricName: metricName,
          Value: value,
          Unit: unit,
          Timestamp: new Date(),
        },
      ],
    });

    try {
      await this.client.send(command);
    } catch (error) {
      console.error('Erro ao enviar métrica:', error);
    }
  }
}
```

### 6.2 Structured Logging

```typescript
// src/logging/winston.config.ts
import * as winston from 'winston';
import * as CloudWatchTransport from 'winston-cloudwatch';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    ...(process.env.NODE_ENV === 'production' ? [
      new CloudWatchTransport({
        logGroupName: 'guincho-api',
        logStreamName: \`\${process.env.NODE_ENV}-\${new Date().toISOString().split('T')[0]}\`,
        awsRegion: process.env.AWS_REGION,
      })
    ] : [])
  ],
});
```

## 🔄 Fase 7: CI/CD Pipeline

### 7.1 GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to AWS

on:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: test_db
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db
    
    - name: Run Prisma migrations
      run: npx prisma migrate deploy
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db

  build-and-deploy:
    needs: test
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        aws-access-key-id: \${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: \${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
    
    - name: Login to Amazon ECR
      id: login-ecr
      uses: aws-actions/amazon-ecr-login@v1
    
    - name: Build, tag, and push image to Amazon ECR
      env:
        ECR_REGISTRY: \${{ steps.login-ecr.outputs.registry }}
        ECR_REPOSITORY: guincho-api
        IMAGE_TAG: \${{ github.sha }}
      run: |
        docker build -t \$ECR_REGISTRY/\$ECR_REPOSITORY:\$IMAGE_TAG .
        docker push \$ECR_REGISTRY/\$ECR_REPOSITORY:\$IMAGE_TAG
    
    - name: Deploy to EKS
      run: |
        aws eks update-kubeconfig --name guincho-cluster
        kubectl set image deployment/guincho-api guincho-api=\$ECR_REGISTRY/\$ECR_REPOSITORY:\$IMAGE_TAG
        kubectl rollout status deployment/guincho-api
```

## 📈 Fase 8: Otimizações de Performance

### 8.1 Connection Pooling

```typescript
// src/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'],
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
    
    // Connection pool configuration
    this.$use(async (params, next) => {
      const before = Date.now();
      const result = await next(params);
      const after = Date.now();
      
      console.log(\`Query \${params.model}.\${params.action} took \${after - before}ms\`);
      return result;
    });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

### 8.2 Redis Cache

```typescript
// src/cache/redis.service.ts
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      retryDelayOnFailover: 100,
      enableReadyCheck: false,
      maxRetriesPerRequest: null,
    });
  }

  async get(key: string): Promise<string | null> {
    return await this.redis.get(key);
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (ttl) {
      await this.redis.setex(key, ttl, value);
    } else {
      await this.redis.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }
}
```

## 📊 Fase 9: Custos Estimados

### Ambiente de Produção (Mensal):

| Serviço | Configuração | Custo Estimado (USD) |
|---------|-------------|---------------------|
| RDS PostgreSQL | db.t3.micro, Multi-AZ | $35-50 |
| EC2/EKS | t3.small x2 instâncias | $30-45 |
| Load Balancer | Application LB | $20-25 |
| CloudWatch | Logs + Métricas | $10-15 |
| Backup S3 | 50GB storage | $2-5 |
| **Total** | | **$97-140** |

### Ambiente de Desenvolvimento:

| Serviço | Configuração | Custo Estimado (USD) |
|---------|-------------|---------------------|
| RDS PostgreSQL | db.t3.micro, Single-AZ | $15-25 |
| EC2 | t3.micro x1 instância | $8-12 |
| **Total** | | **$23-37** |

## ✅ Checklist de Implementação

### Pré-Requisitos
- [ ] Conta AWS configurada
- [ ] AWS CLI instalado e configurado
- [ ] Docker instalado
- [ ] kubectl instalado (se usar EKS)

### Fase 1 - Preparação
- [ ] Instalar dependências PostgreSQL
- [ ] Atualizar schema Prisma
- [ ] Configurar variáveis de ambiente
- [ ] Testar conexão local PostgreSQL

### Fase 2 - AWS Setup
- [ ] Criar VPC e subnets
- [ ] Configurar Security Groups
- [ ] Criar instância RDS
- [ ] Configurar Secrets Manager
- [ ] Testar conectividade

### Fase 3 - Migração
- [ ] Backup dos dados atuais
- [ ] Executar migrations
- [ ] Validar integridade dos dados
- [ ] Configurar seed scripts

### Fase 4 - Deploy
- [ ] Criar Dockerfile
- [ ] Configurar registries (ECR)
- [ ] Deploy em ambiente de staging
- [ ] Testes de integração
- [ ] Deploy em produção

### Fase 5 - Monitoramento
- [ ] Configurar CloudWatch
- [ ] Implementar health checks
- [ ] Configurar alertas
- [ ] Documentar runbooks

### Fase 6 - CI/CD
- [ ] Configurar GitHub Actions
- [ ] Testes automatizados
- [ ] Deploy automático
- [ ] Rollback procedures

## 🚨 Considerações de Segurança

1. **Nunca** commitar credenciais no código
2. Usar **Secrets Manager** para todas as credenciais
3. Configurar **Security Groups** restritivos
4. Habilitar **encryption at rest** e **in transit**
5. Implementar **rate limiting** e **DDoS protection**
6. Configurar **backup** e **disaster recovery**
7. Realizar **auditorias** regulares de segurança

## 🔧 Troubleshooting Comum

### Erro de Conexão RDS
```bash
# Verificar Security Groups
aws rds describe-db-instances --db-instance-identifier guincho-prod-db

# Testar conectividade
telnet rds-endpoint.amazonaws.com 5432
```

### Performance Issues
```sql
-- Verificar queries lentas
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

### Memory Issues
```bash
# Monitorar uso de memória
kubectl top pods
docker stats
```

Este plano fornece uma roadmap completa para migrar sua aplicação NestJS com Prisma do SQLite local para uma infraestrutura robusta na AWS com PostgreSQL.
