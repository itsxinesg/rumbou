import { useState } from "react";
import supabaseCliente from "../../supabase/supabase";
import { Toaster, toast } from "sonner";
import useAuth from "../../hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const GestionarUsuarios = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Estados locales solo para el Modal (UI)
  const [modalAbierto, setModalAbierto] = useState(false);
  const [usuarioAEditar, setUsuarioAEditar] = useState(null);
  const [nuevoRolId, setNuevoRolId] = useState("");

  // --- QUERY 1: Obtener TU rol (SuperAdmin check) ---
  const { data: miRol } = useQuery({
    queryKey: ["miRol", user?.id], // Se re-ejecuta si cambia el user.id
    enabled: !!user?.id, // Solo corre si hay usuario logueado
    queryFn: async () => {
      const { data, error } = await supabaseCliente
        .from("usuarios")
        .select("rol_id")
        .eq("user_id", user.id)
        .single();

      if (error) throw error;
      return data?.rol_id;
    },
  });

  // --- QUERY 2: Obtener lista de usuarios ---
  const {
    data: users = [],
    isLoading,
    error: errorUsers,
  } = useQuery({
    queryKey: ["usuarios"],
    queryFn: async () => {
      const { data, error } = await supabaseCliente
        .from("usuarios")
        .select("*")
        .order("id_usuario", { ascending: true });

      if (error) throw error;
      return data;
    },
  });

  // Mostrar error de carga si falla la query de usuarios
  if (errorUsers) {
    toast.error("Error cargando usuarios: " + errorUsers.message);
  }

  // --- MUTATION: Actualizar Rol ---
  const updateRoleMutation = useMutation({
    mutationFn: async ({ idUsuario, newRoleId }) => {
      // 1. Hacemos el update y pedimos el select() para confirmar RLS
      const { data, error } = await supabaseCliente
        .from("usuarios")
        .update({ rol_id: parseInt(newRoleId) })
        .eq("id_usuario", idUsuario)
        .select();

      if (error) throw error;

      // 2. Validación de RLS (si devuelve vacío, no hubo permiso)
      if (!data || data.length === 0) {
        throw new Error("No tienes permisos de SuperAdmin para editar.");
      }
      return data;
    },
    onSuccess: () => {
      // ¡MAGIA! Esto invalida la caché y recarga la tabla automáticamente
      queryClient.invalidateQueries(["usuarios"]);
      toast.success("Rol actualizado correctamente");
      cerrarModal();
    },
    onError: (error) => {
      console.error(error);
      toast.error("Error al guardar: " + error.message);
    },
  });

  // --- Lógica del Modal ---
  const abrirModal = (usuario) => {
    setUsuarioAEditar(usuario);
    setNuevoRolId(usuario.rol_id);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setUsuarioAEditar(null);
    setModalAbierto(false);
  };

  const handleGuardar = () => {
    if (!usuarioAEditar) return;
    // Ejecutamos la mutación
    updateRoleMutation.mutate({
      idUsuario: usuarioAEditar.id_usuario,
      newRoleId: nuevoRolId,
    });
  };

  return (
    <div className="p-4 relative">
      <Toaster richColors />
      <h1 className="text-2xl font-bold mb-4">Gestionar Usuarios</h1>

      {miRol === 3 && (
        <div className="mb-4 text-sm text-green-700 bg-green-50 p-2 rounded border border-green-200 inline-block">
          🛡️ Panel de SuperAdministrador activo ({user?.email})
        </div>
      )}

      {/* Tabla */}
      <div className="overflow-x-auto shadow rounded-lg bg-white">
        {isLoading ? (
          <div className="p-4 text-center text-gray-500">
            Cargando usuarios...
          </div>
        ) : (
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3 px-4 border-b text-left text-xs font-medium text-gray-500 uppercase">
                  Nombre
                </th>
                <th className="py-3 px-4 border-b text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="py-3 px-4 border-b text-center text-xs font-medium text-gray-500 uppercase">
                  Rol Actual
                </th>
                <th className="py-3 px-4 border-b text-center text-xs font-medium text-gray-500 uppercase">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u.id_usuario} className="hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm font-medium text-gray-900">
                    {u.nombre}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">
                    {u.correo}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${
                        u.rol_id === 3
                          ? "bg-purple-100 text-purple-800"
                          : u.rol_id === 1
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {u.rol_id === 1
                        ? "Administrador"
                        : u.rol_id === 2
                        ? "Usuario"
                        : "SuperAdmin"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {/* Botón solo visible si SOY SuperAdmin (3) y el objetivo NO lo es (3) */}
                    {miRol === 3 && u.rol_id !== 3 && (
                      <button
                        onClick={() => abrirModal(u)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-3 rounded text-xs transition-colors cursor-pointer"
                      >
                        Editar Rol
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* --- MODAL --- */}
      {modalAbierto && usuarioAEditar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-900">Cambiar Rol</h3>
              <button
                onClick={cerrarModal}
                className="text-gray-400 hover:text-gray-600 text-xl cursor-pointer"
              >
                &times;
              </button>
            </div>

            <div className="mb-4 bg-gray-50 p-3 rounded text-sm border border-gray-100">
              <p>
                <strong>Usuario:</strong> {usuarioAEditar.nombre}
              </p>
              <p>
                <strong>Email:</strong> {usuarioAEditar.correo}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Asignar nuevo rol:
              </label>
              <select
                value={nuevoRolId}
                onChange={(e) => setNuevoRolId(e.target.value)}
                className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              >
                <option value="2">Usuario (Básico)</option>
                <option value="1">Administrador (Gestión)</option>
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={cerrarModal}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded hover:bg-gray-50 text-sm font-medium cursor-pointer"
                disabled={updateRoleMutation.isPending}
              >
                Cancelar
              </button>
              <button
                onClick={handleGuardar}
                disabled={updateRoleMutation.isPending}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm font-medium shadow-sm cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {updateRoleMutation.isPending ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionarUsuarios;
