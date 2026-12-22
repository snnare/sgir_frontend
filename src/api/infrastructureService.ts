import api from './client';
import { 
    ServerSchema, type Server, type ServerCreateInput,
    type ServerUpdateInput,
    InstanceSchema, type Instance, 
    DbmsSchema, type Dbms, 
    CredentialSchema, type Credential, 
    CredentialEnrichedSchema, type CredentialEnriched,
    type CredentialCreateInput,
    type CredentialUpdateInput,
    CriticalitySchema, type Criticality,
    GeneralStatusSchema, type GeneralStatus,
    ImportSummarySchema, type ImportSummary,
    AssetSchema, type Asset,
    DiscoveryResponseSchema, type DiscoveryResponse,
    GlobalDiscoveryResponseSchema, type GlobalDiscoveryResponse,
    FilesystemDiscoveryResponseSchema, type FilesystemDiscoveryResponse,
    type PartitionUpsertInput,
    PartitionResponseSchema, type PartitionResponse
} from './types';
import { z } from 'zod';

export const getServers = async (): Promise<Server[]> => {
    const { data } = await api.get('/crud/servidores/');
    return z.array(ServerSchema).parse(data);
};

export const createServer = async (serverData: ServerCreateInput): Promise<Server> => {
    const { data } = await api.post('/crud/servidores/', serverData);
    return ServerSchema.parse(data);
};

export const getServerById = async (id: number): Promise<Server> => {
    const { data } = await api.get(`/crud/servidores/${id}`);
    return ServerSchema.parse(data);
};

export const updateServer = async (id: number, serverData: ServerUpdateInput): Promise<Server> => {
    const { data } = await api.put(`/crud/servidores/${id}`, serverData);
    return ServerSchema.parse(data);
};

export const deleteServer = async (id: number): Promise<void> => {
    await api.delete(`/crud/servidores/${id}`);
};

export const checkServerByIp = async (ip: string): Promise<Record<string, unknown>> => {
    const { data } = await api.get(`/crud/servidores/ip/${ip}`, {
        validateStatus: (status) => status === 200 || status === 404
    });
    return data as Record<string, unknown>;
};

export const pingServer = async (ip: string): Promise<boolean> => {
    const { data } = await api.get(`/crud/servidores/ping/${ip}`);
    return data as boolean;
};

export const getInstances = async (): Promise<Instance[]> => {
    const { data } = await api.get('/crud/instancias/');
    return z.array(InstanceSchema).parse(data);
};

export const getInstancesByServer = async (serverId: number): Promise<Instance[]> => {
    const { data } = await api.get(`/crud/instancias/servidor/${serverId}`);
    return z.array(InstanceSchema).parse(data);
};

export const createInstance = async (instanceData: Record<string, unknown>): Promise<Instance> => {
    const { data } = await api.post('/crud/instancias/', instanceData);
    return InstanceSchema.parse(data);
};

export const deleteInstance = async (id: number): Promise<void> => {
    await api.delete(`/crud/instancias/${id}`);
};

export const getDbms = async (): Promise<Dbms[]> => {
    const { data } = await api.get('/crud/dbms/');
    return z.array(DbmsSchema).parse(data);
};

export const createCredential = async (credentialData: CredentialCreateInput): Promise<Credential> => {
    const { data } = await api.post('/crud/credenciales/', credentialData);
    return CredentialSchema.parse(data);
};

export const getCredentials = async (): Promise<CredentialEnriched[]> => {
    const { data } = await api.get('/crud/credenciales/');
    return z.array(CredentialEnrichedSchema).parse(data);
};

export const getCredentialById = async (id: number): Promise<Credential> => {
    try {
        const { data } = await api.get(`/crud/credenciales/${id}`);
        return CredentialSchema.parse(data);
    } catch (error) {
        console.warn(`[getCredentialById] Direct fetch failed for ID ${id}. Falling back to list-based parsing...`, error);
        try {
            const allCreds = await getCredentials();
            const found = allCreds.find((c) => c.id_credencial === id);
            if (found) {
                return {
                    id_credencial: found.id_credencial,
                    usuario: found.usuario,
                    id_tipo_acceso: found.tipo.id_tipo_acceso,
                    id_estado_credencial: found.estado.id_estado,
                    id_servidor: found.id_servidor,
                };
            }
        } catch (fallbackError) {
            console.error('[getCredentialById] Fallback failed:', fallbackError);
        }
        throw error;
    }
};

