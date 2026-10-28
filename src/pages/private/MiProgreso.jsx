import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { obtenerExamenesDeSupabase } from "../../supabase/examenes";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 text-gray-400"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 mr-2"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10 19l-7-7m0 0l7-7m-7 7h18"
    />
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 ml-2"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M14 5l7 7m0 0l-7 7m7-7H3"
    />
  </svg>
);

const ScoreProgressBar = ({ score }) => {
  const scoreColor =
    score >= 80 ? "bg-green-500" : score >= 60 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div className="w-24 bg-gray-200 rounded-full h-2.5">
      <div
        className={`h-2.5 rounded-full ${scoreColor}`}
        style={{ width: `${score}%` }}
      ></div>
    </div>
  );
};

const MiProgreso = () => {
  const [activeFilter, setActiveFilter] = useState("Todas");
  const [exams, setExams] = useState([]);
  const { userProfile } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const examsPerPage = 5;

  // React Query: obtener examenes del usuario (forma object requerida en v5)
  const {
    data: queryExams,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["exams", userProfile?.id_usuario],
    queryFn: () => obtenerExamenesDeSupabase(userProfile.id_usuario),
    enabled: !!userProfile,
    // 💡 AGREGAR ESTO: Evita que la data desaparezca del caché después de 5 minutos
    gcTime: 1000 * 60 * 60 * 24, // Mantener en caché por 24 horas (ajusta según necesites)
    staleTime: 1000 * 60 * 5, // Considerar "viejo" después de 5 minutos
  });

  // Sincronizar con estado local usado para paginación
  useEffect(() => {
    setExams(queryExams || []);
  }, [queryExams]);

  const difficultyColors = {
    Fácil: "bg-green-100 text-green-800",
    Intermedio: "bg-yellow-100 text-yellow-800",
    Difícil: "bg-red-100 text-red-800",
  };

  const filters = ["Todas", "Fácil", "Intermedio", "Difícil"];

  // Logic for pagination
  const indexOfLastExam = currentPage * examsPerPage;
  const indexOfFirstExam = indexOfLastExam - examsPerPage;
  const currentExams = exams.slice(indexOfFirstExam, indexOfLastExam);
  const totalPages = Math.ceil(exams.length / examsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-800">
          Mi Historial de Exámenes
        </h1>
        <p className="text-lg text-gray-600 mt-2">
          Revisa tu progreso y analiza tus resultados.
        </p>
      </div>

      <div className="flex justify-between items-center mb-6 flex-wrap">
        <div className="relative w-full sm:w-auto mb-4 sm:mb-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon />
          </div>
          <input
            type="text"
            placeholder="Buscar por materia..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          />
        </div>
        <div className="flex items-center space-x-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 text-sm font-medium rounded-lg ${
                activeFilter === filter
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              } cursor-pointer`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white shadow-lg rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Modo
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Puntuación
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Dificultad
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Acción
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    Cargando historial...
                  </td>
                </tr>
              )}

              {isError && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-red-500"
                  >
                    Error al cargar el historial: {error?.message || ""}
                  </td>
                </tr>
              )}

              {!isLoading && !isError && currentExams.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    No se encontraron exámenes.
                  </td>
                </tr>
              )}

              {!isLoading &&
                !isError &&
                currentExams.map((exam, index) => {
                  const totalPreguntas = exam.detalle_examenes.length;
                  const puntuacion =
                    (exam.total_correctas / totalPreguntas) * 100;
                  const modo = exam.modos.nombre || "N/A";
                  const dificultad =
                    exam.detalle_examenes[0]?.preguntas.nivel || "-";

                  return (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {modo}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(exam.fecha).toLocaleString("es-PE", {
                          timeZone: "America/Lima",
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: false,
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          <span className="font-semibold text-gray-800 mr-2">
                            {puntuacion.toFixed(0)}/100
                          </span>
                          <ScoreProgressBar score={puntuacion} />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${difficultyColors[dificultad]}`}
                        >
                          {dificultad}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link
                          to={`/mi-progreso/${exam.id_examen}`}
                          className="text-red-600 hover:text-red-900"
                        >
                          Ver Detalles
                        </Link>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 flex justify-between items-center border-t border-gray-200">
          <button
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeftIcon />
            Anterior
          </button>
          <span className="text-sm text-gray-700">
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50 cursor-pointer"
          >
            Siguiente
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MiProgreso;
