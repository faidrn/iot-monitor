export type DeviceStatus = 'online' | 'offline';

export interface Device {
    id: string;
    name: string;
    type: string;
    location: string;
    status: DeviceStatus;
    temperature: number;
    humidity: number;
    lastSeen: string;
}

export type ServerMessage = 
    | { type: 'snapshot'; devices: Device[] }
    | { type: 'device.updated'; device: Device };
    
export type ConnectionStatus = 'connecting' | 'online' | 'disconnected';