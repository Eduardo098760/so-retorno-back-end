# 🔄 **MUDANÇAS NO BACKEND - ADMIN DASHBOARD**

## 🎯 **RESUMO DAS ALTERAÇÕES**

O sistema foi **completamente transformado** de corridas on-demand para **marketplace de retornos planejados**. Aqui estão as mudanças que o frontend admin precisa implementar:

---

## 🚀 **NOVAS APIs DISPONÍVEIS**

### 📋 **Gestão de Retornos Planejados**
```typescript
// CRUD Básico
POST   /retornos                     - Criar retorno planejado
GET    /retornos                     - Listar retornos (filtrado por empresa)
GET    /retornos/:id                 - Detalhes específicos
PATCH  /retornos/:id                 - Atualizar retorno
DELETE /retornos/:id                 - Remover retorno

// Sistema de Reservas
POST   /retornos/reservas            - Criar reserva
GET    /retornos/reservas            - Listar reservas
PATCH  /retornos/reservas/:id/status - Confirmar/cancelar reserva

// Utilidades
POST   /retornos/calcular-preco      - Calcular preço (público)
GET    /retornos/estatisticas        - Estatísticas da empresa
POST   /retornos/:id/publicar-whatsapp - Publicar no WhatsApp
```

---

## 🏗️ **NOVOS MODELOS DE DADOS**

### 📊 **RetornoPlanejado**
```typescript
interface RetornoPlanejado {
  id: number
  empresaId: number                    // Multi-tenant
  categoriaId: number                  // Tipo de guincho
  origem: string                       // Endereço origem
  destino: string                      // Endereço destino
  origemLatLng?: string               // Coordenadas origem
  destinoLatLng?: string              // Coordenadas destino
  distanciaKm: number                 // Distância calculada
  dataHoraSaida: Date                 // Data/hora planejada
  vagasDisponiveis: number            // Quantas vagas disponíveis
  valorKm: number                     // Preço por KM
  valorEstimado: number               // Preço total calculado
  status: 'ativo' | 'cancelado' | 'completo'
  publicadoWhatsApp: boolean          // Se foi publicado
  observacoes?: string                // Observações adicionais
  createdAt: Date
  updatedAt: Date
  
  // Relacionamentos
  empresa: Empresa
  categoria: CategoriaGuincho
  reservas: ReservaRetorno[]
}
```

### 📋 **ReservaRetorno**
```typescript
interface ReservaRetorno {
  id: number
  retornoId: number                   // FK para RetornoPlanejado
  empresaSolicitanteId: number        // Empresa que fez a reserva
  vagasSolicitadas: number            // Quantas vagas quer
  valorTotalReserva: number           // Valor total da reserva
  status: 'pendente' | 'confirmada' | 'cancelada'
  observacoes?: string
  createdAt: Date
  updatedAt: Date
  
  // Relacionamentos
  retorno: RetornoPlanejado
  empresaSolicitante: Empresa
}
```

### 🚛 **CategoriaGuincho**
```typescript
interface CategoriaGuincho {
  id: number
  nome: string                        // Ex: "Plataforma", "Munck", "Leve"
  descricao?: string
  capacidadeMaxima?: number           // Peso máximo
  ativa: boolean
  createdAt: Date
  updatedAt: Date
}
```

---

## 🔐 **NOVAS PERMISSÕES**

### 📝 **Permissões de Retornos**
```typescript
// Adicionar no sistema de permissões:
CREATE_RETORNO = 'CREATE_RETORNO'
READ_RETORNO = 'READ_RETORNO'
UPDATE_RETORNO = 'UPDATE_RETORNO'
DELETE_RETORNO = 'DELETE_RETORNO'
PUBLISH_RETORNO_WHATSAPP = 'PUBLISH_RETORNO_WHATSAPP'

// Permissões de Reservas
CREATE_RESERVA = 'CREATE_RESERVA'
READ_RESERVA = 'READ_RESERVA'
UPDATE_RESERVA = 'UPDATE_RESERVA'
DELETE_RESERVA = 'DELETE_RESERVA'
CONFIRM_RESERVA = 'CONFIRM_RESERVA'
CANCEL_RESERVA = 'CANCEL_RESERVA'
```

