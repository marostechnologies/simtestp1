// src/pages/Index.tsx (Modificado)

import { Link, useNavigate } from "react-router-dom"; // Añadir useNavigate
import { Button } from "@/components/ui/button";
import { BookOpen, Settings, Play, CheckCircle, Shuffle, BarChart3, LogOut } from "lucide-react"; // Añadir LogOut
import { logout } from "./Auth"; // Importar la función logout

const Index = () => {
  const navigate = useNavigate();

  // Función para manejar el cierre de sesión
  const handleLogout = () => {
    logout(); // Llama a la función para borrar el estado de autenticación
    navigate("/auth", { replace: true }); // Redirige a la página de login
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-10" />
        <div className="container mx-auto px-4 py-6">
          <nav className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl gradient-primary">
                <BookOpen className="h-6 w-6 text-primary-foreground" />
              </div>
            </div>
                      </nav>
        </div>

        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl mxEX-auto text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-extrabold text-foreground mb-6 leading-tight">
              Simulador de <span className="text-primary">Exámenes</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Practica con exámenes aleatorios, obtén retroalimentación inmediata y mejora tu rendimiento académico.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/exam">
                <Button variant="hero" size="xl">
                  <Play className="h-5 w-5 mr-2" />
                  Iniciar Simulación
                </Button>
              </Link>
              <Link to="/admin">
                <Button variant="outline-primary" size="xl">
                  <Settings className="h-5 w-5 mr-2" />
                  Panel Admin
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            ¿Cómo funciona?
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <FeatureCard
              icon={<Shuffle className="h-8 w-8" />}
              title="Preguntas Aleatorias"
              description="Las preguntas se seleccionan de forma aleatoria del banco de preguntas configurado."
            />
            <FeatureCard
              icon={<CheckCircle className="h-8 w-8" />}
              title="Calificación Instantánea"
              description="Obtén tu resultado inmediatamente al finalizar el examen."
            />
            <FeatureCard
              icon={<BarChart3 className="h-8 w-8" />}
              title="Retroalimentación Detallada"
              description="Revisa qué preguntas fallaste y cuál era la respuesta correcta."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto bg-card rounded-2xl p-10 shadow-lg border border-border">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              ¿Listo para comenzar?
            </h2>
            <p className="text-muted-foreground mb-8">
              No necesitas registrarte. Comienza tu simulación ahora mismo.
            </p>
            <Link to="/exam">
              <Button variant="hero" size="lg">
                <Play className="h-5 w-5 mr-2" />
                Comenzar Examen
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          © 2024 ExamSim - Sistema de Simulación de Exámenes
        </div>
      </footer>
    </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => (
  <div className="bg-background rounded-xl p-6 border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-slide-up">
    <div className="inline-flex p-3 rounded-lg bg-primary/10 text-primary mb-4">
      {icon}
    </div>
    <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

export default Index;