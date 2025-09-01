# 🚨 Solução para Erro Next.js - App Router vs Pages Router

## Problema
```
Runtime Error
App Router and Pages Router both match path: /
Next.js does not support having both App Router and Pages Router routes matching the same path.
```

## 🔧 Soluções

### ✅ **Opção 1: Usar App Router (Recomendado)**

Remova o arquivo `pages/index.js` e mantenha apenas:

```
app/
├── layout.js
├── page.js          # Esta é sua página inicial
├── login/
│   └── page.js
├── dashboard/
│   └── page.js
└── ...
```

#### Estrutura do App Router:

```javascript
// app/layout.js
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <div id="root">
          {children}
        </div>
      </body>
    </html>
  )
}
```

```javascript
// app/page.js (página inicial)
'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Verificar se usuário está logado
    const token = localStorage.getItem('token')
    if (token) {
      router.push('/dashboard')
    } else {
      router.push('/login')
    }
  }, [router])

  return <div>Redirecionando...</div>
}
```

```javascript
// app/login/page.js
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e) => {
    e.preventDefault()
    
    try {
      const response = await fetch('http://localhost:3000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        throw new Error('Credenciais inválidas')
      }

      const data = await response.json()
      
      // Salvar no localStorage
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.user))
      
      // Redirecionar baseado no papel
      const userRole = data.user.userRole
      switch (userRole) {
        case 'SUPER_ADMIN':
          router.push('/dashboard/super-admin')
          break
        case 'ADMIN_EMPRESA':
          router.push('/dashboard/admin-empresa')
          break
        case 'USUARIO_COMUM':
          router.push('/dashboard/usuario')
          break
        default:
          router.push('/dashboard')
      }
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-form">
        <h1>Login - Sistema Multi-Tenant</h1>
        
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Senha:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        <button type="submit">Entrar</button>
        
        {error && <div className="error-message">{error}</div>}
        
        <div className="test-users">
          <h3>Usuários de Teste:</h3>
          <p>SuperAdmin: superadmin@guincho.com / Super123!</p>
          <p>Admin Empresa 1: admin1@guincho.com / Admin123!</p>
          <p>Admin Empresa 2: admin2@guincho.com / Admin123!</p>
        </div>
      </form>
    </div>
  )
}
```

### ✅ **Opção 2: Usar Pages Router**

Remova a pasta `app/` e mantenha apenas:

```
pages/
├── _app.js
├── index.js         # Página inicial
├── login.js
├── dashboard/
│   └── index.js
└── ...
```

```javascript
// pages/index.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      router.push('/dashboard')
    } else {
      router.push('/login')
    }
  }, [router])

  return <div>Redirecionando...</div>
}
```

```javascript
// pages/login.js
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function LoginPage() {
  // Mesmo código do login acima, mas usando 'next/router' ao invés de 'next/navigation'
}
```

## 🎯 **Solução Rápida:**

### 1. **Verificar estrutura atual:**
```bash
# Verifique se você tem:
ls -la pages/     # Se existir, você está usando Pages Router
ls -la app/       # Se existir, você está usando App Router
```

### 2. **Escolher uma abordagem:**
```bash
# Para usar App Router (recomendado):
rm -rf pages/

# OU para usar Pages Router:
rm -rf app/
```

### 3. **Limpar cache do Next.js:**
```bash
rm -rf .next
npm run dev
```

## 📋 **Estrutura Recomendada (App Router):**

```
app/
├── globals.css
├── layout.js
├── page.js                    # Página inicial (redireciona)
├── login/
│   └── page.js               # Tela de login
├── dashboard/
│   ├── page.js               # Dashboard comum
│   ├── super-admin/
│   │   └── page.js           # Dashboard SuperAdmin
│   ├── admin-empresa/
│   │   └── page.js           # Dashboard Admin Empresa
│   └── usuario/
│       └── page.js           # Dashboard Usuário Comum
└── components/
    ├── AuthService.js        # Serviço de autenticação
    ├── ApiService.js         # Serviço de API
    └── ProtectedRoute.js     # Componente de proteção
```

## 🔐 **Componente de Proteção de Rota:**

```javascript
// components/ProtectedRoute.js
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ProtectedRoute({ children, requiredRole = null }) {
  const [isAuthorized, setIsAuthorized] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    if (!token || !user) {
      router.push('/login')
      return
    }

    if (requiredRole && user.userRole !== requiredRole && user.userRole !== 'SUPER_ADMIN') {
      router.push('/dashboard')
      return
    }

    setIsAuthorized(true)
  }, [router, requiredRole])

  if (!isAuthorized) {
    return <div>Verificando permissões...</div>
  }

  return children
}
```

### **Usar proteção:**
```javascript
// app/dashboard/admin-empresa/page.js
import ProtectedRoute from '../../components/ProtectedRoute'

export default function AdminEmpresaDashboard() {
  return (
    <ProtectedRoute requiredRole="ADMIN_EMPRESA">
      <div>
        <h1>Dashboard Admin Empresa</h1>
        {/* Conteúdo específico para admin de empresa */}
      </div>
    </ProtectedRoute>
  )
}
```

**🎯 Resultado:** Erro resolvido e sistema multi-tenant funcionando perfeitamente no Next.js!
