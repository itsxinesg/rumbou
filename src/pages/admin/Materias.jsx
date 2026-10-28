import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllMateriasWithSubmaterias,
  insertMateria,
  updateMateria,
  deleteMateria,
  insertSubmateria,
  updateSubmateria,
  deleteSubmateria,
} from "../../supabase/materias";
import useAuth from "../../hooks/useAuth";

const Materias = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("addMateria"); // 'addMateria', 'editMateria', 'addSubmateria', 'editSubmateria'
  const [currentMateria, setCurrentMateria] = useState(null);
  const [currentSubmateria, setCurrentSubmateria] = useState(null);
  const [nombre, setNombre] = useState("");

  const { userProfile } = useAuth();
  const roleName = userProfile?.rol?.nombre;

  const queryClient = useQueryClient();

  const {
    data: materias,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["materias"],
    queryFn: getAllMateriasWithSubmaterias,
    staleTime: 1000 * 60,
    // Opcional: evita refetch automático al volver a montar (usa cache)
    refetchOnMount: false,
    // Opcional: evita refetch al enfocar la ventana
    refetchOnWindowFocus: false,
  });

  const handleOpenModal = (mode, materia = null, submateria = null) => {
    setModalMode(mode);
    setCurrentMateria(materia);
    setCurrentSubmateria(submateria);
    setNombre(submateria ? submateria.nombre : materia ? materia.nombre : "");
    setIsModalOpen(true);
  };

  const handleOpenDeleteModal = (materia, submateria = null) => {
    setCurrentMateria(materia);
    setCurrentSubmateria(submateria);
    setIsDeleteModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setNombre("");
    setCurrentMateria(null);
    setCurrentSubmateria(null);
  };

  // Mutations
  const createMateriaMutation = useMutation({
    mutationFn: (nombre) => insertMateria(nombre),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["materias"]);
    },
  });

  const updateMateriaMutation = useMutation({
    mutationFn: ({ id, nombre }) => updateMateria(id, nombre),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["materias"]);
    },
  });

  const deleteMateriaMutation = useMutation({
    mutationFn: (id) => deleteMateria(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["materias"]);
    },
  });

  const createSubmateriaMutation = useMutation({
    mutationFn: ({ nombre, materiaId }) => insertSubmateria(nombre, materiaId),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["materias"]);
    },
  });

  const updateSubmateriaMutation = useMutation({
    mutationFn: ({ id, nombre }) => updateSubmateria(id, nombre),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["materias"]);
    },
  });

  const deleteSubmateriaMutation = useMutation({
    mutationFn: (id) => deleteSubmateria(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["materias"]);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === "addMateria") {
        await createMateriaMutation.mutateAsync(nombre);
      } else if (modalMode === "editMateria") {
        await updateMateriaMutation.mutateAsync({
          id: currentMateria.id_materia,
          nombre,
        });
      } else if (modalMode === "addSubmateria") {
        await createSubmateriaMutation.mutateAsync({
          nombre,
          materiaId: currentMateria.id_materia,
        });
      } else if (modalMode === "editSubmateria") {
        await updateSubmateriaMutation.mutateAsync({
          id: currentSubmateria.id_sub_materia,
          nombre,
        });
      }
      handleCloseModal();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    try {
      if (currentSubmateria) {
        await deleteSubmateriaMutation.mutateAsync(
          currentSubmateria.id_sub_materia
        );
      } else {
        await deleteMateriaMutation.mutateAsync(currentMateria.id_materia);
      }
      handleCloseModal();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mt-14 md:mt-2 md:mb-6">
        <h1 className="text-2xl font-bold">Gestión de Materias</h1>
        <button
          onClick={() => handleOpenModal("addMateria")}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded cursor-pointer"
        >
          + Nueva Materia
        </button>
      </div>
      <div className="space-y-4">
        {materias?.map((materia) => (
          <div
            key={materia.id_materia}
            className="bg-white p-4 rounded-lg shadow"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">{materia.nombre}</h2>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleOpenModal("editMateria", materia)}
                  className="text-blue-500 hover:text-blue-700"
                >
                  Editar
                </button>
                <button
                  onClick={() => handleOpenDeleteModal(materia)}
                  className="text-red-500 hover:text-red-700"
                >
                  Eliminar
                </button>
                <button
                  onClick={() => handleOpenModal("addSubmateria", materia)}
                  className="bg-green-500 hover:bg-green-700 text-white font-bold py-1 px-2 rounded"
                >
                  + Submateria
                </button>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {materia.sub_materias?.map((submateria) => (
                <div
                  key={submateria.id_sub_materia}
                  className="flex justify-between items-center bg-gray-100 p-2 rounded"
                >
                  <p>{submateria.nombre}</p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() =>
                        handleOpenModal("editSubmateria", materia, submateria)
                      }
                      className="text-blue-500 hover:text-blue-700"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleOpenDeleteModal(materia, submateria)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">
              {modalMode === "addMateria" && "Nueva Materia"}
              {modalMode === "editMateria" && "Editar Materia"}
              {modalMode === "addSubmateria" && "Nueva Submateria"}
              {modalMode === "editSubmateria" && "Editar Submateria"}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700">Nombre</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded mt-1"
                  required
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">Confirmar Eliminación</h2>
            <p>
              ¿Estás seguro de que deseas eliminar{" "}
              {currentSubmateria
                ? `la submateria "${currentSubmateria.nombre}"`
                : `la materia "${currentMateria.nombre}" y todas sus submaterias`}
              ?
            </p>
            <div className="flex justify-end space-x-4 mt-4">
              <button
                type="button"
                onClick={handleCloseModal}
                className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                disabled={
                  deleteMateriaMutation.isLoading ||
                  deleteSubmateriaMutation.isLoading
                }
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Materias;
