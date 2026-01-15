export interface Device {
  id: string;
  name: string;
  width: number;
  height: number;
  category: 'mobile' | 'tablet' | 'desktop';
}

export interface DevicesConfig {
  devices: Device[];
}

import devicesData from './devices.json';

export const devices: Device[] = devicesData.devices as Device[];

export function getDeviceById(id: string): Device | undefined {
  return devices.find(device => device.id === id);
}

export function getDefaultDevice(): Device {
  return devices[0];
}