export const updateCredential = async (id: number, credentialData: CredentialUpdateInput): Promise<Credential> => {
    const { data } = await api.put(`/crud/credenciales/${id}`, credentialData);
    return CredentialSchema.parse(data);
};

export const deleteCredential = async (id: number): Promise<void> => {
    await api.delete(`/crud/credenciales/${id}`);
};

export const getCredentialsByServer = async (serverId: number): Promise<CredentialEnriched[]> => {
    const { data } = await api.get(`/crud/credenciales/servidor/${serverId}`);
    return z.array(CredentialEnrichedSchema).parse(data);
};

export const getCriticalities = async (): Promise<Criticality[]> => {
    const { data } = await api.get('/crud/criticidad/');
    return z.array(CriticalitySchema).parse(data);
};

export const getGeneralStatuses = async (): Promise<GeneralStatus[]> => {
    const { data } = await api.get('/crud/estados/');
    return z.array(GeneralStatusSchema).parse(data);
};

// --- Tests de Conexión ---

export interface ConnectionTestRequest {
    direccion_ip: string;
    puerto?: number;
    usuario: string;
    password?: string;
    oracle_sid?: string;
}

export interface ConnectionTestResponse {
    status: string;
    message: string;
    details?: Record<string, unknown>;
}

export const testConnectionDb = async (motorPath: string, testData: ConnectionTestRequest): Promise<ConnectionTestResponse> => {
    const { data } = await api.post(`/crud/conexion/test/db/${motorPath}`, testData);
    return data;
};

export const testConnectionSsh = async (testData: ConnectionTestRequest): Promise<ConnectionTestResponse> => {
    const { data } = await api.post('/crud/conexion/test/ssh', testData);
    return data;
};

export const importBulkServers = async (file: File): Promise<ImportSummary> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data } = await api.post('/crud/servidores/import-bulk', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return ImportSummarySchema.parse(data);
};

export const getAssets = async (): Promise<Asset[]> => {
    const { data } = await api.get('/m2/inventory/assets');
    return z.array(AssetSchema).parse(data);
};

export const discoverInventory = async (instanceId: number, credentialId: number): Promise<DiscoveryResponse> => {
    const { data } = await api.post(`/m2/inventory/discover/${instanceId}/${credentialId}`);
    return DiscoveryResponseSchema.parse(data);
};

export const discoverAllInventory = async (): Promise<GlobalDiscoveryResponse> => {
    const { data } = await api.post('/m2/inventory/discover-all');
    return GlobalDiscoveryResponseSchema.parse(data);
};

export const discoverFilesystems = async (serverId: number, signal?: AbortSignal): Promise<FilesystemDiscoveryResponse> => {
    const { data } = await api.post(`/m1/host/discover-filesystems/${serverId}`, {}, { signal });
    return FilesystemDiscoveryResponseSchema.parse(data);
};

export const upsertPartition = async (partitionData: PartitionUpsertInput): Promise<Record<string, unknown>> => {
    const { data } = await api.post('/crud/particiones/register-upsert', partitionData);
    return data as Record<string, unknown>;
};

export const getPartitionsByServer = async (serverId: number): Promise<PartitionResponse[]> => {
    const { data } = await api.get(`/crud/particiones/servidor/${serverId}`);
    return z.array(PartitionResponseSchema).parse(data);
};

export const deletePartition = async (partitionId: number): Promise<void> => {
    await api.delete(`/crud/particiones/${partitionId}`);
};

export const deleteBaseDatos = async (id: number): Promise<void> => {
    await api.delete(`/crud/bases-de-datos/${id}`);
};

export const updateInstance = async (id: number, instanceData: Record<string, unknown>): Promise<Instance> => {
    const { data } = await api.put(`/crud/instancias/${id}`, instanceData);
    return InstanceSchema.parse(data);
};
