import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import IncidentesList from './components/IncidentesList';
import IncidentesForm from './components/IncidentesForm';
import MatrizRiesgo from './components/MatrizRiesgo';
import PanelDecision from './components/PanelDecision';
import Bitacora from './components/Bitacora';

function Layout() {
  return (
    <div className="app">
      <Navbar />
      <main className="contenido">
        <Outlet />
      </main>
      <footer className="pie">
        SATD · Sistema de Apoyo a la Toma de Decisiones para Ciberseguridad en Sectores Críticos
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/incidentes" element={<IncidentesList />} />
              <Route path="/incidentes/nuevo" element={<IncidentesForm />} />
              <Route path="/incidentes/:id/editar" element={<IncidentesForm />} />
              <Route path="/matriz" element={<MatrizRiesgo />} />
              <Route path="/decisiones" element={<PanelDecision />} />
              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="/bitacora" element={<Bitacora />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
