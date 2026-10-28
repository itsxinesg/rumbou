import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { useSignInMutation } from "../../hooks/useAuthMutations";
import { Eye, EyeOff } from "lucide-react";

const IniciarSesion = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [redirectTo, setRedirectTo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false); // Bandera para controlar la redirección

  const {
    error: storeError,
    loading: storeLoading,
    session,
    userProfile,
  } = useAuth();
  const signInMutation = useSignInMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const result = await signInMutation.mutateAsync({ email, password });
      if (result && result.success) {
        setRedirectTo(result.redirectTo);
      } else {
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      setIsSubmitting(false);
    }
  };

  // Efecto para manejar redirección cuando ya hay sesión y perfil cargado
  useEffect(() => {
    if (session && userProfile && !isSubmitting) {
      const roleName = userProfile.rol?.nombre?.trim().toLowerCase();
      const isAdmin =
        roleName === "administrador" || roleName === "superadministrador";
      setRedirectTo(isAdmin ? "/admin" : "/");
    }
  }, [session, userProfile, isSubmitting]);

  // Prioridad 1: Redirigir si se determinó una ruta
  if (redirectTo) {
    return <Navigate to={redirectTo} replace />;
  }

  // Prioridad 2: Si hay sesión pero aún no tenemos perfil, mostrar loading
  if (session && !userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  // Si ninguna de las condiciones de redirección se cumple, se muestra el formulario.
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Inicia sesión
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              para continuar con RumboU
            </p>
          </div>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Correo electrónico o nombre de usuario
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Contraseña
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Ingresa tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center text-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm text-gray-900"
                >
                  Recordarme
                </label>
              </div>

              <div className="mt-5">
                <button
                  type="submit"
                  disabled={signInMutation.isLoading || storeLoading}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {signInMutation.isLoading || storeLoading || isSubmitting
                    ? "Iniciando..."
                    : "Iniciar Sesión"}
                </button>
              </div>
            </div>

            {(signInMutation.error || storeError) && (
              <p className="text-red-500 text-xs italic">
                {signInMutation.error?.message || storeError}
              </p>
            )}

            <div className="text-sm mt-2 text-center">
              <Link
                to="/recuperar-cuenta"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  ¿No tienes una cuenta?{" "}
                  <Link
                    to="/registrarse"
                    className="font-medium text-blue-600 hover:text-blue-500"
                  >
                    Regístrate
                  </Link>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IniciarSesion;
