# 🚀 Deploy AWS - Guia Rápido

## 📋 Resumo Executivo

Este guia fornece instruções step-by-step para deploy da aplicação Guincho na AWS com infraestrutura completa.

## ⚡ Quick Start (5 minutos)

```bash
# 1. Clone e prepare o ambiente
git clone seu-repo
cd app-guincho-back

# 2. Execute o script de migração
chmod +x migrate-to-aws.sh
./migrate-to-aws.sh

# 3. Configure credenciais AWS
aws configure

# 4. Deploy da infraestrutura
chmod +x deploy-infrastructure.sh
./deploy-infrastructure.sh
```

## 🛠️ Pré-Requisitos

- [ ] Conta AWS ativa
- [ ] AWS CLI instalado e configurado
- [ ] Terraform instalado (>= 1.0)
- [ ] Docker instalado
- [ ] Node.js 18+ instalado

## 📁 Estrutura de Arquivos

```
app-guincho-back/
├── 📄 AWS_INTEGRATION_PLAN.md     # Plano detalhado de integração
├── 🔧 migrate-to-aws.sh           # Script de migração automática
├── 🚀 deploy-infrastructure.sh    # Script de deploy Terraform
├── terraform/
│   ├── main.tf                    # Configuração principal
│   └── terraform.tfvars.example   # Variáveis de exemplo
├── Dockerfile                     # Container otimizado
├── docker-compose.yml             # Desenvolvimento local
└── .github/workflows/deploy.yml   # CI/CD automático
```

## 🏗️ Infraestrutura Criada

### 🌐 Rede
- **VPC** com subnets públicas e privadas
- **NAT Gateway** para internet privada
- **Security Groups** configurados
- **Application Load Balancer** para distribuição

### 💾 Banco de Dados
- **RDS PostgreSQL** com Multi-AZ
- **Backup automático** (7 dias)
- **Encryption at rest** habilitada
- **Performance Insights** ativado

### 🔐 Segurança
- **Secrets Manager** para credenciais
- **IAM Roles** com least privilege
- **SSL/TLS** em todas as conexões
- **VPC** isolada com Security Groups

### 📊 Monitoramento
- **CloudWatch** logs centralizados
- **Health checks** automáticos
- **Performance metrics** coletadas
- **Alertas** configurados

## 💰 Custos Estimados

| Ambiente | Custo Mensal (USD) | Descrição |
|----------|-------------------|-----------|
| **Desenvolvimento** | $38-57 | RDS micro, ALB, CloudWatch básico |
| **Produção** | $99-153 | RDS small Multi-AZ, full monitoring |

## 🚀 Processo de Deploy

### 1. Preparação do Ambiente

```bash
# Instalar dependências
npm install
npm install pg @types/pg @aws-sdk/client-secrets-manager

# Configurar variáveis
cp .env.example .env
# Editar .env com suas configurações
```

### 2. Migração do Banco

```bash
# Executar script de migração
./migrate-to-aws.sh

# Ou manualmente:
# - Atualizar schema.prisma para PostgreSQL
# - Configurar docker-compose para desenvolvimento
# - Criar Dockerfile otimizado
```

### 3. Deploy da Infraestrutura

```bash
# Configurar Terraform
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Editar terraform.tfvars com seus valores

# Deploy automático
cd ..
./deploy-infrastructure.sh

# Ou manualmente:
cd terraform
terraform init
terraform plan
terraform apply
```

### 4. Deploy da Aplicação

```bash
# Build e push da imagem
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_REPO
docker build -t guincho-api:latest .
docker tag guincho-api:latest YOUR_ECR_REPO/guincho-api:latest
docker push YOUR_ECR_REPO/guincho-api:latest

# Deploy via ECS/Fargate ou EKS (configurar conforme necessário)
```

## 🔧 Configuração das Variáveis

### terraform.tfvars
```hcl
aws_region = "us-east-1"
environment = "prod"
db_username = "guinchouser"
db_password = "SuaSenhaSegura123!"
domain_name = "api.guincho.com"
```

### .env (aplicação)
```env
DATABASE_URL="postgresql://username:password@rds-endpoint:5432/guincho_prod"
AWS_REGION="us-east-1"
JWT_SECRET="seu_jwt_secret_super_seguro"
NODE_ENV="production"
PORT="3000"
```

## 📊 Monitoramento e Logs

### CloudWatch Dashboards
Acesse: AWS Console → CloudWatch → Dashboards

