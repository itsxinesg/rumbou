import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";

const MenuUsuario = ({ onSignOut, isSigningOut }) => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();
  const { user, userProfile } = useAuthStore();
  const roleName = userProfile?.rol?.nombre?.trim().toLowerCase();
  const isAdmin =
    roleName === "administrador" || roleName === "superadministrador";

  const handleSignOut = async () => {
    if (isSigningOut) return; // Evitar múltiples clicks

    setMenuAbierto(false); // Cerrar el menú inmediatamente
    // Si se proporciona una función onSignOut, usarla
    if (onSignOut) {
      await onSignOut();
    } else {
      // Fallback: manejo directo (para compatibilidad)
      const { signOut } = useAuthStore.getState();
      const result = await signOut();

      if (result && result.success) {
        navigate("/", { replace: true });
      }
    }
  };

  const handleMenuClick = (to) => {
    setMenuAbierto(false);
    navigate(to);
  };

  const getInitial = (name) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase();
  };

  const getFirstName = (name) => {
    if (!name) return "";
    return name.split(" ")[0];
  };

  return (
    <div className="relative">
      <button
        onClick={() => setMenuAbierto(!menuAbierto)}
        className="flex items-center space-x-2 focus:outline-none hover:bg-gray-100 rounded-full px-2 py-1 transition-colors cursor-pointer"
        disabled={isSigningOut}
      >
        <div className="w-10 h-10 bg-red-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
          {user && user.user_metadata && getInitial(user.user_metadata.nombre)}
        </div>
        {user && user.user_metadata && (
          <span className="text-gray-700 font-medium">
            Hola, {getFirstName(user.user_metadata.nombre)}
          </span>
        )}
        <svg
          className={`w-4 h-4 text-gray-500 transition-transform ${
            menuAbierto ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {menuAbierto && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
          <button
            onClick={() => handleMenuClick("/perfil")}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Mi Perfil
          </button>
          <button
            onClick={() => handleMenuClick("/mis-cursos")}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Mis Cursos
          </button>
          <button
            onClick={() => handleMenuClick("/mi-progreso")}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-color scursor-pointer"
          >
            Mi Progreso
          </button>
          {isAdmin && (
            <button
              onClick={() => handleMenuClick("/admin")}
              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Panel de Administración
            </button>
          )}
          <div className="border-t border-gray-200 my-1"></div>
          <button
            onClick={handleSignOut}
            disabled={isSigningOut}
            className={`block w-full text-left px-4 py-2 text-sm transition-colors ${
              isSigningOut
                ? "text-gray-400 cursor-not-allowed"
                : "text-red-600 hover:bg-gray-100"
            } cursor-pointer`}
          >
            {isSigningOut ? "Cerrando sesión..." : "Cerrar Sesión"}
          </button>
        </div>
      )}
    </div>
  );
};

export default MenuUsuario;