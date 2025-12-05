// src/App.tsx

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Componentes de Páginas
import Index from "./pages/Index";
import Exam from "./pages/Exam";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

// Componentes de Autenticación
import Auth from "./pages/Auth"; 
import ProtectedRoute from "./components/ProtectedRoute"; 

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* 1. RUTA DE AUTENTICACIÓN: Siempre accesible */}
          <Route path="/auth" element={<Auth />} />

          {/* 2. RUTAS PROTEGIDAS: TODAS las rutas siguientes requieren login */}
          {/* Si el usuario intenta /admin, /exam o /, ProtectedRoute lo manda a /auth si no está logueado */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Index />} />
            <Route path="/exam" element={<Exam />} />
            <Route path="/admin" element={<Admin />} />
          </Route>
          
          {/* 3. RUTA 404: Fuera de la protección, ya que NotFound no necesita login */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;