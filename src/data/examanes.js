import supabaseCliente from "../supabase/supabase";
import { obtenerRolIdDelModo } from "../utils/obtenerElRolIdDelModo";

export const guardarDatosExamenesDB = async (
  respuestas,
  correctas,
  incorrectas,
  noRespondidas,
  datosExamen,
  perfil
) => {
  if (perfil === null) {
    console.log("No usuario con sesión activa");
    return {
      success: false,
      mensaje: "No hay usuario con sesión activa",
    };
  }

  if (noRespondidas === respuestas.length) {
    console.log("No se han respondido preguntas");
    return {
      success: false,
      mensaje: "No se han respondido todas las preguntas",
    };
  }

  const modoId = obtenerRolIdDelModo(datosExamen.modo);

  let examenInsertado = null;

  try {
    const { data: dataExamen, error: examenError } = await supabaseCliente
      .from("examenes")
      .insert([
        {
          usuario_id: perfil.id_usuario,
          modo_id: modoId,
          total_correctas: correctas,
          total_incorrectas: incorrectas,
          total_norespondidas: noRespondidas,
          fecha: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (examenError) {
      console.error("Error al insertar examen:", examenError);
      throw new Error(`Error al insertar examen: ${examenError.message}`);
    }

    examenInsertado = dataExamen;

    const { data: dataDetalles, error: detallesError } = await supabaseCliente
      .from("detalle_examenes")
      .insert(
        respuestas.map((respuesta) => ({
          examen_id: dataExamen.id_examen,
          pregunta_id: respuesta.id_pregunta,
          id_opcion_marcada: respuesta.opcion_seleccionada_id,
          es_correcta: respuesta.opcion_seleccionada_es_correcta,
        }))
      );

    if (detallesError) {
      console.error("Error al insertar detalles:", detallesError);

      await eliminarExamenFallido(dataExamen.id_examen);

      throw new Error(`Error al insertar detalles: ${detallesError.message}`);
    }

    console.log("Se insertó todos los datos en supabase");
    return {
      success: true,
      mensaje: "Examen guardado exitosamente",
    };
  } catch (error) {
    console.error("Error completo al guardar examen:", error);

    if (examenInsertado) {
      await eliminarExamenFallido(examenInsertado.id_examen);
    }

    return {
      success: false,
      mensaje: "Error al guardar el examen. Por favor, inténtalo de nuevo.",
      error: error.message,
    };
  }
};

export const guardarDatosSimulacroDB = async (
  respuestas,
  correctas,
  incorrectas,
  noRespondidas,
  datosExamen,
  perfil
) => {
  if (perfil === null) {
    console.log("No usuario con sesión activa");
    return {
      success: false,
      mensaje: "No hay usuario con sesión activa",
    };
  }

  if (noRespondidas === respuestas.length) {
    console.log("No se han respondido preguntas");
    return {
      success: false,
      mensaje: "No se han respondido todas las preguntas",
    };
  }

  let simulacroInsertado = null;

  try {
    const { data: dataSimulacro, error: simulacroError } = await supabaseCliente
      .from("simulacros")
      .insert([
        {
          usuario_id: perfil.id_usuario,
          total_correctas: correctas,
          total_incorrectas: incorrectas,
          total_norespondidas: noRespondidas,
          fecha: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (simulacroError) {
      console.error("Error al insertar simulacro:", simulacroError);
      throw new Error(`Error al insertar simulacro: ${simulacroError.message}`);
    }

    simulacroInsertado = dataSimulacro;

    const { data: dataDetalles, error: detallesError } = await supabaseCliente
      .from("detalle_simulacros")
      .insert(
        respuestas.map((respuesta) => ({
          simulacro_id: dataSimulacro.id_simulacro,
          pregunta_id: respuesta.id_pregunta,
          id_opcion_marcada: respuesta.opcion_seleccionada_id,
          es_correcta: respuesta.opcion_seleccionada_es_correcta,
        }))
      );

    if (detallesError) {
      console.error("Error al insertar detalles:", detallesError);

      await eliminarSimulacroFallido(dataSimulacro.id_simulacro);

      throw new Error(`Error al insertar detalles: ${detallesError.message}`);
    }

    console.log("Se insertó todos los datos en supabase");
    return {
      success: true,
      mensaje: "Simulacro guardado exitosamente",
    };
  } catch (error) {
    console.error("Error completo al guardar simulacro:", error);

    if (simulacroInsertado) {
      await eliminarSimulacroFallido(simulacroInsertado.id_simulacro);
    }

    return {
      success: false,
      mensaje: "Error al guardar el simulacro. Por favor, inténtalo de nuevo.",
      error: error.message,
    };
  }
};

const eliminarExamenFallido = async (examenId) => {
  try {
    const { error: eliminarError } = await supabaseCliente
      .from("examenes")
      .delete()
      .eq("id_examen", examenId);

    if (eliminarError) {
      console.error("Error al eliminar examen tras fallo:", eliminarError);
      throw new Error(
        `No se pudo limpiar el examen fallido: ${eliminarError.message}`
      );
    }

    console.log(
      `Examen ${examenId} eliminado exitosamente tras error en detalles`
    );
  } catch (error) {
    console.error("Error crítico al eliminar examen fallido:", error);
  }
};

const eliminarSimulacroFallido = async (simulacroId) => {
  try {
    const { error: eliminarError } = await supabaseCliente
      .from("simulacros")
      .delete()
      .eq("id_simulacro", simulacroId);

    if (eliminarError) {
      console.error("Error al eliminar simulacro tras fallo:", eliminarError);
      throw new Error(
        `No se pudo limpiar el simulacro fallido: ${eliminarError.message}`
      );
    }

    console.log(
      `Simulacro ${simulacroId} eliminado exitosamente tras error en detalles`
    );
  } catch (error) {
    console.error("Error crítico al eliminar simulacro fallido:", error);
  }
};
