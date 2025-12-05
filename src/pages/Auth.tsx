// src/pages/Auth.tsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, LogIn } from "lucide-react";

// Clave de almacenamiento local
const AUTH_TOKEN_KEY = "isAuthenticated";

// Credenciales fijas
const CORRECT_USERNAME = "Asno24";
const CORRECT_PASSWORD = "OP81_24s-";

// --- Funciones de Autenticación Exportables ---
export const login = (username: string, password: string): boolean => {
  if (username === CORRECT_USERNAME && password === CORRECT_PASSWORD) {
    localStorage.setItem(AUTH_TOKEN_KEY, "true");
    return true;
  }
  return false;
};

export const isAuthenticated = (): boolean => {
  return localStorage.getItem(AUTH_TOKEN_KEY) === "true";
};

export const logout = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
};
// ----------------------------------------------

const Auth = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Redirección inmediata si ya está autenticado
  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (login(username, password)) {
      navigate("/", { replace: true });
    } else {
      setError("Usuario o contraseña incorrectos.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-xl bg-primary text-primary-foreground">
                <BookOpen className="h-8 w-8" />
            </div>
          </div>
          <CardTitle className="text-2xl">Acceso Requerido</CardTitle>
          <CardDescription>
            Ingresa el usuario y contraseña para acceder.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                type="text"
                placeholder=""
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-red-500 text-center">{error}</p>}
            <Button type="submit" className="w-full">
              <LogIn className="h-4 w-4 mr-2" />
              Ingresar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;