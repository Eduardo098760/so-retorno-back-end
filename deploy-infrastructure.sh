#!/bin/bash

# 🚀 Script de Deploy Terraform para AWS Infrastructure
# Este script automatiza a criação da infraestrutura AWS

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

# Verificar se Terraform está instalado
check_terraform() {
    if ! command -v terraform &> /dev/null; then
        log_error "Terraform não está instalado. Por favor, instale o Terraform primeiro."
        echo "Visite: https://developer.hashicorp.com/terraform/downloads"
        exit 1
    fi
    
    log_success "Terraform encontrado: $(terraform version -json | jq -r '.terraform_version')"
}

# Verificar se AWS CLI está configurado
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI não está instalado. Por favor, instale o AWS CLI primeiro."
        echo "Visite: https://aws.amazon.com/cli/"
        exit 1
    fi
    
    # Verificar se as credenciais estão configuradas
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS CLI não está configurado. Execute 'aws configure' primeiro."
        exit 1
    fi
    
    local account_id=$(aws sts get-caller-identity --query Account --output text)
    local region=$(aws configure get region)
    
    log_success "AWS CLI configurado para conta: $account_id, região: $region"
}

# Configurar variáveis Terraform
setup_terraform_vars() {
    local terraform_dir="terraform"
    
    if [ ! -f "$terraform_dir/terraform.tfvars" ]; then
        log_warning "Arquivo terraform.tfvars não encontrado."
        
        if [ -f "$terraform_dir/terraform.tfvars.example" ]; then
            log_info "Copiando terraform.tfvars.example para terraform.tfvars..."
            cp "$terraform_dir/terraform.tfvars.example" "$terraform_dir/terraform.tfvars"
            
            log_warning "Por favor, edite o arquivo terraform/terraform.tfvars com seus valores antes de continuar."
            echo "Especialmente importante:"
            echo "- db_password: Use uma senha forte"
            echo "- domain_name: Seu domínio (se aplicável)"
            echo ""
            
            read -p "Pressione Enter após editar o arquivo terraform.tfvars..."
        else
            log_error "Arquivo terraform.tfvars.example não encontrado!"
            exit 1
        fi
    fi
    
    log_success "Arquivo terraform.tfvars configurado"
}

# Inicializar Terraform
terraform_init() {
    local terraform_dir="terraform"
    
    log_info "Inicializando Terraform..."
    
    cd "$terraform_dir"
    
    terraform init
    
    if [ $? -eq 0 ]; then
        log_success "Terraform inicializado com sucesso"
    else
        log_error "Falha ao inicializar Terraform"
        exit 1
    fi
    
    cd ..
}

# Validar configuração Terraform
terraform_validate() {
    local terraform_dir="terraform"
    
    log_info "Validando configuração Terraform..."
    
    cd "$terraform_dir"
    
    terraform validate
    
    if [ $? -eq 0 ]; then
        log_success "Configuração Terraform válida"
    else
        log_error "Configuração Terraform inválida"
        exit 1
    fi
    
    cd ..
}

# Planejar mudanças
terraform_plan() {
    local terraform_dir="terraform"
    
    log_info "Planejando mudanças..."
    
    cd "$terraform_dir"
    
    terraform plan -out=tfplan
    
    if [ $? -eq 0 ]; then
        log_success "Plano criado com sucesso"
        echo ""
        log_warning "Revise o plano acima antes de aplicar as mudanças."
        read -p "Deseja continuar com a aplicação? (y/N): " -n 1 -r
        echo ""
        
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            log_info "Operação cancelada pelo usuário."
            cd ..
            exit 0
        fi
    else
        log_error "Falha ao criar plano"
        cd ..
        exit 1
    fi
    
    cd ..
}

# Aplicar mudanças
terraform_apply() {
    local terraform_dir="terraform"
    
    log_info "Aplicando mudanças..."
    
    cd "$terraform_dir"
    
    terraform apply tfplan
    
    if [ $? -eq 0 ]; then
        log_success "Infraestrutura criada com sucesso!"
        
        # Exibir outputs importantes
        echo ""
        echo "📋 Informações importantes:"
        echo "=========================="
        
        local rds_endpoint=$(terraform output -raw rds_endpoint 2>/dev/null || echo "N/A")
        local ecr_url=$(terraform output -raw ecr_repository_url 2>/dev/null || echo "N/A")
        local alb_dns=$(terraform output -raw load_balancer_dns 2>/dev/null || echo "N/A")
        local secret_name=$(terraform output -raw secrets_manager_secret_name 2>/dev/null || echo "N/A")
        
        echo "🔗 RDS Endpoint: $rds_endpoint"
        echo "📦 ECR Repository: $ecr_url"
        echo "🌐 Load Balancer: $alb_dns"
        echo "🔐 Secret Name: $secret_name"
        
        # Salvar outputs em arquivo
        terraform output -json > ../terraform-outputs.json
        log_success "Outputs salvos em terraform-outputs.json"
        
    else
        log_error "Falha ao aplicar mudanças"
        cd ..
        exit 1
    fi
    
    cd ..
}

