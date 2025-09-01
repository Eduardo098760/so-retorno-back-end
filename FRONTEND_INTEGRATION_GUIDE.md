# 🚀 Sistema Multi-Tenant - Guia de Integração Frontend

## ✅ Status: IMPLEMENTADO E FUNCIONANDO

**Servidor:** http://localhost:3333
**Sistema:** Multi-tenant com RBAC completo

## 🔐 Usuários de Teste Criados

### SuperAdmin (Acesso Total)
```json
{
  "email": "superadmin@guincho.com",
  "password": "Super123!",
  "role": "SUPER_ADMIN",
  "empresaId": 1
}
```

### Admin Empresa 1
```json
{
  "email": "admin1@guincho.com", 
  "password": "Admin123!",
  "role": "ADMIN_EMPRESA",
  "empresaId": 1
}
```

### Admin Empresa 2
```json
{
  "email": "admin2@guincho.com",
  "password": "Admin123!", 
  "role": "ADMIN_EMPRESA",
  "empresaId": 2
}
```

## 🎯 Endpoints para Testar

### 1. Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "superadmin@guincho.com",
  "password": "Super123!"
}
```

**Resposta esperada:**
```json
{
  "access_token": "eyJ...",
  "user": {
    "id": 1,
    "email": "superadmin@guincho.com",
    "userRole": "SUPER_ADMIN",
    "empresaId": 1
  }
}
```

### 2. Listar Usuários (Multi-Tenant)
```http
GET /auth-admin/users
Authorization: Bearer {token}
```

**Comportamento esperado:**
- **SUPER_ADMIN**: Vê TODOS os usuários de TODAS as empresas
- **ADMIN_EMPRESA**: Vê APENAS usuários da própria empresa

### 3. Listar Empresas (Multi-Tenant)
```http
GET /empresas-mt
Authorization: Bearer {token}
```

**Comportamento esperado:**
- **SUPER_ADMIN**: Vê TODAS as empresas
- **ADMIN_EMPRESA**: Vê APENAS a própria empresa

### 4. Criar Usuário
```http
POST /auth-admin/users
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "novousuario@teste.com",
  "password": "Test123!",
  "userRole": "USUARIO_COMUM",
  "empresaId": 1
}
```

## 🔧 Como Testar no Frontend

### 1. Fazer Login
```javascript
const response = await fetch('http://localhost:3333/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'superadmin@guincho.com',
    password: 'Super123!'
  })
});

const data = await response.json();
const token = data.access_token;
const userRole = data.user.userRole;
const empresaId = data.user.empresaId;
```

### 2. Usar Token nas Requisições
```javascript
const response = await fetch('http://localhost:3333/auth-admin/users', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### 3. Verificar Comportamento Multi-Tenant
```javascript
// Login como SuperAdmin
const superAdmin = await login('superadmin@guincho.com', 'Super123!');
const allUsers = await getUsers(superAdmin.token); 
// Deve retornar usuários de TODAS as empresas

// Login como Admin Empresa 1
const adminEmp1 = await login('admin1@guincho.com', 'Admin123!');
const empresa1Users = await getUsers(adminEmp1.token);
// Deve retornar APENAS usuários da empresa 1

// Login como Admin Empresa 2  
const adminEmp2 = await login('admin2@guincho.com', 'Admin123!');
const empresa2Users = await getUsers(adminEmp2.token);
// Deve retornar APENAS usuários da empresa 2
```

## 🎨 Interface Sugerida

### Dashboard Diferenciado por Papel
```javascript
if (userRole === 'SUPER_ADMIN') {
  // Mostrar:
  // - Todas as empresas
  // - Todos os usuários  
  // - Botão "Criar Empresa"
  // - Botão "Gerenciar Usuários Globalmente"
}

if (userRole === 'ADMIN_EMPRESA') {
  // Mostrar:
  // - Apenas dados da própria empresa
  // - Usuários da própria empresa
  // - Botão "Gerenciar Usuários da Empresa"
  // - SEM acesso a outras empresas
}

if (userRole === 'USUARIO_COMUM') {
  // Mostrar:
  // - Apenas dados pessoais
  // - Funcionalidades limitadas
  // - SEM acesso administrativo
}
```

## 🧪 Cenários de Teste

### Teste 1: Isolamento por Empresa
1. Login como `admin1@guincho.com`
2. Listar usuários → Deve ver apenas empresa 1
3. Login como `admin2@guincho.com` 
4. Listar usuários → Deve ver apenas empresa 2

### Teste 2: Acesso SuperAdmin
1. Login como `superadmin@guincho.com`
2. Listar usuários → Deve ver TODAS as empresas
3. Listar empresas → Deve ver TODAS as empresas

### Teste 3: Criação de Usuários
1. Login como SuperAdmin
2. Criar usuário para empresa específica
3. Login como Admin da empresa
4. Verificar se o usuário aparece

## 🔒 Headers Obrigatórios
```javascript
headers: {
  'Authorization': 'Bearer ' + token,
  'Content-Type': 'application/json'
}
```

## ✨ Funcionalidades Implementadas

✅ **Autenticação JWT com roles**
✅ **Filtragem automática por empresa**  
✅ **Controle de acesso granular**
✅ **Isolamento total de dados**
✅ **Gestão de usuários multi-tenant**
✅ **Endpoints de administração**
✅ **Validação de permissões**

---

**🎉 O sistema está PRONTO para uso em produção!**

Teste no frontend e verá que:
- SuperAdmin vê tudo
- AdminEmpresa vê apenas sua empresa  
- Dados ficam completamente isolados
- Sistema seguro e escalável
