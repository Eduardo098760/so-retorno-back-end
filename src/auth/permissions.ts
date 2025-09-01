import { UserRole } from './roles.decorator';

// Enum de permissões específicas
export enum Permission {
  // Gestão de Usuários
  CREATE_USER = 'CREATE_USER',
  READ_USER = 'READ_USER',
  UPDATE_USER = 'UPDATE_USER',
  DELETE_USER = 'DELETE_USER',
  MANAGE_USER_ROLES = 'MANAGE_USER_ROLES',
  
  // Gestão de Empresas
  CREATE_EMPRESA = 'CREATE_EMPRESA',
  READ_EMPRESA = 'READ_EMPRESA',
  UPDATE_EMPRESA = 'UPDATE_EMPRESA',
  DELETE_EMPRESA = 'DELETE_EMPRESA',
  MANAGE_EMPRESA_STATUS = 'MANAGE_EMPRESA_STATUS',
  
  // Gestão de Motoristas
  CREATE_MOTORISTA = 'CREATE_MOTORISTA',
  READ_MOTORISTA = 'READ_MOTORISTA',
  UPDATE_MOTORISTA = 'UPDATE_MOTORISTA',
  DELETE_MOTORISTA = 'DELETE_MOTORISTA',
  
  // Gestão de Frotas
  CREATE_FROTA = 'CREATE_FROTA',
  READ_FROTA = 'READ_FROTA',
  UPDATE_FROTA = 'UPDATE_FROTA',
  DELETE_FROTA = 'DELETE_FROTA',
  
  // Gestão de Corridas
  CREATE_RIDE = 'CREATE_RIDE',
  READ_RIDE = 'READ_RIDE',
  UPDATE_RIDE = 'UPDATE_RIDE',
  DELETE_RIDE = 'DELETE_RIDE',
  ACCEPT_RIDE = 'ACCEPT_RIDE',
  COMPLETE_RIDE = 'COMPLETE_RIDE',
  CANCEL_RIDE = 'CANCEL_RIDE',
  
  // Gestão de Pagamentos
  CREATE_PAYMENT = 'CREATE_PAYMENT',
  READ_PAYMENT = 'READ_PAYMENT',
  PROCESS_PAYMENT = 'PROCESS_PAYMENT',
  REFUND_PAYMENT = 'REFUND_PAYMENT',
  
  // Gestão de Retornos Planejados
  CREATE_RETORNO = 'CREATE_RETORNO',
  READ_RETORNO = 'READ_RETORNO',
  UPDATE_RETORNO = 'UPDATE_RETORNO',
  DELETE_RETORNO = 'DELETE_RETORNO',
  PUBLISH_RETORNO_WHATSAPP = 'PUBLISH_RETORNO_WHATSAPP',
  
  // Gestão de Reservas
  CREATE_RESERVA = 'CREATE_RESERVA',
  READ_RESERVA = 'READ_RESERVA',
  UPDATE_RESERVA = 'UPDATE_RESERVA',
  DELETE_RESERVA = 'DELETE_RESERVA',
  CONFIRM_RESERVA = 'CONFIRM_RESERVA',
  CANCEL_RESERVA = 'CANCEL_RESERVA',
  
  // Relatórios e Analytics
  VIEW_REPORTS = 'VIEW_REPORTS',
  VIEW_ANALYTICS = 'VIEW_ANALYTICS',
  EXPORT_DATA = 'EXPORT_DATA',
  
  // Administração do Sistema
  MANAGE_SYSTEM = 'MANAGE_SYSTEM',
  VIEW_LOGS = 'VIEW_LOGS',
  MANAGE_SETTINGS = 'MANAGE_SETTINGS',
  
  // Permissões Especiais
  VIEW_ALL_COMPANIES = 'VIEW_ALL_COMPANIES',
  CROSS_COMPANY_ACCESS = 'CROSS_COMPANY_ACCESS'
}

