import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useCategories } from "@/hooks/useCategories";
import { useQuestions, Question, Option } from "@/hooks/useQuestions";
import { useActiveExamConfig, ExamConfig } from "@/hooks/useExamConfigs";
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, Home, RotateCcw, Trophy, BookOpen, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExamQuestion extends Question {
  selectedOptionId?: string;
  shuffledOptions: Option[];
}

interface ExamResult {
  totalQuestions: number;
  correctAnswers: number;
  percentage: number;
  questions: ExamQuestion[];
}

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

type ExamPhase = "start" | "exam" | "result";

const Exam = () => {
  const { data: allQuestions = [], isLoading: questionsLoading } = useQuestions();
  const { data: categories = [] } = useCategories();
  const { data: config, isLoading: configLoading } = useActiveExamConfig();
  
  const [phase, setPhase] = useState<ExamPhase>("start");
  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);

  const isLoading = questionsLoading || configLoading;

  const startExam = () => {
    if (!config) return;

    // Filtrar preguntas por categorías seleccionadas
    const availableQuestions = allQuestions.filter((q) =>
      config.category_ids.includes(q.category_id)
    );

    // Seleccionar preguntas aleatorias
    const shuffledQuestions = shuffleArray(availableQuestions);
    const selectedQuestions = shuffledQuestions.slice(0, config.question_count);

    // Preparar preguntas con opciones aleatorias
    const preparedQuestions: ExamQuestion[] = selectedQuestions.map((q) => ({
      ...q,
      shuffledOptions: shuffleArray(q.options),
      selectedOptionId: undefined,
    }));

    setExamQuestions(preparedQuestions);
    setCurrentIndex(0);
    setPhase("exam");
  };

  const selectOption = (optionId: string) => {
    setExamQuestions((prev) =>
      prev.map((q, i) =>
        i === currentIndex ? { ...q, selectedOptionId: optionId } : q
      )
    );
  };

  const nextQuestion = () => {
    if (currentIndex < examQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const finishExam = () => {
    const correctAnswers = examQuestions.filter((q) => {
      const correctOption = q.options.find((o) => o.is_correct);
      return q.selectedOptionId === correctOption?.id;
    }).length;

    setResult({
      totalQuestions: examQuestions.length,
      correctAnswers,
      percentage: Math.round((correctAnswers / examQuestions.length) * 100),
      questions: examQuestions,
    });
    setPhase("result");
  };

  const resetExam = () => {
    setPhase("start");
    setExamQuestions([]);
    setCurrentIndex(0);
    setResult(null);
  };

  const currentQuestion = examQuestions[currentIndex];
  const progress = examQuestions.length > 0 
    ? ((currentIndex + 1) / examQuestions.length) * 100 
    : 0;
  const allAnswered = examQuestions.every((q) => q.selectedOptionId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (phase === "start") {
    return <StartScreen config={config} categories={categories} onStart={startExam} />;
  }

  if (phase === "result" && result) {
    return <ResultScreen result={result} categories={categories} onReset={resetExam} />;
  }

  const categoryName = categories.find((c) => c.id === currentQuestion?.category_id)?.name;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <Home className="h-4 w-4 mr-2" />
                Inicio
              </Button>
            </Link>
            <span className="text-sm font-medium text-muted-foreground">
              Pregunta {currentIndex + 1} de {examQuestions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="p-6 md:p-8 mb-6 animate-scale-in">
          {categoryName && (
            <span className="inline-block px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full mb-4">
              {categoryName}
            </span>
          )}
          <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-6">
            {currentQuestion?.text}
          </h2>

          <div className="space-y-3">
            {currentQuestion?.shuffledOptions.map((option, index) => (
              <OptionButton
                key={option.id}
                option={option}
                index={index}
                isSelected={currentQuestion.selectedOptionId === option.id}
                onSelect={() => selectOption(option.id)}
              />
            ))}
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={prevQuestion}
            disabled={currentIndex === 0}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Anterior
          </Button>

          {currentIndex === examQuestions.length - 1 ? (
            <Button
              variant="success"
              onClick={finishExam}
              disabled={!allAnswered}
            >
              Finalizar Examen
              <CheckCircle className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={nextQuestion}>
              Siguiente
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>

        {/* Question Navigator */}
        <div className="mt-8 p-4 bg-card rounded-xl border border-border">
          <p className="text-sm font-medium text-muted-foreground mb-3">
            Navegación rápida
          </p>
          <div className="flex flex-wrap gap-2">
            {examQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={cn(
                  "w-10 h-10 rounded-lg text-sm font-medium transition-all",
                  i === currentIndex
                    ? "bg-primary text-primary-foreground"
                    : q.selectedOptionId
                    ? "bg-success/20 text-success border border-success/30"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface OptionButtonProps {
  option: Option;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}

const OptionButton = ({ option, index, isSelected, onSelect }: OptionButtonProps) => {
  const letters = ["A", "B", "C", "D", "E", "F"];
  
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all duration-200",
        isSelected
          ? "border-primary bg-primary/5 shadow-md"
          : "border-border hover:border-primary/50 hover:bg-secondary/50"
      )}
    >
      <span
        className={cn(
          "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center font-semibold transition-colors",
          isSelected
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground"
        )}
      >
        {letters[index]}
      </span>
      <span className="text-foreground">{option.text}</span>
    </button>
  );
};

interface StartScreenProps {
  config: ExamConfig | null | undefined;
  categories: { id: string; name: string }[];
  onStart: () => void;
}

const StartScreen = ({ config, categories, onStart }: StartScreenProps) => {
  if (!config) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Sin configuración
          </h2>
          <p className="text-muted-foreground mb-6">
            No hay exámenes activos. Contacta al administrador.
          </p>
          <Link to="/">
            <Button variant="outline">
              <Home className="h-4 w-4 mr-2" />
              Volver al Inicio
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const selectedCategories = categories.filter((c) =>
    config.category_ids.includes(c.id)
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-lg w-full p-8 animate-scale-in">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded-2xl gradient-primary mb-4">
            <BookOpen className="h-10 w-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {config.name}
          </h1>
          <p className="text-muted-foreground">
            Prepárate para iniciar tu simulación
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex justify-between items-center p-4 bg-secondary rounded-lg">
            <span className="text-muted-foreground">Número de preguntas</span>
            <span className="font-semibold text-foreground">{config.question_count}</span>
          </div>
          <div className="p-4 bg-secondary rounded-lg">
            <span className="text-muted-foreground block mb-2">Temas incluidos</span>
            <div className="flex flex-wrap gap-2">
              {selectedCategories.map((cat) => (
                <span
                  key={cat.id}
                  className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Link to="/" className="flex-1">
            <Button variant="outline" className="w-full">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
          </Link>
          <Button variant="hero" className="flex-1" onClick={onStart}>
            Comenzar
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </Card>
    </div>
  );
};

interface ResultScreenProps {
  result: ExamResult;
  categories: { id: string; name: string }[];
  onReset: () => void;
}

const ResultScreen = ({ result, categories, onReset }: ResultScreenProps) => {
  const isPassing = result.percentage >= 60;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="container max-w-3xl mx-auto">
        {/* Result Header */}
        <Card className="p-8 mb-8 text-center animate-scale-in">
          <div
            className={cn(
              "inline-flex p-4 rounded-2xl mb-4",
              isPassing ? "bg-success/20" : "bg-destructive/20"
            )}
          >
            {isPassing ? (
              <Trophy className="h-12 w-12 text-success" />
            ) : (
              <XCircle className="h-12 w-12 text-destructive" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {isPassing ? "¡Felicidades!" : "Sigue practicando"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {isPassing
              ? "Has aprobado el examen"
              : "No alcanzaste el puntaje mínimo"}
          </p>

          <div className="flex justify-center gap-8 mb-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-foreground">
                {result.percentage}%
              </div>
              <div className="text-sm text-muted-foreground">Puntuación</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-success">
                {result.correctAnswers}
              </div>
              <div className="text-sm text-muted-foreground">Correctas</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-destructive">
                {result.totalQuestions - result.correctAnswers}
              </div>
              <div className="text-sm text-muted-foreground">Incorrectas</div>
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <Link to="/">
              <Button variant="outline">
                <Home className="h-4 w-4 mr-2" />
                Inicio
              </Button>
            </Link>
            <Button variant="hero" onClick={onReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Intentar de nuevo
            </Button>
          </div>
        </Card>

        {/* Detailed Results */}
        <h2 className="text-xl font-bold text-foreground mb-4">
          Revisión de respuestas
        </h2>
        <div className="space-y-4">
          {result.questions.map((question, index) => {
            const correctOption = question.options.find((o) => o.is_correct);
            const selectedOption = question.options.find(
              (o) => o.id === question.selectedOptionId
            );
            const isCorrect = selectedOption?.is_correct;

            return (
              <Card
                key={question.id}
                className={cn(
                  "p-6 border-l-4",
                  isCorrect ? "border-l-success" : "border-l-destructive"
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                      isCorrect ? "bg-success/20" : "bg-destructive/20"
                    )}
                  >
                    {isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-success" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground mb-2">
                      {index + 1}. {question.text}
                    </p>
                    <div className="space-y-1 text-sm">
                      <p>
                        <span className="text-muted-foreground">Tu respuesta: </span>
                        <span
                          className={cn(
                            "font-medium",
                            isCorrect ? "text-success" : "text-destructive"
                          )}
                        >
                          {selectedOption?.text || "Sin responder"}
                        </span>
                      </p>
                      {!isCorrect && (
                        <p>
                          <span className="text-muted-foreground">
                            Respuesta correcta:{" "}
                          </span>
                          <span className="font-medium text-success">
                            {correctOption?.text}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Exam;