# Função para destruir infraestrutura (cuidado!)
terraform_destroy() {
    local terraform_dir="terraform"
    
    log_warning "⚠️  ATENÇÃO: Esta operação irá DESTRUIR toda a infraestrutura!"
    echo "Esta ação é IRREVERSÍVEL e pode resultar em perda de dados."
    echo ""
    read -p "Tem certeza que deseja continuar? Digite 'yes' para confirmar: " confirm
    
    if [ "$confirm" != "yes" ]; then
        log_info "Operação cancelada."
        exit 0
    fi
    
    log_info "Destruindo infraestrutura..."
    
    cd "$terraform_dir"
    
    terraform destroy -auto-approve
    
    if [ $? -eq 0 ]; then
        log_success "Infraestrutura destruída com sucesso"
    else
        log_error "Falha ao destruir infraestrutura"
        exit 1
    fi
    
    cd ..
}

# Exibir custos estimados
show_cost_estimate() {
    log_info "💰 Estimativa de custos AWS (mensal):"
    echo ""
    echo "📊 Ambiente de Produção:"
    echo "- RDS PostgreSQL (db.t3.small, Multi-AZ): $40-60"
    echo "- ALB (Application Load Balancer): $20-25"
    echo "- CloudWatch Logs: $5-15"
    echo "- S3 Storage (100GB): $3-5"
    echo "- ECR Storage: $1-3"
    echo "- NAT Gateway (2x): $30-45"
    echo "- Total estimado: $99-153 USD/mês"
    echo ""
    echo "📊 Ambiente de Desenvolvimento:"
    echo "- RDS PostgreSQL (db.t3.micro, Single-AZ): $15-25"
    echo "- ALB: $20-25"
    echo "- CloudWatch Logs: $2-5"
    echo "- S3 Storage: $1-2"
    echo "- Total estimado: $38-57 USD/mês"
    echo ""
    log_warning "Estes são valores estimados. Custos reais podem variar."
}

# Menu principal
show_menu() {
    echo ""
    echo "🚀 Terraform AWS Infrastructure Manager"
    echo "======================================"
    echo ""
    echo "1) Criar infraestrutura completa"
    echo "2) Planejar mudanças (terraform plan)"
    echo "3) Aplicar mudanças (terraform apply)"
    echo "4) Exibir outputs"
    echo "5) Validar configuração"
    echo "6) Mostrar estimativa de custos"
    echo "7) Destruir infraestrutura (CUIDADO!)"
    echo "8) Sair"
    echo ""
}

# Função principal
main() {
    case "$1" in
        "init")
            check_terraform
            check_aws_cli
            setup_terraform_vars
            terraform_init
            terraform_validate
            ;;
        "plan")
            terraform_plan
            ;;
        "apply")
            terraform_apply
            ;;
        "destroy")
            terraform_destroy
            ;;
        "cost")
            show_cost_estimate
            ;;
        "full")
            check_terraform
            check_aws_cli
            setup_terraform_vars
            terraform_init
            terraform_validate
            terraform_plan
            terraform_apply
            ;;
        *)
            while true; do
                show_menu
                read -p "Escolha uma opção (1-8): " choice
                
                case $choice in
                    1)
                        check_terraform
                        check_aws_cli
                        setup_terraform_vars
                        terraform_init
                        terraform_validate
                        terraform_plan
                        terraform_apply
                        ;;
                    2)
                        terraform_plan
                        ;;
                    3)
                        terraform_apply
                        ;;
                    4)
                        if [ -f "terraform/terraform.tfstate" ]; then
                            cd terraform
                            terraform output
                            cd ..
                        else
                            log_error "Nenhum estado Terraform encontrado. Execute a criação primeiro."
                        fi
                        ;;
                    5)
                        terraform_validate
                        ;;
                    6)
                        show_cost_estimate
                        ;;
                    7)
                        terraform_destroy
                        ;;
                    8)
                        log_info "Saindo..."
                        exit 0
                        ;;
                    *)
                        log_error "Opção inválida. Escolha entre 1-8."
                        ;;
                esac
                
                echo ""
                read -p "Pressione Enter para continuar..."
            done
            ;;
    esac
}

# Executar função principal
main "$@"
