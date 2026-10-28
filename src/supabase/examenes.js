import { obtenerRolIdDelModo } from "../utils/obtenerElRolIdDelModo";
import supabaseCliente from "./supabase";

export const guardarExamenesEnSupabase = async (
  respuestas,
  datosExamen,
  usuarioId
) => {
  const idModo = obtenerRolIdDelModo(datosExamen.modo);
  try {
    // Lógica para guardar el examen en Supabase
    const { data, error } = await supabaseCliente
      .from("examenes")
      .insert([
        {
          usuario_id: usuarioId,
          modo_id: idModo,
          total_correctas: datosExamen.correctas,
          total_incorrectas: datosExamen.incorrectas,
          total_norespondidas: datosExamen.noRespondidas,
          fecha: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) {
      console.log(error);
      throw new Error(error.message);
    }

    const { error: detallesError } = await supabaseCliente
      .from("detalle_examenes")
      .insert(
        respuestas.map((respuesta) => ({
          examen_id: data.id_examen,
          pregunta_id: respuesta.id_pregunta,
          id_opcion_marcada: respuesta.opcion_seleccionada_id,
          es_correcta: respuesta.opcion_seleccionada_es_correcta,
        }))
      );

    if (detallesError) {
      console.log(detallesError);
      throw new Error(detallesError.message);
    }
  } catch (error) {
    console.error("Error al guardar examen:", error);
    throw error;
  }
};

export const obtenerExamenesDeSupabase = async (usuarioId) => {
  try {
    const { data, error } = await supabaseCliente
      .from("examenes")
      .select(
        `
        id_examen,
        fecha,
        total_correctas,
        total_incorrectas,
        total_norespondidas,
        modos( nombre ),
        detalle_examenes (
          es_correcta,
          preguntas (
            enunciado,
            nivel,
            sub_materias (
              nombre,
              materias (
                nombre
              )
            )
          )
        )
      `
      )
      .eq("usuario_id", usuarioId)
      .order("fecha", { ascending: false });

    if (error) {
      console.log(error);
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Error al obtener examenes:", error);
    throw error;
  }
};

export const obtenerExamenPorId = async (examenId) => {
  try {
    const { data, error } = await supabaseCliente
      .from("examenes")
      .select(
        `
        id_examen,
        fecha,
        total_correctas,
        total_incorrectas,
        total_norespondidas,
        detalle_examenes (
          id_opcion_marcada,
          es_correcta,
          preguntas (
            id_pregunta,
            enunciado,
            nivel,
            grafico_url,
            sub_materias (
              nombre,
              materias (
                nombre
              )
            ),
            opciones (
              id_opcion,
              texto_opcion,
              es_correcta
            )
          )
        )
      `
      )
      .eq("id_examen", examenId)
      .single();

    if (error) {
      // 💡 CRÍTICO: LANZAR EL ERROR para que TanStack Query lo capture.
      // Esto permite a Query entrar en el estado isError.
      throw new Error(error.message); // Lanza el error
    }

    return data;
  } catch (error) {
    console.log("Error al obtener el examen desde examenes.js:");
    console.log(error);
    throw error;
  }
};
