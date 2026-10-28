import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useExamenStore } from "./examen.store";
import { useAuthStore } from "./auth.store";

export const useResultadoExamenStore = create(
  persist(
    (set, get) => ({
      respuestas: [],
      datosExamen: {},
      correctas: 0,
      incorrectas: 0,
      noRespondidas: 0,
      guardando: false,
      error: null,
      guardarRespuesta: (respuesta) => {
        const { respuestas } = get();
        const nuevasRespuestas = [...respuestas, respuesta];
        set({ respuestas: nuevasRespuestas });
      },
      guardarDatosExamen: (datos) => {
        set({ datosExamen: datos });
      },
      guardarCorrectas: () => {
        const { correctas } = get();
        set({ correctas: correctas + 1 });
      },
      guardarIncorrectas: () => {
        const { incorrectas } = get();
        set({ incorrectas: incorrectas + 1 });
      },
      guardarNoRespondidas: () => {
        const { noRespondidas } = get();
        set({ noRespondidas: noRespondidas + 1 });
      },
      // Nueva función para guardar en Supabase
      guardarExamenEnSupabase: async (datosExamenConfig) => {
        set({ guardando: true, error: null });

        try {
          const { correctas, incorrectas, respuestas } = get();
          const { userProfile } = useAuthStore.getState();

          // Verificar que el usuario esté autenticado
          if (!userProfile.estado || !userProfile.id_usuario) {
            throw new Error(
              "Usuario no autenticado. Inicia sesión para guardar el examen."
            );
          }

          // Calcular no respondidas
          const totalRespondidas = correctas + incorrectas;
          const cantidadNoRespondidas =
            datosExamenConfig.numeroTotalPreguntas - totalRespondidas;

          // Usar el examenStore para guardar en Supabase
          const examenStore = useExamenStore.getState();
          console.log(userProfile);
          const resultado = await examenStore.guardarExamenCompleto(
            {
              ...datosExamenConfig,
              correctas: correctas,
              incorrectas: incorrectas,
              noRespondidas: cantidadNoRespondidas,
            },
            respuestas,
            userProfile.id_usuario
          );

          if (resultado.success) {
            set({
              guardando: false,
              datosExamen: {
                ...datosExamenConfig,
                correctas: correctas,
                incorrectas: incorrectas,
                noRespondidas: cantidadNoRespondidas,
                examenId: resultado.examenId,
              },
            });
          } else {
            throw new Error(resultado.error);
          }

          return resultado;
        } catch (error) {
          console.error("Error guardando examen en Supabase:", error);
          set({
            guardando: false,
            error: error.message,
          });
          return { success: false, error };
        }
      },
      limpiarResultados: () => {
        set({
          respuestas: [],
          correctas: 0,
          incorrectas: 0,
          noRespondidas: 0,
        });
      },
    }),
    {
      name: "resultado-simulacro",
    }
  )
);
