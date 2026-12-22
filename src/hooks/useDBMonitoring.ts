import { useEffect, useState, useCallback } from 'react';
import { useMonitoringStore } from '../store/useMonitoringStore';
import { type DBDiscoveryResponse } from '../api/types';
import { getApiErrorMessage } from '../api/errors';

/**
 * Hook para el Resumen Global de Bases de Datos (global-summary).
 * Implementa polling inteligente cada 30 segundos.
 */
export const useDBGlobalSummary = () => {
    const { databaseMetrics, fetchDBGlobalSummary } = useMonitoringStore();

    useEffect(() => {
        fetchDBGlobalSummary();

        const interval = setInterval(() => {
            if (!document.hidden) {
                fetchDBGlobalSummary();
            }
        }, 30000);

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                fetchDBGlobalSummary();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchDBGlobalSummary]);

    return {
        data: databaseMetrics.summary,
        isLoading: databaseMetrics.isLoading && !databaseMetrics.summary,
        isFetching: databaseMetrics.isLoading,
        error: databaseMetrics.error,
    };
};

/**
 * Hook para el Detalle de Instancias en Tiempo Real (live-cache).
 * Implementa polling inteligente cada 60 segundos.
 */
export const useDBLiveCache = () => {
    const { databaseMetrics, fetchDBLiveCache } = useMonitoringStore();

    useEffect(() => {
        fetchDBLiveCache();

        const interval = setInterval(() => {
            if (!document.hidden) {
                fetchDBLiveCache();
            }
        }, 60000);

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                fetchDBLiveCache();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchDBLiveCache]);

    return {
        data: databaseMetrics.instances,
        isLoading: databaseMetrics.isLoading && databaseMetrics.instances.length === 0,
        isFetching: databaseMetrics.isLoading,
        error: databaseMetrics.error,
    };
};

/**
 * Hook para disparar la mutación de descubrimiento masivo de bases de datos.
 * Limpia e invalida las cachés locales al completarse con éxito.
 */
export const useTriggerDBDiscoverAll = () => {
    const { triggerDBDiscoverAll } = useMonitoringStore();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<DBDiscoveryResponse | null>(null);

    const mutate = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await triggerDBDiscoverAll();
            setData(result);
            return result;
        } catch (err: unknown) {
            const errMsg = getApiErrorMessage(err, 'Error al disparar el auto-descubrimiento');
            setError(errMsg);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [triggerDBDiscoverAll]);

    return {
        mutate,
        isLoading,
        error,
        data,
        isSuccess: !!data && !error && !isLoading,
    };
};
