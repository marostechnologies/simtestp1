// src/components/ProtectedRoute.tsx

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
// La ruta de importación se mueve hacia arriba (..) para salir de 'components' y entrar a 'pages'
import { isAuthenticated } from '../pages/Auth'; 

const ProtectedRoute: React.FC = () => {
  // Si NO está autenticado, redirige a la ruta /auth
  return isAuthenticated() ? <Outlet /> : <Navigate to="/auth" replace />;
};

export default ProtectedRoute;