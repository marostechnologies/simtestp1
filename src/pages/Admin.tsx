import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCategories } from "@/hooks/useCategories";
import { useQuestions } from "@/hooks/useQuestions";
import { useExamConfigs } from "@/hooks/useExamConfigs";
import { BookOpen, Home, FolderOpen, FileQuestion, Settings } from "lucide-react";
import CategoriesTab from "@/components/admin/CategoriesTab";
import QuestionsTab from "@/components/admin/QuestionsTab";
import ExamConfigTab from "@/components/admin/ExamConfigTab";

const Admin = () => {
  const { data: categories = [] } = useCategories();
  const { data: questions = [] } = useQuestions();
  const { data: examConfigs = [] } = useExamConfigs();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl gradient-primary">
                <BookOpen className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Panel de Administración</h1>
                <p className="text-sm text-muted-foreground">Gestiona preguntas y exámenes</p>
              </div>
            </div>
            <Link to="/">
              <Button variant="outline" size="sm">
                <Home className="h-4 w-4 mr-2" />
                Volver al Inicio
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard
            icon={<FolderOpen className="h-5 w-5" />}
            label="Categorías"
            value={categories.length}
            color="primary"
          />
          <StatCard
            icon={<FileQuestion className="h-5 w-5" />}
            label="Preguntas"
            value={questions.length}
            color="success"
          />
          <StatCard
            icon={<Settings className="h-5 w-5" />}
            label="Exámenes"
            value={examConfigs.length}
            color="warning"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="questions" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="categories">Categorías</TabsTrigger>
            <TabsTrigger value="questions">Preguntas</TabsTrigger>
            <TabsTrigger value="exams">Configuración</TabsTrigger>
          </TabsList>

          <TabsContent value="categories">
            <CategoriesTab />
          </TabsContent>

          <TabsContent value="questions">
            <QuestionsTab />
          </TabsContent>

          <TabsContent value="exams">
            <ExamConfigTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: "primary" | "success" | "warning";
}

const StatCard = ({ icon, label, value, color }: StatCardProps) => {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
  };

  return (
    <Card className="p-4 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colorClasses[color]}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </Card>
  );
};

export default Admin;
