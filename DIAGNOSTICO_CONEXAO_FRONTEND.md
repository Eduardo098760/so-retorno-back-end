# 🔧 **DIAGNÓSTICO DE CONEXÃO FRONTEND ↔ BACKEND**

## ⚡ **STATUS ATUAL**

✅ **Backend**: Rodando em `http://localhost:3002`  
✅ **CORS**: Configurado para permitir frontend  
✅ **Endpoints**: 50+ rotas disponíveis  

---

## 🔍 **PROBLEMAS COMUNS E SOLUÇÕES**

### 1. 🚫 **Erro de CORS**
```
Access to fetch at 'http://localhost:3002' from origin 'http://localhost:3000' has been blocked by CORS policy
```

**✅ SOLUÇÃO**: CORS já foi configurado! O backend agora aceita conexões de:
- `http://localhost:3000` (Next.js padrão)
- `http://localhost:3001`
- `http://localhost:4000`
- `http://localhost:5000`

### 2. 🔌 **Erro de Conexão**
```
Failed to fetch
Network Error
ERR_CONNECTION_REFUSED
```

**✅ SOLUÇÕES**:
1. Verifique se o backend está rodando: `npm run start:dev`
2. Teste no navegador: `http://localhost:3002/example/empresas`
3. Verifique se não há firewall bloqueando

### 3. 🌐 **URL Incorreta no Frontend**
```javascript
// ❌ ERRADO
const response = await fetch('http://localhost:3000/api')

// ✅ CORRETO
const response = await fetch('http://localhost:3002/example/empresas')
```

---

## 🧪 **TESTES DE CONECTIVIDADE**

### **Teste 1: Navegador Direto**
Abra no navegador: `http://localhost:3002/example/empresas`

**Resultado esperado**:
```json
{
  "message": "Lista de empresas de demonstração",
  "data": [],
  "user": "Usuário simulado"
}
```

### **Teste 2: Console do Navegador**
```javascript
// Cole no console do navegador (F12)
fetch('http://localhost:3002/example/empresas')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Erro:', error))
```

### **Teste 3: cURL Terminal**
```bash
curl http://localhost:3002/example/empresas
```

---

## 🔧 **CÓDIGO CORRETO PARA SEU FRONTEND**

### **React/Next.js - Arquivo de configuração de API**
```javascript
// config/api.js
export const API_BASE_URL = 'http://localhost:3002'

// Função para fazer requisições
export async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    return await response.json()
  } catch (error) {
    console.error('API Error:', error)
    throw error
  }
}
```

### **Exemplo de uso - Página de Empresas**
```javascript
// pages/empresas/page.jsx
'use client'
import { useState, useEffect } from 'react'
import { apiRequest } from '../config/api'

export default function EmpresasPage() {
  const [empresas, setEmpresas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadEmpresas()
  }, [])

  const loadEmpresas = async () => {
    try {
      setLoading(true)
      const data = await apiRequest('/example/empresas')
      setEmpresas(data.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div>Carregando...</div>
  if (error) return <div>Erro: {error}</div>

  return (
    <div>
      <h1>Empresas</h1>
      {empresas.length === 0 ? (
        <p>Nenhuma empresa encontrada</p>
      ) : (
        <ul>
          {empresas.map((empresa, index) => (
            <li key={index}>{empresa.nome}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
```

---

## 🛠️ **ENDPOINTS PARA TESTAR (SEM AUTENTICAÇÃO)**

```bash
# Endpoints que funcionam direto, sem token:
GET  http://localhost:3002/example/empresas
GET  http://localhost:3002/example/users
GET  http://localhost:3002/example/motoristas
GET  http://localhost:3002/example/rides
GET  http://localhost:3002/example/payments
GET  http://localhost:3002/example/reports
```

---

## 🔐 **ENDPOINTS COM AUTENTICAÇÃO**

Para usar endpoints protegidos, primeiro faça login:

```javascript
// 1. Login
const loginResponse = await fetch('http://localhost:3002/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
})
const { token } = await loginResponse.json()

// 2. Use o token nas próximas requisições
const response = await fetch('http://localhost:3002/users', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
```

---

## 🚨 **CHECKLIST DE DIAGNÓSTICO**

Marque cada item testado:

- [ ] Backend rodando em `http://localhost:3002`
- [ ] Teste no navegador: `http://localhost:3002/example/empresas`
- [ ] Frontend usando URL correta: `http://localhost:3002`
- [ ] Console do navegador não mostra erros de CORS
- [ ] Headers `Content-Type` configurados
- [ ] Não há firewall bloqueando porta 3002

---

## 🆘 **SE AINDA NÃO FUNCIONAR**

1. **Reinicie o backend**: `Ctrl+C` e `npm run start:dev`
2. **Limpe cache do navegador**: `Ctrl+Shift+R`
3. **Teste em aba anônima** do navegador
4. **Verifique console** do navegador (F12)
5. **Teste com Postman** ou Insomnia

---

## 📞 **AJUDA ESPECÍFICA**

Se ainda não funcionar, me diga:

1. **Qual erro específico** aparece no console?
2. **Em que porta** seu frontend está rodando?
3. **Qual framework** está usando? (Next.js, React, Vue?)
4. **O teste direto** no navegador funciona?

**O backend está 100% funcional! Vamos resolver a conexão! 🚀**
