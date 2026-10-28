import supabaseCliente from "../supabase/supabase";

/**
 * Fetch all materias
 * @returns {Promise<Array>} materias
 */
export async function fetchMaterias() {
  try {
    const { data, error } = await supabaseCliente.from("materias").select("*");
    if (error) {
      console.log("error en if fetch materias: ");
      console.log(error);
      throw error;
    }
    return data || [];
  } catch (err) {
    console.log("error en catch fetch Materias:");
    console.log(err);
    throw err;
  }
}

/**
 * Fetch submaterias for a given materia id
 * @param {string|number} materiaId
 * @returns {Promise<Array>} sub_materias
 */
export async function fetchSubMaterias(materiaId) {
  if (!materiaId) return [];
  try {
    const { data, error } = await supabaseCliente
      .from("sub_materias")
      .select("*")
      .eq("materia_id", materiaId);
    if (error) {
      console.log("error en if fetch submaterias: ");
      console.log(error);
      throw error;
    }
    return data || [];
  } catch (err) {
    console.log("error en catch fetch submaterias:");
    console.log(err);
    throw err;
  }
}

/**
 * Fetch preguntas PAGINADAS (Solo trae un pedacito cada vez)
 * @param {number} page - Número de página actual (empieza en 1)
 * @param {number} limit - Cuántas preguntas por página (ej. 8)
 */
export async function fetchPreguntas(page = 1, limit = 8) {
  try {
    // Calculamos el rango exacto para Supabase
    // Si page=1, range es 0-7. Si page=2, range es 8-15.
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    console.log(`🔍 Cargando página ${page} (índices ${from} al ${to})...`);

    const { data, error, count } = await supabaseCliente
      .from("preguntas")
      .select(
        `
        id_pregunta,
        enunciado,
        nivel,
        grafico_url,
        sub_materias (
          id_sub_materia,
          nombre,
          materias (
            id_materia,
            nombre
          )
        ),
        opciones (
          id_opcion
        )
      `,
        { count: "exact" } // IMPORTANTE: Esto nos dice que hay 6000 en total, aunque solo bajemos 8
      )
      .order("id_pregunta", { ascending: false }) // Las más nuevas primero
      .range(from, to);

    if (error) {
      console.log("❌ Error en fetchPreguntas:", error);
      throw error;
    }

    // Devolvemos los datos (8 items) y el conteo total (6000)
    return { data: data || [], count: count || 0 };
  } catch (err) {
    console.log("💥 Error fatal en fetchPreguntas:", err);
    throw err;
  }
}

/**
 * Fetch a single pregunta by id with related sub_materias, materias and opciones
 * @param {number|string} id
 */
export async function fetchPreguntaById(id) {
  if (!id) return null;
  try {
    const { data, error } = await supabaseCliente
      .from("preguntas")
      .select(
        `
      id_pregunta,
      enunciado,
      nivel,
      grafico_url,
      sub_materias (
        id_sub_materia,
        nombre,
        materias (
          id_materia,
          nombre
        )
      ),
      opciones (
        id_opcion,
        texto_opcion,
        es_correcta
      )
    `
      )
      .eq("id_pregunta", id)
      .order("id_pregunta", { ascending: true })
      .single();

    if (error) {
      console.log("Error en el IF de fecthPreguntaById");
      console.log(error);
      throw error;
    }
    return data || null;
  } catch (err) {
    console.log("Error en el CATCH de fecthPreguntaById");
    console.log(err);
    throw err;
  }
}