### 👥 **Nova Role: OPERADOR**
```typescript
// Adicionar nova role entre ADMIN_EMPRESA e USUARIO_COMUM
enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN_EMPRESA = 'ADMIN_EMPRESA',
  OPERADOR = 'OPERADOR',           // ← NOVA ROLE
  USUARIO_COMUM = 'USUARIO_COMUM'
}
```

---

## 📊 **NOVOS COMPONENTES PARA ADMIN DASHBOARD**

### 1. 📋 **Página de Retornos** (`/admin/retornos`)
```typescript
// Funcionalidades necessárias:
- Lista de retornos planejados da empresa
- Filtros: status, categoria, data, origem/destino
- Botões: Criar, Editar, Deletar, Publicar WhatsApp
- Indicadores: vagas disponíveis/ocupadas
- Status visual: ativo/cancelado/completo
```

### 2. 🎯 **Formulário de Retorno** (`/admin/retornos/novo`)
```typescript
interface CreateRetornoForm {
  categoriaId: number               // Dropdown de categorias
  origem: string                    // Campo de endereço com autocomplete
  destino: string                   // Campo de endereço com autocomplete
  distanciaKm: number              // Calculado automaticamente
  dataHoraSaida: Date              // DateTimePicker
  vagasDisponiveis: number         // Number input
  valorKm?: number                 // Input de valor (opcional)
  observacoes?: string             // Textarea
  publicarWhatsApp?: boolean       // Checkbox
}
```

### 3. 📋 **Página de Reservas** (`/admin/reservas`)
```typescript
// Funcionalidades necessárias:
- Lista de reservas recebidas
- Filtros: status, empresa solicitante, data
- Ações: Confirmar, Cancelar reserva
- Detalhes: valor, vagas, empresa
- Status visual com badges
```

### 4. 📊 **Dashboard de Estatísticas**
```typescript
// Novas métricas para incluir:
interface RetornosStats {
  totalRetornos: number            // Total de retornos criados
  retornosAtivos: number          // Retornos ativos
  totalReservas: number           // Total de reservas recebidas
  reservasConfirmadas: number     // Reservas confirmadas
  taxaOcupacao: string           // Percentual de ocupação
}

// Endpoint: GET /retornos/estatisticas
```

### 5. 📱 **Integração WhatsApp**
```typescript
// Botão para publicar retorno no WhatsApp
const publishToWhatsApp = async (retornoId: number) => {
  const response = await fetch(`/retornos/${retornoId}/publicar-whatsapp`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
  
  const result = await response.json()
  // result.success indica se foi publicado com sucesso
}
```

---

## 🎨 **MUDANÇAS NA UI**

### 📊 **Dashboard Principal**
```typescript
// Substituir métricas de corridas por:
- Cards de retornos (ativos, publicados, com reservas)
- Gráfico de reservas por período
- Lista de próximos retornos
- Mapa com origens/destinos
- Taxa de ocupação das vagas
```

### 🔧 **Menu Lateral**
```typescript
// Adicionar novas seções:a
{
  title: "Marketplace",
  items: [
    { label: "Retornos", path: "/admin/retornos", icon: "truck" },
    { label: "Reservas", path: "/admin/reservas", icon: "calendar" },
    { label: "Categorias", path: "/admin/categorias", icon: "tags" },
    { label: "WhatsApp", path: "/admin/whatsapp", icon: "message" }
  ]
}
```

### 🎯 **Filtros e Buscas**
```typescript
// Novos filtros para implementar:
- Status do retorno (ativo/cancelado/completo)
- Categoria de guincho
- Período de saída
- Origem/destino (busca por texto)
- Vagas disponíveis (range)
- Publicado no WhatsApp (sim/não)
```

---

## 📱 **ENDPOINTS PARA INTEGRAÇÃO**

### 🔍 **Buscar Retornos**
```typescript
// GET /retornos?page=1&limit=10&status=ativo&categoria=1
const fetchRetornos = async (filters = {}) => {
  const params = new URLSearchParams(filters)
  const response = await fetch(`/retornos?${params}`)
  return response.json()
}
```

