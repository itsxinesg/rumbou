import { create } from "zustand";
import supabaseCliente from "../supabase/supabase";
import { persist } from "zustand/middleware";

export const useSimulacroStore = create(
  persist(
    (set, get) => ({
      preguntasSimulacro: [],
      indiceDeLaPreguntaActual: 0,
      // 1. NUEVO: Estado para guardar las respuestas (clave: indice, valor: id_opcion)
      respuestasUsuario: {},
      cargarPreguntasSimulacro: async (filtro) => {
        const { universidadId, periodo } = filtro;
        try {
          const { data, error } = await supabaseCliente.rpc(
            "obtener_preguntas_por_universidad_y_periodo",
            {
              universidad_filtro: universidadId,
              periodo_filtro: periodo,
            }
          );
          if (error) throw error;
          set({ preguntasSimulacro: data });
        } catch (error) {
          console.log("Error al cargar las preguntas del simulacro:");
          console.log(error);
          set({ preguntasSimulacro: [] });
        }
      },
      // 2. NUEVO: Función para saltar a cualquier pregunta
      irAPregunta: (indice) => {
        set({ indiceDeLaPreguntaActual: indice });
      },
      // 3. NUEVO: Función para guardar la selección del usuario en tiempo real
      marcarRespuestaUsuario: (indice, idOpcion) => {
        set((state) => ({
          respuestasUsuario: {
            ...state.respuestasUsuario,
            [indice]: idOpcion,
          },
        }));
      },
      avanzarALaSiguientePregunta: () => {
        const { preguntasSimulacro, indiceDeLaPreguntaActual } = get();
        if (indiceDeLaPreguntaActual < preguntasSimulacro.length - 1) {
          set({ indiceDeLaPreguntaActual: indiceDeLaPreguntaActual + 1 });
        }
      },
      // 4. NUEVO: Función para retroceder
      retrocederPregunta: () => {
        const { indiceDeLaPreguntaActual } = get();
        if (indiceDeLaPreguntaActual > 0) {
          set({ indiceDeLaPreguntaActual: indiceDeLaPreguntaActual - 1 });
        }
      },
      reiniciarExamen: () => {
        set({
          indiceDeLaPreguntaActual: 0,
          preguntasSimulacro: [],
          respuestasUsuario: {},
        });
      },
    }),
    {
      name: "simulacro-examen",
    }
  )
);
