# 🔐 Integração da Tela de Login - Sistema Multi-Tenant

## 📋 Fluxo de Autenticação

### 1. Estrutura do Login Frontend

```html
<!-- login.html -->
<form id="loginForm">
  <div class="form-group">
    <label for="email">Email:</label>
    <input type="email" id="email" name="email" required>
  </div>
  
  <div class="form-group">
    <label for="password">Senha:</label>
    <input type="password" id="password" name="password" required>
  </div>
  
  <button type="submit">Entrar</button>
  <div id="loginError" class="error-message"></div>
</form>
```

### 2. JavaScript para Login

```javascript
// login.js
const API_BASE_URL = 'http://localhost:3000';

class AuthService {
  constructor() {
    this.token = localStorage.getItem('token');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
  }

  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        throw new Error('Credenciais inválidas');
      }

      const data = await response.json();
      
      // Salvar token e dados do usuário
      this.token = data.access_token;
      this.user = data.user;
      
      localStorage.setItem('token', this.token);
      localStorage.setItem('user', JSON.stringify(this.user));
      
      return data;
    } catch (error) {
      throw new Error(error.message || 'Erro ao fazer login');
    }
  }

  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login.html';
  }

  isAuthenticated() {
    return !!this.token;
  }

  getUser() {
    return this.user;
  }

  getToken() {
    return this.token;
  }

  getUserRole() {
    return this.user?.userRole;
  }

  getEmpresaId() {
    return this.user?.empresaId;
  }

  // Verificar se é SuperAdmin
  isSuperAdmin() {
    return this.getUserRole() === 'SUPER_ADMIN';
  }

  // Verificar se é Admin de Empresa
  isAdminEmpresa() {
    return this.getUserRole() === 'ADMIN_EMPRESA';
  }

  // Verificar se é Usuário Comum
  isUsuarioComum() {
    return this.getUserRole() === 'USUARIO_COMUM';
  }
}

// Instância global do serviço de autenticação
const authService = new AuthService();

// Manipulador do formulário de login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const errorDiv = document.getElementById('loginError');
  
  try {
    // Limpar erros anteriores
    errorDiv.textContent = '';
    
    // Fazer login
    const loginData = await authService.login(email, password);
    
    console.log('Login realizado:', loginData);
    
    // Redirecionar baseado no papel do usuário
    redirectBasedOnRole(loginData.user.userRole);
    
  } catch (error) {
    // Mostrar erro
    errorDiv.textContent = error.message;
    console.error('Erro no login:', error);
  }
});

function redirectBasedOnRole(userRole) {
  switch (userRole) {
    case 'SUPER_ADMIN':
      window.location.href = '/dashboard-super-admin.html';
      break;
    case 'ADMIN_EMPRESA':
      window.location.href = '/dashboard-admin-empresa.html';
      break;
    case 'USUARIO_COMUM':
      window.location.href = '/dashboard-usuario.html';
      break;
    default:
      window.location.href = '/dashboard.html';
  }
}
```

### 3. Serviço de API para Requisições Autenticadas

