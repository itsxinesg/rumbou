import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";

const AdminRoute = () => {
  // 1. Obtenemos la información directamente del store centralizado
  // SOLUCIÓN: Usar el hook directamente sin destructuring problemático
  const loading = useAuthStore((state) => state.loading);
  const userProfile = useAuthStore((state) => state.userProfile);

  // Mientras se carga la sesión inicial, mostramos un mensaje
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verificando acceso...</p>
        </div>
      </div>
    );
  }

  // Comprobamos si el perfil de usuario existe y tiene un rol
  if (!userProfile || !userProfile.rol) {
    console.log("No user profile or role found, redirecting to /no-autorizado");
    return <Navigate to="/" replace />;
  }

  // Normalizamos y verificamos el nombre del rol
  const roleName = userProfile.rol.nombre?.trim().toLowerCase();
  const isAdmin =
    roleName === "administrador" || roleName === "superadministrador";

  console.log("AdminRoute - Role:", roleName, "Is Admin:", isAdmin);

  /// Renderizamos el contenido protegido o redirigimos
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
};

export default AdminRoute;
