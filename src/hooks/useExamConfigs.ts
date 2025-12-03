import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface ExamConfig {
  id: string;
  name: string;
  category_ids: string[];
  question_count: number;
  is_active: boolean;
  created_at: string;
}

export const useExamConfigs = () => {
  return useQuery({
    queryKey: ["exam_configs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exam_configs")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as ExamConfig[];
    },
  });
};

export const useActiveExamConfig = () => {
  return useQuery({
    queryKey: ["active_exam_config"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exam_configs")
        .select("*")
        .eq("is_active", true)
        .maybeSingle();

      if (error) throw error;
      return data as ExamConfig | null;
    },
  });
};

export const useCreateExamConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (config: {
      name: string;
      category_ids: string[];
      question_count: number;
      is_active?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("exam_configs")
        .insert([config])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exam_configs"] });
      queryClient.invalidateQueries({ queryKey: ["active_exam_config"] });
      toast.success("Configuración creada");
    },
    onError: (error) => {
      toast.error("Error al crear configuración: " + error.message);
    },
  });
};

export const useUpdateExamConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string;
      name?: string;
      category_ids?: string[];
      question_count?: number;
      is_active?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("exam_configs")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exam_configs"] });
      queryClient.invalidateQueries({ queryKey: ["active_exam_config"] });
      toast.success("Configuración actualizada");
    },
    onError: (error) => {
      toast.error("Error al actualizar: " + error.message);
    },
  });
};

export const useDeleteExamConfig = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("exam_configs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exam_configs"] });
      queryClient.invalidateQueries({ queryKey: ["active_exam_config"] });
      toast.success("Configuración eliminada");
    },
    onError: (error) => {
      toast.error("Error al eliminar: " + error.message);
    },
  });
};
