import React, { Suspense, lazy, useEffect, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box, CircularProgress } from '@mui/material';
import { getTheme } from './theme';
import { useThemeStore } from './store/useThemeStore';
import { useAuthStore } from './store/useAuthStore';
import { DashboardLayout } from './layouts/DashboardLayout';
import { GlobalNotification } from './components/GlobalNotification';
import { ConfirmDialog } from './components/ConfirmDialog';
import { AlertDialog } from './components/AlertDialog';
import { ErrorBoundary } from './components/ErrorBoundary';

// Lazy-loaded pages for route-level code splitting
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const CheckPage = lazy(() => import('./pages/CheckPage').then((m) => ({ default: m.CheckPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const CredentialsPage = lazy(() => import('./pages/CredentialsPage').then((m) => ({ default: m.CredentialsPage })));
const EditCredentialPage = lazy(() => import('./pages/EditCredentialPage').then((m) => ({ default: m.EditCredentialPage })));
const BulkUploadPage = lazy(() => import('./pages/BulkUploadPage').then((m) => ({ default: m.BulkUploadPage })));
const AddServerPage = lazy(() => import('./pages/AddServerPage').then((m) => ({ default: m.AddServerPage })));
const SearchAssetsPage = lazy(() => import('./pages/SearchAssetsPage').then((m) => ({ default: m.SearchAssetsPage })));
const UpdateServerInfoPage = lazy(() => import('./pages/UpdateServerInfoPage').then((m) => ({ default: m.UpdateServerInfoPage })));
const ServerDetailsPage = lazy(() => import('./pages/ServerDetailsPage').then((m) => ({ default: m.ServerDetailsPage })));
const AddCredentialPage = lazy(() => import('./pages/AddCredentialPage').then((m) => ({ default: m.AddCredentialPage })));
const AddInstancePage = lazy(() => import('./pages/AddInstancePage').then((m) => ({ default: m.AddInstancePage })));
const AddDbmsPage = lazy(() => import('./pages/AddDbmsPage').then((m) => ({ default: m.AddDbmsPage })));
const InstancesPage = lazy(() => import('./pages/InstancesPage').then((m) => ({ default: m.InstancesPage })));
const AddBackupPolicyPage = lazy(() => import('./pages/AddBackupPolicyPage').then((m) => ({ default: m.AddBackupPolicyPage })));
const BackupPoliciesPage = lazy(() => import('./pages/BackupPoliciesPage').then((m) => ({ default: m.BackupPoliciesPage })));
const EditBackupPolicyPage = lazy(() => import('./pages/EditBackupPolicyPage').then((m) => ({ default: m.EditBackupPolicyPage })));
const BackupPoliciesDetailsPage = lazy(() => import('./pages/BackupPoliciesDetailsPage').then((m) => ({ default: m.BackupPoliciesDetailsPage })));
const AddBackupPathPage = lazy(() => import('./pages/AddBackupPathPage').then((m) => ({ default: m.AddBackupPathPage })));
const EditBackupPathPage = lazy(() => import('./pages/EditBackupPathPage').then((m) => ({ default: m.EditBackupPathPage })));
const BackupPathsPage = lazy(() => import('./pages/BackupPathsPage').then((m) => ({ default: m.BackupPathsPage })));
const BackupDiscoveryPage = lazy(() => import('./pages/BackupDiscoveryPage').then((m) => ({ default: m.BackupDiscoveryPage })));
const MonitoringLogsPage = lazy(() => import('./pages/MonitoringLogsPage').then((m) => ({ default: m.MonitoringLogsPage })));
const MonitoringAlertsPage = lazy(() => import('./pages/MonitoringAlertsPage').then((m) => ({ default: m.MonitoringAlertsPage })));

const PageLoader = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
    <CircularProgress />
  </Box>
);

// Componente para proteger rutas que requieren autenticación
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { status } = useAuthStore();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Componente para rutas públicas (login/register) que no deben ser accesibles si ya estás logueado
const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { status } = useAuthStore();

  if (status === 'authenticated') {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const mode = useThemeStore((state) => state.mode);
  const { checkAuth, status } = useAuthStore();

  // Generamos el tema basado en el modo del store
  const theme = useMemo(() => getTheme(mode), [mode]);

  // Validar sesión al cargar la aplicación
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Mostrar pantalla de carga solo en el arranque inicial (idle)
  if (status === 'idle') {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', bgcolor: 'background.default' }}>
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalNotification />
      <ConfirmDialog />
      <AlertDialog />
      <ErrorBoundary>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Rutas Públicas */}
              <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
              <Route path="/ping" element={<CheckPage />} />
              {/* Rutas Protegidas (Bajo DashboardLayout) */}
              <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<HomePage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="activos" element={<SearchAssetsPage />} />
                <Route path="add-server" element={<AddServerPage />} />
                <Route path="server/:id" element={<ServerDetailsPage />} />
                <Route path="server/edit/:id" element={<UpdateServerInfoPage />} />
                <Route path="bulk-upload" element={<BulkUploadPage />} />
                <Route path="credenciales" element={<CredentialsPage />} />
                <Route path="credenciales/nueva" element={<AddCredentialPage />} />
                <Route path="credenciales/editar/:id" element={<EditCredentialPage />} />
                <Route path="add-instance" element={<AddInstancePage />} />
                <Route path="instancias" element={<InstancesPage />} />
                <Route path="add-dbms" element={<AddDbmsPage />} />
                <Route path="backups/politicas" element={<BackupPoliciesPage />} />
                <Route path="backups/politica/:id" element={<BackupPoliciesDetailsPage />} />
                <Route path="add-policy" element={<AddBackupPolicyPage />} />
                <Route path="edit-policy/:id" element={<EditBackupPolicyPage />} />
                <Route path="backups/rutas" element={<BackupPathsPage />} />
                <Route path="add-path" element={<AddBackupPathPage />} />
                <Route path="edit-path/:id" element={<EditBackupPathPage />} />
                <Route path="backups/explorador" element={<BackupDiscoveryPage />} />
                <Route path="monitoreo/logs" element={<MonitoringLogsPage />} />
                <Route path="monitoreo/alertas" element={<MonitoringAlertsPage />} />
                <Route path="reportes" element={<ReportsPage />} />
              </Route>

              {/* Redirección por defecto */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