// Mapeamento de papéis para permissões
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SUPER_ADMIN: [
    // Super Admin tem TODAS as permissões
    ...Object.values(Permission)
  ],
  
  ADMIN_EMPRESA: [
    // Gestão de Usuários (apenas da própria empresa)
    Permission.CREATE_USER,
    Permission.READ_USER,
    Permission.UPDATE_USER,
    Permission.DELETE_USER,
    Permission.MANAGE_USER_ROLES,
    
    // Gestão da própria empresa
    Permission.READ_EMPRESA,
    Permission.UPDATE_EMPRESA,
    
    // Gestão completa de motoristas e frotas
    Permission.CREATE_MOTORISTA,
    Permission.READ_MOTORISTA,
    Permission.UPDATE_MOTORISTA,
    Permission.DELETE_MOTORISTA,
    Permission.CREATE_FROTA,
    Permission.READ_FROTA,
    Permission.UPDATE_FROTA,
    Permission.DELETE_FROTA,
    
    // Gestão de corridas
    Permission.READ_RIDE,
    Permission.UPDATE_RIDE,
    Permission.CANCEL_RIDE,
    
    // Gestão de pagamentos
    Permission.READ_PAYMENT,
    Permission.PROCESS_PAYMENT,
    Permission.REFUND_PAYMENT,
    
    // Gestão de retornos planejados
    Permission.CREATE_RETORNO,
    Permission.READ_RETORNO,
    Permission.UPDATE_RETORNO,
    Permission.DELETE_RETORNO,
    Permission.PUBLISH_RETORNO_WHATSAPP,
    
    // Gestão de reservas
    Permission.CREATE_RESERVA,
    Permission.READ_RESERVA,
    Permission.UPDATE_RESERVA,
    Permission.DELETE_RESERVA,
    Permission.CONFIRM_RESERVA,
    Permission.CANCEL_RESERVA,
    
    // Relatórios da empresa
    Permission.VIEW_REPORTS,
    Permission.VIEW_ANALYTICS,
    Permission.EXPORT_DATA,
  ],
  
  OPERADOR: [
    // Gestão operacional de retornos
    Permission.CREATE_RETORNO,
    Permission.READ_RETORNO,
    Permission.UPDATE_RETORNO,
    Permission.PUBLISH_RETORNO_WHATSAPP,
    
    // Gestão de reservas
    Permission.READ_RESERVA,
    Permission.UPDATE_RESERVA,
    Permission.CONFIRM_RESERVA,
    Permission.CANCEL_RESERVA,
    
    // Gestão de corridas
    Permission.READ_RIDE,
    Permission.UPDATE_RIDE,
    Permission.ACCEPT_RIDE,
    Permission.COMPLETE_RIDE,
    
    // Leitura de relatórios básicos
    Permission.VIEW_REPORTS,
  ],
  
  USUARIO_COMUM: [
    // Apenas operações básicas
    Permission.CREATE_RIDE,
    Permission.READ_RIDE, // Apenas suas próprias corridas
    Permission.ACCEPT_RIDE,
    Permission.COMPLETE_RIDE,
    
    // Pagamentos básicos
    Permission.CREATE_PAYMENT,
    Permission.READ_PAYMENT, // Apenas seus próprios pagamentos
    
    // Retornos - visualização pública e reservas
    Permission.READ_RETORNO, // Apenas para visualizar retornos públicos
    Permission.CREATE_RESERVA, // Criar suas próprias reservas
    Permission.READ_RESERVA, // Visualizar suas próprias reservas
    Permission.CANCEL_RESERVA, // Cancelar suas próprias reservas
  ]
};

// Função helper para verificar se um usuário tem uma permissão específica
export function hasPermission(userRole: UserRole, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  return rolePermissions ? rolePermissions.includes(permission) : false;
}

// Função helper para verificar múltiplas permissões
export function hasPermissions(userRole: UserRole, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(userRole, permission));
}

// Função helper para obter todas as permissões de um papel
export function getUserPermissions(userRole: UserRole): Permission[] {
  return ROLE_PERMISSIONS[userRole] || [];
}
