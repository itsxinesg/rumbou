import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchMaterias,
  fetchSubMaterias,
  fetchPreguntas,
  fetchPreguntaById,
} from "../../data/preguntasAdmin";
import {
  insertPregunta,
  updatePregunta,
  deletePregunta,
} from "../../supabase/preguntas";
import Toaster, { showToast } from "../../components/Toaster";
import { useSignOutMutation } from "../../hooks/useAuthMutations";

// --- Icon Components ---
const SearchIcon = () => (
  <span role="img" aria-label="Search">
    🔍
  </span>
);
const AddIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
      clipRule="evenodd"
    />
  </svg>
);
const EyeIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path
      fillRule="evenodd"
      d="M.458 10C1.73 5.943 5.522 3 10 3s8.27 2.943 9.542 7c-1.272 4.057-5.022 7-9.542 7S1.73 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
      clipRule="evenodd"
    />
  </svg>
);
const EditIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
    <path
      fillRule="evenodd"
      d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
      clipRule="evenodd"
    />
  </svg>
);
const DeleteIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z"
      clipRule="evenodd"
    />
  </svg>
);
const UploadIcon = () => (
  <svg
    className="mx-auto h-12 w-12 text-gray-400"
    stroke="currentColor"
    fill="none"
    viewBox="0 0 48 48"
    aria-hidden="true"
  >
    <path
      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// --- File Upload Component ---
const FileUpload = ({ onFileSelect, existingImage = null }) => {
  const [imagePreview, setImagePreview] = useState(existingImage);

  const handleFileChange = (file) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        onFileSelect(file);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
      onFileSelect(null);
    }
  };

  const onInputChange = (e) => {
    handleFileChange(e.target.files[0]);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    handleFileChange(e.dataTransfer.files[0]);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const removeImage = () => {
    setImagePreview(null);
    onFileSelect(null);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Subir foto (Opcional)
      </label>
      {!imagePreview ? (
        <div
          className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <div className="space-y-1 text-center">
            <UploadIcon />
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="file-upload"
                className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none"
              >
                <span>Sube un archivo</span>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  onChange={onInputChange}
                  accept="image/*"
                />
              </label>
              <p className="pl-1">o arrastra y suelta</p>
            </div>
            <p className="text-xs text-gray-500">PNG, JPG, GIF de hasta 10MB</p>
          </div>
        </div>
      ) : (
        <div className="mt-1 relative">
          <img
            src={imagePreview}
            alt="Vista previa"
            className="rounded-md w-full"
          />
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 leading-none hover:bg-red-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

// --- Modals ---

const QuestionModal = ({ question, onClose, mode }) => {
  const [imageFile, setImageFile] = useState(null);
  const [options, setOptions] = useState([]);
  const [correctOption, setCorrectOption] = useState(null);
  // Query hooks will provide the materias and subMaterias data
  const [selectedMateria, setSelectedMateria] = useState("");
  const [selectedSubmateria, setSelectedSubmateria] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: freshQuestion,
    isLoading: freshLoading,
    isError: freshError,
  } = useQuery({
    queryKey: ["pregunta", question?.id_pregunta],
    queryFn: () => fetchPreguntaById(question.id_pregunta),
    enabled: !!question?.id_pregunta,
    staleTime: 1000 * 60,
  });

  const sourceQuestion = freshQuestion || question;

  const queryClient = useQueryClient();
  // mutation to force sign-out / cleanup when auth errors occur
  const signOutMutation = useSignOutMutation();

  const createMutation = useMutation({
    mutationFn: (payload) => insertPregunta(payload),
    onSuccess: async (data) => {
      // Solo invalidar, no setear datos manualmente
      await queryClient.invalidateQueries(["preguntas"]);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => updatePregunta(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["preguntas"]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => deletePregunta(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries(["preguntas"]);
    },
  });

  const {
    data: materiasData = [],
    isLoading: materiasLoading,
    isError: materiasError,
  } = useQuery({
    queryKey: ["materias"],
    queryFn: () => fetchMaterias(),
    staleTime: 1000 * 60, // 1 minute
  });

  const {
    data: subMateriasData = [],
    isLoading: subMateriasLoading,
    isError: subMateriasError,
  } = useQuery({
    queryKey: ["subMaterias", selectedMateria],
    queryFn: () => fetchSubMaterias(selectedMateria),
    enabled: !!selectedMateria,
    staleTime: 1000 * 60, // 1 minute
  });

  if (!question) return null;

  const isReadOnly = mode === "view";
  const isDelete = mode === "delete";

  // Helper to compute modal title and button text
  const getTitle = () => {
    if (isDelete) return "Eliminar Pregunta";
    if (mode === "edit") return "Editar Pregunta";
    if (mode === "view") return "Ver Pregunta";
    return "Nueva Pregunta";
  };

  const getButtonText = () => {
    if (isDelete) return "Eliminar";
    if (mode === "edit") return "Guardar cambios";
    return "Crear pregunta";
  };

  // Initialize form state from the sourceQuestion when available
  useEffect(() => {
    if (!sourceQuestion) return;

    // set selected materia from nested relation if present
    const materiaId = sourceQuestion?.sub_materias?.materias?.id_materia;
    setSelectedMateria(materiaId || "");
    // set selected submateria from nested relation if present
    const subMateriaId = sourceQuestion?.sub_materias?.id_sub_materia;
    setSelectedSubmateria(subMateriaId || "");

    // initialize options ensuring 5 slots
    const incomingOptions = sourceQuestion?.opciones || [];
    const filled = Array.from({ length: 5 }, (_, i) => {
      const src = incomingOptions[i];
      return {
        texto_opcion: src?.texto_opcion || "",
        es_correcta: !!src?.es_correcta,
        id_opcion: src?.id_opcion || undefined,
      };
    });
    setOptions(filled);

    // set correct option index
    const correctIdx = filled.findIndex((o) => o.es_correcta);
    setCorrectOption(correctIdx === -1 ? null : correctIdx);

    // reset imageFile (we only send a file when user selects a new one)
    setImageFile(null);
  }, [sourceQuestion]);

  const handleOptionChange = (index, value) => {
    if (isReadOnly) return;

    const newOptions = [...options];
    newOptions[index] = {
      ...newOptions[index],
      texto_opcion: value,
    };
    setOptions(newOptions);
  };

  const handleCorrectOptionChange = (index) => {
    if (isReadOnly) return;

    setCorrectOption(index);

    // Actualizar todas las opciones para marcar solo la correcta
    const newOptions = options.map((op, i) => ({
      ...op,
      es_correcta: i === index,
    }));
    setOptions(newOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("----------------------");

    const allOptionsFilled = options.every(
      (op) => op.texto_opcion.trim() !== ""
    );
    if (!allOptionsFilled) {
      showToast({
        message: "Por favor, completa todas las opciones de respuesta.",
        type: "warning",
      });
      return;
    }

    if (correctOption === null) {
      showToast({
        message: "Por favor, selecciona la opción correcta.",
        type: "warning",
      });
      return;
    }

    const enunciado = e.target.enunciado?.value;
    // Prefer the controlled selectedSubmateria; fallback to form value or existing question relation
    let sub_materia_id =
      Number(selectedSubmateria) || Number(e.target.submateria?.value);
    if (!sub_materia_id) {
      sub_materia_id = question?.sub_materias?.id_sub_materia || null;
    }
    const nivel = e.target.dificultad?.value;
    const grafico_url = sourceQuestion?.grafico_url || null;

    const opcionesPayload = options.map((op, index) => ({
      texto_opcion: op.texto_opcion.trim(),
      es_correcta: index === correctOption, // Usar el índice correcto
      id_opcion: op.id_opcion || undefined, // Solo para edición
    }));

    console.log("Opciones payload:", opcionesPayload);
    console.log("Opción correcta index:", correctOption);

    setIsSubmitting(true);
    console.log("---------------------- antes try");

    try {
      if (mode === "delete") {
        await deleteMutation.mutateAsync(question.id_pregunta);
        showToast({
          message: "Pregunta eliminada correctamente.",
          type: "success",
        });
      } else {
        // For create and edit, ensure we have a sub_materia_id
        if (!sub_materia_id) {
          showToast({
            message: "Por favor selecciona una submateria.",
            type: "warning",
          });
          return;
        }

        if (mode === "edit") {
          console.log("antes del updateMutation ");
          console.log("Datos a enviar:", {
            id_pregunta: question.id_pregunta,
            enunciado,
            sub_materia_id,
            nivel,
            grafico_url,
            opciones: opcionesPayload,
          });
          try {
            await updateMutation.mutateAsync({
              id_pregunta: question.id_pregunta,
              enunciado,
              sub_materia_id,
              nivel,
              grafico_url,
              grafico_file: imageFile,
              opciones: opcionesPayload,
            });
            console.log("después del updateMutation ");
            showToast({
              message: "Pregunta editada correctamente.",
              type: "success",
            });
          } catch (error) {
            console.error("Error en updateMutation:", error);
            throw error; // re-lanza el error para que lo capture el catch exterior
          }
          console.log("después del updateMutation catch");
        } else {
          console.log("antes del AWAIT CREATE MUTATION");
          console.log("Datos a enviar:", {
            enunciado,
            sub_materia_id,
            nivel,
            grafico_url,
            opciones: opcionesPayload,
          });
          // create
          await createMutation.mutateAsync({
            enunciado,
            sub_materia_id,
            nivel,
            grafico_url,
            grafico_file: imageFile,
            opciones: opcionesPayload,
          });
          showToast({
            message: "Pregunta creada correctamente.",
            type: "success",
          });
          console.log("después del AWAIT CREATE MUTATION");
        }
      }

      onClose();
    } catch (err) {
      console.log("Error en operacion pregunta.");
      console.log(err);

      // Manejo mejorado de errores de autenticación
      const isAuthError =
        err?.status === 401 ||
        err?.status === 403 ||
        err?.message?.includes("JWT") ||
        err?.message?.includes("token") ||
        err?.message?.includes("auth") ||
        err?.name === "AuthSessionMissingError";

      if (isAuthError) {
        showToast({
          message:
            "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.",
          type: "error",
        });
        // Forzar recarga completa para limpiar estado
        setTimeout(() => {
          window.location.href = "/iniciar-sesion";
        }, 2000);
      } else {
        showToast({
          message: `Error: ${
            err.message || "Ocurrió un error al procesar la solicitud"
          }`,
          type: "error",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl flex flex-col"
        style={{ maxHeight: "95vh" }}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">{getTitle()}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto">
          {isDelete ? (
            <div>
              <p className="text-gray-600 mb-6">
                ¿Estás seguro de que quieres eliminar esta pregunta? Esta acción
                no se puede deshacer.
              </p>
              <div className="border rounded-lg p-4 bg-gray-50">
                <p className="font-medium text-gray-800">Enunciado:</p>
                <p className="mb-4">{sourceQuestion.enunciado}</p>
                <p className="font-medium text-gray-800">Materia:</p>
                <p className="mb-4">
                  {sourceQuestion.sub_materias?.materias?.nombre}
                </p>
                <p className="font-medium text-gray-800">Dificultad:</p>
                <p>{sourceQuestion.nivel}</p>
              </div>
            </div>
          ) : (
            <form id="question-form" onSubmit={handleSubmit}>
              <p className="text-gray-600 mb-6">
                {mode === "edit"
                  ? "Modifica los datos de la pregunta."
                  : "Completa los datos para crear una nueva pregunta."}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label
                    htmlFor="materia"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Materia *
                  </label>
                  <select
                    id="materia"
                    name="materia"
                    value={selectedMateria}
                    onChange={(e) => {
                      setSelectedMateria(e.target.value);
                      setSelectedSubmateria("");
                    }}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    disabled={isReadOnly}
                  >
                    <option value="">Selecciona una materia</option>
                    {materiasData.map((materia) => (
                      <option
                        key={materia.id_materia}
                        value={materia.id_materia}
                      >
                        {materia.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="submateria"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Submateria
                  </label>
                  <select
                    id="submateria"
                    name="submateria"
                    value={selectedSubmateria}
                    onChange={(e) => setSelectedSubmateria(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    disabled={isReadOnly || !selectedMateria}
                  >
                    <option value="">Selecciona una submateria</option>
                    {subMateriasData.map((subMateria) => (
                      <option
                        key={subMateria.id_sub_materia}
                        value={subMateria.id_sub_materia}
                      >
                        {subMateria.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="dificultad"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Dificultad *
                  </label>
                  <select
                    id="dificultad"
                    name="dificultad"
                    defaultValue={sourceQuestion.nivel}
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    disabled={isReadOnly}
                  >
                    <option value="">Selecciona una dificultad</option>
                    <option value="Facil">Facil</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                  </select>
                </div>
              </div>

              <div className="mb-6">
                <label
                  htmlFor="enunciado"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Enunciado *
                </label>
                <textarea
                  id="enunciado"
                  name="enunciado"
                  rows="6"
                  defaultValue={sourceQuestion.enunciado}
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  placeholder="Escribe el enunciado de la pregunta..."
                  readOnly={isReadOnly}
                ></textarea>
              </div>

              <div className="mb-6">
                <FileUpload
                  onFileSelect={setImageFile}
                  existingImage={sourceQuestion.grafico_url}
                />
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">
                  Opciones de Respuesta *{" "}
                  <span className="text-sm font-normal text-gray-500">
                    (5 opciones)
                  </span>
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Selecciona la opción correcta marcando el círculo. Se
                  requieren las 5 opciones.
                </p>
                {options.map((opcion, index) => (
                  <div key={index} className="flex items-center mb-4">
                    <input
                      type="radio"
                      name="correct-option"
                      id={`option-radio-${index}`}
                      checked={opcion.es_correcta || false}
                      onChange={() => handleCorrectOptionChange(index)}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                      disabled={isReadOnly}
                    />
                    <input
                      type="text"
                      id={`option-input-${index}`}
                      value={opcion.texto_opcion || ""}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      placeholder={`Opción ${String.fromCharCode(65 + index)}`}
                      className="ml-3 flex-1 p-2 border border-gray-300 rounded-lg"
                      readOnly={isReadOnly}
                    />
                    {opcion.es_correcta && (
                      <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                        Correcta
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end space-x-4 p-5 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-lg text-gray-700 bg-gray-100 hover:bg-gray-200 font-medium  cursor-pointer"
          >
            Cancelar
          </button>
          {!isReadOnly && (
            <button
              type="submit"
              form="question-form"
              disabled={
                isSubmitting ||
                createMutation.isLoading ||
                updateMutation.isLoading ||
                deleteMutation.isLoading
              }
              className={`px-6 py-2 rounded-lg text-white ${
                isDelete
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-blue-600 hover:bg-blue-700"
              } font-medium  cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {getButtonText()}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Main Page Component ---
const PreguntasAdmin = () => {
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [modalMode, setModalMode] = useState("new");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // Ajusta este número si quieres más filas

  // 1. CAMBIO EN USEQUERY
  const {
    data: response, // Ahora recibimos un objeto { data, count }
    isLoading: preguntasLoading,
    isError: preguntasError,
  } = useQuery({
    queryKey: ["preguntas", currentPage], // Agregamos currentPage para que se actualice al cambiar de página
    queryFn: () => fetchPreguntas(currentPage, itemsPerPage),
    keepPreviousData: true, // Mantiene los datos viejos mientras cargan los nuevos (evita parpadeo)
    staleTime: 5000,
  });

  // Mapeo de colores (Puedes agregar Intermedio si quieres que salga amarillo)
  const difficultyColors = {
    Fácil: "bg-green-100 text-green-800",
    Facil: "bg-green-100 text-green-800", // Por si viene sin tilde
    Medio: "bg-yellow-100 text-yellow-800",
    Intermedio: "bg-gray-100 text-gray-800", // Gris como en tu foto (o cámbialo a yellow si prefieres)
    Difícil: "bg-red-100 text-red-800",
    Dificil: "bg-red-100 text-red-800",
    Avanzado: "bg-red-100 text-red-800",
  };

  const openModal = (question, mode) => {
    setSelectedQuestion(question);
    setModalMode(mode);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedQuestion(null);
  };

  // // --- LÓGICA DE DATOS Y PAGINACIÓN ---
  // const displayQuestions = preguntasData || [];
  // const totalPages = Math.ceil(displayQuestions.length / itemsPerPage);

  // 2. EXTRACCIÓN DE DATOS
  // Si response existe, usamos sus datos. Si no, array vacío.
  const displayQuestions = response?.data || [];
  const totalQuestions = response?.count || 0; // Aquí vendrá el número 6137
  const totalPages = Math.ceil(totalQuestions / itemsPerPage);

  // REEMPLAZA POR:
  const currentItems = displayQuestions; // displayQuestions ya trae solo los 8 de esta página

  const indexOfFirstItem = (currentPage - 1) * itemsPerPage; // Solo para mostrar el texto "Mostrando 1 a 8"
  const indexOfLastItem = indexOfFirstItem + currentItems.length;

  // Corrección de página si se eliminan items
  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(totalPages);
  }

  // const indexOfLastItem = currentPage * itemsPerPage;
  // const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  // const currentItems = displayQuestions.slice(
  //   indexOfFirstItem,
  //   indexOfLastItem
  // );

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // --- LÓGICA DE ELIPSIS (Responsive) ---
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 4) {
        pages.push(1, 2, 3, 4, 5, "...", totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(
          1,
          "...",
          totalPages - 4,
          totalPages - 3,
          totalPages - 2,
          totalPages - 1,
          totalPages
        );
      } else {
        pages.push(
          1,
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          totalPages
        );
      }
    }
    return pages;
  };

  return (
    <>
      <Toaster />
      <div className="pt-12 lg:pt-0 flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2 sm:mb-0">
          Gestión de Preguntas
        </h1>
        <button
          onClick={() => openModal({}, "new")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 self-start sm:self-center cursor-pointer shadow-sm transition-colors"
        >
          <AddIcon /> <span>Nueva Pregunta</span>
        </button>
      </div>

      <div className="mb-6 relative">
        <input
          type="text"
          placeholder="Buscar preguntas..."
          className="w-full p-2 pl-10 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <SearchIcon />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col min-h-[500px]">
        {/* Header de la Card */}
        <div className="p-4 border-b border-gray-100 bg-white">
          <h2 className="text-xl font-semibold text-gray-800">
            Preguntas Registradas{" "}
            <span className="text-gray-500 text-sm font-normal">
              ({displayQuestions.length})
            </span>
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Lista de todas las preguntas en el sistema
          </p>
        </div>

        <div className="overflow-x-auto flex-grow">
          {preguntasLoading && (
            <div className="p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Cargando preguntas...</p>
            </div>
          )}

          {preguntasError && (
            <div className="p-6 m-4 text-center bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 font-medium">
                Error al cargar preguntas
              </p>
              <button
                onClick={() => queryClient.refetchQueries(["preguntas"])}
                className="mt-3 px-4 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
              >
                Reintentar
              </button>
            </div>
          )}

          {!preguntasLoading &&
            !preguntasError &&
            currentItems.length === 0 && (
              <div className="p-12 text-center text-gray-500">
                No se encontraron preguntas.
              </div>
            )}

          {!preguntasLoading && !preguntasError && currentItems.length > 0 && (
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                {/* Encabezado limpio estilo diseño original */}
                <tr className="bg-white text-gray-500 uppercase text-xs tracking-wider border-b border-gray-100">
                  <th className="px-6 py-4 text-left font-medium">Enunciado</th>
                  <th className="px-6 py-4 text-left font-medium hidden sm:table-cell">
                    Materia
                  </th>
                  <th className="px-6 py-4 text-center font-medium hidden md:table-cell">
                    Dificultad
                  </th>
                  <th className="px-6 py-4 text-center font-medium hidden lg:table-cell">
                    Opciones
                  </th>
                  <th className="px-6 py-4 text-center font-medium">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {currentItems.map((q) => (
                  <tr
                    key={q.id_pregunta}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {/* ENUNCIADO */}
                    <td className="px-6 py-4">
                      <div
                        className="text-sm text-gray-700 line-clamp-1 font-medium"
                        title={q.enunciado}
                      >
                        {q.enunciado}
                      </div>
                      {/* Móvil info */}
                      <div className="sm:hidden mt-1 text-xs text-gray-400">
                        {q.sub_materias?.materias?.nombre}
                      </div>
                    </td>

                    {/* MATERIA */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 hidden sm:table-cell">
                      {q.sub_materias?.materias?.nombre}
                    </td>

                    {/* DIFICULTAD (Badge Pill) */}
                    <td className="px-6 py-4 whitespace-nowrap text-center hidden md:table-cell">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          difficultyColors[q.nivel] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {q.nivel}
                      </span>
                    </td>

                    {/* OPCIONES (Texto estático) */}
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 hidden lg:table-cell">
                      5 opciones
                    </td>

                    {/* ACCIONES (Botones de Colores Restaurados) */}
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                      <div className="flex items-center justify-center space-x-2">
                        {/* Botón Ver (Verde) */}
                        <button
                          onClick={() => openModal(q, "view")}
                          className="p-2 rounded-md bg-green-500 text-white hover:bg-green-600 transition-colors shadow-sm cursor-pointer"
                          title="Ver"
                        >
                          <EyeIcon />
                        </button>

                        {/* Botón Editar (Amarillo) */}
                        <button
                          onClick={() => openModal(q, "edit")}
                          className="p-2 rounded-md bg-yellow-400 text-white hover:bg-yellow-500 transition-colors shadow-sm cursor-pointer"
                          title="Editar"
                        >
                          <EditIcon />
                        </button>

                        {/* Botón Eliminar (Rojo) */}
                        <button
                          onClick={() => openModal(q, "delete")}
                          className="p-2 rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors shadow-sm cursor-pointer"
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

        {/* --- PAGINACIÓN RESPONSIVE (Footer) --- */}
        {!preguntasLoading &&
          !preguntasError &&
          displayQuestions.length > 0 && (
            <div className="p-4 border-t border-gray-100 bg-white rounded-b-lg">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-sm text-gray-500">
                  Mostrando{" "}
                  <span className="font-medium text-gray-700">
                    {indexOfFirstItem + 1}
                  </span>{" "}
                  a{" "}
                  <span className="font-medium text-gray-700">
                    {Math.min(indexOfLastItem, displayQuestions.length)}
                  </span>{" "}
                  de{" "}
                  <span className="font-medium text-gray-700">
                    {displayQuestions.length}
                  </span>{" "}
                  resultados
                </p>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 rounded-md text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors  cursor-pointer"
                  >
                    Anterior
                  </button>

                  <div className="hidden sm:flex space-x-1">
                    {getPageNumbers().map((page, index) => (
                      <button
                        key={index}
                        onClick={() =>
                          typeof page === "number" && paginate(page)
                        }
                        disabled={page === "..."}
                        className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-colors ${
                          page === currentPage
                            ? "bg-blue-600 text-white shadow-sm"
                            : page === "..."
                            ? "bg-transparent text-gray-400 cursor-default"
                            : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                        } cursor-pointer`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <span className="sm:hidden text-sm text-gray-600 font-medium px-2">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 rounded-md text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>

      {isModalOpen && (
        <QuestionModal
          question={selectedQuestion}
          onClose={closeModal}
          mode={modalMode}
        />
      )}
    </>
  );
};

export default PreguntasAdmin;
