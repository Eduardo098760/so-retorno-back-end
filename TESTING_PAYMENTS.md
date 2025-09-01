# 🧪 Testando o Sistema Completo de Pagamentos

## 🚀 Fluxo de Teste Completo

### 1. Criar Usuários
```bash
# Cliente
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Cliente",
    "email": "maria@client.com",
    "password": "123456",
    "role": "CLIENT"
  }'

# Motorista
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Motorista",
    "email": "joao@driver.com", 
    "password": "123456",
    "role": "DRIVER"
  }'
```

### 2. Fazer Login
```bash
# Login Cliente
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@client.com",
    "password": "123456"
  }'
# Salvar o token: CLIENT_TOKEN

# Login Motorista  
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@driver.com",
    "password": "123456"
  }'
# Salvar o token: DRIVER_TOKEN
```

### 3. Configurar Perfil do Motorista
```bash
curl -X POST http://localhost:3000/drivers/profile \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "vehicle": "Caminhão Guincho Ford Cargo",
    "license": "D",
    "towTypes": ["PLATFORM", "LIGHT"]
  }'
```

### 4. Cliente Solicita Corrida
```bash
curl -X POST http://localhost:3000/rides \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "origin": "Av. Paulista, 1000",
    "destination": "Oficina Centro, Rua da Consolação, 500",
    "vehicleType": "CAR",
    "towType": "PLATFORM",
    "estimatedPrice": 89.90,
    "description": "Carro quebrou, precisa de guincho"
  }'
# Salvar o rideId retornado
```

### 5. 💳 Autorizar Pagamento (Escrow)
```bash
curl -X POST http://localhost:3000/payments/authorize \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rideId": "RIDE_ID_AQUI",
    "method": "PIX",
    "amount": 89.90
  }'

# Response esperado:
{
  "provider": "mock",
  "paymentId": "pay_12345",
  "amount": 89.90,
  "platformFee": 17.98,
  "driverAmount": 71.92,
  "status": "AUTHORIZED",
  "escrowId": "escrow_12345"
}
```

### 6. Motorista Aceita Corrida
```bash
curl -X PUT http://localhost:3000/rides/RIDE_ID/accept \
  -H "Authorization: Bearer $DRIVER_TOKEN"
```

### 7. Atualizar Status da Corrida
```bash
# Em rota
curl -X PUT http://localhost:3000/rides/RIDE_ID/status \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "ENROUTE" }'

# Chegou no local
curl -X PUT http://localhost:3000/rides/RIDE_ID/status \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "ARRIVED" }'

# Carregando veículo
curl -X PUT http://localhost:3000/rides/RIDE_ID/status \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "LOADING" }'

# Em trânsito
curl -X PUT http://localhost:3000/rides/RIDE_ID/status \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "IN_TRANSIT" }'

# Entregue
curl -X PUT http://localhost:3000/rides/RIDE_ID/status \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "DELIVERED" }'
```

### 8. 🎯 Completar Corrida (AUTO-CAPTURA!)
```bash
curl -X PUT http://localhost:3000/rides/RIDE_ID/status \
  -H "Authorization: Bearer $DRIVER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "status": "COMPLETED" }'

# 🚀 SISTEMA AUTOMATICAMENTE:
# 1. Detecta corrida completada
# 2. Captura pagamento do escrow
# 3. Processa repasse para motorista
# 4. Logs no console mostrando processo
```

### 9. Verificar Repasse do Motorista
```bash
curl -X GET "http://localhost:3000/payments/drivers/DRIVER_ID/payouts" \
  -H "Authorization: Bearer $DRIVER_TOKEN"

# Response:
{
  "payouts": [
    {
      "id": "payout_123",
      "amount": 71.92,
      "status": "COMPLETED",
      "processedAt": "2025-08-28T22:47:00Z",
      "payment": {
        "ride": {
          "origin": "Av. Paulista, 1000",
          "destination": "Oficina Centro"
        }
      }
    }
  ],
  "stats": {
    "totalEarnings": 71.92,
    "completedPayouts": 1,
    "averagePayout": 71.92
  }
}
```

## 🧪 Testes de Cenários Específicos

### Teste de Estorno Total
```bash
curl -X POST http://localhost:3000/payments/PAYMENT_ID/refund \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 89.90,
    "reason": "Cliente cancelou corrida"
  }'
```

### Teste de Estorno Parcial
```bash
curl -X POST http://localhost:3000/payments/PAYMENT_ID/refund \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 30.00,
    "reason": "Desconto por atraso"
  }'
```

### Simular Confirmação PIX (Teste)
```bash
curl -X POST http://localhost:3000/payments/PAYMENT_ID/simulate-confirmation \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

### Captura Manual (se necessário)
```bash
curl -X POST http://localhost:3000/payments/PAYMENT_ID/capture \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

## 📊 Verificar Status dos Pagamentos

### Detalhes de um Pagamento
```bash
curl -X GET http://localhost:3000/payments/PAYMENT_ID \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

### Pagamentos de uma Corrida
```bash
curl -X GET http://localhost:3000/payments/ride/RIDE_ID \
  -H "Authorization: Bearer $CLIENT_TOKEN"
```

## 🔍 Logs Esperados no Console

Quando você completar uma corrida, verá logs assim:
```
🎯 Corrida clxxxx completada! Auto-capturando pagamento pay_xxxxx
🔓 Liberando escrow no gateway: escrow_xxxxx
🚛 Iniciando repasse automático: payout_xxxxx - Motorista: João Motorista - Valor: R$ 71.92
💸 Processando repasse no gateway: payout_xxxxx - Destino: joao@driver.com
✅ Repasse processado com sucesso: payout_xxxxx - R$ 71.92 transferido para João Motorista
💰 Pagamento capturado: pay_xxxxx - Valor: R$ 89.90 - Motorista receberá: R$ 71.92
```

## 🎯 Resultados Esperados

### ✅ Fluxo de Sucesso
1. **Pagamento autorizado** → Escrow criado
2. **Corrida executada** → Status atualizado
3. **Auto-captura** → Pagamento liberado do escrow
4. **Repasse automático** → 71.92 para motorista, 17.98 para plataforma
5. **Logs detalhados** → Auditoria completa

### 📊 Split de Valores (R$ 89.90)
- **Motorista**: R$ 71.92 (80%)
- **Plataforma**: R$ 17.98 (20%)

---

## 🎉 Sistema Funcionando!

O backend agora possui:
- ✅ **Escrow automático** após autorização
- ✅ **Auto-captura** quando corrida completada  
- ✅ **Repasse automático** para motorista
- ✅ **Controle de estornos** parciais/totais
- ✅ **Logs detalhados** para auditoria
- ✅ **APIs completas** para frontend

🚀 **Pronto para integração com app mobile!**
