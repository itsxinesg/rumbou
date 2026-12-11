import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import { useRecuperarContrasenaMutate } from "../../hooks/useAuthMutations"; // Ajusta la ruta si es necesario
import { Toaster, toast } from "sonner";

const RecuperarCuenta = () => {
  const { session } = useAuthStore();
  const [email, setEmail] = useState("");

  // Usamos nuestro hook
  const { mutate, isPending } = useRecuperarContrasenaMutate();

  if (session) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Por favor, ingresa tu correo electrónico.");
      return;
    }

    // Ejecutamos la mutación
    mutate(email, {
      onSuccess: () => {
        // Opcional: Limpiar el campo si fue exitoso
        setEmail("");
      },
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Agregamos el Toaster para las notificaciones */}
      <Toaster position="top-center" richColors />

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="sm:mx-auto sm:w-full sm:max-w-md mb-8">
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Recupera tu cuenta
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Ingresa tu correo para recuperar tu cuenta de RumboU
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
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
                  disabled={isPending}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isPending}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-70 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {isPending ? (
                  <span className="flex items-center gap-2">Enviando...</span>
                ) : (
                  "Recuperar Contraseña"
                )}
              </button>
            </div>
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

export default RecuperarCuenta;
