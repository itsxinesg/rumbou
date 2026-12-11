import { create } from "zustand";
import supabaseCliente from "../supabase/supabase";

let authListenerSubscription = null;

// Función auxiliar para obtener el perfil del usuario y su rol
const fetchUserProfile = async (user) => {
  if (!user) return null;

  const { data: userData, error: userError } = await supabaseCliente
    .from("usuarios")
    .select("*, rol:roles(nombre)") // Hacemos un JOIN para obtener el nombre del rol
    .eq("user_id", user.id)
    .single();

  if (userError) {
    console.error("Error fetching user profile:", userError);
    return null;
  }
  return userData;
};

// Función mejorada para limpiar el almacenamiento local
const clearAuthStorage = () => {
  try {
    // Limpiar localStorage
    localStorage.removeItem("supabase.auth.token");
    localStorage.removeItem("sb-access-token");
    localStorage.removeItem("sb-refresh-token");

    // Limpiar sessionStorage
    sessionStorage.removeItem("supabase.auth.token");
    sessionStorage.removeItem("sb-access-token");
    sessionStorage.removeItem("sb-refresh-token");

    // Limpiar cookies relacionadas con Supabase
    document.cookie.split(";").forEach((cookie) => {
      if (
        cookie.trim().startsWith("sb-") ||
        cookie.trim().includes("supabase")
      ) {
        const cookieName = cookie.split("=")[0].trim();
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      }
    });
  } catch (error) {
    console.warn("Error limpiando almacenamiento:", error);
  }
};

export const useAuthStore = create((set, get) => ({
  session: null,
  user: null,
  userProfile: null,
  loading: true,
  error: null,
  // Nueva función de inicialización que sólo se llama una vez al inicio
  initializeAuth: async () => {
    // 🛑 PREVENIR MÚLTIPLES SUSCRIPCIONES
    // 🛑 PREVENIR MÚLTIPLES SUSCRIPCIONES
    if (authListenerSubscription) {
      console.warn("Auth listener ya está activo. Evitando doble suscripción.");
      set({ loading: false });
      return;
    }

    // 1. LLAMADA INICIAL PARA OBTENER LA SESIÓN ACTUAL (CORRECCIÓN)
    // 👇 ESTE CÓDIGO FALTABA O ESTABA COMENTADO
    const { data, error } = await supabaseCliente.auth.getSession();

    if (error) {
      console.error("Error inicial al obtener la sesión:", error);
      set({ loading: false, error: error.message });
      return;
    }
    // ----------------------------------------------------

    const user = data.session?.user;
    const userProfile = await fetchUserProfile(user);

    set({ session: data.session, user, userProfile, loading: false }); // Línea ~69: Ahora 'data' está definido

    // 2. 💡 CONFIGURAR EL LISTENER Y CAPTURAR LA SUSCRIPCIÓN
    const { data: authListener } = supabaseCliente.auth.onAuthStateChange(
      async (event, session) => {
        console.log("Supabase Auth Event (Store):", event);

        if (
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED" ||
          event === "INITIAL_SESSION"
        ) {
          // ... (lógica de set user y userProfile) ...
        } else if (event === "SIGNED_OUT") {
          // ... (lógica de limpieza) ...
        }
      }
    );

    // 💡 ALMACENAR EL OBJETO SUBSCRIPTION
    authListenerSubscription = authListener.subscription;
  },

  // 💡 AGREGAR UNA FUNCIÓN DE LIMPIEZA (opcional pero útil para TESTING)
  cleanupAuthListener: () => {
    if (authListenerSubscription) {
      authListenerSubscription.unsubscribe();
      authListenerSubscription = null;
      console.log("Supabase Auth Listener desuscrito.");
    }
  },

  getSession: async () => {
    // Esta función ahora solo es un simple fetch, la inicialización se hace en initializeAuth
    const { data } = await supabaseCliente.auth.getSession();
    set({
      session: data.session,
      user: data.session?.user,
      loading: false,
    });
  },

  signUp: async (email, password, nombre) => {
    set({ loading: true, error: null });
    const { data, error } = await supabaseCliente.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre: nombre,
        },
      },
    });

    if (error) {
      set({ error: error.message, loading: false });
      return { success: false, error };
    }

    set({ loading: false });
    return { success: true, data };
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    const { data, error } = await supabaseCliente.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error.message === "Invalid login credentials") {
        const mensajeCredenciales =
          "Error al iniciar sesión. Por favor, verifica tus credenciales.";
        set({ error: mensajeCredenciales, loading: false });
        return { success: false, error: mensajeCredenciales };
      }
      set({ error: error.message, loading: false });
      return { success: false, error: error.message };
    }

    if (data.user) {
      const perfil = await fetchUserProfile(data.user);

      set({
        session: data.session,
        user: data.user,
        userProfile: perfil,
        loading: false,
      });

      if (!perfil || !perfil.rol) {
        return { success: true, redirectTo: "/" };
      }

      const roleName = perfil.rol.nombre.trim().toLowerCase();
      const isAdmin =
        roleName === "administrador" || roleName === "superadministrador";

      return { success: true, redirectTo: isAdmin ? "/admin" : "/" };
    }

    set({ loading: false });
    return {
      success: false,
      error: new Error("User data not found after sign in."),
    };
  },

  signOut: async () => {
    set({ loading: true, error: null });

    try {
      // Primero verificamos si hay una sesión activa
      const {
        data: { session },
      } = await supabaseCliente.auth.getSession();

      if (!session) {
        console.log("No hay sesión activa, limpiando estado local...");
        // Limpiar el estado local y el almacenamiento
        clearAuthStorage();
        set({
          session: null,
          user: null,
          userProfile: null,
          loading: false,
          error: null,
        });
        return { success: true };
      }

      // Si hay sesión, intentar cerrar sesión normalmente
      const { error } = await supabaseCliente.auth.signOut();

      if (error) {
        // Si el error es por sesión faltante, limpiar manualmente
        if (
          error.message.includes("AuthSessionMissingError") ||
          error.status === 403
        ) {
          console.warn("Sesión ya expirada, limpiando manualmente...");
          clearAuthStorage();
          set({
            session: null,
            user: null,
            userProfile: null,
            loading: false,
            error: null,
          });
          return { success: true };
        }

        // Para otros errores, lanzar excepción
        throw error;
      }

      // Limpiar el estado después de un logout exitoso
      set({
        session: null,
        user: null,
        userProfile: null,
        loading: false,
        error: null,
      });

      console.log("Sesión cerrada exitosamente");
      return { success: true };
    } catch (error) {
      console.error("Error durante logout:", error);

      // En caso de cualquier error, limpiar todo como fallback
      clearAuthStorage();
      set({
        session: null,
        user: null,
        userProfile: null,
        loading: false,
        error: null,
      });

      return {
        success: true, // Consideramos éxito porque limpiamos el estado
        error: error.message,
      };
    }
  },
}));
