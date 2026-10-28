import { create } from "zustand";
import supabaseCliente from "../supabase/supabase";
import { persist } from "zustand/middleware";

export const usePreguntasSubmateriaStore = create(
  persist(
    (set, get) => ({
      preguntasSubmaterias: [],
      indiceDeLaPreguntaActual: 0,
      cargarSubmaterias: async (filtro) => {
        const { submateria, dificultad } = filtro;
        try {
          const { data, error } = await supabaseCliente.rpc(
            "obtener_preguntas_por_submateria_y_nivel",
            {
              submateria_filtro: submateria,
              nivel_filtro: dificultad,
            }
          );
          if (error) throw error;
          const preguntasRandom = data
            .sort(() => Math.random() - 0.5)
            .slice(0, 10);
          set({ preguntasSubmaterias: preguntasRandom });
        } catch (error) {
          console.log("Error al cargar submaterias:");
          console.log(error);
          set({ preguntasSubmaterias: [] });
        }
      },
      avanzarALaSiguientePregunta: () => {
        const { preguntasSubmaterias, indiceDeLaPreguntaActual } = get();
        if (indiceDeLaPreguntaActual < preguntasSubmaterias.length - 1) {
          set({ indiceDeLaPreguntaActual: indiceDeLaPreguntaActual + 1 });
        }
      },
      reiniciarExamen: () => {
        set({ indiceDeLaPreguntaActual: 0 });
        set({ preguntasSubmaterias: [] });
      },
    }),
    {
      name: "preguntas-submateria",
    }
  )
);
