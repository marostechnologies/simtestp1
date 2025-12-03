import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useCategories } from "@/hooks/useCategories";
import { useQuestions } from "@/hooks/useQuestions";
import { useExamConfigs, useCreateExamConfig, useUpdateExamConfig, useDeleteExamConfig, ExamConfig } from "@/hooks/useExamConfigs";
import { Plus, Pencil, Trash2, Settings, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

const ExamConfigTab = () => {
  const { data: categories = [] } = useCategories();
  const { data: questions = [] } = useQuestions();
  const { data: examConfigs = [], isLoading } = useExamConfigs();
  const createExamConfig = useCreateExamConfig();
  const updateExamConfig = useUpdateExamConfig();
  const deleteExamConfig = useDeleteExamConfig();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<ExamConfig | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    category_ids: [] as string[],
    question_count: 10,
    is_active: false,
  });

  const resetForm = () => {
    setFormData({
      name: "",
      category_ids: [],
      question_count: 10,
      is_active: false,
    });
    setEditingConfig(null);
  };

  const handleOpenDialog = (config?: ExamConfig) => {
    if (config) {
      setEditingConfig(config);
      setFormData({
        name: config.name,
        category_ids: config.category_ids,
        question_count: config.question_count,
        is_active: config.is_active,
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleCategoryToggle = (categoryId: string, checked: boolean) => {
    if (checked) {
      setFormData({ ...formData, category_ids: [...formData.category_ids, categoryId] });
    } else {
      setFormData({
        ...formData,
        category_ids: formData.category_ids.filter((id) => id !== categoryId),
      });
    }
  };

  const getAvailableQuestionsCount = () => {
    return questions.filter((q) => formData.category_ids.includes(q.category_id)).length;
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error("El nombre es requerido");
      return;
    }
    if (formData.category_ids.length === 0) {
      toast.error("Selecciona al menos una categoría");
      return;
    }
    if (formData.question_count < 1) {
      toast.error("El número de preguntas debe ser al menos 1");
      return;
    }

    const availableQuestions = getAvailableQuestionsCount();
    if (formData.question_count > availableQuestions) {
      toast.error(`Solo hay ${availableQuestions} preguntas disponibles en las categorías seleccionadas`);
      return;
    }

    if (editingConfig) {
      updateExamConfig.mutate({ id: editingConfig.id, ...formData });
    } else {
      createExamConfig.mutate(formData);
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    deleteExamConfig.mutate(id);
  };

  const handleToggleActive = (config: ExamConfig) => {
    updateExamConfig.mutate({ id: config.id, is_active: !config.is_active });
  };

  const getCategoryNames = (categoryIds: string[]) =>
    categories
      .filter((c) => categoryIds.includes(c.id))
      .map((c) => c.name)
      .join(", ");

  const getQuestionsInCategories = (categoryIds: string[]) =>
    questions.filter((q) => categoryIds.includes(q.category_id)).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Configuración de Exámenes</h2>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva Configuración
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingConfig ? "Editar Configuración" : "Nueva Configuración de Examen"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del examen</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Examen Final"
              />
            </div>

            <div className="space-y-3">
              <Label>Categorías a incluir</Label>
              {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No hay categorías disponibles. Crea una primero.
                </p>
              ) : (
                <div className="space-y-2">
                  {categories.map((category) => {
                    const questionCount = questions.filter(
                      (q) => q.category_id === category.id
                    ).length;
                    return (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Checkbox
                            id={category.id}
                            checked={formData.category_ids.includes(category.id)}
                            onCheckedChange={(checked) =>
                              handleCategoryToggle(category.id, checked as boolean)
                            }
                          />
                          <label
                            htmlFor={category.id}
                            className="text-sm font-medium cursor-pointer"
                          >
                            {category.name}
                          </label>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {questionCount} preguntas
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="questionCount">Número de preguntas</Label>
              <Input
                id="questionCount"
                type="number"
                min={1}
                max={getAvailableQuestionsCount() || 100}
                value={formData.question_count}
                onChange={(e) =>
                  setFormData({ ...formData, question_count: parseInt(e.target.value) || 1 })
                }
              />
              {formData.category_ids.length > 0 && (
                <p className="text-sm text-muted-foreground">
                  Disponibles: {getAvailableQuestionsCount()} preguntas en las categorías seleccionadas
                </p>
              )}
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <div>
                <Label htmlFor="is_active">Examen activo</Label>
                <p className="text-sm text-muted-foreground">
                  Los usuarios verán este examen en el simulador
                </p>
              </div>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={createExamConfig.isPending || updateExamConfig.isPending}>
              {(createExamConfig.isPending || updateExamConfig.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {editingConfig ? "Guardar cambios" : "Crear"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Info Alert */}
      <Card className="p-4 mb-6 bg-primary/5 border-primary/20">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-foreground font-medium">
              Exámenes activos
            </p>
            <p className="text-sm text-muted-foreground">
              El simulador público mostrará el primer examen marcado como activo.
              Las preguntas se seleccionarán aleatoriamente de las categorías configuradas.
            </p>
          </div>
        </div>
      </Card>

      {/* Configs List */}
      {examConfigs.length === 0 ? (
        <Card className="p-8 text-center">
          <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Sin configuraciones</h3>
          <p className="text-muted-foreground mb-4">
            Crea una configuración de examen para que los usuarios puedan realizar simulaciones.
          </p>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Crear configuración
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {examConfigs.map((config) => (
            <Card key={config.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-foreground">{config.name}</h3>
                    {config.is_active && (
                      <span className="px-2 py-0.5 text-xs font-medium bg-success/10 text-success rounded">
                        Activo
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>
                      <span className="font-medium">Categorías:</span>{" "}
                      {getCategoryNames(config.category_ids) || "Ninguna"}
                    </p>
                    <p>
                      <span className="font-medium">Preguntas:</span> {config.question_count} de{" "}
                      {getQuestionsInCategories(config.category_ids)} disponibles
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={config.is_active}
                    onCheckedChange={() => handleToggleActive(config)}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenDialog(config)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar configuración?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(config.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Eliminar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExamConfigTab;
