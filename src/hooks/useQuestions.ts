import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Option {
  id: string;
  question_id: string;
  text: string;
  is_correct: boolean;
}

export interface Question {
  id: string;
  text: string;
  category_id: string;
  created_at: string;
  options: Option[];
}

export const useQuestions = () => {
  return useQuery({
    queryKey: ["questions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("questions")
        .select(`
          *,
          options (*)
        `)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Question[];
    },
  });
};

export const useCreateQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      text,
      category_id,
      options,
    }: {
      text: string;
      category_id: string;
      options: { text: string; is_correct: boolean }[];
    }) => {
      // Create question
      const { data: question, error: questionError } = await supabase
        .from("questions")
        .insert([{ text, category_id }])
        .select()
        .single();

      if (questionError) throw questionError;

      // Create options
      const optionsWithQuestionId = options.map((opt) => ({
        ...opt,
        question_id: question.id,
      }));

      const { error: optionsError } = await supabase
        .from("options")
        .insert(optionsWithQuestionId);

      if (optionsError) throw optionsError;

      return question;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      toast.success("Pregunta creada");
    },
    onError: (error) => {
      toast.error("Error al crear pregunta: " + error.message);
    },
  });
};

export const useUpdateQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      text,
      category_id,
      options,
    }: {
      id: string;
      text: string;
      category_id: string;
      options: { id?: string; text: string; is_correct: boolean }[];
    }) => {
      // Update question
      const { error: questionError } = await supabase
        .from("questions")
        .update({ text, category_id })
        .eq("id", id);

      if (questionError) throw questionError;

      // Delete old options and insert new ones
      const { error: deleteError } = await supabase
        .from("options")
        .delete()
        .eq("question_id", id);

      if (deleteError) throw deleteError;

      const newOptions = options.map((opt) => ({
        text: opt.text,
        is_correct: opt.is_correct,
        question_id: id,
      }));

      const { error: insertError } = await supabase
        .from("options")
        .insert(newOptions);

      if (insertError) throw insertError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      toast.success("Pregunta actualizada");
    },
    onError: (error) => {
      toast.error("Error al actualizar: " + error.message);
    },
  });
};

export const useDeleteQuestion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("questions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["questions"] });
      toast.success("Pregunta eliminada");
    },
    onError: (error) => {
      toast.error("Error al eliminar: " + error.message);
    },
  });
};
