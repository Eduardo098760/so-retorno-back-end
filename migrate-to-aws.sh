#!/bin/bash

# 🚀 Script de Migração para AWS
# Este script automatiza a migração do SQLite para PostgreSQL na AWS

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para logs coloridos
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Verificar dependências necessárias
check_dependencies() {
    log_info "Verificando dependências..."
    
    commands=("node" "npm" "aws" "docker")
    
    for cmd in "${commands[@]}"; do
        if ! command -v $cmd &> /dev/null; then
            log_error "$cmd não está instalado. Por favor, instale antes de continuar."
            exit 1
        fi
    done
    
    log_success "Todas as dependências estão instaladas"
}

# Configurar variáveis de ambiente
setup_environment() {
    log_info "Configurando variáveis de ambiente..."
    
    # Verificar se .env existe
    if [ ! -f .env ]; then
        log_warning "Arquivo .env não encontrado. Criando..."
        
        cat > .env << EOF
# Desenvolvimento Local
DATABASE_URL="postgresql://username:password@localhost:5432/guincho_dev"

# Produção AWS
DATABASE_URL_PROD="postgresql://username:password@rds-endpoint.amazonaws.com:5432/guincho_prod"

# AWS Configuration
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="sua_access_key"
AWS_SECRET_ACCESS_KEY="sua_secret_key"

# JWT Secret
JWT_SECRET="seu_jwt_secret_super_seguro"

# Node Environment
NODE_ENV="development"
PORT="3002"
EOF
        
        log_warning "Por favor, edite o arquivo .env com suas credenciais AWS antes de continuar."
        read -p "Pressione Enter após editar o arquivo .env..."
    fi
    
    log_success "Variáveis de ambiente configuradas"
}

# Instalar dependências PostgreSQL
install_postgresql_deps() {
    log_info "Instalando dependências PostgreSQL..."
    
    npm install pg @types/pg
    npm install @aws-sdk/client-secrets-manager @aws-sdk/client-cloudwatch
    npm install winston winston-cloudwatch
    
    log_success "Dependências PostgreSQL instaladas"
}

# Atualizar Prisma Schema
update_prisma_schema() {
    log_info "Atualizando Prisma Schema para PostgreSQL..."
    
    # Backup do schema atual
    cp prisma/schema.prisma prisma/schema.prisma.backup
    
    # Atualizar provider
    sed -i 's/provider = "sqlite"/provider = "postgresql"/' prisma/schema.prisma
    
    log_success "Schema Prisma atualizado para PostgreSQL"
}

# Criar arquivo Docker
create_dockerfile() {
    log_info "Criando Dockerfile otimizado..."
    
    cat > Dockerfile << 'EOF'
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
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => process.exit(res.statusCode === 200 ? 0 : 1))"

CMD ["node", "dist/main.js"]
EOF
    
    log_success "Dockerfile criado"
}

# Criar docker-compose para desenvolvimento
create_docker_compose() {
    log_info "Criando docker-compose.yml..."
    
    cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3002:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/guincho_dev
      - NODE_ENV=development
      - JWT_SECRET=development_secret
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
      - ./prisma/init.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  postgres_data:
EOF
    
    log_success "Docker Compose criado"
}

# Criar scripts de deployment
create_deployment_scripts() {
    log_info "Criando scripts de deployment..."
    
    mkdir -p scripts/aws
    
    # Script de criação RDS
    cat > scripts/aws/create-rds.sh << 'EOF'
#!/bin/bash

# Script para criar instância RDS PostgreSQL

source .env

echo "🚀 Criando instância RDS PostgreSQL..."

aws rds create-db-instance \
    --db-instance-identifier guincho-prod-db \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --engine-version 15.4 \
    --master-username guinchouser \
    --master-user-password "$(openssl rand -base64 32)" \
    --allocated-storage 20 \
    --storage-type gp2 \
    --storage-encrypted \
    --backup-retention-period 7 \
    --multi-az \
    --publicly-accessible \
    --port 5432 \
    --region $AWS_REGION

echo "✅ RDS criado! Aguarde alguns minutos para ficar disponível."
EOF

    # Script de deploy
    cat > scripts/deploy.sh << 'EOF'
#!/bin/bash

# Script de deploy para AWS

set -e

echo "🚀 Iniciando deploy..."

# Build da imagem Docker
echo "📦 Construindo imagem Docker..."
docker build -t guincho-api:latest .

# Tag para ECR (ajustar conforme necessário)
# docker tag guincho-api:latest YOUR_ECR_REPO/guincho-api:latest

# Push para ECR (descomentar quando configurado)
# aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_REPO
# docker push YOUR_ECR_REPO/guincho-api:latest

echo "✅ Deploy concluído!"
EOF

    chmod +x scripts/aws/create-rds.sh
    chmod +x scripts/deploy.sh
    
    log_success "Scripts de deployment criados"
}

# Criar GitHub Actions workflow
create_github_actions() {
    log_info "Criando GitHub Actions workflow..."
    
    mkdir -p .github/workflows
    
    cat > .github/workflows/deploy.yml << 'EOF'
name: Deploy to AWS

on:
  push:
    branches: [ main ]
  pull_request:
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
        ports:
          - 5432:5432

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Generate Prisma Client
      run: npx prisma generate
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db
    
    - name: Run Prisma migrations
      run: npx prisma migrate deploy
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db
    
    - name: Run tests
      run: npm test
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v2
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
    
    - name: Login to Amazon ECR
      id: login-ecr
      uses: aws-actions/amazon-ecr-login@v1
    
    - name: Build, tag, and push image to Amazon ECR
      env:
        ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
        ECR_REPOSITORY: guincho-api
        IMAGE_TAG: ${{ github.sha }}
      run: |
        docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
        docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
        echo "image=$ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG" >> $GITHUB_OUTPUT
EOF
    
    log_success "GitHub Actions configurado"
}

# Criar health check endpoint
create_health_check() {
    log_info "Criando endpoint de health check..."
    
    mkdir -p src/health
    
    cat > src/health/health.controller.ts << 'EOF'
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async check() {
    try {
      // Verificar conexão com banco
      await this.prisma.$queryRaw`SELECT 1`;
      
      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: 'connected'
      };
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: 'disconnected',
        error: error.message
      };
    }
  }
}
EOF
    
    cat > src/health/health.module.ts << 'EOF'
import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController],
})
export class HealthModule {}
EOF
    
    log_success "Health check criado"
}

# Função principal
main() {
    echo ""
    echo "🚀 Iniciando migração para AWS..."
    echo "=================================="
    echo ""
    
    check_dependencies
    setup_environment
    install_postgresql_deps
    update_prisma_schema
    create_dockerfile
    create_docker_compose
    create_deployment_scripts
    create_github_actions
    create_health_check
    
    echo ""
    echo "=================================="
    log_success "Migração para AWS configurada com sucesso!"
    echo ""
    echo "📋 Próximos passos:"
    echo "1. Edite o arquivo .env com suas credenciais AWS"
    echo "2. Execute 'docker-compose up' para testar localmente"
    echo "3. Execute 'scripts/aws/create-rds.sh' para criar RDS"
    echo "4. Configure seu ECR repository"
    echo "5. Execute 'scripts/deploy.sh' para fazer deploy"
    echo ""
    echo "📖 Consulte AWS_INTEGRATION_PLAN.md para instruções detalhadas"
    echo ""
}

# Executar função principal
main "$@"
