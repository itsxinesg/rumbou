import { BrowserRouter } from "react-router-dom";
import ScrollToTop from "./utils/ScrollToTop";
import { useEffect } from "react";
import useAuth from "./hooks/useAuth";
import MisRutas, { LoadingSpinner } from "./routes/router";
import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { setAuthErrorHandler } from "./supabase/interceptors";
import { Toaster } from "sonner";

const queryClient = new QueryClient();
function App() {
  // 💡 Cambia { getSession, ... } por { initializeAuth, ... }
  const { initializeAuth, loading, signOut, cleanupAuthListener } = useAuth(); // Usamos initializeAuth

  useEffect(() => {
    // 1. LLAMADA ÚNICA: Inicializa Supabase y configura el listener (sin duplicados)
    initializeAuth(); // Configurar manejador global de errores de autenticación

    setAuthErrorHandler(async () => {
      console.log(
        "Error de autenticación detectado globalmente, cerrando sesión..."
      );
      try {
        await signOut();
        window.location.href = "/iniciar-sesion";
      } catch (error) {
        console.error("Error al cerrar sesión:", error);
        window.location.href = "/iniciar-sesion";
      }
    });

    // 2. 💡 FUNCIÓN DE LIMPIEZA: Desuscribe el listener al desmontar/recargar el componente.
    // Esto previene múltiples listeners en desarrollo (Vite HMR).
    return () => {
      cleanupAuthListener();
    };
  }, [initializeAuth, signOut, cleanupAuthListener]); // 💡 Agregar cleanupAuthListener a las dependencias

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <MisRutas />
      </BrowserRouter>
      <Toaster position="bottom-center" richColors />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;