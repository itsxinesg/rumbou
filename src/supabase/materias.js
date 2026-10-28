import supabaseCliente from "./supabase";

// Fetch all subjects with their sub-subjects
export const getAllMateriasWithSubmaterias = async () => {
  try {
    const { data, error } = await supabaseCliente.from("materias").select(`
      id_materia,
      nombre,
      sub_materias (
        id_sub_materia,
        nombre,
        materia_id
      )
    `);
    if (error) {
      console.error("Error fetching materias with submaterias:", error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log("Error al obtener materias con submaterias desde materias.js:");
    console.log(error);
    throw error.message;
  }
};

// Insert a new subject
export const insertMateria = async (nombre) => {
  try {
    const { data, error } = await supabaseCliente
      .from("materias")
      .insert([{ nombre }])
      .select();
    if (error) {
      console.error("Error inserting materia:", error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log("Error al insertar la materia desde materias.js:");
    console.log(error);
    throw error.message;
  }
};

// Update a subject
export const updateMateria = async (id_materia, nombre) => {
  try {
    const { data, error } = await supabaseCliente
      .from("materias")
      .update({ nombre })
      .eq("id_materia", id_materia)
      .select();
    if (error) {
      console.error("Error updating materia:", error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log("Error al actualizar la materia desde materias.js:");
    console.log(error);
    throw error.message;
  }
};

// Delete a subject
export const deleteMateria = async (id_materia) => {
  try {
    // First, delete related sub-materias
    const { error: subError } = await supabaseCliente
      .from("sub_materias")
      .delete()
      .eq("materia_id", id_materia);

    if (subError) {
      console.error("Error al eliminar sub-materias:", subError);
      throw new Error(subError.message);
    }

    // Then, delete the materia
    const { data, error } = await supabaseCliente
      .from("materias")
      .delete()
      .eq("id_materia", id_materia)
      .select();

    if (error) {
      console.error("Error al eliminar la materia:", error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log(
      "Error al eliminar la materia y submaterias desde materias.js:"
    );
    console.log(error);
    throw new Error(error.message);
  }
};

// Insert a new sub-subject
export const insertSubmateria = async (nombre, materia_id) => {
  try {
    const { data, error } = await supabaseCliente
      .from("sub_materias")
      .insert([{ nombre, materia_id }])
      .select();
    if (error) {
      console.log("Error inserting submateria:");
      console.log(error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log("Error al insertar la submateria desde materias.js:");
    console.log(error);
    throw new Error(error.message);
  }
};

// Update a sub-subject
export const updateSubmateria = async (id_sub_materia, nombre) => {
  try {
    const { data, error } = await supabaseCliente
      .from("sub_materias")
      .update({ nombre })
      .eq("id_sub_materia", id_sub_materia)
      .select();
    if (error) {
      console.error("Error updating submateria:", error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log("Error al actualizar la submateria desde materias.js:");
    console.log(error);
    throw new Error(error.message);
  }
};

// Delete a sub-subject
export const deleteSubmateria = async (id_sub_materia) => {
  try {
    const { data, error } = await supabaseCliente
      .from("sub_materias")
      .delete()
      .eq("id_sub_materia", id_sub_materia)
      .select();
    if (error) {
      console.error("Error deleting submateria:", error);
      throw new Error(error.message);
    }
    return data;
  } catch (error) {
    console.log("Error al eliminar la submateria desde materias.js:");
    console.log(error);
    throw new Error(error.message);
  }
};
