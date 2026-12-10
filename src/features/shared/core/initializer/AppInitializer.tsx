import { authRepositoryProvider, login, logout, Unauthorized } from "@/features/auth/auth";
import { Loading } from '@/features/shared/shared';
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import api from "@/config/http/axios";

// Tiempo mínimo entre validaciones al volver a la pestaña
const REVALIDATE_AFTER_MS = 5 * 60 * 1000;

export const AppInitializer = ({ children }: { children: React.ReactNode }) => {
    const dispatch = useDispatch();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState<boolean>(true);
    const lastCheck = useRef<number>(0);
    const checking = useRef<boolean>(false);

    const signOut = useCallback(() => {
        dispatch(logout());
        queryClient.clear();
    }, [dispatch, queryClient]);

    // Valida el token contra el backend (check-status) y renueva la sesión
    const validateSession = useCallback(async (isInitial: boolean) => {
        if (checking.current) return;

        const token = localStorage.getItem("AUTH_TOKEN");
        if (!token) {
            signOut();
            return;
        }

        checking.current = true;
        try {
            const user = await authRepositoryProvider.checkStatus();
            dispatch(login(user));
            lastCheck.current = Date.now();
        } catch (error) {
            // Al iniciar cualquier fallo cierra sesión; al revalidar solo si el token es inválido
            if (isInitial || error instanceof Unauthorized) signOut();
        } finally {
            checking.current = false;
        }
    }, [dispatch, signOut]);

    // Check-status al abrir la aplicación
    useEffect(() => {
        validateSession(true).finally(() => setLoading(false));
    }, [validateSession]);

    // Revalida al volver a la pestaña o al restaurarse desde caché del navegador
    useEffect(() => {
        const revalidate = () => {
            if (document.visibilityState !== 'visible') return;
            if (Date.now() - lastCheck.current < REVALIDATE_AFTER_MS) return;
            validateSession(false);
        };
        const onPageShow = (event: PageTransitionEvent) => {
            if (event.persisted) validateSession(false);
        };

        document.addEventListener('visibilitychange', revalidate);
        window.addEventListener('focus', revalidate);
        window.addEventListener('pageshow', onPageShow);
        return () => {
            document.removeEventListener('visibilitychange', revalidate);
            window.removeEventListener('focus', revalidate);
            window.removeEventListener('pageshow', onPageShow);
        };
    }, [validateSession]);

    // Cualquier 401 (token expirado) cierra sesión y redirige al login
    useEffect(() => {
        const interceptor = api.interceptors.response.use(
            response => response,
            error => {
                const url = isAxiosError(error) ? error.config?.url ?? '' : '';
                if (isAxiosError(error) && error.response?.status === 401 && !url.includes('/auth/login')) {
                    signOut();
                }
                return Promise.reject(error);
            }
        );
        return () => api.interceptors.response.eject(interceptor);
    }, [signOut]);

    if (loading) {
        return <Loading />;
    }

    return <>{children}</>;
}
