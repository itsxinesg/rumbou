// supabase/interceptors.js
import supabaseCliente from "./supabase";

let authErrorHandler = null;

export const setAuthErrorHandler = (handler) => {
  authErrorHandler = handler;
};

// Interceptor para detectar errores de autenticación
export const setupAuthInterceptor = () => {
  const originalQuery = supabaseCliente.from;

  // No podemos interceptar directamente, pero podemos monitorear errores
  // Esta es una aproximación
};

export const handleGlobalAuthError = (error) => {
  const isAuthError =
    error?.status === 401 ||
    error?.status === 403 ||
    error?.message?.includes("JWT") ||
    error?.message?.includes("token") ||
    error?.message?.includes("auth");

  if (isAuthError && authErrorHandler) {
    authErrorHandler();
  }

  return isAuthError;
};
