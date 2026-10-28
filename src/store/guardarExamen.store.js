import { create } from "zustand";
import supabase from "../supabase/supabase";

export const useGuardarPreguntasStore = create((set) => ({
  preguntasGuardadas: false,
  guardarPreguntas: async (preguntas, usuarioId) => {
    try {
      const { data, error } = await supabase.from("examen").insert(
        preguntas.map((pregunta) => ({
          ...pregunta,
          usuario_id: usuarioId,
        }))
      );
      if (error) throw error;
      set({ preguntasGuardadas: true });
    } catch (error) {
      console.error("Error al guardar preguntas:", error);
    }
  },
}));
