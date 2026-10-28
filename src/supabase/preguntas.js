import supabaseCliente from "./supabase";

export const insertPregunta = async ({
  enunciado,
  sub_materia_id,
  nivel,
  grafico_url = null,
  grafico_file = null,
  opciones = [],
}) => {
  try {
    // If a file was provided, upload it to storage and get URL
    if (grafico_file) {
      const uploadRes = await uploadImageToStorage(grafico_file);
      if (uploadRes && uploadRes.publicUrl) {
        grafico_url = uploadRes.publicUrl;
      }
    }

    const { data: preguntaData, error: pError } = await supabaseCliente
      .from("preguntas")
      .insert([
        {
          enunciado,
          sub_materia_id,
          nivel,
          grafico_url,
        },
      ])
      .select()
      .single();

    if (pError) {
      console.error("Error inserting pregunta:", pError);
      // Propagar el error para que las mutaciones lo reciban y puedan manejar re-auth si procede
      throw pError;
    }

    // insert opciones linked to pregunta
    if (opciones && opciones.length > 0) {
      const opcionesToInsert = opciones.map((op) => ({
        pregunta_id: preguntaData.id_pregunta,
        texto_opcion: op.texto_opcion,
        es_correcta: !!op.es_correcta,
      }));

      const { data: opcionesData, error: oError } = await supabaseCliente
        .from("opciones")
        .insert(opcionesToInsert)
        .select();

      if (oError) {
        console.error("Error inserting opciones:", oError);
        throw oError;
      }

      preguntaData.opciones = opcionesData;
    } else {
      preguntaData.opciones = [];
    }

    // fetch full pregunta with relations to return consistent shape
    const { data: fullPregunta } = await supabaseCliente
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
      .eq("id_pregunta", preguntaData.id_pregunta)
      .single();

    return fullPregunta || preguntaData;
  } catch (error) {
    console.error("insertPregunta error:", error);
    // Rethrow so caller (mutation) receives the rejection and can handle it (e.g., show toast or prompt relogin)
    throw error;
  }
};

export const updatePregunta = async ({
  id_pregunta,
  enunciado,
  sub_materia_id,
  nivel,
  grafico_url = null,
  grafico_file = null,
  opciones = [],
}) => {
  try {
    // If a new file is provided, upload it and set grafico_url. Also attempt to remove old image.
    if (grafico_file) {
      // fetch current pregunta to know previous grafico_url
      const { data: existing } = await supabaseCliente
        .from("preguntas")
        .select("grafico_url")
        .eq("id_pregunta", id_pregunta)
        .single();

      const uploadRes = await uploadImageToStorage(grafico_file);
      if (uploadRes && uploadRes.publicUrl) {
        grafico_url = uploadRes.publicUrl;
      }

      // delete previous image if it looks like a storage url
      if (existing?.grafico_url) {
        await deleteImageByUrl(existing.grafico_url);
      }
    }

    const { data: preguntaUpdated, error: upError } = await supabaseCliente
      .from("preguntas")
      .update({ enunciado, sub_materia_id, nivel, grafico_url })
      .eq("id_pregunta", id_pregunta)
      .select()
      .single();

    if (upError) {
      console.error("Error updating pregunta:", upError);
      throw upError;
    }

    // delete existing opciones
    const { error: delError } = await supabaseCliente
      .from("opciones")
      .delete()
      .eq("pregunta_id", id_pregunta);

    if (delError) {
      console.error("Error deleting old opciones:", delError);
      throw delError;
    }

    // insert new opciones
    if (opciones && opciones.length > 0) {
      const opcionesToInsert = opciones.map((op) => ({
        pregunta_id: id_pregunta,
        texto_opcion: op.texto_opcion,
        es_correcta: !!op.es_correcta,
      }));

      const { data: opcionesData, error: oError } = await supabaseCliente
        .from("opciones")
        .insert(opcionesToInsert)
        .select();

      if (oError) {
        console.error("Error inserting opciones:", oError);
        throw oError;
      }

      preguntaUpdated.opciones = opcionesData;
    } else {
      preguntaUpdated.opciones = [];
    }

    // fetch full pregunta with relations to return consistent shape
    const { data: fullPregunta } = await supabaseCliente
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
      .eq("id_pregunta", preguntaUpdated.id_pregunta)
      .single();

    return fullPregunta || preguntaUpdated;
  } catch (error) {
    console.error("updatePregunta error:", error);
    throw error;
  }
};

