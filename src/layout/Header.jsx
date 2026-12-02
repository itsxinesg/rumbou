import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom"; // 1. Agregamos NavLink y useLocation
import MenuUsuario from "../components/MenuUsuario";
import useAuth from "../hooks/useAuth";
import { useSignOutMutation } from "../hooks/useAuthMutations";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const navigate = useNavigate();
  const location = useLocation(); // 2. Hook para saber la ruta actual (útil para el menú móvil)

  const { session, user, userProfile, loading } = useAuth(); // (Nota: quité 'signOut' aquí porque usas la mutación)
  const signOutMutation = useSignOutMutation();
  const roleName = userProfile?.rol?.nombre?.trim().toLowerCase();
  const isAdmin =
    roleName === "administrador" || roleName === "superadministrador";

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const cerrarMenu = () => {
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
  };

  const handleIniciarSesion = () => {
    cerrarMenu();
    navigate("/iniciar-sesion");
  };

  const handleRegistrarse = () => {
    cerrarMenu();
    navigate("/registrarse");
  };

  const handleMovilLinkClick = (to) => {
    cerrarMenu();
    navigate(to);
  };

  const handleSignOut = async () => {
    if (signOutMutation.isLoading) return;

    setIsSigningOut(true);
    cerrarMenu();

    try {
      await signOutMutation.mutateAsync();
      console.log("Redirigiendo a home después de cerrar sesión");
      window.location.href = "/";
    } catch (error) {
      console.error("Error al cerrar sesión (mutation):", error);
      window.location.href = "/";
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleMobileSignOut = () => {
    handleSignOut();
  };

  const getInitial = (name) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase();
  };

  const getFirstName = (name) => {
    if (!name) return "";
    return name.split(" ")[0];
  };

  // Clases comunes para los enlaces de escritorio
  const desktopLinkClass = ({ isActive }) =>
    isActive
      ? "text-blue-600 font-bold transition-colors" // Estilo ACTIVO (Azul)
      : "text-gray-700 font-medium hover:text-blue-500 transition-colors"; // Estilo INACTIVO (Gris)

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Titulo */}
            <div className="flex items-center space-x-2">
              <Link to="/" onClick={cerrarMenu}>
                <h2 className="text-xl font-bold text-gray-900 cursor-pointer">
                  RumboU
                </h2>
              </Link>
            </div>

            {/* Desktop Navigation - USANDO NAVLINK AHORA */}
            <nav className="hidden md:flex items-center space-x-8">
              <NavLink to="/" className={desktopLinkClass} end>
                Inicio
              </NavLink>

              {/* Asumiendo que /materias es la ruta, si no, ajusta el 'to' */}
              <NavLink to="/materias" className={desktopLinkClass}>
                Materias
              </NavLink>

              <NavLink to="/premium" className={desktopLinkClass}>
                Premium
              </NavLink>
            </nav>

            {/* Desktop Auth Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {session ? (
                <MenuUsuario
                  onSignOut={handleSignOut}
                  isSigningOut={isSigningOut}
                />
              ) : (
                <>
                  <button
                    onClick={handleIniciarSesion}
                    className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors font-medium hover:cursor-pointer"
                  >
                    Iniciar Sesión
                  </button>
                  <button
                    onClick={handleRegistrarse}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors font-medium hover:cursor-pointer"
                  >
                    Registrarse
                  </button>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={toggleMenu}
                className="text-gray-700 hover:text-blue-500 transition-colors"
                aria-label="Abrir menú"
              >
                {isMenuOpen ? (
                  <span className="text-2xl h-8 w-8 hover:cursor-pointer block text-center">
                    ✕
                  </span>
                ) : (
                  <span className="text-2xl h-8 w-8 hover:cursor-pointer block text-center">
                    ☰
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          <div
            className={`md:hidden transition-all duration-300 ease-in-out bg-white ${
              isMenuOpen ? "max-h-[80vh] opacity-100" : "max-h-0 opacity-0"
            } overflow-y-auto shadow-inner`}
          >
            <div className="py-4 space-y-2 border-t border-gray-200 mt-0">
              <button
                onClick={() => handleMovilLinkClick("/")}
                className={`block w-full text-left font-medium transition-colors px-4 py-3 ${
                  location.pathname === "/"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:text-blue-500 hover:bg-gray-50"
                }`}
              >
                Inicio
              </button>
              <button
                onClick={() => handleMovilLinkClick("/materias")}
                className={`block w-full text-left font-medium transition-colors px-4 py-3 ${
                  location.pathname === "/materias"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:text-blue-500 hover:bg-gray-50"
                }`}
              >
                Materias
              </button>
              <button
                onClick={() => handleMovilLinkClick("/premium")}
                className={`block w-full text-left font-medium transition-colors px-4 py-3 ${
                  location.pathname === "/premium"
                    ? "text-blue-600 bg-blue-50"
                    : "text-gray-700 hover:text-blue-500 hover:bg-gray-50"
                }`}
              >
                Premium
              </button>

              {/* Mobile Auth Section */}
              <div className="pt-2 border-t border-gray-200 px-4">
                {session && user ? (
                  <>
                    <button
                      onClick={toggleUserMenu}
                      className="flex items-center space-x-3 py-3 w-full text-left"
                    >
                      <div className="w-10 h-10 bg-red-400 rounded-full flex items-center justify-center text-white font-bold text-xl">
                        {user.user_metadata &&
                          getInitial(user.user_metadata.nombre)}
                      </div>
                      <span className="text-gray-700 font-medium">
                        Hola,{" "}
                        {user.user_metadata &&
                          getFirstName(user.user_metadata.nombre)}
                      </span>
                    </button>

                    <div
                      className={`transition-all duration-300 ease-in-out overflow-hidden ${
                        isUserMenuOpen ? "max-h-96" : "max-h-0"
                      }`}
                    >
                      <div className="pt-2 space-y-2 pl-4 border-l-2 border-gray-100 ml-5">
                        <button
                          onClick={() => handleMovilLinkClick("/perfil")}
                          className={`block w-full text-left transition-colors py-2 ${
                            location.pathname === "/perfil"
                              ? "text-blue-600 font-medium"
                              : "text-gray-600 hover:text-blue-500"
                          }`}
                        >
                          Mi Perfil
                        </button>
                        <button
                          onClick={() => handleMovilLinkClick("/mis-cursos")}
                          className={`block w-full text-left transition-colors py-2 ${
                            location.pathname === "/mis-cursos"
                              ? "text-blue-600 font-medium"
                              : "text-gray-600 hover:text-blue-500"
                          }`}
                        >
                          Mis Cursos
                        </button>
                        <button
                          onClick={() => handleMovilLinkClick("/progreso")}
                          className={`block w-full text-left transition-colors py-2 ${
                            location.pathname === "/progreso"
                              ? "text-blue-600 font-medium"
                              : "text-gray-600 hover:text-blue-500"
                          }`}
                        >
                          Mi Progreso
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => handleMovilLinkClick("/admin")}
                            className={`block w-full text-left transition-colors py-2 ${
                              location.pathname.startsWith("/admin")
                                ? "text-blue-600 font-medium"
                                : "text-gray-600 hover:text-blue-500"
                            }`}
                          >
                            Panel de Administración
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={handleMobileSignOut}
                      disabled={
                        signOutMutation.isLoading || isSigningOut || loading
                      }
                      className={`block mt-4 w-full text-left py-2 mb-4 ${
                        signOutMutation.isLoading || isSigningOut
                          ? "text-gray-400 cursor-not-allowed"
                          : "text-red-600 cursor-pointer font-medium"
                      }`}
                    >
                      {signOutMutation.isLoading || isSigningOut
                        ? "Cerrando sesión..."
                        : "Cerrar Sesión"}
                    </button>
                  </>
                ) : (
                  <div className="space-y-3 pt-4 pb-6">
                    <button
                      onClick={handleIniciarSesion}
                      className="w-full bg-gray-900 text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors font-medium hover:cursor-pointer"
                    >
                      Iniciar Sesión
                    </button>
                    <button
                      onClick={handleRegistrarse}
                      className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium hover:cursor-pointer"
                    >
                      Registrarse
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;