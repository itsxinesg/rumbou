import { create } from "zustand";
import supabaseCliente from "../supabase/supabase";

export const useExamenStore = create((set, get) => ({
  // Estado
  loading: false,
  error: null,
  ultimoExamenId: null,

  // Actions
  guardarExamenCompleto: async (datosExamen, respuestas, usuarioId) => {
    set({ loading: true, error: null });

    try {
      // 1. Obtener o crear el modo del examen
      const modoId = await get().obtenerModoId(
        datosExamen.modo || "Entrenamiento"
      );

      // 2. Crear el registro principal del examen
      const { data: examen, error: errorExamen } = await supabaseCliente
        .from("examenes")
        .insert({
          usuario_id: usuarioId,
          modo_id: modoId,
          total_correctas: datosExamen.correctas || 0,
          total_incorrectas: datosExamen.incorrectas || 0,
          total_norespondidas: datosExamen.noRespondidas || 0,
          fecha: new Date().toISOString(),
        })
        .select()
        .single();

      if (errorExamen) throw errorExamen;

      // 3. Guardar los detalles de cada pregunta
      const detallesExamen = respuestas.map((respuesta) => ({
        examen_id: examen.id_examen,
        pregunta_id: respuesta.id_pregunta,
        id_opcion_marcada: respuesta.opcion_seleccionada_id,
        es_correcta: respuesta.opcion_seleccionada_es_correcta,
      }));

      const { error: errorDetalles } = await supabaseCliente
        .from("details_examenes")
        .insert(detallesExamen);

      if (errorDetalles) throw errorDetalles;

      set({
        loading: false,
        ultimoExamenId: examen.id_examen,
      });

      return { success: true, examenId: examen.id_examen };
    } catch (error) {
      console.error("Error guardando examen:", error);
      set({ loading: false, error: error.message });
      return { success: false, error };
    }
  },

  obtenerModoId: async (nombreModo) => {
    try {
      const { data, error } = await supabaseCliente
        .from("modos")
        .select("id_modo")
        .eq("nombre", nombreModo)
        .single();

      if (error) {
        console.warn("Modo no encontrado, usando modo por defecto");
        return 1; // Modo por defecto
      }

      return data.id_modo;
    } catch (error) {
      console.error("Error obteniendo modo:", error);
      return 1;
    }
  },

  limpiarEstado: () => {
    set({ loading: false, error: null, ultimoExamenId: null });
  },
}));
