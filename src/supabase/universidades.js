import supabaseCliente from "./supabase";
import { useAuthStore } from "../store/auth.store";

const handleAuthError = async (err) => {
  try {
    const status = err?.status || (err?.statusCode && Number(err.statusCode));
    if (status === 401 || status === 403 || /auth/i.test(err?.message || "")) {
      const signOut = useAuthStore.getState().signOut;
      if (typeof signOut === "function") {
        try {
          await signOut();
        } catch (e) {
          // ignore
        }
      }
    }
  } catch (e) {
    // ignore
  }
};

// Fetch all universities
export const getAllUniversidades = async () => {
  try {
    const { data, error } = await supabaseCliente
      .from("universidades")
      .select("*");

    if (error) {
      console.error("Error fetching universidades:", error);
      // 🛑 CORRECCIÓN: Llamar al manejador de errores y luego lanzar el error.
      // Si handleAuthError necesita ser await, lo mantienes, sino lo eliminas.
      await handleAuthError(error);

      // 🔑 CRÍTICO: SOLO THROW (Lanzar el error)
      throw new Error(error.message);
    }

    // Retornar los datos si no hubo error
    return data;
  } catch (err) {
    // 🔑 CRÍTICO: El bloque catch debe manejar el error y luego relanzarlo
    // para que TanStack Query lo capture.
    await handleAuthError(err);
    throw err;
  }
};

// Insert a new university
export const insertUniversidad = async ({ nombre, siglas }) => {
  try {
    const { data, error } = await supabaseCliente
      .from("universidades")
      .insert([{ nombre, siglas }])
      .select();
    if (error) {
      console.error("Error inserting universidad:", error);
      await handleAuthError(error);
      throw error;
    }
    return data;
  } catch (err) {
    await handleAuthError(err);
    throw err;
  }
};

// Update a university
export const updateUniversidad = async (id_universidad, { nombre, siglas }) => {
  try {
    const { data, error } = await supabaseCliente
      .from("universidades")
      .update({ nombre, siglas })
      .eq("id_universidad", id_universidad)
      .select();
    if (error) {
      console.error("Error updating universidad:", error);
      await handleAuthError(error);
      throw error;
    }
    return data;
  } catch (err) {
    await handleAuthError(err);
    throw err;
  }
};

// Delete a university
export const deleteUniversidad = async (id_universidad) => {
  try {
    const { error } = await supabaseCliente
      .from("universidades")
      .delete()
      .eq("id_universidad", id_universidad);
    if (error) {
      console.error("Error deleting universidad:", error);
      await handleAuthError(error);
      throw error;
    }
    return true;
  } catch (err) {
    await handleAuthError(err);
    throw err;
  }
};
