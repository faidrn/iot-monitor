import type { Device } from './types';

const API_URL = import.meta.env.VITE_APRI_URL ?? 'http://localhost:10000';

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`La peticción falló ${response.status}`);
    return (await response.json()) as T;
}

export function getDevices(signal?: AbortSignal): Promise<Device[]> {
    return getJson<Device[]>(API_URL + '/api/devices', signal);
}

export function getDevice(id: string, signal?: AbortSignal): Promise<Device> {
    return getJson<Device>(
        API_URL + '/api/devices/' + encodeURIComponent(id), signal,
    );
}