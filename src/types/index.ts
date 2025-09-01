// Tipos de veículos
export const VEHICLE_TYPES = {
  CAR: 'CAR',                // 🚗 Carro de passeio
  SUV: 'SUV',                // 🚙 SUV / 4x4
  MOTORCYCLE: 'MOTORCYCLE',  // 🛵 Moto
  TRUCK: 'TRUCK',            // 🚚 Caminhão leve
  BUS: 'BUS',                // 🚌 Ônibus / Van
} as const;

export type VehicleType = typeof VEHICLE_TYPES[keyof typeof VEHICLE_TYPES];

// Tipos de guincho
export const TOW_TYPES = {
  PLATFORM: 'PLATFORM',  // Plataforma (carros e motos)
  MUNK: 'MUNK',          // Munk (caminhões / veículos pesados)
  AXLE: 'AXLE',          // Reboque com eixo
  LIGHT: 'LIGHT',        // Guincho leve
} as const;

export type TowType = typeof TOW_TYPES[keyof typeof TOW_TYPES];

// Status da corrida
export const RIDE_STATUS = {
  REQUESTED: 'REQUESTED',     // Solicitada
  ACCEPTED: 'ACCEPTED',       // Aceita pelo motorista
  IN_PROGRESS: 'IN_PROGRESS', // Em andamento
  COMPLETED: 'COMPLETED',     // Concluída
  CANCELLED: 'CANCELLED',     // Cancelada
} as const;

export type RideStatus = typeof RIDE_STATUS[keyof typeof RIDE_STATUS];

// Roles de usuário
export const USER_ROLES = {
  CLIENT: 'CLIENT',
  DRIVER: 'DRIVER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

// Combinações compatíveis de veículo e tipo de guincho
export const COMPATIBLE_TOW_TYPES: Record<VehicleType, TowType[]> = {
  [VEHICLE_TYPES.CAR]: [TOW_TYPES.PLATFORM, TOW_TYPES.LIGHT],
  [VEHICLE_TYPES.SUV]: [TOW_TYPES.PLATFORM, TOW_TYPES.MUNK, TOW_TYPES.LIGHT],
  [VEHICLE_TYPES.MOTORCYCLE]: [TOW_TYPES.PLATFORM, TOW_TYPES.LIGHT],
  [VEHICLE_TYPES.TRUCK]: [TOW_TYPES.MUNK, TOW_TYPES.AXLE],
  [VEHICLE_TYPES.BUS]: [TOW_TYPES.MUNK, TOW_TYPES.AXLE],
};

// Interface para driver com distância
export interface DriverWithDistance {
  id: string;
  name: string;
  email: string;
  phone: string;
  distance: number;
  rating: number;
  completedRides: number;
  driverProfile: {
    vehicle: string;
    license: string;
    towTypes: string[];
  };
  driverLocation: {
    latitude: number;
    longitude: number;
    isActive: boolean;
  };
}
