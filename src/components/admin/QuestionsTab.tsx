import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useCategories } from "@/hooks/useCategories";
import { useQuestions, useCreateQuestion, useUpdateQuestion, useDeleteQuestion, Question } from "@/hooks/useQuestions";
import { Plus, Pencil, Trash2, FileQuestion, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface FormOption {
  id: string;
  text: string;
  is_correct: boolean;
}

const defaultOptions: FormOption[] = [
  { id: "a", text: "", is_correct: true },
  { id: "b", text: "", is_correct: false },
  { id: "c", text: "", is_correct: false },
  { id: "d", text: "", is_correct: false },
];

const QuestionsTab = () => {
  const { data: categories = [] } = useCategories();
  const { data: questions = [], isLoading } = useQuestions();
  const createQuestion = useCreateQuestion();
  const updateQuestion = useUpdateQuestion();
  const deleteQuestion = useDeleteQuestion();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  
  const [formData, setFormData] = useState({
    text: "",
    category_id: "",
    options: defaultOptions,
    correctOptionId: "a",
  });

  const resetForm = () => {
    setFormData({
      text: "",
      category_id: categories[0]?.id || "",
      options: defaultOptions.map((o, i) => ({ ...o, is_correct: i === 0 })),
      correctOptionId: "a",
    });
    setEditingQuestion(null);
  };

  const handleOpenDialog = (question?: Question) => {
    if (question) {
      setEditingQuestion(question);
      const mappedOptions = question.options.map((o, index) => ({
        id: String.fromCharCode(97 + index),
        text: o.text,
        is_correct: o.is_correct,
      }));
      const correctOption = mappedOptions.find((o) => o.is_correct);
      setFormData({
        text: question.text,
        category_id: question.category_id,
        options: mappedOptions,
        correctOptionId: correctOption?.id || "a",
      });
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleOptionChange = (index: number, text: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], text };
    setFormData({ ...formData, options: newOptions });
  };

  const handleCorrectOptionChange = (optionId: string) => {
    const newOptions = formData.options.map((o) => ({
      ...o,
      is_correct: o.id === optionId,
    }));
    setFormData({ ...formData, options: newOptions, correctOptionId: optionId });
  };

  const handleSubmit = () => {
    if (!formData.text.trim()) {
      toast.error("El enunciado es requerido");
      return;
    }
    if (!formData.category_id) {
      toast.error("Selecciona una categoría");
      return;
    }
    if (formData.options.some((o) => !o.text.trim())) {
      toast.error("Todas las opciones deben tener texto");
      return;
    }

    const optionsData = formData.options.map((o) => ({
      text: o.text,
      is_correct: o.is_correct,
    }));

    if (editingQuestion) {
      updateQuestion.mutate({
        id: editingQuestion.id,
        text: formData.text,
        category_id: formData.category_id,
        options: optionsData,
      });
    } else {
      createQuestion.mutate({
        text: formData.text,
        category_id: formData.category_id,
        options: optionsData,
      });
    }

    setIsDialogOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    deleteQuestion.mutate(id);
  };

  const filteredQuestions = filterCategory === "all"
    ? questions
    : questions.filter((q) => q.category_id === filterCategory);

  const getCategoryName = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.name || "Sin categoría";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-lg font-semibold text-foreground">Banco de Preguntas</h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filtrar por categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva
          </Button>
        </div>
      </div>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingQuestion ? "Editar Pregunta" : "Nueva Pregunta"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="category">Categoría</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="text">Enunciado de la pregunta</Label>
              <Textarea
                id="text"
                value={formData.text}
                onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                placeholder="Escribe el enunciado de la pregunta..."
                rows={3}
              />
            </div>

            <div className="space-y-4">
              <Label>Opciones de respuesta</Label>
              <p className="text-sm text-muted-foreground">
                Selecciona la respuesta correcta haciendo clic en el círculo
              </p>
              <RadioGroup
                value={formData.correctOptionId}
                onValueChange={handleCorrectOptionChange}
              >
                {formData.options.map((option, index) => (
                  <div
                    key={option.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors"
                  >
                    <RadioGroupItem value={option.id} id={option.id} />
                    <span className="font-medium text-muted-foreground w-6">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    <Input
                      value={option.text}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Opción ${String.fromCharCode(65 + index)}`}
                      className="flex-1"
                    />
                    {option.id === formData.correctOptionId && (
                      <CheckCircle className="h-5 w-5 text-success" />
                    )}
                  </div>
                ))}
              </RadioGroup>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={createQuestion.isPending || updateQuestion.isPending}>
              {(createQuestion.isPending || updateQuestion.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {editingQuestion ? "Guardar cambios" : "Crear pregunta"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Questions List */}
      {filteredQuestions.length === 0 ? (
        <Card className="p-8 text-center">
          <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">Sin preguntas</h3>
          <p className="text-muted-foreground mb-4">
            {categories.length === 0
              ? "Primero crea una categoría para poder agregar preguntas."
              : "Crea tu primera pregunta para el banco de preguntas."}
          </p>
          {categories.length > 0 && (
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Crear pregunta
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredQuestions.map((question, index) => {
            const correctOption = question.options.find((o) => o.is_correct);
            return (
              <Card key={question.id} className="p-4">
                <div className="flex items-start gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-sm font-medium text-secondary-foreground">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded mb-2">
                          {getCategoryName(question.category_id)}
                        </span>
                        <p className="text-foreground font-medium">{question.text}</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          <span className="text-success font-medium">Correcta:</span>{" "}
                          {correctOption?.text}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(question)}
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
                              <AlertDialogTitle>¿Eliminar pregunta?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción no se puede deshacer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(question.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default QuestionsTab;