### ➕ **Criar Retorno**
```typescript
// POST /retornos
const createRetorno = async (data: CreateRetornoDto) => {
  const response = await fetch('/retornos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return response.json()
}
```

### 📊 **Buscar Estatísticas**
```typescript
// GET /retornos/estatisticas
const fetchStats = async () => {
  const response = await fetch('/retornos/estatisticas')
  return response.json()
}
```

### 💰 **Calcular Preço**
```typescript
// POST /retornos/calcular-preco (endpoint público)
const calcularPreco = async (categoriaId: number, distanciaKm: number) => {
  const response = await fetch('/retornos/calcular-preco', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ categoriaId, distanciaKm })
  })
  return response.json()
}
```

---

## 🚨 **MUDANÇAS CRÍTICAS**

### ❌ **Remover/Adaptar**
```typescript
// Estes endpoints foram substituídos pelo novo sistema:
- Sistema de corridas on-demand (manter apenas para histórico)
- Matching automático motorista-cliente
- Pricing dinâmico complexo (agora é só distanciaKm * valorKm)
```

### ✅ **Manter Funcionando**
```typescript
// Estes sistemas continuam ativos:
- Autenticação JWT
- Sistema multi-tenant
- Sistema de permissões (expandido)
- Admin dashboard base
- Gestão de usuários
- Gestão de empresas
```

---

## 🎯 **PRIORIDADES DE IMPLEMENTAÇÃO**

### 🥇 **FASE 1 - ESSENCIAL**
1. **Dashboard de Retornos** - Lista e criação
2. **Formulário de Criação** - Com cálculo automático
3. **Lista de Reservas** - Visualização e gestão
4. **Estatísticas Básicas** - Cards no dashboard

### 🥈 **FASE 2 - IMPORTANTE**
1. **Filtros Avançados** - Busca e ordenação
2. **Integração WhatsApp** - Botão de publicação
3. **Gestão de Categorias** - CRUD de tipos de guincho
4. **Mapa Interativo** - Visualização de rotas

### 🥉 **FASE 3 - COMPLEMENTAR**
1. **Relatórios Avançados** - Gráficos e exports
2. **Notificações** - Alerts de novas reservas
3. **Mobile Responsivo** - Adaptação para celular
4. **API Real WhatsApp** - Integração completa

---

## 🔧 **EXEMPLO DE IMPLEMENTAÇÃO**

### 📋 **Componente Lista de Retornos**
```typescript
import { useState, useEffect } from 'react'

const RetornosList = () => {
  const [retornos, setRetornos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRetornos().then(data => {
      setRetornos(data)
      setLoading(false)
    })
  }, [])

  const handlePublishWhatsApp = async (id: number) => {
    const result = await publishToWhatsApp(id)
    if (result.success) {
      // Atualizar lista ou mostrar success
      alert('Publicado no WhatsApp com sucesso!')
    }
  }

  return (
    <div className="retornos-list">
      <h2>Retornos Planejados</h2>
      {retornos.map(retorno => (
        <div key={retorno.id} className="retorno-card">
          <h3>{retorno.origem} → {retorno.destino}</h3>
          <p>Data: {new Date(retorno.dataHoraSaida).toLocaleString()}</p>
          <p>Vagas: {retorno.vagasDisponiveis} disponíveis</p>
          <p>Valor: R$ {retorno.valorEstimado.toFixed(2)}</p>
          <button onClick={() => handlePublishWhatsApp(retorno.id)}>
            📱 Publicar WhatsApp
          </button>
        </div>
      ))}
    </div>
  )
}
```

---

## ✅ **CHECKLIST PARA O FRONTEND**

- [ ] Criar páginas: `/admin/retornos`, `/admin/reservas`
- [ ] Implementar formulário de criação de retorno
- [ ] Adicionar cards de estatísticas no dashboard
- [ ] Criar filtros e buscas
- [ ] Implementar botão WhatsApp
- [ ] Atualizar sistema de permissões
- [ ] Adicionar nova role OPERADOR
- [ ] Criar componentes de status visual
- [ ] Implementar gestão de reservas
- [ ] Adicionar cálculo automático de preços

**O backend está 100% pronto e aguardando essas implementações no frontend!** 🚀
