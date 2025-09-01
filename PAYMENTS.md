# 💳 Sistema de Pagamentos In-App com Escrow

## 🎯 Visão Geral

Sistema completo de pagamentos para app de guincho com:
- **Escrow automático**: Valor fica retido até corrida concluída
- **Repasse automático**: 80% para motorista, 20% plataforma
- **Múltiplos métodos**: PIX, Cartão, Boleto
- **Controle de disputas**: Estorno parcial/total

## 🏗️ Arquitetura

```
Cliente solicita → Autorização (Escrow) → Corrida concluída → Captura → Repasse automático
```

### Split de valores (configurável):
- **Motorista**: 80% do valor
- **Plataforma**: 20% de taxa de serviço

## 📊 Fluxos de Pagamento

### 1. 🟢 Fluxo Normal (Sucesso)
```
1. Cliente cria corrida
2. POST /payments/authorize → escrow criado
3. Corrida executada
4. Status → COMPLETED (auto-captura pagamento)
5. Repasse automático para motorista
```

### 2. 🔴 Fluxo de Cancelamento
```
1. Corrida cancelada
2. POST /payments/{id}/refund → estorno total
3. Valor retornado ao cliente
```

### 3. ⚠️ Fluxo de Disputa
```
1. POST /payments/{id}/refund → estorno parcial
2. Valor disputado retornado
3. Motorista recebe valor remanescente
```

## 🛠️ Endpoints Principais

### Autorizar Pagamento (Criar Escrow)
```http
POST /payments/authorize
Authorization: Bearer {jwt_token}

{
  "rideId": "ride_123",
  "method": "PIX", // PIX | CARD | BOLETO
  "amount": 89.90
}

Response:
{
  "provider": "stripe",
  "clientSecret": "pi_xxx_secret_xxx",
  "paymentId": "pay_123",
  "amount": 89.90,
  "escrowId": "escrow_xxx"
}
```

### Capturar Pagamento (Liberar Escrow)
```http
POST /payments/{paymentId}/capture
Authorization: Bearer {jwt_token}

Response:
{
  "id": "pay_123",
  "status": "CAPTURED",
  "amount": 89.90,
  "platformFee": 17.98,
  "driverAmount": 71.92,
  "capturedAt": "2025-08-28T22:47:00Z"
}
```

### Estornar Pagamento
```http
POST /payments/{paymentId}/refund
Authorization: Bearer {jwt_token}

{
  "amount": 89.90,
  "reason": "Corrida cancelada pelo cliente"
}
```

### Histórico de Repasses (Motorista)
```http
GET /payments/drivers/{driverId}/payouts?page=1&limit=20
Authorization: Bearer {jwt_token}

Response:
{
  "payouts": [...],
  "stats": {
    "totalEarnings": 1256.78,
    "completedPayouts": 15,
    "averagePayout": 83.78
  }
}
```

## 🎛️ Status de Pagamentos

| Status | Descrição |
|--------|-----------|
| `PENDING` | Aguardando confirmação |
| `AUTHORIZED` | Autorizado (escrow ativo) |
| `CAPTURED` | Capturado (repasse processado) |
| `REFUNDED` | Estornado |
| `FAILED` | Falhou |

## 🎛️ Status de Repasses

| Status | Descrição |
|--------|-----------|
| `PENDING` | Aguardando processamento |
| `PROCESSING` | Em processamento |
| `COMPLETED` | Transferido com sucesso |
| `FAILED` | Falha na transferência |

## ⚙️ Configuração MVP

### Variáveis de Ambiente
```env
# Gateway de Pagamento
PAYMENT_PROVIDER=stripe # ou mercadopago
STRIPE_SECRET_KEY=sk_test_...
MERCADOPAGO_ACCESS_TOKEN=TEST-...

# Taxa da Plataforma
PLATFORM_FEE_PERCENTAGE=0.20 # 20%

# Webhooks
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Providers Suportados
- **Stripe**: Produção/Sandbox
- **MercadoPago**: Produção/Sandbox  
- **Mock**: Simulação para testes

## 🚀 Auto-Captura Inteligente

O sistema monitora mudanças de status das corridas:

```typescript
// Quando corrida é marcada como COMPLETED
if (status === 'COMPLETED' && authorizedPayment) {
  await paymentsService.capturePayment(authorizedPayment.id);
  // → Libera escrow
  // → Processa repasse automático
}
```

## 📱 Métodos de Pagamento

### PIX (Recomendado)
- ✅ Confirmação instantânea
- ✅ Taxas menores
- ✅ Disponível 24/7

### Cartão de Crédito
- ✅ Experiência familiar
- ⚠️ Taxas maiores
- ⚠️ Risco de chargeback

### Boleto Bancário
- ✅ Sem cartão necessário
- ⚠️ Demora 1-3 dias úteis
- ⚠️ Manual para confirmar

## 🔒 Segurança e Conformidade

### Escrow Automático
- Fundos ficam retidos no gateway
- Liberação apenas após conclusão
- Proteção contra fraudes

### Webhooks Seguros
- Validação de assinatura
- Idempotência
- Retry automático

### Logs e Auditoria
```
🎯 Corrida completada! Auto-capturando pagamento pay_123
✅ Pagamento auto-capturado: pay_123 - Repasse processado!
💸 Processando repasse: R$ 71.92 → João Silva
```

## 🧪 Testando no MVP

### 1. Simular Pagamento PIX
```http
POST /payments/{paymentId}/simulate-confirmation
```

### 2. Forçar Captura Manual
```http
POST /payments/{paymentId}/capture
```

### 3. Testar Estorno
```http
POST /payments/{paymentId}/refund
{
  "amount": 50.00,
  "reason": "Teste de estorno parcial"
}
```

## 📈 Monitoramento

### Métricas Importantes
- Taxa de sucesso de pagamentos
- Tempo médio de repasse
- Volume de disputas/estornos
- Revenue da plataforma

### Alertas Críticos
- 🚨 Falha no repasse automático
- ⚠️ Pagamento sem corrida associada
- 📊 Taxa de falhas > 5%

## 🔄 Roadmap Futuro

### v2.0 - Recursos Avançados
- [ ] Wallet interno da plataforma
- [ ] Pagamento parcelado
- [ ] Cashback e promoções
- [ ] Split dinâmico (comissões variáveis)

### v3.0 - FinTech Features
- [ ] Conta digital para motoristas
- [ ] Cartão pré-pago da plataforma
- [ ] Empréstimos para motoristas
- [ ] Investimentos automáticos

---

## 🎉 Sistema Completo Implementado!

✅ **Escrow automático** - Valor seguro até conclusão  
✅ **Repasse automático** - 80% motorista, 20% plataforma  
✅ **Múltiplos gateways** - Stripe, MercadoPago, simulação  
✅ **Controle de disputas** - Estornos parciais/totais  
✅ **Logs detalhados** - Auditoria completa  
✅ **APIs RESTful** - Integração frontend simples  

🚀 **Backend pronto para produção!**
