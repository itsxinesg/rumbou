import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Modal from "../../components/Modal";
import {
  deleteUniversidad,
  getAllUniversidades,
  insertUniversidad,
  updateUniversidad,
} from "../../supabase/universidades";

// --- Iconos (los mantengo por consistencia visual) ---
const SearchIcon = () => (
  <svg
    className="w-5 h-5 text-gray-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
    ></path>
  </svg>
);

const EditIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z"
    ></path>
  </svg>
);

const DeleteIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
    ></path>
  </svg>
);

const GestionarUniversidades = () => {
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [selectedUniversity, setSelectedUniversity] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // 1. Usar useQuery para obtener los datos
  const {
    data: universidades,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["universidades"],
    queryFn: getAllUniversidades,
    staleTime: 1000 * 60, // 1 minute
    // Opcional: evita refetch automático al volver a montar (usa cache)
    // Opcional: evita refetch al enfocar la ventana
  });

  // 2. Usar useMutation para las operaciones de creación, actualización y eliminación
  const createUniversityMutation = useMutation({
    mutationFn: insertUniversidad,
    onSuccess: () => {
      queryClient.invalidateQueries(["universidades"]); // Invalida y refetchea
      setIsModalOpen(false);
    },
  });

  const updateUniversityMutation = useMutation({
    mutationFn: ({ id, data }) => updateUniversidad(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["universidades"]);
      setIsModalOpen(false);
    },
  });

  const deleteUniversityMutation = useMutation({
    mutationFn: deleteUniversidad,
    onSuccess: () => {
      queryClient.invalidateQueries(["universidades"]);
      setIsDeleteModalOpen(false);
    },
  });

  // --- Manejadores de eventos ---
  const handleOpenNewModal = () => {
    setIsEditing(false);
    setSelectedUniversity(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (universidad) => {
    setIsEditing(true);
    setSelectedUniversity(universidad);
    setIsModalOpen(true);
  };

  const handleOpenDeleteModal = (universidad) => {
    setSelectedUniversity(universidad);
    setIsDeleteModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      nombre: formData.get("nombre"),
      siglas: formData.get("siglas"),
    };

    if (isEditing) {
      updateUniversityMutation.mutate({
        id: selectedUniversity.id_universidad,
        data,
      });
    } else {
      createUniversityMutation.mutate(data);
    }
  };

  const confirmDelete = () => {
    if (selectedUniversity) {
      deleteUniversityMutation.mutate(selectedUniversity.id_universidad);
    }
  };

  // --- Lógica de filtrado ---
  const filteredUniversidades = useMemo(() => {
    if (!universidades) return [];
    if (!searchTerm) return universidades;
    return universidades.filter(
      (u) =>
        u.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.siglas.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [universidades, searchTerm]);

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Gestión de Universidades</h1>
        <button
          onClick={handleOpenNewModal}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg flex items-center"
        >
          <span className="mr-2">+</span> Nueva Universidad
        </button>
      </div>

      <div className="relative mb-6">
        <input
          type="text"
          placeholder="Buscar universidades..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="mb-4">
          <h2 className="text-xl font-bold">
            Universidades Registradas ({filteredUniversidades?.length || 0})
          </h2>
          <p className="text-gray-500">
            Lista de todas las universidades en el sistema
          </p>
        </div>

        <div className="overflow-x-auto">
          {isLoading && <p>Cargando universidades...</p>}
          {isError && <p>Error al cargar las universidades: {error.message}</p>}
          {!isLoading && !isError && (
            <table className="min-w-full bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nombre
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Siglas
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUniversidades.map((universidad) => (
                  <tr key={universidad.id_universidad}>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {universidad.nombre}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {universidad.siglas}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleOpenEditModal(universidad)}
                          className="p-2 rounded-full text-white bg-yellow-500 hover:bg-yellow-600"
                          title="Editar"
                        >
                          <EditIcon />
                        </button>
                        <button
                          onClick={() => handleOpenDeleteModal(universidad)}
                          className="p-2 rounded-full text-white bg-red-500 hover:bg-red-600"
                          title="Eliminar"
                        >
                          <DeleteIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* --- Modales --- */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditing ? "Editar Universidad" : "Agregar Nueva Universidad"}
      >
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              className="block text-gray-700 font-bold mb-2"
              htmlFor="nombre"
            >
              Nombre
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              defaultValue={selectedUniversity?.nombre || ""}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              required
            />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 font-bold mb-2"
              htmlFor="siglas"
            >
              Siglas
            </label>
            <input
              type="text"
              id="siglas"
              name="siglas"
              defaultValue={selectedUniversity?.siglas || ""}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              required
            />
          </div>
          <div className="flex items-center justify-end pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg mr-2"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg"
              disabled={
                createUniversityMutation.isPending ||
                updateUniversityMutation.isPending
              }
            >
              {isEditing ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirmar Eliminación"
      >
        <div>
          <p className="mb-6">
            ¿Estás seguro de que deseas eliminar la universidad "
            {selectedUniversity?.nombre}"?
          </p>
          <div className="flex justify-end">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg mr-2"
            >
              Cancelar
            </button>
            <button
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"
              disabled={deleteUniversityMutation.isPending}
            >
              Eliminar
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default GestionarUniversidades;
