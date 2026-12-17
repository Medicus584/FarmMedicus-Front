import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";

// Importar todas las vistas del dashboard
import { VenderView } from "@/components/dashboard/VenderView";
import { NotasView } from "@/components/dashboard/NotasView";
import { ProductosView } from "@/components/dashboard/ProductosView";
import { InventarioView } from "@/components/dashboard/InventarioView";
import { VentasView } from "@/components/dashboard/VentasView";
import { CotizacionView } from "@/components/dashboard/CotizacionView";
import { PagosPendientesView } from "@/components/dashboard/PagosPendientesView";
import { CajaView } from "@/components/dashboard/CajaView";
import { RegistraMovimientoView } from "@/components/dashboard/RegistraMovimientoView";
import { ReportesView } from "@/components/dashboard/ReportesView";
import { EcommerceView } from "@/components/dashboard/EcommerceView";
import { ConfiguracionView } from "@/components/dashboard/ConfiguracionView";
import { AlertasView } from "@/components/dashboard/AlertasView";
import { GestionUsuariosView } from "@/components/dashboard/GestionUsuariosView";
import { PromocionesView } from "@/components/dashboard/PromocionesView";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Redirigir raíz directamente a login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Ruta de login */}
          <Route path="/login" element={<Login />} />
          
          {/* Rutas protegidas del dashboard */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard/vender" replace />} />
            <Route path="vender" element={<VenderView />} />
            <Route path="notas" element={<NotasView />} />
            <Route path="productos" element={<ProductosView />} />
            <Route path="inventario" element={<InventarioView />} />
            <Route path="ventas" element={<VentasView />} />
            <Route path="cotizacion" element={<CotizacionView />} />
            <Route path="pagos-pendientes" element={<PagosPendientesView />} />
            <Route path="caja" element={<CajaView />} />
            <Route path="registra-movimiento" element={<RegistraMovimientoView />} />
            <Route path="reportes" element={<ReportesView />} />
            <Route path="ecommerce" element={<EcommerceView />} />
            <Route path="configuracion" element={<ConfiguracionView />} />
            <Route path="alertas" element={<AlertasView />} />
            <Route path="usuarios" element={<GestionUsuariosView />} />
            <Route path="promociones" element={<PromocionesView />} />
          </Route>
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;