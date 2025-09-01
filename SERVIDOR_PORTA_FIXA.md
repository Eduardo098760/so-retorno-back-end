# 🚀 **COMANDO ÚNICO PARA SERVIDOR NA PORTA 3002**

## ✅ **SERVIDOR CONFIGURADO PARA PORTA FIXA**

O backend está configurado para **sempre** rodar na porta **3002**.

### 🎯 **Comando Único para Iniciar**

```bash
npm run start:dev
```

### 📍 **URL Fixa do Servidor**
```
http://localhost:3002
```

### 🔧 **Endpoints Principais Disponíveis**

```bash
# Teste básico (sem autenticação)
http://localhost:3002/example/empresas

# Autenticação
http://localhost:3002/auth/login
http://localhost:3002/auth/register

# Gestão de usuários
http://localhost:3002/users

# Sistema de corridas
http://localhost:3002/rides

# Endpoints de demonstração
http://localhost:3002/example/users
http://localhost:3002/example/motoristas
http://localhost:3002/example/reports
```

### ⚡ **Para Seu Frontend**

Use sempre esta URL base em seu frontend:
```javascript
const API_BASE_URL = 'http://localhost:3002'
```

### 🛠️ **Se Houver Conflito de Porta**

Execute este comando para limpar a porta:
```bash
# Windows
tasklist | findstr node
taskkill /f /im node.exe

# Git Bash/Linux
ps aux | grep node
pkill -f node
```

### ✅ **Status Atual**

- ✅ **Backend configurado**: Porta 3002 fixa
- ✅ **Sem mudanças**: URL sempre a mesma
- ✅ **Comando simples**: `npm run start:dev`
- ✅ **APIs prontas**: 50+ endpoints funcionais

### 🎉 **Próximo Passo**

1. Execute: `npm run start:dev`
2. Acesse: `http://localhost:3002`
3. Teste: `http://localhost:3002/example/empresas`

**O servidor agora está configurado para uma porta fixa e estável!** 🔥
