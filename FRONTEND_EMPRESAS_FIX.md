# 🚨 **SOLUÇÃO: Erro React Component em /empresas/page**

## 🔍 **Problema Identificado**

```
⨯ [Error: The default export is not a React Component in "/empresas/page"]
GET /empresas 500 in 9991ms
```

**Causa**: O arquivo de página `/empresas/page.tsx` (ou `.js`) não está exportando um componente React válido.

---

## 🛠️ **SOLUÇÕES RÁPIDAS**

### 🔧 **Solução 1: Corrigir o Componente React**

**Localização do arquivo**: `pages/empresas/page.tsx` ou `app/empresas/page.tsx`

**Estrutura correta que deve ter**:

```tsx
// app/empresas/page.tsx (App Router)
'use client'

import React, { useState, useEffect } from 'react'

interface Empresa {
  id: string
  nome: string
  cnpj: string
  email: string
  telefone: string
  endereco: string
  createdAt: string
}

export default function EmpresasPage() {
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchEmpresas()
  }, [])

  const fetchEmpresas = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token') // ou sessionStorage
      
      const response = await fetch('http://localhost:3002/example/empresas', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Erro: ${response.status}`)
      }

      const data = await response.json()
      setEmpresas(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      console.error('Erro ao buscar empresas:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <h3 className="text-red-800 font-medium">Erro ao carregar empresas</h3>
        <p className="text-red-600 text-sm mt-1">{error}</p>
        <button 
          onClick={fetchEmpresas}
          className="mt-3 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Gestão de Empresas
        </h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Nova Empresa
        </button>
      </div>

      {empresas.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Nenhuma empresa encontrada</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {empresas.map((empresa) => (
            <div 
              key={empresa.id} 
              className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {empresa.nome}
              </h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>CNPJ:</strong> {empresa.cnpj}</p>
                <p><strong>Email:</strong> {empresa.email}</p>
                <p><strong>Telefone:</strong> {empresa.telefone}</p>
                <p><strong>Endereço:</strong> {empresa.endereco}</p>
              </div>
              <div className="mt-4 flex space-x-2">
                <button className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600">
                  Editar
                </button>
                <button className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### 🔧 **Solução 2: Para Pages Router (se estiver usando)**

```tsx
// pages/empresas/index.tsx
import React, { useState, useEffect } from 'react'
import type { NextPage } from 'next'

// ... mesmo código do componente acima

const EmpresasPage: NextPage = () => {
  // ... mesmo conteúdo
}

export default EmpresasPage
```

---

### 🔧 **Solução 3: Verificar Problemas Comuns**

#### ❌ **Exports Incorretos (NÃO faça isso)**:
```tsx
// ❌ ERRADO - Export sem componente
export default {}

// ❌ ERRADO - Export de variável
const data = []
export default data

// ❌ ERRADO - Export de função não-React
export default function getData() {
  return []
}

// ❌ ERRADO - Export sem default
export function EmpresasPage() {
  return <div>Empresas</div>
}
```

#### ✅ **Exports Corretos**:
```tsx
// ✅ CERTO - Componente React funcional
export default function EmpresasPage() {
  return <div>Empresas</div>
}

// ✅ CERTO - Componente React com tipo
const EmpresasPage: React.FC = () => {
  return <div>Empresas</div>
}
export default EmpresasPage

// ✅ CERTO - Componente React com NextPage
const EmpresasPage: NextPage = () => {
  return <div>Empresas</div>
}
export default EmpresasPage
```

---

## 🔍 **Diagnóstico Rápido**

### **1. Verificar o arquivo atual**
Localize o arquivo em:
- `app/empresas/page.tsx` (App Router)
- `pages/empresas/index.tsx` (Pages Router)

### **2. Verificar se o export está correto**
```bash
# No terminal do frontend
cat app/empresas/page.tsx | tail -5
```

### **3. Verificar imports**
```tsx
// Certifique-se de ter estes imports
import React from 'react'
import { useState, useEffect } from 'react'
```

---

## 🔗 **Integração com Backend**

### **📡 APIs Disponíveis no Backend**

Seu backend em `http://localhost:3002` já tem estas rotas prontas:

```typescript
// ✅ DISPONÍVEL - Endpoints de Empresas
GET    /empresas              // Listar empresas (filtrado por permissão)
POST   /empresas              // Criar empresa
PUT    /empresas/:id          // Atualizar empresa  
DELETE /empresas/:id          // Deletar empresa
```

### **🔐 Autenticação Necessária**

```typescript
// Headers obrigatórios
const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

### **📋 Estrutura de Resposta**

```typescript
// GET /empresas
interface Empresa {
  id: string
  nome: string
  cnpj: string
  email: string
  telefone: string
  endereco: string
  createdAt: string
  updatedAt: string
}
```

---

## ⚡ **Solução Imediata**

### **Se você quiser uma solução rápida**:

1. **Substitua o conteúdo** do arquivo `app/empresas/page.tsx` com:

```tsx
'use client'
export default function EmpresasPage() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>Gestão de Empresas</h1>
      <p>Página em desenvolvimento...</p>
    </div>
  )
}
```

2. **Salve o arquivo** e recarregue a página

3. **O erro deve sumir** e você verá a página básica

---

## 🚀 **Próximos Passos**

1. ✅ **Corrigir o export** do componente
2. ✅ **Implementar** a integração com API
3. ✅ **Adicionar** autenticação JWT
4. ✅ **Testar** as funcionalidades
5. ✅ **Adicionar** formulários de criação/edição

---

## 📞 **Se Precisar de Ajuda**

- Mostre o conteúdo atual do arquivo `app/empresas/page.tsx`
- Confirme se está usando App Router ou Pages Router
- Verifique se o token JWT está sendo enviado corretamente

**Seu backend está 100% funcional** - o problema é apenas no frontend! 🎯