export const deletePregunta = async (id_pregunta) => {
  try {
    // fetch pregunta to know if it has grafico_url to delete from storage
    const { data: pregunta } = await supabaseCliente
      .from("preguntas")
      .select("grafico_url")
      .eq("id_pregunta", id_pregunta)
      .single();

    // delete opciones
    const { error: delOptsErr } = await supabaseCliente
      .from("opciones")
      .delete()
      .eq("pregunta_id", id_pregunta);

    if (delOptsErr) {
      console.error("Error deleting opciones:", delOptsErr);
      throw delOptsErr;
    }

    const { data, error } = await supabaseCliente
      .from("preguntas")
      .delete()
      .eq("id_pregunta", id_pregunta)
      .select();

    // if the pregunta had an image stored in the bucket, attempt to remove it
    if (pregunta?.grafico_url) {
      await deleteImageByUrl(pregunta.grafico_url);
    }

    if (error) {
      console.error("Error deleting pregunta:", error);
      throw error;
    }
    return data;
  } catch (error) {
    console.error("deletePregunta error:", error);
    throw error;
  }
};

export default {
  insertPregunta,
  updatePregunta,
  deletePregunta,
};

// --- Storage helpers ---
const uploadImageToStorage = async (file) => {
  try {
    // create a safe filename
    const ext = file.name?.split(".").pop() || "jpg";
    const fileName = `preguntas/${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 9)}.${ext}`;

    const { data, error } = await supabaseCliente.storage
      .from("imagenes")
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      console.error("Error uploading image to storage:", error);
      // If it's an auth/permission error, propagate to caller
      throw error;
    }

    // get public URL (works if RLS/policies allow public select or bucket is public)
    const { data: publicData } = supabaseCliente.storage
      .from("imagenes")
      .getPublicUrl(fileName);

    return { publicUrl: publicData?.publicUrl, path: fileName };
  } catch (err) {
    console.error("uploadImageToStorage error:", err);
    throw err;
  }
};

const deleteImageByUrl = async (url) => {
  try {
    const path = extractStoragePathFromUrl(url);
    if (!path) return null;
    const { error } = await supabaseCliente.storage
      .from("imagenes")
      .remove([path]);
    if (error) {
      console.error("Error deleting image from storage:", error);
      throw error;
    }
    return true;
  } catch (err) {
    console.error("deleteImageByUrl error:", err);
    throw err;
  }
};

const extractStoragePathFromUrl = (url) => {
  try {
    if (!url) return null;
    // Supabase public URL pattern: https://<project>.supabase.co/storage/v1/object/public/<bucket>/<path>
    const publicPattern =
      /supabase\.co\/storage\/v1\/object\/public\/(?:[^/]+)\/(.*)$/;
    const signPattern =
      /supabase\.co\/storage\/v1\/object\/sign\/(?:[^/]+)\/(.*)\?/;

    let match = url.match(publicPattern) || url.match(signPattern);
    if (match && match[1]) return decodeURIComponent(match[1]);

    // fallback: try to find '/imagenes/' and take the rest
    const idx = url.indexOf("/imagenes/");
    if (idx !== -1)
      return decodeURIComponent(url.substring(idx + "/imagenes/".length));

    return null;
  } catch (err) {
    console.error("extractStoragePathFromUrl error:", err);
    return null;
  }
};