### Logs da Aplicação
```bash
# Via AWS CLI
aws logs describe-log-groups
aws logs tail /aws/ecs/guincho-prod --follow

# Via Console
AWS Console → CloudWatch → Log Groups → /aws/ecs/guincho-prod
```

### Métricas do RDS
- Performance Insights habilitado
- Monitoramento Enhanced ativo
- Alertas configurados para:
  - High CPU (> 80%)
  - High connections (> 80% max)
  - Low free storage (< 20%)

## 🔄 CI/CD Automático

### GitHub Actions
O workflow `.github/workflows/deploy.yml` automatiza:

1. **Testes** automatizados
2. **Build** da imagem Docker
3. **Push** para ECR
4. **Deploy** para produção

### Secrets do GitHub
Configure em: Repository Settings → Secrets:

```
AWS_ACCESS_KEY_ID=sua_access_key
AWS_SECRET_ACCESS_KEY=sua_secret_key
```

## 🛠️ Comandos Úteis

### Terraform
```bash
# Ver outputs
terraform output

# Verificar estado
terraform show

# Importar recurso existente
terraform import aws_instance.example i-1234567890abcdef0

# Destruir tudo (CUIDADO!)
terraform destroy
```

### AWS CLI
```bash
# Verificar RDS
aws rds describe-db-instances

# Logs do ECS
aws logs tail /aws/ecs/guincho-prod --follow

# Status do Load Balancer
aws elbv2 describe-load-balancers

# Verificar ECR
aws ecr describe-repositories
```

### Docker
```bash
# Build local
docker build -t guincho-api:latest .

# Testar local
docker run -p 3000:3000 -e DATABASE_URL="..." guincho-api:latest

# Ver logs
docker logs container_id
```

## 🔐 Segurança

### Secrets Manager
```bash
# Recuperar secret
aws secretsmanager get-secret-value --secret-id guincho/database-prod

# Atualizar secret
aws secretsmanager update-secret --secret-id guincho/database-prod --secret-string '{...}'
```

### IAM Roles
- **ECS Task Role**: Acesso a Secrets Manager e CloudWatch
- **RDS Monitoring Role**: Enhanced monitoring
- **Lambda Execution Role**: Para funções auxiliares

### Security Groups
- **ALB**: Portas 80, 443 (internet)
- **ECS**: Porta 3000 (ALB only)
- **RDS**: Porta 5432 (ECS only)

## 🔧 Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão RDS
```bash
# Verificar Security Groups
aws ec2 describe-security-groups --group-ids sg-xxxxxxxxx

# Testar conectividade
telnet rds-endpoint.amazonaws.com 5432
```

#### 2. ECR Push Falha
```bash
# Re-login ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_REPO

# Verificar permissões
aws ecr describe-repositories --repository-names guincho-api
```

#### 3. ECS Task Fails
```bash
# Ver logs do ECS
aws logs tail /aws/ecs/guincho-prod --follow

# Verificar task definition
aws ecs describe-task-definition --task-definition guincho-prod
```

#### 4. High Database CPU
```sql
-- Ver queries lentas
SELECT query, mean_time, calls 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;

-- Ver conexões ativas
SELECT count(*) FROM pg_stat_activity;
```

### Health Checks

#### Aplicação
```bash
curl http://your-alb-dns/health
```

#### Banco de Dados
```bash
# Via psql
psql $DATABASE_URL -c "SELECT 1;"

# Via aplicação
curl http://your-alb-dns/health
```

## 📈 Otimizações

### Performance
- **Connection Pooling** configurado no Prisma
- **Read Replicas** para consultas (produção)
- **Cache Redis** para sessões (opcional)
- **CDN CloudFront** para assets estáticos

### Custos
- **Reserved Instances** para RDS (economia 30-50%)
- **Spot Instances** para ECS tasks não-críticas
- **S3 Intelligent Tiering** para backups antigos
- **CloudWatch Logs retention** configurado

### Segurança
- **WAF** no Application Load Balancer
- **GuardDuty** para detecção de ameaças
- **Config** para compliance
- **Inspector** para vulnerabilidades

## 📞 Suporte

### Recursos Úteis
- [AWS Documentation](https://docs.aws.amazon.com/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [NestJS AWS Guide](https://docs.nestjs.com/techniques/configuration)
- [Prisma PostgreSQL Guide](https://www.prisma.io/docs/concepts/database-connectors/postgresql)

### Contato
Para suporte específico do projeto, abra uma issue no repositório ou entre em contato com a equipe de DevOps.

---

🎉 **Parabéns!** Sua aplicação Guincho está agora rodando na AWS com infraestrutura de produção!