```javascript
// api.service.js
class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:3000';
  }

  // Fazer requisições autenticadas
  async request(endpoint, options = {}) {
    const token = authService.getToken();
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (response.status === 401) {
      // Token expirado, fazer logout
      authService.logout();
      return;
    }
    
    if (!response.ok) {
      throw new Error(`Erro ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  }

  // Métodos específicos para endpoints multi-tenant
  async getUsers() {
    return this.request('/auth-admin/users');
  }

  async getEmpresas() {
    return this.request('/empresas-mt');
  }

  async createUser(userData) {
    return this.request('/auth-admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUserRole(userId, newRole) {
    return this.request(`/auth-admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ userRole: newRole }),
    });
  }

  async deleteUser(userId) {
    return this.request(`/auth-admin/users/${userId}`, {
      method: 'DELETE',
    });
  }
}

const apiService = new ApiService();
```

### 4. Middleware de Autenticação para Páginas

```javascript
// auth.middleware.js
function requireAuth() {
  if (!authService.isAuthenticated()) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
}

function requireRole(requiredRole) {
  if (!requireAuth()) return false;
  
  const userRole = authService.getUserRole();
  if (userRole !== requiredRole && userRole !== 'SUPER_ADMIN') {
    alert('Acesso negado! Você não tem permissão para acessar esta página.');
    window.location.href = '/dashboard.html';
    return false;
  }
  return true;
}

// Usar no início de cada página protegida
// requireAuth(); // Para páginas que precisam apenas de autenticação
// requireRole('ADMIN_EMPRESA'); // Para páginas específicas de admin
```

### 5. Dashboard Baseado em Papel

```javascript
// dashboard.js
document.addEventListener('DOMContentLoaded', async () => {
  // Verificar autenticação
  if (!requireAuth()) return;
  
  const user = authService.getUser();
  const userRole = authService.getUserRole();
  
  // Mostrar informações do usuário
  document.getElementById('userName').textContent = user.email;
  document.getElementById('userRole').textContent = userRole;
  
  // Configurar interface baseada no papel
  setupUIBasedOnRole(userRole);
  
  // Carregar dados iniciais
  await loadDashboardData();
});

function setupUIBasedOnRole(userRole) {
  const superAdminElements = document.querySelectorAll('.super-admin-only');
  const adminEmpresaElements = document.querySelectorAll('.admin-empresa-only');
  
  if (userRole === 'SUPER_ADMIN') {
    // Mostrar todas as funcionalidades
    superAdminElements.forEach(el => el.style.display = 'block');
    adminEmpresaElements.forEach(el => el.style.display = 'block');
  } else if (userRole === 'ADMIN_EMPRESA') {
    // Mostrar apenas funcionalidades de admin da empresa
    superAdminElements.forEach(el => el.style.display = 'none');
    adminEmpresaElements.forEach(el => el.style.display = 'block');
  } else {
    // Usuário comum - esconder funcionalidades administrativas
    superAdminElements.forEach(el => el.style.display = 'none');
    adminEmpresaElements.forEach(el => el.style.display = 'none');
  }
}

async function loadDashboardData() {
  try {
    const userRole = authService.getUserRole();
    
    if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN_EMPRESA') {
      // Carregar usuários (filtrados automaticamente pelo backend)
      const users = await apiService.getUsers();
      displayUsers(users);
      
      // Carregar empresas (filtradas automaticamente pelo backend)
      const empresas = await apiService.getEmpresas();
      displayEmpresas(empresas);
    }
  } catch (error) {
    console.error('Erro ao carregar dados:', error);
    alert('Erro ao carregar dados do dashboard');
  }
}

function displayUsers(users) {
  const usersList = document.getElementById('usersList');
  usersList.innerHTML = users.map(user => `
    <div class="user-card">
      <h4>${user.email}</h4>
      <p>Papel: ${user.userRole}</p>
      <p>Empresa: ${user.empresa?.nome || 'N/A'}</p>
      <button onclick="editUser(${user.id})">Editar</button>
      <button onclick="deleteUser(${user.id})">Excluir</button>
    </div>
  `).join('');
}

function displayEmpresas(empresas) {
  const empresasList = document.getElementById('empresasList');
  empresasList.innerHTML = empresas.map(empresa => `
    <div class="empresa-card">
      <h4>${empresa.nome}</h4>
      <p>CNPJ: ${empresa.cnpj}</p>
      <p>Status: ${empresa.ativo ? 'Ativo' : 'Inativo'}</p>
      <button onclick="editEmpresa(${empresa.id})">Editar</button>
    </div>
  `).join('');
}
```

### 6. Exemplo de HTML Dashboard

```html
<!-- dashboard.html -->
<!DOCTYPE html>
<html>
<head>
  <title>Dashboard - Sistema Multi-Tenant</title>
</head>
<body>
  <header>
    <h1>Dashboard</h1>
    <div class="user-info">
      <span>Usuário: <span id="userName"></span></span>
      <span>Papel: <span id="userRole"></span></span>
      <button onclick="authService.logout()">Sair</button>
    </div>
  </header>

  <main>
    <!-- Seção visível apenas para SuperAdmin -->
    <section class="super-admin-only">
      <h2>Painel Super Administrador</h2>
      <p>Acesso total a todas as empresas e usuários</p>
    </section>

    <!-- Seção visível para Admin de Empresa e SuperAdmin -->
    <section class="admin-empresa-only">
      <h2>Gestão de Usuários</h2>
      <div id="usersList"></div>
      
      <h2>Gestão de Empresas</h2>
      <div id="empresasList"></div>
    </section>
  </main>

  <script src="auth.service.js"></script>
  <script src="api.service.js"></script>
  <script src="auth.middleware.js"></script>
  <script src="dashboard.js"></script>
</body>
</html>
```

### 7. Usuários de Teste

```javascript
// Para testes, use estes usuários:
const testUsers = [
  {
    email: 'superadmin@guincho.com',
    password: 'Super123!',
    role: 'SUPER_ADMIN',
    description: 'Acesso total - vê todas as empresas'
  },
  {
    email: 'admin1@guincho.com',
    password: 'Admin123!',
    role: 'ADMIN_EMPRESA',
    description: 'Admin da Empresa 1 - vê apenas empresa 1'
  },
  {
    email: 'admin2@guincho.com',
    password: 'Admin123!',
    role: 'ADMIN_EMPRESA',
    description: 'Admin da Empresa 2 - vê apenas empresa 2'
  }
];
```

## 🎯 Resultado Esperado

1. **Login diferenciado** → Redireciona para dashboard específico do papel
2. **Interface adaptativa** → Mostra/esconde elementos baseado no papel
3. **Dados filtrados** → Backend automaticamente filtra por empresa
4. **Segurança robusta** → Token JWT com validação de permissões

**✅ Com essa implementação, você terá um sistema de login completo e funcional integrado ao sistema multi-tenant!**
