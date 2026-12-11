import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { useSignUpMutation } from "../../hooks/useAuthMutations";
import { useAuthStore } from "../../store/authStore";
import { useCrearUsuarioYSesionMutate } from "../../stack/LoginStack";
import { Eye, EyeOff } from "lucide-react";
import { validatePassword, PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from "../../domain/validations/passwordRules";

const Registrarse = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nombre, setNombre] = useState("");
  const { session } = useAuth();
  const signUpMutation = useSignUpMutation();
  const asignarCredenciales = useAuthStore(
    (state) => state.asignarCredenciales
  );
  const { isPending, mutate } = useCrearUsuarioYSesionMutate();
  const [registered, setRegistered] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationMessage = validatePassword(password);
    setPasswordError(validationMessage);
    if (validationMessage) return;
    try {
      const result = await signUpMutation.mutateAsync({
        email,
        password,
        nombre,
      });
      if (result && result.success) {
        setRegistered(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (session) {
    return <Navigate to="/" replace />;
  }

  if (registered) {
    return <Navigate to="/verificar-cuenta" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Crea tu cuenta
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              para empezar con RumboU
            </p>
          </div>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="nombre"
                className="block text-sm font-medium text-gray-700"
              >
                Nombre completo
              </label>
              <div className="mt-1">
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Tu Nombre Completo"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Correo electrónico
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
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={PASSWORD_MAX_LENGTH}
                  placeholder="Entre 8 y 20 caracteres"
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
              <p className="mt-2 text-xs text-gray-500">
                Usa entre {PASSWORD_MIN_LENGTH} y {PASSWORD_MAX_LENGTH} caracteres.
              </p>
              {passwordError && (
                <p className="mt-1 text-xs text-red-600" role="alert">{passwordError}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={signUpMutation.isPending || isPending}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                {signUpMutation.isPending || isPending
                  ? "Creando cuenta..."
                  : "Crear Cuenta"}
              </button>
            </div>
            {signUpMutation.error && (
              <p className="text-red-500 text-xs italic">
                {signUpMutation.error?.message}
              </p>
            )}
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  ¿Ya tienes una cuenta?{" "}
                  <Link
                    to="/iniciar-sesion"
                    className="font-medium text-blue-600 hover:text-blue-500"
                  >
                    Inicia Sesión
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

export default Registrarse;
