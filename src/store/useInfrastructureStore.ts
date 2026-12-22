import { create } from 'zustand';
import { getApiErrorMessage } from '../api/errors';
import { 
    getServers, getServerById, getInstancesByServer, 
    getDbms, getCredentialsByServer, getCriticalities, getGeneralStatuses 
} from '../api/infrastructureService';
import type { Server, Instance, Dbms, CredentialEnriched, Criticality, GeneralStatus } from '../api/types';

interface InfrastructureState {
    servers: Server[];
    currentServer: Server | null;
    instances: Instance[];
    dbmsList: Dbms[];
    credentials: CredentialEnriched[];
    criticalities: Criticality[];
    statuses: GeneralStatus[];
    loading: boolean;
    error: string | null;

    fetchServers: () => Promise<void>;
    fetchServerById: (id: number) => Promise<void>;
    fetchInstancesByServer: (serverId: number) => Promise<void>;
    fetchDbmsList: () => Promise<void>;
    fetchCredentialsByServer: (serverId: number) => Promise<void>;
    fetchCriticalities: () => Promise<void>;
    fetchStatuses: () => Promise<void>;
}

export const useInfrastructureStore = create<InfrastructureState>((set, get) => ({
    servers: [],
    currentServer: null,
    instances: [],
    dbmsList: [],
    credentials: [],
    criticalities: [],
    statuses: [],
    loading: false,
    error: null,

    fetchServers: async () => {
        set({ loading: true, error: null });
        try {
            const servers = await getServers();
            set({ servers, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },

    fetchServerById: async (id: number) => {
        set({ loading: true, error: null });
        try {
            const server = await getServerById(id);
            set({ currentServer: server, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },

    fetchInstancesByServer: async (serverId: number) => {
        set({ loading: true, error: null });
        try {
            const instances = await getInstancesByServer(serverId);
            set({ instances, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },

    fetchDbmsList: async () => {
        set({ loading: true, error: null });
        try {
            const dbmsList = await getDbms();
            set({ dbmsList, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },

    fetchCredentialsByServer: async (serverId: number) => {
        set({ loading: true, error: null });
        try {
            const credentials = await getCredentialsByServer(serverId);
            set({ credentials, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },

    fetchCriticalities: async () => {
        const { criticalities } = get();
        if (criticalities.length > 0) return;

        set({ loading: true, error: null });
        try {
            const data = await getCriticalities();
            set({ criticalities: data, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },

    fetchStatuses: async () => {
        const { statuses } = get();
        if (statuses.length > 0) return;

        set({ loading: true, error: null });
        try {
            const data = await getGeneralStatuses();
            set({ statuses: data, loading: false });
        } catch (err: unknown) {
            set({ error: getApiErrorMessage(err), loading: false });
        }
    },
}));