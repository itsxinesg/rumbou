import { create } from "zustand";
import supabase from "../supabase/supabase";

export const usePreguntasStore = create((set) => ({
  preguntasExamen: [],
  preguntaActualIndex: 0,
  cargarPreguntas: async (filtro) => {
    const { materia } = filtro;
    try {
      const { data, error } = await supabase.rpc(
        "obtener_preguntas_por_materia",
        {
          materia_filtro: materia,
        }
      );
      if (error) throw error;
      const preguntasRandom = data.sort(() => Math.random() - 0.5).slice(0, 10);
      set({ preguntasExamen: preguntasRandom });
    } catch (error) {
      console.log("Error al cargar preguntas:");
      console.log(error);
      set({ preguntasExamen: [] });
    }
  },
}));
