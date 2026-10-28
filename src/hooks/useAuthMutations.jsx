import { useMutation } from "@tanstack/react-query";
import { useAuthStore } from "../store/auth.store";
import supabaseCliente from "../supabase/supabase";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// Hook que expone la mutación para iniciar sesión usando la lógica del store (Zustand).
export const useSignInMutation = () => {
  return useMutation({
    mutationFn: async ({ email, password }) => {
      // Llamamos a la función del store mediante getState para reusar la lógica existente
      const signIn = useAuthStore.getState().signIn;
      const result = await signIn(email, password);
      // Si la mutación devuelve success: false, lanzamos para que react-query lo maneje como error
      if (!result || result.success === false) {
        // Intentar extraer mensaje útil
        const message =
          (result && (result.error || result.message)) ||
          "Error en autenticación";
        throw new Error(message);
      }
      return result;
    },
  });
};

// Hook que expone la mutación para registrarse usando la lógica del store (Zustand).
export const useSignUpMutation = () => {
  return useMutation({
    mutationFn: async ({ email, password, nombre }) => {
      const signUp = useAuthStore.getState().signUp;
      const result = await signUp(email, password, nombre);
      if (!result || result.success === false) {
        const message =
          (result && (result.error || result.message)) ||
          "Error al registrarse";
        throw new Error(message);
      }
      return result;
    },
  });
};

// ✅ Hook corregido para recuperar contraseña
export const useRecuperarContrasenaMutate = () => {
  return useMutation({
    mutationKey: ["recuperar-contrasena"],
    mutationFn: async (email) => {
      // ⚠️ LA CLAVE ESTÁ AQUÍ: Concatenar /actualizar-password
      const redirectUrl = `${window.location.origin}/actualizar-password`;
      console.log("Enviando correo con redirect a:", redirectUrl); // Para depurar

      const { error } = await supabaseCliente.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: redirectUrl,
        }
      );

      if (error) throw error;
      return true;
    },
    onSuccess: () => {
      toast.success("Correo enviado. Revisa tu bandeja de entrada.");
    },
    onError: (error) => {
      console.error(error);
      toast.error(
        error.message || "Error al enviar el correo de recuperación."
      );
    },
  });
};

// ✅ Hook para actualizar la contraseña (ya en la página de /actualizar-password)
export const useActualizarContrasenaMutate = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationKey: ["actualizar-password"],
    mutationFn: async (newPassword) => {
      const { data, error } = await supabaseCliente.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Contraseña actualizada correctamente");
      setTimeout(() => {
        navigate("/"); // Redirigir al inicio tras el éxito
      }, 1500);
    },
    onError: (error) => {
      console.error(error);
      toast.error(error.message || "Error al actualizar la contraseña.");
    },
  });
};

// Mutación para cerrar sesión con timeout y fallback para evitar que se quede bloqueada.
export const useSignOutMutation = ({ timeoutMs = 8000 } = {}) => {
  return useMutation({
    mutationFn: async () => {
      const signOut = useAuthStore.getState().signOut;

      const signOutPromise = (async () => {
        try {
          const res = await signOut();
          return res;
        } catch (err) {
          throw err;
        }
      })();

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Timeout al cerrar sesión")),
          timeoutMs
        )
      );

      try {
        const result = await Promise.race([signOutPromise, timeoutPromise]);
        if (!result || result.success === false) {
          const message =
            (result && (result.error || result.message)) ||
            "Error al cerrar sesión";
          throw new Error(message);
        }
        return result;
      } catch (err) {
        // Fallback: limpiar almacenamiento local y forzar limpieza del estado
        try {
          // Eliminar claves dinámicas en localStorage que contengan tokens o el prefijo sb-
          Object.keys(localStorage).forEach((key) => {
            const lk = key.toLowerCase();
            if (
              lk.startsWith("sb-") ||
              lk.includes("supabase") ||
              lk.includes("access_token") ||
              lk.includes("refresh_token") ||
              lk.includes("auth.token")
            ) {
              try {
                localStorage.removeItem(key);
              } catch (e) {
                /* ignore */
              }
            }
          });

          // Eliminar claves similares en sessionStorage
          Object.keys(sessionStorage).forEach((key) => {
            const lk = key.toLowerCase();
            if (
              lk.startsWith("sb-") ||
              lk.includes("supabase") ||
              lk.includes("access_token") ||
              lk.includes("refresh_token") ||
              lk.includes("auth.token")
            ) {
              try {
                sessionStorage.removeItem(key);
              } catch (e) {
                /* ignore */
              }
            }
          });

          // Eliminar cookies relacionadas con supabase (prefijo sb- o nombre que contenga supabase)
          document.cookie.split(";").forEach((cookie) => {
            const cookieName = cookie.split("=")[0].trim();
            const cn = cookieName.toLowerCase();
            if (
              cn.startsWith("sb-") ||
              cn.includes("supabase") ||
              cn.includes("sb.auth")
            ) {
              try {
                document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
              } catch (e) {
                /* ignore */
              }
            }
          });
        } catch (e) {
          // ignore
        }

        try {
          // Forzar limpieza del estado en el store
          useAuthStore.setState({
            session: null,
            user: null,
            userProfile: null,
            loading: false,
            error: null,
          });
        } catch (e) {
          // ignore
        }

        throw err;
      }
    },
  });
};
